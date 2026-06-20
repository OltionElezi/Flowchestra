/**
 * Operations — pick an event from the dropdown, see its auto-generated task plan grouped
 * by phase (T-7, T-2, event day, post). Each task carries the shift-handover fields that
 * used to live in Task Tracking: status, assignee and a handover note (PATCH /tasks/:id).
 */
import { useEffect, useMemo, useState } from 'react';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Select, StatusPill, Badge, eventStatusToOperational } from '../components/ui';
import { TASK_STATUSES } from '@flowchestra/shared';
import type { EventStatus } from '@flowchestra/shared';

interface Ev { id: string; name: string; status: EventStatus; attendees: number; spaceName: string | null; spaceColor: string | null }
interface Task { id: string; title: string; phase: string; team: string | null; done: boolean; status: string; note: string | null; assigneeMembershipId: string | null }
interface Member { id: string; name: string; status: string }

const PHASES: [string, string][] = [['t7', 'T–7 days'], ['t2', 'T–2 days'], ['event_day', 'Event day'], ['post', 'Post-event']];
const STATUS_TONE: Record<string, string> = {
  todo: 'var(--text-muted)', in_progress: 'var(--status-setup)', blocked: 'var(--status-conflict)', done: 'var(--status-available)',
};

export function Planner() {
  const { role } = useAuth();
  const canWrite = role === 'owner' || role === 'admin' || role === 'ops';
  const events = useApi<Ev[]>('/events');
  const members = useApi<Member[]>('/members');
  const [eventId, setEventId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!eventId && events.data?.length) setEventId(events.data[0].id);
  }, [events.data, eventId]);

  const reloadTasks = () => { if (eventId) api<Task[]>(`/events/${eventId}/tasks`).then(setTasks).catch(() => setTasks([])); };
  useEffect(reloadTasks, [eventId]);

  const patch = async (t: Task, body: Record<string, unknown>) => {
    if (!canWrite) return;
    try { await api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify(body) }); reloadTasks(); }
    catch { /* ignore — reload keeps UI truthful */ }
  };

  const memberOpts: [string, string][] = useMemo(
    () => [['', 'Unassigned'], ...(members.data ?? []).filter((m) => m.status === 'active').map((m) => [m.id, m.name] as [string, string])],
    [members.data],
  );
  const eventOpts: [string, string][] = (events.data ?? []).map((e) => [e.id, e.name] as [string, string]);

  const current = events.data?.find((e) => e.id === eventId);
  const done = tasks.filter((t) => t.status === 'done').length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const cols = '1.7fr 130px 150px 1.6fr';

  return (
    <div style={{ maxWidth: 1080, display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Event selector — every event in the workspace */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ minWidth: 320 }}>
          <Select label={`Event (${(events.data ?? []).length})`} value={eventId ?? ''} onChange={(v) => setEventId(v || null)} options={eventOpts.length ? eventOpts : [['', 'No events yet']]} />
        </div>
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
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{items.filter((i) => i.status === 'done').length}/{items.length}</span>
              </div>
              <Card style={{ overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 12, padding: '9px 16px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>
                  <span>Task</span><span>Status</span><span>Assignee</span><span>Handover note</span>
                </div>
                {items.map((t, i) => (
                  <div key={t.id} style={{ display: 'grid', gridTemplateColumns: cols, gap: 12, alignItems: 'center', padding: '10px 16px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                      <span style={{ fontSize: 'var(--text-sm)', color: t.status === 'done' ? 'var(--text-muted)' : 'var(--text-strong)', textDecoration: t.status === 'done' ? 'line-through' : 'none' }}>{t.title}</span>
                      {t.team && <Badge tone="neutral">{t.team}</Badge>}
                    </span>
                    {canWrite
                      ? <Select value={t.status} onChange={(v) => patch(t, { status: v })} options={TASK_STATUSES.map((s) => [s, s.replace('_', ' ')])} compact />
                      : <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: STATUS_TONE[t.status] }}>{t.status.replace('_', ' ')}</span>}
                    {canWrite
                      ? <Select value={t.assigneeMembershipId ?? ''} onChange={(v) => patch(t, { assigneeMembershipId: v || null })} options={memberOpts} compact />
                      : <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{(members.data ?? []).find((m) => m.id === t.assigneeMembershipId)?.name ?? '—'}</span>}
                    {canWrite
                      ? <input defaultValue={t.note ?? ''} placeholder="e.g. TV still missing" onBlur={(e) => { if (e.target.value !== (t.note ?? '')) patch(t, { note: e.target.value }); }}
                          style={{ width: '100%', padding: '5px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontSize: 'var(--text-sm)', outline: 'none', boxSizing: 'border-box' }} />
                      : <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{t.note ?? '—'}</span>}
                  </div>
                ))}
              </Card>
            </div>
          );
        })}
        {eventId && tasks.length === 0 && <div style={{ color: 'var(--text-muted)' }}>No tasks for this event yet.</div>}
        {!events.loading && (events.data ?? []).length === 0 && <div style={{ color: 'var(--text-muted)' }}>No events yet — create one from New Request.</div>}
      </div>
    </div>
  );
}
