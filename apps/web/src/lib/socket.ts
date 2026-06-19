import { io, type Socket } from 'socket.io-client';
import { apiBase } from './api';

/** Connect to the realtime gateway with the active access token (encodes the tenant,
 *  so the server joins us only to our tenant's room). Reconnect on token change. */
export function connectSocket(token: string): Socket {
  return io(apiBase, {
    auth: { token },
    transports: ['websocket'],
    autoConnect: true,
  });
}
