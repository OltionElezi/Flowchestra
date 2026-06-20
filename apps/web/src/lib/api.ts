/**
 * Minimal API client. Holds the access token in memory + the refresh token in
 * localStorage, attaches the bearer header, and transparently refreshes once on 401.
 * The active access token encodes the tenant — switching workspaces just swaps it.
 */
// Prefer an explicit VITE_API_URL; otherwise derive the API base from the host that
// served the page. This makes the SAME build work on localhost, the LAN IP, a phone
// over WiFi/hotspot, or the Electron shell — and survive the dev machine's IP changing
// (no .env edits). The API runs on :4000 on whatever host the page came from.
const envApi = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
const derivedApi =
  typeof window !== 'undefined' && window.location?.hostname
    ? `${window.location.protocol}//${window.location.hostname}:4000`
    : 'http://localhost:4000';
const BASE = envApi && envApi.length > 0 ? envApi : derivedApi;
const REFRESH_KEY = 'fc_refresh';

let accessToken: string | null = null;

export const tokens = {
  get access() { return accessToken; },
  setAccess(t: string | null) { accessToken = t; },
  get refresh() { return localStorage.getItem(REFRESH_KEY); },
  setRefresh(t: string | null) {
    if (t) localStorage.setItem(REFRESH_KEY, t);
    else localStorage.removeItem(REFRESH_KEY);
  },
};

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

async function raw(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  // Only declare a JSON body when one is actually sent. Setting this header on a
  // bodyless POST (e.g. /tenants/:id/switch) makes Fastify reject it with
  // "Body cannot be empty when content-type is set to 'application/json'".
  if (init.body != null) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  return fetch(`${BASE}${path}`, { ...init, headers });
}

async function tryRefresh(): Promise<boolean> {
  const refresh = tokens.refresh;
  if (!refresh) return false;
  const res = await raw('/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh }) });
  if (!res.ok) return false;
  const data = (await res.json()) as { access: string };
  accessToken = data.access;
  // /auth/refresh issues an UNSCOPED token (no active tenant). Re-scope it to the last
  // active workspace so tenant routes don't 403 with "Select a workspace first".
  const lastTenant = typeof localStorage !== 'undefined' ? localStorage.getItem('fc_last_tenant') : null;
  if (lastTenant) {
    const sw = await raw(`/tenants/${lastTenant}/switch`, { method: 'POST' });
    if (sw.ok) accessToken = ((await sw.json()) as { access: string }).access;
  }
  return true;
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  let res = await raw(path, init);
  if (res.status === 401 && (await tryRefresh())) {
    res = await raw(path, init);
  }
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, (body as { error?: string })?.error ?? res.statusText, body);
  }
  return body as T;
}

export const apiBase = BASE;

/** Fetch a binary file (e.g. a PDF) with auth and trigger a browser download. */
export async function downloadFile(path: string, filename: string): Promise<void> {
  let res = await raw(path);
  if (res.status === 401 && (await tryRefresh())) res = await raw(path);
  if (!res.ok) throw new ApiError(res.status, res.statusText);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  a.remove(); URL.revokeObjectURL(url);
}
