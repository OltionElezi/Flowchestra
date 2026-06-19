// DashboardScreen.jsx — the "Mission Control" overview.
function DashboardScreen({ store }) {
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { StatCard, HallCard, StatusPill, ReadinessMeter, Button } = DS;
  const { events, inventory, goTo } = store;
  const chairsFree = inventory.chairs.total - inventory.chairs.reserved;

  const hallState = {
    Blue: { status: 'reserved', cap: 220 },
    Orange: { status: 'setup', cap: 160 },
    Green: { status: 'pending', cap: 120 },
    Yellow: { status: 'available', cap: 80 },
  };

  const alerts = [
    { tone: 'conflict', title: 'Chair shortage — Balkan Design Week', body: 'Needs 140, 70 free. Relocate 70 from Yellow Hall storage.' },
    { tone: 'pending', title: 'Approval waiting — AADF Grantee Mixer', body: 'Quote €920 sent 2 days ago. Awaiting client confirmation.' },
  ];

  const sectionTitle = (t) => (
    <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-2xs)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', marginBottom: 14 }}>{t}</div>
  );

  return (
    <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        <StatCard label="Open requests" value={events.filter(e => e.status === 'pending').length + 5} delta="+3 today" accent="var(--hall-blue)" icon={<Icon name="file-text" size={18} />} />
        <StatCard label="Halls in use" value="3 / 4" accent="var(--hall-orange)" icon={<Icon name="layout-grid" size={18} />} />
        <StatCard label="Available chairs" value={chairsFree} unit={`of ${inventory.chairs.total}`} delta={`-${inventory.chairs.reserved} reserved`} accent="var(--hall-yellow)" icon={<Icon name="package" size={18} />} />
        <StatCard label="Active conflicts" value={1} accent="var(--status-conflict)" icon={<Icon name="alert-triangle" size={18} />} />
      </div>

      {/* Hall board */}
      <div>
        {sectionTitle('Hall board · today')}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {['Blue', 'Orange', 'Green', 'Yellow'].map((h) => (
            <HallCard key={h} hall={h} capacity={hallState[h].cap} status={hallState[h].status} />
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 28 }}>
        {/* Upcoming events */}
        <div>
          {sectionTitle('Upcoming events')}
          <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
            {events.map((e, i) => (
              <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                <div style={{ width: 10, height: 10, borderRadius: 999, background: `var(--hall-${e.hall.toLowerCase()})`, flex: 'none' }} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{e.name}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>{e.id} · {e.hall} Hall · {e.date} · {e.attendees} pax</div>
                </div>
                <StatusPill status={e.status} size="sm" />
                <div style={{ width: 60, textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600, color: e.readiness >= 80 ? 'var(--hall-green-ink)' : e.readiness >= 50 ? 'var(--hall-yellow-ink)' : 'var(--status-conflict)' }}>{e.readiness}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts + readiness */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div>
            {sectionTitle('Needs attention')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {alerts.map((a, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: '13px 15px', background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderLeft: `3px solid var(--status-${a.tone})`, borderRadius: 'var(--radius-sm)', boxShadow: 'var(--shadow-xs)' }}>
                  <span style={{ color: `var(--status-${a.tone})`, marginTop: 1 }}><Icon name="alert-triangle" size={17} /></span>
                  <div>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{a.title}</div>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', marginTop: 3, lineHeight: 1.45 }}>{a.body}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: 'var(--concrete-900)', borderRadius: 'var(--radius-md)', padding: '20px', color: '#fff', display: 'flex', alignItems: 'center', gap: 18 }}>
            <ReadinessMeter value={66} label="Venue avg" size={86} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600 }}>Flowchestra Copilot</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--concrete-300)', margin: '4px 0 12px', lineHeight: 1.45 }}>“Can we host 220 people next Friday?” — get an instant feasibility answer.</div>
              <Button variant="accent" size="sm" iconLeft={<Icon name="sparkles" size={15} />} onClick={() => goTo('intake')}>New request</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
window.DashboardScreen = DashboardScreen;
