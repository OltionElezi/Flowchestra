/**
 * Native API client. Mirrors the web client's token handling (apps/web/src/lib/api.ts):
 * attaches the tenant-scoped bearer token, and on a 401 transparently refreshes ONCE via
 * the two-step web flow — POST /auth/refresh (unscoped) then POST /tenants/:id/switch
 * (re-scope to the active tenant) — persisting the new token. The session is owned by
 * SessionContext, which injects it here and is notified when the token rotates.
 */
import { type Session, saveSession } from '../auth/sessionStore';

let session: Session | null = null;
let onChange: ((s: Session | null) => void) | null = null;

export function setApiSession(s: Session | null): void { session = s; }
export function onSessionChange(cb: (s: Session | null) => void): void { onChange = cb; }
export function apiBase(): string | null { return session?.apiBase ?? null; }

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

async function raw(path: string, init: RequestInit): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body != null) headers.set('Content-Type', 'application/json');
  if (session?.access) headers.set('Authorization', `Bearer ${session.access}`);
  return fetch(`${session?.apiBase ?? ''}${path}`, { ...init, headers });
}

async function tryRefresh(): Promise<boolean> {
  if (!session?.refresh) return false;
  try {
    const r = await fetch(`${session.apiBase}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: session.refresh }),
    });
    if (!r.ok) return false;
    const { access } = (await r.json()) as { access: string };
    // /auth/refresh issues an UNSCOPED token — re-scope it to the active tenant.
    const sw = await fetch(`${session.apiBase}/tenants/${session.tenantId}/switch`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${access}` },
    });
    if (!sw.ok) return false;
    const body = (await sw.json()) as { access: string };
    session = { ...session, access: body.access };
    await saveSession(session);
    onChange?.(session);
    return true;
  } catch {
    return false;
  }
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  if (!session) throw new ApiError(0, 'Not signed in');
  let res = await raw(path, init);
  if (res.status === 401 && (await tryRefresh())) res = await raw(path, init);
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, (body as { error?: string })?.error ?? res.statusText, body);
  return body as T;
}

export const get = <T>(path: string) => api<T>(path);
export const post = <T>(path: string, body?: unknown) =>
  api<T>(path, { method: 'POST', body: body == null ? undefined : JSON.stringify(body) });
export const patch = <T>(path: string, body?: unknown) =>
  api<T>(path, { method: 'PATCH', body: body == null ? undefined : JSON.stringify(body) });
export const del = <T>(path: string) => api<T>(path, { method: 'DELETE' });
