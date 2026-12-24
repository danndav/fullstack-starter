/** Every route in one place. Link with `paths.app.notes.getHref()` instead of hard-coding URLs. */
export const paths = {
  home: {
    getHref: () => '/',
  },

  auth: {
    register: {
      getHref: (redirectTo?: string | null) =>
        `/auth/register${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`,
    },
    login: {
      getHref: (redirectTo?: string | null) =>
        `/auth/login${redirectTo ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`,
    },
  },

  app: {
    root: {
      getHref: () => '/app',
    },
    dashboard: {
      getHref: () => '/app',
    },
    notes: {
      getHref: () => '/app/notes',
    },
  },
} as const;

/** Only follow redirects back into this app, never to another site. */
export function safeRedirect(
  target: string | null | undefined,
  fallback = paths.app.dashboard.getHref(),
) {
  if (!target || !target.startsWith('/') || target.startsWith('//')) return fallback;
  return target;
}
