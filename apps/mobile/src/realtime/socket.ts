/**
 * Realtime socket for the native app — the same gateway and events as the web client.
 * Connects with the tenant-scoped access token; the server joins us to our tenant room
 * (chat, task and notification broadcasts) and our call room (1:1 signaling).
 */
import { io, type Socket } from 'socket.io-client';

export const REALTIME = {
  message: 'message.created',
  taskChanged: 'task.changed',
  notification: 'notification.created',
  eventChanged: 'event.changed',
} as const;

export const CALL = {
  invite: 'call.invite',
  answer: 'call.answer',
  ice: 'call.ice-candidate',
  reject: 'call.reject',
  end: 'call.end',
} as const;

export function connectSocket(apiBase: string, token: string): Socket {
  return io(apiBase, { auth: { token }, transports: ['websocket'], forceNew: true, autoConnect: true });
}
