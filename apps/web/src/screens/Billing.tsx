/**
 * Billing — plan + usage and the invoice (quote) list from /quotes. Plan/usage figures
 * come from live counts. Mirrors ui_kits/backstage/BillingScreen.jsx.
 */
import { useApi } from '../lib/useApi';
import { useAuth } from '../auth/AuthContext';
import { Card, Badge, StatusPill, SectionTitle } from '../components/ui';

interface Quote { id: string; total: string; currency: string; status: string; createdAt: string; eventName: string | null }

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};

export function Billing() {
  const { activeTenant, role } = useAuth();
  const quotes = useApi<Quote[]>('/quotes');
  const members = useApi<unknown[]>('/members');
  const spaces = useApi<unknown[]>('/spaces');
  const events = useApi<unknown[]>('/events');

  const money = (n: number) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: activeTenant?.currency ?? 'EUR', maximumFractionDigits: 0 }).format(n);
  const fmtDate = (s: string) => new Date(s).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const usage = [
    { label: 'Spaces', used: spaces.data?.length ?? 0, cap: '∞' },
    { label: 'Team members', used: members.data?.length ?? 0, cap: 'Unlimited' },
    { label: 'Events', used: events.data?.length ?? 0, cap: 'Unlimited' },
  ];

  return (
    <div style={{ maxWidth: 980, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20, alignItems: 'start' }}>
        <Card style={{ padding: 22 }}>
          <div style={head}>Current plan</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '12px 0 4px' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)', textTransform: 'capitalize' }}>
              {activeTenant?.name ?? 'Workspace'}
            </span>
            <Badge tone="green">Active</Badge>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-md)', color: 'var(--text-body)' }}>
            {money(390)} / month · billed in {activeTenant?.currency ?? 'EUR'}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginTop: 20 }}>
            {usage.map((u) => (
              <div key={u.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{u.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{u.used}</span>
                </div>
                <div style={{ height: 6, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: '34%', background: 'var(--tenant-accent)', borderRadius: 999 }} />
                </div>
                <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', marginTop: 3 }}>of {u.cap}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card style={{ padding: 22 }}>
          <div style={head}>Your access</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0 18px', padding: 14, background: 'var(--surface-sunken)', borderRadius: 'var(--radius-sm)' }}>
            <span style={{ width: 40, height: 28, borderRadius: 4, background: 'var(--concrete-900)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700 }}>RBAC</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 600, textTransform: 'capitalize' }}>{role ?? '—'}</div>
              <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>Role on this workspace</div>
            </div>
          </div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            VAT invoices issued monthly. Billing actions require the <strong>owner</strong> role.
          </div>
        </Card>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <SectionTitle>Invoices</SectionTitle>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{quotes.data?.length ?? 0} total</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 110px 100px', gap: 12, padding: '11px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
          {['Event', 'Date', 'Amount', 'Status'].map((h) => <span key={h} style={head}>{h}</span>)}
        </div>
        {quotes.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
        {(quotes.data ?? []).map((q, i) => (
          <div key={q.id} style={{ display: 'grid', gridTemplateColumns: '1fr 120px 110px 100px', gap: 12, alignItems: 'center', padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 600 }}>{q.eventName ?? 'Event'}</span>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{fmtDate(q.createdAt)}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{money(Number(q.total))}</span>
            <StatusPill status={q.status === 'accepted' ? 'available' : q.status === 'sent' ? 'pending' : q.status === 'rejected' ? 'conflict' : 'reserved'} />
          </div>
        ))}
      </Card>
    </div>
  );
}
