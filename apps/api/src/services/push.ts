/**
 * Expo push delivery. Sends a notification to every registered device of the given
 * memberships via the Expo Push API (no SDK; global fetch). Strictly best-effort: any
 * failure is swallowed so a chat post or call never fails because push was unreachable.
 *
 * Background delivery on a standalone Android APK additionally requires FCM credentials
 * (google-services.json + the FCM key uploaded to the Expo project) and a dev/EAS build —
 * see BUILD.md. Foreground notifications + in-app realtime work without that.
 */
import { inArray } from 'drizzle-orm';
import { schema, withTenant, type TenantContext } from '../db/client.js';

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

export interface PushPayload {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

/** Push to all device tokens of the given memberships (RLS-scoped to ctx.tenantId). */
export async function sendPushToMemberships(
  ctx: TenantContext,
  membershipIds: string[],
  msg: PushPayload,
): Promise<void> {
  if (!ctx.tenantId || membershipIds.length === 0) return;
  let tokens: string[] = [];
  try {
    const rows = await withTenant(ctx, (tx) =>
      tx
        .select({ token: schema.deviceToken.expoPushToken })
        .from(schema.deviceToken)
        .where(inArray(schema.deviceToken.membershipId, membershipIds)),
    );
    tokens = [...new Set(rows.map((r) => r.token))];
  } catch {
    return;
  }
  if (tokens.length === 0) return;

  // Expo accepts up to 100 messages per request.
  for (let i = 0; i < tokens.length; i += 100) {
    const batch = tokens.slice(i, i + 100).map((to) => ({
      to,
      title: msg.title,
      body: msg.body,
      data: msg.data ?? {},
      sound: 'default',
      priority: 'high',
      channelId: 'default',
    }));
    try {
      await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(batch),
      });
    } catch {
      /* best-effort: ignore network/Expo errors */
    }
  }
}
