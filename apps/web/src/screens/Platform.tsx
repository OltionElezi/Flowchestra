/**
 * Platform superadmin back-office — visible only to platform admins (isPlatformAdmin).
 * Cross-tenant: monitor every workspace, provision new enterprise tenants, suspend or
 * reactivate them, and manage who holds platform-admin. Backed by the /admin/* API,
 * which runs with elevated DB access; tenant data stays RLS-isolated from tenant users.
 * Platform-branded (Flowchestra violet), not tenant-themed. Mirrors ui_kits/admin/.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, StatCard, Badge, Avatar, MiniButton, Field, Select, Button, SectionTitle, Tabs } from '../components/ui';

interface TenantRow { id: string; name: string; slug: string; plan: string; status: string; members: number; events: number; openConflicts: number; accent: string | null }
interface Overview { kpis: { tenants: number; users: number; events: number; revenue: number }; tenants: TenantRow[] }
interface UserRow { id: string; name: string; email: string; isPlatformAdmin: boolean; workspaces: number }

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};

export function Platform() {
  const { user } = useAuth();
  const [tab, setTab] = useState('tenants');
  const overview = useApi<Overview>('/admin/overview');
  const users = useApi<UserRow[]>('/admin/users');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const flash = (kind: 'ok' | 'err', text: string) => { setMsg({ kind, text }); setTimeout(() => setMsg(null), 3500); };

  // Provision form.
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [plan, setPlan] = useState('venue');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const provision = async () => {
    setBusy(true);
    try {
      await api('/admin/tenants', { method: 'POST', body: JSON.stringify({ name, slug, plan, ownerName, ownerEmail }) });
      setName(''); setSlug(''); setPlan('venue'); setOwnerName(''); setOwnerEmail('');
      flash('ok', 'Workspace provisioned');
      overview.reload();
    } catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not provision'); }
    finally { setBusy(false); }
  };
  const toggleTenant = async (t: TenantRow) => {
    const status = t.status === 'suspended' ? 'active' : 'suspended';
    try { await api(`/admin/tenants/${t.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); flash('ok', `${t.name} ${status}`); overview.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not update'); }
  };
  const toggleAdmin = async (u: UserRow) => {
    try { await api(`/admin/users/${u.id}`, { method: 'PATCH', body: JSON.stringify({ isPlatformAdmin: !u.isPlatformAdmin }) }); flash('ok', `${u.name} ${u.isPlatformAdmin ? 'demoted' : 'promoted'}`); users.reload(); }
    catch (e) { flash('err', e instanceof ApiError ? e.message : 'Could not update'); }
  };

  const k = overview.data?.kpis;
  return (
    <div data-tenant="platform" style={{ display: 'flex', flexDirection: 'column', gap: 22, maxWidth: 1120 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Badge tone="blue">Platform</Badge>
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Superadmin · all tenants. You hold platform-admin as {user?.email}.</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <StatCard label="Tenants" value={k?.tenants ?? '—'} accent="var(--brand)" />
        <StatCard label="Users" value={k?.users ?? '—'} accent="var(--brand)" />
        <StatCard label="Events" value={k?.events ?? '—'} accent="var(--brand)" />
        <StatCard label="Accepted revenue" value={k ? `€${k.revenue.toLocaleString()}` : '—'} accent="var(--status-available)" />
      </div>

      {msg && (
        <div style={{
          fontSize: 'var(--text-sm)', fontWeight: 600, padding: '8px 12px', borderRadius: 'var(--radius-sm)',
          color: msg.kind === 'ok' ? 'var(--status-available)' : 'var(--status-conflict)',
          background: msg.kind === 'ok' ? 'var(--status-available-soft)' : 'var(--status-conflict-soft)',
        }}>{msg.text}</div>
      )}

      <Tabs tabs={[['tenants', 'Tenants'], ['provision', 'Provision'], ['users', 'Users']]} value={tab} onChange={setTab} />

      {tab === 'tenants' && (
        <Card>
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 80px 80px 90px 150px', gap: 12, padding: '10px 18px', borderBottom: '1px solid var(--border-subtle)', ...head }}>
            <span>Workspace</span><span>Plan</span><span>Members</span><span>Events</span><span>Conflicts</span><span style={{ textAlign: 'right' }}>Status</span>
          </div>
          {(overview.data?.tenants ?? []).map((t, i) => (
            <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 80px 80px 90px 150px', gap: 12, alignItems: 'center', padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 24, height: 24, borderRadius: 'var(--radius-sm)', background: t.accent ?? 'var(--concrete-400)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12 }}>{t.name[0]}</span>
                <div>
                  <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{t.name}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{t.slug}</div>
                </div>
              </div>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', textTransform: 'capitalize' }}>{t.plan.replace('_', ' ')}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>{t.members}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>{t.events}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: t.openConflicts ? 'var(--status-conflict)' : 'var(--text-faint)' }}>{t.openConflicts}</span>
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
                <Badge tone={t.status === 'active' ? 'green' : 'orange'}>{t.status}</Badge>
                <MiniButton tone={t.status === 'active' ? 'danger' : 'default'} onClick={() => toggleTenant(t)}>
                  {t.status === 'active' ? 'Suspend' : 'Activate'}
                </MiniButton>
              </div>
            </div>
          ))}
        </Card>
      )}

      {tab === 'provision' && (
        <Card style={{ padding: 20, maxWidth: 640 }}>
          <SectionTitle>Provision a new enterprise workspace</SectionTitle>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 4, marginBottom: 16 }}>Creates an isolated tenant and its first owner account.</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Workspace name" value={name} onChange={setName} placeholder="National Theatre" />
            <Field label="Slug" value={slug} onChange={(v) => setSlug(v.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} placeholder="national-theatre" />
            <Select label="Plan" value={plan} onChange={setPlan} options={[['venue', 'Venue'], ['single_space', 'Single space'], ['network', 'Network']]} />
            <div />
            <Field label="Owner name" value={ownerName} onChange={setOwnerName} placeholder="Full name" />
            <Field label="Owner email" type="email" value={ownerEmail} onChange={setOwnerEmail} placeholder="owner@venue.com" />
          </div>
          <div style={{ marginTop: 18 }}>
            <Button onClick={provision} disabled={busy || !name || !slug || !ownerEmail || !ownerName}>{busy ? 'Provisioning…' : 'Provision workspace'}</Button>
          </div>
        </Card>
      )}

      {tab === 'users' && (
        <Card>
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 110px 130px auto', gap: 12, padding: '10px 18px', borderBottom: '1px solid var(--border-subtle)', ...head }}>
            <span>User</span><span>Workspaces</span><span>Platform admin</span><span style={{ textAlign: 'right' }}>Action</span>
          </div>
          {(users.data ?? []).map((u, i) => (
            <div key={u.id} style={{ display: 'grid', gridTemplateColumns: '1.6fr 110px 130px auto', gap: 12, alignItems: 'center', padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                <Avatar name={u.name} size={32} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{u.name}</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{u.email}</div>
                </div>
              </div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>{u.workspaces}</span>
              <span>{u.isPlatformAdmin ? <Badge tone="blue">admin</Badge> : <span style={{ color: 'var(--text-faint)', fontSize: 'var(--text-sm)' }}>—</span>}</span>
              <div style={{ textAlign: 'right' }}>
                <MiniButton tone={u.isPlatformAdmin ? 'danger' : 'default'} onClick={() => toggleAdmin(u)}>
                  {u.isPlatformAdmin ? 'Revoke' : 'Make admin'}
                </MiniButton>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
