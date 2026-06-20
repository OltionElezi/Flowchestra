/**
 * Minimal provider-agnostic LLM client over the OpenAI-compatible Chat Completions API.
 * Works with Google Gemini (default), Groq, Ollama or any compatible endpoint — only
 * LLM_BASE_URL / LLM_API_KEY / LLM_MODEL change. Kept dependency-free (global fetch).
 *
 * Every caller MUST treat the LLM as best-effort: wrap calls and fall back to the
 * deterministic engine on any error, so the product works with no key and never hangs.
 */
import { env } from '../env.js';

export const llmEnabled = (): boolean => env.LLM_API_KEY.trim().length > 0;

interface ChatOpts {
  system: string;
  user: string;
  json?: boolean; // ask for a strict JSON object response
  examples?: { user: string; assistant: string }[]; // few-shot priming turns
  history?: { role: 'user' | 'assistant'; content: string }[]; // prior conversation turns
  maxTokens?: number;
  timeoutMs?: number;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Pull "retry in 1.04s" out of a 429 body; clamp to a sane wait. */
function retryDelayMs(body: string): number {
  const m = body.match(/retry in ([\d.]+)s/i);
  const secs = m ? parseFloat(m[1]) : 1.2;
  return Math.min(3000, Math.max(400, secs * 1000));
}

export async function llmChat(opts: ChatOpts): Promise<string> {
  const body = JSON.stringify({
    model: env.LLM_MODEL,
    temperature: 0.2,
    max_tokens: opts.maxTokens ?? 400,
    ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
    messages: [
      { role: 'system', content: opts.system },
      // Few-shot priming turns (in-context "training" from ai-knowledge.ts).
      ...(opts.examples ?? []).flatMap((e) => [
        { role: 'user', content: e.user },
        { role: 'assistant', content: e.assistant },
      ]),
      // Prior conversation turns so follow-ups have context ("what about 300?").
      ...(opts.history ?? []).map((h) => ({ role: h.role, content: h.content })),
      { role: 'user', content: opts.user },
    ],
  });

  // Up to 2 attempts so a transient free-tier per-minute 429 (which says "retry in ~1s")
  // doesn't bounce the user to the fallback. Any other error fails fast to the fallback.
  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 9000);
    try {
      const res = await fetch(`${env.LLM_BASE_URL.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.LLM_API_KEY}` },
        body,
      });
      if (res.status === 429 && attempt < maxAttempts) {
        const detail = await res.text().catch(() => '');
        clearTimeout(timer);
        await sleep(retryDelayMs(detail));
        continue; // one quick retry after the suggested backoff
      }
      if (!res.ok) {
        const detail = await res.text().catch(() => '');
        throw new Error(`LLM ${res.status}: ${detail.slice(0, 300)}`);
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const content = data.choices?.[0]?.message?.content?.trim();
      if (!content) throw new Error('LLM returned no content');
      return content;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error('LLM rate-limited after retry');
}

/** Parse a JSON object from an LLM reply, tolerating ```json fences. Returns null on failure. */
export function parseJsonLoose<T = unknown>(text: string): T | null {
  const cleaned = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
