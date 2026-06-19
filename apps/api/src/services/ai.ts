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

/** Deterministic intake parser. Extracts type, attendees, date and equipment. */
export async function parseIntake(text: string): Promise<IntakeParse> {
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

export interface CopilotContext {
  inventory: AvailabilityRow[];
  spaces: { name: string; capacity: number; color: string | null }[];
}

export interface CopilotAnswer {
  answer: string;
  facts: { label: string; value: string }[];
  source: 'rules' | 'llm';
}

/** Grounded copilot: answers "can we host N people?" from live tenant data. */
export async function askCopilot(question: string, ctx: CopilotContext): Promise<CopilotAnswer> {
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
