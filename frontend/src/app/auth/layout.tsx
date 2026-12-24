import { AuthLayout } from './_components/auth-layout';

export default function Layout({ children }: LayoutProps<'/auth'>) {
  return <AuthLayout>{children}</AuthLayout>;
}
