/**
 * Task tracking — every setup/teardown task across events, with status, assignee and a
 * handover note. This is how a new shift sees exactly where the last shift left off
 * (e.g. "Room 1 — TV still missing"). Write roles can update; others read.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Select, MiniButton, FilterPills } from '../components/ui';
import { TASK_STATUSES } from '@flowchestra/shared';

interface Task {
  id: string; title: string; phase: string; done: boolean; status: string; note: string | null;
  eventName: string | null; assigneeMembershipId: string | null; assigneeName: string | null; updatedAt: string;
}
interface Member { id: string; name: string; status: string }

const STATUS_TONE: Record<string, string> = {
  todo: 'var(--text-muted)', in_progress: 'var(--status-setup)', blocked: 'var(--status-conflict)', done: 'var(--status-available)',
};

export function TaskTracking() {
  const { role } = useAuth();
  const canWrite = role === 'owner' || role === 'admin' || role === 'ops';
  const tasks = useApi<Task[]>('/tasks');
  const members = useApi<Member[]>('/members');
  const [filter, setFilter] = useState('all');

  const setStatus = (t: Task, status: string) => api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }).then(tasks.reload);
  const setAssignee = (t: Task, membershipId: string) => api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ assigneeMembershipId: membershipId || null }) }).then(tasks.reload);
  const saveNote = (t: Task, note: string) => api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ note }) }).then(tasks.reload);

  const memberOpts: [string, string][] = [['', 'Unassigned'], ...(members.data ?? []).filter((m) => m.status === 'active').map((m) => [m.id, m.name] as [string, string])];
  const rows = (tasks.data ?? []).filter((t) => filter === 'all' || t.status === filter);

  return (
    <div style={{ maxWidth: 1080, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <FilterPills options={['all', ...TASK_STATUSES]} value={filter} onChange={setFilter} />
      <Card style={{ overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 130px 150px 1.4fr', gap: 12, padding: '10px 16px', background: 'var(--surface-sunken)', borderBottom: '1px solid var(--border-subtle)', ...headRow }}>
          <span>Task</span><span>Event</span><span>Status</span><span>Assignee</span><span>Handover note</span>
        </div>
        {tasks.loading && <div style={{ padding: 18, color: 'var(--text-muted)' }}>Loading…</div>}
        {rows.map((t, i) => (
          <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr 130px 150px 1.4fr', gap: 12, alignItems: 'center', padding: '10px 16px', borderTop: i ? '1px solid var(--border-subtle)' : 'none' }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-strong)', fontWeight: 500 }}>{t.title}</span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{t.eventName ?? '—'}</span>
            {canWrite
              ? <Select value={t.status} onChange={(v) => setStatus(t, v)} options={TASK_STATUSES.map((s) => [s, s.replace('_', ' ')])} compact />
              : <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: STATUS_TONE[t.status] }}>{t.status.replace('_', ' ')}</span>}
            {canWrite
              ? <Select value={t.assigneeMembershipId ?? ''} onChange={(v) => setAssignee(t, v)} options={memberOpts} compact />
              : <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>{t.assigneeName ?? '—'}</span>}
            {canWrite
              ? <input defaultValue={t.note ?? ''} placeholder="e.g. TV still missing" onBlur={(e) => { if (e.target.value !== (t.note ?? '')) saveNote(t, e.target.value); }}
                  style={{ width: '100%', padding: '5px 8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontSize: 'var(--text-sm)', outline: 'none', boxSizing: 'border-box' }} />
              : <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{t.note ?? '—'}</span>}
          </div>
        ))}
        {!tasks.loading && rows.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>No tasks yet. Tasks appear when events are created.</div>}
      </Card>
    </div>
  );
}

const headRow: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600,
};
