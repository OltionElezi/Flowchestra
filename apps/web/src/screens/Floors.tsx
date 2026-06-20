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
interface Room { id: string; name: string; kind: string; capacity: number; hourlyPrice: string | null; floorId: string | null; color: string | null }

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)',
  color: 'var(--text-muted)', fontWeight: 600,
};
const money = (v: string | null) => (v == null ? '—' : `€${Math.round(Number(v))}/h`);

const GREY = '#cbd5e1';
// 12 main room colours offered in the create dropdown / colour picker.
const ROOM_COLORS: [string, string][] = [
  ['#e0392b', 'Red'], ['#f26a1b', 'Orange'], ['#f2b807', 'Amber'], ['#1e9e57', 'Green'],
  ['#14b8a6', 'Teal'], ['#2d6fe0', 'Blue'], ['#5b3df5', 'Indigo'], ['#8b5cf6', 'Violet'],
  ['#ec4899', 'Pink'], ['#92400e', 'Brown'], ['#475569', 'Slate'], ['#111827', 'Black'],
];

function ColorDot({ color, size = 14 }: { color?: string | null; size?: number }) {
  return <span style={{ width: size, height: size, borderRadius: 999, background: color || GREY, display: 'inline-block', border: '1px solid var(--border-default)', flex: 'none' }} />;
}

/** Row of selectable swatches: a grey "none" + the 12 main colours. */
function ColorSwatches({ value, onChange }: { value: string | null; onChange: (hex: string | null) => void }) {
  const swatch = (hex: string | null, label: string) => {
    const active = (value ?? null) === hex;
    return (
      <button key={label} type="button" title={label} onClick={() => onChange(hex)} style={{
        width: 22, height: 22, borderRadius: 999, cursor: 'pointer', background: hex || GREY,
        border: active ? '2px solid var(--text-strong)' : '1px solid var(--border-default)',
        boxShadow: active ? '0 0 0 2px var(--surface-card)' : 'none',
      }} />
    );
  };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {swatch(null, 'None (grey)')}
      {ROOM_COLORS.map(([hex, label]) => swatch(hex, label))}
    </div>
  );
}

export function Floors() {
  const { role } = useAuth();
  const canManage = role === 'owner' || role === 'admin';
  const floors = useApi<Floor[]>('/floors');
  const rooms = useApi<Room[]>('/spaces');
  const [msg, setMsg] = useState<string | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 3000); };
  const reload = () => { floors.reload(); rooms.reload(); };

  const [fName, setFName] = useState(''); const [fLevel, setFLevel] = useState('0');
  const [fOpen, setFOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // delete confirmation (floors, and unassigned rooms)
  const [confirmDel, setConfirmDel] = useState<{ kind: 'floor' | 'room'; id: string; name: string } | null>(null);
  // per-floor "add room" form
  const [roomFor, setRoomFor] = useState<string | null>(null);
  const [rName, setRName] = useState(''); const [rKind, setRKind] = useState('hall');
  const [rCap, setRCap] = useState('0'); const [rPrice, setRPrice] = useState('');
  const [rColor, setRColor] = useState<string | null>(null);
  const [colorOpen, setColorOpen] = useState<string | null>(null); // room id whose colour palette is open
  const [colorFilter, setColorFilter] = useState<Record<string, string>>({}); // floorId → hex ('' = all)
  // full-edit modals (the pencil opens these — every editable column, not just the name)
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [editFloor, setEditFloor] = useState<Floor | null>(null);

  const num = (s: string) => (s.trim() === '' ? null : Number(s));

  const saveRoom = async () => {
    if (!editRoom || !editRoom.name.trim()) return; setBusy(true);
    try {
      await api(`/spaces/${editRoom.id}`, { method: 'PATCH', body: JSON.stringify({
        name: editRoom.name, kind: editRoom.kind, capacity: Number(editRoom.capacity) || 0,
        hourlyPrice: editRoom.hourlyPrice == null || String(editRoom.hourlyPrice) === '' ? null : Number(editRoom.hourlyPrice),
        color: editRoom.color,
      }) });
      setEditRoom(null); flash('Room updated'); reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const saveFloor = async () => {
    if (!editFloor || !editFloor.name.trim()) return; setBusy(true);
    try {
      await api(`/floors/${editFloor.id}`, { method: 'PATCH', body: JSON.stringify({ name: editFloor.name, level: Number(editFloor.level) || 0 }) });
      setEditFloor(null); flash('Floor updated'); reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };

  const addFloor = async () => {
    if (!fName.trim()) return; setBusy(true);
    try {
      // Capacity + price are derived from the floor's rooms — a new floor starts at 0.
      await api('/floors', { method: 'POST', body: JSON.stringify({ name: fName, level: Number(fLevel) || 0, capacity: 0, hourlyPrice: null }) });
      setFName(''); setFLevel('0'); setFOpen(false); flash('Floor added'); reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const addRoom = async (floorId: string) => {
    if (!rName.trim()) return; setBusy(true);
    try {
      await api('/spaces', { method: 'POST', body: JSON.stringify({ name: rName, kind: rKind, capacity: Number(rCap) || 0, hourlyPrice: num(rPrice), color: rColor, floorId }) });
      setRName(''); setRCap('0'); setRPrice(''); setRColor(null); setRoomFor(null); flash('Room added'); reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); } finally { setBusy(false); }
  };
  const patchFloor = (id: string, body: Record<string, unknown>) => api(`/floors/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(reload).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));
  const patchRoom = (id: string, body: Record<string, unknown>) => api(`/spaces/${id}`, { method: 'PATCH', body: JSON.stringify(body) }).then(reload).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));
  const delFloor = (id: string) => api(`/floors/${id}`, { method: 'DELETE' }).then(() => { flash('Floor removed'); reload(); }).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));
  const delRoom = (id: string) => api(`/spaces/${id}`, { method: 'DELETE' }).then(() => { flash('Room removed'); reload(); }).catch((e) => flash(e instanceof ApiError ? e.message : 'Failed'));

  const allFloors = (floors.data ?? []).slice().sort((a, b) => a.level - b.level);
  const roomsByFloor = (fid: string) => (rooms.data ?? []).filter((r) => r.floorId === fid);
  const floorColors = (fid: string) => [...new Set(roomsByFloor(fid).map((r) => r.color || GREY))];
  const floorRooms = (fid: string) => {
    const filt = colorFilter[fid];
    const all = roomsByFloor(fid);
    return filt ? all.filter((r) => (r.color || GREY) === filt) : all;
  };
  const unassigned = (rooms.data ?? []).filter((r) => !r.floorId);
  // Floor totals are derived: capacity = Σ room capacity, price = Σ room hourly price.
  const floorCap = (fid: string) => roomsByFloor(fid).reduce((s, r) => s + (r.capacity || 0), 0);
  const floorPrice = (fid: string) => roomsByFloor(fid).reduce((s, r) => s + Number(r.hourlyPrice || 0), 0);

  const pencilBtn = (onClick: () => void) => (
    <button onClick={onClick} title="Edit" style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14, padding: 0, lineHeight: 1 }}>✎</button>
  );

  return (
    <div style={{ maxWidth: 1000, display: 'flex', flexDirection: 'column', gap: 18 }}>
      {msg && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--status-available)', background: 'var(--status-available-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{msg}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Define your building. Each floor's capacity and price are the sum of its rooms.</div>
        {canManage && <Button onClick={() => setFOpen((o) => !o)}>{fOpen ? 'Cancel' : '+ Add floor'}</Button>}
      </div>

      {fOpen && canManage && (
        <Card style={{ padding: 16, display: 'grid', gridTemplateColumns: '1.4fr 80px auto', gap: 10, alignItems: 'end' }}>
          <Field label="Floor name" value={fName} onChange={setFName} placeholder="Ground floor / Kati 0" />
          <Field label="Level" type="number" value={fLevel} onChange={setFLevel} />
          <Button onClick={addFloor} disabled={busy || !fName.trim()}>Add</Button>
        </Card>
      )}

      {floors.loading && <div style={{ color: 'var(--text-muted)' }}>Loading…</div>}
      {!floors.loading && allFloors.length === 0 && <Card style={{ padding: 20, color: 'var(--text-muted)' }}>No floors yet.{canManage ? ' Add your first floor above.' : ''}</Card>}

      {allFloors.map((f) => (
        <Card key={f.id} style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', gap: 7, alignItems: 'center', minWidth: 0 }}>
              <SectionTitle>{f.name}</SectionTitle>
              {canManage && pencilBtn(() => setEditFloor(f))}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>level {f.level}</span>
            <span style={{ ...head, marginLeft: 'auto' }}>capacity <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-body)' }}>{floorCap(f.id)}</span></span>
            <span style={head}>price <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-body)' }}>€{Math.round(floorPrice(f.id))}/h</span></span>
            {canManage && <MiniButton onClick={() => { setRoomFor(roomFor === f.id ? null : f.id); }}>{roomFor === f.id ? 'Cancel' : '+ Room'}</MiniButton>}
            {canManage && <MiniButton tone="danger" onClick={() => setConfirmDel({ kind: 'floor', id: f.id, name: f.name })}>Delete</MiniButton>}
          </div>

          {floorColors(f.id).length > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
              <span style={head}>Filter by colour</span>
              <button type="button" onClick={() => setColorFilter((m) => ({ ...m, [f.id]: '' }))} style={{ border: !colorFilter[f.id] ? '1px solid var(--text-strong)' : '1px solid var(--border-default)', background: 'var(--surface-card)', borderRadius: 999, padding: '2px 10px', cursor: 'pointer', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-body)' }}>All</button>
              {floorColors(f.id).map((hex) => (
                <button key={hex} type="button" title={ROOM_COLORS.find(([h]) => h === hex)?.[1] ?? 'Grey'} onClick={() => setColorFilter((m) => ({ ...m, [f.id]: hex }))} style={{ width: 22, height: 22, borderRadius: 999, background: hex, cursor: 'pointer', border: colorFilter[f.id] === hex ? '2px solid var(--text-strong)' : '1px solid var(--border-default)' }} />
              ))}
            </div>
          )}

          {roomFor === f.id && canManage && (
            <div style={{ padding: '12px 18px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 120px 90px 100px auto', gap: 10, alignItems: 'end' }}>
                <Field label="Room name" value={rName} onChange={setRName} placeholder="Conference A" />
                <Select label="Type" value={rKind} onChange={setRKind} options={SPACE_KINDS.map((k) => [k, k])} />
                <Field label="Capacity" type="number" value={rCap} onChange={setRCap} />
                <Field label="€/hour" type="number" value={rPrice} onChange={setRPrice} placeholder="optional" />
                <Button onClick={() => addRoom(f.id)} disabled={busy || !rName.trim()}>Add</Button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                <span style={head}>Colour</span>
                <ColorSwatches value={rColor} onChange={setRColor} />
              </div>
            </div>
          )}

          {floorRooms(f.id).map((r, i) => (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '26px 1.4fr 110px 120px 130px auto', gap: 12, alignItems: 'center', padding: '10px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <button type="button" onClick={() => canManage && setColorOpen(r.id)} title={canManage ? 'Set colour' : undefined} style={{ border: 'none', background: 'none', padding: 0, cursor: canManage ? 'pointer' : 'default', display: 'flex' }}>
                <ColorDot color={r.color} />
              </button>
              <span style={{ display: 'flex', gap: 7, alignItems: 'center', minWidth: 0 }}>
                <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{r.name}</span>
                {canManage && pencilBtn(() => setEditRoom(r))}
              </span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{r.kind}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>cap {r.capacity}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{money(r.hourlyPrice)}</span>
              {canManage && <span style={{ textAlign: 'right' }}><MiniButton onClick={() => patchRoom(r.id, { floorId: null })} title="Remove from this floor (moves to Unassigned)">−</MiniButton></span>}
            </div>
          ))}
          {roomsByFloor(f.id).length === 0 && <div style={{ padding: '10px 18px', fontSize: 'var(--text-sm)', color: 'var(--text-faint)' }}>No rooms on this floor.</div>}
          {roomsByFloor(f.id).length > 0 && floorRooms(f.id).length === 0 && <div style={{ padding: '10px 18px', fontSize: 'var(--text-sm)', color: 'var(--text-faint)' }}>No rooms match this colour filter.</div>}
        </Card>
      ))}

      {unassigned.length > 0 && (
        <Card style={{ overflow: 'hidden' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)' }}><SectionTitle>Unassigned rooms</SectionTitle></div>
          {unassigned.map((r, i) => (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '26px 1fr auto auto auto', gap: 10, alignItems: 'center', padding: '10px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
              <button type="button" onClick={() => canManage && setColorOpen(r.id)} title={canManage ? 'Set colour' : undefined} style={{ border: 'none', background: 'none', padding: 0, cursor: canManage ? 'pointer' : 'default', display: 'flex' }}>
                <ColorDot color={r.color} />
              </button>
              <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{r.name}</span>
                {canManage && pencilBtn(() => setEditRoom(r))}
                <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: 'var(--text-sm)' }}>· {r.kind} · cap {r.capacity}</span>
              </span>
              {canManage && allFloors.length > 0
                ? <Select value="" onChange={(fid) => fid && patchRoom(r.id, { floorId: fid })} options={[['', 'Assign to floor…'], ...allFloors.map((f) => [f.id, f.name] as [string, string])]} compact />
                : <span />}
              {canManage && <MiniButton tone="danger" onClick={() => setConfirmDel({ kind: 'room', id: r.id, name: r.name })} title="Delete room permanently">×</MiniButton>}
            </div>
          ))}
        </Card>
      )}

      {/* Edit room — full form (all columns) */}
      {editRoom && canManage && (
        <div onClick={() => setEditRoom(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 460, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Edit room</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
              <Field label="Room name" value={editRoom.name} onChange={(v) => setEditRoom({ ...editRoom, name: v })} autoFocus />
              <Select label="Type" value={editRoom.kind} onChange={(v) => setEditRoom({ ...editRoom, kind: v })} options={SPACE_KINDS.map((k) => [k, k])} />
              <Field label="Capacity" type="number" value={String(editRoom.capacity)} onChange={(v) => setEditRoom({ ...editRoom, capacity: Number(v) || 0 })} />
              <Field label="€/hour" type="number" value={editRoom.hourlyPrice ?? ''} onChange={(v) => setEditRoom({ ...editRoom, hourlyPrice: v === '' ? null : v })} placeholder="optional" />
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ ...head, marginBottom: 6 }}>Colour</div>
              <ColorSwatches value={editRoom.color} onChange={(hex) => setEditRoom({ ...editRoom, color: hex })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <MiniButton onClick={() => setEditRoom(null)}>Cancel</MiniButton>
              <Button onClick={saveRoom} disabled={busy || !editRoom.name.trim()}>Save changes</Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit floor — name + level (capacity/price are derived from rooms) */}
      {editFloor && canManage && (
        <div onClick={() => setEditFloor(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 420, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Edit floor</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 80px', gap: 14, marginTop: 14 }}>
              <Field label="Floor name" value={editFloor.name} onChange={(v) => setEditFloor({ ...editFloor, name: v })} autoFocus />
              <Field label="Level" type="number" value={String(editFloor.level)} onChange={(v) => setEditFloor({ ...editFloor, level: Number(v) || 0 })} />
            </div>
            <p style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', margin: '10px 0 0' }}>Capacity and price are the sum of this floor's rooms.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <MiniButton onClick={() => setEditFloor(null)}>Cancel</MiniButton>
              <Button onClick={saveFloor} disabled={busy || !editFloor.name.trim()}>Save changes</Button>
            </div>
          </div>
        </div>
      )}

      {/* Room colour picker — centred modal (overlays everything, never clipped) */}
      {colorOpen && canManage && (() => {
        const room = (rooms.data ?? []).find((r) => r.id === colorOpen);
        if (!room) return null;
        return (
          <div onClick={() => setColorOpen(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
            <div onClick={(e) => e.stopPropagation()} style={{ width: 320, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Room colour</div>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', margin: '6px 0 16px' }}>Pick a colour for <strong style={{ color: 'var(--text-body)' }}>{room.name}</strong>.</p>
              <ColorSwatches value={room.color} onChange={(hex) => { patchRoom(room.id, { color: hex }); setColorOpen(null); }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
                <MiniButton onClick={() => setColorOpen(null)}>Close</MiniButton>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete confirmation (floors + unassigned rooms) */}
      {confirmDel && (
        <div onClick={() => setConfirmDel(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 420, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>
              Delete {confirmDel.kind}?
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5, margin: '8px 0 18px' }}>
              Delete <strong>{confirmDel.name}</strong> permanently? This can’t be undone.
              {confirmDel.kind === 'floor' && ' Any rooms on this floor become unassigned (not deleted).'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <MiniButton onClick={() => setConfirmDel(null)}>Cancel</MiniButton>
              <MiniButton tone="danger" disabled={busy} onClick={async () => {
                setBusy(true);
                await (confirmDel.kind === 'floor' ? delFloor(confirmDel.id) : delRoom(confirmDel.id));
                setBusy(false); setConfirmDel(null);
              }}>Delete {confirmDel.kind}</MiniButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
