/**
 * Flowchestra mobile — a native shell that renders the Vite web app in a WebView.
 * One UI to maintain; the shell adds native chrome (status bar, safe area, pull
 * affordances) and is the place to layer push notifications / camera-QR later.
 *
 * Point WEB_URL at your deployed web app for device testing. On a physical device,
 * localhost won't resolve to your dev machine — use your LAN IP (e.g. http://192.168.x.x:5173).
 */
import { useRef, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, View, Text, RefreshControl, ScrollView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';

const WEB_URL =
  (Constants.expoConfig?.extra as { webUrl?: string } | undefined)?.webUrl ?? 'http://localhost:5173';

const CONCRETE_900 = '#1a1814';
const CONCRETE_50 = '#f7f6f3';

export default function App() {
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    webRef.current?.reload();
    setTimeout(() => setRefreshing(false), 800);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.flex}
        scrollEnabled={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
      >
        <WebView
          ref={webRef}
          source={{ uri: WEB_URL }}
          style={styles.flex}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          originWhitelist={['*']}
          domStorageEnabled
          javaScriptEnabled
          // Keep auth/session storage between launches.
          sharedCookiesEnabled
          startInLoadingState
        />
      </ScrollView>
      {loading && (
        <View style={styles.loader} pointerEvents="none">
          <ActivityIndicator size="large" color="#5b3fe3" />
          <Text style={styles.brand}>Flowchestra</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CONCRETE_900 },
  flex: { flex: 1, flexGrow: 1, backgroundColor: CONCRETE_50 },
  loader: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CONCRETE_900,
    gap: 14,
  },
  brand: { color: '#fff', fontSize: 16, fontWeight: '600', letterSpacing: 1 },
});
