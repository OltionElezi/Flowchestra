/** Team tab — the workspace directory: roles, phone numbers, in-app call + message, and
 *  an editor for your own contact number (PATCH /me/phone). */
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSession } from '../auth/SessionContext';
import { useCall } from '../calling/CallProvider';
import { get, patch } from '../api/client';
import { Avatar, Loading, Pill, SignInPrompt } from '../components/ui';
import { colors, radii, space } from '../theme/theme';
import type { RootStackParamList } from '../navigation/navigationRef';

interface Member {
  id: string; userId: string; name: string; email: string; avatarUrl: string | null;
  role: string; team: string | null; phone: string | null; status: string;
}
const ROLE_COLOR: Record<string, string> = { owner: colors.brand, admin: colors.brand, ops: colors.reserved, crew: colors.setup, viewer: colors.textMuted };

export function ContactsScreen() {
  const { session, membershipId } = useSession();
  const { startCall } = useCall();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [phone, setPhone] = useState('');
  const [savedPhone, setSavedPhone] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await get<Member[]>('/members');
      setMembers(list.filter((m) => m.status === 'active'));
      const me = list.find((m) => m.userId === session?.userId);
      setSavedPhone(me?.phone ?? null);
      setPhone(me?.phone ?? '');
    } catch { setMembers([]); }
  }, [session?.userId]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  useEffect(() => { void load(); }, [load]);

  const savePhone = async () => {
    const value = phone.trim() || null;
    try { await patch('/me/phone', { phone: value }); setSavedPhone(value); } catch { /* ignore */ }
  };

  const openGeneralThread = async () => {
    try {
      const convos = await get<{ id: string; kind: string; title: string }[]>('/conversations');
      const general = convos.find((c) => c.kind === 'general') ?? convos[0];
      if (general) nav.navigate('Chat', { conversationId: general.id, title: general.title });
    } catch { /* ignore */ }
  };

  if (!session) return <SignInPrompt />;
  if (members == null) return <Loading label="Loading the team…" />;

  return (
    <FlatList
      style={{ backgroundColor: colors.canvas }}
      data={members}
      keyExtractor={(m) => m.id}
      ListHeaderComponent={
        <View style={styles.profile}>
          <Text style={styles.profileLabel}>YOUR CONTACT NUMBER</Text>
          <View style={styles.phoneRow}>
            <TextInput
              style={styles.phoneInput}
              value={phone}
              onChangeText={setPhone}
              placeholder="+355 …"
              placeholderTextColor={colors.textFaint}
              keyboardType="phone-pad"
            />
            <TouchableOpacity style={[styles.saveBtn, phone.trim() === (savedPhone ?? '') && { opacity: 0.4 }]} onPress={savePhone} disabled={phone.trim() === (savedPhone ?? '')}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.profileHint}>Shown to your team for calls. Tap a teammate to call in-app.</Text>
        </View>
      }
      renderItem={({ item }) => {
        const isMe = item.userId === session.userId;
        return (
          <View style={styles.row}>
            <Avatar name={item.name} url={item.avatarUrl} color={ROLE_COLOR[item.role] ?? colors.textMuted} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}{isMe ? '  (you)' : ''}</Text>
              <View style={styles.chips}>
                <Pill label={item.role} color={ROLE_COLOR[item.role] ?? colors.textMuted} />
                {item.team ? <Pill label={item.team} /> : null}
              </View>
              {item.phone ? (
                <TouchableOpacity onPress={() => Linking.openURL(`tel:${item.phone}`)}>
                  <Text style={styles.phone}>{item.phone}</Text>
                </TouchableOpacity>
              ) : <Text style={styles.noPhone}>No number</Text>}
            </View>
            {!isMe ? (
              <View style={styles.actions}>
                <TouchableOpacity style={[styles.actBtn, { backgroundColor: colors.available }]} onPress={() => startCall({ membershipId: item.id, name: item.name }, 'audio')}>
                  <Text style={styles.actText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actBtn, { backgroundColor: colors.brand }]} onPress={openGeneralThread}>
                  <Text style={styles.actText}>Chat</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  profile: { padding: space(4), backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border, gap: space(2) },
  profileLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: colors.textMuted },
  phoneRow: { flexDirection: 'row', gap: space(2) },
  phoneInput: { flex: 1, height: 42, borderRadius: radii.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: space(3), fontSize: 15, color: colors.textStrong, backgroundColor: colors.canvas },
  saveBtn: { backgroundColor: colors.brand, borderRadius: radii.md, paddingHorizontal: space(4), justifyContent: 'center' },
  saveText: { color: '#fff', fontWeight: '700' },
  profileHint: { fontSize: 12, color: colors.textMuted },
  row: { flexDirection: 'row', gap: space(3), padding: space(4), alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.card },
  info: { flex: 1, gap: space(1) },
  name: { fontSize: 15, fontWeight: '700', color: colors.textStrong },
  chips: { flexDirection: 'row', gap: space(2) },
  phone: { fontSize: 13, color: colors.reserved, fontWeight: '600' },
  noPhone: { fontSize: 13, color: colors.textFaint },
  actions: { gap: space(2) },
  actBtn: { borderRadius: radii.md, paddingHorizontal: space(3), paddingVertical: space(2), minWidth: 56, alignItems: 'center' },
  actText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
