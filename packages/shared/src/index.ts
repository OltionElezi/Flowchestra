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

/** Roles permitted to mutate operational data (events, reservations, tasks). */
export const WRITE_ROLES: Role[] = ['owner', 'admin', 'ops'];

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

export const SPACE_KINDS = ['hall', 'corridor', 'entrance', 'outdoor'] as const;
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

export const copilotAskSchema = z.object({
  question: z.string().min(2).max(1000),
});

/* ------------------------------------------------------------------ */
/* JWT claims                                                          */
/* ------------------------------------------------------------------ */
export interface AccessClaims {
  sub: string; // user id
  email: string;
  tenant_id: string | null; // active tenant; null until a workspace is chosen
  role: Role | null;
}

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  plan: string;
  role: Role;
  accent: string | null;
}

/** Realtime channel naming — keep server and client in sync. */
export const channels = {
  tenant: (tenantId: string) => `tenant:${tenantId}`,
  membership: (membershipId: string) => `membership:${membershipId}`,
};

export const REALTIME_EVENTS = {
  eventChanged: 'event.changed',
  reservationChanged: 'reservation.changed',
  notification: 'notification.created',
  conflictOpened: 'conflict.opened',
} as const;
