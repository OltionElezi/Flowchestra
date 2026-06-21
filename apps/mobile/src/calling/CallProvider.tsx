/**
 * In-app calling. A small WebRTC state machine driven by the call.* socket signaling
 * (relayed by the API to the peer's tenant-scoped call room). The provider renders the
 * CallScreen overlay whenever a call is ringing or connected. Media is peer-to-peer; only
 * SDP/ICE flows through the server.
 */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  RTCPeerConnection, RTCSessionDescription, RTCIceCandidate, type MediaStream,
} from 'react-native-webrtc';
import { useSession } from '../auth/SessionContext';
import { CALL } from '../realtime/socket';
import { createPeer, getLocalStream, type CallMedia } from './webrtc';
import { CallScreen } from '../screens/CallScreen';

export interface CallPeer { membershipId: string; name: string }
type Status = 'idle' | 'outgoing' | 'incoming' | 'connected';

interface CallState {
  status: Status;
  peer: CallPeer | null;
  media: CallMedia;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  muted: boolean;
  startCall: (peer: CallPeer, media: CallMedia) => Promise<void>;
  accept: () => Promise<void>;
  reject: () => void;
  hangup: () => void;
  toggleMute: () => void;
  switchCamera: () => void;
}

const Ctx = createContext<CallState | null>(null);
export const useCall = (): CallState => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCall must be used within CallProvider');
  return v;
};

const newCallId = (): string => `${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

export function CallProvider({ children }: { children: React.ReactNode }) {
  const { socket } = useSession();
  const [status, setStatus] = useState<Status>('idle');
  const [peer, setPeer] = useState<CallPeer | null>(null);
  const [media, setMedia] = useState<CallMedia>('audio');
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [muted, setMuted] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const callIdRef = useRef<string | null>(null);
  const peerIdRef = useRef<string | null>(null);
  const pendingOffer = useRef<RTCSessionDescription | null>(null);
  const pendingCandidates = useRef<RTCIceCandidate[]>([]);

  const signal = useCallback((event: string, data: Record<string, unknown>) => {
    if (!socket || !peerIdRef.current || !callIdRef.current) return;
    socket.emit(event, { toMembershipId: peerIdRef.current, callId: callIdRef.current, ...data });
  }, [socket]);

  const cleanup = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    localStream?.getTracks().forEach((t) => t.stop());
    callIdRef.current = null;
    peerIdRef.current = null;
    pendingOffer.current = null;
    pendingCandidates.current = [];
    setLocalStream(null);
    setRemoteStream(null);
    setPeer(null);
    setMuted(false);
    setStatus('idle');
  }, [localStream]);

  const buildPeer = useCallback((m: CallMedia, stream: MediaStream): RTCPeerConnection => {
    const pc = createPeer();
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    // react-native-webrtc's event typings are loose, so attach via an untyped view.
    const ev = pc as unknown as { addEventListener: (type: string, cb: (e: any) => void) => void; connectionState: string };
    ev.addEventListener('icecandidate', (e: { candidate: RTCIceCandidate | null }) => {
      if (e.candidate) signal(CALL.ice, { candidate: e.candidate });
    });
    ev.addEventListener('track', (e: { streams: MediaStream[] }) => {
      if (e.streams?.[0]) setRemoteStream(e.streams[0]);
    });
    ev.addEventListener('connectionstatechange', () => {
      if (ev.connectionState === 'connected') setStatus('connected');
      if (ev.connectionState === 'failed' || ev.connectionState === 'closed') cleanup();
    });
    pcRef.current = pc;
    return pc;
  }, [signal, cleanup]);

  const startCall = useCallback(async (target: CallPeer, m: CallMedia) => {
    if (status !== 'idle') return;
    callIdRef.current = newCallId();
    peerIdRef.current = target.membershipId;
    setPeer(target); setMedia(m); setStatus('outgoing');
    const stream = await getLocalStream(m);
    setLocalStream(stream);
    const pc = buildPeer(m, stream);
    const offer = await pc.createOffer({});
    await pc.setLocalDescription(offer);
    signal(CALL.invite, { media: m, sdp: pc.localDescription });
  }, [status, buildPeer, signal]);

  const accept = useCallback(async () => {
    if (status !== 'incoming' || !pendingOffer.current) return;
    const stream = await getLocalStream(media);
    setLocalStream(stream);
    const pc = buildPeer(media, stream);
    await pc.setRemoteDescription(pendingOffer.current);
    for (const c of pendingCandidates.current) { try { await pc.addIceCandidate(c); } catch { /* ignore */ } }
    pendingCandidates.current = [];
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    signal(CALL.answer, { sdp: pc.localDescription });
    setStatus('connected');
  }, [status, media, buildPeer, signal]);

  const reject = useCallback(() => { signal(CALL.reject, {}); cleanup(); }, [signal, cleanup]);
  const hangup = useCallback(() => { signal(CALL.end, {}); cleanup(); }, [signal, cleanup]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    localStream?.getAudioTracks().forEach((t) => { t.enabled = !next; });
    setMuted(next);
  }, [muted, localStream]);

  const switchCamera = useCallback(() => {
    // react-native-webrtc exposes _switchCamera on the video track.
    localStream?.getVideoTracks().forEach((t) => (t as unknown as { _switchCamera?: () => void })._switchCamera?.());
  }, [localStream]);

  // Incoming signaling.
  useEffect(() => {
    if (!socket) return;
    const onInvite = (p: { fromMembershipId: string; fromName: string; callId: string; media: CallMedia; sdp: RTCSessionDescription }) => {
      if (status !== 'idle') { socket.emit(CALL.reject, { toMembershipId: p.fromMembershipId, callId: p.callId }); return; }
      callIdRef.current = p.callId;
      peerIdRef.current = p.fromMembershipId;
      pendingOffer.current = new RTCSessionDescription(p.sdp);
      setPeer({ membershipId: p.fromMembershipId, name: p.fromName || 'Caller' });
      setMedia(p.media); setStatus('incoming');
    };
    const onAnswer = async (p: { sdp: RTCSessionDescription }) => {
      try { await pcRef.current?.setRemoteDescription(new RTCSessionDescription(p.sdp)); } catch { /* ignore */ }
    };
    const onIce = async (p: { candidate: RTCIceCandidate }) => {
      const cand = new RTCIceCandidate(p.candidate);
      if (pcRef.current?.remoteDescription) { try { await pcRef.current.addIceCandidate(cand); } catch { /* ignore */ } }
      else pendingCandidates.current.push(cand);
    };
    socket.on(CALL.invite, onInvite);
    socket.on(CALL.answer, onAnswer);
    socket.on(CALL.ice, onIce);
    socket.on(CALL.reject, cleanup);
    socket.on(CALL.end, cleanup);
    return () => {
      socket.off(CALL.invite, onInvite); socket.off(CALL.answer, onAnswer); socket.off(CALL.ice, onIce);
      socket.off(CALL.reject, cleanup); socket.off(CALL.end, cleanup);
    };
  }, [socket, status, cleanup]);

  const value: CallState = { status, peer, media, localStream, remoteStream, muted, startCall, accept, reject, hangup, toggleMute, switchCamera };
  return (
    <Ctx.Provider value={value}>
      {children}
      {status !== 'idle' ? <CallScreen /> : null}
    </Ctx.Provider>
  );
}
