import type * as React from 'react';

import { Link } from '@/components/ui/link';
import { paths } from '@/config/paths';

export const AuthLayout = ({ children }: { children: React.ReactNode }) => (
  <main className="flex flex-1 items-center justify-center bg-muted px-4 py-12">
    <div className="w-full max-w-sm">
      <Link
        href={paths.home.getHref()}
        className="mb-8 block text-center text-lg font-semibold text-foreground"
      >
        Starter
      </Link>
      <div className="rounded-xl border border-border bg-background p-6 shadow-sm sm:p-8">
        {children}
      </div>
    </div>
  </main>
);
