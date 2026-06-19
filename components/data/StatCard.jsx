import React from 'react';

/**
 * StatCard — a single KPI tile for the operations dashboard
 * (e.g. "Available chairs · 70", "Open requests · 8"). Optional
 * delta and accent stripe.
 */
export function StatCard({ label, value, unit = '', delta = null, accent = 'var(--concrete-300)', icon = null, style = {} }) {
  const up = delta && delta.startsWith('+');
  return (
    <div style={{
      position: 'relative', background: 'var(--surface-card)', border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)', padding: '16px 18px', overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)', ...style,
    }}>
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: accent }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: 'var(--text-2xs)', fontWeight: 600,
          textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)',
        }}>{label}</span>
        {icon && <span style={{ color: 'var(--text-faint)', display: 'inline-flex' }}>{icon}</span>}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 10 }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)', lineHeight: 1, letterSpacing: 'var(--tracking-tight)' }}>{value}</span>
        {unit && <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-muted)', fontWeight: 500 }}>{unit}</span>}
      </div>
      {delta && (
        <div style={{ marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 500, color: up ? 'var(--hall-green-ink)' : 'var(--status-conflict)' }}>
          {delta}
        </div>
      )}
    </div>
  );
}
