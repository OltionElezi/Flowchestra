/**
 * Persisted native session — the credentials bridged from the embedded web console
 * (see apps/web/src/lib/nativeBridge.ts). Stored in the OS secure keystore so the user
 * stays signed in across launches without a second login.
 */
import * as SecureStore from 'expo-secure-store';

export interface Session {
  access: string;
  refresh: string | null;
  apiBase: string;
  tenantId: string;
  role: string;
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
}

const KEY = 'fc.session';

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export async function saveSession(s: Session): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(s));
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}
