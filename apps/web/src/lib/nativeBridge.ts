/**
 * Web → native session bridge. When the console runs INSIDE the Flowchestra mobile
 * shell (a React Native WebView), it hands the live session to the native layer so the
 * native tabs (Messages, Team, Tasks, Calls) reuse the same login — the user signs in
 * once. In a normal browser `window.ReactNativeWebView` is undefined, so every call here
 * is a no-op and web behaviour is completely unchanged.
 *
 * The native side listens on a single WebView `onMessage`, so messages are namespaced
 * `fc.*` and unknown payloads are ignored there.
 */
import { apiBase } from './api';

interface RNWebView {
  postMessage: (data: string) => void;
}
const rn = (): RNWebView | undefined =>
  (window as unknown as { ReactNativeWebView?: RNWebView }).ReactNativeWebView;

export const inNativeShell = (): boolean => !!rn();

export interface BridgedSession {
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

/** Push the active, tenant-scoped session to the native shell (login + tenant switch). */
export function postSession(s: Omit<BridgedSession, 'apiBase'>): void {
  rn()?.postMessage(JSON.stringify({ type: 'fc.session', payload: { ...s, apiBase } }));
}

/** Tell the native shell the web session ended (web logout). */
export function postSessionCleared(): void {
  rn()?.postMessage(JSON.stringify({ type: 'fc.session.cleared' }));
}
