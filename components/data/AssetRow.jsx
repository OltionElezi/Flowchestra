import React from 'react';
import { StatusPill } from '../feedback/StatusPill.jsx';

/**
 * AssetRow — one tracked inventory item in a list (chair, mic, projector).
 * Shows asset ID (mono), name, current location, status, and quantity.
 */
export function AssetRow({ id, name, location, status = 'available', qty = null, selected = false, onClick, style = {} }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'grid',
        gridTemplateColumns: '108px 1fr 150px 116px 56px',
        alignItems: 'center',
        gap: 12,
        padding: '11px 16px',
        background: selected ? 'var(--hall-blue-soft)' : 'var(--surface-card)',
        borderBottom: '1px solid var(--border-subtle)',
        cursor: onClick ? 'pointer' : 'default',
        fontFamily: 'var(--font-sans)',
        ...style,
      }}
    >
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', letterSpacing: '0.01em' }}>{id}</span>
      <span style={{ fontSize: 'var(--text-md)', color: 'var(--text-strong)', fontWeight: 500 }}>{name}</span>
      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 5, height: 5, borderRadius: 999, background: 'var(--concrete-400)' }} />
        {location}
      </span>
      <StatusPill status={status} size="sm" />
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)', textAlign: 'right' }}>{qty != null ? `×${qty}` : ''}</span>
    </div>
  );
}
