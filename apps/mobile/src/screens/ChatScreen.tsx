/** A chat thread: realtime messages (inverted list) + composer. Marks read on view. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import { useSession } from '../auth/SessionContext';
import { get, post } from '../api/client';
import { REALTIME } from '../realtime/socket';
import { Loading } from '../components/ui';
import { colors, radii, space } from '../theme/theme';
import { timeOfDay } from '../lib/format';
import type { RootStackParamList } from '../navigation/navigationRef';

interface Msg {
  id: string; body: string; createdAt: string; conversationId: string;
  senderMembershipId: string | null; senderName: string | null;
}

export function ChatScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Chat'>>();
  const { conversationId } = route.params;
  const { membershipId, socket } = useSession();
  const [msgs, setMsgs] = useState<Msg[] | null>(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList<Msg>>(null);

  const markRead = useCallback(() => { void post(`/conversations/${conversationId}/read`).catch(() => {}); }, [conversationId]);

  useEffect(() => {
    (async () => {
      try { setMsgs(await get<Msg[]>(`/conversations/${conversationId}/messages?limit=50`)); }
      catch { setMsgs([]); }
      markRead();
    })();
  }, [conversationId, markRead]);

  useEffect(() => {
    if (!socket) return;
    const onMsg = (p: Msg) => {
      if (p.conversationId !== conversationId) return;
      setMsgs((cur) => (cur && cur.some((m) => m.id === p.id) ? cur : [p, ...(cur ?? [])]));
      markRead();
    };
    socket.on(REALTIME.message, onMsg);
    return () => { socket.off(REALTIME.message, onMsg); };
  }, [socket, conversationId, markRead]);

  const send = async () => {
    const body = text.trim();
    if (!body || sending) return;
    setText('');
    setSending(true);
    try {
      const m = await post<Msg>(`/conversations/${conversationId}/messages`, { body });
      setMsgs((cur) => (cur && cur.some((x) => x.id === m.id) ? cur : [m, ...(cur ?? [])]));
    } catch {
      setText(body); // restore on failure
    } finally {
      setSending(false);
    }
  };

  if (msgs == null) return <Loading label="Loading messages…" />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList
        ref={listRef}
        style={styles.flex}
        contentContainerStyle={{ padding: space(3) }}
        data={msgs}
        inverted
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => {
          const mine = item.senderMembershipId === membershipId;
          return (
            <View style={[styles.bubbleRow, mine ? styles.rowMine : styles.rowTheirs]}>
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                {!mine && item.senderName ? <Text style={styles.sender}>{item.senderName}</Text> : null}
                <Text style={[styles.msgText, mine && { color: '#fff' }]}>{item.body}</Text>
                <Text style={[styles.msgTime, mine && { color: '#ffffffaa' }]}>{timeOfDay(item.createdAt)}</Text>
              </View>
            </View>
          );
        }}
      />
      <View style={styles.composer}>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Message the team…"
          placeholderTextColor={colors.textFaint}
          multiline
        />
        <TouchableOpacity style={[styles.send, (!text.trim() || sending) && { opacity: 0.4 }]} onPress={send} disabled={!text.trim() || sending}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.canvas },
  bubbleRow: { marginVertical: space(1), flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowTheirs: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '82%', borderRadius: radii.lg, paddingHorizontal: space(3), paddingVertical: space(2) },
  mine: { backgroundColor: colors.brand, borderBottomRightRadius: radii.xs },
  theirs: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: radii.xs },
  sender: { fontSize: 11, fontWeight: '700', color: colors.brand, marginBottom: 2 },
  msgText: { fontSize: 15, color: colors.textStrong },
  msgTime: { fontSize: 10, color: colors.textFaint, alignSelf: 'flex-end', marginTop: 2 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: space(2), padding: space(2), borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card },
  input: { flex: 1, maxHeight: 120, minHeight: 40, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space(3), paddingTop: space(2), paddingBottom: space(2), fontSize: 15, color: colors.textStrong, backgroundColor: colors.canvas },
  send: { backgroundColor: colors.brand, borderRadius: radii.lg, paddingHorizontal: space(4), height: 40, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '700' },
});
