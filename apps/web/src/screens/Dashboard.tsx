/**
 * Mission Control — live tenant data from /dashboard, kept fresh by realtime
 * event.changed broadcasts over the tenant's socket room.
 */
import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { REALTIME_EVENTS, type EventStatus } from '@flowchestra/shared';
import { api } from '../lib/api';
import { StatCard, Card, StatusPill, eventStatusToOperational } from '../components/ui';
import { EventDetail } from './EventDetail';

interface DashEvent {
  id: string; name: string; status: EventStatus; attendees: number;
  readiness: string; startsAt: string | null; spaceName: string | null; spaceColor: string | null;
}
interface InventoryRow { assetTypeId: string; name: string; total: number; reserved: number; available: number }
interface DetectedConflict { kind: 'venue' | 'resource'; severity: string; detail: string; suggestion: string }
interface Dash {
  events: DashEvent[];
  inventory: InventoryRow[];
  detectedConflicts: DetectedConflict[];
  kpis: { upcomingEvents: number; openConflicts: number; spaces: number };
}

export function Dashboard({ socket }: { socket: Socket | null }) {
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const load = () => api<Dash>('/dashboard').then(setData).catch((e) => setError(e.message));

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!socket) return;
    const onChange = () => load();
    socket.on(REALTIME_EVENTS.eventChanged, onChange);
    socket.on(REALTIME_EVENTS.reservationChanged, onChange);
    return () => { socket.off(REALTIME_EVENTS.eventChanged, onChange); socket.off(REALTIME_EVENTS.reservationChanged, onChange); };
  }, [socket]);

  if (selected) return <EventDetail id={selected} onBack={() => { setSelected(null); load(); }} />;
  if (error) return <div style={{ color: 'var(--status-conflict)' }}>{error}</div>;
  if (!data) return <div style={{ color: 'var(--text-muted)' }}>Loading mission control…</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 'var(--content-max)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        <StatCard label="Upcoming events" value={data.kpis.upcomingEvents} />
        <StatCard label="Open conflicts" value={data.kpis.openConflicts}
          accent={data.kpis.openConflicts ? 'var(--status-conflict)' : 'var(--status-available)'} />
        <StatCard label="Spaces" value={data.kpis.spaces} />
        <StatCard label="Asset types" value={data.inventory.length} />
      </div>

      {data.detectedConflicts.length > 0 && (
        <Card style={{ padding: 0, overflow: 'hidden', borderColor: 'var(--status-conflict)' }}>
          <div style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: 'var(--status-conflict)' }} />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-strong)' }}>Conflicts detected</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{data.detectedConflicts.length} live</span>
          </div>
          {data.detectedConflicts.map((c, i) => (
            <div key={i} style={{ padding: '12px 18px', borderTop: i ? '1px solid var(--border-subtle)' : 'none', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{
                fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', fontWeight: 700,
                color: 'var(--status-conflict)', background: 'var(--status-conflict-soft)', padding: '2px 8px', borderRadius: 'var(--radius-pill)', flex: 'none', marginTop: 2,
              }}>{c.kind}</span>
              <div>
                <div style={{ color: 'var(--text-strong)', fontSize: 'var(--text-sm)', fontWeight: 500 }}>{c.detail}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: 2 }}>Fix · {c.suggestion}</div>
              </div>
            </div>
          ))}
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24, alignItems: 'start' }}>
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-strong)' }}>
            Live events
          </div>
          {data.events.length === 0 && (
            <div style={{ padding: 18, color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No active events.</div>
          )}
          {data.events.map((e) => (
            <div key={e.id} onClick={() => setSelected(e.id)} style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '13px 18px',
              borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer',
            }}>
              <span style={{ width: 8, height: 36, borderRadius: 2, background: e.spaceColor ?? 'var(--concrete-300)', flex: 'none' }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{e.name}</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  {e.spaceName ?? 'Unassigned'} · {e.attendees} pax · readiness {Math.round(Number(e.readiness))}%
                </div>
              </div>
              <StatusPill status={eventStatusToOperational(e.status)} />
            </div>
          ))}
        </Card>

        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--text-strong)' }}>Inventory</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })}
            </span>
          </div>
          {data.inventory.map((i) => (
            <div key={i.assetTypeId} style={{ padding: '12px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--text-body)', fontSize: 'var(--text-sm)', fontWeight: 500 }}>{i.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>
                  {i.available}/{i.total}
                </span>
              </div>
              <div style={{ height: 6, borderRadius: 999, background: 'var(--surface-sunken)', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${i.total ? (i.available / i.total) * 100 : 0}%`,
                  background: 'var(--status-available)',
                }} />
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
