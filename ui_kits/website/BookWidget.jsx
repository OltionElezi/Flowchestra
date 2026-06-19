// BookWidget.jsx — public, client-facing event-request page for a tenant
// (flowchestra.com/book/<tenant>). AI-parses the request via real Claude,
// shows a matched space + estimate, then collects contact details.
function BookWidget() {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, HallCard, StatusPill, Input, Badge } = DS;

  const TENANT = { id: 'pyramid', name: 'Pyramid of Tirana', initial: 'P' };
  const CONTEXT = `Venue: ${TENANT.name}. Public event booking.
Spaces: Blue Hall cap 220; Orange Hall cap 160; Green Hall cap 120; Yellow Hall cap 80.
Availability next 2 weeks: Blue free except 15 Oct; Orange free; Green free except 21 Oct; Yellow free.
Pricing guide (EUR): hall ~800/day, AV package ~200, staffing ~150, cleaning ~100.`;
  const SCHEMA = `Reply with COMPACT JSON ONLY (no markdown):
{"verdict":"yes|tight|no","headline":"warm verdict for a client","sub":"one sentence","recommendation":{"space":"Blue|Orange|Green|Yellow|null","capacity":int_or_null,"match":int_or_null},"details":[{"label":"e.g. Theatre layout","value":"e.g. 180 seats"}],"cost":int_eur_or_null}`;
  const FALLBACK = {
    verdict: 'yes', headline: 'Great news — we can host your event.', sub: 'Blue Hall fits your group comfortably and is available on your date.',
    recommendation: { space: 'Blue', capacity: 220, match: 92 },
    details: [{ label: 'Layout', value: 'Theatre · 180 seats' }, { label: 'Includes', value: 'Stage, projector, 3 mics' }, { label: 'Duration', value: 'Up to 8h' }],
    cost: 1150,
  };

  const [step, setStep] = useState('describe'); // describe | result | details | done
  const [text, setText] = useState('A startup conference for 180 people on 15 October, 9am to 5pm. We’ll need a stage, a projector and a few microphones.');
  const [busy, setBusy] = useState(false);
  const [live] = useState(typeof window !== 'undefined' && !!(window.claude && window.claude.complete));
  const [res, setRes] = useState(null);

  const parseJSON = (txt) => { try { return JSON.parse(txt); } catch (e) {} const m = txt && txt.match(/\{[\s\S]*\}/); if (m) { try { return JSON.parse(m[0]); } catch (e) {} } return null; };

  const check = async () => {
    if (!text.trim()) return;
    setBusy(true);
    let data = FALLBACK;
    if (window.claude && window.claude.complete) {
      try {
        const out = await window.claude.complete({ messages: [{ role: 'user', content: `You help clients book events at a venue. Use ONLY this data.\n\n${CONTEXT}\n\n${SCHEMA}\n\nCLIENT REQUEST: ${text}` }] });
        data = parseJSON(out) || FALLBACK;
      } catch (e) { data = FALLBACK; }
    } else { await new Promise((r) => setTimeout(r, 800)); }
    setRes(data); setBusy(false); setStep('result');
  };

  const V = {
    yes: { soft: 'var(--status-available-soft)', ink: 'var(--hall-green-ink)', dot: 'var(--status-available)', icon: 'check-circle' },
    tight: { soft: 'var(--status-pending-soft)', ink: 'var(--hall-yellow-ink)', dot: 'var(--status-pending)', icon: 'alert-triangle' },
    no: { soft: 'var(--status-conflict-soft)', ink: '#9c241a', dot: 'var(--status-conflict)', icon: 'x' },
  };
  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)' };

  return (
    <div data-tenant={TENANT.id} style={{ minHeight: '100vh', background: 'var(--surface-canvas)', fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column' }}>
      {/* Public header */}
      <header style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-card)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 34, height: 34, borderRadius: 'var(--radius-md)', background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700 }}>{TENANT.initial}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-md)', color: 'var(--text-strong)' }}>{TENANT.name}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>Event booking</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: 0.8 }}>
            <img src="../../assets/flowchestra-mark.svg" width="16" height="16" alt="" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>Powered by Flowchestra</span>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, maxWidth: 760, width: '100%', margin: '0 auto', padding: '40px 24px 64px', boxSizing: 'border-box' }}>
        {step === 'describe' && (
          <>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 700, letterSpacing: 'var(--tracking-tight)', color: 'var(--text-strong)', margin: 0, textWrap: 'balance' }}>Plan your event at the Pyramid.</h1>
            <p style={{ fontSize: 'var(--text-lg)', color: 'var(--text-body)', lineHeight: 1.55, margin: '14px 0 26px', textWrap: 'pretty' }}>Describe it in your own words. We’ll check availability and send an estimate — usually in seconds, no back-and-forth.</p>
            <div style={{ ...card, padding: 18 }}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} style={{ width: '100%', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 14, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', resize: 'vertical', boxSizing: 'border-box', outline: 'none', lineHeight: 1.5 }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, gap: 12, flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
                  <Icon name="zap" size={13} color="var(--tenant-accent)" /> Instant availability check
                </span>
                <Button variant="accent" onClick={check} disabled={busy} iconRight={<Icon name="arrow-right" size={16} />}>{busy ? 'Checking…' : 'Check availability'}</Button>
              </div>
            </div>
          </>
        )}

        {step === 'result' && res && (
          <>
            <div style={{ ...card, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 20px', background: (V[res.verdict] || V.yes).soft, borderBottom: '1px solid var(--border-subtle)' }}>
                <Icon name={(V[res.verdict] || V.yes).icon} size={24} color={(V[res.verdict] || V.yes).dot} />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: (V[res.verdict] || V.yes).ink }}>{res.headline}</div>
                  {res.sub && <div style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', marginTop: 2 }}>{res.sub}</div>}
                </div>
              </div>
              <div style={{ padding: 20, display: 'grid', gridTemplateColumns: res.recommendation && res.recommendation.space ? '200px 1fr' : '1fr', gap: 20 }}>
                {res.recommendation && res.recommendation.space && <HallCard hall={res.recommendation.space} capacity={res.recommendation.capacity || undefined} status="available" match={res.recommendation.match || undefined} selected />}
                <div>
                  {Array.isArray(res.details) && res.details.map((d, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-md)' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{d.label}</span><span style={{ color: 'var(--text-strong)', fontWeight: 600 }}>{d.value}</span>
                    </div>
                  ))}
                  {res.cost != null && (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 14 }}>
                      <span style={{ fontSize: 'var(--text-md)', color: 'var(--text-muted)', fontWeight: 600 }}>Estimated from</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)' }}>€{Number(res.cost).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <Button variant="primary" size="lg" onClick={() => setStep('details')} iconRight={<Icon name="arrow-right" size={18} />}>Request this date</Button>
              <Button variant="ghost" size="lg" onClick={() => setStep('describe')}>Edit my request</Button>
            </div>
          </>
        )}

        {step === 'details' && (
          <>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, letterSpacing: 'var(--tracking-tight)', color: 'var(--text-strong)', margin: 0 }}>Almost there.</h1>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', margin: '12px 0 22px' }}>Leave your details and our events team will confirm within one business day.</p>
            <div style={{ ...card, padding: 22 }}>
              <form onSubmit={(e) => { e.preventDefault(); setStep('done'); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Input label="Full name" placeholder="Your name" required />
                  <Input label="Organisation" placeholder="Company / group" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Input label="Email" type="email" placeholder="you@email.com" required />
                  <Input label="Phone" placeholder="+355 …" />
                </div>
                <Button variant="accent" full size="lg" type="submit" iconRight={<Icon name="send" size={16} />}>Submit request</Button>
              </form>
            </div>
          </>
        )}

        {step === 'done' && (
          <div style={{ ...card, padding: '48px 28px', textAlign: 'center', marginTop: 12 }}>
            <Icon name="check-circle" size={48} color="var(--hall-green)" style={{ margin: '0 auto 16px' }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', margin: 0 }}>Request received.</h1>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', margin: '12px auto 0', maxWidth: 420, lineHeight: 1.5 }}>Thanks — the {TENANT.name} events team has your request and the proposed plan. You’ll hear back within one business day.</p>
            <div style={{ marginTop: 20 }}><Badge tone="green">Tracked as a new event request</Badge></div>
          </div>
        )}
      </main>
    </div>
  );
}
window.BookWidget = BookWidget;
