/**
 * Flowchestra mobile — a HYBRID app. The Home tab is the full web console in a WebView
 * (and the auth bridge); the other tabs are native: team Messages, the Team directory with
 * in-app calling, and Tasks. One login (bridged from the console) unlocks them all.
 */
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from './src/auth/SessionContext';
import { CallProvider } from './src/calling/CallProvider';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SessionProvider>
        <CallProvider>
          <RootNavigator />
        </CallProvider>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
