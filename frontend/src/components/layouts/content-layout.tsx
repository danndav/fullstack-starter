import type * as React from 'react';

type ContentLayoutProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

/** Page heading + body, used by every page inside the dashboard. */
export const ContentLayout = ({ title, description, actions, children }: ContentLayoutProps) => (
  <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions}
    </div>
    {children}
  </div>
);
