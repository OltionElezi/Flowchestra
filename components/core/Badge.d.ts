import * as React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Color tone. @default 'neutral' */
  tone?: 'neutral' | 'blue' | 'green' | 'orange' | 'yellow';
  /** Filled vs soft-tinted. @default false */
  solid?: boolean;
}

/** Small count / label chip. Use StatusPill for operational state. */
export function Badge(props: BadgeProps): JSX.Element;
