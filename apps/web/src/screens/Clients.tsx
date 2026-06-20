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

  const [edit, setEdit] = useState<Client | null>(null); // client being edited (full form)
  const [confirmDel, setConfirmDel] = useState<{ id: string; name: string } | null>(null);

  const add = async () => {
    if (!name.trim()) return; setBusy(true);
    try {
      await api('/clients', { method: 'POST', body: JSON.stringify({ name, contactName: contactName || undefined, contactEmail: contactEmail || undefined, phone: phone || undefined }) });
      setName(''); setContactName(''); setContactEmail(''); setPhone(''); setOpen(false); flash('Client added'); clients.reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const saveEdit = async () => {
    if (!edit || !edit.name.trim()) return; setBusy(true);
    try {
      await api(`/clients/${edit.id}`, { method: 'PATCH', body: JSON.stringify({
        name: edit.name, contactName: edit.contactName || null, contactEmail: edit.contactEmail || null, phone: edit.phone || null, notes: edit.notes || null,
      }) });
      setEdit(null); flash('Client updated'); clients.reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const remove = async (id: string) => {
    setBusy(true);
    try { await api(`/clients/${id}`, { method: 'DELETE' }); flash('Client removed'); clients.reload(); }
    catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); }
    finally { setBusy(false); setConfirmDel(null); }
  };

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
            {canManage ? (
              <span style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <MiniButton onClick={() => setEdit(c)} title="Edit client">✎ Edit</MiniButton>
                <MiniButton tone="danger" onClick={() => setConfirmDel({ id: c.id, name: c.name })}>Remove</MiniButton>
              </span>
            ) : <span />}
          </div>
        ))}
        {!clients.loading && (clients.data ?? []).length === 0 && <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No clients yet.</div>}
      </Card>

      {/* Edit client modal */}
      {edit && (
        <div onClick={() => setEdit(null)} style={overlay}>
          <div onClick={(e) => e.stopPropagation()} style={{ ...modalCard, width: 460 }}>
            <div style={modalTitle}>Edit client</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
              <Field label="Company name" value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} autoFocus />
              <Field label="Contact name" value={edit.contactName ?? ''} onChange={(v) => setEdit({ ...edit, contactName: v })} />
              <Field label="Contact email" type="email" value={edit.contactEmail ?? ''} onChange={(v) => setEdit({ ...edit, contactEmail: v })} />
              <Field label="Phone" value={edit.phone ?? ''} onChange={(v) => setEdit({ ...edit, phone: v })} />
              <div style={{ gridColumn: '1 / -1' }}><Field label="Notes" value={edit.notes ?? ''} onChange={(v) => setEdit({ ...edit, notes: v })} placeholder="Optional" /></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <MiniButton onClick={() => setEdit(null)}>Cancel</MiniButton>
              <Button onClick={saveEdit} disabled={busy || !edit.name.trim()}>Save changes</Button>
            </div>
          </div>
        </div>
      )}

      {/* Remove confirmation modal */}
      {confirmDel && (
        <div onClick={() => setConfirmDel(null)} style={overlay}>
          <div onClick={(e) => e.stopPropagation()} style={{ ...modalCard, width: 420 }}>
            <div style={modalTitle}>Remove client?</div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5, margin: '8px 0 18px' }}>
              Remove <strong>{confirmDel.name}</strong>? This can’t be undone. Events already linked keep their record.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <MiniButton onClick={() => setConfirmDel(null)}>Cancel</MiniButton>
              <MiniButton tone="danger" disabled={busy} onClick={() => remove(confirmDel.id)}>Remove client</MiniButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const overlay: React.CSSProperties = { position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 };
const modalCard: React.CSSProperties = { background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 };
const modalTitle: React.CSSProperties = { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' };
