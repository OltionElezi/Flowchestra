import * as React from 'react';

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** @default 'secondary' */
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost';
  /** Square size in px. @default 38 */
  size?: number;
  /** Accessible label (also the tooltip). */
  label?: string;
}

/** Square icon-only control for toolbars, headers and mobile actions. */
export function IconButton(props: IconButtonProps): JSX.Element;
