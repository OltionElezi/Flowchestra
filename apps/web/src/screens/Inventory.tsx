/**
 * Asset inventory with live availability — StatCards per type (free of total) and a
 * filterable asset table. Mirrors ui_kits/backstage/InventoryScreen.jsx.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { StatCard, Card, StatusPill, FilterPills } from '../components/ui';
import type { AssetStatus, OperationalStatus } from '@flowchestra/shared';

interface InventoryRow { assetTypeId: string; name: string; total: number; reserved: number; available: number }
interface AssetRow {
  id: string; code: string; label: string; status: AssetStatus; qty: number;
  category: string; typeName: string; spaceName: string | null;
}

const CAT_ACCENT: Record<string, string> = {
  seating: 'var(--hall-yellow)', tables: 'var(--hall-orange)', audio: 'var(--hall-blue)',
  video: 'var(--hall-green)', staging: 'var(--concrete-600)', misc: 'var(--concrete-500)',
};
const assetToOperational = (s: AssetStatus): OperationalStatus =>
  s === 'maintenance' ? 'conflict' : (s as OperationalStatus);

const headCol: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};

export function Inventory() {
  const inv = useApi<{ types: InventoryRow[] }>('/inventory');
  const assets = useApi<AssetRow[]>('/assets');
  const [filter, setFilter] = useState('all');
  const FILTERS = ['all', 'available', 'reserved', 'in_setup', 'maintenance'];

  const rows = (assets.data ?? []).filter((r) => filter === 'all' || r.status === filter);

  return (
    <div style={{ maxWidth: 'var(--content-max)', display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
        {(inv.data?.types ?? []).map((t) => (
          <StatCard key={t.assetTypeId} label={t.name} value={`${t.available}`}
            accent={CAT_ACCENT[(assets.data?.find((a) => a.typeName === t.name)?.category) ?? 'misc'] ?? 'var(--tenant-accent)'} />
        ))}
      </div>

      <div>
        <div style={{ marginBottom: 14 }}>
          <FilterPills options={FILTERS} value={filter} onChange={setFilter} />
        </div>
        <Card style={{ overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr 150px 120px 70px', gap: 12, padding: '11px 16px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
            <span style={headCol}>Asset ID</span><span style={headCol}>Name</span><span style={headCol}>Location</span><span style={headCol}>Status</span><span style={{ ...headCol, textAlign: 'right' }}>Qty</span>
          </div>
          {assets.loading && <div style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</div>}
          {rows.map((r, i) => (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '130px 1fr 150px 120px 70px', gap: 12, alignItems: 'center', padding: '12px 16px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-strong)', fontWeight: 600 }}>{r.code}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{r.label}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{r.spaceName ?? '—'}</span>
              <StatusPill status={assetToOperational(r.status)} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', textAlign: 'right' }}>{r.qty}</span>
            </div>
          ))}
          {!assets.loading && rows.length === 0 && (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No assets in this state.</div>
          )}
        </Card>
      </div>
    </div>
  );
}
