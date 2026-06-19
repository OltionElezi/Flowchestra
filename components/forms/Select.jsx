import React from 'react';

/**
 * Select — labelled native dropdown styled to match Input.
 */
export function Select({ label, hint, options = [], error = false, style = {}, id, ...rest }) {
  const fieldId = id || (label ? `sel-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  const borderColor = error ? 'var(--status-conflict)' : 'var(--border-default)';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      {label && (
        <label htmlFor={fieldId} style={{
          fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 600,
          color: 'var(--text-body)', letterSpacing: '0.01em',
        }}>{label}</label>
      )}
      <div style={{ position: 'relative' }}>
        <select
          id={fieldId}
          style={{
            width: '100%', height: 38, padding: '0 34px 0 12px', appearance: 'none',
            fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)',
            background: 'var(--surface-card)', border: `1px solid ${borderColor}`,
            borderRadius: 'var(--radius-sm)', outline: 'none', boxSizing: 'border-box', cursor: 'pointer',
            transition: 'border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard)',
          }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--hall-blue)'; e.target.style.boxShadow = 'var(--focus-ring)'; }}
          onBlur={(e) => { e.target.style.borderColor = borderColor; e.target.style.boxShadow = 'none'; }}
          {...rest}
        >
          {options.map((o) => {
            const value = typeof o === 'string' ? o : o.value;
            const text = typeof o === 'string' ? o : o.label;
            return <option key={value} value={value}>{text}</option>;
          })}
        </select>
        <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-faint)', fontSize: 12 }}>▾</span>
      </div>
      {hint && <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: error ? 'var(--status-conflict)' : 'var(--text-muted)' }}>{hint}</span>}
    </div>
  );
}
