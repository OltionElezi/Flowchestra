// AppShell.jsx — Flowchestra management console: tenant-aware sidebar,
// org switcher, topbar + screen router. Exports App to window.
const { useState } = React;
const DS = window.PyramidBackstageDesignSystem_a16016;
const { Avatar, NotificationItem, Toast } = DS;

const TENANTS = [
  { id: 'pyramid', name: 'Pyramid of Tirana', initial: 'P', plan: 'Venue', spaces: '4 halls · 250 assets', currency: 'EUR', tz: 'Europe/Tirane' },
  { id: 'amphitheatre', name: 'Amphitheatre Co.', initial: 'A', plan: 'Single Space', spaces: '1 stage · 120 assets', currency: 'EUR', tz: 'Europe/Rome' },
  { id: 'opera', name: 'Opera House', initial: 'O', plan: 'Network', spaces: '3 venues · 900 assets', currency: 'GBP', tz: 'Europe/London' },
];

const NAV = [
  { id: 'dashboard', icon: 'layout-grid' },
  { id: 'intake', icon: 'sparkles' },
  { id: 'copilot', icon: 'message-square' },
  { id: 'calendar', icon: 'calendar' },
  { id: 'inventory', icon: 'package' },
  { id: 'planner', icon: 'list-checks' },
  { id: 'analytics', icon: 'trending-up' },
  { id: 'billing', icon: 'file-text' },
  { id: 'audit', icon: 'shield' },
  { id: 'settings', icon: 'workflow' },
];
const t = (loc, key) => (window.FlowI18n ? window.FlowI18n.t(loc, key) : key);

const NOTIFS = [
  { kind: 'conflict', icon: 'alert-triangle', title: 'Chair shortage detected', body: 'Balkan Design Week needs 140 — 70 free. Relocate 70 from Yellow Hall.', time: '2m', unread: true },
  { kind: 'reserved', icon: 'check', title: 'Assets reserved', body: '180 chairs, 3 mics held for Startup Conference ’26.', time: '14m', unread: true },
  { kind: 'pending', icon: 'clock', title: 'Approval waiting', body: 'Quote €920 sent for AADF Grantee Mixer.', time: '1h', unread: false },
  { kind: 'available', icon: 'package', title: 'Inventory updated', body: '12 folding tables returned to Storage B.', time: '3h', unread: false },
];

const INITIAL_EVENTS = [
  { id: 'EVT-204', name: 'Tirana Tech Summit', hall: 'Blue', date: '15 Oct', status: 'reserved', attendees: 180, readiness: 95 },
  { id: 'EVT-205', name: 'Balkan Design Week', hall: 'Orange', date: '18 Oct', status: 'setup', attendees: 140, readiness: 62 },
  { id: 'EVT-206', name: 'AADF Grantee Mixer', hall: 'Green', date: '21 Oct', status: 'pending', attendees: 90, readiness: 40 },
];

function App() {
  const [screen, setScreen] = useState('dashboard');
  const [notifOpen, setNotifOpen] = useState(false);
  const [tenantOpen, setTenantOpen] = useState(false);
  const [tenant, setTenant] = useState(TENANTS[0]);
  const [locale, setLocale] = useState('en');
  const [toasts, setToasts] = useState([]);
  const notify = (title, body, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, title, body, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  };
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [inventory, setInventory] = useState({
    chairs: { total: 250, reserved: 180 }, tables: { total: 30, reserved: 18 },
    mics: { total: 15, reserved: 8 }, screens: { total: 6, reserved: 1 }, projectors: { total: 6, reserved: 2 },
  });

  const store = { events, setEvents, inventory, setInventory, goTo: setScreen, tenant, locale, notify };
  const Screen = {
    dashboard: window.DashboardScreen, intake: window.IntakeScreen, copilot: window.CopilotScreen,
    calendar: window.CalendarScreen, inventory: window.InventoryScreen, planner: window.PlannerScreen,
    analytics: window.AnalyticsScreen, billing: window.BillingScreen, audit: window.AuditLogScreen, settings: window.SettingsScreen,
  }[screen];

  const tenantTile = (t, size = 30) => (
    <span style={{ width: size, height: size, borderRadius: 'var(--radius-sm)', background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: size * 0.45, flex: 'none' }}>{t.initial}</span>
  );

  return (
    <div data-tenant={tenant.id} style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--surface-canvas)', fontFamily: 'var(--font-sans)' }}>
      {/* Sidebar */}
      <aside style={{ width: 'var(--sidebar-w)', flex: 'none', background: 'var(--concrete-900)', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-inverse)' }}>
        {/* Tenant switcher */}
        <div style={{ position: 'relative', padding: '14px 12px 12px' }}>
          <button onClick={() => setTenantOpen(o => !o)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-inverse)', background: 'rgba(255,255,255,0.04)', cursor: 'pointer', textAlign: 'left' }}>
            {tenantTile(tenant)}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-sm)', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tenant.name}</div>
              <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--concrete-400)' }}>{tenant.plan}</div>
            </div>
            <span style={{ color: 'var(--concrete-400)' }}><Icon name="chevron-down" size={16} /></span>
          </button>
          {tenantOpen && (
            <>
              <div onClick={() => setTenantOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 60 }} />
              <div style={{ position: 'absolute', left: 12, right: 12, top: 60, zIndex: 70, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, padding: '10px 12px 6px' }}>{t(locale, 'workspaces')}</div>
                {TENANTS.map((t) => (
                  <button key={t.id} data-tenant={t.id} onClick={() => { setTenant(t); setTenantOpen(false); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', border: 'none', background: t.id === tenant.id ? 'var(--surface-sunken)' : 'transparent', cursor: 'pointer', textAlign: 'left' }}>
                    {tenantTile(t, 26)}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{t.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{t.spaces}</div>
                    </div>
                    {t.id === tenant.id && <Icon name="check" size={15} color="var(--tenant-accent)" />}
                  </button>
                ))}
                <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-muted)', fontSize: 'var(--text-sm)', cursor: 'pointer' }} onClick={() => { setTenantOpen(false); notify('Add a venue', 'Workspace provisioning opens here.', 'info'); }}>
                  <Icon name="plus" size={15} /> {t(locale, 'addVenue')}
                </div>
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
                fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', fontWeight: active ? 600 : 500,
                transition: 'background var(--dur-fast) var(--ease-standard)',
              }}
                onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                {active && <span style={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 999, background: 'var(--tenant-accent)' }} />}
                <Icon name={n.icon} size={18} />
                {t(locale, 'nav.' + n.id)}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', padding: 16, borderTop: '1px solid var(--border-inverse)' }}>
          <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--concrete-500)', fontWeight: 600, marginBottom: 10 }}>{t(locale, 'onShift')}</div>
          <div style={{ display: 'flex', marginBottom: 16 }}>
            {['Elira Hoxha', 'Genti Berisha', 'Arben Krasniqi', 'Mira Dervishi'].map((n, i) => (
              <span key={n} style={{ marginLeft: i ? -8 : 0, boxShadow: '0 0 0 2px var(--concrete-900)', borderRadius: 999 }}><Avatar name={n} size={28} /></span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.7 }}>
            <img src="../../assets/flowchestra-mark.svg" width="16" height="16" alt="" style={{ filter: 'brightness(2.4)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--concrete-400)' }}>{t(locale, 'poweredBy')}</span>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header style={{ height: 'var(--topbar-h)', flex: 'none', display: 'flex', alignItems: 'center', gap: 16, position: 'relative', padding: '0 28px', background: 'var(--surface-card)', borderBottom: '1px solid var(--border-subtle)' }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>{t(locale, 'title.' + screen)}</h1>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-faint)', background: 'var(--surface-sunken)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', minWidth: 240 }}>
            <Icon name="search" size={16} />
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{t(locale, 'search')}</span>
          </div>
          <div style={{ display: 'flex', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
            {(window.FlowI18n ? window.FlowI18n.locales : [{id:'en',label:'EN'}]).map((l) => (
              <button key={l.id} onClick={() => setLocale(l.id)} style={{ padding: '0 10px', height: 38, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, background: locale === l.id ? 'var(--concrete-900)' : 'var(--surface-card)', color: locale === l.id ? '#fff' : 'var(--text-muted)' }}>{l.label}</button>
            ))}
          </div>
          <button onClick={() => setNotifOpen(o => !o)} style={{ position: 'relative', border: '1px solid var(--border-subtle)', background: notifOpen ? 'var(--surface-sunken)' : 'var(--surface-card)', width: 38, height: 38, borderRadius: 'var(--radius-sm)', display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--text-body)' }}>
            <Icon name="bell" size={18} />
            <span style={{ position: 'absolute', top: 8, right: 9, width: 7, height: 7, borderRadius: 999, background: 'var(--status-conflict)', boxShadow: '0 0 0 2px var(--surface-card)' }} />
          </button>
          <Avatar name="Elira Hoxha" size={38} />
          {notifOpen && (
            <>
              <div onClick={() => setNotifOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 40 }} />
              <div style={{ position: 'absolute', top: 54, right: 24, width: 380, zIndex: 50, background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{t(locale, 'notifications')}</span>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: 'var(--tenant-accent)', fontWeight: 600, cursor: 'pointer' }} onClick={() => { setNotifOpen(false); notify('Notifications cleared', 'All caught up.', 'success'); }}>{t(locale, 'markAllRead')}</span>
                </div>
                <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                  {NOTIFS.map((n, i) => (
                    <NotificationItem key={i} kind={n.kind} title={n.title} body={n.body} time={n.time} unread={n.unread} icon={<Icon name={n.icon} size={17} />} />
                  ))}
                </div>
              </div>
            </>
          )}
        </header>
        <main style={{ flex: 1, overflowY: 'auto', padding: '28px' }}>
          {Screen ? <Screen store={store} /> : null}
        </main>
      </div>

      {/* Toast stack */}
      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 200, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {toasts.map((tt) => (
          <Toast key={tt.id} tone={tt.tone} title={tt.title} body={tt.body} onClose={() => setToasts((s) => s.filter((x) => x.id !== tt.id))}
            icon={<Icon name={tt.tone === 'conflict' ? 'alert-triangle' : tt.tone === 'info' ? 'sparkles' : 'check'} size={18} />} />
        ))}
      </div>
    </div>
  );
}

window.App = App;
