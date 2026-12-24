import { type NextRequest, NextResponse } from 'next/server';

import { AUTH_COOKIE_NAME } from '@/config/auth';
import { paths } from '@/config/paths';

/**
 * Optimistic check before any /app page renders: no auth cookie means "go sign in first".
 * It only looks for the cookie; the backend still checks the token on every API call.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has(AUTH_COOKIE_NAME)) {
    const { pathname, search } = request.nextUrl;
    const loginUrl = new URL(paths.auth.login.getHref(`${pathname}${search}`), request.url);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*'],
};
