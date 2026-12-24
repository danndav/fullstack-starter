import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Spinner } from '@/components/ui/spinner';

import { LoginPage } from './login-page';

export const metadata: Metadata = { title: 'Sign in' };

export default function Page() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">Sign in</h1>
      {/* The form reads ?redirectTo= from the URL, which only exists at request time. */}
      <Suspense fallback={<Spinner className="mx-auto block" />}>
        <LoginPage />
      </Suspense>
    </>
  );
}
