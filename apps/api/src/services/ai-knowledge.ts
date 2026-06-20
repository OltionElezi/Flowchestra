/**
 * AI "training" for Flowchestra — IN-CONTEXT learning, not weight training.
 *
 * This is the file you edit to teach/tune the assistant. It holds three things the
 * model is given on every call:
 *   1. a domain PRIMER (what Flowchestra is, the fixed vocabulary, the voice),
 *   2. few-shot COPILOT examples (question → ideal grounded answer), and
 *   3. few-shot INTAKE examples (free text → structured JSON).
 *
 * Few-shot examples are the cheapest, fastest "training" there is: add a good example
 * here and the model imitates it immediately — no GPUs, no cost, no redeploy of weights.
 * The eval harness (src/ai/eval.ts, `npm run ai:eval`) scores changes you make here.
 */

/** Domain primer prepended to every system prompt so the model reasons in Flowchestra terms. */
// Kept lean on purpose: free-tier LLM quotas are tight, so fewer prompt tokens = fewer
// rate-limit hits. Enough to fix terminology and voice; the live data does the rest.
export const FLOWCHESTRA_PRIMER = [
  'Flowchestra is an event-ops assistant for a venue. Spaces have a capacity; events reserve',
  'asset types (chairs, tables, microphones, projectors, screens). "Available" = stock minus',
  'active reservations. Answer-first, 1–2 sentences, sentence case, digits for numbers, no emoji.',
].join(' ');

export interface FewShot {
  user: string;
  assistant: string;
}

/**
 * Copilot few-shot — teaches answer-first phrasing grounded ONLY in given data. The
 * data referenced here is illustrative; at runtime the real live data is supplied.
 */
export const COPILOT_FEWSHOT: FewShot[] = [
  {
    user: 'Spaces: Blue Hall 220, Orange 160. Chairs 70/250. Q: Can we host 220 people?',
    assistant: 'Yes — Blue Hall fits 220 (capacity 220). Only 70 of 250 chairs are free, so relocate chairs before you confirm.',
  },
  {
    user: 'Spaces: Blue Hall 220, Green 120. Q: Can we host 500 people?',
    assistant: 'No single space seats 500 — the largest is Blue Hall at 220. Combine halls or split the event.',
  },
];

/**
 * Intake few-shot — teaches strict JSON extraction. Assistant turns are exactly the
 * JSON object the parser should emit (keys omitted when not inferable).
 */
export const INTAKE_FEWSHOT: FewShot[] = [
  {
    user: 'A conference for 120 people on October 9 for 6 hours with a projector and 2 microphones',
    assistant: '{"type":"conference","attendees":120,"date":"9 October","durationHours":6,"equipment":["projectors","microphones"]}',
  },
  {
    user: 'evening reception / mixer for 90 guests, mid-November, with a stage and mics',
    assistant: '{"type":"reception","attendees":90,"date":"mid-November","equipment":["staging","microphones"]}',
  },
];
