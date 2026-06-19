// SignupFlow.jsx — create-a-workspace onboarding (platform-branded).
function SignupFlow() {
  const { useState } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const { Button, Input, Select, Badge } = DS;

  const STEPS = ['Workspace', 'Spaces', 'Team', 'Done'];
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const COLORS = ['blue', 'orange', 'green', 'yellow'];
  const [spaces, setSpaces] = useState([{ n: 'Main Hall', cap: '200', c: 'blue' }]);
  const [invites, setInvites] = useState([{ email: '', role: 'ops' }]);

  const addSpace = () => setSpaces((s) => [...s, { n: '', cap: '', c: COLORS[s.length % 4] }]);
  const setSpace = (i, k, v) => setSpaces((s) => s.map((x, j) => j === i ? { ...x, [k]: v } : x));
  const addInvite = () => setInvites((s) => [...s, { email: '', role: 'crew' }]);
  const setInvite = (i, k, v) => setInvites((s) => s.map((x, j) => j === i ? { ...x, [k]: v } : x));

  const card = { background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-md)', padding: 28 };
  const fieldLabel = { fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-body)', marginBottom: 6 };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-canvas)', fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column' }}>
      <header style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--surface-card)' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <a href="index.html" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src="../../assets/flowchestra-mark.svg" width="26" height="26" alt="" />
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>Flowchestra</span>
          </a>
          <span style={{ marginLeft: 'auto', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Free single-space pilot · no card required</span>
        </div>
      </header>

      <main style={{ flex: 1, width: '100%', maxWidth: 620, margin: '0 auto', padding: '40px 24px 64px', boxSizing: 'border-box' }}>
        {/* Stepper */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28 }}>
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 26, height: 26, borderRadius: 999, display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, background: i <= step ? 'var(--brand-600)' : 'var(--concrete-200)', color: i <= step ? '#fff' : 'var(--text-muted)' }}>{i < step ? '✓' : i + 1}</span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: i <= step ? 'var(--text-strong)' : 'var(--text-muted)' }}>{s}</span>
              </div>
              {i < STEPS.length - 1 && <div style={{ flex: 1, height: 2, background: i < step ? 'var(--brand-600)' : 'var(--border-default)', margin: '0 10px' }} />}
            </React.Fragment>
          ))}
        </div>

        {step === 0 && (
          <div style={card}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', margin: '0 0 6px', letterSpacing: 'var(--tracking-tight)' }}>Create your workspace</h1>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', margin: '0 0 22px' }}>Your venue gets its own secure, isolated Flowchestra workspace.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Input label="Venue / organisation name" placeholder="e.g. Pyramid of Tirana" value={name} onChange={(e) => setName(e.target.value)} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Select label="Venue type" options={['Cultural centre', 'Conference venue', 'Theatre / opera', 'Exhibition hall', 'Multi-venue network']} />
                <Select label="Country" options={['Albania', 'Kosovo', 'North Macedonia', 'Italy', 'Other']} />
              </div>
            </div>
            <Button variant="primary" full style={{ marginTop: 24 }} onClick={() => setStep(1)} iconRight={<Icon name="arrow-right" size={16} />}>Continue</Button>
          </div>
        )}

        {step === 1 && (
          <div style={card}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', margin: '0 0 6px', letterSpacing: 'var(--tracking-tight)' }}>Add your spaces</h1>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', margin: '0 0 22px' }}>Define the rooms, halls or areas you run events in. Color-code them — you can add more later.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {spaces.map((sp, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 90px auto', gap: 10, alignItems: 'end' }}>
                  <div><div style={fieldLabel}>Space name</div><input value={sp.n} onChange={(e) => setSpace(i, 'n', e.target.value)} placeholder="Blue Hall" style={inp} /></div>
                  <div><div style={fieldLabel}>Capacity</div><input value={sp.cap} onChange={(e) => setSpace(i, 'cap', e.target.value)} placeholder="220" style={inp} /></div>
                  <div style={{ display: 'flex', gap: 5, paddingBottom: 9 }}>
                    {COLORS.map((c) => (
                      <span key={c} onClick={() => setSpace(i, 'c', c)} style={{ width: 22, height: 22, borderRadius: 'var(--radius-xs)', background: `var(--hall-${c})`, cursor: 'pointer', boxShadow: sp.c === c ? '0 0 0 2px var(--surface-card), 0 0 0 4px var(--concrete-900)' : 'none' }} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={addSpace} style={addBtn}><Icon name="plus" size={15} /> Add another space</button>
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <Button variant="secondary" onClick={() => setStep(0)}>Back</Button>
              <Button variant="primary" full onClick={() => setStep(2)} iconRight={<Icon name="arrow-right" size={16} />}>Continue</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={card}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', margin: '0 0 6px', letterSpacing: 'var(--tracking-tight)' }}>Invite your team</h1>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', margin: '0 0 22px' }}>Assign roles now or skip — you can manage everyone from Settings later.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {invites.map((iv, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 130px', gap: 10 }}>
                  <input value={iv.email} onChange={(e) => setInvite(i, 'email', e.target.value)} placeholder="colleague@venue.com" style={inp} />
                  <select value={iv.role} onChange={(e) => setInvite(i, 'role', e.target.value)} style={{ ...inp, cursor: 'pointer' }}>
                    {['admin', 'ops', 'crew', 'viewer'].map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button onClick={addInvite} style={addBtn}><Icon name="plus" size={15} /> Add another teammate</button>
            <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
              <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
              <Button variant="primary" full onClick={() => setStep(3)} iconRight={<Icon name="check" size={16} />}>Create workspace</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ ...card, textAlign: 'center', padding: '48px 28px' }}>
            <Icon name="check-circle" size={48} color="var(--hall-green)" style={{ margin: '0 auto 16px' }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)', margin: 0, letterSpacing: 'var(--tracking-tight)' }}>{name || 'Your venue'} is ready.</h1>
            <p style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', margin: '12px auto 0', maxWidth: 380, lineHeight: 1.5 }}>Your workspace is live with {spaces.filter(s => s.n).length || 1} space(s). Open the console and submit your first event request.</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12, flexWrap: 'wrap' }}>
              <Badge tone="green">Free pilot active</Badge><Badge tone="neutral">Isolated &amp; secure</Badge>
            </div>
            <a href="../backstage/index.html" style={{ textDecoration: 'none', display: 'inline-block', marginTop: 24 }}><Button variant="primary" size="lg" iconRight={<Icon name="arrow-right" size={18} />}>Open your console</Button></a>
          </div>
        )}
      </main>
    </div>
  );
}
const inp = { width: '100%', height: 38, padding: '0 12px', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', background: 'var(--surface-card)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', outline: 'none', boxSizing: 'border-box' };
const addBtn = { display: 'inline-flex', alignItems: 'center', gap: 7, marginTop: 12, padding: '8px 12px', border: '1px dashed var(--border-strong)', background: 'transparent', borderRadius: 'var(--radius-sm)', color: 'var(--text-body)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, cursor: 'pointer' };
window.SignupFlow = SignupFlow;
