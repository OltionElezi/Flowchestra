// AnalyticsScreen.jsx — utilization, revenue & asset reporting.
function AnalyticsScreen({ store }) {
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { StatCard } = DS;

  const util = [
    { hall: 'Blue', pct: 82, color: 'var(--hall-blue)' },
    { hall: 'Orange', pct: 64, color: 'var(--hall-orange)' },
    { hall: 'Green', pct: 48, color: 'var(--hall-green)' },
    { hall: 'Yellow', pct: 31, color: 'var(--hall-yellow)' },
  ];
  const revenue = [
    { m: 'May', v: 18 }, { m: 'Jun', v: 24 }, { m: 'Jul', v: 21 }, { m: 'Aug', v: 16 }, { m: 'Sep', v: 29 }, { m: 'Oct', v: 34 },
  ];
  const maxRev = Math.max(...revenue.map((r) => r.v));
  const assets = [
    ['Chairs', 88], ['Microphones', 72], ['Projectors', 61], ['Tables', 54], ['Screens', 40],
  ];
  const types = [
    { t: 'Conferences', n: 14, tone: 'var(--hall-blue)' },
    { t: 'Exhibitions', n: 9, tone: 'var(--hall-orange)' },
    { t: 'Workshops', n: 7, tone: 'var(--hall-green)' },
    { t: 'Performances', n: 5, tone: 'var(--hall-yellow)' },
  ];
  const totalTypes = types.reduce((s, x) => s + x.n, 0);

  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)', padding: 20 };
  const head = { fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)', marginBottom: 16 };

  return (
    <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        <StatCard label="Events this month" value={11} delta="+3 vs Sep" accent="var(--hall-blue)" icon={<Icon name="calendar" size={18} />} />
        <StatCard label="Avg occupancy" value="56%" delta="+8 pts" accent="var(--hall-green)" icon={<Icon name="trending-up" size={18} />} />
        <StatCard label="Revenue (MTD)" value="€34k" delta="+17%" accent="var(--hall-orange)" icon={<Icon name="trending-up" size={18} />} />
        <StatCard label="Avg readiness" value="78%" accent="var(--hall-yellow)" icon={<Icon name="check-circle" size={18} />} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Hall utilization */}
        <div style={card}>
          <div style={head}>Hall utilization</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {util.map((u) => (
              <div key={u.hall}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-body)', fontWeight: 600 }}>{u.hall} Hall</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{u.pct}%</span>
                </div>
                <div style={{ height: 10, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${u.pct}%`, background: u.color, borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue trend */}
        <div style={card}>
          <div style={head}>Revenue · last 6 months</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 180, paddingTop: 8 }}>
            {revenue.map((r) => (
              <div key={r.m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>€{r.v}k</span>
                <div style={{ width: '100%', maxWidth: 34, height: `${(r.v / maxRev) * 130}px`, background: r.m === 'Oct' ? 'var(--tenant-accent)' : 'var(--concrete-300)', borderRadius: '4px 4px 0 0' }} />
                <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{r.m}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Asset usage */}
        <div style={card}>
          <div style={head}>Asset usage rate</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {assets.map(([name, pct]) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 90, fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{name}</span>
                <div style={{ flex: 1, height: 8, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: 'var(--concrete-700)', borderRadius: 999 }} />
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', width: 34, textAlign: 'right' }}>{pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Event mix */}
        <div style={card}>
          <div style={head}>Event mix · this quarter</div>
          <div style={{ display: 'flex', height: 14, borderRadius: 999, overflow: 'hidden', marginBottom: 16 }}>
            {types.map((t) => <div key={t.t} style={{ width: `${(t.n / totalTypes) * 100}%`, background: t.tone }} />)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {types.map((t) => (
              <div key={t.t} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: t.tone }} />
                <span style={{ color: 'var(--text-body)', flex: 1 }}>{t.t}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{t.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
window.AnalyticsScreen = AnalyticsScreen;
