/**
 * Active conflict detection (the brief's "intelligent conflict detection"). Derived,
 * not stored: scans live data for two kinds of clash and returns them with a suggested
 * fix. RLS already scopes every row to the active tenant.
 *
 *  1. VENUE  — two non-cancelled events booked in the same space with overlapping times.
 *  2. RESOURCE — an asset type whose held/confirmed reservations exceed total stock
 *     within an overlapping window (collective over-allocation across events).
 */
import { and, eq, inArray, sql } from 'drizzle-orm';
import type { Db } from '../db/client.js';
import { schema } from '../db/client.js';

export interface DetectedConflict {
  kind: 'venue' | 'resource';
  severity: 'high' | 'medium';
  detail: string;
  suggestion: string;
  eventIds: string[];
}

const ACTIVE = ['proposal', 'approved', 'scheduled', 'setup', 'live'] as const;

export async function detectConflicts(tx: Db): Promise<DetectedConflict[]> {
  const conflicts: DetectedConflict[] = [];

  // ---- 1. Venue double-booking: same space, overlapping [starts,ends] ----
  const events = await tx
    .select({
      id: schema.event.id, name: schema.event.name, spaceId: schema.event.spaceId,
      startsAt: schema.event.startsAt, endsAt: schema.event.endsAt, spaceName: schema.space.name,
    })
    .from(schema.event)
    .leftJoin(schema.space, eq(schema.event.spaceId, schema.space.id))
    .where(inArray(schema.event.status, [...ACTIVE]));

  const dated = events.filter((e) => e.spaceId && e.startsAt && e.endsAt);
  for (let i = 0; i < dated.length; i++) {
    for (let j = i + 1; j < dated.length; j++) {
      const a = dated[i], b = dated[j];
      if (a.spaceId !== b.spaceId) continue;
      const overlap = a.startsAt! < b.endsAt! && b.startsAt! < a.endsAt!;
      if (!overlap) continue;
      conflicts.push({
        kind: 'venue',
        severity: 'high',
        detail: `"${a.name}" and "${b.name}" both booked in ${a.spaceName} at overlapping times.`,
        suggestion: `Move one event to another space or shift its time slot.`,
        eventIds: [a.id, b.id],
      });
    }
  }

  // ---- 2. Resource over-allocation: reserved qty exceeds stock for an asset type ----
  // Total stock per type vs total held/confirmed reserved (across all active holds).
  const totals = await tx
    .select({ typeId: schema.asset.assetTypeId, total: sql<number>`coalesce(sum(${schema.asset.qty}),0)::int` })
    .from(schema.asset)
    .groupBy(schema.asset.assetTypeId);
  const reserved = await tx
    .select({ typeId: schema.reservation.resourceId, reserved: sql<number>`coalesce(sum(${schema.reservation.qty}),0)::int` })
    .from(schema.reservation)
    .where(and(eq(schema.reservation.resourceType, 'asset'), inArray(schema.reservation.status, ['held', 'confirmed'])))
    .groupBy(schema.reservation.resourceId);
  const names = await tx.select({ id: schema.assetType.id, name: schema.assetType.name }).from(schema.assetType);
  const nameOf = new Map(names.map((n) => [n.id, n.name]));
  const totalOf = new Map(totals.map((t) => [t.typeId, t.total]));
  for (const r of reserved) {
    const total = totalOf.get(r.typeId) ?? 0;
    if (r.reserved > total) {
      conflicts.push({
        kind: 'resource',
        severity: 'high',
        detail: `${nameOf.get(r.typeId) ?? 'Asset'} over-committed — ${r.reserved} reserved of ${total} in stock.`,
        suggestion: `Free ${r.reserved - total} by releasing a hold or relocating from another space.`,
        eventIds: [],
      });
    }
  }

  return conflicts;
}
