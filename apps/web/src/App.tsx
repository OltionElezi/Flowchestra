import { useState } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Public } from './screens/Public';
import { Console } from './screens/Console';
import { Onboarding } from './screens/Onboarding';
import { useApi } from './lib/useApi';

const Loading = () => (
  <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}>Loading…</div>
);

/**
 * A brand-new building (no spaces yet) lands on the AI onboarding wizard, but the admin
 * can skip it and set everything up manually via Floors & Rooms / Inventory. Keyed by
 * tenant id in Gate, so switching workspaces re-evaluates this.
 */
function Workspace() {
  const { activeTenant } = useAuth();
  const spaces = useApi<{ id: string }[]>('/spaces');
  // Remember a skip per building so a reload doesn't force onboarding again.
  const skipKey = `fc_setup_skipped_${activeTenant?.id ?? 'none'}`;
  const [skipped, setSkipped] = useState(() => {
    try { return localStorage.getItem(skipKey) === '1'; } catch { return false; }
  });
  const skip = () => { try { localStorage.setItem(skipKey, '1'); } catch { /* ignore */ } setSkipped(true); };
  if (spaces.loading && !spaces.data) return <Loading />;
  if (!skipped && (spaces.data ?? []).length === 0) {
    return <Onboarding onComplete={() => { skip(); spaces.reload(); }} onSkip={skip} />;
  }
  return <Console />;
}

function Gate() {
  const { ready, user, activeTenant } = useAuth();
  if (!ready) return <Loading />;
  // Authenticated AND a workspace is active → the workspace; otherwise the public site.
  if (user && activeTenant) return <Workspace key={activeTenant.id} />;
  return <Public />;
}

export function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
