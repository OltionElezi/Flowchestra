// WebExtras.jsx — interactive demo, plans, FAQ.
const { useState } = React;
const XDS = window.PyramidBackstageDesignSystem_a16016;
const { Container } = window.WebUI;

// ---------------- Interactive "Ask Backstage" demo ----------------
function DemoSection() {
  const { Button, HallCard, StatusPill } = XDS;
  const [q, setQ] = useState('Can we host a startup conference for 220 people next Friday?');
  const [answered, setAnswered] = useState(true);
  const ask = () => { setAnswered(false); setTimeout(() => setAnswered(true), 700); };
  return (
    <section id="demo" style={{ background: 'var(--surface-card)', padding: '104px 0', borderTop: '1px solid var(--border-subtle)' }}>
      <Container>
        <window.WebUI.SectionHead center color="var(--hall-blue)" eyebrow="Copilot" title="“Can we make this happen?” — answered instantly." sub="Flowchestra’s copilot reads the whole operation in real time. Try the question every venue team asks." />
        <div style={{ maxWidth: 860, margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--surface-card)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)', padding: '8px 8px 8px 16px', boxShadow: 'var(--shadow-sm)' }}>
            <Icon name="sparkles" size={20} color="var(--hall-blue)" />
            <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') ask(); }}
              style={{ flex: 1, border: 'none', outline: 'none', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', background: 'transparent' }} />
            <Button variant="accent" onClick={ask} iconRight={<Icon name="arrow-right" size={16} />}>Ask</Button>
          </div>
          {answered && (
            <div style={{ marginTop: 16, background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', background: 'var(--status-available-soft)', borderBottom: '1px solid var(--border-subtle)' }}>
                <Icon name="check-circle" size={22} color="var(--status-available)" />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--hall-green-ink)' }}>Yes — Orange Hall can host this.</div>
                  <div style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', marginTop: 2 }}>Blue Hall is booked Friday. Orange Hall fits 220 and is free.</div>
                </div>
              </div>
              <div style={{ padding: 20, display: 'grid', gridTemplateColumns: '200px 1fr', gap: 20 }}>
                <HallCard hall="Orange" capacity={240} status="available" match={88} selected />
                <div>
                  {[['220 chairs', 'pending', '190 free · relocate 30 from Green Hall'], ['4 microphones', 'available', 'in AV cabinet'], ['1 projector + screen', 'available', 'ready']].map(([k, s, n]) => (
                    <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 11 }}>
                      <StatusPill status={s} size="sm" />
                      <span style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>{k}</span>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>— {n}</span>
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border-subtle)' }}>
                    <span style={{ fontSize: 'var(--text-md)', color: 'var(--text-muted)', fontWeight: 600 }}>Estimated cost</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)' }}>€1,450</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
window.DemoSection = DemoSection;

// ---------------- Plans ----------------
function PricingSection() {
  const { Button, Badge } = XDS;
  const tiers = [
    { name: 'Single Space', price: 'Free', period: 'pilot', desc: 'Run one space end-to-end. Perfect to prove the workflow.', feats: ['1 space', 'AI intake & matching', 'Asset inventory', 'Up to 3 staff'], cta: 'Start free', variant: 'secondary', href: 'signup.html' },
    { name: 'Venue', price: '€390', period: '/ month', desc: 'All your spaces, shared inventory and conflict detection.', feats: ['Unlimited spaces + in-between areas', 'Live conflict detection', 'QR asset tracking', 'Auto proposals & PDF quotes', 'Unlimited staff'], cta: 'Start free trial', variant: 'accent', featured: true, href: 'signup.html' },
    { name: 'Network', price: 'Custom', period: '', desc: 'For operators running multiple venues as one network.', feats: ['Everything in Venue', 'Multiple venues / tenants', 'Custom workflows & approvals', 'SSO & audit log', 'Priority support'], cta: 'Talk to us', variant: 'secondary', href: 'contact.html' },
  ];
  return (
    <section id="pricing" style={{ background: 'var(--surface-canvas)', padding: '104px 0' }}>
      <Container>
        <window.WebUI.SectionHead center color="var(--hall-green)" eyebrow="Plans" title="Start with one space. Scale to a whole network." sub="Transparent plans that grow with your programming — no per-event fees, no lock-in." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 20, alignItems: 'start' }}>
          {tiers.map((t) => (
            <div key={t.name} style={{ background: 'var(--surface-card)', border: t.featured ? '2px solid var(--hall-blue)' : '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: t.featured ? 'var(--shadow-lg)' : 'var(--shadow-xs)', position: 'relative' }}>
              {t.featured && <div style={{ position: 'absolute', top: -12, left: 28 }}><Badge tone="blue" solid>Most popular</Badge></div>}
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>{t.name}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, margin: '12px 0 6px' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>{t.price}</span>
                <span style={{ fontSize: 'var(--text-md)', color: 'var(--text-muted)' }}>{t.period}</span>
              </div>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-body)', lineHeight: 1.5, margin: '0 0 18px', minHeight: 40 }}>{t.desc}</p>
              <a href={t.href || 'contact.html'} style={{ textDecoration: 'none', display: 'block' }}><Button variant={t.variant} full>{t.cta}</Button></a>
              <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 11 }}>
                {t.feats.map((f) => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>
                    <Icon name="check" size={16} color="var(--hall-green)" strokeWidth={2.2} />{f}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
window.PricingSection = PricingSection;

// ---------------- FAQ ----------------
function FaqSection() {
  const qs = [
    { q: 'How does the AI understand an event request?', a: 'Staff or clients type a plain-language request. Backstage extracts the event type, attendee count, dates, duration, layout and equipment automatically — then matches it to a hall. No structured forms required.' },
    { q: 'How are assets tracked?', a: 'Every chair, table, microphone, screen and projector is a tracked object with a QR sticker. Staff scan to move an asset between spaces, and the system updates location and availability in real time.' },
    { q: 'What happens when there’s a conflict?', a: 'Backstage continuously checks for venue, equipment and staff conflicts. If 8 microphones are requested but only 6 are free, or a hall is double-booked, it flags the gap and suggests a fix — like relocating chairs from another hall.' },
    { q: 'Is it usable by non-technical staff?', a: 'Yes. The copilot answers questions in plain language (“Can we host 220 people next Friday?”), and the mobile app lets floor staff scan, check tasks and read alerts without any training.' },
    { q: 'Does it scale as the Pyramid grows?', a: 'The platform handles multiple simultaneous events, shared assets across venues and frequent last-minute changes — and the Multi-venue plan extends the same operating system to a network of cultural spaces.' },
  ];
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" style={{ background: 'var(--surface-card)', padding: '104px 0', borderTop: '1px solid var(--border-subtle)' }}>
      <Container style={{ maxWidth: 820 }}>
        <window.WebUI.SectionHead center color="var(--hall-blue)" eyebrow="FAQ" title="Questions, answered." />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {qs.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={i} style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: isOpen ? 'var(--surface-canvas)' : 'var(--surface-card)' }}>
                <button onClick={() => setOpen(isOpen ? -1 : i)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left' }}>
                  <span style={{ flex: 1, fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>{item.q}</span>
                  <span style={{ color: 'var(--text-muted)', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform var(--dur-base) var(--ease-standard)' }}><Icon name="chevron-down" size={20} /></span>
                </button>
                {isOpen && <div style={{ padding: '0 20px 20px', fontSize: 'var(--text-md)', lineHeight: 1.6, color: 'var(--text-body)', textWrap: 'pretty' }}>{item.a}</div>}
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
window.FaqSection = FaqSection;

// ---------------- Multi-tenant explainer (venues page) ----------------
function TenancySection() {
  const tenants = [
    { initial: 'P', name: 'Pyramid of Tirana', detail: '4 halls · 250 assets', scope: 'pyramid' },
    { initial: 'A', name: 'Amphitheatre Co.', detail: '1 stage · 120 assets', scope: 'amphitheatre' },
    { initial: 'O', name: 'Opera House', detail: '3 venues · 900 assets', scope: 'opera' },
  ];
  return (
    <section style={{ background: 'var(--surface-canvas)', padding: '104px 0' }}>
      <Container>
        <window.WebUI.SectionHead center color="var(--brand-600)" eyebrow="One platform, many venues" title="Each venue gets its own secure workspace." sub="Isolated data, its own team and roles, its own spaces and branding — all on one platform. Switch between workspaces in a click; nothing ever crosses between tenants." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
          {tenants.map((t) => (
            <div key={t.scope} data-tenant={t.scope} style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-xs)' }}>
              <div style={{ height: 6, background: 'var(--tenant-accent)' }} />
              <div style={{ padding: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <span style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>{t.initial}</span>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-strong)' }}>{t.name}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{t.detail}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                  {['Isolated data (row-level security)', 'Own team, roles & permissions', 'Own spaces & brand accent'].map((f) => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>
                      <Icon name="check" size={15} color="var(--tenant-accent)" strokeWidth={2.2} />{f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
window.TenancySection = TenancySection;

// ---------------- Contact ----------------
function ContactSection() {
  const { Button, Input } = XDS;
  const [sent, setSent] = useState(false);
  return (
    <section style={{ background: 'var(--surface-card)', padding: '80px 0' }}>
      <Container style={{ maxWidth: 980 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' }}>
          <div>
            <window.WebUI.Eyebrow color="var(--brand-600)">Get started</window.WebUI.Eyebrow>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)', margin: '16px 0 0' }}>Book a demo or start a free pilot.</h2>
            <p style={{ fontSize: 'var(--text-lg)', lineHeight: 1.55, color: 'var(--text-body)', margin: '16px 0 24px', textWrap: 'pretty' }}>Tell us about your venue and we’ll show Flowchestra running a real event request, end to end.</p>
            {[['mail', 'hello@flowchestra.com'], ['map-pin', 'Tirana, Albania'], ['message-square', 'Or open the live console demo']].map(([i, t]) => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', color: 'var(--text-body)', fontSize: 'var(--text-md)' }}>
                <span style={{ color: 'var(--brand-600)' }}><Icon name={i} size={18} /></span>{t}
              </div>
            ))}
          </div>
          <div style={{ background: 'var(--surface-canvas)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 24, boxShadow: 'var(--shadow-xs)' }}>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '40px 12px' }}>
                <Icon name="check-circle" size={40} color="var(--hall-green)" style={{ margin: '0 auto 14px' }} />
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--text-strong)' }}>Thanks — we’ll be in touch.</div>
                <div style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', marginTop: 6 }}>A Flowchestra specialist will reach out within one business day.</div>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Input label="Your name" placeholder="Elira Hoxha" required />
                  <Input label="Venue" placeholder="Pyramid of Tirana" required />
                </div>
                <Input label="Work email" type="email" placeholder="you@venue.com" required />
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-body)', marginBottom: 6 }}>How can we help?</div>
                  <textarea rows={3} placeholder="We run ~40 events a year across 4 spaces…" style={{ width: '100%', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', padding: 12, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--text-strong)', resize: 'vertical', boxSizing: 'border-box', outline: 'none' }} />
                </div>
                <Button variant="primary" full type="submit" iconRight={<Icon name="arrow-right" size={16} />}>Request a demo</Button>
              </form>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
window.ContactSection = ContactSection;
