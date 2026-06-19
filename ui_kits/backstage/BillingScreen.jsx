// BillingScreen.jsx — plan, usage and invoices.
function BillingScreen({ store }) {
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, Badge, StatusPill } = DS;
  const fmt = (window.FlowI18n && store) ? window.FlowI18n.money(store) : ((n) => '€' + n.toLocaleString());

  const usage = [
    { label: 'Spaces', used: 5, cap: '∞' },
    { label: 'Team members', used: 11, cap: 'Unlimited' },
    { label: 'Events this cycle', used: 14, cap: 'Unlimited' },
    { label: 'Tracked assets', used: 250, cap: '∞' },
  ];
  const invoices = [
    { id: 'INV-2026-006', date: '01 Jun 2026', amount: 390, status: 'available' },
    { id: 'INV-2026-005', date: '01 May 2026', amount: 390, status: 'available' },
    { id: 'INV-2026-004', date: '01 Apr 2026', amount: 390, status: 'available' },
    { id: 'INV-2026-003', date: '01 Mar 2026', amount: 390, status: 'available' },
  ];
  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)' };
  const head = { fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 };

  return (
    <div style={{ maxWidth: 980, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20, alignItems: 'start' }}>
        <div style={{ ...card, padding: 22 }}>
          <div style={head}>Current plan</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '12px 0 4px' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>Venue</span>
            <Badge tone="green" solid>Active</Badge>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-md)', color: 'var(--text-body)' }}>{fmt(390)} / month · renews 01 Jul 2026</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 20 }}>
            {usage.map((u) => (
              <div key={u.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{u.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{u.used} <span style={{ color: 'var(--text-faint)' }}>/ {u.cap}</span></span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: typeof u.cap === 'number' ? `${(u.used / u.cap) * 100}%` : '34%', background: 'var(--tenant-accent)', borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <Button size="sm" variant="primary" onClick={() => store.notify('Upgrade', 'Talk to us about the Network plan.', 'info')}>Upgrade to Network</Button>
            <Button size="sm" variant="ghost" onClick={() => store.notify('Change plan', 'Plan options opened.', 'info')}>Change plan</Button>
          </div>
        </div>

        <div style={{ ...card, padding: 22 }}>
          <div style={head}>Payment method</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0 18px', padding: 14, background: 'var(--surface-sunken)', borderRadius: 'var(--radius-sm)' }}>
            <span style={{ width: 40, height: 28, borderRadius: 4, background: 'var(--concrete-900)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700 }}>VISA</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 600 }}>•••• 4042</div>
              <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>Expires 09 / 28</div>
            </div>
          </div>
          <Button size="sm" variant="secondary" full onClick={() => store.notify('Payment method', 'Securely update your card.', 'info')}>Update payment method</Button>
          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Billed in EUR. VAT invoices issued monthly. Cancel anytime.
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>Invoices</span>
          <Button size="sm" variant="ghost" iconLeft={<Icon name="file-text" size={15} />} onClick={() => store.notify('Export started', 'Your invoices are being exported.')}>Export all</Button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 110px 110px', gap: 12, padding: '11px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
          {['Invoice', 'Date', 'Amount', ''].map((h, i) => <span key={i} style={head}>{h}</span>)}
        </div>
        {invoices.map((inv, i) => (
          <div key={inv.id} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 110px 110px', gap: 12, alignItems: 'center', padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 600 }}>{inv.id}</span>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{inv.date}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{fmt(inv.amount)}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><StatusPill status="available" size="sm" label="Paid" /></span>
          </div>
        ))}
      </div>
    </div>
  );
}
window.BillingScreen = BillingScreen;
