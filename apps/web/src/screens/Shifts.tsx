/**
 * Shifts — admins assign worker shifts (e.g. 08:00–16:00, 16:00–23:00) so the team and
 * the task-tracking handover know who is on duty when. Workers see the roster read-only.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Select, MiniButton, SectionTitle } from '../components/ui';

interface Member { id: string; name: string; role: string; status: string }
interface Shift { id: string; membershipId: string; name: string | null; startsAt: string; endsAt: string; note: string | null }

const fmt = (iso: string) => new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const toIso = (local: string) => (local ? new Date(local).toISOString() : '');

export function Shifts() {
  const { role } = useAuth();
  const canManage = role === 'owner' || role === 'admin';
  const shifts = useApi<Shift[]>('/shifts');
  const members = useApi<Member[]>('/members');
  const [msg, setMsg] = useState<string | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 3000); };

  const [mid, setMid] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const active = (members.data ?? []).filter((m) => m.status === 'active');
  const memberOpts: [string, string][] = active.map((m) => [m.id, `${m.name} (${m.role})`]);

  const add = async () => {
    if (!mid || !start || !end) { flash('Pick a worker and a start/end time.'); return; }
    setBusy(true);
    try {
      await api('/shifts', { method: 'POST', body: JSON.stringify({ membershipId: mid, startsAt: toIso(start), endsAt: toIso(end), note: note || undefined }) });
      setStart(''); setEnd(''); setNote(''); flash('Shift added'); shifts.reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const remove = (id: string) => api(`/shifts/${id}`, { method: 'DELETE' }).then(() => { flash('Shift removed'); shifts.reload(); }).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));

  return (
    <div style={{ maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 18 }}>
      {msg && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--status-available)', background: 'var(--status-available-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{msg}</div>}

      {canManage && (
        <Card style={{ padding: 18 }}>
          <SectionTitle>Assign a shift</SectionTitle>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr auto', gap: 12, alignItems: 'end', marginTop: 12 }}>
            <label style={{ display: 'block' }}>
              <span style={lbl}>Worker</span>
              <Select value={mid} onChange={setMid} options={[['', 'Select worker…'], ...memberOpts]} />
            </label>
            <label style={{ display: 'block' }}>
              <span style={lbl}>Start</span>
              <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} style={inp} />
            </label>
            <label style={{ display: 'block' }}>
              <span style={lbl}>End</span>
              <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} style={inp} />
            </label>
            <Button onClick={add} disabled={busy}>Add</Button>
          </div>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional) — e.g. covering for Oli" style={{ ...inp, marginTop: 12 }} />
        </Card>
      )}

      <Card style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)' }}><SectionTitle>Roster</SectionTitle></div>
        {shifts.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
        {(shifts.data ?? []).map((s, i) => (
          <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr auto', gap: 12, alignItems: 'center', padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{s.name ?? 'Worker'}</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
              {fmt(s.startsAt)} → {fmt(s.endsAt)}{s.note ? ` · ${s.note}` : ''}
            </span>
            {canManage ? <MiniButton tone="danger" onClick={() => remove(s.id)}>Remove</MiniButton> : <span />}
          </div>
        ))}
        {!shifts.loading && (shifts.data ?? []).length === 0 && <div style={{ padding: 20, color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No shifts scheduled.</div>}
      </Card>
    </div>
  );
}

const lbl: React.CSSProperties = { display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, letterSpacing: 'var(--tracking-wide)' };
const inp: React.CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', background: 'var(--surface-card)', outline: 'none', boxSizing: 'border-box' };
