/**
 * Event detail — the single source of truth for one event's journey from inquiry to
 * execution. Drives the workflow state machine (next-action buttons), shows the quote,
 * reserved assets, the setup/teardown task plan (toggle done), and any detected
 * conflicts. This is the "what's next?" page. All actions hit the live API.
 */
import { useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, MiniButton, StatusPill, Badge, eventStatusToOperational } from '../components/ui';
import type { EventStatus } from '@flowchestra/shared';

interface Task { id: string; title: string; phase: string; team: string | null; done: boolean }
interface QuoteLine { label: string; amount: string; kind: string }
interface Reservation { id: string; qty: number; status: string; typeName: string | null }
interface Detail {
  event: {
    id: string; name: string; type: string | null; status: EventStatus; attendees: number; readiness: string;
    startsAt: string | null; endsAt: string | null; spaceName: string | null; spaceColor: string | null; spaceFloor: string | null;
  };
  tasks: Task[];
  quote: { total: string; currency: string; status: string; lines: QuoteLine[] } | null;
  reservations: Reservation[];
  conflicts: { recorded: { detail: string; suggestion: string | null }[]; detected: { kind: string; detail: string; suggestion: string }[] };
  nextActions: EventStatus[];
}

const PHASES: [string, string][] = [['t7', 'T-7 days'], ['t2', 'T-2 days'], ['event_day', 'Event day'], ['post', 'Post-event']];
const TEAM_LABEL: Record<string, string> = {
  av: 'AV', floor: 'Floor', foh: 'Front of house', coordination: 'Coordination', cleaning: 'Cleaning',
};
const STATUS_LABEL: Record<EventStatus, string> = {
  inquiry: 'Inquiry', review: 'In review', proposal: 'Proposal sent', approved: 'Approved', scheduled: 'Scheduled',
  setup: 'In setup', live: 'Live', completed: 'Completed', declined: 'Declined', cancelled: 'Cancelled',
};
const fmtDateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'No date set';

export function EventDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const { activeTenant, role } = useAuth();
  const { data, loading, reload } = useApi<Detail>(`/events/${id}`);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const canWrite = role === 'owner' || role === 'admin' || role === 'ops';

  const money = (n: number) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: data?.quote?.currency ?? activeTenant?.currency ?? 'EUR', maximumFractionDigits: 0 }).format(n);

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg(ok); reload(); }
    catch (e) { setMsg(e instanceof ApiError ? e.message : 'Action failed'); }
    finally { setBusy(false); }
  };
  const transition = (to: EventStatus) => act(() => api(`/events/${id}/transition`, { method: 'POST', body: JSON.stringify({ to }) }), `Moved to ${STATUS_LABEL[to]}`);
  const generateQuote = () => act(() => api(`/events/${id}/quote`, { method: 'POST' }), 'Proposal generated');
  const toggleTask = (t: Task) => act(() => api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ done: !t.done }) }), '');
  const remove = () => act(async () => { await api(`/events/${id}`, { method: 'DELETE' }); onBack(); }, 'Deleted');

  if (loading) return <div style={{ color: 'var(--text-muted)' }}>Loading event…</div>;
  if (!data) return <div style={{ color: 'var(--text-muted)' }}>Event not found. <button onClick={onBack} style={linkBtn}>Back</button></div>;

  const ev = data.event;
  const conflicts = [...data.conflicts.detected.map((c) => ({ ...c })), ...data.conflicts.recorded.map((c) => ({ kind: 'recorded', detail: c.detail, suggestion: c.suggestion ?? '' }))];
  const done = data.tasks.filter((t) => t.done).length;

  return (
    <div style={{ maxWidth: 980, display: 'flex', flexDirection: 'column', gap: 18 }}>
      <button onClick={onBack} style={linkBtn}>‹ Back to calendar</button>

      {/* Header */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ height: 6, background: ev.spaceColor ?? 'var(--tenant-accent)' }} />
        <div style={{ padding: 20, display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240 }}>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)' }}>{ev.name}</h1>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
              {ev.type && <span style={{ textTransform: 'capitalize' }}>{ev.type}</span>}
              <span>{ev.attendees} pax</span>
              <span>{ev.spaceName ?? 'Unassigned'}{ev.spaceFloor ? ` · ${ev.spaceFloor}` : ''}</span>
              <span>{fmtDateTime(ev.startsAt)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
            <StatusPill status={eventStatusToOperational(ev.status)} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{STATUS_LABEL[ev.status]} · readiness {Math.round(Number(ev.readiness))}%</span>
          </div>
        </div>

        {/* Workflow next actions */}
        <div style={{ padding: '14px 20px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: 'var(--surface-sunken)' }}>
          <span style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>What's next</span>
          {!canWrite && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-faint)' }}>Your role is read-only for this event.</span>}
          {canWrite && data.nextActions.length === 0 && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-faint)' }}>No further actions — this event is {STATUS_LABEL[ev.status].toLowerCase()}.</span>}
          {canWrite && data.nextActions.map((to) =>
            to === 'declined' || to === 'cancelled'
              ? <MiniButton key={to} tone="danger" disabled={busy} onClick={() => transition(to)}>{STATUS_LABEL[to]}</MiniButton>
              : <Button key={to} disabled={busy} onClick={() => transition(to)}>{`Move to ${STATUS_LABEL[to]}`}</Button>,
          )}
          {msg && <span style={{ marginLeft: 'auto', fontSize: 'var(--text-sm)', color: 'var(--status-available)', fontWeight: 600 }}>{msg}</span>}
        </div>
      </Card>

      {/* Conflicts */}
      {conflicts.length > 0 && (
        <Card style={{ padding: 16, borderColor: 'var(--status-conflict)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 999, background: 'var(--status-conflict)' }} />
            <span style={{ fontWeight: 600, color: 'var(--text-strong)' }}>Conflicts</span>
          </div>
          {conflicts.map((c, i) => (
            <div key={i} style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', padding: '4px 0' }}>
              {c.detail}{c.suggestion ? <span style={{ color: 'var(--text-muted)' }}> — {c.suggestion}</span> : null}
            </div>
          ))}
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'start' }}>
        {/* Quote */}
        <Card style={{ padding: 18 }}>
          <div style={head}>Proposal</div>
          {data.quote ? (
            <div style={{ marginTop: 12 }}>
              {data.quote.lines.map((l) => (
                <div key={l.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>
                  <span>{l.label}</span><span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)' }}>{money(Number(l.amount))}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-strong)' }}>
                <span>Total <Badge tone="neutral">{data.quote.status}</Badge></span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{money(Number(data.quote.total))}</span>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginBottom: 12 }}>No proposal yet.</div>
              {canWrite && <Button onClick={generateQuote} disabled={busy}>Generate proposal</Button>}
            </div>
          )}
        </Card>

        {/* Reserved assets */}
        <Card style={{ padding: 18 }}>
          <div style={head}>Reserved assets</div>
          <div style={{ marginTop: 12 }}>
            {data.reservations.length === 0 && <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>No assets reserved yet — reserve from New Request.</div>}
            {data.reservations.map((r) => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--text-strong)' }}>{r.typeName ?? 'Asset'}</span>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)' }}>×{r.qty}</span>
                  <StatusPill status={r.status === 'confirmed' ? 'reserved' : r.status === 'held' ? 'pending' : 'available'} />
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Task plan */}
      <Card style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={head}>Operational plan</div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{done}/{data.tasks.length} done</span>
        </div>
        {data.tasks.length === 0 && <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', marginTop: 10 }}>No task plan yet.</div>}
        {PHASES.map(([phase, label]) => {
          const items = data.tasks.filter((t) => t.phase === phase);
          if (!items.length) return null;
          return (
            <div key={phase} style={{ marginTop: 14 }}>
              <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 6 }}>{label}</div>
              {items.map((t) => (
                <label key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', cursor: canWrite ? 'pointer' : 'default' }}>
                  <input type="checkbox" checked={t.done} disabled={!canWrite || busy} onChange={() => toggleTask(t)} />
                  <span style={{ fontSize: 'var(--text-sm)', color: t.done ? 'var(--text-faint)' : 'var(--text-strong)', textDecoration: t.done ? 'line-through' : 'none' }}>{t.title}</span>
                  {t.team && <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>{TEAM_LABEL[t.team] ?? t.team}</span>}
                </label>
              ))}
            </div>
          );
        })}
      </Card>

      {canWrite && (
        <div>
          <MiniButton tone="danger" disabled={busy} onClick={remove}>Delete event</MiniButton>
        </div>
      )}
    </div>
  );
}

const head: React.CSSProperties = {
  fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600,
};
const linkBtn: React.CSSProperties = {
  background: 'none', border: 'none', color: 'var(--tenant-accent)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600, padding: 0, alignSelf: 'flex-start',
};
