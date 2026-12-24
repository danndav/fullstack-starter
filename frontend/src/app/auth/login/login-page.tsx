'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { safeRedirect } from '@/config/paths';
import { LoginForm } from '@/features/auth/components/login-form';

export const LoginPage = () => {
  const router = useRouter();
  const redirectTo = useSearchParams().get('redirectTo');

  return <LoginForm onSuccess={() => router.replace(safeRedirect(redirectTo))} />;
};
