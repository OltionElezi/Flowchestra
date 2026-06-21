/**
 * Auth + active-tenant state. On mount, if a refresh token exists we restore the
 * session via /me. Login stores tokens; selectTenant swaps the access token for a
 * tenant-scoped one (the basis for RLS + the themed workspace).
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Role, CrewTeam, TenantSummary } from '@flowchestra/shared';
import { api, tokens } from '../lib/api';
import { postSession, postSessionCleared } from '../lib/nativeBridge';

interface MeUser { id: string; email: string; name: string; avatarUrl: string | null; isPlatformAdmin?: boolean }
interface ActiveTenant { id: string; name: string; slug: string; currency: string; timezone: string }

interface AuthState {
  user: MeUser | null;
  tenants: TenantSummary[];
  activeTenant: ActiveTenant | null;
  role: Role | null;
  team: CrewTeam | null;
  isPlatformAdmin: boolean;
  navOverrides: Record<string, boolean>;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerVenue: (input: RegisterVenueInput) => Promise<void>;
  selectTenant: (id: string) => Promise<void>;
  logout: () => Promise<void>;
}

export interface RegisterVenueInput {
  businessName: string; ownerName: string; email: string; password: string;
  venueType?: string; currency?: string; timezone?: string;
}

const Ctx = createContext<AuthState | null>(null);
export const useAuth = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used within AuthProvider');
  return v;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MeUser | null>(null);
  const [tenants, setTenants] = useState<TenantSummary[]>([]);
  const [activeTenant, setActiveTenant] = useState<ActiveTenant | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [team, setTeam] = useState<CrewTeam | null>(null);
  const [navOverrides, setNavOverrides] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);

  const loadMe = useCallback(async () => {
    const me = await api<{ user: MeUser; tenants: TenantSummary[]; activeTenantId: string | null; navOverrides?: Record<string, boolean> }>('/me');
    setUser(me.user);
    setTenants(me.tenants);
    setNavOverrides(me.navOverrides ?? {});
    return me;
  }, []);

  const selectTenant = useCallback(async (id: string) => {
    const res = await api<{ access: string; tenant: ActiveTenant; role: Role }>(
      `/tenants/${id}/switch`,
      { method: 'POST' },
    );
    tokens.setAccess(res.access);
    setActiveTenant(res.tenant);
    setRole(res.role);
    setTeam((res as { team?: CrewTeam | null }).team ?? null);
    localStorage.setItem('fc_last_tenant', id);
    const me = await loadMe(); // refresh per-tenant nav overrides for the newly active workspace
    // Hand the tenant-scoped session to the native shell (no-op in a browser).
    postSession({
      access: res.access, refresh: tokens.refresh, tenantId: id, role: res.role,
      userId: me.user.id, name: me.user.name, email: me.user.email, avatarUrl: me.user.avatarUrl,
    });
  }, [loadMe]);

  // Restore session from a stored refresh token on first load.
  useEffect(() => {
    (async () => {
      if (!tokens.refresh) { setReady(true); return; }
      try {
        await api('/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh: tokens.refresh }) })
          .then((r) => tokens.setAccess((r as { access: string }).access));
        const me = await loadMe();
        const last = localStorage.getItem('fc_last_tenant');
        const pick = me.tenants.find((t) => t.id === last) ?? me.tenants[0];
        if (pick) await selectTenant(pick.id);
      } catch {
        tokens.setRefresh(null);
      } finally {
        setReady(true);
      }
    })();
  }, [loadMe, selectTenant]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ user: MeUser; access: string; refresh: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    tokens.setAccess(res.access);
    tokens.setRefresh(res.refresh);
    setUser(res.user);
    setTeam(null);
    const me = await loadMe();
    const last = localStorage.getItem('fc_last_tenant');
    const pick = me.tenants.find((t) => t.id === last) ?? me.tenants[0];
    if (pick) await selectTenant(pick.id);
  }, [loadMe, selectTenant]);

  // Self-serve: create a brand-new isolated workspace and sign straight into it. The
  // register response already returns a tenant-scoped access token (role owner).
  const registerVenue = useCallback(async (input: RegisterVenueInput) => {
    const res = await api<{ user: MeUser; tenant: ActiveTenant; role: Role; access: string; refresh: string }>(
      '/onboarding/register',
      { method: 'POST', body: JSON.stringify(input) },
    );
    tokens.setAccess(res.access);
    tokens.setRefresh(res.refresh);
    setUser(res.user);
    setActiveTenant(res.tenant);
    setRole(res.role);
    setTeam((res as { team?: CrewTeam | null }).team ?? null);
    localStorage.setItem('fc_last_tenant', res.tenant.id);
    const me = await loadMe(); // populate the workspace switcher
    setTenants(me.tenants);
    postSession({
      access: res.access, refresh: tokens.refresh, tenantId: res.tenant.id, role: res.role,
      userId: res.user.id, name: res.user.name, email: res.user.email, avatarUrl: res.user.avatarUrl,
    });
  }, [loadMe]);

  const logout = useCallback(async () => {
    try { await api('/auth/logout', { method: 'POST', body: JSON.stringify({ refresh: tokens.refresh }) }); }
    catch { /* ignore */ }
    tokens.setAccess(null);
    tokens.setRefresh(null);
    setUser(null); setTenants([]); setActiveTenant(null); setRole(null); setTeam(null);
    postSessionCleared(); // tell the native shell the session ended (no-op in a browser)
  }, []);

  return (
    <Ctx.Provider value={{ user, tenants, activeTenant, role, team, isPlatformAdmin: !!user?.isPlatformAdmin, navOverrides, ready, login, registerVenue, selectTenant, logout }}>
      {children}
    </Ctx.Provider>
  );
}
