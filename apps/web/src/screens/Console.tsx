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
import { Planner } from './Planner';
import { Analytics } from './Analytics';
import { Billing } from './Billing';
import { Audit } from './Audit';
import { Settings } from './Settings';

const NAV = [
  { id: 'dashboard', label: 'Mission Control' },
  { id: 'copilot', label: 'Copilot' },
  { id: 'intake', label: 'New Request' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'planner', label: 'Operations' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'billing', label: 'Billing' },
  { id: 'audit', label: 'Audit Log' },
  { id: 'settings', label: 'Settings & Team' },
] as const;
type ScreenId = (typeof NAV)[number]['id'];

export function Console() {
  const { user, tenants, activeTenant, role, selectTenant, logout } = useAuth();
  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  // (Re)connect realtime whenever the active tenant (and thus the access token) changes.
  useEffect(() => {
    if (!activeTenant || !tokens.access) return;
    const s = connectSocket(tokens.access);
    setSocket(s);
    return () => { s.disconnect(); };
  }, [activeTenant?.id]);

  const title = useMemo(() => NAV.find((n) => n.id === screen)?.label ?? '', [screen]);
  const tenantSlug = activeTenant?.slug ?? 'pyramid';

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
          {NAV.map((n) => {
            const active = screen === n.id;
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
          <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: socket?.connected ? 'var(--status-available)' : 'var(--text-faint)' }}>
            {socket?.connected ? '● live' : '○ offline'}
          </span>
        </header>
        <main style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          {screen === 'dashboard' && <Dashboard socket={socket} />}
          {screen === 'copilot' && <Copilot />}
          {screen === 'intake' && <Intake />}
          {screen === 'calendar' && <Calendar />}
          {screen === 'inventory' && <Inventory />}
          {screen === 'planner' && <Planner />}
          {screen === 'analytics' && <Analytics />}
          {screen === 'billing' && <Billing />}
          {screen === 'audit' && <Audit />}
          {screen === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  );
}
