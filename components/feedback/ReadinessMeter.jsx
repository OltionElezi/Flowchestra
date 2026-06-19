import React from 'react';

/**
 * ReadinessMeter — circular gauge for an event's readiness score
 * (e.g. "95% ready"). Color shifts green/yellow/red by threshold.
 */
export function ReadinessMeter({ value = 0, size = 96, label = 'Ready', style = {} }) {
  const pct = Math.max(0, Math.min(100, value));
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = pct >= 80 ? 'var(--status-available)' : pct >= 50 ? 'var(--status-pending)' : 'var(--status-conflict)';
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6, ...style }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--concrete-200)" strokeWidth={stroke} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
            style={{ transition: 'stroke-dashoffset var(--dur-slow) var(--ease-out)' }}
          />
        </svg>
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)',
        }}>
          <span style={{ fontSize: size * 0.28, fontWeight: 700, color: 'var(--text-strong)', lineHeight: 1 }}>{pct}<span style={{ fontSize: size * 0.14 }}>%</span></span>
        </div>
      </div>
      <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)' }}>{label}</span>
    </div>
  );
}
