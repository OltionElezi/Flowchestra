import React from 'react';

/**
 * Toast — transient confirmation / alert card. Accent rail + icon by tone.
 * Render a stack of these fixed to a corner of the viewport.
 */
const TONES = {
  success: { color: 'var(--status-available)' },
  info: { color: 'var(--status-reserved)' },
  warning: { color: 'var(--status-pending)' },
  conflict: { color: 'var(--status-conflict)' },
};

export function Toast({ tone = 'info', icon = null, title, body, onClose, style = {} }) {
  const t = TONES[tone] || TONES.info;
  return (
    <div style={{
      display: 'flex', gap: 12, alignItems: 'flex-start', width: 340,
      background: 'var(--surface-card)', border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${t.color}`, borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-lg)', padding: '14px 14px 14px 16px',
      ...style,
    }}>
      {icon && <span style={{ color: t.color, marginTop: 1, flex: 'none' }}>{icon}</span>}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{title}</div>
        {body && <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-body)', marginTop: 3, lineHeight: 1.4 }}>{body}</div>}
      </div>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-faint)', fontSize: 18, lineHeight: 1, padding: 0, flex: 'none' }}>×</button>
      )}
    </div>
  );
}
