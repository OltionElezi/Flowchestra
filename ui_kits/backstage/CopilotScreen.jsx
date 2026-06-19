// CopilotScreen.jsx — "Ask Flowchestra" copilot. Calls real Claude
// (window.claude.complete) grounded in the workspace data; falls back
// to a canned structured answer if the API is unavailable.
function CopilotScreen({ store }) {
  const { useState, useRef, useEffect } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, HallCard, StatusPill } = DS;
  const tenant = (store && store.tenant) || { name: 'Pyramid of Tirana' };

  // Live-ish workspace context handed to the model.
  const CONTEXT = `Venue: ${tenant.name}.
Spaces: Blue Hall cap 220; Orange Hall cap 160; Green Hall cap 120; Yellow Hall cap 80; plus entrance/corridors.
Current bookings: Blue Hall booked 15 Oct 09:00-18:00 (Tirana Tech Summit); Orange Hall in setup 18 Oct; Green Hall pending 21 Oct; Yellow Hall free this week.
Inventory: chairs 250 total / 70 free; folding tables 30 / 12 free; microphones 15 / 7 free; projectors 6 / 4 free; screens 6 / 5 free.
Pricing guide (EUR): hall ~800/day, AV package ~200, staffing ~150, cleaning ~100.`;

  const SCHEMA = `Reply with COMPACT JSON ONLY, no prose, no markdown fences:
{"verdict":"yes|tight|no","headline":"short verdict sentence","sub":"one supporting sentence","recommendation":{"space":"Blue|Orange|Green|Yellow|null","capacity":int_or_null,"match":int_0_100_or_null},"assets":[{"label":"e.g. 220 chairs","status":"available|pending|reserved|conflict","note":"short"}],"cost":int_eur_or_null,"next":"one concrete next action"}`;

  const FALLBACK = {
    verdict: 'yes', headline: 'Yes — Orange Hall can host this.', sub: 'Blue Hall is booked Friday. Orange Hall fits 220 and is free.',
    recommendation: { space: 'Orange', capacity: 240, match: 88 },
    assets: [
      { label: '220 chairs', status: 'pending', note: '190 free · relocate 30 from Green Hall' },
      { label: '4 microphones', status: 'available', note: 'in AV cabinet' },
      { label: '1 projector + screen', status: 'available', note: 'ready' },
    ], cost: 1450, next: 'Relocate 30 chairs from Green Hall, then approve to reserve.',
  };

  const QUESTIONS = [
    'Can we host a startup conference for 220 people next Friday?',
    'How many chairs are free next week?',
    'Any conflicts in Blue Hall this month?',
  ];

  const [msgs, setMsgs] = useState([
    { who: 'ai', kind: 'text', text: `Hi Elira — ask me anything about ${tenant.name}'s spaces, assets, costs or conflicts. I read the whole operation in real time.` },
  ]);
  const [draft, setDraft] = useState('');
  const [live, setLive] = useState(typeof window !== 'undefined' && !!(window.claude && window.claude.complete));
  const endRef = useRef(null);
  useEffect(() => { if (endRef.current) endRef.current.scrollTop = endRef.current.scrollHeight; }, [msgs]);

  const parseJSON = (txt) => {
    try { return JSON.parse(txt); } catch (e) {}
    const m = txt && txt.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch (e) {} }
    return null;
  };

  const ask = async (q) => {
    if (!q.trim()) return;
    setMsgs((m) => [...m, { who: 'me', kind: 'text', text: q }, { who: 'ai', kind: 'typing' }]);
    setDraft('');
    let answer;
    if (window.claude && window.claude.complete) {
      try {
        const out = await window.claude.complete({
          messages: [{ role: 'user', content: `You are Flowchestra's event-operations copilot. Use ONLY this data.\n\n${CONTEXT}\n\n${SCHEMA}\n\nQUESTION: ${q}` }],
        });
        const data = parseJSON(out);
        answer = data ? { who: 'ai', kind: 'answer', data } : { who: 'ai', kind: 'text', text: out || 'I could not reach an answer just now.' };
      } catch (e) {
        answer = { who: 'ai', kind: 'answer', data: FALLBACK, demo: true };
      }
    } else {
      await new Promise((r) => setTimeout(r, 700));
      answer = { who: 'ai', kind: 'answer', data: FALLBACK, demo: true };
    }
    setMsgs((m) => [...m.filter((x) => x.kind !== 'typing'), answer]);
  };

  const Bubble = ({ children, me }) => (
    <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start' }}>
      <div style={{ maxWidth: '78%', padding: '11px 15px', borderRadius: me ? '14px 14px 4px 14px' : '14px 14px 14px 4px', background: me ? 'var(--tenant-accent)' : 'var(--surface-card)', color: me ? '#fff' : 'var(--text-strong)', border: me ? 'none' : '1px solid var(--border-subtle)', boxShadow: me ? 'none' : 'var(--shadow-xs)', fontSize: 'var(--text-md)', lineHeight: 1.5 }}>{children}</div>
    </div>
  );

  const VERDICT = {
    yes: { soft: 'var(--status-available-soft)', ink: 'var(--hall-green-ink)', dot: 'var(--status-available)', icon: 'check-circle' },
    tight: { soft: 'var(--status-pending-soft)', ink: 'var(--hall-yellow-ink)', dot: 'var(--status-pending)', icon: 'alert-triangle' },
    no: { soft: 'var(--status-conflict-soft)', ink: '#9c241a', dot: 'var(--status-conflict)', icon: 'x' },
  };

  const AnswerCard = ({ data, demo }) => {
    const v = VERDICT[data.verdict] || VERDICT.yes;
    const rec = data.recommendation || {};
    return (
      <div style={{ maxWidth: '88%', background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: '14px 14px 14px 4px', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: v.soft, borderBottom: '1px solid var(--border-subtle)' }}>
          <Icon name={v.icon} size={20} color={v.dot} />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 700, color: v.ink }}>{data.headline}</div>
            {data.sub && <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', marginTop: 2 }}>{data.sub}</div>}
          </div>
        </div>
        <div style={{ padding: 16, display: 'grid', gridTemplateColumns: rec.space ? '180px 1fr' : '1fr', gap: 16 }}>
          {rec.space && <HallCard hall={rec.space} capacity={rec.capacity || undefined} status="available" match={rec.match || undefined} selected />}
          <div>
            {Array.isArray(data.assets) && data.assets.length > 0 && (
              <>
                <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 10 }}>Required assets</div>
                {data.assets.map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 9 }}>
                    <StatusPill status={a.status || 'available'} size="sm" />
                    <div style={{ minWidth: 0 }}>
                      <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-strong)' }}>{a.label}</span>
                      {a.note && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}> — {a.note}</span>}
                    </div>
                  </div>
                ))}
              </>
            )}
            {data.cost != null && (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', fontWeight: 600 }}>Estimated cost</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--text-strong)' }}>€{Number(data.cost).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
        {data.next && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--surface-sunken)', borderTop: '1px solid var(--border-subtle)' }}>
            <Icon name="zap" size={16} color="var(--hall-orange)" />
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', flex: 1 }}><strong style={{ color: 'var(--text-strong)' }}>Next:</strong> {data.next}</span>
            <Button variant="primary" size="sm" onClick={() => store.goTo('intake')} iconLeft={<Icon name="check" size={15} />}>Start request</Button>
          </div>
        )}
      </div>
    );
  };

  const Typing = () => (
    <Bubble><span style={{ display: 'inline-flex', gap: 4 }}>
      {[0, 1, 2].map((i) => <span key={i} style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--text-faint)', animation: `pbdot 1s ${i * 0.15}s infinite` }} />)}
    </span></Bubble>
  );

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <style>{`@keyframes pbdot{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}`}</style>
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 16 }} ref={endRef}>
        {msgs.map((m, i) => (
          m.kind === 'typing' ? <Typing key={i} />
            : m.kind === 'answer' ? <AnswerCard key={i} data={m.data} demo={m.demo} />
              : <Bubble key={i} me={m.who === 'me'}>{m.text}</Bubble>
        ))}
      </div>
      <div style={{ flex: 'none' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
          {QUESTIONS.map((q) => (
            <button key={q} onClick={() => ask(q)} style={{ padding: '7px 12px', borderRadius: 'var(--radius-pill)', cursor: 'pointer', border: '1px solid var(--border-default)', background: 'var(--surface-card)', color: 'var(--text-body)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)' }}>{q}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--surface-card)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: '8px 8px 8px 16px', boxShadow: 'var(--shadow-xs)' }}>
          <Icon name="sparkles" size={18} color="var(--tenant-accent)" />
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') ask(draft); }}
            placeholder="Ask about spaces, assets, costs or conflicts…"
            style={{ flex: 1, border: 'none', outline: 'none', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', background: 'transparent' }} />
          <Button variant="accent" size="sm" onClick={() => ask(draft)} iconRight={<Icon name="send" size={15} />}>Ask</Button>
        </div>
      </div>
    </div>
  );
}
window.CopilotScreen = CopilotScreen;
