/** Full-screen call overlay (incoming / outgoing / connected), driven by CallProvider. */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { RTCView } from 'react-native-webrtc';
import { useCall } from '../calling/CallProvider';
import { Avatar } from '../components/ui';
import { colors, radii, space } from '../theme/theme';

export function CallScreen() {
  const { status, peer, media, localStream, remoteStream, muted, accept, reject, hangup, toggleMute, switchCamera } = useCall();
  const isVideo = media === 'video';
  const name = peer?.name ?? 'Unknown';

  return (
    <View style={styles.overlay}>
      {isVideo && remoteStream ? (
        <RTCView streamURL={remoteStream.toURL()} style={StyleSheet.absoluteFill} objectFit="cover" />
      ) : (
        <View style={styles.audioStage}>
          <Avatar name={name} size={96} />
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.status}>
            {status === 'incoming' ? `Incoming ${media} call…` : status === 'outgoing' ? 'Calling…' : status === 'connected' ? 'Connected' : ''}
          </Text>
        </View>
      )}

      {isVideo && localStream ? (
        <View style={styles.pip}><RTCView streamURL={localStream.toURL()} style={StyleSheet.absoluteFill} objectFit="cover" mirror /></View>
      ) : null}

      <View style={styles.controls}>
        {status === 'incoming' ? (
          <>
            <RoundButton label="Decline" color={colors.conflict} onPress={reject} />
            <RoundButton label="Accept" color={colors.available} onPress={accept} />
          </>
        ) : (
          <>
            <RoundButton label={muted ? 'Unmute' : 'Mute'} color={colors.concrete700} onPress={toggleMute} />
            {isVideo ? <RoundButton label="Flip" color={colors.concrete700} onPress={switchCamera} /> : null}
            <RoundButton label="End" color={colors.conflict} onPress={hangup} />
          </>
        )}
      </View>
    </View>
  );
}

function RoundButton({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.btn, { backgroundColor: color }]} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.concrete900, zIndex: 100, justifyContent: 'space-between' },
  audioStage: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space(3) },
  name: { color: '#fff', fontSize: 24, fontWeight: '700' },
  status: { color: '#ffffffaa', fontSize: 15 },
  pip: { position: 'absolute', top: 60, right: 16, width: 110, height: 160, borderRadius: radii.lg, overflow: 'hidden', borderWidth: 2, borderColor: '#ffffff44' },
  controls: { flexDirection: 'row', justifyContent: 'center', gap: space(6), paddingBottom: space(14), paddingTop: space(6) },
  btn: { paddingHorizontal: space(6), paddingVertical: space(4), borderRadius: radii.pill, minWidth: 92, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
