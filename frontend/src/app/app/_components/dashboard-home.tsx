'use client';

import { NotebookPen } from 'lucide-react';

import { ContentLayout } from '@/components/layouts/content-layout';
import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { Spinner } from '@/components/ui/spinner';
import { paths } from '@/config/paths';
import { useUser } from '@/lib/auth';
import { canViewAdminTools } from '@/lib/authorization';

export const DashboardHome = () => {
  const { data: user } = useUser();

  if (!user) {
    return (
      <ContentLayout title="Welcome">
        <Spinner />
      </ContentLayout>
    );
  }

  return (
    <ContentLayout
      title={`Welcome, ${user.name}`}
      description="This is your dashboard. Build from here."
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-5">
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="mt-1 font-medium">{user.email}</p>
          <p className="mt-3 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium">
            {user.role === 'ADMIN' ? 'Admin' : 'Member'}
          </p>
          {canViewAdminTools(user) ? (
            <p className="mt-3 text-sm text-muted-foreground">
              You can call the admin API, e.g.{' '}
              <code className="font-mono">GET /api/admin/users</code>.
            </p>
          ) : null}
        </div>
        <div className="rounded-lg border border-border p-5">
          <NotebookPen className="size-5 text-accent" aria-hidden="true" />
          <p className="mt-3 font-medium">Notes</p>
          <p className="mt-1 text-sm text-muted-foreground">
            The example feature: create, list and delete your own notes.
          </p>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link href={paths.app.notes.getHref()} className="text-foreground hover:no-underline">
              Open notes
            </Link>
          </Button>
        </div>
      </div>
    </ContentLayout>
  );
};
