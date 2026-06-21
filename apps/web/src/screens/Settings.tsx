/**
 * Settings & Team — workspace, team (RBAC admin) and spaces. The Team tab is a full
 * member-management panel for owners/admins: add, change role, suspend/reactivate
 * and remove members. Permission rules mirror the server (only an owner manages
 * owners/admins; the last active owner is protected). Mirrors ui_kits/backstage.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Badge, Avatar, StatusPill, Tabs, Field, Select, MiniButton, SectionTitle, Button } from '../components/ui';
import { ROLES, ROLE_RANK, CREW_TEAMS, type Role, type CrewTeam, type OperationalStatus } from '@flowchestra/shared';

interface Member { id: string; userId: string; name: string; email: string; role: Role; team: CrewTeam | null; status: string }
interface Space { id: string; name: string; kind: string; capacity: number; color: string | null; floor: string | null; unitCode: string | null; tenantName: string | null }

const ROLE_TONE: Record<Role, 'blue' | 'green' | 'orange' | 'neutral'> = {
  owner: 'blue', admin: 'blue', ops: 'green', crew: 'orange', viewer: 'neutral',
};
// Solid accent per role for the avatar ring + row marker — keyed to the hall palette.
const ROLE_RING: Record<Role, string> = {
  owner: 'var(--hall-blue)', admin: 'var(--hall-blue)', ops: 'var(--hall-green)',
  crew: 'var(--hall-orange)', viewer: 'var(--concrete-400)',
};
const ROLE_ORDER: Role[] = ['owner', 'admin', 'ops', 'crew', 'viewer'];
const TEAM_TONE: Record<CrewTeam, 'blue' | 'green' | 'orange' | 'neutral'> = {
  av: 'blue', floor: 'green', foh: 'orange', coordination: 'neutral', cleaning: 'neutral',
};
const TEAM_LABEL: Record<CrewTeam, string> = {
  av: 'AV', floor: 'Floor', foh: 'Front of house', coordination: 'Coordination', cleaning: 'Cleaning',
};
const ROLE_DESC: [Role, string][] = [
  ['admin', 'Full control: team, floors/rooms, inventory, billing, settings'],
  ['ops', 'Create, match, quote events; reserve assets; plan tasks'],
  ['crew', 'View assigned tasks, scan & move assets, read alerts'],
];
const INVITE_ROLES: Role[] = ['owner', 'admin', 'ops', 'crew'];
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

/** A single member tile — role-colored avatar ring + accent marker, hover lift,
 *  inline role control and reveal-on-hover management actions. */
function MemberRow({ m, manageable, isSelf, grantable, onRole, onToggle, onRemove }: {
  m: Member; manageable: boolean; isSelf: boolean; grantable: Role[];
  onRole: (next: Role) => void; onToggle: () => void; onRemove: () => void;
}) {
  const [hover, setHover] = useState(false);
  const ring = ROLE_RING[m.role];
  const suspended = m.status === 'suspended';
  const canAct = manageable && !isSelf;
  return (
    <div
      data-testid={`member-${m.email}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative', display: 'grid', gridTemplateColumns: '1fr 132px 148px 112px auto',
        alignItems: 'center', gap: 12, padding: '12px 14px 12px 18px', borderRadius: 'var(--radius-sm)',
        border: `1px solid ${hover ? 'var(--border-default)' : 'var(--border-subtle)'}`,
        background: hover ? 'var(--surface-sunken)' : 'var(--surface-card)',
        boxShadow: hover ? 'var(--shadow-sm)' : 'none',
        transform: hover ? 'translateY(-1px)' : 'none', opacity: suspended ? 0.66 : 1, overflow: 'hidden',
        transition: 'transform var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard), border-color var(--dur-fast) var(--ease-standard), background var(--dur-fast) var(--ease-standard)',
      }}
    >
      {/* Role marker — a vertical accent bar that brightens on hover. */}
      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, background: ring, opacity: hover ? 1 : 0.55 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <span style={{ flex: 'none', borderRadius: 999, lineHeight: 0, boxShadow: `0 0 0 2px var(--surface-card), 0 0 0 3px ${ring}` }}>
          <Avatar name={m.name} size={36} />
        </span>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {m.name}{isSelf && <span style={{ color: 'var(--text-faint)', fontWeight: 400 }}> · you</span>}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.email}</div>
        </div>
      </div>
      {canAct
        ? <Select value={m.role} onChange={(v) => onRole(v as Role)} options={grantable.map((r) => [r, r])} compact />
        : <Badge tone={ROLE_TONE[m.role]}>{m.role}</Badge>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{m.team && <Badge tone={TEAM_TONE[m.team] ?? 'neutral'}>{TEAM_LABEL[m.team] ?? m.team}</Badge>}</div>
      <StatusPill status={memberStatus(m.status)} />
      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', minHeight: 28, opacity: canAct ? (hover ? 1 : 0.35) : 0, transition: 'opacity var(--dur-fast) var(--ease-standard)' }}>
        {canAct && (
          <>
            <MiniButton onClick={onToggle} title={suspended ? 'Reactivate' : 'Suspend'}>{suspended ? 'Reactivate' : 'Suspend'}</MiniButton>
            <MiniButton tone="danger" onClick={onRemove} title="Remove from workspace">Remove</MiniButton>
          </>
        )}
      </div>
    </div>
  );
}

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
    canManage && (role === 'owner' || ROLE_RANK[target] < ROLE_RANK['admin']);
  const grantable: Role[] = role === 'owner'
    ? [...INVITE_ROLES]
    : INVITE_ROLES.filter((r) => ROLE_RANK[r] < ROLE_RANK['admin']);

  // Add-member form state.
  const [invEmail, setInvEmail] = useState('');
  const [invName, setInvName] = useState('');
  const [invPassword, setInvPassword] = useState('');
  const [invRole, setInvRole] = useState<Role>('crew');
  const [invTeam, setInvTeam] = useState<CrewTeam>('av');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const flash = (kind: 'ok' | 'err', text: string) => { setMsg({ kind, text }); setTimeout(() => setMsg(null), 5000); };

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

  const addMember = async () => {
    if (!invEmail || invPassword.length < 8) return;
    setBusy(true);
    try {
      await api('/members', { method: 'POST', body: JSON.stringify({ email: invEmail, name: invName || undefined, role: invRole, team: invRole === 'crew' ? invTeam : null, password: invPassword }) });
      flash('ok', `Member added — they can log in with ${invEmail} and the password you set.`);
      setInvEmail(''); setInvName(''); setInvPassword(''); setInvRole('crew');
      setInvTeam('av');
      members.reload();
    } catch (e) {
      flash('err', e instanceof ApiError ? e.message : 'Could not add member');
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
                <div style={head}>Add member</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, marginTop: 12 }}>
                  <Field label="Email" type="email" value={invEmail} onChange={setInvEmail} placeholder="name@venue.com" />
                  <Field label="Name (optional)" value={invName} onChange={setInvName} placeholder="Full name" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, marginTop: 12 }}>
                  <Field label="Password" type="password" value={invPassword} onChange={setInvPassword} placeholder="At least 8 characters" />
                  <Select label="Role" value={invRole} onChange={(v) => setInvRole(v as Role)} options={grantable.map((r) => [r, r])} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12, marginTop: 12 }}>
                  {invRole === 'crew' ? (
                    <Select label="Crew team" value={invTeam} onChange={(v) => setInvTeam(v as CrewTeam)} options={CREW_TEAMS.map((t) => [t, TEAM_LABEL[t]])} />
                  ) : (
                    <div style={{ padding: '12px 14px', borderRadius: 'var(--radius-sm)', border: '1px dashed var(--border-subtle)', background: 'var(--surface-sunken)', color: 'var(--text-muted)', fontSize: 'var(--text-sm)', lineHeight: 1.45 }}>
                      Choose <strong style={{ color: 'var(--text-strong)' }}>crew</strong> to assign a team like <strong style={{ color: 'var(--text-strong)' }}>AV</strong>, <strong style={{ color: 'var(--text-strong)' }}>Floor</strong>, <strong style={{ color: 'var(--text-strong)' }}>Front of house</strong>, <strong style={{ color: 'var(--text-strong)' }}>Coordination</strong>, or <strong style={{ color: 'var(--text-strong)' }}>Cleaning</strong>.
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 12 }}>
                  <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-faint)' }}>The member logs in with this email and password. Share it with them.</span>
                  <Button onClick={addMember} disabled={busy || !invEmail || invPassword.length < 8}>{busy ? 'Adding…' : 'Add member'}</Button>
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
                  <div key={m.id} data-testid={`member-${m.email}`} style={{ display: 'grid', gridTemplateColumns: '1fr 130px 160px 110px auto', alignItems: 'center', gap: 12, padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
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
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{m.team && <Badge tone={TEAM_TONE[m.team] ?? 'neutral'}>{TEAM_LABEL[m.team] ?? m.team}</Badge>}</div>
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
