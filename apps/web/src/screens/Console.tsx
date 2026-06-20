/**
 * Management console shell — tenant-themed via [data-tenant] (the slug matches the
 * theme scopes in tokens/colors.css), org/tenant switcher, nav, and the realtime
 * socket scoped to the active tenant. Mirrors ui_kits/backstage/AppShell.jsx.
 */
import { useEffect, useMemo, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { useAuth } from '../auth/AuthContext';
import { tokens } from '../lib/api';
import { connectSocket } from '../lib/socket';
import { Dashboard } from './Dashboard';
import { Copilot } from './Copilot';
import { Intake } from './Intake';
import { Calendar } from './Calendar';
import { Inventory } from './Inventory';
import { Building } from './Building';
import { Floors } from './Floors';
import { Planner } from './Planner';
import { MyTasks } from './MyTasks';
import { TaskTracking } from './TaskTracking';
import { Shifts } from './Shifts';
import { Clients } from './Clients';
import { Analytics } from './Analytics';
import { Billing } from './Billing';
import { Audit } from './Audit';
import { Settings } from './Settings';
import { NotificationBell } from './NotificationBell';
import type { Role } from '@flowchestra/shared';

// Each role sees only the panels it can actually use (the server enforces the same
// rules; this keeps the UI honest so e.g. crew never lands on a 403). admin > ops >
// crew > viewer (owner is a legacy alias of admin). Write actions inside a screen are
// gated separately by role.
const ALL: Role[] = ['owner', 'admin', 'ops', 'crew', 'viewer'];
// Crew live entirely on the My Tasks floor board — every other panel is staff-only.
const STAFF: Role[] = ['owner', 'admin', 'ops', 'viewer'];
const NAV = [
  { id: 'dashboard', label: 'Mission Control', roles: STAFF },
  { id: 'copilot', label: 'Copilot', roles: STAFF },
  { id: 'intake', label: 'New Request', roles: ['owner', 'admin', 'ops'] as Role[] },
  { id: 'calendar', label: 'Calendar', roles: STAFF },
  { id: 'building', label: 'Building', roles: STAFF },
  { id: 'floors', label: 'Floors & Rooms', roles: ['owner', 'admin'] as Role[] },
  { id: 'inventory', label: 'Inventory', roles: STAFF },
  { id: 'clients', label: 'Clients', roles: ['owner', 'admin', 'ops'] as Role[] },
  { id: 'planner', label: 'Operations', roles: STAFF },
  { id: 'mytasks', label: 'My Tasks', roles: ALL },
  { id: 'tasks', label: 'Task Tracking', roles: ALL },
  { id: 'shifts', label: 'Shifts', roles: ALL },
  { id: 'analytics', label: 'Analytics', roles: ['owner', 'admin', 'ops', 'viewer'] as Role[] },
  { id: 'billing', label: 'Billing', roles: ['owner', 'admin'] as Role[] },
  { id: 'audit', label: 'Audit Log', roles: ['owner', 'admin'] as Role[] },
  { id: 'settings', label: 'Settings & Team', roles: STAFF },
] as const;
type ScreenId = (typeof NAV)[number]['id'];

export function Console() {
  const { user, tenants, activeTenant, role, navOverrides, selectTenant, logout } = useAuth();
  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const r: Role = role ?? 'viewer';
  // Filter the nav to this role's panel, then apply the admin-set per-user overrides
  // (navOverrides[id] = true forces visible, false forces hidden). dashboard is always on.
  const nav = NAV.filter((n) => {
    const ov = navOverrides[n.id];
    if (ov === false && n.id !== 'dashboard') return false;
    if (ov === true) return true;
    return n.roles.includes(r);
  });
  // If the active screen isn't in this role's panel (e.g. after switching workspace to a
  // lower role), fall back to Mission Control.
  const activeScreen: ScreenId = nav.some((n) => n.id === screen) ? screen : ((nav[0]?.id ?? 'dashboard') as ScreenId);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  // (Re)connect realtime whenever the active tenant (and thus the access token) changes.
  useEffect(() => {
    if (!activeTenant || !tokens.access) return;
    const s = connectSocket(tokens.access);
    setSocket(s);
    return () => { s.disconnect(); };
  }, [activeTenant?.id]);

  const title = useMemo(() => NAV.find((n) => n.id === activeScreen)?.label ?? '', [activeScreen]);
  const tenantSlug = activeTenant?.slug ?? 'default';

  return (
    <div data-tenant={tenantSlug} style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--surface-canvas)', fontFamily: 'var(--font-sans)' }}>
      {/* Sidebar */}
      <aside style={{ width: 'var(--sidebar-w)', flex: 'none', background: 'var(--concrete-900)', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-inverse)' }}>
        <div style={{ position: 'relative', padding: '14px 12px 12px' }}>
          <button onClick={() => setSwitcherOpen((o) => !o)} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
            borderRadius: 'var(--radius-md)', border: '1px solid var(--border-inverse)',
            background: 'rgba(255,255,255,0.04)', cursor: 'pointer', textAlign: 'left',
          }}>
            <span style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700 }}>
              {activeTenant?.name?.[0] ?? 'F'}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-sm)', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeTenant?.name ?? 'Select workspace'}
              </div>
              <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--concrete-400)', textTransform: 'capitalize' }}>{role ?? ''}</div>
            </div>
            <span style={{ color: 'var(--concrete-400)' }}>▾</span>
          </button>
          {switcherOpen && (
            <>
              <div onClick={() => setSwitcherOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 60 }} />
              <div style={{ position: 'absolute', left: 12, right: 12, top: 60, zIndex: 70, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, padding: '10px 12px 6px' }}>
                  Your workspaces
                </div>
                {tenants.map((t) => (
                  <button key={t.id} data-tenant={t.slug} onClick={() => { selectTenant(t.id); setSwitcherOpen(false); }} style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', border: 'none',
                    background: t.id === activeTenant?.id ? 'var(--surface-sunken)' : 'transparent', cursor: 'pointer', textAlign: 'left',
                  }}>
                    <span style={{ width: 26, height: 26, borderRadius: 'var(--radius-sm)', background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12 }}>
                      {t.name[0]}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{t.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{t.plan} · {t.role}</div>
                    </div>
                    {t.id === activeTenant?.id && <span style={{ color: 'var(--tenant-accent)' }}>✓</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 12px' }}>
          {nav.map((n) => {
            const active = activeScreen === n.id;
            return (
              <button key={n.id} onClick={() => setScreen(n.id)} style={{
                position: 'relative', display: 'flex', alignItems: 'center', gap: 11, padding: '10px 12px',
                borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer', textAlign: 'left',
                background: active ? 'rgba(255,255,255,0.10)' : 'transparent',
                color: active ? '#fff' : 'var(--concrete-300)',
                fontSize: 'var(--text-md)', fontWeight: active ? 600 : 500,
              }}>
                {active && <span style={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 999, background: 'var(--tenant-accent)' }} />}
                {n.label}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', padding: 16, borderTop: '1px solid var(--border-inverse)' }}>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--concrete-300)', marginBottom: 10 }}>{user?.name}</div>
          <button onClick={logout} style={{
            width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
            border: '1px solid var(--border-inverse)', background: 'transparent', color: 'var(--concrete-400)', fontSize: 'var(--text-sm)',
          }}>Sign out</button>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ height: 'var(--topbar-h)', flex: 'none', display: 'flex', alignItems: 'center', gap: 16, padding: '0 28px', background: 'var(--surface-card)', borderBottom: '1px solid var(--border-subtle)' }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>{title}</h1>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
            <NotificationBell socket={socket} tenantId={activeTenant?.id} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: socket?.connected ? 'var(--status-available)' : 'var(--text-faint)' }}>
              {socket?.connected ? '● live' : '○ offline'}
            </span>
          </div>
        </header>
        <main style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          {activeScreen === 'dashboard' && <Dashboard socket={socket} />}
          {activeScreen === 'copilot' && <Copilot />}
          {activeScreen === 'intake' && <Intake />}
          {activeScreen === 'calendar' && <Calendar />}
          {activeScreen === 'building' && <Building />}
          {activeScreen === 'floors' && <Floors />}
          {activeScreen === 'inventory' && <Inventory />}
          {activeScreen === 'clients' && <Clients />}
          {activeScreen === 'planner' && <Planner />}
          {activeScreen === 'mytasks' && <MyTasks socket={socket} />}
          {activeScreen === 'tasks' && <TaskTracking />}
          {activeScreen === 'shifts' && <Shifts />}
          {activeScreen === 'analytics' && <Analytics />}
          {activeScreen === 'billing' && <Billing />}
          {activeScreen === 'audit' && <Audit />}
          {activeScreen === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  );
}
