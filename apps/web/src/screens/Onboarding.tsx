/**
 * AI onboarding — a brand-new workspace has no spaces yet, so the assistant asks the
 * owner to describe their building and turns that into real spaces + a starter asset
 * catalog (POST /onboarding/plan → review/edit → POST /onboarding/apply). Once spaces
 * exist, the workspace switches to the full console.
 */
import { useState } from 'react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../auth/AuthContext';
import { Button, Card, Field, Select, MiniButton } from '../components/ui';

type Kind = 'hall' | 'corridor' | 'entrance' | 'outdoor' | 'unit';
interface Space { name: string; kind: Kind; capacity: number; floor?: string }
interface Asset { name: string; category: string; qty: number }
interface Plan { venueType?: string; spaces: Space[]; assetTypes: Asset[]; source: string }

const KINDS: [string, string][] = [['hall', 'Hall'], ['outdoor', 'Outdoor'], ['unit', 'Room / unit'], ['corridor', 'Corridor'], ['entrance', 'Entrance']];
// Short inline hint shown in the assistant bubble.
const EXAMPLE = "We're a 4-floor hotel. A grand ballroom for 400 guests, two conference rooms for 60 each, a rooftop terrace for 120, and a lobby with a reception desk.";
// The full Pyramid of Tirana model inserted by "Use the example".
const PYRAMID_EXAMPLE = `The Pyramid of Tirana is a radial building with a central atrium and the iconic staircase. Floors: Kati -1, Kati 0, Kati 1, Kati 3.

On Kati 0 (ground): Blue Hall, a main event hall for 220 people; Orange Hall, an event hall for 160; the Main Entrance with a reception/box office; the central Atrium and staircase as an informal gathering space for 120; the North Foyer for 90 used for catering and registration; and four radial shop units off the ring — iCYS Lab for 30, BAna's Cafe for 40, Artisan Shop for 20, and the USA Corner reading room for 24.

On Kati -1 (basement): Green Hall, an event hall for 120; Yellow Hall, a breakout hall for 90; Club Pyramid, a performance/night hall for 180; the Lower Foyer for 70; a Central Store room for equipment; and a Technical Plant room (restricted).

On Kati 1 (first floor): four TUTO startup studios — Studio A for 16, Studio B for 16, Studio C for 12, Studio D for 12 — and a Meeting Room for 20.

On Kati 3 (top floor): the Panorama Hall, a hall for 140 with a stage, and the Skybar terrace for 50.`;

export function Onboarding({ onComplete, onSkip }: { onComplete: () => void; onSkip?: () => void }) {
  const { activeTenant } = useAuth();
  const [description, setDescription] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    if (description.trim().length < 10) { setError('Tell me a bit more about the building first.'); return; }
    setBusy(true); setError(null);
    try { setPlan(await api<Plan>('/onboarding/plan', { method: 'POST', body: JSON.stringify({ description }) })); }
    catch (e) { setError(e instanceof ApiError ? e.message : 'Could not analyze that — try rephrasing.'); }
    finally { setBusy(false); }
  };

  const create = async () => {
    if (!plan) return;
    setBusy(true); setError(null);
    try {
      await api('/onboarding/apply', { method: 'POST', body: JSON.stringify({ spaces: plan.spaces, assetTypes: plan.assetTypes }) });
      onComplete();
    } catch (e) { setError(e instanceof ApiError ? e.message : 'Could not create the workspace.'); setBusy(false); }
  };

  const editSpace = (i: number, patch: Partial<Space>) => setPlan((p) => p && ({ ...p, spaces: p.spaces.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const removeSpace = (i: number) => setPlan((p) => p && ({ ...p, spaces: p.spaces.filter((_, j) => j !== i) }));
  const addSpace = () => setPlan((p) => p && ({ ...p, spaces: [...p.spaces, { name: 'New space', kind: 'hall', capacity: 0, floor: 'Ground' }] }));

  return (
    <div data-tenant={activeTenant?.slug ?? 'pyramid'} style={{ minHeight: '100vh', background: 'var(--surface-canvas)', padding: '40px 24px' }}>
      <div style={{ maxWidth: 860, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>Welcome to Flowchestra</div>
          <h1 style={{ margin: '6px 0 0', fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)' }}>
            Let's set up {activeTenant?.name ?? 'your venue'}
          </h1>
          <p style={{ color: 'var(--text-body)', fontSize: 'var(--text-md)', lineHeight: 1.6, maxWidth: 620 }}>
            Tell me about your building in plain language — the rooms or halls, how many people each holds, and which floor they're on. I'll turn it into your workspace. Or set it up yourself in Floors &amp; Rooms.
          </p>
          {onSkip && (
            <button onClick={onSkip} style={{ marginTop: 10, background: 'none', border: 'none', color: 'var(--tenant-accent)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600, padding: 0 }}>
              Skip — I'll set up manually →
            </button>
          )}
        </div>

        {error && <div style={{ color: 'var(--status-conflict)', background: 'var(--status-conflict-soft)', padding: '10px 14px', borderRadius: 'var(--radius-sm)' }}>{error}</div>}

        {!plan && (
          <Card style={{ padding: 18 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
              <span style={{ width: 30, height: 30, borderRadius: 999, background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, flex: 'none' }}>AI</span>
              <div style={{ background: 'var(--surface-sunken)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 'var(--text-md)', color: 'var(--text-strong)', lineHeight: 1.5 }}>
                Describe your venue and its spaces. For example: <span style={{ color: 'var(--text-muted)' }}>"{EXAMPLE}"</span>
              </div>
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Describe your building, rooms, capacities and floors…" style={{
              width: '100%', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 12,
              fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', resize: 'vertical', boxSizing: 'border-box', outline: 'none',
            }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
              <button onClick={() => setDescription(PYRAMID_EXAMPLE)} style={{ background: 'none', border: 'none', color: 'var(--tenant-accent)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600, padding: 0 }}>Use the Pyramid example</button>
              <Button onClick={analyze} disabled={busy}>{busy ? 'Analyzing…' : 'Analyze with AI'}</Button>
            </div>
          </Card>
        )}

        {plan && (
          <>
            <Card style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Proposed spaces</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Edit anything before you create the workspace.{plan.venueType ? ` Detected: ${plan.venueType}.` : ''}</div>
                </div>
                <MiniButton onClick={addSpace}>+ Add space</MiniButton>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {plan.spaces.map((s, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 90px 1fr 32px', gap: 10, alignItems: 'end' }}>
                    <Field label={i === 0 ? 'Name' : ''} value={s.name} onChange={(v) => editSpace(i, { name: v })} />
                    <Select label={i === 0 ? 'Type' : ''} value={s.kind} onChange={(v) => editSpace(i, { kind: v as Kind })} options={KINDS} />
                    <Field label={i === 0 ? 'Capacity' : ''} type="number" value={String(s.capacity)} onChange={(v) => editSpace(i, { capacity: Math.max(0, parseInt(v || '0', 10)) })} />
                    <Field label={i === 0 ? 'Floor' : ''} value={s.floor ?? ''} onChange={(v) => editSpace(i, { floor: v })} />
                    <MiniButton tone="danger" onClick={() => removeSpace(i)} title="Remove">×</MiniButton>
                  </div>
                ))}
              </div>
            </Card>

            {plan.assetTypes.length > 0 && (
              <Card style={{ padding: 18 }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-lg)', color: 'var(--text-strong)', marginBottom: 10 }}>Starter asset catalog</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {plan.assetTypes.map((a, i) => (
                    <span key={i} style={{ display: 'inline-flex', gap: 8, padding: '6px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--surface-sunken)', fontSize: 'var(--text-sm)' }}>
                      <span style={{ color: 'var(--text-strong)' }}>{a.name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>×{a.qty}</span>
                    </span>
                  ))}
                </div>
              </Card>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button onClick={() => setPlan(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600 }}>‹ Re-describe</button>
              <Button onClick={create} disabled={busy || plan.spaces.length === 0}>{busy ? 'Creating…' : `Create ${plan.spaces.length} spaces & finish`}</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
