import type { Metadata } from 'next';

import { DashboardLayout } from './_components/dashboard-layout';

export const metadata: Metadata = { title: 'Dashboard' };

export default function Layout({ children }: LayoutProps<'/app'>) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
