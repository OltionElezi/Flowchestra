import * as React from 'react';

export interface NotificationItemProps {
  /** Event class — drives the left icon color. @default 'reserved' */
  kind?: 'conflict' | 'reserved' | 'pending' | 'setup' | 'available';
  /** Icon node shown in the colored tile. */
  icon?: React.ReactNode;
  title: string;
  body?: string;
  /** Relative time, e.g. "2m". */
  time?: string;
  /** Highlight as unread (sunken bg + colored dot). @default false */
  unread?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

/** One row in the notification center / dropdown. */
export function NotificationItem(props: NotificationItemProps): JSX.Element;
