import React from 'react';

/**
 * NotificationItem — one row in the notification center / dropdown.
 * The left rail color encodes the event class (status token); an unread
 * dot and timestamp sit on the right. Pass an icon node.
 */
const KIND = {
  conflict: { color: 'var(--status-conflict)', soft: 'var(--status-conflict-soft)' },
  reserved: { color: 'var(--status-reserved)', soft: 'var(--status-reserved-soft)' },
  pending: { color: 'var(--status-pending)', soft: 'var(--status-pending-soft)' },
  setup: { color: 'var(--status-setup)', soft: 'var(--status-setup-soft)' },
  available: { color: 'var(--status-available)', soft: 'var(--status-available-soft)' },
};

export function NotificationItem({ kind = 'reserved', icon = null, title, body, time, unread = false, onClick, style = {} }) {
  const k = KIND[kind] || KIND.reserved;
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', gap: 12, padding: '13px 16px', cursor: onClick ? 'pointer' : 'default',
        background: unread ? 'var(--surface-sunken)' : 'var(--surface-card)',
        borderBottom: '1px solid var(--border-subtle)', position: 'relative',
        ...style,
      }}
    >
      <span style={{
        width: 32, height: 32, borderRadius: 'var(--radius-sm)', flex: 'none',
        background: k.soft, color: k.color, display: 'grid', placeItems: 'center',
      }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{title}</div>
        {body && <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-body)', marginTop: 2, lineHeight: 1.4 }}>{body}</div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flex: 'none' }}>
        {time && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', whiteSpace: 'nowrap' }}>{time}</span>}
        {unread && <span style={{ width: 8, height: 8, borderRadius: 999, background: k.color }} />}
      </div>
    </div>
  );
}
