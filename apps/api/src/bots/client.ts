/**
 * Bot — a simulated Flowchestra user that drives the public API exactly like the web
 * client (bearer tokens, tenant switch, refresh). Used by the test/monitor bots.
 */
export interface HttpResult<T = unknown> {
  status: number;
  ok: boolean;
  body: T;
}

const BASE = process.env.BOTS_API_URL ?? 'http://localhost:4000';

export class Bot {
  access: string | null = null;
  refresh: string | null = null;
  tenantId: string | null = null;
  role: string | null = null;

  constructor(public name: string, public base: string = BASE) {}

  async http<T = unknown>(method: string, path: string, body?: unknown): Promise<HttpResult<T>> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (this.access) headers.Authorization = `Bearer ${this.access}`;
    const res = await fetch(`${this.base}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    const parsed = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;
    return { status: res.status, ok: res.ok, body: parsed as T };
  }

  get<T = unknown>(path: string) { return this.http<T>('GET', path); }
  post<T = unknown>(path: string, body?: unknown) { return this.http<T>('POST', path, body ?? {}); }
  put<T = unknown>(path: string, body?: unknown) { return this.http<T>('PUT', path, body ?? {}); }
  patch<T = unknown>(path: string, body?: unknown) { return this.http<T>('PATCH', path, body ?? {}); }
  del<T = unknown>(path: string) { return this.http<T>('DELETE', path); }

  async login(email: string, password: string): Promise<void> {
    const r = await this.post<{ access: string; refresh: string }>('/auth/login', { email, password });
    if (!r.ok) throw new Error(`login failed (${r.status}): ${JSON.stringify(r.body)}`);
    this.access = r.body.access;
    this.refresh = r.body.refresh;
  }

  /** Self-serve register a brand-new building; this bot becomes its admin (token scoped). */
  async registerBuilding(businessName: string, email: string, password: string): Promise<{ tenantId: string }> {
    const r = await this.post<{ access: string; refresh: string; tenant: { id: string }; role: string }>(
      '/onboarding/register',
      { businessName, ownerName: this.name, email, password },
    );
    if (!r.ok) throw new Error(`register failed (${r.status}): ${JSON.stringify(r.body)}`);
    this.access = r.body.access;
    this.refresh = r.body.refresh;
    this.tenantId = r.body.tenant.id;
    this.role = r.body.role;
    return { tenantId: r.body.tenant.id };
  }

  async switchTo(slug: string): Promise<void> {
    const me = await this.get<{ tenants: { id: string; slug: string }[] }>('/me');
    if (!me.ok) throw new Error(`/me failed (${me.status})`);
    const t = me.body.tenants.find((x) => x.slug === slug);
    if (!t) throw new Error(`not a member of ${slug}`);
    const sw = await this.post<{ access: string; role: string }>(`/tenants/${t.id}/switch`);
    if (!sw.ok) throw new Error(`switch failed (${sw.status})`);
    this.access = sw.body.access;
    this.tenantId = t.id;
    this.role = sw.body.role;
  }
}
