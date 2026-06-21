/** Bottom tabs: Home (web console), Messages, Team, Tasks. A header bell on the native
 *  tabs opens the Notifications center. */
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WebViewScreen } from '../screens/WebViewScreen';
import { ConversationListScreen } from '../screens/ConversationListScreen';
import { ContactsScreen } from '../screens/ContactsScreen';
import { MyTasksScreen } from '../screens/MyTasksScreen';
import { colors } from '../theme/theme';
import type { RootStackParamList } from './navigationRef';

const Tab = createBottomTabNavigator();

function TabIcon({ letter, color }: { letter: string; color: string }) {
  return (
    <View style={{ width: 26, height: 26, borderRadius: 7, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color, fontWeight: '800', fontSize: 13 }}>{letter}</Text>
    </View>
  );
}

function BellButton() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return (
    <TouchableOpacity onPress={() => nav.navigate('Notifications')} style={{ paddingHorizontal: 16 }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.brand, fontWeight: '800', fontSize: 13 }}>!</Text>
      </View>
    </TouchableOpacity>
  );
}

export function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.textMuted,
        headerStyle: { backgroundColor: colors.card },
        headerTitleStyle: { color: colors.textStrong, fontWeight: '700' },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        headerRight: () => <BellButton />,
      }}
    >
      <Tab.Screen name="Home" component={WebViewScreen}
        options={{ headerShown: false, tabBarIcon: ({ color }) => <TabIcon letter="F" color={color} /> }} />
      <Tab.Screen name="Messages" component={ConversationListScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon letter="M" color={color} /> }} />
      <Tab.Screen name="Team" component={ContactsScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon letter="T" color={color} /> }} />
      <Tab.Screen name="Tasks" component={MyTasksScreen}
        options={{ tabBarIcon: ({ color }) => <TabIcon letter="✓" color={color} /> }} />
    </Tab.Navigator>
  );
}
