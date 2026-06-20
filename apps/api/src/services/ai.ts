/**
 * AI services with a deterministic fallback (per CLAUDE.md: AI is additive; every
 * action maps to a reviewable record, and low-confidence parses fall back to a form).
 *
 * For the foundation these run a robust rules-based parse/answer so the app works with
 * NO external dependency. When ANTHROPIC_API_KEY is set, swap the bodies for a call to
 * the Claude API with a strict JSON schema (intake) and tool-calling over the same
 * read endpoints (copilot) — the contract (shape of `data`/answer) stays identical.
 */
import type { AvailabilityRow } from './availability.js';
import { llmEnabled, llmChat, parseJsonLoose } from './llm.js';
import { FLOWCHESTRA_PRIMER, COPILOT_FEWSHOT, INTAKE_FEWSHOT } from './ai-knowledge.js';

/**
 * Tiny TTL cache for copilot answers — keyed by the question + a fingerprint of the
 * exact live data used to ground it. Identical questions over unchanged data return
 * instantly (saves an LLM round-trip and free-tier quota); any data change re-asks.
 */
const CACHE_TTL_MS = 120_000;
const CACHE_MAX = 200;
const answerCache = new Map<string, { at: number; value: CopilotAnswer }>();
function cacheGet(key: string): CopilotAnswer | null {
  const hit = answerCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) { answerCache.delete(key); return null; }
  return hit.value;
}
function cacheSet(key: string, value: CopilotAnswer): void {
  if (answerCache.size >= CACHE_MAX) answerCache.delete(answerCache.keys().next().value as string);
  answerCache.set(key, { at: Date.now(), value });
}

/** Drop keys whose value is undefined, keeping the object shape clean. */
function compact<T extends Record<string, unknown>>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;
}

export interface IntakeParse {
  data: {
    type?: string;
    attendees?: number;
    date?: string;
    durationHours?: number;
    layout?: string;
    equipment?: string[];
  };
  confidence: number;
  source: 'rules' | 'llm';
}

const TYPE_KEYWORDS: Record<string, string> = {
  conference: 'conference', summit: 'conference', workshop: 'workshop',
  exhibition: 'exhibition', expo: 'exhibition', performance: 'performance',
  concert: 'performance', mixer: 'reception', reception: 'reception',
  gala: 'reception', meeting: 'meeting', gathering: 'community',
};

const EQUIP_KEYWORDS: Record<string, string> = {
  mic: 'microphones', microphone: 'microphones', projector: 'projectors',
  screen: 'screens', stage: 'staging', chair: 'chairs', table: 'tables',
};

const INTAKE_SYSTEM =
  'You extract structured event-booking details from a venue request written in ANY language ' +
  '(Albanian, English, Italian…). Reply with ONLY a JSON object with optional keys: type (one ' +
  'of conference, workshop, exhibition, performance, reception, meeting, community), attendees ' +
  '(integer), date (e.g. "15 October"), durationHours (integer), layout (string), equipment ' +
  '(array of any of microphones, projectors, screens, staging, chairs, tables). Use English ' +
  'enum values regardless of input language. Omit keys you cannot infer. No prose.';

/** Intake parser: LLM extraction when configured, deterministic rules otherwise/on error. */
export async function parseIntake(text: string): Promise<IntakeParse> {
  const rules = await parseIntakeRules(text);
  if (!llmEnabled()) return rules;
  try {
    const raw = await llmChat({
      system: `${INTAKE_SYSTEM}\n\n${FLOWCHESTRA_PRIMER}`,
      examples: INTAKE_FEWSHOT,
      user: text, json: true, maxTokens: 250, // non-thinking model → small JSON fits easily
    });
    const p = parseJsonLoose<Record<string, unknown>>(raw);
    if (!p) return rules;
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : undefined);
    const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
    const data: IntakeParse['data'] = compact({
      type: str(p.type) ?? rules.data.type,
      attendees: num(p.attendees) ?? rules.data.attendees,
      date: str(p.date) ?? rules.data.date,
      durationHours: num(p.durationHours) ?? rules.data.durationHours,
      layout: str(p.layout) ?? rules.data.layout,
      equipment: Array.isArray(p.equipment)
        ? (p.equipment.filter((e) => typeof e === 'string') as string[])
        : rules.data.equipment,
    });
    return { data, confidence: 0.92, source: 'llm' };
  } catch {
    return rules; // graceful fallback — never break intake on an LLM hiccup
  }
}

/** Deterministic intake parser. Extracts type, attendees, date and equipment. */
async function parseIntakeRules(text: string): Promise<IntakeParse> {
  const lower = text.toLowerCase();
  const data: IntakeParse['data'] = {};
  let hits = 0;

  const attendeeMatch = lower.match(/(\d{1,5})\s*(?:people|guests|attendees|pax|persons)?/);
  if (attendeeMatch && /(people|guests|attendees|pax|persons|for\s+\d)/.test(lower)) {
    data.attendees = parseInt(attendeeMatch[1], 10);
    hits++;
  }

  for (const [kw, type] of Object.entries(TYPE_KEYWORDS)) {
    if (lower.includes(kw)) { data.type = type; hits++; break; }
  }

  const dateMatch = lower.match(
    /(\d{1,2})\s*(?:st|nd|rd|th)?\s*(january|february|march|april|may|june|july|august|september|october|november|december)/,
  );
  if (dateMatch) { data.date = `${dateMatch[1]} ${dateMatch[2]}`; hits++; }

  const durMatch = lower.match(/(\d{1,2})\s*(?:hour|hr)/);
  if (durMatch) { data.durationHours = parseInt(durMatch[1], 10); hits++; }

  const equipment = new Set<string>();
  for (const [kw, item] of Object.entries(EQUIP_KEYWORDS)) {
    if (lower.includes(kw)) equipment.add(item);
  }
  if (equipment.size) { data.equipment = [...equipment]; hits++; }

  // Confidence scales with how many fields we could extract (cap ~0.9 for rules).
  const confidence = Math.min(0.9, 0.35 + hits * 0.12);
  return { data, confidence, source: 'rules' };
}

/* ------------------------------------------------------------------ */
/* Onboarding: a free-text building description → proposed spaces+assets */
/* ------------------------------------------------------------------ */
export interface VenuePlan {
  venueType?: string;
  spaces: { name: string; kind: 'hall' | 'corridor' | 'entrance' | 'outdoor' | 'unit'; capacity: number; floor?: string }[];
  assetTypes: { name: string; category: 'seating' | 'tables' | 'audio' | 'video' | 'staging' | 'misc'; qty: number }[];
  source: 'rules' | 'llm';
}

const VENUE_SYSTEM =
  'You set up an events venue from a plain-language description written in ANY language ' +
  '(Albanian, English, Italian…). Reply with ONLY JSON: ' +
  '{venueType?, spaces:[{name, kind(one of hall|corridor|entrance|outdoor|unit), capacity(int), floor?}], ' +
  'assetTypes:[{name, category(one of seating|tables|audio|video|staging|misc), qty(int)}]}. ' +
  'Keep space/asset names in the user\'s language but use the English enum values for kind/category. ' +
  'Infer each room/space the user mentions with a sensible capacity and floor label. Always include a ' +
  'starter asset catalog (chairs, tables, microphones, projectors/screens) with quantities scaled to the largest space. No prose.';

/** Deterministic onboarding fallback — a sensible generic venue when no LLM/parse. */
function planVenueRules(description: string): VenuePlan {
  const lower = description.toLowerCase();
  const biggest = Math.max(50, ...[...lower.matchAll(/(\d{2,5})/g)].map((m) => parseInt(m[1], 10)).filter((n) => n <= 100000));
  return {
    spaces: [
      { name: 'Main Hall', kind: 'hall', capacity: biggest, floor: 'Ground' },
      { name: 'Meeting Room', kind: 'hall', capacity: Math.max(10, Math.round(biggest / 6)), floor: 'Ground' },
      { name: 'Entrance & Foyer', kind: 'entrance', capacity: 0, floor: 'Ground' },
    ],
    assetTypes: [
      { name: 'Chairs', category: 'seating', qty: biggest },
      { name: 'Tables', category: 'tables', qty: Math.max(4, Math.round(biggest / 8)) },
      { name: 'Microphones', category: 'audio', qty: 6 },
      { name: 'Projectors', category: 'video', qty: 2 },
    ],
    source: 'rules',
  };
}

/** Plan a venue from a free-text description (LLM when configured, rules otherwise). */
export async function planVenue(description: string): Promise<VenuePlan> {
  const rules = planVenueRules(description);
  if (!llmEnabled()) return rules;
  try {
    const raw = await llmChat({ system: VENUE_SYSTEM, user: description, json: true, maxTokens: 700 });
    const p = parseJsonLoose<{ venueType?: string; spaces?: unknown[]; assetTypes?: unknown[] }>(raw);
    if (!p || !Array.isArray(p.spaces) || p.spaces.length === 0) return rules;
    const KINDS = ['hall', 'corridor', 'entrance', 'outdoor', 'unit'];
    const CATS = ['seating', 'tables', 'audio', 'video', 'staging', 'misc'];
    const spaces = (p.spaces as Record<string, unknown>[]).slice(0, 40).map((s) => ({
      name: String(s.name ?? 'Space').slice(0, 120),
      kind: (KINDS.includes(String(s.kind)) ? String(s.kind) : 'hall') as VenuePlan['spaces'][number]['kind'],
      capacity: Math.max(0, Math.trunc(Number(s.capacity) || 0)),
      floor: s.floor ? String(s.floor).slice(0, 40) : undefined,
    }));
    const assetTypes = (Array.isArray(p.assetTypes) ? (p.assetTypes as Record<string, unknown>[]) : []).slice(0, 20).map((a) => ({
      name: String(a.name ?? 'Asset').slice(0, 80),
      category: (CATS.includes(String(a.category)) ? String(a.category) : 'misc') as VenuePlan['assetTypes'][number]['category'],
      qty: Math.max(0, Math.trunc(Number(a.qty) || 0)),
    }));
    return { venueType: p.venueType ? String(p.venueType).slice(0, 60) : undefined, spaces, assetTypes: assetTypes.length ? assetTypes : rules.assetTypes, source: 'llm' };
  } catch {
    return rules;
  }
}

/* ------------------------------------------------------------------ */
/* AI work-splitting: divide an event's setup among on-shift workers    */
/* ------------------------------------------------------------------ */
export interface SplitInput {
  eventName: string;
  items: { name: string; qty: number }[]; // reserved assets to move/set up
  workers: { membershipId: string; name: string }[];
}
export interface SplitAssignment { membershipId: string; name: string; title: string }
export interface SplitPlan { assignments: SplitAssignment[]; source: 'rules' | 'llm' }

/** Deterministic fallback: round-robin the items across workers. */
function splitWorkRules(input: SplitInput): SplitPlan {
  const assignments: SplitAssignment[] = [];
  if (input.workers.length === 0) return { assignments, source: 'rules' };
  input.items.forEach((item, i) => {
    const w = input.workers[i % input.workers.length];
    assignments.push({ membershipId: w.membershipId, name: w.name, title: `Set up ${item.qty} ${item.name}` });
  });
  return { assignments, source: 'rules' };
}

const SPLIT_SYSTEM =
  'You are an operations manager dividing event setup work fairly among on-shift staff. ' +
  'Given the event, the items to set up (with quantities) and the available workers, output ONLY ' +
  'JSON: {assignments:[{membershipId, title}]}. Each title is a short imperative task like ' +
  '"Set up 20 chairs". Split big quantities across workers when sensible; use only the given ' +
  'membershipId values; keep the workload balanced.';

/** Suggest a fair division of setup work (LLM when available, round-robin otherwise). */
export async function splitWork(input: SplitInput): Promise<SplitPlan> {
  const rules = splitWorkRules(input);
  if (!llmEnabled() || input.workers.length === 0 || input.items.length === 0) return rules;
  try {
    const raw = await llmChat({
      system: SPLIT_SYSTEM,
      user: JSON.stringify({ event: input.eventName, items: input.items, workers: input.workers }),
      json: true,
      maxTokens: 500,
    });
    const p = parseJsonLoose<{ assignments?: { membershipId?: string; title?: string }[] }>(raw);
    const valid = (p?.assignments ?? [])
      .map((a) => {
        const w = input.workers.find((x) => x.membershipId === a.membershipId);
        return w && a.title ? { membershipId: w.membershipId, name: w.name, title: String(a.title).slice(0, 200) } : null;
      })
      .filter(Boolean) as SplitAssignment[];
    return valid.length ? { assignments: valid, source: 'llm' } : rules;
  } catch {
    return rules;
  }
}

export interface CopilotContext {
  inventory: AvailabilityRow[];
  spaces: { name: string; capacity: number; color?: string | null; kind?: string | null; floor?: string | null; features?: string[] | null }[];
  events?: { name: string; spaceName?: string | null; status?: string | null; startsAt?: Date | string | null }[];
}

export interface CopilotAnswer {
  answer: string;
  facts: { label: string; value: string }[];
  source: 'rules' | 'llm';
}

const COPILOT_SYSTEM =
  'You are Flowchestra Copilot, an experienced operations manager for an events venue. ' +
  'You can see the live workspace data: every space (with its type — indoor hall, outdoor, ' +
  'corridor, entrance, room — capacity and floor), live asset availability, and upcoming ' +
  'events. Use ONLY that data; never invent names or numbers. ' +
  'Reason like a helpful colleague: if a space will not work (too small, outdoor while it is ' +
  'raining, or already booked), recommend the best ALTERNATIVE by name and how to make it ' +
  'work (e.g. move 20 people and their chairs into an indoor hall that fits, combine two halls, ' +
  'relocate chairs from another space). Be specific with numbers and propose the next action. ' +
  'Answer-first, 1–3 short sentences, no emoji, no greetings. ' +
  'CRITICAL: detect the language of the user\'s last message and write your ENTIRE reply in that ' +
  'exact same language (e.g. Albanian → Albanian, Italiano → Italiano, English → English).';

/**
 * Grounded copilot. When an LLM is configured it phrases the answer from live data;
 * otherwise (or on any error) it uses the deterministic engine. The `facts` chips are
 * ALWAYS computed deterministically so the numbers on screen are exact and grounded.
 */
export async function askCopilot(
  question: string,
  ctx: CopilotContext,
  history?: { role: 'user' | 'assistant'; content: string }[],
): Promise<CopilotAnswer> {
  const rules = await askCopilotRules(question, ctx);
  if (!llmEnabled()) return rules;
  // Token + accuracy optimization: send only event-capable spaces (capacity > 0),
  // largest first, so the model spends fewer tokens and reliably picks the biggest space.
  const sortedSpaces = ctx.spaces.filter((s) => s.capacity > 0).sort((a, b) => b.capacity - a.capacity);
  // Rich, compact grounding: every space with its type/indoor flag/floor/features, live
  // inventory, and which spaces are already taken by upcoming events — enough for the
  // model to reason about relocation, weather, seating and conflicts.
  const bookedSpaces = new Set((ctx.events ?? []).map((e) => e.spaceName).filter(Boolean));
  const liveData = JSON.stringify({
    spaces: [...ctx.spaces]
      .sort((a, b) => b.capacity - a.capacity)
      .map((s) => ({
        name: s.name, capacity: s.capacity, type: s.kind ?? 'hall',
        indoor: (s.kind ?? 'hall') !== 'outdoor', floor: s.floor ?? undefined,
        features: s.features && s.features.length ? s.features : undefined,
        booked: bookedSpaces.has(s.name) || undefined,
      })),
    inventory: ctx.inventory.map((i) => ({ name: i.name, available: i.available, total: i.total })),
    upcomingEvents: (ctx.events ?? []).slice(0, 10).map((e) => ({ name: e.name, space: e.spaceName ?? null, status: e.status ?? null })),
  });
  // Deterministic reference facts handed to the model so it phrases rather than computes
  // capacity (cheap models like gpt-4o-mini otherwise mis-pick the largest space). Grounds
  // the answer in the verified rules verdict; the LLM only writes the prose.
  const largest = sortedSpaces[0];
  const askedN = (question.match(/\d{1,5}/) || [])[0];
  const fit = askedN ? sortedSpaces.filter((s) => s.capacity >= Number(askedN)).slice(-1)[0] : undefined;
  const ref = [
    largest ? `largest space: ${largest.name} (${largest.capacity})` : '',
    askedN ? (fit ? `smallest space that fits ${askedN}: ${fit.name} (${fit.capacity})` : `no single space fits ${askedN}`) : '',
  ].filter(Boolean).join('; ');

  // Cache only single-turn questions (multi-turn replies depend on the conversation).
  const cacheable = !history?.length;
  const cacheKey = `${question.toLowerCase().trim()}::${liveData}`;
  if (cacheable) {
    const cached = cacheGet(cacheKey);
    if (cached) return cached;
  }
  try {
    const answer = await llmChat({
      // Primer + few-shot "training" steer the phrasing; 1–2 sentence answers need little
      // output budget on a non-thinking model — keeps token cost low.
      system: `${COPILOT_SYSTEM}\n\n${FLOWCHESTRA_PRIMER}`,
      examples: COPILOT_FEWSHOT,
      history,
      user: `Live workspace data:\n${liveData}\nReference (authoritative): ${ref}\n\nQuestion: ${question}`,
      maxTokens: 320, // a little more room for an advisory, multilingual answer
    });
    const result: CopilotAnswer = { answer, facts: rules.facts, source: 'llm' };
    if (cacheable) cacheSet(cacheKey, result);
    return result;
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[copilot llm fallback]', (e as Error).message);
    return rules; // graceful fallback to grounded rules answer
  }
}

/** Deterministic grounded copilot: answers "can we host N people?" from live tenant data. */
async function askCopilotRules(question: string, ctx: CopilotContext): Promise<CopilotAnswer> {
  const lower = question.toLowerCase();
  const nMatch = lower.match(/(\d{1,5})/);
  const facts: { label: string; value: string }[] = [];

  if (nMatch && /(host|fit|seat|people|guests|capacity)/.test(lower)) {
    const n = parseInt(nMatch[1], 10);
    const fits = ctx.spaces.filter((s) => s.capacity >= n).sort((a, b) => a.capacity - b.capacity);
    const chairs = ctx.inventory.find((i) => i.category === 'seating');
    const best = fits[0];
    facts.push({ label: 'Spaces that fit', value: String(fits.length) });
    if (chairs) facts.push({ label: 'Chairs available', value: `${chairs.available}/${chairs.total}` });

    if (!best) {
      return {
        answer: `No single space currently seats ${n}. Largest is ${Math.max(0, ...ctx.spaces.map((s) => s.capacity))}.`,
        facts,
        source: 'rules',
      };
    }
    const chairGap = chairs ? n - chairs.available : 0;
    const chairNote = chairs && chairGap > 0 ? ` Needs ${chairGap} more chairs — relocate from another space.` : '';
    return {
      answer: `Yes — ${best.name} fits ${n} (capacity ${best.capacity}).${chairNote}`,
      facts,
      source: 'rules',
    };
  }

  return {
    answer:
      'Ask about capacity ("Can we host 220 people?"), availability or inventory and I will answer from live workspace data.',
    facts,
    source: 'rules',
  };
}
