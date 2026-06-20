/**
 * Register your venue — free self-serve sign-up. Creates an isolated workspace and
 * signs the owner straight in; the AI onboarding wizard then sets up their spaces.
 */
import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Button, Field, Select, Card } from '../components/ui';
import { ApiError } from '../lib/api';

const CURRENCIES: [string, string][] = [
  ['EUR', 'EUR — Euro (€)'], ['ALL', 'ALL — Albanian Lek (L)'], ['USD', 'USD — US Dollar ($)'],
  ['GBP', 'GBP — British Pound (£)'], ['CHF', 'CHF — Swiss Franc'], ['MKD', 'MKD — Macedonian Denar'],
  ['RSD', 'RSD — Serbian Dinar'], ['TRY', 'TRY — Turkish Lira'],
];
const TIMEZONES: [string, string][] = [
  ['Europe/Tirane', 'Tirana (CET)'], ['Europe/Rome', 'Rome (CET)'], ['Europe/London', 'London (GMT)'],
  ['Europe/Paris', 'Paris (CET)'], ['Europe/Berlin', 'Berlin (CET)'], ['Europe/Athens', 'Athens (EET)'],
  ['Europe/Istanbul', 'Istanbul (TRT)'], ['America/New_York', 'New York (ET)'], ['UTC', 'UTC'],
];

export function Register({ onLogin, onHome }: { onLogin: () => void; onHome: () => void }) {
  const { registerVenue } = useAuth();
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [venueType, setVenueType] = useState('');
  const [currency, setCurrency] = useState('EUR');
  const [timezone, setTimezone] = useState('Europe/Tirane');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await registerVenue({ businessName, ownerName, email, password, venueType: venueType || undefined, currency, timezone });
      // On success the app re-renders into the onboarding wizard automatically.
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create your workspace');
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--surface-canvas)' }}>
      <Card style={{ width: 440, padding: 32 }}>
        <button onClick={onHome} style={linkBtn}>‹ Home</button>
        <h1 style={{ margin: '14px 0 4px', fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)' }}>Register your venue</h1>
        <p style={{ margin: '0 0 20px', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Free to start. Your data is isolated to your own workspace.</p>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field label="Business name" value={businessName} onChange={setBusinessName} placeholder="Grand Hotel Tirana" autoFocus />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Your name" value={ownerName} onChange={setOwnerName} placeholder="Full name" />
            <Field label="Venue type (optional)" value={venueType} onChange={setVenueType} placeholder="Hotel, theatre…" />
          </div>
          <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@business.com" />
          <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Select label="Currency" value={currency} onChange={setCurrency} options={CURRENCIES} />
            <Select label="Timezone" value={timezone} onChange={setTimezone} options={TIMEZONES} />
          </div>
          {error && (
            <div style={{ fontSize: 'var(--text-sm)', color: 'var(--status-conflict)', background: 'var(--status-conflict-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{error}</div>
          )}
          <Button type="submit" full disabled={busy}>{busy ? 'Creating your workspace…' : 'Create workspace'}</Button>
        </form>

        <div style={{ marginTop: 16, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
          Already have an account? <button onClick={onLogin} style={{ ...linkBtn, display: 'inline' }}>Sign in</button>
        </div>
      </Card>
    </div>
  );
}

const linkBtn: React.CSSProperties = {
  background: 'none', border: 'none', color: 'var(--brand)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600, padding: 0,
};
