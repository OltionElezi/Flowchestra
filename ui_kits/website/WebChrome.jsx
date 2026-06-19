// WebChrome.jsx — shared marketing chrome: nav (multi-page), hero, page header, CTA, footer.
const { useState: useChromeState } = React;
const CDS = window.PyramidBackstageDesignSystem_a16016;
const CC = window.WebUI.Container;

const PAGES = [
  { href: 'features.html', label: 'Features' },
  { href: 'venues.html', label: 'For venues' },
  { href: 'pricing.html', label: 'Pricing' },
  { href: 'contact.html', label: 'Contact' },
];

function SiteNav({ current }) {
  const { Button } = CDS;
  const [open, setOpen] = useChromeState(false);
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(247,246,243,0.85)', backdropFilter: 'saturate(180%) blur(12px)', WebkitBackdropFilter: 'saturate(180%) blur(12px)', borderBottom: '1px solid var(--border-subtle)' }}>
      <CC style={{ display: 'flex', alignItems: 'center', gap: 20, height: 66 }}>
        <a href="index.html" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src="../../assets/flowchestra-mark.svg" width="28" height="28" alt="Flowchestra" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>Flowchestra</span>
        </a>
        <nav style={{ display: 'flex', gap: 2, marginLeft: 18 }} className="site-desktop-nav">
          {PAGES.map((l) => (
            <a key={l.href} href={l.href} style={{ padding: '8px 12px', borderRadius: 'var(--radius-sm)', textDecoration: 'none', color: current === l.href ? 'var(--brand-600)' : 'var(--text-body)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', fontWeight: current === l.href ? 600 : 500 }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface-sunken)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>{l.label}</a>
          ))}
        </nav>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }} className="site-desktop-nav">
          <a href="../backstage/index.html" style={{ textDecoration: 'none' }}><Button variant="ghost" size="sm">Open console</Button></a>
          <a href="signup.html" style={{ textDecoration: 'none' }}><Button variant="primary" size="sm">Start free</Button></a>
        </div>
        <button className="site-burger" onClick={() => setOpen(o => !o)} aria-label="Menu" style={{ marginLeft: 'auto', display: 'none', border: '1px solid var(--border-subtle)', background: 'var(--surface-card)', width: 40, height: 40, borderRadius: 'var(--radius-sm)', placeItems: 'center', cursor: 'pointer', color: 'var(--text-strong)' }}>
          <Icon name={open ? 'x' : 'menu'} size={20} />
        </button>
      </CC>
      {open && (
        <div style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--surface-card)', padding: '12px 24px 20px' }}>
          {PAGES.map((l) => (
            <a key={l.href} href={l.href} style={{ display: 'block', padding: '12px 0', textDecoration: 'none', color: 'var(--text-strong)', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-lg)', fontWeight: 500, borderBottom: '1px solid var(--border-subtle)' }}>{l.label}</a>
          ))}
          <a href="signup.html" style={{ textDecoration: 'none' }}><Button variant="primary" full style={{ marginTop: 16 }}>Start free</Button></a>
        </div>
      )}
    </header>
  );
}
window.SiteNav = SiteNav;

// Inner-page header (features/pricing/venues/contact)
function PageHeader({ eyebrow, title, sub }) {
  return (
    <section style={{ background: 'var(--surface-canvas)', padding: '72px 0 56px', borderBottom: '1px solid var(--border-subtle)' }}>
      <CC style={{ maxWidth: 820, textAlign: 'center' }}>
        {eyebrow && <window.WebUI.Eyebrow color="var(--brand-600)">{eyebrow}</window.WebUI.Eyebrow>}
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-5xl)', fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.03em', color: 'var(--text-strong)', margin: '16px 0 0', textWrap: 'balance' }}>{title}</h1>
        {sub && <p style={{ fontSize: 'var(--text-xl)', lineHeight: 1.5, color: 'var(--text-body)', margin: '18px auto 0', maxWidth: 620, textWrap: 'pretty' }}>{sub}</p>}
      </CC>
    </section>
  );
}
window.PageHeader = PageHeader;

function Hero() {
  const { Button, ReadinessMeter, StatusPill, Badge } = CDS;
  return (
    <section id="top" style={{ background: 'var(--surface-canvas)', padding: '88px 0 96px', position: 'relative', overflow: 'hidden' }}>
      <CC style={{ display: 'grid', gridTemplateColumns: '1.05fr 0.95fr', gap: 56, alignItems: 'center' }} className="hero-grid">
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 'var(--radius-pill)', background: 'var(--brand-soft)', border: '1px solid #ddd2fb', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--brand-ink)', marginBottom: 22 }}>
            <Icon name="layers" size={14} /> Multi-tenant Event Operations OS
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-5xl)', fontWeight: 700, lineHeight: 1.02, letterSpacing: '-0.03em', color: 'var(--text-strong)', margin: 0, textWrap: 'balance' }}>
            Every venue’s back-of-house, orchestrated.
          </h1>
          <p style={{ fontSize: 'var(--text-xl)', lineHeight: 1.5, color: 'var(--text-body)', margin: '22px 0 0', maxWidth: 540, textWrap: 'pretty' }}>
            Flowchestra turns any event request into an operational plan in minutes — AI intake, smart space matching, live asset tracking and automated operations. One platform for every venue you run.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap' }}>
            <a href="contact.html" style={{ textDecoration: 'none' }}><Button variant="primary" size="lg" iconRight={<Icon name="arrow-right" size={18} />}>Book a demo</Button></a>
            <a href="features.html" style={{ textDecoration: 'none' }}><Button variant="secondary" size="lg" iconLeft={<Icon name="sparkles" size={18} />}>See the platform</Button></a>
          </div>
          <div style={{ marginTop: 24, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Trusted by the Pyramid of Tirana · AADF Challenge 2026</div>
        </div>

        {/* Product preview (tenant-themed: Pyramid) */}
        <div style={{ position: 'relative' }} data-tenant="pyramid">
          <div style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-lg)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', background: 'var(--concrete-900)' }}>
              <span style={{ width: 22, height: 22, borderRadius: 'var(--radius-xs)', background: 'var(--tenant-accent)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12 }}>P</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)', fontWeight: 600, color: '#fff' }}>Pyramid of Tirana</span>
              <span style={{ marginLeft: 'auto', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--concrete-400)' }}>Mission Control</span>
            </div>
            <div style={{ padding: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8, marginBottom: 16 }}>
                {[['Blue', 'reserved'], ['Orange', 'setup'], ['Green', 'pending'], ['Yellow', 'available']].map(([h, s]) => (
                  <div key={h} style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                    <div style={{ height: 6, background: `var(--hall-${h.toLowerCase()})` }} />
                    <div style={{ padding: '8px 8px 10px' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-strong)' }}>{h}</div>
                      <div style={{ marginTop: 6 }}><StatusPill status={s} size="sm" /></div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'var(--surface-canvas)', borderRadius: 'var(--radius-md)', padding: 14 }}>
                <ReadinessMeter value={95} label="Event ready" size={72} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--text-strong)' }}>Startup Conference ’26</div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', marginTop: 3 }}>Blue Hall · 180 pax · €1,150</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}><Badge tone="blue">180 chairs</Badge><Badge tone="neutral">3 mics</Badge></div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ position: 'absolute', bottom: -18, left: -18, background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-md)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', background: 'var(--status-conflict-soft)', color: 'var(--status-conflict)', display: 'grid', placeItems: 'center' }}><Icon name="alert-triangle" size={16} /></span>
            <div>
              <div style={{ fontSize: 'var(--text-2xs)', fontWeight: 700, color: 'var(--text-strong)' }}>Conflict resolved</div>
              <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>50 chairs ← Orange Hall</div>
            </div>
          </div>
        </div>
      </CC>
    </section>
  );
}
window.Hero = Hero;

function TrustBar() {
  const items = [['1', 'platform'], ['∞', 'venues'], ['250+', 'assets / tenant'], ['8-state', 'workflow']];
  return (
    <section style={{ background: 'var(--surface-card)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', padding: '28px 0' }}>
      <CC style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600, alignSelf: 'center' }}>One operating system for every venue</span>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
          {items.map(([v, l]) => (
            <div key={l} style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--text-strong)' }}>{v}</span>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>{l}</span>
            </div>
          ))}
        </div>
      </CC>
    </section>
  );
}
window.TrustBar = TrustBar;

function CtaSection() {
  const { Button } = CDS;
  return (
    <section id="cta" style={{ background: 'var(--brand-600)', padding: '96px 0' }}>
      <CC style={{ textAlign: 'center', maxWidth: 760 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 700, lineHeight: 1.1, color: '#fff', margin: 0, letterSpacing: 'var(--tracking-tight)', textWrap: 'balance' }}>
          Turn operational complexity into seamless experiences.
        </h2>
        <p style={{ fontSize: 'var(--text-lg)', color: 'rgba(255,255,255,0.85)', margin: '18px 0 0' }}>See Flowchestra run a real event request, end to end, in under five minutes.</p>
        <form onSubmit={(e) => e.preventDefault()} style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 30, flexWrap: 'wrap' }}>
          <input type="email" required placeholder="you@venue.com" style={{ width: 300, maxWidth: '100%', height: 48, padding: '0 16px', borderRadius: 'var(--radius-sm)', border: 'none', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', outline: 'none' }} />
          <Button variant="primary" size="lg" type="submit" style={{ background: 'var(--concrete-900)', borderColor: 'var(--concrete-900)' }} iconRight={<Icon name="arrow-right" size={18} />}>Book a demo</Button>
        </form>
      </CC>
    </section>
  );
}
window.CtaSection = CtaSection;

function SiteFooter() {
  const cols = [
    ['Product', [['Features', 'features.html'], ['For venues', 'venues.html'], ['Pricing', 'pricing.html'], ['Open console', '../backstage/index.html'], ['Mobile app', '../mobile/index.html']]],
    ['Company', [['About', 'venues.html'], ['AADF Challenge', 'index.html'], ['Book an event (demo)', 'book.html'], ['Contact', 'contact.html']]],
    ['Resources', [['Documentation', 'features.html'], ['Security', 'features.html'], ['Status', '#'], ['Privacy', '#']]],
  ];
  return (
    <footer style={{ background: 'var(--concrete-950)', color: 'var(--concrete-400)', paddingTop: 64 }}>
      <CC>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: 32, paddingBottom: 48 }} className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <img src="../../assets/flowchestra-mark.svg" width="26" height="26" alt="" style={{ filter: 'brightness(2.4)' }} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)', color: '#fff' }}>Flowchestra</span>
            </div>
            <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.6, maxWidth: 280, margin: 0 }}>The multi-tenant event-operations OS. Orchestrating the invisible work behind every event.</p>
          </div>
          {cols.map(([title, links]) => (
            <div key={title}>
              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--concrete-500)', fontWeight: 600, marginBottom: 14 }}>{title}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {links.map(([l, href]) => <a key={l} href={href} style={{ color: 'var(--concrete-300)', textDecoration: 'none', fontSize: 'var(--text-sm)' }}>{l}</a>)}
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', borderRadius: 'var(--radius-sm)', overflow: 'hidden', marginBottom: 28 }}>
          {['blue', 'orange', 'green', 'yellow'].map((c) => <div key={c} style={{ flex: 1, height: 5, background: `var(--hall-${c})` }} />)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingBottom: 32, fontSize: 'var(--text-xs)', color: 'var(--concrete-500)', fontFamily: 'var(--font-mono)' }}>
          <span>© 2026 Flowchestra · Tirana, Albania</span>
          <span>flow + orchestra — orchestrating every event.</span>
        </div>
      </CC>
    </footer>
  );
}
window.SiteFooter = SiteFooter;
