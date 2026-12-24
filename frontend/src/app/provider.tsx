'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useEffect, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { MainErrorFallback } from '@/components/errors/main';
import { Notifications } from '@/components/ui/notifications';
import { setUnauthorizedHandler } from '@/lib/api-client';
import { getUserQueryOptions } from '@/lib/auth';
import { queryConfig } from '@/lib/react-query';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  // One QueryClient per browser tab (not per render, not shared between users on the server).
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: queryConfig }));

  // A 401 from any API call means the session is gone: mark the user signed out.
  useEffect(() => {
    setUnauthorizedHandler(() => queryClient.setQueryData(getUserQueryOptions().queryKey, null));
    return () => setUnauthorizedHandler(undefined);
  }, [queryClient]);

  return (
    <ErrorBoundary FallbackComponent={MainErrorFallback}>
      <QueryClientProvider client={queryClient}>
        <Notifications />
        {children}
        {process.env.NODE_ENV === 'development' ? <ReactQueryDevtools /> : null}
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
