/**
 * Web ports of the Flowchestra design-system primitives — token-driven inline styles
 * matching components/*.jsx. Status vocabulary is fixed (available · reserved ·
 * pending · in setup · conflict), always a dot + soft pill.
 */
import React from 'react';
import type { OperationalStatus, EventStatus } from '@flowchestra/shared';

const STATUS_META: Record<OperationalStatus, { label: string; color: string; soft: string }> = {
  available: { label: 'Available', color: 'var(--status-available)', soft: 'var(--status-available-soft)' },
  reserved: { label: 'Reserved', color: 'var(--status-reserved)', soft: 'var(--status-reserved-soft)' },
  pending: { label: 'Pending', color: 'var(--status-pending)', soft: 'var(--status-pending-soft)' },
  in_setup: { label: 'In setup', color: 'var(--status-setup)', soft: 'var(--status-setup-soft)' },
  conflict: { label: 'Conflict', color: 'var(--status-conflict)', soft: 'var(--status-conflict-soft)' },
};

/** Map a workflow state to the fixed operational vocabulary for display. */
export function eventStatusToOperational(s: EventStatus): OperationalStatus {
  switch (s) {
    case 'proposal': case 'inquiry': case 'review': return 'pending';
    case 'approved': case 'scheduled': return 'reserved';
    case 'setup': return 'in_setup';
    case 'live': return 'available';
    default: return 'pending';
  }
}

export function StatusPill({ status }: { status: OperationalStatus }) {
  const m = STATUS_META[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px',
      borderRadius: 'var(--radius-pill)', background: m.soft, color: m.color,
      fontSize: 'var(--text-xs)', fontWeight: 600, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 7, height: 7, borderRadius: 999, background: m.color }} />
      {m.label}
    </span>
  );
}

export function Button({
  children, onClick, variant = 'primary', type = 'button', disabled, full,
}: {
  children: React.ReactNode; onClick?: () => void;
  variant?: 'primary' | 'ghost'; type?: 'button' | 'submit'; disabled?: boolean; full?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <button type={type} onClick={onClick} disabled={disabled} style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      padding: '9px 16px', borderRadius: 'var(--radius-sm)', cursor: disabled ? 'not-allowed' : 'pointer',
      width: full ? '100%' : undefined, opacity: disabled ? 0.6 : 1,
      fontSize: 'var(--text-md)', fontWeight: 600,
      border: primary ? 'none' : '1px solid var(--border-default)',
      background: primary ? 'var(--tenant-accent)' : 'var(--surface-card)',
      color: primary ? 'var(--text-on-accent)' : 'var(--text-body)',
      transition: 'filter var(--dur-fast) var(--ease-standard)',
    }}
      onMouseDown={(e) => (e.currentTarget.style.transform = 'translateY(1px)')}
      onMouseUp={(e) => (e.currentTarget.style.transform = 'none')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'none')}
    >{children}</button>
  );
}

export function StatCard({ label, value, accent }: { label: string; value: React.ReactNode; accent?: string }) {
  return (
    <div style={{
      background: 'var(--surface-card)', border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)', borderLeft: `4px solid ${accent ?? 'var(--tenant-accent)'}`,
      padding: '16px 18px', boxShadow: 'var(--shadow-xs)',
    }}>
      <div style={{
        fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
        color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8,
      }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 600, color: 'var(--text-strong)' }}>
        {value}
      </div>
    </div>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: 'var(--surface-card)', border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)', ...style,
    }}>{children}</div>
  );
}

const BADGE_TONES: Record<string, { bg: string; fg: string }> = {
  blue: { bg: 'var(--hall-blue-soft)', fg: 'var(--hall-blue-ink)' },
  orange: { bg: 'var(--hall-orange-soft)', fg: 'var(--hall-orange-ink)' },
  green: { bg: 'var(--hall-green-soft)', fg: 'var(--hall-green-ink)' },
  yellow: { bg: 'var(--hall-yellow-soft)', fg: 'var(--hall-yellow-ink)' },
  neutral: { bg: 'var(--surface-sunken)', fg: 'var(--text-muted)' },
};

export function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: keyof typeof BADGE_TONES }) {
  const t = BADGE_TONES[tone] ?? BADGE_TONES.neutral;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '2px 9px', borderRadius: 'var(--radius-pill)',
      background: t.bg, color: t.fg, fontSize: 'var(--text-xs)', fontWeight: 600, textTransform: 'capitalize',
    }}>{children}</span>
  );
}

const AVATAR_HUES = ['var(--hall-blue)', 'var(--hall-orange)', 'var(--hall-green)', 'var(--hall-yellow)', 'var(--brand)'];
export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const hue = AVATAR_HUES[name.length % AVATAR_HUES.length];
  return (
    <span style={{
      width: size, height: size, borderRadius: 999, background: hue, color: '#fff',
      display: 'grid', placeItems: 'center', fontSize: size * 0.4, fontWeight: 600, flex: 'none',
    }}>{initials}</span>
  );
}

/** Pill filter row (capitalised), used by Inventory and Audit. */
export function FilterPills({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
      {options.map((f) => {
        const active = value === f;
        return (
          <button key={f} onClick={() => onChange(f)} style={{
            padding: '6px 12px', borderRadius: 'var(--radius-pill)', cursor: 'pointer',
            border: `1px solid ${active ? 'var(--concrete-900)' : 'var(--border-default)'}`,
            background: active ? 'var(--concrete-900)' : 'var(--surface-card)',
            color: active ? '#fff' : 'var(--text-body)', fontSize: 'var(--text-sm)', fontWeight: 600,
            textTransform: 'capitalize',
          }}>{f.replace('_', ' ')}</button>
        );
      })}
    </div>
  );
}

/** Tabs (tenant-accent), used by Settings. */
export function Tabs({ tabs, value, onChange }: { tabs: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {tabs.map(([id, label]) => {
        const active = value === id;
        return (
          <button key={id} onClick={() => onChange(id)} style={{
            padding: '8px 14px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600,
            border: `1px solid ${active ? 'var(--tenant-accent)' : 'var(--border-default)'}`,
            background: active ? 'var(--tenant-accent)' : 'var(--surface-card)', color: active ? '#fff' : 'var(--text-body)',
          }}>{label}</button>
        );
      })}
    </div>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>
      {children}
    </div>
  );
}

/** Native select, styled to match Field. Options are [value, label] pairs. */
export function Select({
  label, value, onChange, options, disabled, compact,
}: {
  label?: string; value: string; onChange: (v: string) => void;
  options: [string, string][]; disabled?: boolean; compact?: boolean;
}) {
  const control = (
    <select
      value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%', padding: compact ? '6px 10px' : '10px 12px', borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border-default)', fontSize: compact ? 'var(--text-sm)' : 'var(--text-md)',
        color: 'var(--text-strong)', background: 'var(--surface-card)', outline: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1, textTransform: 'capitalize',
      }}
    >
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
  if (!label) return control;
  return (
    <label style={{ display: 'block' }}>
      <span style={{
        display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)',
        marginBottom: 6, letterSpacing: 'var(--tracking-wide)',
      }}>{label}</span>
      {control}
    </label>
  );
}

/** Subtle danger/ghost action button for destructive row actions. */
export function MiniButton({ children, onClick, tone = 'default', disabled, title }: {
  children: React.ReactNode; onClick?: () => void; tone?: 'default' | 'danger'; disabled?: boolean; title?: string;
}) {
  const danger = tone === 'danger';
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={title} style={{
      padding: '5px 10px', borderRadius: 'var(--radius-sm)', cursor: disabled ? 'not-allowed' : 'pointer',
      fontSize: 'var(--text-sm)', fontWeight: 600, whiteSpace: 'nowrap', opacity: disabled ? 0.45 : 1,
      border: `1px solid ${danger ? 'var(--status-conflict)' : 'var(--border-default)'}`,
      background: 'var(--surface-card)', color: danger ? 'var(--status-conflict)' : 'var(--text-body)',
    }}>{children}</button>
  );
}

export function Field({
  label, type = 'text', value, onChange, placeholder, autoFocus,
}: {
  label: string; type?: string; value: string; onChange: (v: string) => void;
  placeholder?: string; autoFocus?: boolean;
}) {
  return (
    <label style={{ display: 'block' }}>
      <span style={{
        display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)',
        marginBottom: 6, letterSpacing: 'var(--tracking-wide)',
      }}>{label}</span>
      <input
        type={type} value={value} placeholder={placeholder} autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-default)', fontSize: 'var(--text-md)',
          color: 'var(--text-strong)', background: 'var(--surface-card)', outline: 'none',
        }}
        onFocus={(e) => (e.currentTarget.style.boxShadow = 'var(--focus-ring)')}
        onBlur={(e) => (e.currentTarget.style.boxShadow = 'none')}
      />
    </label>
  );
}
