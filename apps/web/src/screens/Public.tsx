/**
 * Public entry — a presentation landing page (what you can achieve) plus sign-in and
 * the free self-serve "register your venue" flow. Shown until a user signs in.
 */
import { useState } from 'react';
import { Login } from './Login';
import { Register } from './Register';
import { ResetPassword } from './ResetPassword';
import { Button } from '../components/ui';

const FEATURES: [string, string][] = [
  ['AI request intake', 'Describe an event in plain language — Flowchestra extracts type, attendees, date and equipment.'],
  ['Smart space matching', 'Every request is scored against your spaces by capacity, availability and fit.'],
  ['Instant quotes', 'Venue, AV, staffing and cleaning become a branded proposal in seconds.'],
  ['Live asset tracking', 'Chairs, tables, mics and screens are tracked objects — reserving decrements availability.'],
  ['Conflict detection', 'Double-booked spaces and over-committed assets are caught before they bite.'],
  ['Operations planner', 'Approved events auto-generate T-7 / T-2 / event-day / post task lists by team.'],
  ['Copilot chat', 'Ask "can we host 220 next Friday?" and get a grounded, instant answer.'],
  ['Your own workspace', 'Every business gets isolated data, its own team and branding — secure by design.'],
];
const STEPS: [string, string][] = [
  ['1', 'Register your venue and describe your building — the AI sets up your spaces.'],
  ['2', 'Capture a request; get a matched space, a quote and reserved assets in minutes.'],
  ['3', 'Run the auto-generated operational plan from inquiry to a flawless event.'],
];

export function Public() {
  const [view, setView] = useState<'landing' | 'login' | 'register' | 'reset'>('landing');

  if (view === 'login') return <Login onRegister={() => setView('register')} onHome={() => setView('landing')} onReset={() => setView('reset')} />;
  if (view === 'register') return <Register onLogin={() => setView('login')} onHome={() => setView('landing')} />;
  if (view === 'reset') return <ResetPassword onLogin={() => setView('login')} onHome={() => setView('landing')} />;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface-canvas)', color: 'var(--text-strong)' }}>
      {/* Top bar */}
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '18px 28px', maxWidth: 1100, margin: '0 auto' }}>
        <span style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-display)', fontWeight: 700 }}>F</span>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>Flowchestra</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
          <button onClick={() => setView('login')} style={{ border: '1px solid var(--border-default)', background: 'var(--surface-card)', color: 'var(--text-body)', borderRadius: 'var(--radius-sm)', padding: '8px 14px', cursor: 'pointer', fontWeight: 600, fontSize: 'var(--text-sm)' }}>Sign in</button>
          <Button onClick={() => setView('register')}>Register your venue</Button>
        </div>
      </header>

      {/* Hero */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '56px 28px 32px', textAlign: 'center' }}>
        <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)', fontWeight: 600 }}>Event operations, orchestrated</div>
        <h1 style={{ margin: '12px auto 0', maxWidth: 760, fontFamily: 'var(--font-display)', fontSize: 'var(--text-5xl, 48px)', lineHeight: 1.1, fontWeight: 700, letterSpacing: 'var(--tracking-tight)' }}>
          Turn one plain-language request into an event-ready operational plan.
        </h1>
        <p style={{ margin: '18px auto 0', maxWidth: 620, fontSize: 'var(--text-lg)', color: 'var(--text-body)', lineHeight: 1.6 }}>
          Flowchestra replaces the emails, spreadsheets and phone calls behind every event. Any venue — conference centre, hotel, theatre, amphitheatre — gets its own AI-assisted command centre, free to start.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 26 }}>
          <Button onClick={() => setView('register')}>Register your venue — free</Button>
          <button onClick={() => setView('login')} style={{ border: '1px solid var(--border-default)', background: 'var(--surface-card)', color: 'var(--text-body)', borderRadius: 'var(--radius-sm)', padding: '9px 16px', cursor: 'pointer', fontWeight: 600, fontSize: 'var(--text-md)' }}>Sign in</button>
        </div>
      </section>

      {/* What you can achieve */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 28px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          {STEPS.map(([n, t]) => (
            <div key={n} style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 20, boxShadow: 'var(--shadow-xs)' }}>
              <span style={{ width: 28, height: 28, borderRadius: 999, background: 'var(--brand)', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{n}</span>
              <div style={{ marginTop: 10, fontSize: 'var(--text-md)', color: 'var(--text-body)', lineHeight: 1.5 }}>{t}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 28px 56px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 18 }}>Everything behind the scenes, in one place</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
          {FEATURES.map(([title, body]) => (
            <div key={title} style={{ background: 'var(--surface-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', padding: 18, boxShadow: 'var(--shadow-xs)' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-md)', color: 'var(--text-strong)', marginBottom: 6 }}>{title}</div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)', lineHeight: 1.5 }}>{body}</div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <Button onClick={() => setView('register')}>Get started — register your venue</Button>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '20px 28px', textAlign: 'center', color: 'var(--text-faint)', fontSize: 'var(--text-sm)' }}>
        Flowchestra · the operating system for the invisible work behind every event.
      </footer>
    </div>
  );
}
