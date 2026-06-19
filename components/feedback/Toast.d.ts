import * as React from 'react';

export interface ToastProps {
  /** Visual tone / accent. @default 'info' */
  tone?: 'success' | 'info' | 'warning' | 'conflict';
  /** Icon node, colored by tone. */
  icon?: React.ReactNode;
  title: string;
  body?: string;
  /** Show a dismiss button and handle close. */
  onClose?: () => void;
  style?: React.CSSProperties;
}

/** Transient confirmation / alert card; stack fixed to a viewport corner. */
export function Toast(props: ToastProps): JSX.Element;
