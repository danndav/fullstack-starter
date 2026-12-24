import type { Metadata } from 'next';
import { Suspense } from 'react';

import { Spinner } from '@/components/ui/spinner';

import { RegisterPage } from './register-page';

export const metadata: Metadata = { title: 'Create an account' };

export default function Page() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">Create an account</h1>
      <Suspense fallback={<Spinner className="mx-auto block" />}>
        <RegisterPage />
      </Suspense>
    </>
  );
}
