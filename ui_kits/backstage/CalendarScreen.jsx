// CalendarScreen.jsx — week schedule across the tenant's spaces.
function CalendarScreen({ store }) {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, StatusPill } = DS;

  const DAYS = [['Mon', 13], ['Tue', 14], ['Wed', 15], ['Thu', 16], ['Fri', 17], ['Sat', 18], ['Sun', 19]];
  const events = [
    { day: 0, time: '10:00', name: 'Vendor walkthrough', hall: 'Green', status: 'setup' },
    { day: 2, time: '09:00', name: 'Tirana Tech Summit', hall: 'Blue', status: 'reserved' },
    { day: 2, time: '14:00', name: 'Press briefing', hall: 'Yellow', status: 'pending' },
    { day: 4, time: '09:00', name: 'Startup Conference ’26', hall: 'Blue', status: 'reserved' },
    { day: 5, time: '11:00', name: 'Balkan Design Week', hall: 'Orange', status: 'setup' },
    { day: 5, time: '19:00', name: 'Evening recital', hall: 'Yellow', status: 'available' },
    { day: 6, time: '12:00', name: 'AADF Grantee Mixer', hall: 'Green', status: 'pending' },
  ];
  const [active, setActive] = useState(2);

  return (
    <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>October 2026</h2>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Week of 13–19</span>
        <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
          <button style={navBtn}>‹</button>
          <button style={navBtn}>›</button>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          {['Week', 'Month'].map((v, i) => (
            <button key={v} style={{ padding: '7px 14px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, border: '1px solid ' + (i === 0 ? 'var(--tenant-accent)' : 'var(--border-default)'), background: i === 0 ? 'var(--tenant-accent)' : 'var(--surface-card)', color: i === 0 ? '#fff' : 'var(--text-body)' }}>{v}</button>
          ))}
          <Button size="sm" variant="primary" iconLeft={<Icon name="plus" size={15} />} onClick={() => store.goTo('intake')}>New event</Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 10 }}>
        {DAYS.map(([d, n], di) => {
          const dayEvents = events.filter((e) => e.day === di);
          const isToday = di === active;
          return (
            <div key={d} onClick={() => setActive(di)} style={{ background: 'var(--surface-card)', border: '1px solid ' + (isToday ? 'var(--tenant-accent)' : 'var(--border-subtle)'), borderRadius: 'var(--radius-md)', overflow: 'hidden', minHeight: 360, boxShadow: isToday ? 'var(--shadow-sm)' : 'var(--shadow-xs)', cursor: 'pointer' }}>
              <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)', background: isToday ? 'var(--tenant-accent-soft)' : 'transparent' }}>
                <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>{d}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: isToday ? 'var(--tenant-accent-ink)' : 'var(--text-strong)' }}>{n}</div>
              </div>
              <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {dayEvents.map((e, i) => (
                  <div key={i} style={{ borderLeft: `3px solid var(--hall-${e.hall.toLowerCase()})`, background: `var(--hall-${e.hall.toLowerCase()}-soft)`, borderRadius: 'var(--radius-xs)', padding: '8px 9px' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{e.time} · {e.hall}</div>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)', marginTop: 2, lineHeight: 1.25 }}>{e.name}</div>
                  </div>
                ))}
                {dayEvents.length === 0 && <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-faint)', padding: '8px 4px' }}>—</div>}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 18, marginTop: 16, flexWrap: 'wrap' }}>
        {['Blue', 'Orange', 'Green', 'Yellow'].map((h) => (
          <span key={h} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: `var(--hall-${h.toLowerCase()})` }} />{h} Hall
          </span>
        ))}
      </div>
    </div>
  );
}
const navBtn = { width: 30, height: 30, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', background: 'var(--surface-card)', cursor: 'pointer', color: 'var(--text-body)', fontSize: 16, lineHeight: 1 };
window.CalendarScreen = CalendarScreen;
