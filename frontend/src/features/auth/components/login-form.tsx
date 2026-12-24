'use client';

import { useSearchParams } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Form, Input } from '@/components/ui/form';
import { Link } from '@/components/ui/link';
import { paths } from '@/config/paths';
import { loginInputSchema, useLogin } from '@/lib/auth';

type LoginFormProps = {
  onSuccess: () => void;
};

export const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const login = useLogin({ onSuccess });
  const redirectTo = useSearchParams().get('redirectTo');

  return (
    <div className="grid gap-6">
      <Form schema={loginInputSchema} onSubmit={(values) => login.mutate(values)}>
        {({ register, formState }) => (
          <>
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
              autoComplete="current-password"
              error={formState.errors.password}
              registration={register('password')}
            />
            <Button type="submit" className="w-full" isLoading={login.isPending}>
              Sign in
            </Button>
          </>
        )}
      </Form>
      <p className="text-center text-sm text-muted-foreground">
        New here? <Link href={paths.auth.register.getHref(redirectTo)}>Create an account</Link>
      </p>
    </div>
  );
};
