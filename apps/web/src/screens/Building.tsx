/**
 * Building view — the venue as a real multi-floor structure. For the Pyramid of Tirana
 * that's Kati -1/0/1/3, each a ring of numbered radial units (the colored boxes with
 * brand pins on the 3D model). Spaces are grouped by floor (ordered by floor_level),
 * each tile showing its unit code, occupant brand, capacity and next scheduled event.
 */
import { useApi } from '../lib/useApi';
import { Card, StatCard, StatusPill, eventStatusToOperational } from '../components/ui';
import type { EventStatus } from '@flowchestra/shared';

interface NextEvent { id: string; name: string; status: EventStatus; startsAt: string | null }
interface Unit {
  id: string; name: string; kind: string; capacity: number; color: string | null;
  unitCode: string | null; tenantName: string | null; features: string[] | null; nextEvent: NextEvent | null;
}
interface Floor { floor: string; floorLevel: number | null; spaces: Unit[] }
interface BuildingData { floors: Floor[]; totals: { floors: number; spaces: number; occupied: number } }

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';

export function Building() {
  const { data, loading } = useApi<BuildingData>('/building');

  if (loading) return <div style={{ color: 'var(--text-muted)' }}>Loading building…</div>;
  if (!data) return <div style={{ color: 'var(--text-muted)' }}>No building data.</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1200 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <StatCard label="Floors" value={data.totals.floors} />
        <StatCard label="Spaces & units" value={data.totals.spaces} />
        <StatCard label="Occupied (upcoming)" value={data.totals.occupied} accent="var(--status-reserved)" />
      </div>

      {data.floors.map((f) => (
        <div key={f.floor}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>{f.floor}</h2>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              {f.floorLevel !== null ? `level ${f.floorLevel} · ` : ''}{f.spaces.length} units
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {f.spaces.map((u) => (
              <Card key={u.id} style={{ overflow: 'hidden' }}>
                <div style={{ height: 6, background: u.color ?? 'var(--concrete-300)' }} />
                <div style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)', lineHeight: 1.3 }}>{u.name}</div>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', whiteSpace: 'nowrap' }}>{u.unitCode ?? ''}</span>
                  </div>
                  {u.tenantName && (
                    <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginTop: 4 }}>{u.tenantName}</div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{u.kind}</span>
                    {u.capacity > 0 && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-body)' }}>cap. {u.capacity}</span>}
                  </div>
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                    {u.nextEvent ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <StatusPill status={eventStatusToOperational(u.nextEvent.status)} />
                        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>
                          {u.nextEvent.name} <span style={{ color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>{fmtDate(u.nextEvent.startsAt)}</span>
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-faint)' }}>No upcoming event</span>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
