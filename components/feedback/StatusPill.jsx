import React from 'react';

/**
 * StatusPill — the operational state indicator used across venues,
 * assets and tasks. This is the core of the "mission control" visual
 * language: a colored dot + label, soft-tinted.
 */
export function StatusPill({ status = 'available', label = null, size = 'md', style = {}, ...rest }) {
  const map = {
    available: { soft: 'var(--status-available-soft)', ink: 'var(--hall-green-ink)', dot: 'var(--status-available)', text: 'Available' },
    reserved: { soft: 'var(--status-reserved-soft)', ink: 'var(--hall-blue-ink)', dot: 'var(--status-reserved)', text: 'Reserved' },
    pending: { soft: 'var(--status-pending-soft)', ink: 'var(--hall-yellow-ink)', dot: 'var(--status-pending)', text: 'Pending' },
    setup: { soft: 'var(--status-setup-soft)', ink: 'var(--hall-orange-ink)', dot: 'var(--status-setup)', text: 'In Setup' },
    conflict: { soft: 'var(--status-conflict-soft)', ink: '#9c241a', dot: 'var(--status-conflict)', text: 'Conflict' },
  };
  const s = map[status] || map.available;
  const dims = size === 'sm'
    ? { h: 20, pad: '0 8px', fs: 'var(--text-2xs)', dot: 6 }
    : { h: 26, pad: '0 11px', fs: 'var(--text-xs)', dot: 8 };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        height: dims.h,
        padding: dims.pad,
        borderRadius: 'var(--radius-pill)',
        background: s.soft,
        color: s.ink,
        fontFamily: 'var(--font-sans)',
        fontSize: dims.fs,
        fontWeight: 600,
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style,
      }}
      {...rest}
    >
      <span style={{ width: dims.dot, height: dims.dot, borderRadius: 999, background: s.dot, flex: 'none' }} />
      {label || s.text}
    </span>
  );
}
