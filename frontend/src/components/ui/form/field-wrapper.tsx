import type * as React from 'react';
import type { FieldError } from 'react-hook-form';

import { Error } from './error';
import { Label } from './label';

export type FieldWrapperProps = {
  id: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
  error?: FieldError;
};

export type FieldWrapperPassThroughProps = Omit<FieldWrapperProps, 'className' | 'children' | 'id'>;

/** Label + control + error message, wired together for screen readers. */
export const FieldWrapper = ({ id, label, error, children }: FieldWrapperProps) => (
  <div className="grid gap-1.5">
    {label ? <Label htmlFor={id}>{label}</Label> : null}
    {children}
    <Error id={`${id}-error`} errorMessage={error?.message} />
  </div>
);
