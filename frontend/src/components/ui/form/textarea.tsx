'use client';

import * as React from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';

import { cn } from '@/utils/cn';

import { FieldWrapper, type FieldWrapperPassThroughProps } from './field-wrapper';
import { inputClassName } from './input';

export type TextareaProps = React.ComponentProps<'textarea'> &
  FieldWrapperPassThroughProps & {
    registration: Partial<UseFormRegisterReturn>;
  };

export const Textarea = ({
  className,
  label,
  error,
  registration,
  id,
  ...props
}: TextareaProps) => {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;

  return (
    <FieldWrapper id={textareaId} label={label} error={error}>
      <textarea
        id={textareaId}
        className={cn(inputClassName, 'min-h-24', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${textareaId}-error` : undefined}
        {...registration}
        {...props}
      />
    </FieldWrapper>
  );
};
