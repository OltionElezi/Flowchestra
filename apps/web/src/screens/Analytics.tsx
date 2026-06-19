/**
 * Analytics — utilization, revenue trend, asset usage and event mix, all from live
 * aggregates (/analytics). Mirrors ui_kits/backstage/AnalyticsScreen.jsx.
 */
import { useApi } from '../lib/useApi';
import { useAuth } from '../auth/AuthContext';
import { StatCard, Card, SectionTitle } from '../components/ui';

interface Analytics {
  kpis: { events: number; revenue: number; avgReadiness: number; assetTypes: number };
  byType: { type: string | null; n: number }[];
  bySpace: { name: string; color: string | null; n: number }[];
  revenueByMonth: { month: string; total: number }[];
  assetUsage: { name: string; pct: number }[];
}

const TYPE_HUES = ['var(--hall-blue)', 'var(--hall-orange)', 'var(--hall-green)', 'var(--hall-yellow)', 'var(--brand)'];

export function Analytics() {
  const { data, loading } = useApi<Analytics>('/analytics');
  const { activeTenant } = useAuth();
  const money = (n: number) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: activeTenant?.currency ?? 'EUR', maximumFractionDigits: 0, notation: 'compact' }).format(n);

  if (loading || !data) return <div style={{ color: 'var(--text-muted)' }}>Loading analytics…</div>;

  const maxRev = Math.max(1, ...data.revenueByMonth.map((r) => r.total));
  const maxSpace = Math.max(1, ...data.bySpace.map((s) => s.n));
  const totalTypes = data.byType.reduce((s, t) => s + t.n, 0) || 1;

  return (
    <div style={{ maxWidth: 'var(--content-max)', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
        <StatCard label="Events" value={data.kpis.events} accent="var(--hall-blue)" />
        <StatCard label="Revenue (booked)" value={money(data.kpis.revenue)} accent="var(--hall-orange)" />
        <StatCard label="Avg readiness" value={`${data.kpis.avgReadiness}%`} accent="var(--hall-green)" />
        <StatCard label="Asset types" value={data.kpis.assetTypes} accent="var(--hall-yellow)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Space utilization (events per space) */}
        <Card style={{ padding: 20 }}>
          <SectionTitle>Events per space</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
            {data.bySpace.map((u) => (
              <div key={u.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 6 }}>
                  <span style={{ color: 'var(--text-body)', fontWeight: 600 }}>{u.name}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{u.n}</span>
                </div>
                <div style={{ height: 10, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(u.n / maxSpace) * 100}%`, background: u.color ?? 'var(--tenant-accent)', borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Revenue trend */}
        <Card style={{ padding: 20 }}>
          <SectionTitle>Revenue by month</SectionTitle>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 180, paddingTop: 16 }}>
            {data.revenueByMonth.map((r, i) => (
              <div key={r.month + i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{money(r.total)}</span>
                <div style={{ width: '100%', maxWidth: 34, height: `${(r.total / maxRev) * 130}px`, background: i === data.revenueByMonth.length - 1 ? 'var(--tenant-accent)' : 'var(--concrete-300)', borderRadius: '4px 4px 0 0' }} />
                <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{r.month}</span>
              </div>
            ))}
            {data.revenueByMonth.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No revenue yet.</span>}
          </div>
        </Card>

        {/* Asset usage */}
        <Card style={{ padding: 20 }}>
          <SectionTitle>Asset usage rate</SectionTitle>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
            {data.assetUsage.map((a) => (
              <div key={a.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 100, fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{a.name}</span>
                <div style={{ flex: 1, height: 8, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${a.pct}%`, background: 'var(--concrete-700)', borderRadius: 999 }} />
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', width: 38, textAlign: 'right' }}>{a.pct}%</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Event mix */}
        <Card style={{ padding: 20 }}>
          <SectionTitle>Event mix</SectionTitle>
          <div style={{ display: 'flex', height: 14, borderRadius: 999, overflow: 'hidden', margin: '16px 0' }}>
            {data.byType.map((t, i) => <div key={t.type} style={{ width: `${(t.n / totalTypes) * 100}%`, background: TYPE_HUES[i % TYPE_HUES.length] }} />)}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {data.byType.map((t, i) => (
              <div key={t.type} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)' }}>
                <span style={{ width: 10, height: 10, borderRadius: 3, background: TYPE_HUES[i % TYPE_HUES.length] }} />
                <span style={{ color: 'var(--text-body)', flex: 1, textTransform: 'capitalize' }}>{t.type}</span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)', fontWeight: 600 }}>{t.n}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
