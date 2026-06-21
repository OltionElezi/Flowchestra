/**
 * Building view — an interactive 3D model of the venue. Floors come from /floors, rooms
 * from /spaces (grouped by floorId). Pick a floor from the hexagon selector to see its
 * rooms as colored cubes; orbit to any angle. Tap a room (cube or chip) to inspect it;
 * admins hold ~0.5s then drag to lay out the floor. "Load Pyramid demo" / "Generate
 * layout" seed and auto-arrange. Booking status distinguishes leased units from halls.
 */
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, StatCard, Button, MiniButton, StatusPill, eventStatusToOperational } from '../components/ui';
import { FloorSelector } from '../components/building3d/FloorSelector';
import { ringPositions, GREY, type Room3D, type Floor3D } from '../components/building3d/layout';
import type { EventStatus } from '@flowchestra/shared';

const Scene3D = lazy(() => import('../components/building3d/Scene3D'));

interface NextEvent { id: string; name: string; status: EventStatus; startsAt: string | null }

export function Building() {
  const { role, activeTenant } = useAuth();
  const canEdit = role === 'owner' || role === 'admin';
  const floors = useApi<Floor3D[]>('/floors');
  const spaces = useApi<(Room3D & { floorId: string | null })[]>('/spaces');
  const building = useApi<{ floors: { spaces: { id: string; nextEvent: NextEvent | null }[] }[] }>('/building');

  const [selectedId, setSelectedId] = useState<string | null>(null);       // floor
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(null), 3000); };

  const accent = useMemo(() => {
    if (typeof getComputedStyle === 'undefined') return '#5b3df5';
    return getComputedStyle(document.documentElement).getPropertyValue('--tenant-accent').trim() || '#5b3df5';
  }, [activeTenant?.id]);

  const allFloors = floors.data ?? [];
  const allRooms = spaces.data ?? [];
  const nextEventBySpace = useMemo(() => {
    const m = new Map<string, NextEvent>();
    for (const f of building.data?.floors ?? []) for (const s of f.spaces) if (s.nextEvent) m.set(s.id, s.nextEvent);
    return m;
  }, [building.data]);

  // Default to the floor with the most rooms once data lands.
  useEffect(() => {
    if (selectedId || !allFloors.length) return;
    const count = (fid: string) => allRooms.filter((r) => r.floorId === fid).length;
    setSelectedId([...allFloors].sort((a, b) => count(b.id) - count(a.id))[0].id);
  }, [allFloors, allRooms, selectedId]);

  const floorRooms = allRooms.filter((r) => r.floorId === selectedId);
  const selectedRoom = allRooms.find((r) => r.id === selectedRoomId) ?? null;
  const fmtDate = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');

  // Persist a single room move (optimistic — no reload, keeps the drag smooth).
  const onMove = (id: string, posX: number, posZ: number) => {
    spaces.setData(allRooms.map((r) => (r.id === id ? { ...r, posX, posZ } : r)));
    api(`/spaces/${id}`, { method: 'PATCH', body: JSON.stringify({ posX, posZ }) }).catch(() => { flash('Could not save position'); spaces.reload(); });
  };

  const loadDemo = async (reset = false) => {
    setBusy(true);
    try {
      const r = await api<{ skipped?: boolean }>('/onboarding/pyramid-demo', { method: 'POST', body: JSON.stringify({ reset }) });
      if (r.skipped) { setConfirmReset(true); return; }
      flash('Pyramid demo loaded'); setSelectedId(null); setSelectedRoomId(null); floors.reload(); spaces.reload(); building.reload();
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); }
    finally { setBusy(false); }
  };

  // "Generate layout": snap the current floor's rooms to a fresh ring and persist (bulk).
  const generateLayout = async () => {
    if (!floorRooms.length) return;
    setBusy(true);
    const ring = ringPositions(floorRooms);
    const rooms = floorRooms.map((r) => ({ id: r.id, posX: ring.get(r.id)!.posX, posZ: ring.get(r.id)!.posZ }));
    try {
      await api('/spaces/layout', { method: 'PATCH', body: JSON.stringify({ rooms }) });
      spaces.setData(allRooms.map((r) => { const p = ring.get(r.id); return p ? { ...r, posX: p.posX, posZ: p.posZ } : r; }));
      flash('Layout generated');
    } catch (e) { flash(e instanceof ApiError ? e.message : 'Failed'); }
    finally { setBusy(false); }
  };

  const totals = { floors: allFloors.length, rooms: allRooms.length, occupied: allRooms.filter((r) => r.tenantName).length };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 1280 }}>
      {msg && <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--status-available)', background: 'var(--status-available-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{msg}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <StatCard label="Floors" value={totals.floors} />
        <StatCard label="Rooms & units" value={totals.rooms} />
        <StatCard label="Occupied (leased)" value={totals.occupied} accent="var(--status-reserved)" />
      </div>

      {canEdit && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <Button onClick={() => loadDemo(false)} disabled={busy}>Load Pyramid demo</Button>
          {floorRooms.length > 0 && <MiniButton onClick={generateLayout} disabled={busy}>Generate layout</MiniButton>}
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Tap a room to inspect · hold a room briefly, then drag to move it.</span>
        </div>
      )}

      {(floors.loading || spaces.loading) && <div style={{ color: 'var(--text-muted)' }}>Loading building…</div>}

      {!floors.loading && allFloors.length === 0 ? (
        <Card style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
          No floors yet.{canEdit ? ' Add them in Floors & Rooms, or click "Load Pyramid demo" above.' : ''}
        </Card>
      ) : (
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <Card style={{ overflow: 'hidden', padding: 0, flex: 1, minWidth: 0 }}>
            <div data-testid="building-canvas" style={{ height: '60vh', minHeight: 400, touchAction: 'none' }}>
              <Suspense fallback={<div style={{ display: 'grid', placeItems: 'center', height: '100%', color: 'var(--text-muted)' }}>Loading 3D view…</div>}>
                {selectedId && <Scene3D rooms={floorRooms} canEdit={canEdit} accent={accent} selectedRoomId={selectedRoomId} onSelect={setSelectedRoomId} onMove={onMove} />}
              </Suspense>
            </div>

            {/* Room chips — DOM handles for selection (touch + screen readers + tests) */}
            {floorRooms.length > 0 && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', padding: '10px 14px', borderTop: '1px solid var(--border-subtle)' }}>
                {floorRooms.map((r) => (
                  <button key={r.id} data-testid="room-chip" data-room-id={r.id} onClick={() => setSelectedRoomId(r.id)} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 7, padding: '5px 10px', borderRadius: 'var(--radius-pill)', cursor: 'pointer',
                    fontSize: 'var(--text-sm)', fontWeight: 600,
                    border: `1px solid ${selectedRoomId === r.id ? 'var(--tenant-accent)' : 'var(--border-default)'}`,
                    background: selectedRoomId === r.id ? 'var(--tenant-accent-soft)' : 'var(--surface-card)',
                    color: selectedRoomId === r.id ? 'var(--tenant-accent-ink)' : 'var(--text-body)',
                  }}>
                    <span style={{ width: 10, height: 10, borderRadius: 999, background: r.color ?? GREY, flex: 'none' }} />
                    {r.name}{r.tenantName ? ' 🔒' : ''}
                  </button>
                ))}
              </div>
            )}

            <div style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-sunken)' }}>
              <FloorSelector floors={allFloors} selectedId={selectedId} onSelect={(id) => { setSelectedId(id); setSelectedRoomId(null); }} accent={accent} />
            </div>
          </Card>

          {/* Room detail sidebar */}
          {selectedRoom && (
            <aside style={{ width: 300, flex: 'none', position: 'sticky', top: 0 }}>
              <Card style={{ overflow: 'hidden' }}>
                <div style={{ height: 6, background: selectedRoom.color ?? GREY }} />
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-strong)' }}>{selectedRoom.name}</div>
                    {selectedRoom.unitCode && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)' }}>{selectedRoom.unitCode}</div>}
                  </div>
                  <button onClick={() => setSelectedRoomId(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
                </div>
                <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 'var(--text-sm)' }}>
                  {selectedRoom.tenantName && <Row label="Company" value={selectedRoom.tenantName} />}
                  <Row label="Type" value={selectedRoom.kind} mono cap />
                  <Row label="Capacity" value={`${selectedRoom.capacity} pax`} mono />
                  <Row label="Floor" value={allFloors.find((f) => f.id === selectedRoom.floorId)?.name ?? '—'} />
                  <div data-testid="room-booking-status" style={{ marginTop: 4, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                    {selectedRoom.tenantName ? (
                      <span style={{ display: 'inline-block', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--status-conflict)', background: 'var(--status-conflict-soft)', padding: '4px 10px', borderRadius: 'var(--radius-pill)' }}>Leased — not bookable for events</span>
                    ) : nextEventBySpace.get(selectedRoom.id) ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <StatusPill status={eventStatusToOperational(nextEventBySpace.get(selectedRoom.id)!.status)} />
                        <div style={{ color: 'var(--text-body)' }}>{nextEventBySpace.get(selectedRoom.id)!.name} <span style={{ color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>{fmtDate(nextEventBySpace.get(selectedRoom.id)!.startsAt)}</span></div>
                      </div>
                    ) : (
                      <span style={{ display: 'inline-block', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--status-available)', background: 'var(--status-available-soft)', padding: '4px 10px', borderRadius: 'var(--radius-pill)' }}>Available for events</span>
                    )}
                  </div>
                </div>
              </Card>
            </aside>
          )}
        </div>
      )}

      {/* Reset confirmation when the demo already exists */}
      {confirmReset && (
        <div onClick={() => setConfirmReset(false)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 420, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Replace existing floors?</div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5, margin: '8px 0 18px' }}>
              This workspace already has floors. Loading the Pyramid demo will <strong>delete all current floors and rooms</strong> and recreate the Pyramid layout. This can’t be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <MiniButton onClick={() => setConfirmReset(false)}>Cancel</MiniButton>
              <MiniButton tone="danger" disabled={busy} onClick={() => { setConfirmReset(false); loadDemo(true); }}>Replace with demo</MiniButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, mono, cap }: { label: string; value: string; mono?: boolean; cap?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
      <span style={{ color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ color: 'var(--text-strong)', fontWeight: 600, fontFamily: mono ? 'var(--font-mono)' : 'inherit', textTransform: cap ? 'capitalize' : 'none' }}>{value}</span>
    </div>
  );
}
