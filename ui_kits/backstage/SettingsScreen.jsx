// SettingsScreen.jsx — multi-tenant management: workspace, team (RBAC), spaces.
function SettingsScreen({ store }) {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, Badge, Avatar, Input, Select, StatusPill } = DS;
  const tenant = (store && store.tenant) || { name: 'Pyramid of Tirana', plan: 'Full Pyramid' };

  const [tab, setTab] = useState('team');
  const members = [
    { name: 'Elira Hoxha', email: 'elira@pyramid.al', role: 'owner', status: 'available' },
    { name: 'Genti Berisha', email: 'genti@pyramid.al', role: 'ops', status: 'available' },
    { name: 'Arben Krasniqi', email: 'arben@pyramid.al', role: 'crew', status: 'setup' },
    { name: 'Mira Dervishi', email: 'mira@pyramid.al', role: 'ops', status: 'available' },
    { name: 'Driton Leka', email: 'driton@pyramid.al', role: 'viewer', status: 'pending' },
  ];
  const roleTone = { owner: 'blue', admin: 'blue', ops: 'green', crew: 'orange', viewer: 'neutral' };
  const roles = [
    ['owner', 'Billing, settings, manage admins, delete workspace'],
    ['admin', 'Manage members, spaces & asset catalog, approve events'],
    ['ops', 'Create, match, quote events; reserve assets; plan tasks'],
    ['crew', 'View assigned tasks, scan & move assets, read alerts'],
    ['viewer', 'Read-only dashboards'],
  ];
  const spaces = [
    { name: 'Blue Hall', color: 'blue', cap: 220, kind: 'Hall · Floor 0' },
    { name: 'Orange Hall', color: 'orange', cap: 160, kind: 'Hall · Floor 0' },
    { name: 'Green Hall', color: 'green', cap: 120, kind: 'Hall · Floor −1' },
    { name: 'Yellow Hall', color: 'yellow', cap: 80, kind: 'Hall · Floor −1' },
    { name: 'Main Entrance', color: 'blue', cap: 300, kind: 'Transitional · Floor 0' },
  ];

  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)' };
  const head = { fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 };
  const TABS = [['team', 'Team & roles'], ['workspace', 'Workspace'], ['spaces', 'Spaces']];

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', gap: 6 }}>
        {TABS.map(([id, label]) => (
          <button key={id} onClick={() => setTab(id)} style={{
            padding: '8px 14px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600,
            border: '1px solid ' + (tab === id ? 'var(--tenant-accent)' : 'var(--border-default)'),
            background: tab === id ? 'var(--tenant-accent)' : 'var(--surface-card)', color: tab === id ? '#fff' : 'var(--text-body)',
          }}>{label}</button>
        ))}
      </div>

      {tab === 'team' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 22, alignItems: 'start' }}>
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>Members</span>
              <Button size="sm" variant="primary" iconLeft={<Icon name="plus" size={15} />} onClick={() => store.notify('Invite sent', 'An invitation email is on its way.')}>Invite</Button>
            </div>
            {members.map((m, i) => (
              <div key={m.email} style={{ display: 'grid', gridTemplateColumns: '1fr 110px 90px', alignItems: 'center', gap: 12, padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                  <Avatar name={m.name} size={34} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{m.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</div>
                  </div>
                </div>
                <Badge tone={roleTone[m.role]}>{m.role}</Badge>
                <StatusPill status={m.status} size="sm" />
              </div>
            ))}
          </div>
          <div style={{ ...card, padding: 18 }}>
            <div style={head}>Roles (RBAC)</div>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {roles.map(([r, d]) => (
                <div key={r}>
                  <Badge tone={roleTone[r]}>{r}</Badge>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', marginTop: 5, lineHeight: 1.4 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'workspace' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, alignItems: 'start' }}>
          <div style={{ ...card, padding: 20 }}>
            <div style={head}>Workspace</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 14 }}>
              <Input label="Workspace name" defaultValue={tenant.name} />
              <Input label="Public booking slug" defaultValue="pyramid" hint="flowchestra.com/book/pyramid" />
              <div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-body)', marginBottom: 8 }}>Workspace accent</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['blue', 'orange', 'green', 'yellow'].map((c) => (
                    <span key={c} style={{ width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: `var(--hall-${c})`, boxShadow: c === 'blue' ? '0 0 0 2px var(--surface-card), 0 0 0 4px var(--hall-blue)' : 'none', cursor: 'pointer' }} />
                  ))}
                </div>
              </div>
              <div style={{ paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 12 }}>Localization</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <Select label="Default language" options={['English', 'Shqip (Albanian)']} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Input label="Currency" defaultValue={tenant.currency || 'EUR'} />
                    <Input label="Timezone" defaultValue={tenant.tz || 'Europe/Tirane'} />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ ...card, padding: 20 }}>
            <div style={head}>Plan & billing</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '14px 0 6px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)' }}>{tenant.plan}</span>
              <Badge tone="green" solid>Active</Badge>
            </div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5 }}>All four halls + in-between spaces, live conflict detection, QR asset tracking, unlimited staff.</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
              <Button size="sm" variant="secondary" onClick={() => store.notify('Billing portal', 'Opening your billing portal…', 'info')}>Manage billing</Button>
              <Button size="sm" variant="ghost" onClick={() => store.goTo('billing')}>View invoices</Button>
            </div>
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <Icon name="shield" size={18} color="var(--hall-green)" />
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>SSO &amp; audit log available on Multi-venue</span>
            </div>
          </div>
        </div>
      )}

      {tab === 'spaces' && (
        <div style={card}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>Spaces</span>
            <Button size="sm" variant="primary" iconLeft={<Icon name="plus" size={15} />} onClick={() => store.notify('Space added', 'Configure its capacity and color.')}>Add space</Button>
          </div>
          {spaces.map((s, i) => (
            <div key={s.name} style={{ display: 'grid', gridTemplateColumns: '1fr 160px 90px', alignItems: 'center', gap: 12, padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 12, height: 28, borderRadius: 'var(--radius-xs)', background: `var(--hall-${s.color})` }} />
                <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{s.name}</span>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{s.kind}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', textAlign: 'right' }}>cap. {s.cap}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
window.SettingsScreen = SettingsScreen;
