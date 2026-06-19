/**
 * Tenant-scoped data routes (the management console's read/write surface). Every
 * handler runs through withTenant(req.ctx), so RLS guarantees rows belong to the
 * active tenant — handlers never filter by tenant_id themselves.
 */
import type { FastifyInstance } from 'fastify';
import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  transitionSchema,
  eventRequestSchema,
  copilotAskSchema,
  canTransition,
  REALTIME_EVENTS,
  type EventStatus,
} from '@flowchestra/shared';
import { schema, withTenant } from '../db/client.js';
import { availabilityByType } from '../services/availability.js';
import { audit } from '../services/audit.js';
import { emitToTenant } from '../socket.js';
import { HttpError } from '../plugins/auth.js';
import { parseIntake, askCopilot } from '../services/ai.js';
import { matchSpaces } from '../services/matching.js';
import { buildTaskPlan } from '../services/plan.js';

export async function workspaceRoutes(app: FastifyInstance) {
  /* ---- Spaces ---- */
  app.get('/spaces', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) => tx.select().from(schema.space).orderBy(schema.space.name)),
  );

  /* ---- Inventory / availability ---- */
  app.get('/inventory', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, async (tx) => ({ types: await availabilityByType(tx) })),
  );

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
        return updated;
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.eventChanged, {
        id: result.id,
        status: result.status,
      });
      return result;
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

      return {
        events,
        inventory,
        kpis: {
          upcomingEvents: events.length,
          openConflicts: openConflicts?.n ?? 0,
          spaces: spaceCount?.n ?? 0,
        },
      };
    }),
  );

  /* ---- Conflicts ---- */
  app.get('/conflicts', { onRequest: app.requireTenant }, (req) =>
    withTenant(req.ctx, (tx) =>
      tx.select().from(schema.conflict).where(eq(schema.conflict.status, 'open')).orderBy(desc(schema.conflict.createdAt)),
    ),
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

  /* ---- Copilot: grounded read-only Q&A ---- */
  app.post('/copilot/ask', { onRequest: app.requireTenant }, async (req) => {
    const { question } = copilotAskSchema.parse(req.body);
    return withTenant(req.ctx, async (tx) => {
      const inventory = await availabilityByType(tx);
      const spaces = await tx.select().from(schema.space);
      return askCopilot(question, { inventory, spaces });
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
        plan.map((p) => ({ tenantId: req.ctx.tenantId!, eventId: created.id, title: p.title, phase: p.phase, team: p.team })),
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
        // Simple deterministic pricing model.
        const lines = [
          { label: `Venue — ${ev.name} (${hours}h)`, amount: hours * 100, kind: 'venue' as const },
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
        return reservations;
      });
      emitToTenant(req.ctx.tenantId!, REALTIME_EVENTS.reservationChanged, { eventId: req.params.id });
      return result;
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
    withTenant(req.ctx, (tx) =>
      tx
        .select()
        .from(schema.task)
        .where(eq(schema.task.eventId, req.params.id))
        .orderBy(asc(schema.task.createdAt)),
    ),
  );

  app.patch<{ Params: { id: string }; Body: { done: boolean } }>(
    '/tasks/:id',
    { onRequest: [app.requireTenant, app.requireWrite] },
    async (req) => {
      const { done } = z.object({ done: z.boolean() }).parse(req.body);
      return withTenant(req.ctx, async (tx) => {
        const [updated] = await tx
          .update(schema.task)
          .set({ done, updatedAt: new Date() })
          .where(eq(schema.task.id, req.params.id))
          .returning();
        if (!updated) throw new HttpError(404, 'Task not found');
        return updated;
      });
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
          name: schema.user.name,
          email: schema.user.email,
          avatarUrl: schema.user.avatarUrl,
          role: schema.membership.role,
          status: schema.membership.status,
        })
        .from(schema.membership)
        .innerJoin(schema.user, eq(schema.membership.userId, schema.user.id))
        .where(eq(schema.membership.tenantId, req.ctx.tenantId!))
        .orderBy(asc(schema.user.name)),
    ),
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
