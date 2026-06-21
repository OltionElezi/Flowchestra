/** Notifications center — the workspace feed (GET /notifications) kept live by the
 *  notification.created socket event. Mirrors the web NotificationBell. */
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../auth/SessionContext';
import { get } from '../api/client';
import { REALTIME } from '../realtime/socket';
import { Empty, Loading, SignInPrompt } from '../components/ui';
import { colors, kindColor, radii, space } from '../theme/theme';
import { relativeTime } from '../lib/format';

interface Note { id: string; kind: string; title: string; body: string | null; read: boolean; createdAt: string }

export function NotificationsScreen() {
  const { session, socket } = useSession();
  const [notes, setNotes] = useState<Note[] | null>(null);

  const load = useCallback(async () => {
    try { setNotes(await get<Note[]>('/notifications')); } catch { setNotes([]); }
  }, []);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (!socket) return;
    const onNote = (n: Note) => setNotes((cur) => [{ ...n, read: false }, ...(cur ?? [])].slice(0, 50));
    socket.on(REALTIME.notification, onNote);
    return () => { socket.off(REALTIME.notification, onNote); };
  }, [socket]);

  if (!session) return <SignInPrompt />;
  if (notes == null) return <Loading label="Loading notifications…" />;

  return (
    <FlatList
      style={{ backgroundColor: colors.canvas }}
      data={notes}
      keyExtractor={(n) => n.id}
      ListEmptyComponent={<Empty title="You're all caught up" hint="Workspace activity will show up here." />}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={[styles.dot, { backgroundColor: kindColor(item.kind) }]} />
          <View style={styles.body}>
            <Text style={styles.title}>{item.title}</Text>
            {item.body ? <Text style={styles.text}>{item.body}</Text> : null}
            <Text style={styles.time}>{relativeTime(item.createdAt)}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space(3), padding: space(4), borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card },
  dot: { width: 10, height: 10, borderRadius: radii.pill, marginTop: 5 },
  body: { flex: 1, gap: space(1) },
  title: { fontSize: 15, fontWeight: '700', color: colors.textStrong },
  text: { fontSize: 13, color: colors.textBody },
  time: { fontSize: 11, color: colors.textFaint, marginTop: 2 },
});
