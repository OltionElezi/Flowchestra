import * as React from 'react';

export interface AssetRowProps {
  /** Asset ID, shown in mono — e.g. "CHAIR-001". */
  id: string;
  /** Human name — e.g. "Stacking chair". */
  name: string;
  /** Current location — e.g. "Storage A" or "Blue Hall". */
  location: string;
  /** Operational status. @default 'available' */
  status?: 'available' | 'reserved' | 'pending' | 'setup' | 'conflict';
  /** Quantity for grouped assets. */
  qty?: number;
  selected?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}

/** One tracked inventory item in a list — ID, name, location, status, qty. */
export function AssetRow(props: AssetRowProps): JSX.Element;
