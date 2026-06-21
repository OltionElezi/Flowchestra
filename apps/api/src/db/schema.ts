/**
 * Drizzle schema — mirrors system/database.md.
 * Shared-schema multi-tenancy: every tenant-scoped table carries `tenant_id`.
 * Row-Level Security policies are applied separately (see rls.sql) — Drizzle does
 * not model RLS, so the policies live in raw SQL run by the migrate script.
 */
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  jsonb,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

const id = () => uuid('id').primaryKey().defaultRandom();
const ts = () => timestamp('created_at', { withTimezone: true }).defaultNow().notNull();
const tsU = () => timestamp('updated_at', { withTimezone: true }).defaultNow().notNull();

/* ---- Enums ---- */
export const roleEnum = pgEnum('role', ['owner', 'admin', 'ops', 'crew', 'viewer']);
export const membershipStatusEnum = pgEnum('membership_status', ['active', 'invited', 'suspended']);
export const spaceKindEnum = pgEnum('space_kind', ['hall', 'corridor', 'entrance', 'outdoor', 'unit']);
export const assetCategoryEnum = pgEnum('asset_category', ['seating', 'tables', 'audio', 'video', 'staging', 'misc']);
export const assetStatusEnum = pgEnum('asset_status', ['available', 'reserved', 'in_setup', 'maintenance']);
export const requestChannelEnum = pgEnum('request_channel', ['web', 'mobile', 'email', 'form']);
export const requestStatusEnum = pgEnum('request_status', ['new', 'reviewing', 'matched', 'declined']);
export const eventStatusEnum = pgEnum('event_status', [
  'inquiry', 'review', 'proposal', 'approved', 'scheduled', 'setup', 'live', 'completed', 'declined', 'cancelled',
]);
export const quoteStatusEnum = pgEnum('quote_status', ['draft', 'sent', 'accepted', 'rejected']);
export const quoteLineKindEnum = pgEnum('quote_line_kind', ['venue', 'equipment', 'staffing', 'cleaning', 'option']);
export const resourceTypeEnum = pgEnum('resource_type', ['asset', 'space']);
export const reservationStatusEnum = pgEnum('reservation_status', ['held', 'confirmed', 'released']);
export const taskPhaseEnum = pgEnum('task_phase', ['t7', 't2', 'event_day', 'post']);
export const taskStatusEnum = pgEnum('task_status', ['todo', 'in_progress', 'blocked', 'done']);
export const conflictKindEnum = pgEnum('conflict_kind', ['venue', 'equipment', 'staff']);
export const conflictStatusEnum = pgEnum('conflict_status', ['open', 'resolved']);
// Team messaging + native mobile (chat, push, calling).
export const conversationKindEnum = pgEnum('conversation_kind', ['general', 'event', 'direct']);
export const devicePlatformEnum = pgEnum('device_platform', ['ios', 'android', 'web']);
export const callMediaEnum = pgEnum('call_media', ['audio', 'video']);
export const callStatusEnum = pgEnum('call_status', ['missed', 'completed', 'rejected']);

/* ---- Tenancy & identity ---- */
export const tenant = pgTable('tenant', {
  id: id(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  plan: text('plan').notNull().default('venue'),
  branding: jsonb('branding').$type<{ accent?: string; logo_url?: string }>().default({}),
  customDomain: text('custom_domain'),
  currency: text('currency').notNull().default('EUR'),
  timezone: text('timezone').notNull().default('Europe/Tirane'),
  status: text('status').notNull().default('active'),
  // Building-wide fallback venue hire rate (per hour). Overridden by floor/room price.
  defaultHourlyPrice: numeric('default_hourly_price', { precision: 12, scale: 2 }).notNull().default('100'),
  createdAt: ts(),
  updatedAt: tsU(),
});

export const user = pgTable('user', {
  id: id(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash'),
  avatarUrl: text('avatar_url'),
  authProvider: text('auth_provider').notNull().default('password'),
  // Platform superadmin — manages tenants & users across the whole platform.
  // Global flag (the user table is not tenant-scoped / not under RLS).
  isPlatformAdmin: boolean('is_platform_admin').notNull().default(false),
  createdAt: ts(),
  updatedAt: tsU(),
});

export const membership = pgTable(
  'membership',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    role: roleEnum('role').notNull().default('viewer'),
    team: text('team'),
    // Per-tenant contact number for the team directory + in-app calling (mobile).
    // On membership (not user) so a person can have a different work number per venue.
    phone: text('phone'),
    status: membershipStatusEnum('status').notNull().default('active'),
    // Per-user nav/button visibility overrides on top of the role defaults, set by an
    // admin in the permissions panel: { [navId]: true|false }. Empty = pure role rules.
    navOverrides: jsonb('nav_overrides').$type<Record<string, boolean>>().default({}),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({
    uq: uniqueIndex('membership_tenant_user_uq').on(t.tenantId, t.userId),
    byUser: index('membership_user_idx').on(t.userId),
  }),
);

// Worker shifts — who is on duty when (8–16, 16–23, handover between them).
export const shift = pgTable(
  'shift',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    membershipId: uuid('membership_id').notNull().references(() => membership.id, { onDelete: 'cascade' }),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    note: text('note'),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byTenant: index('shift_tenant_idx').on(t.tenantId), byMember: index('shift_member_idx').on(t.membershipId) }),
);

// A client/customer who books the venue (e.g. Vodafone) — stored for events/offers.
export const client = pgTable(
  'client',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    contactName: text('contact_name'),
    contactEmail: text('contact_email'),
    phone: text('phone'),
    notes: text('notes'),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byTenant: index('client_tenant_idx').on(t.tenantId) }),
);

/* ---- Floors, spaces (rooms) & assets ---- */
// A real, editable floor of the building, with its own capacity and optional hire rate.
export const floor = pgTable(
  'floor',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    level: integer('level').notNull().default(0),
    capacity: integer('capacity').notNull().default(0),
    hourlyPrice: numeric('hourly_price', { precision: 12, scale: 2 }), // nullable → inherit building default
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byTenant: index('floor_tenant_idx').on(t.tenantId) }),
);

export const space = pgTable(
  'space',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    kind: spaceKindEnum('kind').notNull().default('hall'),
    capacity: integer('capacity').notNull().default(0),
    color: text('color'),
    features: jsonb('features').$type<string[]>().default([]),
    // Rooms link to a real floor; floorId is the source of truth. The legacy text
    // columns below are kept for back-compat with existing building views.
    floorId: uuid('floor_id').references(() => floor.id, { onDelete: 'set null' }),
    hourlyPrice: numeric('hourly_price', { precision: 12, scale: 2 }), // nullable → inherit floor/building
    floor: text('floor'),
    floorLevel: integer('floor_level'),
    unitCode: text('unit_code'),
    tenantName: text('tenant_name'), // occupant/brand in this unit (e.g. "TUTO"), if leased
    // 3D building view: room placement on the floor plane (grid units). Floor plane is
    // X/Z with Y up — posZ is depth, NOT screen-vertical. null pos = not yet placed.
    posX: integer('pos_x'),
    posZ: integer('pos_z'),
    sizeW: integer('size_w').default(2),
    sizeD: integer('size_d').default(2),
    rotation: integer('rotation').default(0),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byTenant: index('space_tenant_idx').on(t.tenantId), byFloor: index('space_floor_idx').on(t.floorId) }),
);

export const assetType = pgTable(
  'asset_type',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    category: assetCategoryEnum('category').notNull().default('misc'),
    unit: text('unit').notNull().default('unit'),
    icon: text('icon'), // lucide icon key for the product (e.g. 'chair', 'tv', 'mic')
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byTenant: index('asset_type_tenant_idx').on(t.tenantId) }),
);

// A stock location (warehouse / magazina), e.g. "Magazina Tirane", "Magazina Elbasan".
export const warehouse = pgTable(
  'warehouse',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    city: text('city'),
    address: text('address'),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byTenant: index('warehouse_tenant_idx').on(t.tenantId) }),
);

// Quantity of a product (asset type) held in a given warehouse. The same product can
// have stock in multiple warehouses (Chairs: Tirane 200, Elbasan 30).
export const stock = pgTable(
  'stock',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    assetTypeId: uuid('asset_type_id').notNull().references(() => assetType.id, { onDelete: 'cascade' }),
    warehouseId: uuid('warehouse_id').notNull().references(() => warehouse.id, { onDelete: 'cascade' }),
    qty: integer('qty').notNull().default(0),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({
    uq: uniqueIndex('stock_type_warehouse_uq').on(t.tenantId, t.assetTypeId, t.warehouseId),
    byTenant: index('stock_tenant_idx').on(t.tenantId),
  }),
);

export const asset = pgTable(
  'asset',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    assetTypeId: uuid('asset_type_id').notNull().references(() => assetType.id, { onDelete: 'cascade' }),
    code: text('code').notNull(),
    label: text('label').notNull(),
    status: assetStatusEnum('status').notNull().default('available'),
    currentSpaceId: uuid('current_space_id').references(() => space.id, { onDelete: 'set null' }),
    qty: integer('qty').notNull().default(1),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({
    codeUq: uniqueIndex('asset_tenant_code_uq').on(t.tenantId, t.code),
    byStatus: index('asset_tenant_status_idx').on(t.tenantId, t.status),
  }),
);

export const assetLocationLog = pgTable(
  'asset_location_log',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    assetId: uuid('asset_id').notNull().references(() => asset.id, { onDelete: 'cascade' }),
    fromSpaceId: uuid('from_space_id').references(() => space.id, { onDelete: 'set null' }),
    toSpaceId: uuid('to_space_id').references(() => space.id, { onDelete: 'set null' }),
    movedBy: uuid('moved_by').references(() => user.id, { onDelete: 'set null' }),
    scannedAt: timestamp('scanned_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({ byAsset: index('asset_log_asset_idx').on(t.assetId) }),
);

/* ---- Requests, events & money ---- */
export const eventRequest = pgTable(
  'event_request',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    rawText: text('raw_text').notNull(),
    channel: requestChannelEnum('channel').notNull().default('web'),
    parsed: jsonb('parsed').$type<Record<string, unknown>>().default({}),
    confidence: numeric('confidence', { precision: 4, scale: 3 }),
    status: requestStatusEnum('status').notNull().default('new'),
    createdBy: uuid('created_by').references(() => user.id, { onDelete: 'set null' }),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byStatus: index('event_request_tenant_status_idx').on(t.tenantId, t.status) }),
);

export const event = pgTable(
  'event',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    requestId: uuid('request_id').references(() => eventRequest.id, { onDelete: 'set null' }),
    name: text('name').notNull(),
    type: text('type'),
    spaceId: uuid('space_id').references(() => space.id, { onDelete: 'set null' }),
    clientId: uuid('client_id').references(() => client.id, { onDelete: 'set null' }),
    startsAt: timestamp('starts_at', { withTimezone: true }),
    endsAt: timestamp('ends_at', { withTimezone: true }),
    attendees: integer('attendees').notNull().default(0),
    status: eventStatusEnum('status').notNull().default('inquiry'),
    readiness: numeric('readiness', { precision: 5, scale: 2 }).notNull().default('0'),
    // Scheduled team reminder: email the management team at notifyAt (once).
    notifyAt: timestamp('notify_at', { withTimezone: true }),
    notifySent: boolean('notify_sent').notNull().default(false),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byStatus: index('event_tenant_status_idx').on(t.tenantId, t.status) }),
);

export const quote = pgTable('quote', {
  id: id(),
  tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
  eventId: uuid('event_id').notNull().references(() => event.id, { onDelete: 'cascade' }),
  currency: text('currency').notNull().default('EUR'),
  total: numeric('total', { precision: 12, scale: 2 }).notNull().default('0'),
  status: quoteStatusEnum('status').notNull().default('draft'),
  pdfUrl: text('pdf_url'),
  createdAt: ts(),
  updatedAt: tsU(),
});

export const quoteLine = pgTable('quote_line', {
  id: id(),
  tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
  quoteId: uuid('quote_id').notNull().references(() => quote.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull().default('0'),
  kind: quoteLineKindEnum('kind').notNull().default('venue'),
  createdAt: ts(),
});

/* ---- Reservations, tasks, conflicts ---- */
export const reservation = pgTable(
  'reservation',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    eventId: uuid('event_id').notNull().references(() => event.id, { onDelete: 'cascade' }),
    resourceType: resourceTypeEnum('resource_type').notNull(),
    resourceId: uuid('resource_id').notNull(),
    // Which warehouse the qty is drawn from (for asset reservations). Null = unallocated
    // / legacy. set null on warehouse delete so history survives.
    warehouseId: uuid('warehouse_id').references(() => warehouse.id, { onDelete: 'set null' }),
    qty: integer('qty').notNull().default(1),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
    status: reservationStatusEnum('status').notNull().default('held'),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byStatus: index('reservation_tenant_status_idx').on(t.tenantId, t.status) }),
);

export const task = pgTable(
  'task',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    eventId: uuid('event_id').notNull().references(() => event.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    phase: taskPhaseEnum('phase').notNull().default('t7'),
    assigneeMembershipId: uuid('assignee_membership_id').references(() => membership.id, { onDelete: 'set null' }),
    team: text('team'),
    done: boolean('done').notNull().default(false),
    // Crew can pin/star important tasks; pinned sort to the top of the mobile My Tasks view.
    pinned: boolean('pinned').notNull().default(false),
    // Quantitative tasks (e.g. "Relocate 200 chairs"): targetQty is the goal, doneQty the
    // live shared progress crew adjust with +/- (synced over the tenant socket room).
    targetQty: integer('target_qty'),
    doneQty: integer('done_qty').notNull().default(0),
    // Richer tracking for shift handover: status + a handover note + who last touched it.
    status: taskStatusEnum('status').notNull().default('todo'),
    note: text('note'),
    updatedByMembershipId: uuid('updated_by_membership_id').references(() => membership.id, { onDelete: 'set null' }),
    dueAt: timestamp('due_at', { withTimezone: true }),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({ byEvent: index('task_event_idx').on(t.eventId) }),
);

export const conflict = pgTable('conflict', {
  id: id(),
  tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
  eventId: uuid('event_id').references(() => event.id, { onDelete: 'cascade' }),
  kind: conflictKindEnum('kind').notNull(),
  detail: text('detail').notNull(),
  severity: text('severity').notNull().default('medium'),
  status: conflictStatusEnum('status').notNull().default('open'),
  suggestion: text('suggestion'),
  createdAt: ts(),
  updatedAt: tsU(),
});

/* ---- Cross-cutting ---- */
export const notification = pgTable(
  'notification',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    recipientMembershipId: uuid('recipient_membership_id').references(() => membership.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull().default('info'),
    title: text('title').notNull(),
    body: text('body'),
    read: boolean('read').notNull().default(false),
    createdAt: ts(),
  },
  (t) => ({ byTenant: index('notification_tenant_idx').on(t.tenantId) }),
);

export const auditLog = pgTable('audit_log', {
  id: id(),
  tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
  actorId: uuid('actor_id').references(() => user.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entity: text('entity').notNull(),
  entityId: uuid('entity_id'),
  before: jsonb('before'),
  after: jsonb('after'),
  at: timestamp('at', { withTimezone: true }).defaultNow().notNull(),
});

/* ---- Team messaging & native mobile (chat · push · calling) ---- */
// A chat thread within a tenant: one "general" team thread + one per event. All active
// members of the tenant participate (matches the tenant-wide socket room + notifications).
export const conversation = pgTable(
  'conversation',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    kind: conversationKindEnum('kind').notNull().default('event'),
    title: text('title').notNull(),
    eventId: uuid('event_id').references(() => event.id, { onDelete: 'cascade' }),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({
    byTenant: index('conversation_tenant_idx').on(t.tenantId),
    // One conversation per event (NULL eventId rows — e.g. the general thread — are not
    // constrained by a partial unique, so the general thread can coexist).
    eventUq: uniqueIndex('conversation_event_uq').on(t.tenantId, t.eventId),
  }),
);

export const message = pgTable(
  'message',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id').notNull().references(() => conversation.id, { onDelete: 'cascade' }),
    senderMembershipId: uuid('sender_membership_id').references(() => membership.id, { onDelete: 'set null' }),
    body: text('body').notNull(),
    createdAt: ts(),
  },
  (t) => ({
    byConvo: index('message_convo_idx').on(t.conversationId, t.createdAt),
    byTenant: index('message_tenant_idx').on(t.tenantId),
  }),
);

// Per-member read cursor → drives unread badges (messages newer than lastReadAt).
export const conversationRead = pgTable(
  'conversation_read',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id').notNull().references(() => conversation.id, { onDelete: 'cascade' }),
    membershipId: uuid('membership_id').notNull().references(() => membership.id, { onDelete: 'cascade' }),
    lastReadAt: timestamp('last_read_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({ uq: uniqueIndex('conversation_read_uq').on(t.conversationId, t.membershipId) }),
);

// Expo push tokens per member device. Targeted on new messages (and missed calls).
export const deviceToken = pgTable(
  'device_token',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    membershipId: uuid('membership_id').notNull().references(() => membership.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    expoPushToken: text('expo_push_token').notNull(),
    platform: devicePlatformEnum('platform').notNull().default('android'),
    createdAt: ts(),
    updatedAt: tsU(),
  },
  (t) => ({
    uq: uniqueIndex('device_token_uq').on(t.membershipId, t.expoPushToken),
    byTenant: index('device_token_tenant_idx').on(t.tenantId),
  }),
);

// Call history → powers a "missed call" entry in the mobile notifications center.
export const callLog = pgTable(
  'call_log',
  {
    id: id(),
    tenantId: uuid('tenant_id').notNull().references(() => tenant.id, { onDelete: 'cascade' }),
    callerMembershipId: uuid('caller_membership_id').references(() => membership.id, { onDelete: 'set null' }),
    calleeMembershipId: uuid('callee_membership_id').references(() => membership.id, { onDelete: 'set null' }),
    media: callMediaEnum('media').notNull().default('audio'),
    status: callStatusEnum('status').notNull().default('missed'),
    startedAt: timestamp('started_at', { withTimezone: true }).defaultNow().notNull(),
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (t) => ({ byTenant: index('call_log_tenant_idx').on(t.tenantId) }),
);

/** Tables that carry tenant_id and therefore get an RLS policy. */
export const TENANT_SCOPED_TABLES = [
  'membership', 'shift', 'client', 'floor', 'space', 'asset_type', 'asset', 'asset_location_log',
  'warehouse', 'stock',
  'event_request', 'event', 'quote', 'quote_line', 'reservation',
  'task', 'conflict', 'notification', 'audit_log',
  'conversation', 'message', 'conversation_read', 'device_token', 'call_log',
] as const;
