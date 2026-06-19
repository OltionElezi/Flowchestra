import { AuthProvider, useAuth } from './auth/AuthContext';
import { Login } from './screens/Login';
import { Console } from './screens/Console';

function Gate() {
  const { ready, user, activeTenant } = useAuth();
  if (!ready) {
    return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}>Loading…</div>;
  }
  // Authenticated AND a workspace is active → the console; otherwise the login screen.
  if (user && activeTenant) return <Console />;
  return <Login />;
}

export function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  );
}
