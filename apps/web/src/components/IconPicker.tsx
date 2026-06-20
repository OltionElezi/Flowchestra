/**
 * Searchable grid icon picker for products. Token-styled like components/ui.tsx.
 */
import { useState } from 'react';
import { Icon, PRODUCT_ICON_KEYS } from './Icon';

export function IconPicker({ value, onChange }: { value?: string | null; onChange: (key: string) => void }) {
  const [q, setQ] = useState('');
  const keys = q ? PRODUCT_ICON_KEYS.filter((k) => k.includes(q.toLowerCase())) : PRODUCT_ICON_KEYS;
  return (
    <div>
      <input
        value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search icons…"
        style={{
          width: '100%', padding: '8px 10px', borderRadius: 'var(--radius-sm)', marginBottom: 8,
          border: '1px solid var(--border-default)', fontSize: 'var(--text-sm)', outline: 'none', boxSizing: 'border-box',
        }}
      />
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(40px, 1fr))', gap: 6,
        maxHeight: 200, overflowY: 'auto', padding: 4, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)',
      }}>
        {keys.map((k) => {
          const active = k === value;
          return (
            <button key={k} type="button" onClick={() => onChange(k)} title={k} style={{
              display: 'grid', placeItems: 'center', aspectRatio: '1', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              border: `1px solid ${active ? 'var(--tenant-accent)' : 'var(--border-default)'}`,
              background: active ? 'var(--tenant-accent-soft, var(--surface-sunken))' : 'var(--surface-card)',
              color: active ? 'var(--tenant-accent)' : 'var(--text-muted)',
            }}>
              <Icon name={k} size={18} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
