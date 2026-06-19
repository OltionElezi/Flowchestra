import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Field label rendered above the control. */
  label?: string;
  /** Helper or error text below the control. */
  hint?: string;
  /** Render in error state (red border + red hint). @default false */
  error?: boolean;
  /** Icon node rendered inside, left-aligned. */
  iconLeft?: React.ReactNode;
}

/** Labelled text field for intake forms, filters and search. */
export function Input(props: InputProps): JSX.Element;
