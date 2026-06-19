import * as React from 'react';

export interface SelectOption { value: string; label: string; }

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: boolean;
  /** Options as strings or {value,label} objects. */
  options?: Array<string | SelectOption>;
}

/** Labelled native dropdown, styled to match Input. */
export function Select(props: SelectProps): JSX.Element;
