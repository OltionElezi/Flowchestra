import * as React from 'react';

export interface HallCardProps {
  /** Which of the four halls. @default 'Blue' */
  hall?: 'Blue' | 'Orange' | 'Green' | 'Yellow';
  /** Seated capacity. */
  capacity?: number;
  /** Operational status. @default 'available' */
  status?: 'available' | 'reserved' | 'pending' | 'setup' | 'conflict';
  /** Venue-match score 0–100 (renders a progress bar). */
  match?: number;
  /** Highlight as the selected/recommended hall. @default false */
  selected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

/**
 * Venue tile for one of the Pyramid's four halls — color identity,
 * capacity, status and AI match score.
 * @startingPoint section="Data" subtitle="The four-hall venue tiles" viewport="700x220"
 */
export function HallCard(props: HallCardProps): JSX.Element;
