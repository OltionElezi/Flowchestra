/**
 * Expo push registration. Asks for notification permission and returns the device's Expo
 * push token (or null if denied / running in a simulator / no EAS project configured).
 * The token is sent to POST /devices so the API can push new-message alerts.
 *
 * NOTE: background delivery on a standalone Android APK additionally needs FCM
 * credentials + a dev/EAS build (see BUILD.md). Foreground notifications + the in-app
 * realtime socket work without that.
 */
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

// Show notifications even while the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPush(): Promise<string | null> {
  if (!Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Flowchestra',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#4a32d6',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let granted = existing.granted || existing.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;
  if (!granted) {
    const req = await Notifications.requestPermissionsAsync();
    granted = req.granted || req.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED;
  }
  if (!granted) return null;

  try {
    const projectId =
      (Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined)?.eas?.projectId ??
      (Constants as { easConfig?: { projectId?: string } }).easConfig?.projectId;
    const token = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return token.data;
  } catch {
    // No EAS project configured yet — push will be enabled once FCM/EAS is set up.
    return null;
  }
}
