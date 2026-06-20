/**
 * Floors & Rooms — admins define the building dynamically: floors (with capacity + an
 * optional hourly hire price) and the rooms on each floor (capacity + optional price).
 * Pricing resolves room → floor → building default at quote time. Read-only for others.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Field, Select, MiniButton, SectionTitle } from '../components/ui';
import { SPACE_KINDS } from '@flowchestra/shared';

interface Floor { id: string; name: string; level: number; capacity: number; hourlyPrice: string | null }
interface Room { id: string; name: string; kind: string; capacity: number; hourlyPrice: string | null; floorId: string | null }

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};
const money = (v: string | null) => (v == null ? '—' : `€${Math.round(Number(v))}/h`);

export function Floors() {
  const { role } = useAuth();
  const canManage = role === 'owner' || role === 'admin';
  const floors = useApi<Floor[]>('/floors');
  const rooms = useApi<Room[]>('/spaces');
  const [msg, setMsg] = useState<string | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 3000); };
  const reload = () => { floors.reload(); rooms.reload(); };

  const [fName, setFName] = useState(''); const [fLevel, setFLevel] = useState('0');
  const [fCap, setFCap] = useState('0'); const [fPrice, setFPrice] = useState('');
  const [fOpen, setFOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // per-floor "add room" form
  const [roomFor, setRoomFor] = useState<string | null>(null);
  const [rName, setRName] = useState(''); const [rKind, setRKind] = useState('hall');
  const [rCap, setRCap] = useState('0'); const [rPrice, setRPrice] = useState('');

  const num = (s: string) => (s.trim() === '' ? null : Number(s));

  const addFloor = async () => {
    if (!fName.trim()) return; setBusy(true);
    try {
      await api('/floors', { method: 'POST', body: JSON.stringify({ name: fName, level: Number(fLevel) || 0, capacity: Number(fCap) || 0, hourlyPrice: num(fPrice) }) });
      setFName(''); setFLevel('0'); setFCap('0'); setFPrice(''); setFOpen(false); flash('Floor added'); reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const addRoom = async (floorId: string) => {
    if (!rName.trim()) return; setBusy(true);
    try {
      await api('/spaces', { method: 'POST', body: JSON.stringify({ name: rName, kind: rKind, capacity: Number(rCap) || 0, hourlyPrice: num(rPrice), floorId }) });
      setRName(''); setRCap('0'); setRPrice(''); setRoomFor(null); flash('Room added'); reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const patchFloor = (id: string, body: Record<string, unknown>) => api(`/floors/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(reload).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));
  const patchRoom = (id: string, body: Record<string, unknown>) => api(`/spaces/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(reload).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));
  const delFloor = (id: string) => api(`/floors/${id}`, { method: 'DELETE' }).then(() => { flash('Floor removed'); reload(); }).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));
  const delRoom = (id: string) => api(`/spaces/${id}`, { method: 'DELETE' }).then(() => { flash('Room removed'); reload(); }).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));

  const allFloors = (floors.data ?? []).slice().sort((a, b) => a.level - b.level);
  const roomsByFloor = (fid: string) => (rooms.data ?? []).filter((r) => r.floorId === fid);
  const unassigned = (rooms.data ?? []).filter((r) => !r.floorId);

  const numInput = (val: number | string, onSave: (n: number) => void, suffix?: string, width = 60) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      <input type="number" min={0} defaultValue={val} disabled={!canManage}
        onBlur={(e) => { const v = parseInt(e.target.value || '0', 10); if (v !== Number(val)) onSave(v); }}
        style={{ width, textAlign: 'right', padding: '4px 6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', outline: 'none', opacity: canManage ? 1 : 0.7 }} />
      {suffix && <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{suffix}</span>}
    </span>
  );

  return (
    <div style={{ maxWidth: 1000, display: 'flex', flexDirection: 'column', gap: 18 }}>
      {msg && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--status-available)', background: 'var(--status-available-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{msg}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Define your building. Room price overrides floor price, which overrides the building default.</div>
        {canManage && <Button onClick={() => setFOpen((o) => !o)}>{fOpen ? 'Cancel' : '+ Add floor'}</Button>}
      </div>

      {fOpen && canManage && (
        <Card style={{ padding: 16, display: 'grid', gridTemplateColumns: '1.4fr 80px 100px 110px auto', gap: 10, alignItems: 'end' }}>
          <Field label="Floor name" value={fName} onChange={setFName} placeholder="Ground floor / Kati 0" />
          <Field label="Level" type="number" value={fLevel} onChange={setFLevel} />
          <Field label="Capacity" type="number" value={fCap} onChange={setFCap} />
          <Field label="€/hour" type="number" value={fPrice} onChange={setFPrice} placeholder="optional" />
          <Button onClick={addFloor} disabled={busy || !fName.trim()}>Add</Button>
        </Card>
      )}

      {floors.loading && <div style={{ color: 'var(--text-muted)' }}>Loading…</div>}
      {!floors.loading && allFloors.length === 0 && <Card style={{ padding: 20, color: 'var(--text-muted)' }}>No floors yet.{canManage ? ' Add your first floor above.' : ''}</Card>}

      {allFloors.map((f) => (
        <Card key={f.id} style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
            <SectionTitle>{f.name}</SectionTitle>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>level {f.level}</span>
            <span style={{ ...head, marginLeft: 'auto' }}>capacity {canManage ? numInput(f.capacity, (n) => patchFloor(f.id, { capacity: n })) : f.capacity}</span>
            <span style={head}>price {canManage ? numInput(f.hourlyPrice ?? '', (n) => patchFloor(f.id, { hourlyPrice: n }), '€/h', 64) : money(f.hourlyPrice)}</span>
            {canManage && <MiniButton onClick={() => { setRoomFor(roomFor === f.id ? null : f.id); }}>{roomFor === f.id ? 'Cancel' : '+ Room'}</MiniButton>}
            {canManage && <MiniButton tone="danger" onClick={() => delFloor(f.id)}>Delete</MiniButton>}
          </div>

          {roomFor === f.id && canManage && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 120px 90px 100px auto', gap: 10, alignItems: 'end', padding: '12px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
              <Field label="Room name" value={rName} onChange={setRName} placeholder="Conference A" />
              <Select label="Type" value={rKind} onChange={setRKind} options={SPACE_KINDS.map((k) => [k, k])} />
              <Field label="Capacity" type="number" value={rCap} onChange={setRCap} />
              <Field label="€/hour" type="number" value={rPrice} onChange={setRPrice} placeholder="optional" />
              <Button onClick={() => addRoom(f.id)} disabled={busy || !rName.trim()}>Add</Button>
            </div>
          )}

          {roomsByFloor(f.id).map((r, i) => (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '1.4fr 120px 120px 140px auto', gap: 12, alignItems: 'center', padding: '10px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{r.name}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{r.kind}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>cap {canManage ? numInput(r.capacity, (n) => patchRoom(r.id, { capacity: n })) : r.capacity}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{canManage ? numInput(r.hourlyPrice ?? '', (n) => patchRoom(r.id, { hourlyPrice: n }), '€/h', 64) : money(r.hourlyPrice)}</span>
              {canManage && <span style={{ textAlign: 'right' }}><MiniButton tone="danger" onClick={() => delRoom(r.id)}>×</MiniButton></span>}
            </div>
          ))}
          {roomsByFloor(f.id).length === 0 && <div style={{ padding: '10px 18px', fontSize: 'var(--text-sm)', color: 'var(--text-faint)' }}>No rooms on this floor.</div>}
        </Card>
      ))}

      {unassigned.length > 0 && (
        <Card style={{ overflow: 'hidden' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)' }}><SectionTitle>Unassigned rooms</SectionTitle></div>
          {unassigned.map((r, i) => (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center', padding: '10px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{r.name} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>· {r.kind} · cap {r.capacity}</span></span>
              {canManage && allFloors.length > 0 && (
                <Select value="" onChange={(fid) => fid && patchRoom(r.id, { floorId: fid })} options={[['', 'Assign to floor…'], ...allFloors.map((f) => [f.id, f.name] as [string, string])]} compact />
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
