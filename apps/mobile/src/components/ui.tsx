/** Small shared native UI building blocks, styled from the design tokens (theme.ts). */
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radii, space } from '../theme/theme';

export function Avatar({ name, url, size = 40, color = colors.brand }: { name: string; url?: string | null; size?: number; color?: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.4 }}>{initials || '?'}</Text>
    </View>
  );
}

export function Pill({ label, color = colors.textMuted }: { label: string; color?: string }) {
  return (
    <View style={{ backgroundColor: color + '22', borderRadius: radii.pill, paddingHorizontal: space(2.5), paddingVertical: space(1) }}>
      <Text style={{ color, fontSize: 11, fontWeight: '600', textTransform: 'capitalize' }}>{label}</Text>
    </View>
  );
}

export function Center({ children, style }: { children?: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.center, style]}>{children}</View>;
}

export function Loading({ label }: { label?: string }) {
  return (
    <Center>
      <ActivityIndicator color={colors.brand} />
      {label ? <Text style={styles.muted}>{label}</Text> : null}
    </Center>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <Center style={{ padding: space(8) }}>
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.muted}>{hint}</Text> : null}
    </Center>
  );
}

/** Shown on native tabs when the user hasn't signed in via the Home (web console) tab. */
export function SignInPrompt() {
  return (
    <Center style={{ padding: space(8) }}>
      <Text style={styles.emptyTitle}>Sign in to continue</Text>
      <Text style={[styles.muted, { textAlign: 'center' }]}>
        Open the <Text style={{ fontWeight: '700' }}>Home</Text> tab and sign in to your workspace. Messaging,
        team and tasks unlock automatically.
      </Text>
    </Center>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.canvas, gap: space(3) },
  muted: { color: colors.textMuted, fontSize: 14, marginTop: space(2) },
  emptyTitle: { color: colors.textStrong, fontSize: 17, fontWeight: '700' },
});
