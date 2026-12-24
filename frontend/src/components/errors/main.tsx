'use client';

import { Button } from '@/components/ui/button';

/** Shown when something throws while rendering and nothing closer catches it. */
export const MainErrorFallback = () => (
  <div
    className="flex h-screen flex-col items-center justify-center gap-4 text-center"
    role="alert"
  >
    <h2 className="text-lg font-semibold">Something went wrong</h2>
    <p className="text-sm text-muted-foreground">Please refresh the page and try again.</p>
    <Button onClick={() => window.location.assign(window.location.origin)}>Refresh</Button>
  </div>
);
