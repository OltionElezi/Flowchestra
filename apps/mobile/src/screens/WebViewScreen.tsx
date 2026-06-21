/**
 * Home tab — the full Flowchestra web console in a WebView. It also carries the auth
 * BRIDGE: when the user signs in (or switches workspace) in the console, the web app posts
 * its session here (apps/web/src/lib/nativeBridge.ts) and we hand it to SessionContext so
 * the native tabs (Messages, Team, Tasks, Calls) reuse the same login.
 */
import React, { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useSession } from '../auth/SessionContext';
import { type Session } from '../auth/sessionStore';
import { colors } from '../theme/theme';

const WEB_URL = (Constants.expoConfig?.extra as { webUrl?: string } | undefined)?.webUrl ?? 'http://localhost:5173';

// Mark the page as running inside the native shell (lets the web subtly adapt if needed).
const INJECT_BEFORE = 'window.__FC_NATIVE__ = true; true;';

export function WebViewScreen() {
  const { setFromBridge, signOut } = useSession();
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);

  const onMessage = (e: WebViewMessageEvent) => {
    let msg: { type?: string; payload?: Omit<Session, never> };
    try { msg = JSON.parse(e.nativeEvent.data); } catch { return; }
    if (!msg?.type || !msg.type.startsWith('fc.')) return; // ignore non-namespaced traffic
    if (msg.type === 'fc.session' && msg.payload) void setFromBridge(msg.payload as Session);
    else if (msg.type === 'fc.session.cleared') void signOut();
  };

  return (
    <View style={styles.flex}>
      <WebView
        ref={webRef}
        source={{ uri: WEB_URL }}
        style={styles.flex}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onMessage={onMessage}
        injectedJavaScriptBeforeContentLoaded={INJECT_BEFORE}
        originWhitelist={['*']}
        domStorageEnabled
        javaScriptEnabled
        sharedCookiesEnabled
        startInLoadingState
      />
      {loading && (
        <View style={styles.loader} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.brand} />
          <Text style={styles.brand}>Flowchestra</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.canvas },
  loader: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.concrete900, gap: 14 },
  brand: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: 1 },
});
