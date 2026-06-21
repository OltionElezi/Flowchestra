/**
 * My Tasks — the crew floor board. Shows every task for the workspace, grouped by event,
 * pushed live: when an admin creates an event its tasks appear here (event.changed →
 * reload), and quantitative tasks (e.g. "Relocate 200 chairs") carry a shared counter
 * that any crew member drives with +/-. Each tap PATCHes /tasks/:id/progress; the server
 * broadcasts task.changed to the tenant room, so all crew screens update in real time —
 * if one delivers 4 chairs, everyone sees the remaining count drop at once.
 */
import { useEffect, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Badge, StatusPill, eventStatusToOperational } from '../components/ui';
import { REALTIME_EVENTS, type EventStatus } from '@flowchestra/shared';

interface Task {
  id: string; title: string; phase: string; team: string | null;
  done: boolean; targetQty: number | null; doneQty: number;
  eventId: string; eventName: string; eventStatus: EventStatus;
  startsAt: string | null; spaceName: string | null; spaceColor: string | null;
}

const PHASE_LABEL: Record<string, string> = { t7: 'T–7 days', t2: 'T–2 days', event_day: 'Event day', post: 'Post-event' };
const TEAM_TONE: Record<string, 'blue' | 'green' | 'orange' | 'neutral'> = {
  floor: 'blue', av: 'orange', cleaning: 'green', foh: 'neutral', coordination: 'neutral',
};
const TEAM_LABEL: Record<string, string> = {
  floor: 'Floor', av: 'AV', cleaning: 'Cleaning', foh: 'Front of house', coordination: 'Coordination',
};
const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Date TBC';

export function MyTasks({ socket }: { socket: Socket | null }) {
  const { role } = useAuth();
  const canAct = role !== 'viewer';
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => api<Task[]>('/tasks').then(setTasks).catch(() => setTasks([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  // Live: a counter changed anywhere → merge it; an event was created/changed → reload.
  useEffect(() => {
    if (!socket) return;
    const onTask = (t: { id: string; doneQty: number; done: boolean }) =>
      setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, doneQty: t.doneQty, done: t.done } : x)));
    const onEvent = () => load();
    socket.on(REALTIME_EVENTS.taskChanged, onTask);
    socket.on(REALTIME_EVENTS.eventChanged, onEvent);
    return () => { socket.off(REALTIME_EVENTS.taskChanged, onTask); socket.off(REALTIME_EVENTS.eventChanged, onEvent); };
  }, [socket]);

  // Optimistic ±delta on doneQty; the server broadcast confirms the absolute value.
  const nudge = async (t: Task, delta: number) => {
    if (!canAct || t.targetQty == null) return;
    const next = Math.max(0, Math.min(t.targetQty, t.doneQty + delta));
    if (next === t.doneQty) return;
    setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, doneQty: next, done: next >= (x.targetQty ?? 0) } : x)));
    try { await api(`/tasks/${t.id}/progress`, { method: 'PATCH', body: JSON.stringify({ delta }) }); }
    catch { load(); }
  };

  const toggleDone = async (t: Task) => {
    if (!canAct || t.targetQty != null) return;
    setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
    try { await api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ done: !t.done }) }); }
    catch { load(); }
  };

  if (loading) return <div style={{ color: 'var(--text-muted)' }}>Loading tasks…</div>;
  if (tasks.length === 0) return <div style={{ color: 'var(--text-muted)' }}>No tasks yet. They appear here the moment an event is created, filtered to your team.</div>;

  // Group by event, preserving the server order (by event start, then task order).
  const byEvent: { eventId: string; eventName: string; eventStatus: EventStatus; startsAt: string | null; spaceName: string | null; spaceColor: string | null; items: Task[] }[] = [];
  for (const t of tasks) {
    let g = byEvent.find((x) => x.eventId === t.eventId);
    if (!g) { g = { eventId: t.eventId, eventName: t.eventName, eventStatus: t.eventStatus, startsAt: t.startsAt, spaceName: t.spaceName, spaceColor: t.spaceColor, items: [] }; byEvent.push(g); }
    g.items.push(t);
  }

  return (
    <div style={{ maxWidth: 920, display: 'flex', flexDirection: 'column', gap: 26 }}>
      {byEvent.map((g) => (
        <div key={g.eventId}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ width: 10, height: 26, borderRadius: 'var(--radius-xs)', background: g.spaceColor ?? 'var(--tenant-accent)' }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--text-strong)' }}>{g.eventName}</h2>
                <StatusPill status={eventStatusToOperational(g.eventStatus)} />
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 4 }}>
                {g.spaceName ?? 'Unassigned'} · {fmtDate(g.startsAt)}
              </div>
            </div>
          </div>

          <Card style={{ overflow: 'hidden' }}>
            {g.items.map((t, i) => {
              const quant = t.targetQty != null;
              const remaining = quant ? (t.targetQty as number) - t.doneQty : 0;
              const pct = quant && t.targetQty ? Math.round((t.doneQty / t.targetQty) * 100) : 0;
              return (
                <div key={t.id} style={{ padding: '14px 16px', borderTop: i ? '1px solid var(--border-subtle)' : 'none', display: 'flex', alignItems: 'center', gap: 14 }}>
                  {/* Non-quantitative: a done checkbox */}
                  {!quant && (
                    <span onClick={() => toggleDone(t)} style={{
                      width: 22, height: 22, flex: 'none', borderRadius: 'var(--radius-xs)', display: 'grid', placeItems: 'center', cursor: canAct ? 'pointer' : 'default',
                      border: `1.5px solid ${t.done ? 'var(--status-available)' : 'var(--border-strong)'}`,
                      background: t.done ? 'var(--status-available)' : 'transparent', color: '#fff', fontSize: 13, fontWeight: 700,
                    }}>{t.done ? '✓' : ''}</span>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: t.done ? 'var(--text-muted)' : 'var(--text-strong)', textDecoration: t.done && !quant ? 'line-through' : 'none' }}>{t.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 5 }}>
                      {t.team && <Badge tone={TEAM_TONE[t.team] ?? 'neutral'}>{TEAM_LABEL[t.team] ?? t.team}</Badge>}
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-faint)' }}>{PHASE_LABEL[t.phase] ?? t.phase}</span>
                    </div>
                    {quant && (
                      <div style={{ marginTop: 8, height: 5, borderRadius: 999, background: 'var(--concrete-200)', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: t.done ? 'var(--status-available)' : 'var(--tenant-accent)', transition: 'width .2s' }} />
                      </div>
                    )}
                  </div>

                  {/* Quantitative: the shared live counter with +/- */}
                  {quant && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 'none' }}>
                      <CounterButton label="−" onClick={() => nudge(t, +1)} disabled={!canAct || remaining <= 0} />
                      <div style={{ textAlign: 'center', minWidth: 70 }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 700, lineHeight: 1, color: t.done ? 'var(--status-available)' : 'var(--text-strong)' }}>
                          {t.done ? 'Done' : remaining}
                        </div>
                        <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-faint)', marginTop: 3 }}>
                          {t.done ? `${t.targetQty} placed` : `left · ${t.doneQty}/${t.targetQty}`}
                        </div>
                      </div>
                      <CounterButton label="+" onClick={() => nudge(t, -1)} disabled={!canAct || t.doneQty <= 0} />
                    </div>
                  )}
                </div>
              );
            })}
          </Card>
        </div>
      ))}
    </div>
  );
}

function CounterButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width: 40, height: 40, flex: 'none', borderRadius: 'var(--radius-sm)', cursor: disabled ? 'not-allowed' : 'pointer',
      border: '1px solid var(--border-default)', background: disabled ? 'var(--surface-canvas)' : 'var(--surface-card)',
      color: disabled ? 'var(--text-faint)' : 'var(--text-strong)', fontSize: 22, fontWeight: 600, lineHeight: 1,
      display: 'grid', placeItems: 'center',
    }}>{label}</button>
  );
}
