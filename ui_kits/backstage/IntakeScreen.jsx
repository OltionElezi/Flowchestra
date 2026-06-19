// IntakeScreen.jsx — AI request intake → venue match → quote → reserve.
function IntakeScreen({ store }) {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, Input, Select, HallCard, StatusPill, Badge } = DS;
  const { goTo, inventory, setInventory, events, setEvents } = store;

  const [text, setText] = useState('I want to organize a startup conference for 180 people on October 15, 09:00–17:00. We need a stage, a projector and 3 microphones.');
  const [step, setStep] = useState(0); // 0 input, 1 parsing, 2 parsed+match, 3 quoted, 4 done
  const [hall, setHall] = useState('Blue');

  const parse = () => {
    setStep(1);
    setTimeout(() => setStep(2), 900);
  };

  const parsed = {
    type: 'Conference', attendees: 180, date: '15 Oct 2026', duration: '8h',
    needs: ['Stage', 'Projector ×1', 'Microphones ×3', 'Chairs ×180', 'Registration desk'],
  };
  const matches = { Blue: 92, Orange: 74, Green: 58, Yellow: 41 };
  const caps = { Blue: 220, Orange: 160, Green: 120, Yellow: 80 };
  const quote = [
    { k: 'Venue — Blue Hall (8h)', v: 800 },
    { k: 'AV package (projector + 3 mics + stage)', v: 200 },
    { k: 'Staffing — 4 crew', v: 150 },
    { k: 'Cleaning & teardown', v: 100 },
  ];
  const total = quote.reduce((s, x) => s + x.v, 0);

  const approve = () => {
    setInventory({
      ...inventory,
      chairs: { ...inventory.chairs, reserved: Math.min(inventory.chairs.total, inventory.chairs.reserved + 180) },
      mics: { ...inventory.mics, reserved: Math.min(inventory.mics.total, inventory.mics.reserved + 3) },
      projectors: { ...inventory.projectors, reserved: Math.min(inventory.projectors.total, inventory.projectors.reserved + 1) },
    });
    setEvents([{ id: 'EVT-207', name: 'Startup Conference ’26', hall, date: '15 Oct', status: 'reserved', attendees: 180, readiness: 78 }, ...events]);
    setStep(4);
  };

  const Step = ({ n, title, children, active }) => (
    <div style={{ display: 'flex', gap: 16, opacity: active ? 1 : 0.4, transition: 'opacity var(--dur-slow)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 'none' }}>
        <div style={{ width: 30, height: 30, borderRadius: 999, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600, background: active ? 'var(--concrete-900)' : 'var(--concrete-200)', color: active ? '#fff' : 'var(--text-muted)' }}>{n}</div>
        <div style={{ width: 2, flex: 1, background: 'var(--border-subtle)', marginTop: 6 }} />
      </div>
      <div style={{ flex: 1, paddingBottom: 28 }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)', marginBottom: 12 }}>{title}</div>
        {children}
      </div>
    </div>
  );

  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-xs)' };

  return (
    <div style={{ maxWidth: 880, margin: '0 auto' }}>
      <Step n={1} title="Describe the event" active>
        <div style={{ ...card, padding: 18 }}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} style={{
            width: '100%', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 12,
            fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', resize: 'vertical', boxSizing: 'border-box', outline: 'none',
          }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>No forms, no emails — just describe it.</span>
            <Button variant="accent" iconLeft={<Icon name="sparkles" size={16} />} onClick={parse}>
              {step === 1 ? 'Reading…' : 'Parse with AI'}
            </Button>
          </div>
        </div>
      </Step>

      <Step n={2} title="Backstage understood" active={step >= 2}>
        {step >= 2 && (
          <div style={{ ...card, padding: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 16 }}>
              {[['Type', parsed.type], ['Attendees', parsed.attendees], ['Date', parsed.date], ['Duration', parsed.duration]].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>{k}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--text-strong)', marginTop: 4 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {parsed.needs.map((n) => <Badge key={n} tone="blue">{n}</Badge>)}
            </div>
          </div>
        )}
      </Step>

      <Step n={3} title="Recommended hall" active={step >= 2}>
        {step >= 2 && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
              {['Blue', 'Orange', 'Green', 'Yellow'].map((h) => (
                <HallCard key={h} hall={h} capacity={caps[h]} status={h === 'Yellow' ? 'available' : h === 'Orange' ? 'available' : 'available'} match={matches[h]} selected={hall === h} onClick={() => setHall(h)} />
              ))}
            </div>
            <div style={{ marginTop: 12, fontSize: 'var(--text-sm)', color: 'var(--text-body)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="check" size={16} color="var(--hall-green)" />
              {hall} Hall fits 180 in theater layout with {caps[hall] - 180} seats to spare. Available 15 Oct.
              {step < 3 && <Button variant="primary" size="sm" style={{ marginLeft: 'auto' }} onClick={() => setStep(3)} iconLeft={<Icon name="file-text" size={15} />}>Generate proposal</Button>}
            </div>
          </div>
        )}
      </Step>

      <Step n={4} title="Proposal & assets" active={step >= 3}>
        {step >= 3 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, alignItems: 'start' }}>
            <div style={{ ...card, padding: 18 }}>
              {quote.map((q) => (
                <div key={q.k} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: 'var(--text-md)', color: 'var(--text-body)' }}>
                  <span>{q.k}</span><span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-strong)' }}>€{q.v}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-xl)', color: 'var(--text-strong)' }}>
                <span>Total</span><span style={{ fontFamily: 'var(--font-mono)' }}>€{total.toLocaleString()}</span>
              </div>
            </div>
            <div style={{ ...card, padding: 18 }}>
              <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, marginBottom: 12 }}>To reserve</div>
              {[['180 chairs', 'available'], ['3 microphones', 'available'], ['1 projector', 'available'], ['Stage modules', 'available']].map(([k, s]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-strong)' }}>{k}</span>
                  <StatusPill status={s} size="sm" />
                </div>
              ))}
              {step < 4
                ? <Button variant="primary" full style={{ marginTop: 6 }} onClick={approve} iconLeft={<Icon name="check" size={16} />}>Approve &amp; reserve</Button>
                : <div style={{ marginTop: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--hall-green-ink)', fontWeight: 600, fontSize: 'var(--text-sm)', marginBottom: 10 }}><Icon name="check" size={16} color="var(--hall-green)" />Reserved & scheduled</div>
                    <Button variant="accent" full onClick={() => goTo('planner')} iconRight={<Icon name="arrow-right" size={16} />}>View operations plan</Button>
                  </div>}
            </div>
          </div>
        )}
      </Step>
    </div>
  );
}
window.IntakeScreen = IntakeScreen;
