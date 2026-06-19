import React from 'react';

/**
 * Button — primary action control for Pyramid Backstage.
 * Variants map to the operational hierarchy: solid ink for primary,
 * hall-blue accent for the key call-to-action, outline/ghost for secondary.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconLeft = null,
  iconRight = null,
  disabled = false,
  full = false,
  style = {},
  ...rest
}) {
  const sizes = {
    sm: { padding: '0 12px', height: 32, fontSize: 'var(--text-sm)', gap: 6 },
    md: { padding: '0 16px', height: 38, fontSize: 'var(--text-md)', gap: 8 },
    lg: { padding: '0 22px', height: 46, fontSize: 'var(--text-lg)', gap: 10 },
  };
  const variants = {
    primary: { background: 'var(--concrete-900)', color: '#fff', border: '1px solid var(--concrete-900)' },
    accent: { background: 'var(--hall-blue)', color: '#fff', border: '1px solid var(--hall-blue)' },
    secondary: { background: 'var(--surface-card)', color: 'var(--text-strong)', border: '1px solid var(--border-default)' },
    ghost: { background: 'transparent', color: 'var(--text-body)', border: '1px solid transparent' },
    danger: { background: 'var(--status-conflict)', color: '#fff', border: '1px solid var(--status-conflict)' },
  };
  const s = sizes[size] || sizes.md;
  const v = variants[variant] || variants.primary;

  return (
    <button
      disabled={disabled}
      style={{
        display: full ? 'flex' : 'inline-flex',
        width: full ? '100%' : 'auto',
        alignItems: 'center',
        justifyContent: 'center',
        gap: s.gap,
        height: s.height,
        padding: s.padding,
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        fontSize: s.fontSize,
        lineHeight: 1,
        letterSpacing: '0.005em',
        borderRadius: 'var(--radius-sm)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'filter var(--dur-fast) var(--ease-standard), transform var(--dur-fast) var(--ease-standard)',
        ...v,
        ...style,
      }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = 'translateY(1px)'; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
      onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.filter = 'brightness(0.94)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
      {...rest}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}
