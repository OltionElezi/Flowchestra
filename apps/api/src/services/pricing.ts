/**
 * Venue hire pricing resolves most-specific-first: room → floor → building default.
 * pg numeric columns come back as strings, so coerce with Number().
 */
import { eq } from 'drizzle-orm';
import type { Db, TenantContext } from '../db/client.js';
import { schema } from '../db/client.js';

const num = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** Hourly hire rate for a space: room price, else its floor price, else building default. */
export async function resolveHourlyRate(tx: Db, ctx: TenantContext, spaceId: string | null): Promise<number> {
  // Building default (tenant is global — guard by id).
  const [t] = await tx.select({ price: schema.tenant.defaultHourlyPrice }).from(schema.tenant).where(eq(schema.tenant.id, ctx.tenantId!));
  let rate = num(t?.price) ?? 100;

  if (spaceId) {
    const [sp] = await tx
      .select({ price: schema.space.hourlyPrice, floorId: schema.space.floorId })
      .from(schema.space)
      .where(eq(schema.space.id, spaceId));
    if (sp) {
      if (sp.floorId) {
        const [fl] = await tx.select({ price: schema.floor.hourlyPrice }).from(schema.floor).where(eq(schema.floor.id, sp.floorId));
        const floorRate = num(fl?.price);
        if (floorRate !== null) rate = floorRate;
      }
      const roomRate = num(sp.price);
      if (roomRate !== null) rate = roomRate;
    }
  }
  return rate;
}
