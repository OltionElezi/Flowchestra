/**
 * Geometry helpers for the 3D building view. The floor plane is X/Z with Y up, so a
 * room's grid position is (posX, posZ); posZ is depth, never screen-vertical. Grid units
 * are multiplied by CELL to get three.js world coordinates.
 */
export interface Room3D {
  id: string;
  name: string;
  kind: string;
  capacity: number;
  color: string | null;
  floorId: string | null;
  tenantName: string | null;
  unitCode: string | null;
  posX: number | null;
  posZ: number | null;
  sizeW: number | null;
  sizeD: number | null;
  rotation: number | null;
}
export interface Floor3D { id: string; name: string; level: number }

export const CELL = 3;
export const GREY = '#cbd5e1';

export const worldX = (posX: number) => posX * CELL;
export const worldZ = (posZ: number) => posZ * CELL;

/** Capacity → cube height (taller = more people). Cosmetic, never persisted. */
export function cubeHeight(capacity: number): number {
  const t = Math.max(0, Math.min(1, capacity / 200));
  return 1.5 + t * 4.5; // 1.5 → 6
}

/** Deterministic ring placement (echoes the Pyramid's radial plan). */
export function ringPositions(rooms: Room3D[]): Map<string, { posX: number; posZ: number }> {
  const sorted = [...rooms].sort((a, b) => (a.unitCode ?? a.name).localeCompare(b.unitCode ?? b.name));
  const n = sorted.length;
  const r = Math.max(6, Math.ceil(n / 1.2));
  const out = new Map<string, { posX: number; posZ: number }>();
  sorted.forEach((room, i) => {
    const angle = (2 * Math.PI * i) / Math.max(1, n);
    out.set(room.id, { posX: Math.round(Math.cos(angle) * r), posZ: Math.round(Math.sin(angle) * r) });
  });
  return out;
}

/**
 * Resolve every room's position: use the stored posX/posZ when present, otherwise fall
 * back to a generated ring slot so the floor is never empty (even before "Generate").
 */
export function resolvePositions(rooms: Room3D[]): (Room3D & { posX: number; posZ: number })[] {
  const ring = ringPositions(rooms);
  return rooms.map((room) => {
    if (room.posX != null && room.posZ != null) return { ...room, posX: room.posX, posZ: room.posZ };
    const slot = ring.get(room.id) ?? { posX: 0, posZ: 0 };
    return { ...room, posX: slot.posX, posZ: slot.posZ };
  });
}
