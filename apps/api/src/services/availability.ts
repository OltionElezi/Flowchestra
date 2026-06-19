/**
 * Live availability — derived, never stored (system/database.md §"Live availability").
 * For each asset type: total qty minus the qty held/confirmed by reservations that
 * overlap the requested window. RLS already scopes every row to the active tenant.
 */
import { and, eq, inArray, sql } from 'drizzle-orm';
import type { Db } from '../db/client.js';
import { schema } from '../db/client.js';

export interface AvailabilityRow {
  assetTypeId: string;
  name: string;
  category: string;
  unit: string;
  total: number;
  reserved: number;
  available: number;
}

export async function availabilityByType(
  tx: Db,
  window?: { from: Date; to: Date },
): Promise<AvailabilityRow[]> {
  const types = await tx.select().from(schema.assetType);
  if (!types.length) return [];

  // total qty per type
  const totals = await tx
    .select({
      assetTypeId: schema.asset.assetTypeId,
      total: sql<number>`coalesce(sum(${schema.asset.qty}), 0)::int`,
    })
    .from(schema.asset)
    .groupBy(schema.asset.assetTypeId);
  const totalMap = new Map(totals.map((t) => [t.assetTypeId, t.total]));

  // Reserved qty per type within the window. Asset reservations are by TYPE (batch
  // model): reservation.resource_id holds the asset_type id, so we group by it directly
  // — no join to individual assets (which don't carry per-reservation rows).
  const conds = [
    eq(schema.reservation.resourceType, 'asset'),
    inArray(schema.reservation.status, ['held', 'confirmed']),
  ];
  if (window) {
    conds.push(
      sql`tstzrange(${schema.reservation.startsAt}, ${schema.reservation.endsAt}) && tstzrange(${window.from.toISOString()}, ${window.to.toISOString()})`,
    );
  }
  const reserved = await tx
    .select({
      assetTypeId: schema.reservation.resourceId,
      reserved: sql<number>`coalesce(sum(${schema.reservation.qty}), 0)::int`,
    })
    .from(schema.reservation)
    .where(and(...conds))
    .groupBy(schema.reservation.resourceId);
  const reservedMap = new Map(reserved.map((r) => [r.assetTypeId, r.reserved]));

  return types.map((t) => {
    const total = totalMap.get(t.id) ?? 0;
    const res = reservedMap.get(t.id) ?? 0;
    return {
      assetTypeId: t.id,
      name: t.name,
      category: t.category,
      unit: t.unit,
      total,
      reserved: res,
      available: Math.max(0, total - res),
    };
  });
}
