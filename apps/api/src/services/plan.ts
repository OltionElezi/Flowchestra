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
}

export function buildTaskPlan(event: { name: string; attendees: number; spaceName?: string | null }): PlannedTask[] {
  const space = event.spaceName ?? 'the hall';
  return [
    { title: 'Confirm final attendee count', phase: 't7', team: 'Coordination' },
    { title: 'Confirm catering order', phase: 't7', team: 'Coordination' },
    { title: `Relocate ${event.attendees} chairs to ${space}`, phase: 't2', team: 'Floor' },
    { title: 'Build stage & install projector', phase: 't2', team: 'AV' },
    { title: 'Mic check — wireless units', phase: 't2', team: 'AV' },
    { title: 'Set up registration desk', phase: 'event_day', team: 'Front of house' },
    { title: 'Sound & AV final check', phase: 'event_day', team: 'AV' },
    { title: 'Open doors', phase: 'event_day', team: 'Front of house' },
    { title: 'Teardown & equipment collection', phase: 'post', team: 'Floor' },
    { title: 'Inventory verification (QR scan)', phase: 'post', team: 'Floor' },
    { title: `Deep clean ${space}`, phase: 'post', team: 'Cleaning' },
  ];
}
