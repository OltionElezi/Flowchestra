import React from 'react';

/**
 * Input — labelled text field for the operational forms (request intake,
 * filters, search). Includes optional label, hint, and error state.
 */
export function Input({ label, hint, error = false, iconLeft = null, style = {}, id, ...rest }) {
  const fieldId = id || (label ? `in-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  const borderColor = error ? 'var(--status-conflict)' : 'var(--border-default)';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      {label && (
        <label htmlFor={fieldId} style={{
          fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 600,
          color: 'var(--text-body)', letterSpacing: '0.01em',
        }}>{label}</label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {iconLeft && <span style={{ position: 'absolute', left: 11, display: 'inline-flex', color: 'var(--text-faint)' }}>{iconLeft}</span>}
        <input
          id={fieldId}
          style={{
            width: '100%',
            height: 38,
            padding: iconLeft ? '0 12px 0 34px' : '0 12px',
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-md)',
            color: 'var(--text-strong)',
            background: 'var(--surface-card)',
            border: `1px solid ${borderColor}`,
            borderRadius: 'var(--radius-sm)',
            outline: 'none',
            boxSizing: 'border-box',
            transition: 'border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard)',
          }}
          onFocus={(e) => { e.target.style.borderColor = error ? 'var(--status-conflict)' : 'var(--hall-blue)'; e.target.style.boxShadow = 'var(--focus-ring)'; }}
          onBlur={(e) => { e.target.style.borderColor = borderColor; e.target.style.boxShadow = 'none'; }}
          {...rest}
        />
      </div>
      {hint && (
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: error ? 'var(--status-conflict)' : 'var(--text-muted)' }}>{hint}</span>
      )}
    </div>
  );
}
