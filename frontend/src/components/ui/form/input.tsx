'use client';

import * as React from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { cn } from '@/utils/cn';

import { FieldWrapper, type FieldWrapperPassThroughProps } from './field-wrapper';

export const inputClassName =
  'flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive';

export type InputProps = React.ComponentProps<'input'> &
  FieldWrapperPassThroughProps & {
    registration: Partial<UseFormRegisterReturn>;
  };

export const Input = ({
  className,
  type = 'text',
  label,
  error,
  registration,
  id,
  ...props
}: InputProps) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  return (
    <FieldWrapper id={inputId} label={label} error={error}>
      <input
        id={inputId}
        type={type}
        className={cn(inputClassName, 'h-9', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...registration}
        {...props}
      />
    </FieldWrapper>
  );
};
