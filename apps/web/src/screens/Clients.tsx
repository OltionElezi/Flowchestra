/**
 * Clients — companies that book the venue (e.g. Vodafone). Store their contact details
 * so events can be linked to a client and proposals/reminders emailed to them.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Field, MiniButton, SectionTitle, Avatar } from '../components/ui';

interface Client { id: string; name: string; contactName: string | null; contactEmail: string | null; phone: string | null; notes: string | null }

export function Clients() {
  const { role } = useAuth();
  const canManage = role === 'owner' || role === 'admin' || role === 'ops';
  const clients = useApi<Client[]>('/clients');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 3000); };

  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');

  const add = async () => {
    if (!name.trim()) return; setBusy(true);
    try {
      await api('/clients', { method: 'POST', body: JSON.stringify({ name, contactName: contactName || undefined, contactEmail: contactEmail || undefined, phone: phone || undefined }) });
      setName(''); setContactName(''); setContactEmail(''); setPhone(''); setOpen(false); flash('Client added'); clients.reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const remove = (id: string) => api(`/clients/${id}`, { method: 'DELETE' }).then(() => { flash('Client removed'); clients.reload(); }).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));

  return (
    <div style={{ maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {msg && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--status-available)', background: 'var(--status-available-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{msg}</div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Companies and contacts that book your venue.</div>
        {canManage && <Button onClick={() => setOpen((o) => !o)}>{open ? 'Cancel' : '+ Add client'}</Button>}
      </div>

      {open && canManage && (
        <Card style={{ padding: 18, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Company name" value={name} onChange={setName} placeholder="Vodafone Albania" autoFocus />
          <Field label="Contact name" value={contactName} onChange={setContactName} placeholder="Full name" />
          <Field label="Contact email" type="email" value={contactEmail} onChange={setContactEmail} placeholder="events@company.com" />
          <Field label="Phone" value={phone} onChange={setPhone} placeholder="+355…" />
          <div><Button onClick={add} disabled={busy || !name.trim()}>Add client</Button></div>
        </Card>
      )}

      <Card style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}><SectionTitle>Clients</SectionTitle></div>
        {clients.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
        {(clients.data ?? []).map((c, i) => (
          <div key={c.id} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1.4fr 1fr auto', gap: 12, alignItems: 'center', padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Avatar name={c.name} size={30} /><span style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{c.name}</span></span>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{c.contactName ?? '—'}{c.contactEmail ? ` · ${c.contactEmail}` : ''}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{c.phone ?? ''}</span>
            {canManage ? <MiniButton tone="danger" onClick={() => remove(c.id)}>Remove</MiniButton> : <span />}
          </div>
        ))}
        {!clients.loading && (clients.data ?? []).length === 0 && <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No clients yet.</div>}
      </Card>
    </div>
  );
}
