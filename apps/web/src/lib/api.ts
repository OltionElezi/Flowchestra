/**
 * Minimal API client. Holds the access token in memory + the refresh token in
 * localStorage, attaches the bearer header, and transparently refreshes once on 401.
 * The active access token encodes the tenant — switching workspaces just swaps it.
 */
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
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
  headers.set('Content-Type', 'application/json');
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
