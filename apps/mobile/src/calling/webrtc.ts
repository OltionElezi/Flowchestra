/**
 * WebRTC helpers. ICE servers come from app.json extra.iceServers (so a TURN server can
 * be added without a code change); a free STUN server is the default. Reliable calls
 * across different networks/NATs need a TURN server (e.g. coturn) — see BUILD.md.
 */
import Constants from 'expo-constants';
import { RTCPeerConnection, mediaDevices, type MediaStream } from 'react-native-webrtc';

export type CallMedia = 'audio' | 'video';

export function iceServers(): { urls: string | string[]; username?: string; credential?: string }[] {
  const configured = (Constants.expoConfig?.extra as { iceServers?: { urls: string | string[] }[] } | undefined)?.iceServers;
  return configured?.length ? configured : [{ urls: 'stun:stun.l.google.com:19302' }];
}

export function createPeer(): RTCPeerConnection {
  return new RTCPeerConnection({ iceServers: iceServers() });
}

export async function getLocalStream(media: CallMedia): Promise<MediaStream> {
  return (await mediaDevices.getUserMedia({
    audio: true,
    video: media === 'video' ? { facingMode: 'user' } : false,
  })) as MediaStream;
}
