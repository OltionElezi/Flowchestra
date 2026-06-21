/**
 * AI intake → match → quote → reserve. A single plain-language request becomes a real
 * event with a space match, a generated quote and held assets — all persisted via the
 * API. Mirrors ui_kits/backstage/IntakeScreen.jsx, wired to live endpoints.
 */
import { useState } from 'react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Button, Card, Badge, Field, MiniButton } from '../components/ui';
import { Copilot } from './Copilot';

interface Parsed { type?: string; attendees?: number; date?: string; durationHours?: number; equipment?: string[] }
interface SpaceMatch { spaceId: string; name: string; color: string | null; capacity: number; match: number; fits: boolean }
interface QuoteLine { label: string; amount: number; kind: string }
interface InventoryRow { assetTypeId: string; name: string; category: string; available: number }

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function toDates(p: Parsed): { startsAt?: string; endsAt?: string } {
  if (!p.date) return {};
  const m = p.date.toLowerCase().match(/(\d{1,2})\s+(\w+)/);
  if (!m) return {};
  const month = MONTHS.indexOf(m[2]);
  if (month < 0) return {};
  const start = new Date(Date.UTC(2026, month, parseInt(m[1], 10), 9));
  const end = new Date(start.getTime() + (p.durationHours ?? 8) * 3.6e6);
  return { startsAt: start.toISOString(), endsAt: end.toISOString() };
}

export function Intake() {
  const { activeTenant } = useAuth();
  const money = (n: number) =>
    new Intl.NumberFormat('en-GB', { style: 'currency', currency: activeTenant?.currency ?? 'EUR', maximumFractionDigits: 0 }).format(n);

  const [text, setText] = useState(
    'I want to organize a startup conference for 180 people on October 15, 09:00–17:00. We need a stage, a projector and 3 microphones.',
  );
  const [name, setName] = useState('Startup Conference ’26');
  const [busy, setBusy] = useState(false);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [matches, setMatches] = useState<SpaceMatch[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [eventId, setEventId] = useState<string | null>(null);
  const [quote, setQuote] = useState<{ lines: QuoteLine[]; total: number } | null>(null);
  const [reserved, setReserved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [overbookMsg, setOverbookMsg] = useState<string | null>(null); // 409 → confirm overbook
  const [showCopilot, setShowCopilot] = useState(false); // collapsible copilot panel

  const reset = () => {
    setRequestId(null); setParsed(null); setMatches([]); setPicked(null);
    setEventId(null); setQuote(null); setReserved(false); setError(null); setOverbookMsg(null);
  };

  const parse = async () => {
    setBusy(true); reset();
    try {
      const r = await api<{ request: { id: string }; parsed: { data: Parsed; confidence: number } }>('/event-requests', {
        method: 'POST', body: JSON.stringify({ raw_text: text, channel: 'web' }),
      });
      setRequestId(r.request.id);
      setParsed(r.parsed.data);
      setConfidence(Math.round(r.parsed.confidence * 100));
      const att = r.parsed.data.attendees ?? 100;
      const m = await api<{ matches: SpaceMatch[] }>('/match', { method: 'POST', body: JSON.stringify({ attendees: att }) });
      setMatches(m.matches);
      setPicked(m.matches.find((x) => x.fits)?.spaceId ?? m.matches[0]?.spaceId ?? null);
    } catch (e) {
      setError((e as Error).message);
    } finally { setBusy(false); }
  };

  const generateProposal = async () => {
    if (!parsed || !picked) return;
    setBusy(true); setError(null);
    try {
      const ev = await api<{ id: string }>('/events', {
        method: 'POST',
        body: JSON.stringify({
          name, type: parsed.type, attendees: parsed.attendees ?? 0, spaceId: picked,
          requestId, ...toDates(parsed),
        }),
      });
      setEventId(ev.id);
      const q = await api<{ lines: QuoteLine[]; total: number }>(`/events/${ev.id}/quote`, { method: 'POST' });
      setQuote(q);
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  const reserveAssets = async (allowOverbook: boolean) => {
    if (!eventId || !parsed) return;
    setBusy(true); setError(null);
    try {
      const inv = await api<{ types: InventoryRow[] }>('/inventory');
      const items: { assetTypeId: string; qty: number }[] = [];
      const seating = inv.types.find((t) => t.category === 'seating');
      const audio = inv.types.find((t) => t.category === 'audio');
      const video = inv.types.find((t) => t.category === 'video');
      if (seating && parsed.attendees) items.push({ assetTypeId: seating.assetTypeId, qty: parsed.attendees });
      if (audio) items.push({ assetTypeId: audio.assetTypeId, qty: 3 });
      if (video) items.push({ assetTypeId: video.assetTypeId, qty: 1 });
      const { startsAt, endsAt } = toDates(parsed);
      await api(`/events/${eventId}/reserve`, { method: 'POST', body: JSON.stringify({ items, startsAt, endsAt, allowOverbook }) });
      setReserved(true); setOverbookMsg(null);
    } catch (e) {
      // Not enough stock → don't block the event; offer to overbook.
      if (!allowOverbook && e instanceof ApiError && e.status === 409) setOverbookMsg(e.message);
      else setError(e instanceof ApiError ? e.message : (e as Error).message);
    } finally { setBusy(false); }
  };
  const approveReserve = () => reserveAssets(false);

  const StepHead = ({ n, title, active }: { n: number; title: string; active: boolean }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, opacity: active ? 1 : 0.4 }}>
      <span style={{ width: 28, height: 28, borderRadius: 999, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600, background: active ? 'var(--concrete-900)' : 'var(--concrete-200)', color: active ? '#fff' : 'var(--text-muted)' }}>{n}</span>
      <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>{title}</span>
    </div>
  );

  return (
    <div style={{ maxWidth: 880, display: 'flex', flexDirection: 'column', gap: 22 }}>
      {error && <div style={{ color: 'var(--status-conflict)', background: 'var(--status-conflict-soft)', padding: '10px 14px', borderRadius: 'var(--radius-sm)' }}>{error}</div>}

      {/* Ask the copilot — collapsible so it never blocks the request form */}
      <div>
        <button onClick={() => setShowCopilot((s) => !s)} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginBottom: showCopilot ? 12 : 0 }}>
          <span style={{ width: 28, height: 28, borderRadius: 999, display: 'grid', placeItems: 'center', background: 'var(--tenant-accent)', color: 'var(--text-on-accent)', fontWeight: 700, flex: 'none' }}>✦</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>Ask the copilot</span>
          <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Check capacity, availability or conflicts before you scope the request.</span>
          <span style={{ marginLeft: 'auto', fontSize: 'var(--text-sm)', color: 'var(--tenant-accent)', fontWeight: 600 }}>{showCopilot ? 'Hide ▲' : 'Open ▾'}</span>
        </button>
        {showCopilot && <Copilot />}
      </div>

      {/* Step 1 */}
      <div>
        <StepHead n={1} title="Describe the event" active />
        <Card style={{ padding: 18 }}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} style={{
            width: '100%', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 12,
            fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', resize: 'vertical', boxSizing: 'border-box', outline: 'none',
          }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>No forms, no emails — just describe it.</span>
            <Button onClick={parse} disabled={busy}>{busy && !parsed ? 'Reading…' : 'Parse with AI'}</Button>
          </div>
        </Card>
      </div>

      {/* Step 2 */}
      {parsed && (
        <div>
          <StepHead n={2} title={`Understood · ${confidence}% confidence`} active />
          <Card style={{ padding: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 16 }}>
              {[['Type', parsed.type ?? '—'], ['Attendees', parsed.attendees ?? '—'], ['Date', parsed.date ?? '—'], ['Duration', parsed.durationHours ? `${parsed.durationHours}h` : '—']].map(([k, v]) => (
                <div key={k as string}>
                  <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>{k}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--text-strong)', marginTop: 4, textTransform: 'capitalize' }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(parsed.equipment ?? []).map((n) => <Badge key={n} tone="blue">{n}</Badge>)}
            </div>
          </Card>
        </div>
      )}

      {/* Step 3 */}
      {matches.length > 0 && (
        <div>
          <StepHead n={3} title="Recommended space" active />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12 }}>
            {matches.map((m) => {
              const sel = picked === m.spaceId;
              return (
                <Card key={m.spaceId} style={{ padding: 0, overflow: 'hidden', cursor: 'pointer', boxShadow: sel ? 'var(--shadow-md)' : 'var(--shadow-xs)', outline: sel ? `2px solid ${m.color ?? 'var(--tenant-accent)'}` : 'none' }}>
                  <div onClick={() => setPicked(m.spaceId)}>
                    <div style={{ height: 6, background: m.color ?? 'var(--concrete-400)' }} />
                    <div style={{ padding: 14 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-strong)' }}>{m.name}</div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', margin: '4px 0 10px' }}>cap. {m.capacity}</div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: m.fits ? 'var(--status-available)' : 'var(--text-faint)' }}>{m.match}%</span>
                        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>match</span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
          {!quote && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', marginTop: 14 }}>
              <div style={{ flex: 1 }}><Field label="Event name" value={name} onChange={setName} /></div>
              <Button onClick={generateProposal} disabled={busy || !picked}>{busy ? 'Working…' : 'Generate proposal'}</Button>
            </div>
          )}
        </div>
      )}

      {/* Step 4 */}
      {quote && (
        <div>
          <StepHead n={4} title="Proposal & assets" active />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, alignItems: 'start' }}>
            <Card style={{ padding: 18 }}>
              {quote.lines.map((q) => (
                <div key={q.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-md)', color: 'var(--text-body)' }}>
                  <span>{q.label}</span><span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)' }}>{money(q.amount)}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-xl)', color: 'var(--text-strong)' }}>
                <span>Total</span><span style={{ fontFamily: 'var(--font-mono)' }}>{money(quote.total)}</span>
              </div>
            </Card>
            <Card style={{ padding: 18 }}>
              <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 12 }}>To reserve</div>
              {[`${parsed?.attendees ?? 0} chairs`, '3 microphones', '1 projector'].map((k) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>
                  <span>{k}</span>
                </div>
              ))}
              {reserved ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--status-available)', fontWeight: 600, fontSize: 'var(--text-sm)', marginTop: 8 }}>
                  ✓ Reserved & scheduled
                </div>
              ) : (
                <Button full onClick={approveReserve} disabled={busy}>{busy ? 'Reserving…' : 'Approve & reserve'}</Button>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* Overbook confirmation — short on stock, but the event is already created */}
      {overbookMsg && (
        <div onClick={() => setOverbookMsg(null)} style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(17,17,17,0.45)', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 440, background: 'var(--surface-card)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-popover)', padding: 22 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Not enough stock</div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5, margin: '8px 0 18px' }}>
              {overbookMsg}. The event is already created — you can reserve anyway (overbook) and resolve it later, or cancel and adjust inventory first.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <MiniButton onClick={() => setOverbookMsg(null)}>Cancel</MiniButton>
              <Button onClick={() => reserveAssets(true)} disabled={busy}>Reserve anyway</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
