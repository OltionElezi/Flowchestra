/**
 * Calendar — a month grid of the tenant's events, coloured by their space.
 * Mirrors ui_kits/backstage/CalendarScreen.jsx but driven by live /events.
 */
import { useMemo, useState } from 'react';
import { useApi } from '../lib/useApi';
import { Card, Select } from '../components/ui';
import { EventDetail } from './EventDetail';
import type { EventStatus } from '@flowchestra/shared';

interface Ev {
  id: string; name: string; status: EventStatus; startsAt: string | null;
  spaceId: string | null; spaceName: string | null; spaceColor: string | null; attendees: number;
}
interface Floor { id: string; name: string; level: number }
interface Space { id: string; name: string; floorId: string | null }
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function Calendar() {
  const { data, loading, reload } = useApi<Ev[]>('/events');
  const floors = useApi<Floor[]>('/floors');
  const spaces = useApi<Space[]>('/spaces');
  const allEvents = data ?? [];
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null); // day cell → right sidebar

  // Calendar scope: whole building, a single floor, or a single room.
  const [scope, setScope] = useState('all'); // 'all' | `floor:<id>` | `space:<id>`
  const spaceFloor = useMemo(() => new Map((spaces.data ?? []).map((s) => [s.id, s.floorId])), [spaces.data]);
  const scopeOptions: [string, string][] = [
    ['all', 'Whole building'],
    ...(floors.data ?? []).slice().sort((a, b) => a.level - b.level).map((f) => [`floor:${f.id}`, `Floor · ${f.name}`] as [string, string]),
    ...(spaces.data ?? []).map((s) => [`space:${s.id}`, `Room · ${s.name}`] as [string, string]),
  ];
  const events = allEvents.filter((e) => {
    if (scope === 'all') return true;
    if (scope.startsWith('space:')) return e.spaceId === scope.slice(6);
    if (scope.startsWith('floor:')) return e.spaceId ? spaceFloor.get(e.spaceId) === scope.slice(6) : false;
    return true;
  });

  // Always open on the current month; the user can navigate freely from there.
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });

  const { year, month } = cursor;
  const firstDay = new Date(year, month, 1);
  const startWeekday = (firstDay.getDay() + 6) % 7; // Mon-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const byDay = new Map<number, Ev[]>();
  for (const e of events) {
    if (!e.startsAt) continue;
    const d = new Date(e.startsAt);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const arr = byDay.get(d.getDate()) ?? [];
      arr.push(e);
      byDay.set(d.getDate(), arr);
    }
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const shift = (delta: number) => setCursor((c) => {
    const m = c.month + delta;
    return { year: c.year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
  });

  // Reload on return so a deleted/edited event doesn't linger with stale data.
  if (selected) return <EventDetail id={selected} onBack={() => { setSelected(null); reload(); }} />;

  return (
    <div style={{ maxWidth: 'var(--content-max)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>
          {MONTHS[month]} {year}
        </h2>
        <button onClick={() => shift(-1)} style={navBtn}>‹</button>
        <button onClick={() => shift(1)} style={navBtn}>›</button>
        {loading && <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>Loading…</span>}
        <div style={{ marginLeft: 'auto', minWidth: 220 }}>
          <Select value={scope} onChange={setScope} options={scopeOptions} compact />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8 }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <div key={d} style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, padding: '0 4px 4px' }}>{d}</div>
            ))}
            {cells.map((d, i) => (
              <div key={i} onClick={d ? () => setSelectedDay(d) : undefined} style={{
                minHeight: 104, padding: 8, cursor: d ? 'pointer' : 'default', borderRadius: 'var(--radius-md)',
                background: d ? 'var(--surface-card)' : 'transparent',
                border: d ? `1px solid ${selectedDay === d ? 'var(--tenant-accent)' : 'var(--border-subtle)'}` : 'none',
                boxShadow: selectedDay === d ? 'var(--shadow-sm)' : 'none',
              }}>
                {d && (
                  <>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: selectedDay === d ? 'var(--tenant-accent-ink)' : 'var(--text-muted)', marginBottom: 6, fontWeight: selectedDay === d ? 700 : 400 }}>{d}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {(byDay.get(d) ?? []).map((e) => {
                        const declined = e.status === 'declined' || e.status === 'cancelled';
                        return (
                          <div key={e.id} onClick={(ev) => { ev.stopPropagation(); setSelected(e.id); }} title={`${e.name} · ${e.attendees} pax${declined ? ` · ${e.status}` : ''}`} style={{
                            borderLeft: `3px solid ${declined ? 'var(--status-conflict)' : e.spaceColor ?? 'var(--concrete-400)'}`,
                            background: declined ? 'var(--status-conflict-soft)' : 'var(--surface-sunken)', borderRadius: 'var(--radius-xs)', padding: '5px 7px', cursor: 'pointer',
                          }}>
                            <div style={{ fontSize: 'var(--text-2xs)', fontWeight: 600, color: declined ? 'var(--status-conflict)' : 'var(--text-strong)', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: declined ? 'line-through' : 'none' }}>{e.name}</div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: declined ? 'var(--status-conflict)' : 'var(--text-muted)' }}>{declined ? e.status : e.spaceName ?? '—'}</div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right sidebar — full list of the selected day's events */}
        {selectedDay != null && (
          <aside style={{ width: 300, flex: 'none', position: 'sticky', top: 0 }}>
            <Card style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-strong)' }}>{MONTHS[month]} {selectedDay}, {year}</span>
                <button onClick={() => setSelectedDay(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 18, lineHeight: 1, padding: 0 }}>×</button>
              </div>
              <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {(byDay.get(selectedDay) ?? []).length === 0 && (
                  <div style={{ padding: 16, textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No events this day.</div>
                )}
                {(byDay.get(selectedDay) ?? []).map((e) => {
                  const declined = e.status === 'declined' || e.status === 'cancelled';
                  const time = e.startsAt ? new Date(e.startsAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—';
                  return (
                    <div key={e.id} onClick={() => setSelected(e.id)} style={{
                      borderLeft: `4px solid ${declined ? 'var(--status-conflict)' : e.spaceColor ?? 'var(--concrete-400)'}`,
                      background: declined ? 'var(--status-conflict-soft)' : 'var(--surface-sunken)', borderRadius: 'var(--radius-sm)', padding: '10px 12px', cursor: 'pointer',
                    }}>
                      <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: declined ? 'var(--status-conflict)' : 'var(--text-strong)', textDecoration: declined ? 'line-through' : 'none' }}>{e.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', marginTop: 3 }}>
                        {time} · {e.spaceName ?? 'Unassigned'} · {e.attendees} pax
                      </div>
                      {declined && <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--status-conflict)', fontWeight: 600, marginTop: 2, textTransform: 'capitalize' }}>{e.status}</div>}
                    </div>
                  );
                })}
              </div>
            </Card>
          </aside>
        )}
      </div>
    </div>
  );
}

const navBtn: React.CSSProperties = {
  width: 32, height: 32, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)',
  background: 'var(--surface-card)', cursor: 'pointer', color: 'var(--text-body)', fontSize: 16,
};
