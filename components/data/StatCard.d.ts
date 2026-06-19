import * as React from 'react';

export interface StatCardProps {
  /** Uppercase label, e.g. "Available chairs". */
  label: string;
  /** Main figure. */
  value: string | number;
  /** Trailing unit, e.g. "of 250". */
  unit?: string;
  /** Signed delta string, e.g. "+12 today" (green if +, red otherwise). */
  delta?: string;
  /** Left accent stripe color (a hall or status token). */
  accent?: string;
  /** Optional icon node, top-right. */
  icon?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * KPI tile for the operations dashboard.
 * @startingPoint section="Data" subtitle="Dashboard KPI tiles" viewport="700x150"
 */
export function StatCard(props: StatCardProps): JSX.Element;
