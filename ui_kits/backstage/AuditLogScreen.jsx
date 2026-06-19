// AuditLogScreen.jsx — append-only record of every decision & change.
function AuditLogScreen({ store }) {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Avatar, Badge, Button } = DS;

  const entries = [
    { who: 'Elira Hoxha', action: 'approved event', entity: 'Startup Conference ’26', kind: 'Event', tone: 'blue', time: 'Today · 14:32' },
    { who: 'System', action: 'reserved 180 chairs, 3 mics, 1 projector for', entity: 'Blue Hall', kind: 'Reservation', tone: 'green', time: 'Today · 14:32' },
    { who: 'Genti Berisha', action: 'moved 70 chairs from Yellow storage to', entity: 'Orange Hall', kind: 'Asset', tone: 'orange', time: 'Today · 11:08' },
    { who: 'System', action: 'detected chair shortage on', entity: 'Balkan Design Week', kind: 'Conflict', tone: 'neutral', time: 'Today · 10:55' },
    { who: 'Mira Dervishi', action: 'sent quote €920 for', entity: 'AADF Grantee Mixer', kind: 'Quote', tone: 'blue', time: 'Yesterday · 17:20' },
    { who: 'Elira Hoxha', action: 'invited driton@pyramid.al as', entity: 'viewer', kind: 'Member', tone: 'neutral', time: 'Yesterday · 09:14' },
    { who: 'Arben Krasniqi', action: 'marked task “mic check” done on', entity: 'Tirana Tech Summit', kind: 'Task', tone: 'green', time: '17 Jun · 16:40' },
    { who: 'Elira Hoxha', action: 'changed workspace accent to', entity: 'Blue', kind: 'Settings', tone: 'neutral', time: '16 Jun · 12:02' },
  ];
  const FILTERS = ['All', 'Event', 'Asset', 'Reservation', 'Quote', 'Member', 'Settings'];
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? entries : entries.filter((e) => e.kind === filter || (filter === 'Event' && e.kind === 'Conflict'));

  return (
    <div style={{ maxWidth: 980, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 12px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, border: '1px solid ' + (filter === f ? 'var(--concrete-900)' : 'var(--border-default)'), background: filter === f ? 'var(--concrete-900)' : 'var(--surface-card)', color: filter === f ? '#fff' : 'var(--text-body)' }}>{f}</button>
          ))}
        </div>
        <Button size="sm" variant="secondary" style={{ marginLeft: 'auto' }} iconLeft={<Icon name="file-text" size={15} />} onClick={() => store.notify('Export started', 'The audit log is being exported (CSV).')}>Export log</Button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
        <Icon name="shield" size={14} color="var(--hall-green)" /> Append-only · every entry is immutable and exportable for compliance
      </div>

      <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
        {shown.map((e, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            {e.who === 'System'
              ? <span style={{ width: 30, height: 30, borderRadius: 999, background: 'var(--concrete-900)', color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><Icon name="zap" size={15} /></span>
              : <Avatar name={e.who} size={30} />}
            <div style={{ flex: 1, minWidth: 0, fontSize: 'var(--text-md)', color: 'var(--text-body)', lineHeight: 1.4 }}>
              <strong style={{ color: 'var(--text-strong)', fontWeight: 600 }}>{e.who}</strong> {e.action} <strong style={{ color: 'var(--text-strong)', fontWeight: 600 }}>{e.entity}</strong>
            </div>
            <Badge tone={e.tone}>{e.kind}</Badge>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', whiteSpace: 'nowrap', width: 120, textAlign: 'right' }}>{e.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
window.AuditLogScreen = AuditLogScreen;
