import * as React from 'react';

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Full name — initials and color are derived from it. */
  name: string;
  /** Pixel diameter. @default 32 */
  size?: number;
}

/** Circular initials chip for team members; color is stable per name. */
export function Avatar(props: AvatarProps): JSX.Element;
