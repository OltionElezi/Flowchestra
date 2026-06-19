import React from 'react';
import { StatusPill } from '../feedback/StatusPill.jsx';

/**
 * HallCard — venue tile for one of the Pyramid's four halls. Shows the
 * hall's color identity, capacity, current status and a match score.
 */
const HALL_COLORS = {
  Blue: { strong: 'var(--hall-blue)', soft: 'var(--hall-blue-soft)', ink: 'var(--hall-blue-ink)' },
  Orange: { strong: 'var(--hall-orange)', soft: 'var(--hall-orange-soft)', ink: 'var(--hall-orange-ink)' },
  Green: { strong: 'var(--hall-green)', soft: 'var(--hall-green-soft)', ink: 'var(--hall-green-ink)' },
  Yellow: { strong: 'var(--hall-yellow)', soft: 'var(--hall-yellow-soft)', ink: 'var(--hall-yellow-ink)' },
};

export function HallCard({ hall = 'Blue', capacity, status = 'available', match = null, selected = false, onClick, style = {} }) {
  const c = HALL_COLORS[hall] || HALL_COLORS.Blue;
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: 'left', cursor: onClick ? 'pointer' : 'default', width: '100%',
        background: 'var(--surface-card)', border: `1px solid ${selected ? c.strong : 'var(--border-subtle)'}`,
        boxShadow: selected ? `0 0 0 1px ${c.strong}, var(--shadow-md)` : 'var(--shadow-xs)',
        borderRadius: 'var(--radius-md)', padding: 0, overflow: 'hidden',
        transition: 'box-shadow var(--dur-base) var(--ease-standard), border-color var(--dur-base) var(--ease-standard)',
        ...style,
      }}
    >
      <div style={{ height: 8, background: c.strong }} />
      <div style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>{hall} Hall</div>
            {capacity != null && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 3 }}>cap. {capacity}</div>
            )}
          </div>
          <StatusPill status={status} size="sm" />
        </div>
        {match != null && (
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', marginBottom: 5 }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Match</span>
              <span style={{ color: c.ink, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{match}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 999, background: 'var(--concrete-100)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${match}%`, background: c.strong, borderRadius: 999 }} />
            </div>
          </div>
        )}
      </div>
    </button>
  );
}
