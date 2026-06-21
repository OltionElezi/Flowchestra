/** Messages tab — the team's chat threads (General + one per event) with unread badges. */
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSession } from '../auth/SessionContext';
import { get } from '../api/client';
import { REALTIME } from '../realtime/socket';
import { Avatar, Empty, Loading, SignInPrompt } from '../components/ui';
import { colors, radii, space } from '../theme/theme';
import type { RootStackParamList } from '../navigation/navigationRef';
import { relativeTime } from '../lib/format';

interface Convo {
  id: string; kind: string; title: string; eventId: string | null;
  lastBody: string | null; lastAt: string | null; lastSender: string | null; unread: number;
}

export function ConversationListScreen() {
  const { session, socket } = useSession();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [convos, setConvos] = useState<Convo[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setConvos(await get<Convo[]>('/conversations')); } catch { setConvos([]); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  useEffect(() => {
    if (!socket) return;
    const onMsg = () => void load();
    socket.on(REALTIME.message, onMsg);
    socket.on(REALTIME.eventChanged, onMsg);
    return () => { socket.off(REALTIME.message, onMsg); socket.off(REALTIME.eventChanged, onMsg); };
  }, [socket, load]);

  if (!session) return <SignInPrompt />;
  if (convos == null) return <Loading label="Loading conversations…" />;

  return (
    <FlatList
      style={{ backgroundColor: colors.canvas }}
      data={convos}
      keyExtractor={(c) => c.id}
      ListEmptyComponent={<Empty title="No conversations yet" hint="Create an event to start a thread." />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      renderItem={({ item }) => (
        <TouchableOpacity style={styles.row} onPress={() => nav.navigate('Chat', { conversationId: item.id, title: item.title })}>
          <Avatar name={item.title} color={item.kind === 'general' ? colors.brand : colors.reserved} />
          <View style={styles.body}>
            <View style={styles.line}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              {item.lastAt ? <Text style={styles.time}>{relativeTime(item.lastAt)}</Text> : null}
            </View>
            <View style={styles.line}>
              <Text style={styles.preview} numberOfLines={1}>
                {item.lastBody ? (item.lastSender ? `${item.lastSender.split(' ')[0]}: ${item.lastBody}` : item.lastBody) : 'No messages yet'}
              </Text>
              {item.unread > 0 ? (
                <View style={styles.badge}><Text style={styles.badgeText}>{item.unread > 9 ? '9+' : item.unread}</Text></View>
              ) : null}
            </View>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space(3), padding: space(4), alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card },
  body: { flex: 1, gap: space(1) },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space(2) },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.textStrong },
  time: { fontSize: 11, color: colors.textFaint },
  preview: { flex: 1, fontSize: 13, color: colors.textMuted },
  badge: { minWidth: 20, height: 20, borderRadius: radii.pill, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});
