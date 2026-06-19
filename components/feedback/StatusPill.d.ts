import * as React from 'react';

export interface StatusPillProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Operational state. @default 'available' */
  status?: 'available' | 'reserved' | 'pending' | 'setup' | 'conflict';
  /** Override the default label text. */
  label?: string;
  /** @default 'md' */
  size?: 'sm' | 'md';
}

/**
 * The operational state indicator — colored dot + soft-tinted label.
 * Core of the mission-control language; use everywhere state is shown.
 *
 * @startingPoint section="Feedback" subtitle="Operational status pills" viewport="700x120"
 */
export function StatusPill(props: StatusPillProps): JSX.Element;
