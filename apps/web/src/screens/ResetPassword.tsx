/**
 * Reset password — enter your email and a new password. Calls POST /auth/reset-password.
 * (Self-serve reset for the internal tool; a production deployment would add an emailed
 * verification code/link before this.)
 */
import React, { useState } from 'react';
import { api, ApiError } from '../lib/api';
import { Button, Field, Card } from '../components/ui';

export function ResetPassword({ onLogin, onHome }: { onLogin: () => void; onHome: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setBusy(true); setError(null);
    try {
      await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, password }) });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not reset password');
    } finally { setBusy(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: 'var(--surface-canvas)' }}>
      <Card style={{ width: 400, padding: 32 }}>
        <button onClick={onHome} style={linkBtn}>‹ Home</button>
        <h1 style={{ margin: '14px 0 4px', fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--text-strong)' }}>Reset password</h1>

        {done ? (
          <>
            <p style={{ margin: '8px 0 20px', fontSize: 'var(--text-sm)', color: 'var(--text-body)' }}>
              If that email exists, its password has been updated. You can sign in now.
            </p>
            <Button full onClick={onLogin}>Back to sign in</Button>
          </>
        ) : (
          <>
            <p style={{ margin: '0 0 20px', fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>Set a new password for your account.</p>
            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@business.com" autoFocus />
              <Field label="New password" type="password" value={password} onChange={setPassword} placeholder="At least 8 characters" />
              <Field label="Confirm password" type="password" value={confirm} onChange={setConfirm} placeholder="Repeat password" />
              {error && (
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--status-conflict)', background: 'var(--status-conflict-soft)', padding: '8px 12px', borderRadius: 'var(--radius-sm)' }}>{error}</div>
              )}
              <Button type="submit" full disabled={busy}>{busy ? 'Updating…' : 'Reset password'}</Button>
            </form>
            <div style={{ marginTop: 16, fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
              Remembered it? <button onClick={onLogin} style={{ ...linkBtn, display: 'inline' }}>Sign in</button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

const linkBtn: React.CSSProperties = {
  background: 'none', border: 'none', color: 'var(--brand)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 600, padding: 0,
};
