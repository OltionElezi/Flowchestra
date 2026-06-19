import * as React from 'react';

export interface ReadinessMeterProps {
  /** Score 0–100. */
  value: number;
  /** Diameter in px. @default 96 */
  size?: number;
  /** Caption under the gauge. @default 'Ready' */
  label?: string;
  style?: React.CSSProperties;
}

/** Circular readiness gauge; color shifts green→yellow→red by threshold. */
export function ReadinessMeter(props: ReadinessMeterProps): JSX.Element;
