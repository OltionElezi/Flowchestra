import React from 'react';

/**
 * Avatar — team member initials chip. Color derives deterministically
 * from the name so the same person is always the same hall color.
 */
export function Avatar({ name = '', size = 32, style = {}, ...rest }) {
  const palette = ['var(--hall-blue)', 'var(--hall-green)', 'var(--hall-orange)', 'var(--hall-yellow)'];
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const bg = palette[h % palette.length];
  return (
    <span
      title={name}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: 'var(--radius-pill)',
        background: bg,
        color: '#fff',
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        fontSize: Math.round(size * 0.4),
        lineHeight: 1,
        letterSpacing: '0.01em',
        flex: 'none',
        ...style,
      }}
      {...rest}
    >
      {initials}
    </span>
  );
}
