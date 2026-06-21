/** Tasks tab — the team's task board. Pin important tasks (they sort to the top), tick
 *  them done, or nudge quantitative counters. Live via the task.changed socket event. */
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSession } from '../auth/SessionContext';
import { get, patch } from '../api/client';
import { REALTIME } from '../realtime/socket';
import { Empty, Loading, Pill, SignInPrompt } from '../components/ui';
import { colors, radii, space } from '../theme/theme';

interface Task {
  id: string; title: string; phase: string; team: string | null; done: boolean; pinned: boolean;
  targetQty: number | null; doneQty: number; eventName: string | null; spaceColor: string | null;
}
const PHASE: Record<string, string> = { t7: 'T-7', t2: 'T-2', event_day: 'Event day', post: 'Post-event' };

export function MyTasksScreen() {
  const { session, socket } = useSession();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await get<Task[]>('/tasks');
      list.sort((a, b) => Number(b.pinned) - Number(a.pinned));
      setTasks(list);
    } catch { setTasks([]); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  useEffect(() => {
    if (!socket) return;
    const onChange = () => void load();
    socket.on(REALTIME.taskChanged, onChange);
    return () => { socket.off(REALTIME.taskChanged, onChange); };
  }, [socket, load]);

  const update = async (id: string, body: Record<string, unknown>) => {
    setTasks((cur) => cur?.map((t) => (t.id === id ? { ...t, ...body } as Task : t)) ?? cur); // optimistic
    try { await patch(`/tasks/${id}`, body); } catch { void load(); }
  };
  const nudge = async (id: string, delta: number) => {
    try { await patch(`/tasks/${id}/progress`, { delta }); } catch { /* ignore */ } finally { void load(); }
  };

  if (!session) return <SignInPrompt />;
  if (tasks == null) return <Loading label="Loading tasks…" />;

  return (
    <FlatList
      style={{ backgroundColor: colors.canvas }}
      data={tasks}
      keyExtractor={(t) => t.id}
      ListEmptyComponent={<Empty title="No tasks yet" hint="Tasks are generated when an event is created." />}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      renderItem={({ item }) => (
        <View style={[styles.card, item.pinned && styles.pinnedCard]}>
          <TouchableOpacity onPress={() => update(item.id, { done: !item.done })} style={[styles.check, item.done && styles.checkDone]}>
            {item.done ? <Text style={styles.checkMark}>✓</Text> : null}
          </TouchableOpacity>
          <View style={styles.body}>
            <Text style={[styles.title, item.done && styles.titleDone]}>{item.title}</Text>
            <View style={styles.meta}>
              <Pill label={PHASE[item.phase] ?? item.phase} color={item.spaceColor ?? colors.textMuted} />
              {item.team ? <Pill label={item.team} /> : null}
              {item.eventName ? <Text style={styles.event} numberOfLines={1}>{item.eventName}</Text> : null}
            </View>
            {item.targetQty != null ? (
              <View style={styles.counter}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => nudge(item.id, -1)}><Text style={styles.qtyText}>−</Text></TouchableOpacity>
                <Text style={styles.qty}>{item.doneQty}/{item.targetQty}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => nudge(item.id, +1)}><Text style={styles.qtyText}>+</Text></TouchableOpacity>
              </View>
            ) : null}
          </View>
          <TouchableOpacity onPress={() => update(item.id, { pinned: !item.pinned })} style={styles.pin}>
            <Text style={[styles.pinIcon, item.pinned && { color: colors.pending }]}>{item.pinned ? '★' : '☆'}</Text>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: space(3), padding: space(4), alignItems: 'flex-start', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card },
  pinnedCard: { backgroundColor: '#fffdf4' },
  check: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkDone: { backgroundColor: colors.available, borderColor: colors.available },
  checkMark: { color: '#fff', fontWeight: '900', fontSize: 15 },
  body: { flex: 1, gap: space(2) },
  title: { fontSize: 15, fontWeight: '600', color: colors.textStrong },
  titleDone: { textDecorationLine: 'line-through', color: colors.textFaint },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  event: { flex: 1, fontSize: 12, color: colors.textMuted },
  counter: { flexDirection: 'row', alignItems: 'center', gap: space(3), marginTop: space(1) },
  qtyBtn: { width: 32, height: 32, borderRadius: radii.md, backgroundColor: colors.sunken, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 20, color: colors.textStrong, fontWeight: '700' },
  qty: { fontSize: 15, fontWeight: '700', color: colors.textStrong, fontVariant: ['tabular-nums'] },
  pin: { padding: space(1) },
  pinIcon: { fontSize: 22, color: colors.textFaint },
});
