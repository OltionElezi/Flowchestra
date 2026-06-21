/**
 * Space matching — scores each space for an event by capacity fit (system/architecture.md
 * "Matching"). Best fit is the smallest space that still seats everyone; oversized or
 * undersized spaces score lower. Returns a ranked list with a confidence percentage.
 */
import { and, inArray, isNull } from 'drizzle-orm';
import type { Db } from '../db/client.js';
import { schema } from '../db/client.js';

/** Kinds that can host an event. Leased units / corridors / entrances are excluded. */
export const BOOKABLE_KINDS = ['hall', 'outdoor'] as const;

export interface SpaceMatch {
  spaceId: string;
  name: string;
  color: string | null;
  capacity: number;
  match: number; // 0..100
  fits: boolean;
}

export async function matchSpaces(tx: Db, attendees: number): Promise<SpaceMatch[]> {
  // Only event-bookable spaces: a hall/outdoor that is NOT leased to a business
  // (tenantName set = a company occupies it, so it never hosts events).
  const spaces = await tx.select().from(schema.space).where(
    and(isNull(schema.space.tenantName), inArray(schema.space.kind, [...BOOKABLE_KINDS])),
  );
  const scored = spaces.map((s) => {
    let match: number;
    if (s.capacity >= attendees) {
      // Perfect-ish when capacity is just above need; decays as the room gets oversized.
      const slack = (s.capacity - attendees) / Math.max(s.capacity, 1);
      match = Math.round(100 - slack * 45);
    } else {
      // Too small — penalised by how far short it falls.
      const short = (attendees - s.capacity) / Math.max(attendees, 1);
      match = Math.round(Math.max(0, 55 - short * 80));
    }
    return {
      spaceId: s.id,
      name: s.name,
      color: s.color,
      capacity: s.capacity,
      match,
      fits: s.capacity >= attendees,
    };
  });
  return scored.sort((a, b) => b.match - a.match);
}
