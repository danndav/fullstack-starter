'use client';

import { useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Form, Input } from '@/components/ui/form';
import { Link } from '@/components/ui/link';
import { paths } from '@/config/paths';
import { registerInputSchema, useRegister } from '@/lib/auth';

type RegisterFormProps = {
  onSuccess: () => void;
};

export const RegisterForm = ({ onSuccess }: RegisterFormProps) => {
  const registering = useRegister({ onSuccess });
  const redirectTo = useSearchParams().get('redirectTo');

  return (
    <div className="grid gap-6">
      <Form schema={registerInputSchema} onSubmit={(values) => registering.mutate(values)}>
        {({ register, formState }) => (
          <>
            <Input
              label="Name"
              autoComplete="name"
              error={formState.errors.name}
              registration={register('name')}
            />
            <Input
              type="email"
              label="Email"
              autoComplete="email"
              error={formState.errors.email}
              registration={register('email')}
            />
            <Input
              type="password"
              label="Password"
              autoComplete="new-password"
              error={formState.errors.password}
              registration={register('password')}
            />
            <Button type="submit" className="w-full" isLoading={registering.isPending}>
              Create account
            </Button>
          </>
        )}
      </Form>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account? <Link href={paths.auth.login.getHref(redirectTo)}>Sign in</Link>
      </p>
    </div>
  );
};
