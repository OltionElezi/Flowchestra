// WebSections.jsx — marketing site section library + shared layout helpers.
const WDS = window.PyramidBackstageDesignSystem_a16016;

const Container = ({ children, style = {} }) => (
  <div style={{ width: '100%', maxWidth: 1140, margin: '0 auto', padding: '0 24px', boxSizing: 'border-box', ...style }}>{children}</div>
);

const Eyebrow = ({ children, color = 'var(--hall-blue)' }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color }}>
    <span style={{ width: 18, height: 2, background: color }} />{children}
  </div>
);

const SectionHead = ({ eyebrow, color, title, sub, center, light }) => (
  <div style={{ maxWidth: 720, margin: center ? '0 auto' : 0, textAlign: center ? 'center' : 'left', marginBottom: 48 }}>
    {eyebrow && <Eyebrow color={color}>{eyebrow}</Eyebrow>}
    <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 700, letterSpacing: 'var(--tracking-tight)', lineHeight: 1.08, color: light ? '#fff' : 'var(--text-strong)', margin: '16px 0 0' }}>{title}</h2>
    {sub && <p style={{ fontSize: 'var(--text-lg)', lineHeight: 1.55, color: light ? 'var(--concrete-300)' : 'var(--text-body)', margin: '16px 0 0', textWrap: 'pretty' }}>{sub}</p>}
  </div>
);

window.WebUI = { Container, Eyebrow, SectionHead };

// ---------------- Problem / Before-After ----------------
function ProblemSection() {
  const before = ['Scattered email threads', 'Excel spreadsheets', 'Endless phone calls', 'WhatsApp messages', 'Institutional memory', 'Double-booked halls'];
  const after = ['One request inbox', 'AI venue matching', 'Live asset inventory', 'Auto-generated quotes', 'Conflict detection', 'Shared task plans'];
  return (
    <section id="problem" style={{ background: 'var(--surface-card)', padding: '104px 0', borderTop: '1px solid var(--border-subtle)' }}>
      <Container>
        <SectionHead center color="var(--status-conflict)" eyebrow="The problem" title="Coordination shouldn’t take a hundred messages." sub="A request as simple as “a conference for 180 next month” triggers hours of back-and-forth. Backstage replaces the fragmented tools with one source of truth." />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 24 }}>
          <div style={{ background: 'var(--surface-canvas)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 28 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--status-conflict)', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)' }}>Today</div>
            {before.map((b) => (
              <div key={b} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', color: 'var(--text-muted)', fontSize: 'var(--text-md)' }}>
                <Icon name="x" size={16} color="var(--status-conflict)" /><span style={{ textDecoration: 'line-through', textDecorationColor: 'var(--concrete-300)' }}>{b}</span>
              </div>
            ))}
          </div>
          <div style={{ width: 48, height: 48, borderRadius: 999, background: 'var(--concrete-900)', color: '#fff', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-md)' }}>
            <Icon name="arrow-right" size={22} />
          </div>
          <div style={{ background: 'var(--concrete-900)', borderRadius: 'var(--radius-lg)', padding: 28, color: '#fff' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--hall-green)', marginBottom: 18, textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)' }}>With Backstage</div>
            {after.map((a) => (
              <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', color: '#fff', fontSize: 'var(--text-md)', fontWeight: 500 }}>
                <Icon name="check" size={16} color="var(--hall-green)" strokeWidth={2.2} />{a}
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
window.ProblemSection = ProblemSection;

// ---------------- Modules / Features ----------------
function ModulesSection() {
  const mods = [
    { icon: 'sparkles', color: 'var(--hall-blue)', soft: 'var(--hall-blue-soft)', title: 'AI Event Intake', body: 'Staff or clients describe an event in plain language. Backstage extracts type, attendees, dates, layout and equipment — no forms, no emails.' },
    { icon: 'layers', color: 'var(--hall-orange)', soft: 'var(--hall-orange-soft)', title: 'Smart Space Matching', body: 'Every request is scored against your spaces for capacity, availability and equipment fit — with a confident recommendation and alternatives. Color-code spaces per venue.' },
    { icon: 'qr-code', color: 'var(--hall-green)', soft: 'var(--hall-green-soft)', title: 'Asset Tracking', body: 'Every chair, mic, table and projector is a tracked object with a QR tag. Scan to move, see live availability, and never lose count again.' },
    { icon: 'list-checks', color: 'var(--hall-yellow)', soft: 'var(--hall-yellow-soft)', title: 'Operations Planner', body: 'Approved events generate setup and teardown task lists across T-7, T-2, event day and post-event — assigned to the right teams automatically.' },
  ];
  return (
    <section id="features" style={{ background: 'var(--surface-canvas)', padding: '104px 0' }}>
      <Container>
        <SectionHead color="var(--hall-blue)" eyebrow="The platform" title="Four modules. One operating system." sub="Everything a venue needs to turn an inquiry into an event-ready plan — working together as a single source of truth, for one venue or a whole network." />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {mods.map((m) => (
            <div key={m.title} style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 28, boxShadow: 'var(--shadow-xs)' }}>
              <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: m.soft, color: m.color, display: 'grid', placeItems: 'center', marginBottom: 18 }}>
                <Icon name={m.icon} size={24} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 600, color: 'var(--text-strong)', margin: 0 }}>{m.title}</h3>
              <p style={{ fontSize: 'var(--text-md)', lineHeight: 1.55, color: 'var(--text-body)', margin: '10px 0 0', textWrap: 'pretty' }}>{m.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
window.ModulesSection = ModulesSection;

// ---------------- Halls showcase ----------------
function HallsSection() {
  const halls = [
    { name: 'Blue', color: 'var(--hall-blue)', cap: 220, tag: 'Conferences & summits' },
    { name: 'Orange', color: 'var(--hall-orange)', cap: 160, tag: 'Exhibitions & launches' },
    { name: 'Green', color: 'var(--hall-green)', cap: 120, tag: 'Workshops & community' },
    { name: 'Yellow', color: 'var(--hall-yellow)', cap: 80, tag: 'Performances & salons' },
  ];
  return (
    <section id="halls" style={{ background: 'var(--concrete-900)', padding: '104px 0' }}>
      <Container>
        <SectionHead light color="var(--hall-yellow)" eyebrow="Multi-tenant" title="Your spaces, your colors." sub="Every tenant defines its own spaces and assigns them a color. The Pyramid of Tirana maps the palette to its four halls — plus the entrances, corridors and gathering spaces events spill into." />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {halls.map((h) => (
            <div key={h.name} style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--concrete-800)', border: '1px solid var(--border-inverse)' }}>
              <div style={{ height: 120, background: h.color, display: 'flex', alignItems: 'flex-end', padding: 16 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>cap. {h.cap}</span>
              </div>
              <div style={{ padding: '18px 18px 22px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 700, color: '#fff' }}>{h.name} Hall</div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--concrete-400)', marginTop: 4 }}>{h.tag}</div>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
window.HallsSection = HallsSection;

// ---------------- How it works (workflow) ----------------
function HowSection() {
  const steps = ['Inquiry', 'Review', 'Proposal', 'Approved', 'Scheduled', 'Setup', 'Live', 'Completed'];
  return (
    <section id="how" style={{ background: 'var(--surface-card)', padding: '104px 0', borderTop: '1px solid var(--border-subtle)' }}>
      <Container>
        <SectionHead center color="var(--hall-orange)" eyebrow="The workflow" title="From inquiry to completed — one clear path." sub="Every event moves through the same transparent states, with a complete record of decisions, changes and approvals at each step." />
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0, justifyContent: 'center' }}>
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 44, height: 44, borderRadius: 999, background: i <= 3 ? 'var(--concrete-900)' : 'var(--surface-card)', border: '2px solid ' + (i <= 3 ? 'var(--concrete-900)' : 'var(--border-default)'), color: i <= 3 ? '#fff' : 'var(--text-muted)', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 600 }}>{i + 1}</div>
                <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-body)' }}>{s}</span>
              </div>
              {i < steps.length - 1 && <div style={{ flex: '1 1 18px', minWidth: 18, height: 2, background: 'var(--border-default)', margin: '0 4px', marginBottom: 26 }} />}
            </React.Fragment>
          ))}
        </div>
      </Container>
    </section>
  );
}
window.HowSection = HowSection;

// ---------------- Metrics ----------------
function MetricsSection() {
  const stats = [
    { v: '< 5 min', l: 'From request to a full proposal', i: 'clock', c: 'var(--hall-blue)' },
    { v: '100%', l: 'Of assets tracked to a location', i: 'qr-code', c: 'var(--hall-green)' },
    { v: 'Zero', l: 'Double-booked halls or equipment', i: 'shield', c: 'var(--hall-orange)' },
    { v: 'One', l: 'Source of truth for every team', i: 'layers', c: 'var(--hall-yellow)' },
  ];
  return (
    <section style={{ background: 'var(--surface-canvas)', padding: '80px 0' }}>
      <Container>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
          {stats.map((s) => (
            <div key={s.l} style={{ textAlign: 'left' }}>
              <div style={{ color: s.c, marginBottom: 12 }}><Icon name={s.i} size={24} /></div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', fontWeight: 700, color: 'var(--text-strong)', letterSpacing: 'var(--tracking-tight)' }}>{s.v}</div>
              <div style={{ fontSize: 'var(--text-md)', color: 'var(--text-body)', marginTop: 6, lineHeight: 1.4 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
window.MetricsSection = MetricsSection;

// ---------------- CEO quote ----------------
function QuoteSection() {
  return (
    <section style={{ background: 'var(--concrete-900)', padding: '104px 0' }}>
      <Container style={{ maxWidth: 880, textAlign: 'center' }}>
        <img src="../../assets/pyramid-mark.svg" width="44" height="44" alt="" style={{ marginBottom: 28 }} />
        <blockquote style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-3xl)', fontWeight: 500, lineHeight: 1.3, color: '#fff', letterSpacing: 'var(--tracking-tight)', textWrap: 'balance' }}>
          “The Pyramid has transformed from a monument of the past into a platform for the future — yet behind every event, our teams still rely on emails and spreadsheets. We’re looking for bold ideas that turn operational complexity into seamless experiences.”
        </blockquote>
        <div style={{ marginTop: 28, fontFamily: 'var(--font-sans)', fontSize: 'var(--text-md)', color: 'var(--concrete-400)' }}>
          <span style={{ color: '#fff', fontWeight: 600 }}>Pyramid of Tirana</span> · Office of the CEO
        </div>
      </Container>
    </section>
  );
}
window.QuoteSection = QuoteSection;
