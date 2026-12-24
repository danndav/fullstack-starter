import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';

import { Notifications } from '@/components/ui/notifications';
import { AUTH_COOKIE_NAME } from '@/config/auth';

import { createUser, db } from './mocks/db';

/** Signs a user in for the test: what logging in through the UI would leave behind. */
export function loginAsUser(overrides: Parameters<typeof createUser>[0] = {}) {
  const user = createUser(overrides);
  const token = crypto.randomUUID();
  db.sessions.set(token, user.id);
  document.cookie = `${AUTH_COOKIE_NAME}=${token}; path=/`;
  return user;
}

export const waitForLoadingToFinish = async () => {
  const spinners = screen.queryAllByRole('status', { name: /loading/i });
  if (spinners.length > 0) await waitForElementToBeRemoved(spinners, { timeout: 4000 });
};

/** Renders with a fresh query client and the toast area, like the real app. */
export function renderApp(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return {
    user: userEvent.setup(),
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <Notifications />
        {ui}
      </QueryClientProvider>,
    ),
  };
}

export * from '@testing-library/react';
