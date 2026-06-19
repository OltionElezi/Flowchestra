// PlannerScreen.jsx — auto-generated operational plan with task timeline.
function PlannerScreen({ store }) {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { ReadinessMeter, Avatar, StatusPill, Badge } = DS;

  const PHASES = [
    { label: 'T–7 days', items: [
      { t: 'Confirm final attendee count', who: 'Elira Hoxha', done: true },
      { t: 'Confirm catering order', who: 'Mira Dervishi', done: true },
    ]},
    { label: 'T–2 days', items: [
      { t: 'Relocate 180 chairs to Blue Hall', who: 'Genti Berisha', done: true },
      { t: 'Build stage & install projector', who: 'Arben Krasniqi', done: false },
      { t: 'Mic check — 3 wireless units', who: 'Arben Krasniqi', done: false },
    ]},
    { label: 'Event day · 15 Oct', items: [
      { t: 'Set up registration desk (08:00)', who: 'Mira Dervishi', done: false },
      { t: 'Sound & AV final check (08:30)', who: 'Arben Krasniqi', done: false },
      { t: 'Open doors (09:00)', who: 'Elira Hoxha', done: false },
    ]},
    { label: 'Post-event', items: [
      { t: 'Teardown & equipment collection', who: 'Genti Berisha', done: false },
      { t: 'Inventory verification (QR scan)', who: 'Genti Berisha', done: false },
      { t: 'Deep clean Blue Hall', who: 'Mira Dervishi', done: false },
    ]},
  ];

  const [phases, setPhases] = useState(PHASES);
  const toggle = (pi, ii) => setPhases(p => p.map((ph, i) => i !== pi ? ph : { ...ph, items: ph.items.map((it, j) => j !== ii ? it : { ...it, done: !it.done }) }));
  const all = phases.flatMap(p => p.items);
  const done = all.filter(i => i.done).length;
  const pct = Math.round((done / all.length) * 100);

  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)' };

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Event header */}
      <div style={{ ...card, padding: 22, display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ width: 8, alignSelf: 'stretch', borderRadius: 999, background: 'var(--hall-blue)' }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>Startup Conference ’26</h2>
            <StatusPill status="reserved" />
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 6 }}>EVT-207 · Blue Hall · 15 Oct 2026 · 180 pax · €1,150</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <Badge tone="blue">Conference</Badge><Badge tone="neutral">180 chairs</Badge><Badge tone="neutral">3 mics</Badge><Badge tone="neutral">1 projector</Badge>
          </div>
        </div>
        <ReadinessMeter value={pct} label="Plan complete" />
      </div>

      {/* Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {phases.map((ph, pi) => (
          <div key={ph.label}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{ph.label}</span>
              <span style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{ph.items.filter(i => i.done).length}/{ph.items.length}</span>
            </div>
            <div style={{ ...card, overflow: 'hidden' }}>
              {ph.items.map((it, ii) => (
                <div key={ii} onClick={() => toggle(pi, ii)} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '12px 16px', borderTop: ii ? '1px solid var(--border-subtle)' : 'none', cursor: 'pointer' }}>
                  <span style={{ width: 20, height: 20, borderRadius: 'var(--radius-xs)', border: '1.5px solid ' + (it.done ? 'var(--hall-green)' : 'var(--border-strong)'), background: it.done ? 'var(--hall-green)' : 'transparent', display: 'grid', placeItems: 'center', flex: 'none' }}>
                    {it.done && <Icon name="check" size={13} color="#fff" strokeWidth={2.5} />}
                  </span>
                  <span style={{ flex: 1, fontSize: 'var(--text-md)', color: it.done ? 'var(--text-muted)' : 'var(--text-strong)', textDecoration: it.done ? 'line-through' : 'none' }}>{it.t}</span>
                  <Avatar name={it.who} size={26} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
window.PlannerScreen = PlannerScreen;
