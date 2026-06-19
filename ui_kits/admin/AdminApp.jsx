// AdminApp.jsx — Flowchestra platform back-office (operator/superadmin).
// Monitor every tenant + manually provision enterprise clients.
function AdminApp() {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, Badge, StatCard, StatusPill, Avatar, Input, Select, Toast } = DS;

  const INITIAL = [
    { name: 'Pyramid of Tirana', initial: 'P', plan: 'Venue', mrr: 390, health: 'available', region: 'Tirana, AL', spaces: 4, staff: 11, active: '2m ago' },
    { name: 'National Theatre', initial: 'N', plan: 'Network', mrr: 1200, health: 'available', region: 'Tirana, AL', spaces: 3, staff: 28, active: '18m ago' },
    { name: 'Opera House', initial: 'O', plan: 'Network', mrr: 1200, health: 'pending', region: 'London, UK', spaces: 3, staff: 41, active: '1h ago' },
    { name: 'Tirana Expo Center', initial: 'T', plan: 'Venue', mrr: 390, health: 'available', region: 'Tirana, AL', spaces: 6, staff: 19, active: '3m ago' },
    { name: 'Amphitheatre Co.', initial: 'A', plan: 'Single Space', mrr: 0, health: 'setup', region: 'Rome, IT', spaces: 1, staff: 3, active: '2d ago' },
    { name: 'Casa Studio', initial: 'C', plan: 'Single Space', mrr: 0, health: 'setup', region: 'Durrës, AL', spaces: 1, staff: 2, active: '5d ago' },
  ];
  const [tenants, setTenants] = useState(INITIAL);
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const notify = (title, body, tone = 'success') => { const id = Date.now(); setToasts((t) => [...t, { id, title, body, tone }]); setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400); };

  const planTone = { 'Single Space': 'neutral', 'Venue': 'blue', 'Network': 'orange' };
  const FILTERS = ['All', 'Network', 'Venue', 'Single Space'];
  const shown = filter === 'All' ? tenants : tenants.filter((t) => t.plan === filter);
  const mrr = tenants.reduce((s, t) => s + t.mrr, 0);

  // create-client form
  const [form, setForm] = useState({ name: '', plan: 'Venue', email: '', region: 'Albania', spaces: '4' });
  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const create = (e) => {
    e.preventDefault();
    const mrrMap = { 'Single Space': 0, 'Venue': 390, 'Network': 1200 };
    setTenants((t) => [{ name: form.name || 'New client', initial: (form.name || 'N')[0].toUpperCase(), plan: form.plan, mrr: mrrMap[form.plan], health: 'setup', region: form.region, spaces: Number(form.spaces) || 1, staff: 0, active: 'just now' }, ...t]);
    setModal(false); setForm({ name: '', plan: 'Venue', email: '', region: 'Albania', spaces: '4' });
    notify('Client provisioned', `${form.name || 'New client'} workspace is being set up.`);
  };

  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)' };
  const head = { fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 };
  const services = [['API', '42ms'], ['Database', '8ms'], ['Realtime', 'connected'], ['AI service', '310ms']];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-canvas)', fontFamily: 'var(--font-sans)' }}>
      {/* Top bar */}
      <header style={{ height: 60, display: 'flex', alignItems: 'center', gap: 14, padding: '0 28px', background: 'var(--concrete-900)', position: 'sticky', top: 0, zIndex: 20 }}>
        <img src="../../assets/flowchestra-mark.svg" width="26" height="26" alt="" style={{ filter: 'brightness(2.4)' }} />
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-md)', color: '#fff' }}>Flowchestra</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--brand-400)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', fontWeight: 600 }}>Platform Admin</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--concrete-300)' }}>
            <span style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--status-available)' }} /> All systems operational
          </span>
          <Avatar name="Ops Admin" size={32} />
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '28px', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>Tenant monitoring</h1>
          <Button variant="primary" size="md" style={{ marginLeft: 'auto', background: 'var(--brand-600)', borderColor: 'var(--brand-600)' }} iconLeft={<Icon name="plus" size={16} />} onClick={() => setModal(true)}>New enterprise client</Button>
        </div>

        {/* Platform KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
          <StatCard label="Active tenants" value={tenants.length} delta="+2 this month" accent="var(--brand-600)" icon={<Icon name="layers" size={18} />} />
          <StatCard label="Monthly recurring" value={`€${mrr.toLocaleString()}`} delta="+12%" accent="var(--hall-green)" icon={<Icon name="trending-up" size={18} />} />
          <StatCard label="Events today" value={14} accent="var(--hall-blue)" icon={<Icon name="calendar" size={18} />} />
          <StatCard label="Uptime (30d)" value="99.98%" accent="var(--hall-orange)" icon={<Icon name="shield" size={18} />} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 22, alignItems: 'start' }}>
          {/* Tenants table */}
          <div style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>Tenants</span>
              <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
                {FILTERS.map((f) => (
                  <button key={f} onClick={() => setFilter(f)} style={{ padding: '5px 11px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 600, border: '1px solid ' + (filter === f ? 'var(--concrete-900)' : 'var(--border-default)'), background: filter === f ? 'var(--concrete-900)' : 'var(--surface-card)', color: filter === f ? '#fff' : 'var(--text-body)' }}>{f}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 90px 110px 90px', gap: 12, padding: '10px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
              {['Tenant', 'Plan', 'MRR', 'Health', 'Active'].map((h, i) => <span key={i} style={{ ...head, textAlign: i === 2 ? 'right' : 'left' }}>{h}</span>)}
            </div>
            {shown.map((tn, i) => (
              <div key={tn.name + i} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 90px 110px 90px', gap: 12, alignItems: 'center', padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                  <span style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', background: 'var(--brand-600)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, flex: 'none' }}>{tn.initial}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tn.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{tn.region} · {tn.spaces} space(s) · {tn.staff} staff</div>
                  </div>
                </div>
                <Badge tone={planTone[tn.plan]}>{tn.plan}</Badge>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', textAlign: 'right' }}>{tn.mrr ? `€${tn.mrr}` : '—'}</span>
                <StatusPill status={tn.health} size="sm" label={tn.health === 'available' ? 'Healthy' : tn.health === 'pending' ? 'High usage' : 'Trial'} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)' }}>{tn.active}</span>
              </div>
            ))}
          </div>

          {/* System health */}
          <div style={{ ...card, padding: 18 }}>
            <div style={head}>System health</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
              {services.map(([s, v]) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: 'var(--status-available)', flex: 'none' }} />
                  <span style={{ flex: 1, fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 500 }}>{s}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5 }}>
              Every tenant is isolated by row-level security. Provisioning a client creates a dedicated, secure workspace.
            </div>
          </div>
        </div>
      </main>

      {/* Create-client modal */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'var(--surface-overlay)', display: 'grid', placeItems: 'center', padding: 20 }} onClick={() => setModal(false)}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 520, maxWidth: '100%', background: 'var(--surface-card)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-popover)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '18px 22px', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'var(--brand-soft)', color: 'var(--brand-600)', display: 'grid', placeItems: 'center' }}><Icon name="plus" size={18} /></span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--text-strong)' }}>Provision enterprise client</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Creates a dedicated, isolated workspace</div>
              </div>
              <button onClick={() => setModal(false)} aria-label="Close" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-faint)' }}><Icon name="x" size={20} /></button>
            </div>
            <form onSubmit={create} style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Input label="Organisation name" placeholder="e.g. National Theatre" value={form.name} onChange={(e) => setF('name', e.target.value)} required />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Select label="Plan" options={['Single Space', 'Venue', 'Network']} value={form.plan} onChange={(e) => setF('plan', e.target.value)} />
                <Select label="Region" options={['Albania', 'Kosovo', 'Italy', 'United Kingdom', 'Other']} value={form.region} onChange={(e) => setF('region', e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Input label="Primary contact email" type="email" placeholder="admin@venue.com" value={form.email} onChange={(e) => setF('email', e.target.value)} required />
                <Input label="Initial spaces" value={form.spaces} onChange={(e) => setF('spaces', e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
                <Button variant="ghost" type="button" onClick={() => setModal(false)}>Cancel</Button>
                <Button variant="primary" type="submit" style={{ background: 'var(--brand-600)', borderColor: 'var(--brand-600)' }} iconRight={<Icon name="arrow-right" size={16} />}>Create workspace</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 200, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {toasts.map((tt) => (
          <Toast key={tt.id} tone={tt.tone} title={tt.title} body={tt.body} onClose={() => setToasts((s) => s.filter((x) => x.id !== tt.id))} icon={<Icon name="check" size={18} />} />
        ))}
      </div>
    </div>
  );
}
window.AdminApp = AdminApp;
