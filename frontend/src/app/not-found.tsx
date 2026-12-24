import { Link } from '@/components/ui/link';
import { paths } from '@/config/paths';

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground">The page you’re looking for doesn’t exist.</p>
      <Link href={paths.home.getHref()} className="mt-4">
        Go home
      </Link>
    </main>
  );
}
