// MobileApp.jsx — Pyramid Backstage mobile (on-the-floor staff app).
// Custom branded UI inside the iOS bezel. Tabs: Today, Scan, Alerts, Ask.
const { useState } = React;
const MDS = window.PyramidBackstageDesignSystem_a16016;

const TABS = [
  { id: 'today', label: 'Today', icon: 'list-checks' },
  { id: 'scan', label: 'Scan', icon: 'qr-code' },
  { id: 'alerts', label: 'Alerts', icon: 'bell' },
  { id: 'ask', label: 'Ask', icon: 'message-square' },
];

function MobileHeader({ title, sub }) {
  return (
    <div style={{ flex: 'none', background: 'var(--concrete-900)', color: '#fff', padding: '56px 20px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img src="../../assets/flowchestra-mark.svg" width="24" height="24" alt="" style={{ filter: 'brightness(2.4)' }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', letterSpacing: 'var(--tracking-tight)' }}>{title}</div>
          {sub && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--concrete-400)', marginTop: 1 }}>{sub}</div>}
        </div>
        <MDS.Avatar name="Genti Berisha" size={32} />
      </div>
    </div>
  );
}

// ---------- Today ----------
function TodayView() {
  const { StatusPill, Avatar } = MDS;
  const [tasks, setTasks] = useState([
    { t: 'Relocate 180 chairs → Blue Hall', tag: 'Blue', done: true },
    { t: 'Build stage & install projector', tag: 'Blue', done: false },
    { t: 'Mic check — 3 wireless units', tag: 'Blue', done: false },
    { t: 'Move 70 chairs ← Yellow storage', tag: 'Orange', done: false },
    { t: 'Prep registration desk', tag: 'Green', done: false },
  ]);
  const toggle = (i) => setTasks(t => t.map((x, j) => j === i ? { ...x, done: !x.done } : x));
  const done = tasks.filter(t => t.done).length;
  return (
    <div style={{ padding: 16 }}>
      <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 16, marginBottom: 16, boxShadow: 'var(--shadow-xs)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>My tasks today</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)', marginTop: 4 }}>{done}<span style={{ fontSize: 'var(--text-xl)', color: 'var(--text-muted)' }}>/{tasks.length}</span></div>
          </div>
          <div style={{ width: 56, height: 56, position: 'relative' }}>
            <svg width="56" height="56" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="28" cy="28" r="24" fill="none" stroke="var(--concrete-200)" strokeWidth="6" />
              <circle cx="28" cy="28" r="24" fill="none" stroke="var(--hall-green)" strokeWidth="6" strokeLinecap="round" strokeDasharray={2 * Math.PI * 24} strokeDashoffset={2 * Math.PI * 24 * (1 - done / tasks.length)} />
            </svg>
          </div>
        </div>
      </div>
      <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>Setup checklist</div>
      <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
        {tasks.map((t, i) => (
          <div key={i} onClick={() => toggle(i)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 14px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ width: 22, height: 22, borderRadius: 'var(--radius-xs)', border: '1.5px solid ' + (t.done ? 'var(--hall-green)' : 'var(--border-strong)'), background: t.done ? 'var(--hall-green)' : 'transparent', display: 'grid', placeItems: 'center', flex: 'none' }}>
              {t.done && <Icon name="check" size={14} color="#fff" strokeWidth={2.5} />}
            </span>
            <span style={{ flex: 1, fontSize: 'var(--text-md)', color: t.done ? 'var(--text-muted)' : 'var(--text-strong)', textDecoration: t.done ? 'line-through' : 'none', lineHeight: 1.3 }}>{t.t}</span>
            <span style={{ width: 9, height: 9, borderRadius: 999, background: `var(--hall-${t.tag.toLowerCase()})`, flex: 'none' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Scan ----------
function ScanView() {
  const { Button, StatusPill } = MDS;
  const [state, setState] = useState('idle'); // idle, scanned, moved
  return (
    <div style={{ padding: 16 }}>
      <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--concrete-900)', height: 300, display: 'grid', placeItems: 'center', marginBottom: 16 }}>
        <div style={{ width: 180, height: 180, position: 'relative' }}>
          {[['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].map(([v, h], i) => (
            <span key={i} style={{ position: 'absolute', [v]: 0, [h]: 0, width: 34, height: 34, [`border${v[0].toUpperCase() + v.slice(1)}`]: '3px solid var(--hall-blue)', [`border${h[0].toUpperCase() + h.slice(1)}`]: '3px solid var(--hall-blue)', [`border${v}${h[0].toUpperCase() + h.slice(1)}Radius`]: 8 }} />
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, top: state === 'idle' ? '50%' : 0, height: 2, background: 'var(--hall-blue)', boxShadow: '0 0 12px var(--hall-blue)', transition: 'top 1.4s linear' }} />
        </div>
        <div style={{ position: 'absolute', bottom: 14, left: 0, right: 0, textAlign: 'center', color: 'var(--concrete-300)', fontSize: 'var(--text-sm)' }}>Point at an asset QR sticker</div>
      </div>

      {state === 'idle' && (
        <Button variant="accent" full size="lg" onClick={() => setState('scanned')} iconLeft={<Icon name="qr-code" size={18} />}>Scan asset tag</Button>
      )}

      {state !== 'idle' && (
        <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 16, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>CHAIR-002</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)', marginTop: 2 }}>Stacking chair · batch B</div>
            </div>
            <StatusPill status={state === 'moved' ? 'reserved' : 'available'} size="sm" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>From</div>
              <div style={{ fontSize: 'var(--text-md)', color: 'var(--text-strong)', fontWeight: 500, marginTop: 2 }}>Storage A</div>
            </div>
            <Icon name="arrow-right" size={18} color="var(--text-faint)" />
            <div style={{ flex: 1, textAlign: 'right' }}>
              <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>To</div>
              <div style={{ fontSize: 'var(--text-md)', color: state === 'moved' ? 'var(--hall-blue)' : 'var(--text-strong)', fontWeight: 600, marginTop: 2 }}>Blue Hall</div>
            </div>
          </div>
          {state === 'scanned'
            ? <Button variant="primary" full style={{ marginTop: 8 }} onClick={() => setState('moved')} iconLeft={<Icon name="check" size={16} />}>Confirm move to Blue Hall</Button>
            : <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--hall-green-ink)', fontWeight: 600, fontSize: 'var(--text-sm)', justifyContent: 'center' }}>
                <Icon name="check-circle" size={17} color="var(--hall-green)" />Location updated · reserved for Blue Hall
              </div>}
          {state === 'moved' && <Button variant="ghost" full size="sm" style={{ marginTop: 8 }} onClick={() => setState('idle')}>Scan another</Button>}
        </div>
      )}
    </div>
  );
}

// ---------- Alerts ----------
function AlertsView() {
  const { NotificationItem } = MDS;
  const items = [
    { kind: 'conflict', icon: 'alert-triangle', title: 'Chair shortage', body: 'Move 70 chairs from Yellow storage before 14:00.', time: '2m', unread: true },
    { kind: 'setup', icon: 'list-checks', title: 'Task assigned to you', body: 'Build stage & install projector — Blue Hall.', time: '20m', unread: true },
    { kind: 'reserved', icon: 'check', title: 'Reservation confirmed', body: 'Startup Conference ’26 is good to go.', time: '1h', unread: false },
    { kind: 'available', icon: 'package', title: 'Returned to stock', body: '12 folding tables back in Storage B.', time: '3h', unread: false },
  ];
  return (
    <div style={{ background: 'var(--surface-card)', borderTop: '1px solid var(--border-subtle)' }}>
      {items.map((n, i) => <NotificationItem key={i} kind={n.kind} title={n.title} body={n.body} time={n.time} unread={n.unread} icon={<Icon name={n.icon} size={16} />} />)}
    </div>
  );
}

// ---------- Ask ----------
function AskView() {
  const { Button } = MDS;
  const [asked, setAsked] = useState(false);
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <div style={{ background: 'var(--hall-blue)', color: '#fff', borderRadius: '14px 14px 4px 14px', padding: '10px 14px', fontSize: 'var(--text-md)', maxWidth: '85%' }}>Can we fit 90 more people in Green Hall tonight?</div>
      </div>
      {!asked ? (
        <Button variant="accent" full onClick={() => setAsked(true)} iconLeft={<Icon name="sparkles" size={16} />}>Ask Backstage</Button>
      ) : (
        <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: '14px 14px 14px 4px', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 10, padding: '12px 14px', background: 'var(--status-pending-soft)', alignItems: 'flex-start' }}>
            <Icon name="alert-triangle" size={18} color="var(--status-pending)" style={{ marginTop: 1 }} />
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 700, color: 'var(--hall-yellow-ink)' }}>Tight — capacity allows it, seating doesn’t yet.</div>
          </div>
          <div style={{ padding: 14, fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5 }}>
            Green Hall holds 120 (currently 30). Adding 90 needs <strong style={{ color: 'var(--text-strong)' }}>90 more chairs</strong> — 70 free in storage. <strong style={{ color: 'var(--text-strong)' }}>Relocate 20 from Yellow Hall</strong> to close the gap.
          </div>
        </div>
      )}
    </div>
  );
}

function MobileApp() {
  const [tab, setTab] = useState('today');
  const titles = { today: ['Pyramid of Tirana', 'Tue · 4 events live'], scan: ['Scan & Move', 'Update asset location'], alerts: ['Alerts', '2 unread'], ask: ['Flowchestra Copilot', 'Instant answers'] };
  const View = { today: TodayView, scan: ScanView, alerts: AlertsView, ask: AskView }[tab];
  return (
    <div data-tenant="pyramid" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--surface-canvas)' }}>
      <MobileHeader title={titles[tab][0]} sub={titles[tab][1]} />
      <div style={{ flex: 1, overflowY: 'auto' }}><View /></div>
      <div style={{ flex: 'none', display: 'flex', background: 'var(--surface-card)', borderTop: '1px solid var(--border-subtle)', padding: '8px 8px 26px' }}>
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '6px 0', border: 'none', background: 'transparent', cursor: 'pointer', color: active ? 'var(--tenant-accent)' : 'var(--text-faint)' }}>
              <Icon name={t.icon} size={22} strokeWidth={active ? 2 : 1.75} />
              <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-2xs)', fontWeight: active ? 700 : 500 }}>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
window.MobileApp = MobileApp;
