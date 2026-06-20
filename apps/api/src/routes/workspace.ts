/**
 * Tenant-scoped data routes (the management console's read/write surface). Every
 * handler runs through withTenant(req.ctx), so RLS guarantees rows belong to the
 * active tenant — handlers never filter by tenant_id themselves.
 */
import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  transitionSchema,
  eventRequestSchema,
  copilotAskSchema,
  inviteMemberSchema,
  updateMemberSchema,
  warehouseSchema,
  productSchema,
  stockSetSchema,
  floorSchema,
  roomSchema,
  canTransition,
  EVENT_TRANSITIONS,
  ROLE_RANK,
  REALTIME_EVENTS,
  type EventStatus,
  type Role,
} from '@flowchestra/shared';
import { db, schema, withTenant } from '../db/client.js';
import { availabilityByType } from '../services/availability.js';
import { audit } from '../services/audit.js';
import { emitToTenant } from '../socket.js';
import { HttpError } from '../plugins/auth.js';
import { parseIntake, askCopilot } from '../services/ai.js';
import { matchSpaces } from '../services/matching.js';
import { buildTaskPlan } from '../services/plan.js';
import { detectConflicts } from '../services/conflicts.js';
import { resolveHourlyRate } from '../services/pricing.js';

export async function workspaceRoutes(app: FastifyInstance) {
  const visibleTeam = (req: { auth?: { role: Role | null; team?: string | null } }) =>
    req.auth?.role === 'crew' && req.auth.team ? req.auth.team : null;

  /* ---- Spaces ---- */
  app.get('/spaces', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) => tx.select().from(schema.space).orderBy(schema.space.name)),
  );

  // Create a room (admin). Links to a floor; capacity + optional hire price.
  app.post('/spaces', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = roomSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [created] = await tx.insert(schema.space).values({
        tenantId: req.ctx.tenantId!, name: b.name, kind: b.kind, capacity: b.capacity,
        floorId: b.floorId ?? null, hourlyPrice: b.hourlyPrice != null ? String(b.hourlyPrice) : null,
        color: b.color ?? null, features: b.features ?? [],
      }).returning();
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'space.create', entity: 'space', entityId: created.id, after: { name: created.name } });
      return created;
    });
  });

  app.patch<{ Params: { id: string } }>('/spaces/:id', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = roomSchema.partial().parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [updated] = await tx.update(schema.space).set({
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.kind !== undefined ? { kind: b.kind } : {}),
        ...(b.capacity !== undefined ? { capacity: b.capacity } : {}),
        ...(b.floorId !== undefined ? { floorId: b.floorId } : {}),
        ...(b.hourlyPrice !== undefined ? { hourlyPrice: b.hourlyPrice != null ? String(b.hourlyPrice) : null } : {}),
        ...(b.color !== undefined ? { color: b.color } : {}),
        ...(b.features !== undefined ? { features: b.features } : {}),
        updatedAt: new Date(),
      }).where(eq(schema.space.id, req.params.id)).returning();
      if (!updated) throw new HttpError(404, 'Room not found');
      return updated;
    });
  });

  app.delete<{ Params: { id: string } }>('/spaces/:id', { onRequest: app.requireRole('owner', 'admin') }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const [r] = await tx.delete(schema.space).where(eq(schema.space.id, req.params.id)).returning();
      if (!r) throw new HttpError(404, 'Room not found');
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'space.delete', entity: 'space', entityId: r.id, before: { name: r.name } });
      return { id: r.id, deleted: true };
    }),
  );

  /* ---- Floors ---- */
  app.get('/floors', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) => tx.select().from(schema.floor).orderBy(asc(schema.floor.level))),
  );

  app.post('/floors', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = floorSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [created] = await tx.insert(schema.floor).values({
        tenantId: req.ctx.tenantId!, name: b.name, level: b.level, capacity: b.capacity,
        hourlyPrice: b.hourlyPrice != null ? String(b.hourlyPrice) : null,
      }).returning();
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'floor.create', entity: 'floor', entityId: created.id, after: { name: created.name } });
      return created;
    });
  });

  app.patch<{ Params: { id: string } }>('/floors/:id', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = floorSchema.partial().parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [updated] = await tx.update(schema.floor).set({
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.level !== undefined ? { level: b.level } : {}),
        ...(b.capacity !== undefined ? { capacity: b.capacity } : {}),
        ...(b.hourlyPrice !== undefined ? { hourlyPrice: b.hourlyPrice != null ? String(b.hourlyPrice) : null } : {}),
        updatedAt: new Date(),
      }).where(eq(schema.floor.id, req.params.id)).returning();
      if (!updated) throw new HttpError(404, 'Floor not found');
      return updated;
    });
  });

  app.delete<{ Params: { id: string } }>('/floors/:id', { onRequest: app.requireRole('owner', 'admin') }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const [r] = await tx.delete(schema.floor).where(eq(schema.floor.id, req.params.id)).returning();
      if (!r) throw new HttpError(404, 'Floor not found');
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'floor.delete', entity: 'floor', entityId: r.id, before: { name: r.name } });
      return { id: r.id, deleted: true };
    }),
  );

  /* ---- Building view: spaces grouped by floor, with the next event per space ----
     Models a real venue (e.g. the Pyramid of Tirana: Kati -1/0/1/3, each a ring of
     numbered radial units). Floors are ordered by floor_level. */
  app.get('/building', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const spaces = await tx.select().from(schema.space).orderBy(asc(schema.space.unitCode), asc(schema.space.name));
      // Next/active event per space (upcoming or in-flight), to show occupancy.
      const live = await tx
        .select({
          id: schema.event.id, name: schema.event.name, status: schema.event.status,
          startsAt: schema.event.startsAt, spaceId: schema.event.spaceId,
        })
        .from(schema.event)
        .where(inArray(schema.event.status, ['approved', 'scheduled', 'setup', 'live']))
        .orderBy(asc(schema.event.startsAt));
      const nextBySpace = new Map<string, { id: string; name: string; status: string; startsAt: Date | null }>();
      for (const e of live) {
        if (e.spaceId && !nextBySpace.has(e.spaceId)) nextBySpace.set(e.spaceId, e);
      }

      // Group into floors ordered by level (nulls last).
      const byFloor = new Map<string, { floor: string; floorLevel: number | null; spaces: unknown[] }>();
      for (const s of spaces) {
        const key = s.floor ?? 'Unassigned';
        if (!byFloor.has(key)) byFloor.set(key, { floor: key, floorLevel: s.floorLevel, spaces: [] });
        byFloor.get(key)!.spaces.push({ ...s, nextEvent: nextBySpace.get(s.id) ?? null });
      }
      const floors = [...byFloor.values()].sort((a, b) => {
        const al = a.floorLevel ?? 99, bl = b.floorLevel ?? 99;
        return al - bl;
      });
      return { floors, totals: { floors: floors.length, spaces: spaces.length, occupied: nextBySpace.size } };
    }),
  );

  /* ---- Inventory / availability ---- */
  app.get('/inventory', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => ({ types: await availabilityByType(tx) })),
  );

  /* ---- Warehouses (stock locations, e.g. Magazina Tirane) ---- */
  app.get('/warehouses', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) => tx.select().from(schema.warehouse).orderBy(asc(schema.warehouse.name))),
  );
  app.post('/warehouses', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = warehouseSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [created] = await tx.insert(schema.warehouse).values({
        tenantId: req.ctx.tenantId!, name: b.name, city: b.city ?? null, address: b.address ?? null,
      }).returning();
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'warehouse.create', entity: 'warehouse', entityId: created.id, after: { name: created.name } });
      return created;
    });
  });
  app.patch<{ Params: { id: string } }>('/warehouses/:id', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = warehouseSchema.partial().parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [updated] = await tx.update(schema.warehouse).set({
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.city !== undefined ? { city: b.city } : {}),
        ...(b.address !== undefined ? { address: b.address } : {}),
        updatedAt: new Date(),
      }).where(eq(schema.warehouse.id, req.params.id)).returning();
      if (!updated) throw new HttpError(404, 'Warehouse not found');
      return updated;
    });
  });
  app.delete<{ Params: { id: string } }>('/warehouses/:id', { onRequest: app.requireRole('owner', 'admin') }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const [r] = await tx.delete(schema.warehouse).where(eq(schema.warehouse.id, req.params.id)).returning();
      if (!r) throw new HttpError(404, 'Warehouse not found');
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'warehouse.delete', entity: 'warehouse', entityId: r.id, before: { name: r.name } });
      return { id: r.id, deleted: true };
    }),
  );

  /* ---- Products (asset types with icon) + per-warehouse stock ---- */
  // Products with per-warehouse stock breakdown + totals + live availability.
  app.get('/products', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => ({ products: await availabilityByType(tx) })),
  );
  app.post('/products', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = productSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [created] = await tx.insert(schema.assetType).values({
        tenantId: req.ctx.tenantId!, name: b.name, category: b.category, unit: b.unit, icon: b.icon ?? null,
      }).returning();
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'product.create', entity: 'asset_type', entityId: created.id, after: { name: created.name } });
      return created;
    });
  });
  app.patch<{ Params: { id: string } }>('/products/:id', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = productSchema.partial().parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [updated] = await tx.update(schema.assetType).set({
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.category !== undefined ? { category: b.category } : {}),
        ...(b.unit !== undefined ? { unit: b.unit } : {}),
        ...(b.icon !== undefined ? { icon: b.icon } : {}),
        updatedAt: new Date(),
      }).where(eq(schema.assetType.id, req.params.id)).returning();
      if (!updated) throw new HttpError(404, 'Product not found');
      return updated;
    });
  });
  app.delete<{ Params: { id: string } }>('/products/:id', { onRequest: app.requireRole('owner', 'admin') }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const [r] = await tx.delete(schema.assetType).where(eq(schema.assetType.id, req.params.id)).returning();
      if (!r) throw new HttpError(404, 'Product not found');
      await audit(tx, { tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'product.delete', entity: 'asset_type', entityId: r.id, before: { name: r.name } });
      return { id: r.id, deleted: true };
    }),
  );
  // Set the quantity of a product held in a warehouse (upsert).
  app.put<{ Params: { id: string } }>('/products/:id/stock', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const b = stockSetSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const [existing] = await tx.select().from(schema.stock).where(
        and(eq(schema.stock.assetTypeId, req.params.id), eq(schema.stock.warehouseId, b.warehouseId)),
      );
      let row;
      if (existing) {
        [row] = await tx.update(schema.stock).set({ qty: b.qty, updatedAt: new Date() }).where(eq(schema.stock.id, existing.id)).returning();
      } else {
        [row] = await tx.insert(schema.stock).values({
          tenantId: req.ctx.tenantId!, assetTypeId: req.params.id, warehouseId: b.warehouseId, qty: b.qty,
        }).returning();
      }
      return row;
    });
  });

  app.get<{ Querystring: { from?: string; to?: string } }>(
    '/availability',
    { onRequest: app.requireTenant },
    (req) => {
      const { from, to } = req.query;
      const window = from && to ? { from: new Date(from), to: new Date(to) } : undefined;
      return withTenant(req.ctx, async (tx) => ({ types: await availabilityByType(tx, window) }));
    },
  );

  /* ---- Events ---- */
  app.get<{ Querystring: { status?: string } }>(
    '/events',
    { onRequest: app.requireTenant },
    (req) =>
      withTenant(req.ctx, (tx) => {
        const q = tx
          .select({
            id: schema.event.id,
            name: schema.event.name,
            type: schema.event.type,
            status: schema.event.status,
            attendees: schema.event.attendees,
            readiness: schema.event.readiness,
            startsAt: schema.event.startsAt,
            endsAt: schema.event.endsAt,
            spaceId: schema.event.spaceId,
            spaceName: schema.space.name,
            spaceColor: schema.space.color,
          })
          .from(schema.event)
          .leftJoin(schema.space, eq(schema.event.spaceId, schema.space.id))
          .orderBy(desc(schema.event.startsAt));
        return req.query.status
          ? q.where(eq(schema.event.status, req.query.status as EventStatus))
          : q;
      }),
  );

  // Single event — the full operational picture for one event (the detail page).
  app.get<{ Params: { id: string } }>('/events/:id', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const [ev] = await tx
        .select({
          id: schema.event.id, name: schema.event.name, type: schema.event.type,
          status: schema.event.status, attendees: schema.event.attendees, readiness: schema.event.readiness,
          startsAt: schema.event.startsAt, endsAt: schema.event.endsAt, spaceId: schema.event.spaceId,
          spaceName: schema.space.name, spaceColor: schema.space.color, spaceFloor: schema.space.floor,
        })
        .from(schema.event)
        .leftJoin(schema.space, eq(schema.event.spaceId, schema.space.id))
        .where(eq(schema.event.id, req.params.id));
      if (!ev) throw new HttpError(404, 'Event not found');

      const taskTeam = visibleTeam(req);
      const tasks = await tx
        .select()
        .from(schema.task)
        .where(taskTeam ? and(eq(schema.task.eventId, ev.id), eq(schema.task.team, taskTeam)) : eq(schema.task.eventId, ev.id))
        .orderBy(asc(schema.task.createdAt));
      const [q] = await tx.select().from(schema.quote).where(eq(schema.quote.eventId, ev.id)).orderBy(desc(schema.quote.createdAt)).limit(1);
      const lines = q ? await tx.select().from(schema.quoteLine).where(eq(schema.quoteLine.quoteId, q.id)) : [];
      const reservations = await tx
        .select({
          id: schema.reservation.id, qty: schema.reservation.qty, status: schema.reservation.status,
          startsAt: schema.reservation.startsAt, endsAt: schema.reservation.endsAt, typeName: schema.assetType.name,
        })
        .from(schema.reservation)
        .leftJoin(schema.assetType, eq(schema.reservation.resourceId, schema.assetType.id))
        .where(eq(schema.reservation.eventId, ev.id));
      const recorded = await tx.select().from(schema.conflict).where(eq(schema.conflict.eventId, ev.id));
      const detected = (await detectConflicts(tx)).filter((c) => c.eventIds.includes(ev.id));

      return {
        event: ev,
        tasks,
        quote: q ? { id: q.id, total: q.total, currency: q.currency, status: q.status, lines } : null,
        reservations,
        conflicts: { recorded, detected },
        nextActions: EVENT_TRANSITIONS[ev.status as EventStatus],
      };
    }),
  );

  // Workflow transition — guarded by the state machine, audited, broadcast in realtime.
  app.post<{ Params: { id: string }; Body: { to: EventStatus } }>(
    '/events/:id/transition',
    { onRequest: [app.requireTenant, app.requireWrite] },
    async (req) => {
      const { to } = transitionSchema.parse(req.body);
      const result = await withTenant(req.ctx, async (tx) => {
        const [current] = await tx.select().from(schema.event).where(eq(schema.event.id, req.params.id));
        if (!current) throw new HttpError(404, 'Event not found');
        if (!canTransition(current.status, to)) {
          throw new HttpError(409, `Illegal transition ${current.status} → ${to}`);
        }
        const [updated] = await tx
          .update(schema.event)
          .set({ status: to, updatedAt: new Date() })
          .where(eq(schema.event.id, req.params.id))
          .returning();
        await audit(tx, {
          tenantId: req.ctx.tenantId!,
          actorId: req.ctx.userId,
          action: 'event.transition',
          entity: 'event',
          entityId: updated.id,
          before: { status: current.status },
          after: { status: to },
        });
        // Generate a real notification for this workflow change (tenant-wide).
        const [note] = await tx
          .insert(schema.notification)
          .values({
            tenantId: req.ctx.tenantId!,
            kind: 'workflow',
            title: `${updated.name} → ${to}`,
            body: `Moved from ${current.status} to ${to}.`,
          })
          .returning();
        return { updated, note };
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.eventChanged, {
        id: result.updated.id,
        status: result.updated.status,
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.notification, result.note);
      return result.updated;
    },
  );

  /* ---- Mission Control summary ---- */
  app.get('/dashboard', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const events = await tx
        .select({
          id: schema.event.id,
          name: schema.event.name,
          status: schema.event.status,
          attendees: schema.event.attendees,
          readiness: schema.event.readiness,
          startsAt: schema.event.startsAt,
          spaceName: schema.space.name,
          spaceColor: schema.space.color,
        })
        .from(schema.event)
        .leftJoin(schema.space, eq(schema.event.spaceId, schema.space.id))
        .where(inArray(schema.event.status, ['proposal', 'approved', 'scheduled', 'setup', 'live']))
        .orderBy(schema.event.startsAt);

      const inventory = await availabilityByType(tx);
      const [openConflicts] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(schema.conflict)
        .where(eq(schema.conflict.status, 'open'));
      const [spaceCount] = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.space);
      const detectedConflicts = await detectConflicts(tx); // live venue/resource scan

      return {
        events,
        inventory,
        detectedConflicts,
        kpis: {
          upcomingEvents: events.length,
          openConflicts: (openConflicts?.n ?? 0) + detectedConflicts.length,
          spaces: spaceCount?.n ?? 0,
        },
      };
    }),
  );

  /* ---- Conflicts (recorded) ---- */
  app.get('/conflicts', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx.select().from(schema.conflict).where(eq(schema.conflict.status, 'open')).orderBy(desc(schema.conflict.createdAt)),
    ),
  );

  /* ---- Active conflict detection: scan live data for venue/resource clashes ---- */
  app.get('/conflicts/scan', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => ({ detected: await detectConflicts(tx) })),
  );

  /* ---- Notifications ---- */
  app.get('/notifications', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx.select().from(schema.notification).orderBy(desc(schema.notification.createdAt)).limit(50),
    ),
  );

  /* ---- AI intake: free text → structured event_request ---- */
  app.post('/event-requests', { onRequest: [app.requireTenant, app.requireWrite] }, async (req) => {
    const { raw_text, channel } = eventRequestSchema.parse(req.body);
    const parsed = await parseIntake(raw_text);
    return withTenant(req.ctx, async (tx) => {
      const [created] = await tx
        .insert(schema.eventRequest)
        .values({
          tenantId: req.ctx.tenantId!,
          rawText: raw_text,
          channel,
          parsed: parsed.data,
          confidence: String(parsed.confidence),
          createdBy: req.ctx.userId,
        })
        .returning();
      return { request: created, parsed };
    });
  });

  /* ---- Copilot: grounded chat Q&A (multi-turn) ---- */
  app.post('/copilot/ask', { onRequest: app.requireTenant }, async (req) => {
    const { question, history } = copilotAskSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const inventory = await availabilityByType(tx);
      const spaces = await tx.select().from(schema.space);
      // Upcoming/active events so the copilot knows which spaces are taken and what's next.
      const events = await tx
        .select({ name: schema.event.name, status: schema.event.status, startsAt: schema.event.startsAt, spaceName: schema.space.name })
        .from(schema.event)
        .leftJoin(schema.space, eq(schema.event.spaceId, schema.space.id))
        .where(inArray(schema.event.status, ['proposal', 'approved', 'scheduled', 'setup', 'live']))
        .orderBy(asc(schema.event.startsAt))
        .limit(20);
      return askCopilot(question, { inventory, spaces, events }, history);
    });
  });

  /* ---- Audit log (read) ---- */
  app.get('/audit', { onRequest: app.requireRole('owner', 'admin') }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx.select().from(schema.auditLog).orderBy(desc(schema.auditLog.at)).limit(100),
    ),
  );

  /* ---- Assets (inventory table) ---- */
  app.get('/assets', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx
        .select({
          id: schema.asset.id,
          code: schema.asset.code,
          label: schema.asset.label,
          status: schema.asset.status,
          qty: schema.asset.qty,
          category: schema.assetType.category,
          typeName: schema.assetType.name,
          spaceName: schema.space.name,
        })
        .from(schema.asset)
        .innerJoin(schema.assetType, eq(schema.asset.assetTypeId, schema.assetType.id))
        .leftJoin(schema.space, eq(schema.asset.currentSpaceId, schema.space.id))
        .orderBy(asc(schema.asset.code)),
    ),
  );

  /* ---- Space matching (intake step) ---- */
  app.post('/match', { onRequest: app.requireTenant }, (req) => {
    const { attendees } = z.object({ attendees: z.number().int().positive() }).parse(req.body);
    return withTenant(req.ctx, async (tx) => ({ matches: await matchSpaces(tx, attendees) }));
  });

  /* ---- Create an event (from a matched request) + auto task plan ---- */
  const createEventSchema = z.object({
    name: z.string().min(1).max(200),
    type: z.string().optional(),
    attendees: z.number().int().nonnegative().default(0),
    spaceId: z.string().uuid().optional(),
    startsAt: z.string().datetime().optional(),
    endsAt: z.string().datetime().optional(),
    requestId: z.string().uuid().optional(),
  });
  app.post('/events', { onRequest: [app.requireTenant, app.requireWrite] }, async (req) => {
    const body = createEventSchema.parse(req.body);
    const result = await withTenant(req.ctx, async (tx) => {
      const [created] = await tx
        .insert(schema.event)
        .values({
          tenantId: req.ctx.tenantId!,
          name: body.name,
          type: body.type,
          attendees: body.attendees,
          spaceId: body.spaceId,
          startsAt: body.startsAt ? new Date(body.startsAt) : null,
          endsAt: body.endsAt ? new Date(body.endsAt) : null,
          requestId: body.requestId,
          status: 'review',
          readiness: '20',
        })
        .returning();

      let spaceName: string | null = null;
      if (created.spaceId) {
        const [sp] = await tx.select().from(schema.space).where(eq(schema.space.id, created.spaceId));
        spaceName = sp?.name ?? null;
      }
      // Auto-generate the operational task plan.
      const plan = buildTaskPlan({ name: created.name, attendees: created.attendees, spaceName });
      await tx.insert(schema.task).values(
        plan.map((p) => ({ tenantId: req.ctx.tenantId!, eventId: created.id, title: p.title, phase: p.phase, team: p.team, targetQty: p.qty ?? null })),
      );
      await audit(tx, {
        tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'event.create',
        entity: 'event', entityId: created.id, after: { name: created.name },
      });
      return created;
    });
    emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.eventChanged, { id: result.id, status: result.status });
    return result;
  });

  /* ---- Generate a quote for an event ---- */
  app.post<{ Params: { id: string } }>(
    '/events/:id/quote',
    { onRequest: [app.requireTenant, app.requireWrite] },
    async (req) =>
      withTenant(req.ctx, async (tx) => {
        const [ev] = await tx.select().from(schema.event).where(eq(schema.event.id, req.params.id));
        if (!ev) throw new HttpError(404, 'Event not found');
        const hours = ev.startsAt && ev.endsAt
          ? Math.max(1, Math.round((ev.endsAt.getTime() - ev.startsAt.getTime()) / 3.6e6))
          : 8;
        // Venue hire uses the room → floor → building rate; other lines deterministic.
        const rate = await resolveHourlyRate(tx, req.ctx, ev.spaceId);
        const lines = [
          { label: `Venue — ${ev.name} (${hours}h × ${rate})`, amount: hours * rate, kind: 'venue' as const },
          { label: 'AV package (projector + mics + stage)', amount: 200, kind: 'equipment' as const },
          { label: 'Staffing — crew', amount: Math.max(120, Math.ceil(ev.attendees / 45) * 40), kind: 'staffing' as const },
          { label: 'Cleaning & teardown', amount: 100, kind: 'cleaning' as const },
        ];
        const total = lines.reduce((s, l) => s + l.amount, 0);
        const [q] = await tx
          .insert(schema.quote)
          .values({ tenantId: req.ctx.tenantId!, eventId: ev.id, total: String(total), status: 'draft' })
          .returning();
        await tx.insert(schema.quoteLine).values(
          lines.map((l) => ({ tenantId: req.ctx.tenantId!, quoteId: q.id, label: l.label, amount: String(l.amount), kind: l.kind })),
        );
        await audit(tx, {
          tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'quote.create',
          entity: 'quote', entityId: q.id, after: { total },
        });
        return { quote: q, lines, total };
      }),
  );

  /* ---- Reserve assets for an event (atomic, availability-checked) ---- */
  const reserveSchema = z.object({
    items: z.array(z.object({ assetTypeId: z.string().uuid(), qty: z.number().int().positive() })).min(1),
    startsAt: z.string().datetime().optional(),
    endsAt: z.string().datetime().optional(),
  });
  app.post<{ Params: { id: string } }>(
    '/events/:id/reserve',
    { onRequest: [app.requireTenant, app.requireWrite] },
    async (req) => {
      const body = reserveSchema.parse(req.body);
      const result = await withTenant(req.ctx, async (tx) => {
        const [ev] = await tx.select().from(schema.event).where(eq(schema.event.id, req.params.id));
        if (!ev) throw new HttpError(404, 'Event not found');
        const from = body.startsAt ? new Date(body.startsAt) : ev.startsAt ?? new Date();
        const to = body.endsAt ? new Date(body.endsAt) : ev.endsAt ?? new Date(from.getTime() + 8 * 3.6e6);

        const avail = await availabilityByType(tx, { from, to });
        for (const item of body.items) {
          const a = avail.find((x) => x.assetTypeId === item.assetTypeId);
          if (!a) throw new HttpError(400, 'Unknown asset type');
          if (a.available < item.qty) {
            throw new HttpError(409, `Only ${a.available} ${a.name} available — needs ${item.qty}`);
          }
        }
        const reservations = await tx
          .insert(schema.reservation)
          .values(
            body.items.map((item) => ({
              tenantId: req.ctx.tenantId!, eventId: ev.id, resourceType: 'asset' as const,
              resourceId: item.assetTypeId, qty: item.qty, startsAt: from, endsAt: to, status: 'held' as const,
            })),
          )
          .returning();
        await audit(tx, {
          tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'reservation.create',
          entity: 'event', entityId: ev.id, after: { items: body.items },
        });
        const heldQty = body.items.reduce((sum, i) => sum + i.qty, 0);
        const [note] = await tx
          .insert(schema.notification)
          .values({
            tenantId: req.ctx.tenantId!,
            kind: 'reserved',
            title: 'Assets reserved',
            body: `${heldQty} item(s) held for ${ev.name}.`,
          })
          .returning();
        return { reservations, note };
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.reservationChanged, { eventId: req.params.id });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.notification, result.note);
      return result.reservations;
    },
  );

  /* ---- Delete an event (cascades reservations/tasks/quotes) ---- */
  app.delete<{ Params: { id: string } }>(
    '/events/:id',
    { onRequest: [app.requireTenant, app.requireWrite] },
    async (req) => {
      const result = await withTenant(req.ctx, async (tx) => {
        const [ev] = await tx.select().from(schema.event).where(eq(schema.event.id, req.params.id));
        if (!ev) throw new HttpError(404, 'Event not found');
        await tx.delete(schema.event).where(eq(schema.event.id, req.params.id));
        await audit(tx, {
          tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'event.delete',
          entity: 'event', entityId: ev.id, before: { name: ev.name },
        });
        return { id: ev.id, deleted: true };
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.eventChanged, { id: req.params.id, deleted: true });
      return result;
    },
  );

  /* ---- Tasks (operations planner) ---- */
  app.get<{ Params: { id: string } }>('/events/:id/tasks', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) => {
      const taskTeam = visibleTeam(req);
      const q = tx.select().from(schema.task);
      return (taskTeam
        ? q.where(and(eq(schema.task.eventId, req.params.id), eq(schema.task.team, taskTeam)))
        : q.where(eq(schema.task.eventId, req.params.id)))
        .orderBy(asc(schema.task.createdAt));
    }),
  );

  // Tenant-wide task board (the crew floor view): every task with its event + space.
  app.get('/tasks', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) => {
      const taskTeam = visibleTeam(req);
      const q = tx
        .select({
          id: schema.task.id,
          title: schema.task.title,
          phase: schema.task.phase,
          team: schema.task.team,
          done: schema.task.done,
          targetQty: schema.task.targetQty,
          doneQty: schema.task.doneQty,
          eventId: schema.task.eventId,
          eventName: schema.event.name,
          eventStatus: schema.event.status,
          startsAt: schema.event.startsAt,
          spaceName: schema.space.name,
          spaceColor: schema.space.color,
        })
        .from(schema.task)
        .innerJoin(schema.event, eq(schema.task.eventId, schema.event.id))
        .leftJoin(schema.space, eq(schema.event.spaceId, schema.space.id));
      return (taskTeam ? q.where(eq(schema.task.team, taskTeam)) : q)
        .orderBy(asc(schema.event.startsAt), asc(schema.task.createdAt));
    }),
  );

  // Toggle a task done. Crew may complete their own floor work (not just write-roles).
  app.patch<{ Params: { id: string }; Body: { done: boolean } }>(
    '/tasks/:id',
    { onRequest: app.requireRole('owner', 'admin', 'ops', 'crew') },
    async (req) => {
      const { done } = z.object({ done: z.boolean() }).parse(req.body);
      const updated = await withTenant(req.ctx, async (tx) => {
        const [u] = await tx
          .update(schema.task)
          .set({ done, updatedAt: new Date() })
          .where(eq(schema.task.id, req.params.id))
          .returning();
        if (!u) throw new HttpError(404, 'Task not found');
        return u;
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.taskChanged, updated);
      return updated;
    },
  );

  // Shared live counter for quantitative tasks: any crew member nudges doneQty by ±delta;
  // the update is atomic (LEAST/GREATEST clamp) so simultaneous taps never lose a count,
  // and the new value is broadcast to every crew screen in the tenant room in real time.
  app.patch<{ Params: { id: string }; Body: { delta: number } }>(
    '/tasks/:id/progress',
    { onRequest: app.requireRole('owner', 'admin', 'ops', 'crew') },
    async (req) => {
      const { delta } = z.object({ delta: z.number().int() }).parse(req.body);
      const clamped = sql`LEAST(COALESCE(${schema.task.targetQty}, 0), GREATEST(0, ${schema.task.doneQty} + ${delta}))`;
      const updated = await withTenant(req.ctx, async (tx) => {
        const [u] = await tx
          .update(schema.task)
          .set({
            doneQty: clamped,
            done: sql`CASE WHEN ${schema.task.targetQty} IS NOT NULL THEN (${clamped} >= ${schema.task.targetQty}) ELSE ${schema.task.done} END`,
            updatedAt: new Date(),
          })
          .where(eq(schema.task.id, req.params.id))
          .returning();
        if (!u) throw new HttpError(404, 'Task not found');
        return u;
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.taskChanged, updated);
      return updated;
    },
  );

  /* ---- Members (settings → team) ----
     NOTE: the membership_read RLS policy is intentionally permissive (it also matches
     the caller's OWN rows across tenants, to power the workspace switcher). So a
     tenant-scoped member listing MUST add an explicit tenant_id filter — the
     defense-in-depth application guard from system/security.md §1.3. */
  app.get('/members', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx
        .select({
          id: schema.membership.id,
          userId: schema.membership.userId,
          name: schema.user.name,
          email: schema.user.email,
          avatarUrl: schema.user.avatarUrl,
          role: schema.membership.role,
          team: schema.membership.team,
          status: schema.membership.status,
        })
        .from(schema.membership)
        .innerJoin(schema.user, eq(schema.membership.userId, schema.user.id))
        .where(eq(schema.membership.tenantId, req.ctx.tenantId!))
        .orderBy(asc(schema.user.name)),
    ),
  );

  /* ---- Team management (owner/admin) ----
     Privilege rules (enforced server-side; the UI mirrors them): only an owner may
     grant/modify the owner & admin roles or act on an owner/admin; an admin manages
     ops/crew/viewer; and the LAST active owner can never be demoted, suspended or
     removed (a workspace must always have an owner). */
  const actorRole = (req: { auth?: { role: Role | null } }) => req.auth?.role as Role;
  // admin is the top role; admins can manage admins and everyone below. (owner is a
  // legacy alias of admin and is treated as top.)
  const isTopRole = (r: Role) => r === 'owner' || r === 'admin';
  const outranks = (actor: Role, target: Role) =>
    isTopRole(actor) ? true : ROLE_RANK[actor] > ROLE_RANK[target];

  // Add a user to the active workspace (creates the user if new; membership = active).
  app.post('/members', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const { email, name, role, team, password } = inviteMemberSchema.parse(req.body);
    const actor = actorRole(req);
    if (!outranks(actor, role)) {
      throw new HttpError(403, `Your role can't grant "${role}"`);
    }
    // Find-or-create the user on the GLOBAL table (not RLS-scoped). For a brand-new user
    // the admin sets the login password here; an existing account keeps its own password.
    const lower = email.toLowerCase();
    let [u] = await db.select().from(schema.user).where(eq(schema.user.email, lower));
    if (!u) {
      const passwordHash = password ? await bcrypt.hash(password, 10) : null;
      [u] = await db
        .insert(schema.user)
        .values({ email: lower, name: name ?? lower.split('@')[0], passwordHash })
        .returning();
    }
    return withTenant(req.ctx, async (tx) => {
      const [existing] = await tx
        .select()
        .from(schema.membership)
        .where(and(eq(schema.membership.tenantId, req.ctx.tenantId!), eq(schema.membership.userId, u.id)));
      if (existing) throw new HttpError(409, 'Already a member of this workspace');
      const memberTeam = role === 'crew' ? (team ?? 'av') : null;
      const [created] = await tx
        .insert(schema.membership)
        .values({ tenantId: req.ctx.tenantId!, userId: u.id, role, team: memberTeam, status: 'active' })
        .returning();
      await audit(tx, {
        tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'member.add',
        entity: 'membership', entityId: created.id, after: { email: lower, role, team: memberTeam },
      });
      return { id: created.id, userId: u.id, name: u.name, email: u.email, role: created.role, team: created.team, status: created.status };
    });
  });

  // Update a member's role and/or status (suspend / reactivate / change role).
  app.patch<{ Params: { id: string } }>(
    '/members/:id',
    { onRequest: app.requireRole('owner', 'admin') },
    async (req) => {
      const body = updateMemberSchema.parse(req.body);
      const actor = actorRole(req);
      return withTenant(req.ctx, async (tx) => {
        const [target] = await tx.select().from(schema.membership).where(eq(schema.membership.id, req.params.id));
        if (!target) throw new HttpError(404, 'Member not found');
        if (!outranks(actor, target.role)) throw new HttpError(403, `Your role can't manage a "${target.role}"`);
        if (body.role && !outranks(actor, body.role)) throw new HttpError(403, `Your role can't grant "${body.role}"`);
        const nextRole = body.role ?? target.role;
        let nextTeam = (body.team !== undefined ? body.team : (target.team as string | null)) ?? null;
        if (nextRole === 'crew') nextTeam = nextTeam ?? 'av';
        if (nextRole !== 'crew') nextTeam = null;

        // Protect the last active admin from being demoted or suspended.
        const demotingAdmin = isTopRole(target.role) && body.role && !isTopRole(body.role);
        const suspendingAdmin = isTopRole(target.role) && body.status && body.status !== 'active';
        if (demotingAdmin || suspendingAdmin) {
          const admins = await tx
            .select({ id: schema.membership.id })
            .from(schema.membership)
            .where(and(inArray(schema.membership.role, ['owner', 'admin']), eq(schema.membership.status, 'active')));
          if (admins.length <= 1) throw new HttpError(409, 'A workspace must keep at least one active admin');
        }
        const [updated] = await tx
          .update(schema.membership)
          .set({ ...(body.role ? { role: body.role } : {}), ...(body.status ? { status: body.status } : {}), ...(body.team !== undefined || body.role ? { team: nextTeam } : {}), updatedAt: new Date() })
          .where(eq(schema.membership.id, req.params.id))
          .returning();
        await audit(tx, {
          tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'member.update',
          entity: 'membership', entityId: updated.id,
          before: { role: target.role, status: target.status, team: target.team }, after: { role: updated.role, status: updated.status, team: updated.team },
        });
        return updated;
      });
    },
  );

  // Remove a member from the active workspace (deletes the membership, not the user).
  app.delete<{ Params: { id: string } }>(
    '/members/:id',
    { onRequest: app.requireRole('owner', 'admin') },
    async (req) => {
      const actor = actorRole(req);
      return withTenant(req.ctx, async (tx) => {
        const [target] = await tx.select().from(schema.membership).where(eq(schema.membership.id, req.params.id));
        if (!target) throw new HttpError(404, 'Member not found');
        if (!outranks(actor, target.role)) throw new HttpError(403, `Your role can't remove a "${target.role}"`);
        if (isTopRole(target.role)) {
          const admins = await tx
            .select({ id: schema.membership.id })
            .from(schema.membership)
            .where(and(inArray(schema.membership.role, ['owner', 'admin']), eq(schema.membership.status, 'active')));
          if (admins.length <= 1) throw new HttpError(409, 'A workspace must keep at least one active admin');
        }
        await tx.delete(schema.membership).where(eq(schema.membership.id, req.params.id));
        await audit(tx, {
          tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'member.remove',
          entity: 'membership', entityId: target.id, before: { role: target.role },
        });
        return { id: target.id, removed: true };
      });
    },
  );

  /* ---- Quotes / invoices (billing) ---- */
  app.get('/quotes', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx
        .select({
          id: schema.quote.id,
          total: schema.quote.total,
          currency: schema.quote.currency,
          status: schema.quote.status,
          createdAt: schema.quote.createdAt,
          eventName: schema.event.name,
        })
        .from(schema.quote)
        .leftJoin(schema.event, eq(schema.quote.eventId, schema.event.id))
        .orderBy(desc(schema.quote.createdAt)),
    ),
  );

  /* ---- Analytics aggregates ---- */
  app.get('/analytics', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => {
      const byType = await tx
        .select({ type: schema.event.type, n: sql<number>`count(*)::int` })
        .from(schema.event)
        .groupBy(schema.event.type);
      const bySpace = await tx
        .select({ name: schema.space.name, color: schema.space.color, n: sql<number>`count(${schema.event.id})::int` })
        .from(schema.space)
        .leftJoin(schema.event, eq(schema.event.spaceId, schema.space.id))
        .groupBy(schema.space.id, schema.space.name, schema.space.color)
        .orderBy(desc(sql`count(${schema.event.id})`));
      const revenueByMonth = await tx
        .select({
          month: sql<string>`to_char(${schema.quote.createdAt}, 'Mon')`,
          ord: sql<number>`min(extract(epoch from ${schema.quote.createdAt}))::bigint`,
          total: sql<number>`coalesce(sum(${schema.quote.total}), 0)::float`,
        })
        .from(schema.quote)
        .groupBy(sql`to_char(${schema.quote.createdAt}, 'Mon')`)
        .orderBy(asc(sql`min(extract(epoch from ${schema.quote.createdAt}))`));
      const inventory = await availabilityByType(tx);
      const [rev] = await tx
        .select({ total: sql<number>`coalesce(sum(${schema.quote.total}), 0)::float` })
        .from(schema.quote);
      const [evCount] = await tx.select({ n: sql<number>`count(*)::int` }).from(schema.event);
      const [avgReady] = await tx
        .select({ avg: sql<number>`coalesce(avg(${schema.event.readiness}), 0)::float` })
        .from(schema.event);

      return {
        kpis: {
          events: evCount?.n ?? 0,
          revenue: Math.round(rev?.total ?? 0),
          avgReadiness: Math.round(avgReady?.avg ?? 0),
          assetTypes: inventory.length,
        },
        byType: byType.filter((t) => t.type),
        bySpace,
        revenueByMonth,
        assetUsage: inventory.map((i) => ({
          name: i.name,
          pct: i.total ? Math.round((i.reserved / i.total) * 100) : 0,
        })),
      };
    }),
  );

  /* ---- Update workspace settings (owner/admin) ---- */
  app.patch('/tenant', { onRequest: app.requireRole('owner', 'admin') }, async (req) => {
    const body = z.object({
      name: z.string().min(1).max(200).optional(),
      accent: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    }).parse(req.body);
    // tenant is a global table (no RLS) — guard the id explicitly to the active tenant.
    const [t] = await withTenant(req.ctx, (tx) => tx.select().from(schema.tenant).where(eq(schema.tenant.id, req.ctx.tenantId!)));
    if (!t) throw new HttpError(404, 'Workspace not found');
    const branding = { ...(t.branding ?? {}), ...(body.accent ? { accent: body.accent } : {}) };
    const [updated] = await withTenant(req.ctx, async (tx) => {
      const res = await tx
        .update(schema.tenant)
        .set({ name: body.name ?? t.name, branding, updatedAt: new Date() })
        .where(eq(schema.tenant.id, req.ctx.tenantId!))
        .returning();
      await audit(tx, {
        tenantId: req.ctx.tenantId!, actorId: req.ctx.userId, action: 'tenant.update',
        entity: 'tenant', entityId: t.id, before: { name: t.name }, after: { name: body.name ?? t.name },
      });
      return res;
    });
    return { id: updated.id, name: updated.name, branding: updated.branding };
  });
}
