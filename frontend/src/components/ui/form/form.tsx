'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import type * as React from 'react';
import { type FieldValues, useForm, type UseFormProps, type UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';

import { cn } from '@/utils/cn';

type AnySchema = z.ZodType<FieldValues, FieldValues>;
type FormMethods<Schema extends AnySchema> = UseFormReturn<
  z.input<Schema>,
  unknown,
  z.output<Schema>
>;

type FormProps<Schema extends AnySchema> = {
  schema: Schema;
  /** Gets the form's methods too, e.g. to `reset()` after a successful save. */
  onSubmit: (values: z.output<Schema>, methods: FormMethods<Schema>) => void | Promise<void>;
  children: (methods: FormMethods<Schema>) => React.ReactNode;
  className?: string;
  id?: string;
  options?: Omit<UseFormProps<z.input<Schema>, unknown, z.output<Schema>>, 'resolver'>;
};

/**
 * A form validated by a zod schema. Share the schema with the API call so the types line up:
 *
 *   <Form schema={loginInputSchema} onSubmit={(values) => login.mutate(values)}>
 *     {({ register, formState }) => <Input registration={register('email')} error={formState.errors.email} />}
 *   </Form>
 */
export const Form = <Schema extends AnySchema>({
  schema,
  onSubmit,
  children,
  className,
  id,
  options,
}: FormProps<Schema>) => {
  const methods = useForm<z.input<Schema>, unknown, z.output<Schema>>({
    ...options,
    resolver: zodResolver(schema),
  });

  return (
    <form
      id={id}
      noValidate
      className={cn('grid gap-4', className)}
      onSubmit={methods.handleSubmit((values) => onSubmit(values, methods))}
    >
      {children(methods)}
    </form>
  );
};
