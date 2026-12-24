'use client';

import { Home, LogOut, NotebookPen } from 'lucide-react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useLogout, useUser } from '@/lib/auth';
import { cn } from '@/utils/cn';

const navigation = [
  { name: 'Dashboard', href: paths.app.dashboard.getHref(), icon: Home },
  { name: 'Notes', href: paths.app.notes.getHref(), icon: NotebookPen },
];

/**
 * Wraps every page under /app. proxy.ts already sent visitors without a cookie to sign in;
 * this handles a cookie that has expired or been revoked.
 *
 * It always renders {children}: Next.js validates every page for instant navigation, so a
 * layout must never hide its page while it waits for data. Pages show their own loading state.
 */
export const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const user = useUser();
  const logout = useLogout({ onSuccess: () => router.replace(paths.auth.login.getHref()) });

  // Session expired or revoked: sign in again, then come back here. (Not after "Sign out".)
  const sessionLost = user.isSuccess && !user.data && logout.isIdle;
  useEffect(() => {
    if (sessionLost) router.replace(paths.auth.login.getHref(pathname));
  }, [sessionLost, router, pathname]);

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
          <NextLink href={paths.app.dashboard.getHref()} className="font-semibold">
            Starter
          </NextLink>
          <nav className="flex gap-1" aria-label="Main">
            {navigation.map(({ name, href, icon: Icon }) => (
              <NextLink
                key={name}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground',
                  pathname === href && 'bg-muted text-foreground',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{name}</span>
              </NextLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {user.data ? (
              <>
                <span className="hidden text-sm text-muted-foreground sm:inline">
                  {user.data.email}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  isLoading={logout.isPending}
                  icon={<LogOut className="size-4" aria-hidden="true" />}
                  onClick={() => logout.mutate()}
                >
                  <span className="sr-only sm:not-sr-only">Sign out</span>
                </Button>
              </>
            ) : (
              <span
                aria-hidden="true"
                className="h-4 w-16 animate-pulse rounded bg-muted sm:w-40"
              />
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
};
