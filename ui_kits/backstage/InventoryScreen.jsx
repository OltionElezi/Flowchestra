// InventoryScreen.jsx — asset tracking with live availability.
function InventoryScreen({ store }) {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { StatCard, AssetRow, Button, Badge } = DS;
  const { inventory } = store;

  const cats = [
    { key: 'chairs', label: 'Chairs', accent: 'var(--hall-yellow)' },
    { key: 'tables', label: 'Tables', accent: 'var(--hall-orange)' },
    { key: 'mics', label: 'Microphones', accent: 'var(--hall-blue)' },
    { key: 'screens', label: 'Screens', accent: 'var(--hall-green)' },
  ];

  const rows = [
    { id: 'CHAIR-001', name: 'Stacking chair (batch A)', location: 'Storage Room A', status: 'available', qty: 70 },
    { id: 'CHAIR-002', name: 'Stacking chair (batch B)', location: 'Blue Hall', status: 'reserved', qty: 180 },
    { id: 'TABLE-055', name: 'Folding table 180cm', location: 'Storage Room B', status: 'available', qty: 12 },
    { id: 'MIC-012', name: 'Wireless handheld mic', location: 'Blue Hall', status: 'reserved', qty: 3 },
    { id: 'MIC-015', name: 'Lavalier mic', location: 'AV Cabinet', status: 'available', qty: 4 },
    { id: 'PROJ-004', name: 'Laser projector 6000lm', location: 'Green Hall', status: 'setup', qty: 1 },
    { id: 'SCRN-002', name: 'Projection screen 4m', location: 'Storage Room B', status: 'available', qty: 5 },
    { id: 'STAGE-01', name: 'Stage module 2×1m', location: 'Orange Hall', status: 'conflict', qty: 8 },
  ];

  const [filter, setFilter] = useState('all');
  const FILTERS = ['all', 'available', 'reserved', 'setup', 'conflict'];
  const shown = filter === 'all' ? rows : rows.filter(r => r.status === filter);

  const headCol = { fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 };

  return (
    <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
        {cats.map((c) => {
          const inv = inventory[c.key];
          const free = inv.total - inv.reserved;
          return <StatCard key={c.key} label={c.label} value={free} unit={`free of ${inv.total}`} delta={`${inv.reserved} reserved`} accent={c.accent} />;
        })}
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '6px 12px', borderRadius: 'var(--radius-pill)', cursor: 'pointer',
                border: '1px solid ' + (filter === f ? 'var(--concrete-900)' : 'var(--border-default)'),
                background: filter === f ? 'var(--concrete-900)' : 'var(--surface-card)',
                color: filter === f ? '#fff' : 'var(--text-body)',
                fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, textTransform: 'capitalize',
              }}>{f}</button>
            ))}
          </div>
          <Button variant="secondary" size="sm" style={{ marginLeft: 'auto' }} iconLeft={<Icon name="qr-code" size={16} />} onClick={() => store.notify('Scan mode', 'Open the mobile app to scan an asset QR tag.', 'info')}>Scan asset</Button>
          <Button variant="primary" size="sm" iconLeft={<Icon name="plus" size={16} />} onClick={() => store.notify('Asset added', 'A new asset has been added to inventory.')}>Add asset</Button>
        </div>

        <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '108px 1fr 150px 116px 56px', gap: 12, padding: '11px 16px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
            <span style={headCol}>Asset ID</span><span style={headCol}>Name</span><span style={headCol}>Location</span><span style={headCol}>Status</span><span style={{ ...headCol, textAlign: 'right' }}>Qty</span>
          </div>
          {shown.map((r) => <AssetRow key={r.id} {...r} />)}
          {shown.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No assets in this state.</div>}
        </div>
      </div>
    </div>
  );
}
window.InventoryScreen = InventoryScreen;
