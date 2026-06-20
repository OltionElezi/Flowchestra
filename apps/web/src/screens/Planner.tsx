/**
 * Operations planner — pick an event, see its auto-generated task plan grouped by
 * phase (T-7, T-2, event day, post), and tick tasks done (PATCH /tasks/:id).
 * Mirrors ui_kits/backstage/PlannerScreen.jsx.
 */
import { useEffect, useState } from 'react';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, StatusPill, Badge, eventStatusToOperational } from '../components/ui';
import type { EventStatus } from '@flowchestra/shared';

interface Ev { id: string; name: string; status: EventStatus; attendees: number; spaceName: string | null; spaceColor: string | null }
interface Task { id: string; title: string; phase: string; team: string | null; done: boolean }

const PHASES: [string, string][] = [['t7', 'T–7 days'], ['t2', 'T–2 days'], ['event_day', 'Event day'], ['post', 'Post-event']];
const TEAM_LABEL: Record<string, string> = {
  av: 'AV', floor: 'Floor', foh: 'Front of house', coordination: 'Coordination', cleaning: 'Cleaning',
};

export function Planner() {
  const { role } = useAuth();
  const canWrite = role === 'owner' || role === 'admin' || role === 'ops';
  const events = useApi<Ev[]>('/events');
  const [eventId, setEventId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!eventId && events.data?.length) setEventId(events.data[0].id);
  }, [events.data, eventId]);

  useEffect(() => {
    if (!eventId) return;
    api<Task[]>(`/events/${eventId}/tasks`).then(setTasks).catch(() => setTasks([]));
  }, [eventId]);

  const toggle = async (t: Task) => {
    if (!canWrite) return; // crew/viewer are read-only here (server enforces the same)
    setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
    try { await api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ done: !t.done }) }); }
    catch { setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: t.done } : x))); }
  };

  const current = events.data?.find((e) => e.id === eventId);
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <div style={{ maxWidth: 980, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Event selector */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(events.data ?? []).map((e) => {
          const active = e.id === eventId;
          return (
            <button key={e.id} onClick={() => setEventId(e.id)} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              border: `1px solid ${active ? 'var(--tenant-accent)' : 'var(--border-default)'}`,
              background: active ? 'var(--tenant-accent-soft)' : 'var(--surface-card)', fontSize: 'var(--text-sm)', fontWeight: 600,
              color: active ? 'var(--tenant-accent-ink)' : 'var(--text-body)',
            }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: e.spaceColor ?? 'var(--concrete-400)' }} />
              {e.name}
            </button>
          );
        })}
      </div>

      {current && (
        <Card style={{ padding: 22, display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ width: 8, alignSelf: 'stretch', borderRadius: 999, background: current.spaceColor ?? 'var(--tenant-accent)' }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>{current.name}</h2>
              <StatusPill status={eventStatusToOperational(current.status)} />
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 6 }}>
              {current.spaceName ?? 'Unassigned'} · {current.attendees} pax
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)' }}>{pct}%</div>
            <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)' }}>Plan complete</div>
          </div>
        </Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {PHASES.map(([key, label]) => {
          const items = tasks.filter((t) => t.phase === key);
          if (!items.length) return null;
          return (
            <div key={key}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{label}</span>
                <span style={{ flex: 1, height: 1, background: 'var(--border-subtle)' }} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{items.filter((i) => i.done).length}/{items.length}</span>
              </div>
              <Card style={{ overflow: 'hidden' }}>
                {items.map((t, i) => (
                  <div key={t.id} onClick={() => toggle(t)} style={{ display: 'flex', alignItems: 'center', gap: 13, padding: '12px 16px', borderTop: i ? '1px solid var(--border-subtle)' : 'none', cursor: canWrite ? 'pointer' : 'default' }}>
                    <span style={{
                      width: 20, height: 20, borderRadius: 'var(--radius-xs)', flex: 'none', display: 'grid', placeItems: 'center',
                      border: `1.5px solid ${t.done ? 'var(--status-available)' : 'var(--border-strong)'}`,
                      background: t.done ? 'var(--status-available)' : 'transparent', color: '#fff', fontSize: 12, fontWeight: 700,
                    }}>{t.done ? '✓' : ''}</span>
                    <span style={{ flex: 1, fontSize: 'var(--text-md)', color: t.done ? 'var(--text-muted)' : 'var(--text-strong)', textDecoration: t.done ? 'line-through' : 'none' }}>{t.title}</span>
                    {t.team && <Badge tone="neutral">{TEAM_LABEL[t.team] ?? t.team}</Badge>}
                  </div>
                ))}
              </Card>
            </div>
          );
        })}
        {eventId && tasks.length === 0 && <div style={{ color: 'var(--text-muted)' }}>No tasks for this event yet.</div>}
      </div>
    </div>
  );
}
