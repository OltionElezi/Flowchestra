import React from 'react';

/**
 * IconButton — square icon-only control for toolbars, headers and
 * mobile actions. Pass an icon node as children.
 */
export function IconButton({ children, variant = 'secondary', size = 38, label, style = {}, ...rest }) {
  const variants = {
    primary: { background: 'var(--concrete-900)', color: '#fff', border: '1px solid var(--concrete-900)' },
    accent: { background: 'var(--hall-blue)', color: '#fff', border: '1px solid var(--hall-blue)' },
    secondary: { background: 'var(--surface-card)', color: 'var(--text-body)', border: '1px solid var(--border-subtle)' },
    ghost: { background: 'transparent', color: 'var(--text-body)', border: '1px solid transparent' },
  };
  const v = variants[variant] || variants.secondary;
  return (
    <button
      aria-label={label}
      title={label}
      style={{
        width: size, height: size, display: 'grid', placeItems: 'center',
        borderRadius: 'var(--radius-sm)', cursor: 'pointer', flex: 'none',
        transition: 'filter var(--dur-fast) var(--ease-standard), transform var(--dur-fast)',
        ...v, ...style,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.filter = variant === 'secondary' || variant === 'ghost' ? 'none' : 'brightness(0.94)'; if (variant === 'secondary' || variant === 'ghost') e.currentTarget.style.background = 'var(--surface-sunken)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.filter = 'none'; e.currentTarget.style.background = v.background; }}
      onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(1px)'; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
      {...rest}
    >
      {children}
    </button>
  );
}
