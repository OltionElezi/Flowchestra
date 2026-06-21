/**
 * Central native session + realtime state. The session is bridged from the embedded web
 * console (WebViewScreen → setFromBridge) and persisted in the secure store. This context:
 *   - injects the session into the API client and reacts to token rotation,
 *   - opens the realtime socket and exposes it + our membershipId (for chat + calls),
 *   - registers the device for push once signed in.
 */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { type Session, loadSession, saveSession, clearSession } from './sessionStore';
import { setApiSession, onSessionChange, post, del } from '../api/client';
import { connectSocket } from '../realtime/socket';
import { registerForPush } from '../push/registerForPush';

interface SessionState {
  session: Session | null;
  membershipId: string | null;
  socket: Socket | null;
  ready: boolean;
  setFromBridge: (s: Session) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<SessionState | null>(null);
export const useSession = (): SessionState => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be used within SessionProvider');
  return v;
};

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [membershipId, setMembershipId] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [ready, setReady] = useState(false);
  const pushToken = useRef<string | null>(null);

  // Restore a persisted session on cold start.
  useEffect(() => {
    (async () => {
      const s = await loadSession();
      if (s) { setApiSession(s); setSession(s); }
      setReady(true);
    })();
    // Keep React state in sync when the API client rotates the access token on a 401.
    onSessionChange((s) => setSession(s));
  }, []);

  const setFromBridge = useCallback(async (s: Session) => {
    await saveSession(s);
    setApiSession(s);
    setSession(s);
  }, []);

  const signOut = useCallback(async () => {
    if (pushToken.current) { try { await del(`/devices?expoPushToken=${encodeURIComponent(pushToken.current)}`); } catch { /* ignore */ } }
    await clearSession();
    setApiSession(null);
    setSession(null);
    setMembershipId(null);
  }, []);

  // (Re)connect the socket whenever the access token changes. The 'ready' event carries
  // our membershipId (needed for call signaling).
  useEffect(() => {
    if (!session?.access || !session.apiBase) { setSocket(null); return; }
    const s = connectSocket(session.apiBase, session.access);
    s.on('ready', (p: { membershipId: string | null }) => setMembershipId(p.membershipId));
    setSocket(s);
    return () => { s.disconnect(); };
  }, [session?.access, session?.apiBase]);

  // Register for push once signed in (idempotent on the server).
  useEffect(() => {
    if (!session) return;
    (async () => {
      const token = await registerForPush();
      if (!token) return;
      pushToken.current = token;
      try { await post('/devices', { expoPushToken: token, platform: 'android' }); } catch { /* best-effort */ }
    })();
  }, [session?.tenantId, session?.userId]);

  return (
    <Ctx.Provider value={{ session, membershipId, socket, ready, setFromBridge, signOut }}>
      {children}
    </Ctx.Provider>
  );
}
