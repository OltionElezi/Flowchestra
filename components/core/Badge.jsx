import React from 'react';

/**
 * Badge — small count / label chip. For neutral tags, counts, and
 * lightweight categorization. For operational state use StatusPill.
 */
export function Badge({ children, tone = 'neutral', solid = false, style = {}, ...rest }) {
  const tones = {
    neutral: { soft: 'var(--concrete-100)', ink: 'var(--concrete-700)', strong: 'var(--concrete-700)' },
    blue: { soft: 'var(--hall-blue-soft)', ink: 'var(--hall-blue-ink)', strong: 'var(--hall-blue)' },
    green: { soft: 'var(--hall-green-soft)', ink: 'var(--hall-green-ink)', strong: 'var(--hall-green)' },
    orange: { soft: 'var(--hall-orange-soft)', ink: 'var(--hall-orange-ink)', strong: 'var(--hall-orange)' },
    yellow: { soft: 'var(--hall-yellow-soft)', ink: 'var(--hall-yellow-ink)', strong: 'var(--hall-yellow)' },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        height: 20,
        padding: '0 8px',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-2xs)',
        fontWeight: 600,
        lineHeight: 1,
        borderRadius: 'var(--radius-xs)',
        background: solid ? t.strong : t.soft,
        color: solid ? '#fff' : t.ink,
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
}
