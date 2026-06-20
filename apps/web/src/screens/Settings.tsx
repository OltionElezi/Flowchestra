/**
 * Settings & Team — workspace, team (RBAC admin) and spaces. The Team tab is a full
 * member-management panel for owners/admins: invite, change role, suspend/reactivate
 * and remove members. Permission rules mirror the server (only an owner manages
 * owners/admins; the last active owner is protected). Mirrors ui_kits/backstage.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Badge, Avatar, StatusPill, Tabs, Field, Select, MiniButton, SectionTitle, Button } from '../components/ui';
import { ASSIGNABLE_ROLES, ROLE_RANK, type Role, type OperationalStatus } from '@flowchestra/shared';

interface Member { id: string; userId: string; name: string; email: string; role: Role; status: string }
interface Space { id: string; name: string; kind: string; capacity: number; color: string | null; floor: string | null; unitCode: string | null; tenantName: string | null }

const ROLE_TONE: Record<Role, 'blue' | 'green' | 'orange' | 'neutral'> = {
  owner: 'blue', admin: 'blue', ops: 'green', crew: 'orange', viewer: 'neutral',
};
const ROLE_DESC: [Role, string][] = [
  ['admin', 'Full control: team, floors/rooms, inventory, billing, settings'],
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
// Menu items an admin can show/hide per user (on top of role defaults). Mission Control
// is always visible. Keep ids in sync with Console NAV.
const TOGGLEABLE_NAV: [string, string][] = [
  ['copilot', 'Copilot'], ['intake', 'New Request'], ['calendar', 'Calendar'], ['building', 'Building'],
  ['floors', 'Floors & Rooms'], ['inventory', 'Inventory'], ['clients', 'Clients'], ['planner', 'Operations'],
  ['tasks', 'Task Tracking'], ['shifts', 'Shifts'], ['analytics', 'Analytics'], ['billing', 'Billing'], ['audit', 'Audit Log'],
];

export function Settings() {
  const { activeTenant, role, user } = useAuth();
  const [tab, setTab] = useState('team');
  const members = useApi<Member[]>('/members');
  const spaces = useApi<Space[]>('/spaces');
  const [accent, setAccent] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const canManage = role === 'owner' || role === 'admin';

  // Mirror the server's `outranks`: admin (top role) manages admins and everyone below.
  const canManageRole = (target: Role) =>
    canManage && (ROLE_RANK[role ?? 'viewer'] >= ROLE_RANK[target]);
  const grantable: Role[] = ASSIGNABLE_ROLES;

  // Invite form state.
  const [invEmail, setInvEmail] = useState('');
  const [invName, setInvName] = useState('');
  const [invRole, setInvRole] = useState<Role>('viewer');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const flash = (kind: 'ok' | 'err', text: string) => { setMsg({ kind, text }); setTimeout(() => setMsg(null), 3500); };

  // Per-user access editor (admin sets which menu items a member sees).
  const [permId, setPermId] = useState('');
  const [permDraft, setPermDraft] = useState<Record<string, boolean>>({});
  const selectPermMember = (id: string) => {
    setPermId(id);
    const m = (members.data ?? []).find((x) => x.id === id);
    setPermDraft(((m as unknown as { navOverrides?: Record<string, boolean> })?.navOverrides) ?? {});
  };
  const savePerms = async () => {
    if (!permId) return;
    try { await api(`/members/${permId}`, { method: 'PATCH', body: JSON.stringify({ navOverrides: permDraft }) }); flash('ok', 'Access saved'); members.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not save access'); }
  };

  const invite = async () => {
    if (!invEmail) return;
    setBusy(true);
    try {
      await api('/members', { method: 'POST', body: JSON.stringify({ email: invEmail, name: invName || undefined, role: invRole }) });
      setInvEmail(''); setInvName(''); setInvRole('viewer');
      flash('ok', 'Invitation sent');
      members.reload();
    } catch (e) {
      flash('err', e instanceof ApiError ? e.message : 'Could not invite');
    } finally { setBusy(false); }
  };

  const changeRole = async (m: Member, next: Role) => {
    if (next === m.role) return;
    try { await api(`/members/${m.id}`, { method: 'PATCH', body: JSON.stringify({ role: next }) }); flash('ok', `${m.name} is now ${next}`); members.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not update role'); members.reload(); }
  };
  const toggleStatus = async (m: Member) => {
    const next = m.status === 'suspended' ? 'active' : 'suspended';
    try { await api(`/members/${m.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) }); flash('ok', `${m.name} ${next === 'active' ? 'reactivated' : 'suspended'}`); members.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not update'); }
  };
  const remove = async (m: Member) => {
    try { await api(`/members/${m.id}`, { method: 'DELETE' }); flash('ok', `${m.name} removed`); members.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not remove'); }
  };

  return (
    <div style={{ maxWidth: 1040, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <Tabs tabs={[['team', 'Team & roles'], ['workspace', 'Workspace'], ['spaces', 'Spaces']]} value={tab} onChange={setTab} />

      {msg && (
        <div style={{
          fontSize: 'var(--text-sm)', fontWeight: 600, padding: '8px 12px', borderRadius: 'var(--radius-sm)',
          color: msg.kind === 'ok' ? 'var(--status-available)' : 'var(--status-conflict)',
          background: msg.kind === 'ok' ? 'var(--status-available-soft)' : 'var(--status-conflict-soft)',
        }}>{msg.text}</div>
      )}

      {tab === 'team' && (
        <>
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 22, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {canManage && (
              <Card style={{ padding: 18 }}>
                <div style={head}>Invite a teammate</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, marginTop: 12 }}>
                  <Field label="Email" type="email" value={invEmail} onChange={setInvEmail} placeholder="name@venue.com" />
                  <Field label="Name (optional)" value={invName} onChange={setInvName} placeholder="Full name" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'end', marginTop: 12 }}>
                  <Select label="Role" value={invRole} onChange={(v) => setInvRole(v as Role)} options={grantable.map((r) => [r, r])} />
                  <Button onClick={invite} disabled={busy || !invEmail}>{busy ? 'Inviting…' : 'Send invite'}</Button>
                </div>
              </Card>
            )}

            <Card>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <SectionTitle>Members</SectionTitle>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{(members.data ?? []).length} people</span>
              </div>
              {members.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
              {(members.data ?? []).map((m, i) => {
                const manageable = canManageRole(m.role);
                const isSelf = m.userId === user?.id;
                return (
                  <div key={m.id} data-testid={`member-${m.email}`} style={{ display: 'grid', gridTemplateColumns: '1fr 130px 110px auto', alignItems: 'center', gap: 12, padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                      <Avatar name={m.name} size={34} />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{m.name}{isSelf && <span style={{ color: 'var(--text-faint)', fontWeight: 400 }}> · you</span>}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</div>
                      </div>
                    </div>
                    {manageable && !isSelf
                      ? <Select value={m.role} onChange={(v) => changeRole(m, v as Role)} options={grantable.map((r) => [r, r])} compact />
                      : <Badge tone={ROLE_TONE[m.role]}>{m.role}</Badge>}
                    <StatusPill status={memberStatus(m.status)} />
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                      {manageable && !isSelf && (
                        <>
                          <MiniButton onClick={() => toggleStatus(m)} title={m.status === 'suspended' ? 'Reactivate' : 'Suspend'}>
                            {m.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                          </MiniButton>
                          <MiniButton tone="danger" onClick={() => remove(m)} title="Remove from workspace">Remove</MiniButton>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
              {!canManage && <div style={{ padding: '10px 18px', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)' }}>Your role can view the team but can't manage members.</div>}
            </Card>
          </div>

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

        {/* Per-user access — admin toggles which menu items a member can see. */}
        {canManage && (
          <Card style={{ padding: 18 }}>
            <div style={head}>Per-user access</div>
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: '4px 0 12px' }}>Show or hide individual menu items for a member, on top of their role. Mission Control is always visible.</div>
            <div style={{ maxWidth: 360 }}>
              <Select value={permId} onChange={selectPermMember} options={[['', 'Select a member…'], ...(members.data ?? []).map((m) => [m.id, `${m.name} · ${m.role}`] as [string, string])]} />
            </div>
            {permId && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8, marginTop: 14 }}>
                  {TOGGLEABLE_NAV.map(([id, label]) => {
                    const v = permDraft[id]; // true=show, false=hide, undefined=role default
                    return (
                      <label key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>
                        <input type="checkbox" checked={v !== false} onChange={(e) => setPermDraft((d) => ({ ...d, [id]: e.target.checked }))} />
                        {label}
                      </label>
                    );
                  })}
                </div>
                <div style={{ marginTop: 14 }}><Button onClick={savePerms}>Save access</Button></div>
              </>
            )}
          </Card>
        )}
        </>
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
            <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr 220px 90px', alignItems: 'center', gap: 12, padding: '13px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 12, height: 28, borderRadius: 'var(--radius-xs)', background: s.color ?? 'var(--concrete-400)' }} />
                <div>
                  <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{s.name}</span>
                  {s.tenantName && <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', marginLeft: 8 }}>· {s.tenantName}</span>}
                </div>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                {s.kind} · {s.floor ?? '—'}{s.unitCode ? ` · ${s.unitCode}` : ''}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)', textAlign: 'right' }}>cap. {s.capacity}</span>
            </div>
          ))}
          {!spaces.loading && (spaces.data ?? []).length === 0 && <div style={{ padding: 20, color: 'var(--text-muted)' }}>No spaces configured.</div>}
        </Card>
      )}
    </div>
  );

  function saveAccent(hex: string) {
    setAccent(hex);
    if (!canManage) return;
    api('/tenant', { method: 'PATCH', body: JSON.stringify({ accent: hex }) })
      .then(() => { setSaved(true); setTimeout(() => setSaved(false), 2000); })
      .catch(() => {});
  }
}
