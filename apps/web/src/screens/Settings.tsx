/**
 * Settings & Team — workspace, team (RBAC) and spaces. The accent picker writes back
 * via PATCH /tenant (owner/admin). Mirrors ui_kits/backstage/SettingsScreen.jsx.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Badge, Avatar, StatusPill, Tabs, Field, SectionTitle, Button } from '../components/ui';
import type { Role, OperationalStatus } from '@flowchestra/shared';

interface Member { id: string; name: string; email: string; role: Role; status: string }
interface Space { id: string; name: string; kind: string; capacity: number; color: string | null; floor: string | null }

const ROLE_TONE: Record<Role, 'blue' | 'green' | 'orange' | 'neutral'> = {
  owner: 'blue', admin: 'blue', ops: 'green', crew: 'orange', viewer: 'neutral',
};
const ROLE_DESC: [Role, string][] = [
  ['owner', 'Billing, settings, manage admins, delete workspace'],
  ['admin', 'Manage members, spaces & asset catalog, approve events'],
  ['ops', 'Create, match, quote events; reserve assets; plan tasks'],
  ['crew', 'View assigned tasks, scan & move assets, read alerts'],
  ['viewer', 'Read-only dashboards'],
];
const memberStatus = (s: string): OperationalStatus =>
  s === 'active' ? 'available' : s === 'invited' ? 'pending' : 'in_setup';

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};
const ACCENTS = ['#2d6fe0', '#f26a1b', '#1e9e57', '#f2b807'];

export function Settings() {
  const { activeTenant, role } = useAuth();
  const [tab, setTab] = useState('team');
  const members = useApi<Member[]>('/members');
  const spaces = useApi<Space[]>('/spaces');
  const [accent, setAccent] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const canManage = role === 'owner' || role === 'admin';

  const saveAccent = async (hex: string) => {
    setAccent(hex);
    if (!canManage) return;
    try { await api('/tenant', { method: 'PATCH', body: JSON.stringify({ accent: hex }) }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
    catch { /* ignore */ }
  };

  return (
    <div style={{ maxWidth: 980, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <Tabs tabs={[['team', 'Team & roles'], ['workspace', 'Workspace'], ['spaces', 'Spaces']]} value={tab} onChange={setTab} />

      {tab === 'team' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 22, alignItems: 'start' }}>
          <Card>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <SectionTitle>Members</SectionTitle>
            </div>
            {members.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
            {(members.data ?? []).map((m, i) => (
              <div key={m.id} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 110px', alignItems: 'center', gap: 12, padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                  <Avatar name={m.name} size={34} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{m.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</div>
                  </div>
                </div>
                <Badge tone={ROLE_TONE[m.role]}>{m.role}</Badge>
                <StatusPill status={memberStatus(m.status)} />
              </div>
            ))}
          </Card>
          <Card style={{ padding: 18 }}>
            <div style={head}>Roles (RBAC)</div>
            <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ROLE_DESC.map(([r, d]) => (
                <div key={r}>
                  <Badge tone={ROLE_TONE[r]}>{r}</Badge>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', marginTop: 5, lineHeight: 1.4 }}>{d}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'workspace' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, alignItems: 'start' }}>
          <Card style={{ padding: 20 }}>
            <div style={head}>Workspace</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 14 }}>
              <Field label="Workspace name" value={activeTenant?.name ?? ''} onChange={() => {}} />
              <Field label="Public booking slug" value={activeTenant?.slug ?? ''} onChange={() => {}} />
              <div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-body)', marginBottom: 8 }}>
                  Workspace accent {saved && <span style={{ color: 'var(--status-available)' }}>· saved</span>}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {ACCENTS.map((c) => (
                    <span key={c} onClick={() => saveAccent(c)} title={canManage ? 'Set accent' : 'Owners/admins only'} style={{
                      width: 32, height: 32, borderRadius: 'var(--radius-sm)', background: c, cursor: canManage ? 'pointer' : 'not-allowed',
                      boxShadow: accent === c ? `0 0 0 2px var(--surface-card), 0 0 0 4px ${c}` : 'none',
                    }} />
                  ))}
                </div>
                {!canManage && <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', marginTop: 6 }}>Your role can't change workspace settings.</div>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
                <Field label="Currency" value={activeTenant?.currency ?? 'EUR'} onChange={() => {}} />
                <Field label="Timezone" value={activeTenant?.timezone ?? ''} onChange={() => {}} />
              </div>
            </div>
          </Card>
          <Card style={{ padding: 20 }}>
            <div style={head}>Tenant isolation</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0' }}>
              <span style={{ fontSize: 22 }}>🛡</span>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5 }}>
                Every record in this workspace is isolated at the database with PostgreSQL Row-Level Security. No other tenant can read or write your data — enforced even if application code has a bug.
              </div>
            </div>
            <div style={{ paddingTop: 14, borderTop: '1px solid var(--border-subtle)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
              You are signed in as <strong style={{ color: 'var(--text-strong)', textTransform: 'capitalize' }}>{role}</strong> on this workspace.
            </div>
          </Card>
        </div>
      )}

      {tab === 'spaces' && (
        <Card>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
            <SectionTitle>Spaces</SectionTitle>
          </div>
          {(spaces.data ?? []).map((s, i) => (
            <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr 200px 90px', alignItems: 'center', gap: 12, padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 12, height: 28, borderRadius: 'var(--radius-xs)', background: s.color ?? 'var(--concrete-400)' }} />
                <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{s.name}</span>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{s.kind} · {s.floor ?? '—'}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', textAlign: 'right' }}>cap. {s.capacity}</span>
            </div>
          ))}
          {!spaces.loading && (spaces.data ?? []).length === 0 && <div style={{ padding: 20, color: 'var(--text-muted)' }}>No spaces configured.</div>}
        </Card>
      )}
    </div>
  );
}
