/**
 * Operations planner — expands an approved event into a standard task plan across the
 * four phases (T-7, T-2, event day, post-event), per system/architecture.md.
 */
import type { TASK_PHASES } from '@flowchestra/shared';

type Phase = (typeof TASK_PHASES)[number];

export interface PlannedTask {
  title: string;
  phase: Phase;
  team: string;
  // Quantitative tasks carry a target count crew drive down with the +/- counter.
  qty?: number;
}

export function buildTaskPlan(event: { name: string; attendees: number; spaceName?: string | null }): PlannedTask[] {
  const space = event.spaceName ?? 'the hall';
  const tables = Math.max(1, Math.ceil(event.attendees / 8));
  return [
    { title: 'Confirm final attendee count', phase: 't7', team: 'coordination' },
    { title: 'Confirm catering order', phase: 't7', team: 'coordination' },
    { title: `Relocate chairs to ${space}`, phase: 't2', team: 'floor', qty: event.attendees },
    { title: `Set out tables in ${space}`, phase: 't2', team: 'floor', qty: tables },
    { title: 'Build stage & install projector', phase: 't2', team: 'av' },
    { title: 'Mic check — wireless units', phase: 't2', team: 'av' },
    { title: 'Set up registration desk', phase: 'event_day', team: 'foh' },
    { title: 'Sound & AV final check', phase: 'event_day', team: 'av' },
    { title: 'Open doors', phase: 'event_day', team: 'foh' },
    { title: 'Teardown & equipment collection', phase: 'post', team: 'floor' },
    { title: 'Inventory verification (QR scan)', phase: 'post', team: 'floor' },
    { title: `Deep clean ${space}`, phase: 'post', team: 'cleaning' },
  ];
}
