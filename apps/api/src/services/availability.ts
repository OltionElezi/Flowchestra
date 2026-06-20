/**
 * Live availability — derived, never stored (system/database.md §"Live availability").
 * For each asset type (product): total stock summed ACROSS warehouses, minus the qty
 * held/confirmed by reservations that overlap the requested window. Reservations are
 * tenant-wide by asset type (not per warehouse) in this phase. RLS scopes every row to
 * the active tenant.
 */
import { and, eq, inArray, sql } from 'drizzle-orm';
import type { Db } from '../db/client.js';
import { schema } from '../db/client.js';

export interface WarehouseQty { warehouseId: string; warehouseName: string; qty: number }
export interface AvailabilityRow {
  assetTypeId: string;
  name: string;
  category: string;
  unit: string;
  icon: string | null;
  total: number;
  reserved: number;
  available: number;
  byWarehouse: WarehouseQty[];
}

export async function availabilityByType(
  tx: Db,
  window?: { from: Date; to: Date },
): Promise<AvailabilityRow[]> {
  const types = await tx.select().from(schema.assetType);
  if (!types.length) return [];

  // Per-warehouse stock rows (joined to warehouse for the name).
  const stockRows = await tx
    .select({
      assetTypeId: schema.stock.assetTypeId,
      warehouseId: schema.stock.warehouseId,
      warehouseName: schema.warehouse.name,
      qty: schema.stock.qty,
    })
    .from(schema.stock)
    .innerJoin(schema.warehouse, eq(schema.stock.warehouseId, schema.warehouse.id));

  const totalMap = new Map<string, number>();
  const byWh = new Map<string, WarehouseQty[]>();
  for (const r of stockRows) {
    totalMap.set(r.assetTypeId, (totalMap.get(r.assetTypeId) ?? 0) + r.qty);
    const arr = byWh.get(r.assetTypeId) ?? [];
    arr.push({ warehouseId: r.warehouseId, warehouseName: r.warehouseName, qty: r.qty });
    byWh.set(r.assetTypeId, arr);
  }

  // Reserved qty per type within the window — unchanged model (reservation.resource_id
  // holds the asset_type id; summed tenant-wide regardless of warehouse).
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
      icon: t.icon ?? null,
      total,
      reserved: res,
      available: Math.max(0, total - res),
      byWarehouse: byWh.get(t.id) ?? [],
    };
  });
}
