import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.string().url(),
  DATABASE_MIGRATE_URL: z.string().url().optional(),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  API_PORT: z.coerce.number().default(4000),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  ACCESS_TOKEN_TTL: z.coerce.number().default(900),
  REFRESH_TOKEN_TTL: z.coerce.number().default(60 * 60 * 24 * 30),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  // Generous global per-IP API limit (an SPA fires several calls per view). Auth
  // endpoints get a much stricter per-route limit for brute-force protection.
  RATE_LIMIT_MAX: z.coerce.number().default(600),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().default(20),
  ANTHROPIC_API_KEY: z.string().optional().default(''),
  // Optional LLM for the copilot + intake parser. Provider-agnostic via any
  // OpenAI-compatible endpoint (OpenAI, Groq, Ollama, Gemini…). When LLM_API_KEY is
  // empty the AI services fall back to the deterministic rules engine. Defaults target
  // OpenAI with the cheap, fast gpt-4o-mini (token-optimised).
  LLM_API_KEY: z.string().optional().default(''),
  LLM_BASE_URL: z.string().url().default('https://api.openai.com/v1'),
  LLM_MODEL: z.string().default('gpt-4o-mini'),
  // Email (Resend by default). Empty key → emails are simulated (logged + stored as a
  // notification) so the whole flow works without a provider. EMAIL_FROM is the sender.
  RESEND_API_KEY: z.string().optional().default(''),
  EMAIL_FROM: z.string().default('Flowchestra <onboarding@resend.dev>'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:\n', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
