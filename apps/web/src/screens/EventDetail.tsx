/**
 * Event detail — the single source of truth for one event's journey from inquiry to
 * execution. Drives the workflow state machine (next-action buttons), shows the quote,
 * reserved assets, the setup/teardown task plan (toggle done), and any detected
 * conflicts. This is the "what's next?" page. All actions hit the live API.
 */
import { useEffect, useState } from 'react';
import { useApi } from '../lib/useApi';
import { api, ApiError, downloadFile } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Card, Button, Field, MiniButton, Select, StatusPill, Badge, eventStatusToOperational } from '../components/ui';
import type { EventStatus } from '@flowchestra/shared';

interface SplitAssignment { membershipId: string; name: string; title: string }
interface ClientRow { id: string; name: string }

interface Task { id: string; title: string; phase: string; team: string | null; done: boolean }
interface QuoteLine { label: string; amount: string; kind: string }
interface Reservation { id: string; qty: number; status: string; typeName: string | null; warehouseName: string | null }
interface Detail {
  event: {
    id: string; name: string; type: string | null; status: EventStatus; attendees: number; readiness: string;
    startsAt: string | null; endsAt: string | null; spaceId: string | null; spaceName: string | null; spaceColor: string | null; spaceFloor: string | null;
    clientId: string | null; notifyAt: string | null;
  };
  tasks: Task[];
  quote: { id: string; total: string; currency: string; status: string; lines: QuoteLine[] } | null;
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
  const [offer, setOffer] = useState(''); // negotiated offer amount (blank = use computed total)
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
  const patchQuote = (qid: string, body: Record<string, unknown>, ok: string) => act(() => api(`/quotes/${qid}`, { method: 'PATCH', body: JSON.stringify(body) }), ok);
  const offerBody = (extra: Record<string, unknown> = {}) => {
    const t = offer.trim() !== '' ? Number(offer) : undefined;
    return { ...(t !== undefined ? { total: t } : {}), ...extra };
  };
  const toggleTask = (t: Task) => act(() => api(`/tasks/${t.id}`, { method: 'PATCH', body: JSON.stringify({ done: !t.done }) }), '');
  const remove = () => act(async () => { await api(`/events/${id}`, { method: 'DELETE' }); onBack(); }, 'Deleted');

  // Edit the event (only while pending). Spaces drive the room dropdown.
  const spaces = useApi<{ id: string; name: string }[]>('/spaces');
  const toLocal = (iso: string | null) => { if (!iso) return ''; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  const [editEv, setEditEv] = useState<null | { name: string; type: string; attendees: string; spaceId: string; startsAt: string; endsAt: string }>(null);
  const openEdit = () => data && setEditEv({
    name: data.event.name, type: data.event.type ?? '', attendees: String(data.event.attendees),
    spaceId: data.event.spaceId ?? '', startsAt: toLocal(data.event.startsAt), endsAt: toLocal(data.event.endsAt),
  });
  const saveEvent = () => { if (!editEv) return; act(() => api(`/events/${id}`, { method: 'PATCH', body: JSON.stringify({
    name: editEv.name, type: editEv.type || null, attendees: Number(editEv.attendees) || 0, spaceId: editEv.spaceId || null,
    startsAt: editEv.startsAt ? new Date(editEv.startsAt).toISOString() : null,
    endsAt: editEv.endsAt ? new Date(editEv.endsAt).toISOString() : null,
  }) }), 'Event updated').then(() => setEditEv(null)); };

  // Clients + scheduling (link a client, schedule the team email reminder).
  const clients = useApi<ClientRow[]>('/clients');
  const [clientId, setClientId] = useState('');
  const [notifyAt, setNotifyAt] = useState('');
  useEffect(() => {
    if (data) {
      setClientId(data.event.clientId ?? '');
      setNotifyAt(data.event.notifyAt ? new Date(data.event.notifyAt).toISOString().slice(0, 16) : '');
    }
  }, [data?.event.id]);
  const saveSchedule = () => act(
    () => api(`/events/${id}/schedule`, { method: 'PATCH', body: JSON.stringify({ clientId: clientId || null, notifyAt: notifyAt ? new Date(notifyAt).toISOString() : null }) }),
    'Schedule saved',
  );

  // AI work-splitting among on-shift workers.
  const [split, setSplit] = useState<SplitAssignment[] | null>(null);
  const suggestSplit = async () => {
    setBusy(true); setMsg(null);
    try { const p = await api<{ assignments: SplitAssignment[] }>(`/events/${id}/split-suggest`); setSplit(p.assignments); if (!p.assignments.length) setMsg('No workers/items to split (add ops/crew + reserve assets).'); }
    catch (e) { setMsg(e instanceof ApiError ? e.message : 'Could not suggest'); }
    finally { setBusy(false); }
  };
  const applySplit = () => act(async () => { await api(`/events/${id}/split-apply`, { method: 'POST', body: JSON.stringify({ assignments: split!.map((s) => ({ membershipId: s.membershipId, title: s.title })) }) }); setSplit(null); }, 'Work assigned to the crew');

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
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', display: 'flex', alignItems: 'center', gap: 10 }}>
              {ev.name}
              {canWrite && eventStatusToOperational(ev.status) === 'pending' && (
                <button onClick={openEdit} title="Edit event" style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16, padding: 0 }}>✎</button>
              )}
            </h1>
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

              {/* Offer amount + actions */}
              {canWrite && (
                <div style={{ marginTop: 14, borderTop: '1px solid var(--border-subtle)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <label style={{ ...head }}>Offer amount ({data.quote.currency})</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input type="number" min={0} value={offer} onChange={(e) => setOffer(e.target.value)}
                      placeholder={String(Math.round(Number(data.quote.total)))}
                      style={{ flex: 1, padding: '7px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', outline: 'none' }} />
                    <MiniButton disabled={busy || offer.trim() === ''} onClick={() => patchQuote(data!.quote!.id, offerBody(), 'Offer amount saved')}>Save</MiniButton>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Button onClick={() => patchQuote(data!.quote!.id, offerBody({ status: 'sent' }), 'Offer sent to client')} disabled={busy}>Send offer</Button>
                    {data.quote.status === 'sent' && <MiniButton onClick={() => patchQuote(data!.quote!.id, { status: 'accepted' }, 'Marked accepted')} disabled={busy}>Mark accepted</MiniButton>}
                    <MiniButton onClick={() => downloadFile(`/quotes/${data!.quote!.id}/pdf`, `proposal-${data!.event.name}.pdf`)}>Download PDF</MiniButton>
                  </div>
                </div>
              )}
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
                <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span style={{ color: 'var(--text-strong)' }}>{r.typeName ?? 'Asset'}</span>
                  <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>from {r.warehouseName ?? 'unassigned'}</span>
                </span>
                <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)' }}>×{r.qty}</span>
                  <StatusPill status={r.status === 'confirmed' ? 'reserved' : r.status === 'held' ? 'pending' : 'available'} />
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Client + scheduling + AI work split */}
      {canWrite && (
        <Card style={{ padding: 18 }}>
          <div style={head}>Client & scheduling</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 12, alignItems: 'end', marginTop: 12 }}>
            <Select label="Client" value={clientId} onChange={setClientId} options={[['', 'No client'], ...(clients.data ?? []).map((c) => [c.id, c.name] as [string, string])]} />
            <label style={{ display: 'block' }}>
              <span style={{ display: 'block', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>Email the team at</span>
              <input type="datetime-local" value={notifyAt} onChange={(e) => setNotifyAt(e.target.value)} style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)', fontSize: 'var(--text-md)', outline: 'none', boxSizing: 'border-box' }} />
            </label>
            <Button onClick={saveSchedule} disabled={busy}>Save</Button>
          </div>

          <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>Let AI divide the setup work among on-shift crew.</span>
              <MiniButton onClick={suggestSplit} disabled={busy}>AI: split setup work</MiniButton>
            </div>
            {split && split.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {split.map((s, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-sm)' }}>
                    <span style={{ color: 'var(--text-strong)' }}>{s.title}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{s.name}</span>
                  </div>
                ))}
                <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                  <Button onClick={applySplit} disabled={busy}>Accept & assign</Button>
                  <MiniButton onClick={() => setSplit(null)}>Discard</MiniButton>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Task plan */}
      <Card style={{ padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div style={head}>Operational plan</div>
          <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{done}/{data.tasks.length} done</span>
          <MiniButton onClick={() => downloadFile(`/events/${id}/workorder.pdf`, `${ev.name.replace(/\W+/g, '-')}-workorder.pdf`)} title="Download work order PDF">Work order PDF</MiniButton>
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

      {/* Edit event (pending only) */}
      {editEv && (
        <div onClick={() => setEditEv(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 520, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Edit event</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
              <div style={{ gridColumn: '1 / -1' }}><Field label="Event name" value={editEv.name} onChange={(v) => setEditEv({ ...editEv, name: v })} autoFocus /></div>
              <Field label="Type" value={editEv.type} onChange={(v) => setEditEv({ ...editEv, type: v })} placeholder="conference" />
              <Field label="Attendees" type="number" value={editEv.attendees} onChange={(v) => setEditEv({ ...editEv, attendees: v })} />
              <Select label="Room" value={editEv.spaceId} onChange={(v) => setEditEv({ ...editEv, spaceId: v })} options={[['', 'Unassigned'], ...(spaces.data ?? []).map((s) => [s.id, s.name] as [string, string])]} />
              <span />
              <Field label="Starts" type="datetime-local" value={editEv.startsAt} onChange={(v) => setEditEv({ ...editEv, startsAt: v })} />
              <Field label="Ends" type="datetime-local" value={editEv.endsAt} onChange={(v) => setEditEv({ ...editEv, endsAt: v })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <MiniButton onClick={() => setEditEv(null)}>Cancel</MiniButton>
              <Button onClick={saveEvent} disabled={busy || !editEv.name.trim()}>Save changes</Button>
            </div>
          </div>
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
