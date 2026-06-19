import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual hierarchy. @default 'primary' */
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
  /** @default 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** Element rendered before the label (e.g. a Lucide icon node). */
  iconLeft?: React.ReactNode;
  /** Element rendered after the label. */
  iconRight?: React.ReactNode;
  disabled?: boolean;
  /** Stretch to fill the container width. @default false */
  full?: boolean;
}

/**
 * Primary action control. Solid ink = primary, hall-blue = key CTA,
 * outline/ghost = secondary, red = destructive.
 *
 * @startingPoint section="Core" subtitle="Buttons — primary, accent, secondary, ghost, danger" viewport="700x140"
 */
export function Button(props: ButtonProps): JSX.Element;
