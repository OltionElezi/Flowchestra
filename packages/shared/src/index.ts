/**
 * @flowchestra/shared — the single source of truth for cross-cutting domain
 * vocabulary: roles, the fixed operational status set, workflow states, and the
 * request/response zod schemas shared by the API and the web client.
 *
 * Keep this in lock-step with system/database.md and system/backend.md.
 */
import { z } from 'zod';

/* ------------------------------------------------------------------ */
/* Roles (membership) — see system/security.md                         */
/* ------------------------------------------------------------------ */
export const ROLES = ['owner', 'admin', 'ops', 'crew', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

export const CREW_TEAMS = ['av', 'floor', 'foh', 'coordination', 'cleaning'] as const;
export type CrewTeam = (typeof CREW_TEAMS)[number];

/** Roles permitted to mutate operational data (events, reservations, tasks). */
export const WRITE_ROLES: Role[] = ['owner', 'admin', 'ops'];

/** Roles permitted to manage a workspace's team (invite/role/suspend/remove). */
export const MANAGE_MEMBER_ROLES: Role[] = ['owner', 'admin'];

/** Roles offered in UI pickers. `owner` is a deprecated alias of admin and is never
 *  granted in new flows; admin is the top role for a building. */
export const ASSIGNABLE_ROLES: Role[] = ['admin', 'ops', 'crew', 'viewer'];

/** Privilege rank — a manager can only act on members at or below their own rank,
 *  and only an owner may grant or change the `owner`/`admin` roles. */
export const ROLE_RANK: Record<Role, number> = { owner: 5, admin: 4, ops: 3, crew: 2, viewer: 1 };

export const MEMBERSHIP_STATUS = ['active', 'invited', 'suspended'] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUS)[number];

/* ------------------------------------------------------------------ */
/* Fixed status vocabulary — NEVER invent synonyms (see CLAUDE.md §3).  */
/* ------------------------------------------------------------------ */
export const OPERATIONAL_STATUS = [
  'available',
  'reserved',
  'pending',
  'in_setup',
  'conflict',
] as const;
export type OperationalStatus = (typeof OPERATIONAL_STATUS)[number];

/** Asset lifecycle state. */
export const ASSET_STATUS = ['available', 'reserved', 'in_setup', 'maintenance'] as const;
export type AssetStatus = (typeof ASSET_STATUS)[number];

/* ------------------------------------------------------------------ */
/* Event workflow state machine — see system/backend.md                */
/* ------------------------------------------------------------------ */
export const EVENT_STATUS = [
  'inquiry',
  'review',
  'proposal',
  'approved',
  'scheduled',
  'setup',
  'live',
  'completed',
  'declined',
  'cancelled',
] as const;
export type EventStatus = (typeof EVENT_STATUS)[number];

/** Legal forward transitions. Terminal states (completed/declined/cancelled) have none. */
export const EVENT_TRANSITIONS: Record<EventStatus, EventStatus[]> = {
  inquiry: ['review', 'declined', 'cancelled'],
  review: ['proposal', 'declined', 'cancelled'],
  proposal: ['approved', 'declined', 'cancelled'],
  approved: ['scheduled', 'cancelled'],
  scheduled: ['setup', 'cancelled'],
  setup: ['live', 'cancelled'],
  live: ['completed'],
  completed: [],
  declined: [],
  cancelled: [],
};

export function canTransition(from: EventStatus, to: EventStatus): boolean {
  return EVENT_TRANSITIONS[from]?.includes(to) ?? false;
}

export const SPACE_KINDS = ['hall', 'corridor', 'entrance', 'outdoor', 'unit'] as const;
export const ASSET_CATEGORIES = ['seating', 'tables', 'audio', 'video', 'staging', 'misc'] as const;
export const TASK_PHASES = ['t7', 't2', 'event_day', 'post'] as const;
export const RESERVATION_STATUS = ['held', 'confirmed', 'released'] as const;

/* ------------------------------------------------------------------ */
/* Auth schemas                                                        */
/* ------------------------------------------------------------------ */
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const resetPasswordSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/* ------------------------------------------------------------------ */
/* Domain DTOs                                                         */
/* ------------------------------------------------------------------ */
export const eventRequestSchema = z.object({
  raw_text: z.string().min(3).max(4000),
  channel: z.enum(['web', 'mobile', 'email', 'form']).default('web'),
});
export type EventRequestInput = z.infer<typeof eventRequestSchema>;

export const transitionSchema = z.object({
  to: z.enum(EVENT_STATUS),
});

export const chatTurnSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(2000),
});
export type ChatTurn = z.infer<typeof chatTurnSchema>;

export const copilotAskSchema = z.object({
  question: z.string().min(2).max(1000),
  // Prior turns of the conversation (oldest → newest), so the copilot is a real chat
  // and can follow up ("what about 300?", "and chairs?"). Capped to keep prompts lean.
  history: z.array(chatTurnSchema).max(20).optional(),
});

/* ------------------------------------------------------------------ */
/* Team management (tenant admin)                                      */
/* ------------------------------------------------------------------ */
export const inviteMemberSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(120).optional(),
  role: z.enum(ROLES).default('viewer'),
  team: z.enum(CREW_TEAMS).nullable().optional(),
  // Login password for a brand-new user. Ignored when the email already has an account
  // (an admin must not silently reset an existing user's password).
  password: z.string().min(8).max(128).optional(),
});
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;

export const updateMemberSchema = z
  .object({
    role: z.enum(ROLES).optional(),
    status: z.enum(MEMBERSHIP_STATUS).optional(),
    team: z.enum(CREW_TEAMS).nullable().optional(),
    // Per-user menu/button visibility overrides on top of the role (admin-set).
    navOverrides: z.record(z.boolean()).optional(),
    // Per-tenant contact number (team directory + in-app calling).
    phone: z.string().max(60).nullable().optional(),
  })
  .refine(
    (b) =>
      b.role !== undefined ||
      b.status !== undefined ||
      b.navOverrides !== undefined ||
      b.team !== undefined ||
      b.phone !== undefined,
    { message: 'Provide role, status, team, phone and/or navOverrides' },
  );
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;

/** Update the signed-in member's own contact number (native mobile profile). */
export const updatePhoneSchema = z.object({ phone: z.string().max(60).nullable() });
export type UpdatePhoneInput = z.infer<typeof updatePhoneSchema>;

/* ------------------------------------------------------------------ */
/* Shifts, task tracking, AI work-splitting (operations)               */
/* ------------------------------------------------------------------ */
export const TASK_STATUSES = ['todo', 'in_progress', 'blocked', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const shiftSchema = z.object({
  membershipId: z.string().uuid(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  note: z.string().max(500).optional(),
});

export const taskUpdateSchema = z
  .object({
    done: z.boolean().optional(),
    status: z.enum(TASK_STATUSES).optional(),
    note: z.string().max(1000).nullable().optional(),
    assigneeMembershipId: z.string().uuid().nullable().optional(),
    // Crew can pin/star a task; pinned sort first in the mobile My Tasks view.
    pinned: z.boolean().optional(),
  })
  .refine((b) => Object.keys(b).length > 0, { message: 'Provide a field to update' });

/** Accept an AI work-split: assign named setup tasks to workers for an event. */
export const splitApplySchema = z.object({
  assignments: z
    .array(z.object({
      membershipId: z.string().uuid(),
      title: z.string().min(1).max(200),
      phase: z.enum(['t7', 't2', 'event_day', 'post']).default('event_day'),
    }))
    .min(1)
    .max(50),
});

/* ------------------------------------------------------------------ */
/* Clients + event scheduling (clientId, scheduled team reminder)      */
/* ------------------------------------------------------------------ */
export const clientSchema = z.object({
  name: z.string().min(1).max(160),
  // Nullable so the edit form can clear a field (it sends null for blanks).
  contactName: z.string().max(160).nullable().optional(),
  contactEmail: z.string().email().nullable().optional().or(z.literal('')),
  phone: z.string().max(60).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
});

export const eventScheduleSchema = z.object({
  clientId: z.string().uuid().nullable().optional(),
  notifyAt: z.string().datetime().nullable().optional(),
});

/* ------------------------------------------------------------------ */
/* Platform superadmin                                                 */
/* ------------------------------------------------------------------ */
export const provisionTenantSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(2).max(60).regex(/^[a-z0-9-]+$/, 'lowercase letters, numbers and dashes'),
  plan: z.enum(['venue', 'single_space', 'network']).default('venue'),
  ownerEmail: z.string().email(),
  ownerName: z.string().min(1).max(120),
  currency: z.string().length(3).default('EUR'),
  timezone: z.string().min(1).max(64).default('Europe/Tirane'),
});
export type ProvisionTenantInput = z.infer<typeof provisionTenantSchema>;

export const updateTenantStatusSchema = z.object({
  status: z.enum(['active', 'suspended']),
});

export const updateUserAdminSchema = z.object({
  isPlatformAdmin: z.boolean(),
});

/* ------------------------------------------------------------------ */
/* Self-serve onboarding (any business registers its own workspace)    */
/* ------------------------------------------------------------------ */
export const registerVenueSchema = z.object({
  businessName: z.string().min(2).max(120),
  ownerName: z.string().min(1).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  venueType: z.string().max(60).optional(),
  currency: z.string().length(3).default('EUR'),
  timezone: z.string().min(1).max(64).default('Europe/Tirane'),
});
export type RegisterVenueInput = z.infer<typeof registerVenueSchema>;

/** The AI reads a free-text description of the building and proposes its spaces. */
export const onboardingPlanSchema = z.object({
  description: z.string().min(10).max(4000),
});

export const SPACE_KIND_VALUES = ['hall', 'corridor', 'entrance', 'outdoor', 'unit'] as const;
const onboardingSpaceSchema = z.object({
  name: z.string().min(1).max(120),
  kind: z.enum(SPACE_KIND_VALUES).default('hall'),
  capacity: z.number().int().nonnegative().default(0),
  floor: z.string().max(40).optional(),
});
const onboardingAssetSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.enum(['seating', 'tables', 'audio', 'video', 'staging', 'misc']).default('misc'),
  qty: z.number().int().nonnegative().default(0),
});
export type OnboardingSpace = z.infer<typeof onboardingSpaceSchema>;
export type OnboardingAsset = z.infer<typeof onboardingAssetSchema>;

/** Apply the (possibly user-edited) proposal — create the spaces + asset catalog. */
export const onboardingApplySchema = z.object({
  spaces: z.array(onboardingSpaceSchema).min(1).max(40),
  assetTypes: z.array(onboardingAssetSchema).max(20).optional(),
});

/* ------------------------------------------------------------------ */
/* Inventory: warehouses, products, per-warehouse stock                */
/* ------------------------------------------------------------------ */
export const warehouseSchema = z.object({
  name: z.string().min(1).max(120),
  city: z.string().max(80).optional(),
  address: z.string().max(200).optional(),
});
export const productSchema = z.object({
  name: z.string().min(1).max(120),
  category: z.enum(ASSET_CATEGORIES),
  unit: z.string().min(1).max(40).default('unit'),
  icon: z.string().max(60).optional(),
});
export const stockSetSchema = z.object({
  warehouseId: z.string().uuid(),
  qty: z.number().int().nonnegative(),
});

// Move stock of a product from one warehouse to another.
export const stockTransferSchema = z.object({
  fromWarehouseId: z.string().uuid(),
  toWarehouseId: z.string().uuid(),
  qty: z.number().int().positive(),
}).refine((v) => v.fromWarehouseId !== v.toWarehouseId, { message: 'Pick two different warehouses' });

/* ------------------------------------------------------------------ */
/* Floors & rooms (with capacity + pricing)                            */
/* ------------------------------------------------------------------ */
const priceField = z.number().nonnegative().nullable().optional();
export const floorSchema = z.object({
  name: z.string().min(1).max(120),
  level: z.number().int().default(0),
  capacity: z.number().int().nonnegative().default(0),
  hourlyPrice: priceField,
});
export const roomSchema = z.object({
  name: z.string().min(1).max(120),
  kind: z.enum(SPACE_KINDS).default('hall'),
  floorId: z.string().uuid().nullable().optional(),
  capacity: z.number().int().nonnegative().default(0),
  hourlyPrice: priceField,
  color: z.string().max(20).nullable().optional(),
  features: z.array(z.string().max(40)).max(20).optional(),
  // 3D building-view placement on the floor plane (grid units; posZ = depth).
  posX: z.number().int().nullable().optional(),
  posZ: z.number().int().nullable().optional(),
  sizeW: z.number().int().positive().max(20).optional(),
  sizeD: z.number().int().positive().max(20).optional(),
  rotation: z.number().int().optional(),
});

// Bulk-save room positions for the 3D building view (the "Generate layout" action).
export const layoutSchema = z.object({
  rooms: z.array(z.object({
    id: z.string().uuid(),
    posX: z.number().int(),
    posZ: z.number().int(),
    sizeW: z.number().int().positive().max(20).optional(),
    sizeD: z.number().int().positive().max(20).optional(),
    rotation: z.number().int().optional(),
  })).min(1).max(200),
});

/** ~100 lucide-react icon keys offered for products in the inventory icon picker.
 *  Kept here so the API can validate and the web picker can render the same set. */
export const PRODUCT_ICONS = [
  'armchair', 'sofa', 'bed', 'lamp-desk', 'lamp', 'table', 'table-2', 'panel-top', 'presentation',
  'projector', 'tv', 'tv-2', 'monitor', 'monitor-speaker', 'laptop', 'tablet', 'smartphone',
  'keyboard', 'mouse', 'mouse-pointer-2', 'printer', 'scan', 'qr-code', 'webcam', 'video',
  'speaker', 'volume-2', 'mic', 'mic-2', 'headphones', 'radio', 'music', 'piano', 'guitar',
  'cable', 'plug', 'plug-zap', 'power', 'battery', 'zap', 'lightbulb', 'flashlight',
  'wifi', 'router', 'server', 'hard-drive', 'cpu', 'memory-stick', 'usb',
  'utensils', 'utensils-crossed', 'coffee', 'cup-soda', 'wine', 'beer', 'refrigerator', 'microwave',
  'shopping-cart', 'package', 'package-2', 'boxes', 'box', 'container', 'archive', 'truck', 'forklift',
  'trash-2', 'recycle', 'brush', 'paint-roller', 'wrench', 'hammer', 'screwdriver', 'drill', 'ruler',
  'flag', 'flag-triangle-right', 'tent', 'umbrella', 'fan', 'air-vent', 'thermometer', 'flame', 'snowflake',
  'door-open', 'door-closed', 'fence', 'signpost', 'map-pin', 'building', 'building-2', 'warehouse', 'store',
  'shield', 'fire-extinguisher', 'first-aid', 'stethoscope', 'cross',
  'clock', 'calendar', 'ticket', 'badge', 'id-card', 'shirt', 'gift', 'flower', 'trees', 'sparkles',
] as const;
export type ProductIcon = (typeof PRODUCT_ICONS)[number];

/* ------------------------------------------------------------------ */
/* JWT claims                                                          */
/* ------------------------------------------------------------------ */
export interface AccessClaims {
  sub: string; // user id
  email: string;
  tenant_id: string | null; // active tenant; null until a workspace is chosen
  role: Role | null;
  team: CrewTeam | null;
  platform_admin?: boolean; // true for platform superadmins (cross-tenant back-office)
}

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: Role;
  team: CrewTeam | null;
  accent: string | null;
}

/** Realtime channel naming — keep server and client in sync. */
export const channels = {
  tenant: (tenantId: string) => `tenant:${tenantId}`,
  membership: (membershipId: string) => `membership:${membershipId}`,
  // Call signaling room is scoped by tenant AND membership so a different tenant can
  // never deliver a call to a member, even if it guesses the membership id. The server
  // always builds the target room from the SENDER's tenant, so cross-tenant relay fails.
  memberCall: (tenantId: string, membershipId: string) => `call:${tenantId}:${membershipId}`,
};

export const REALTIME_EVENTS = {
  eventChanged: 'event.changed',
  reservationChanged: 'reservation.changed',
  notification: 'notification.created',
  conflictOpened: 'conflict.opened',
  taskChanged: 'task.changed',
  messageCreated: 'message.created',
} as const;

/** 1:1 call signaling relayed over the socket to the callee's membership room.
 *  The server is a dumb relay — peers exchange SDP/ICE; no media touches the API. */
export const CALL_EVENTS = {
  invite: 'call.invite',
  answer: 'call.answer',
  iceCandidate: 'call.ice-candidate',
  reject: 'call.reject',
  end: 'call.end',
} as const;

/* ------------------------------------------------------------------ */
/* Team messaging (native mobile)                                      */
/* ------------------------------------------------------------------ */
export const CONVERSATION_KINDS = ['general', 'event', 'direct'] as const;
export type ConversationKind = (typeof CONVERSATION_KINDS)[number];

export const sendMessageSchema = z.object({ body: z.string().min(1).max(4000) });
export type SendMessageInput = z.infer<typeof sendMessageSchema>;

/** Register an Expo push token for the signed-in member's device. */
export const registerDeviceSchema = z.object({
  expoPushToken: z.string().min(1).max(255),
  platform: z.enum(['ios', 'android', 'web']).default('android'),
});
export type RegisterDeviceInput = z.infer<typeof registerDeviceSchema>;
