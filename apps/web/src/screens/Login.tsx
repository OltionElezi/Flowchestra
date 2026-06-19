import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Button, Field, Card } from '../components/ui';
import { ApiError } from '../lib/api';

export function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('demo@flowchestra.dev');
  const [password, setPassword] = useState('flowchestra');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--surface-canvas)' }}>
      <Card style={{ width: 380, padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <span style={{
            width: 34, height: 34, borderRadius: 'var(--radius-sm)', background: 'var(--brand)',
            display: 'grid', placeItems: 'center', color: '#fff', fontFamily: 'var(--font-display)', fontWeight: 700,
          }}>F</span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-lg)', color: 'var(--text-strong)' }}>
              Flowchestra
            </div>
            <div style={{ fontSize: 'var(--text-2xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-label)', color: 'var(--text-muted)' }}>
              Mission Control
            </div>
          </div>
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Email" type="email" value={email} onChange={setEmail} autoFocus />
          <Field label="Password" type="password" value={password} onChange={setPassword} />
          {error && (
            <div style={{
              fontSize: 'var(--text-sm)', color: 'var(--status-conflict)',
              background: 'var(--status-conflict-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)',
            }}>{error}</div>
          )}
          <Button type="submit" full disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
        </form>

        <div style={{ marginTop: 18, fontSize: 'var(--text-xs)', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
          Demo · demo@flowchestra.dev / flowchestra
        </div>
      </Card>
    </div>
  );
}
