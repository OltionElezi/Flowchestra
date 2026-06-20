import { AuthProvider, useAuth } from './auth/AuthContext';
import { Public } from './screens/Public';
import { Console } from './screens/Console';
import { Onboarding } from './screens/Onboarding';
import { useApi } from './lib/useApi';

const Loading = () => (
  <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}>Loading…</div>
);

/**
 * A workspace is either being set up (no spaces yet → AI onboarding) or ready (the
 * console). Keyed by tenant id in Gate, so switching workspaces re-evaluates this.
 */
function Workspace() {
  const spaces = useApi<{ id: string }[]>('/spaces');
  if (spaces.loading && !spaces.data) return <Loading />;
  if ((spaces.data ?? []).length === 0) return <Onboarding onComplete={() => spaces.reload()} />;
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
