/**
 * AI training / evaluation harness — the "agent" you use to TUNE the assistant.
 *
 *   npm run ai:eval            (start the API + DB first)
 *
 * It drives the live copilot + intake parser through a labelled set of cases, scores
 * accuracy, and measures latency (incl. a cache cold-vs-warm comparison). Workflow:
 *   1. run it, read the score,
 *   2. improve the examples/primer in services/ai-knowledge.ts,
 *   3. run it again — the number should go up.
 * This is how you "train" a grounded assistant: better in-context examples, measured.
 */
import { Bot } from '../bots/client.js';

const c = { reset: '\x1b[0m', dim: '\x1b[2m', bold: '\x1b[1m', green: '\x1b[32m', red: '\x1b[31m', yellow: '\x1b[33m', cyan: '\x1b[36m', gray: '\x1b[90m' };

interface CopilotCase { q: string; expectFacts?: { fitsAtLeast?: number; fitsExactly?: number }; expectAny: string[] }
interface IntakeCase { text: string; expect: { attendees?: number; type?: string } }

// ---- Labelled evaluation set (against the provisioned eval building below) ----
const COPILOT_CASES: CopilotCase[] = [
  { q: 'Can we host 200 people?', expectFacts: { fitsAtLeast: 1 }, expectAny: ['main hall', 'hall', 'yes'] },
  { q: 'Can we host 5000 people?', expectFacts: { fitsExactly: 0 }, expectAny: ['no', 'largest', '220'] },
  { q: 'How many microphones are available?', expectAny: ['microphone', 'mic', '12'] },
  { q: 'Is the Main Hall big enough for 150 people?', expectAny: ['main hall', 'yes', '220'] },
];
const INTAKE_CASES: IntakeCase[] = [
  { text: 'A conference for 120 people on October 9 for 6 hours with a projector and 2 microphones', expect: { attendees: 120, type: 'conference' } },
  { text: 'small hands-on workshop for about 45 people next Tuesday', expect: { attendees: 45, type: 'workshop' } },
  { text: 'evening gala dinner for 300 guests, we need a stage and microphones', expect: { attendees: 300 } },
];

interface CopilotResp { answer: string; facts: { label: string; value: string }[]; source: string }
interface IntakeResp { parsed: { data: { attendees?: number; type?: string }; source: string } }

const ms = (start: number) => Math.round(performance.now() - start);
const fitsCount = (facts: { label: string; value: string }[]) =>
  Number(facts.find((f) => f.label === 'Spaces that fit')?.value ?? 'NaN');

async function main() {
  // The app ships empty — register a fresh building and provision known data so the
  // labelled cases have something to ground against.
  const bot = new Bot('eval');
  await bot.registerBuilding(`Eval ${Date.now().toString(36)}`, `eval+${Date.now()}@flowchestra.test`, 'evalpass12');
  const floor = (await bot.post<{ id: string }>('/floors', { name: 'Ground', level: 0, capacity: 400 })).body;
  await bot.post('/spaces', { name: 'Main Hall', kind: 'hall', capacity: 220, floorId: floor.id });
  await bot.post('/spaces', { name: 'Side Room', kind: 'hall', capacity: 60, floorId: floor.id });
  const wh = (await bot.get<{ id: string }[]>('/warehouses')).body[0];
  const mics = (await bot.post<{ id: string }>('/products', { name: 'Microphones', category: 'audio', icon: 'mic' })).body;
  await bot.put(`/products/${mics.id}/stock`, { warehouseId: wh.id, qty: 12 });

  const lat: number[] = [];
  let pass = 0, total = 0;
  let llmActive = false;
  const lines: string[] = [];

  // ---- Copilot ----
  lines.push(`\n ${c.bold}Copilot${c.reset}`);
  for (const t of COPILOT_CASES) {
    total++;
    const start = performance.now();
    const r = await bot.post<CopilotResp>('/copilot/ask', { question: t.q });
    const took = ms(start); lat.push(took);
    if (r.body.source === 'llm') llmActive = true;
    const a = (r.body.answer ?? '').toLowerCase();
    const answerOk = t.expectAny.some((k) => a.includes(k.toLowerCase()));
    const fitsOk =
      !t.expectFacts ? true :
      t.expectFacts.fitsExactly !== undefined ? fitsCount(r.body.facts) === t.expectFacts.fitsExactly :
      t.expectFacts.fitsAtLeast !== undefined ? fitsCount(r.body.facts) >= t.expectFacts.fitsAtLeast : true;
    const ok = r.ok && answerOk && fitsOk;
    if (ok) pass++;
    lines.push(`   ${ok ? c.green + '✓' : c.red + '✗'}${c.reset} ${t.q} ${c.gray}${took}ms · ${r.body.source}${c.reset}`);
    if (!ok) lines.push(`     ${c.red}↳ answer="${r.body.answer}"${c.reset}`);
  }

  // ---- Intake ----
  lines.push(`\n ${c.bold}Intake${c.reset}`);
  for (const t of INTAKE_CASES) {
    total++;
    const start = performance.now();
    const r = await bot.post<IntakeResp>('/event-requests', { raw_text: t.text, channel: 'web' });
    const took = ms(start); lat.push(took);
    if (r.body.parsed?.source === 'llm') llmActive = true;
    const d = r.body.parsed?.data ?? {};
    const attOk = t.expect.attendees === undefined || d.attendees === t.expect.attendees;
    const typeOk = t.expect.type === undefined || d.type === t.expect.type;
    const ok = r.ok && attOk && typeOk;
    if (ok) pass++;
    lines.push(`   ${ok ? c.green + '✓' : c.red + '✗'}${c.reset} ${t.text.slice(0, 48)}… ${c.gray}${took}ms · ${r.body.parsed?.source}${c.reset}`);
    if (!ok) lines.push(`     ${c.red}↳ got attendees=${d.attendees} type=${d.type}${c.reset}`);
  }

  // ---- Cache cold-vs-warm (optimization check) ----
  // Use a question NOT asked above, so "cold" is a real LLM round-trip and "warm" is the
  // cache hit — the honest measure of the cache speedup.
  const q = 'Can we host 175 people for a product launch?';
  const c1 = performance.now(); await bot.post('/copilot/ask', { question: q }); const cold = ms(c1);
  const w1 = performance.now(); await bot.post('/copilot/ask', { question: q }); const warm = ms(w1);
  lines.push(`\n ${c.bold}Cache${c.reset}  cold ${cold}ms → warm ${warm}ms ${c.gray}(${cold > 0 ? Math.round((1 - warm / cold) * 100) : 0}% faster on repeat)${c.reset}`);

  // ---- Scorecard ----
  const avg = Math.round(lat.reduce((s, n) => s + n, 0) / lat.length);
  const p95 = lat.slice().sort((a, b) => a - b)[Math.floor(lat.length * 0.95)] ?? avg;
  const acc = Math.round((pass / total) * 100);
  const head = `${c.bold}${c.cyan}Flowchestra AI eval${c.reset}  ${c.gray}mode: ${llmActive ? 'LLM (live)' : 'deterministic fallback'}${c.reset}`;
  const score = `${pass === total ? c.green : c.yellow}${c.bold}accuracy ${pass}/${total} (${acc}%)${c.reset} ${c.gray}· avg ${avg}ms · p95 ${p95}ms${c.reset}`;
  // eslint-disable-next-line no-console
  console.log([head, ...lines, '', score].join('\n'));
  process.exit(pass === total ? 0 : 1);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('\x1b[31mAI eval failed:\x1b[0m', (err as Error).message, '\n(Is the API running on http://localhost:4000 ?)');
  process.exit(1);
});
