'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { safeRedirect } from '@/config/paths';
import { RegisterForm } from '@/features/auth/components/register-form';

export const RegisterPage = () => {
  const router = useRouter();
  const redirectTo = useSearchParams().get('redirectTo');

  return <RegisterForm onSuccess={() => router.replace(safeRedirect(redirectTo))} />;
};
