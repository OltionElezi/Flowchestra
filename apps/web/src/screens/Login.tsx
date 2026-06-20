import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Button, Field, Card } from '../components/ui';
import { ApiError } from '../lib/api';

export function Login({ onRegister, onHome, onReset }: { onRegister?: () => void; onHome?: () => void; onReset?: () => void } = {}) {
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

        {onReset && (
          <div style={{ marginTop: 12, fontSize: 'var(--text-sm)' }}>
            <button type="button" onClick={onReset} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}>Forgot password?</button>
          </div>
        )}

        {onRegister && (
          <div style={{ marginTop: 16, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            New here? <button type="button" onClick={onRegister} style={{ background: 'none', border: 'none', color: 'var(--brand)', cursor: 'pointer', fontWeight: 600, padding: 0 }}>Register your venue</button>
          </div>
        )}
        <div style={{ marginTop: 14, fontSize: 'var(--text-xs)', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
          Demo · demo@flowchestra.dev / flowchestra
        </div>
        {onHome && <button type="button" onClick={onHome} style={{ marginTop: 12, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 'var(--text-sm)', padding: 0 }}>‹ Back to home</button>}
      </Card>
    </div>
  );
}
