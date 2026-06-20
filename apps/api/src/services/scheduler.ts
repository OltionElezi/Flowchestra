/**
 * Scheduled team reminders. Every minute, finds events whose notifyAt has arrived
 * (and not yet sent) across all tenants, emails the management team, records a
 * notification, and marks the event notified. Uses the elevated adminDb (RLS-bypass)
 * to scan cross-tenant; every write is explicitly tenant-scoped.
 */
import { and, eq, inArray, isNotNull, lte } from 'drizzle-orm';
import { adminDb, schema } from '../db/client.js';
import { sendEmail } from './email.js';
import { emitToTenant } from '../socket.js';
import { REALTIME_EVENTS } from '@flowchestra/shared';

const ACTIVE = ['proposal', 'approved', 'scheduled', 'setup', 'live'] as const;

async function runOnce(now: Date): Promise<void> {
  const due = await adminDb
    .select({ id: schema.event.id, tenantId: schema.event.tenantId, name: schema.event.name, startsAt: schema.event.startsAt, spaceId: schema.event.spaceId })
    .from(schema.event)
    .where(and(
      isNotNull(schema.event.notifyAt),
      eq(schema.event.notifySent, false),
      lte(schema.event.notifyAt, now),
      inArray(schema.event.status, [...ACTIVE]),
    ))
    .limit(50);

  for (const ev of due) {
    // Management team of this tenant (write roles, active).
    const team = await adminDb
      .select({ membershipId: schema.membership.id, email: schema.user.email, name: schema.user.name })
      .from(schema.membership)
      .innerJoin(schema.user, eq(schema.membership.userId, schema.user.id))
      .where(and(eq(schema.membership.tenantId, ev.tenantId), inArray(schema.membership.role, ['owner', 'admin', 'ops']), eq(schema.membership.status, 'active')));

    const when = ev.startsAt ? new Date(ev.startsAt).toLocaleString('en-GB') : 'soon';
    const subject = `Upcoming event: ${ev.name}`;
    const text = `"${ev.name}" starts ${when}. Please confirm setup readiness.`;
    await sendEmail({ to: team.map((t) => t.email), subject, text }).catch(() => undefined);

    // In-app notification per recipient + realtime ping.
    if (team.length) {
      await adminDb.insert(schema.notification).values(team.map((t) => ({
        tenantId: ev.tenantId, recipientMembershipId: t.membershipId, kind: 'reminder', title: subject, body: text,
      })));
    }
    await adminDb.update(schema.event).set({ notifySent: true, updatedAt: now }).where(eq(schema.event.id, ev.id));
    emitToTenant(ev.tenantId, REALTIME_EVENTS.notification, { title: subject });
    // eslint-disable-next-line no-console
    console.log(`[scheduler] reminded ${team.length} for "${ev.name}"`);
  }
}

let timer: NodeJS.Timeout | null = null;
export function startNotifyScheduler(): void {
  if (timer) return;
  const tick = () => runOnce(new Date()).catch((e) => console.error('[scheduler]', (e as Error).message));
  timer = setInterval(tick, 60_000);
  setTimeout(tick, 5_000); // first run shortly after boot
}
export function stopNotifyScheduler(): void {
  if (timer) { clearInterval(timer); timer = null; }
}
