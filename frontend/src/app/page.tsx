import { ArrowRight, Database, LockKeyhole, Rocket } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Link } from '@/components/ui/link';
import { paths } from '@/config/paths';

const features = [
  {
    icon: LockKeyhole,
    title: 'Sign-in done',
    text: 'Accounts, httpOnly cookie sessions, roles and rate limits, ready on day one.',
  },
  {
    icon: Database,
    title: 'One pattern per feature',
    text: 'Backend subdomains and frontend features you copy, rename and fill in.',
  },
  {
    icon: Rocket,
    title: 'Tested and deployable',
    text: 'Unit and end-to-end tests, CI, Docker and an AWS Lambda handler.',
  },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-6 py-24">
        <p className="text-sm font-medium text-accent">Full-stack starter</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Start the product, not the plumbing.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          A Next.js frontend and a NestJS API that already talk to each other. Replace this page
          with your own.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link
              href={paths.auth.register.getHref()}
              className="text-primary-foreground hover:no-underline"
            >
              Create an account <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link
              href={paths.app.dashboard.getHref()}
              className="text-foreground hover:no-underline"
            >
              Open the app
            </Link>
          </Button>
        </div>

        <ul className="mt-16 grid gap-6 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-lg border border-border p-5">
              <Icon className="size-5 text-accent" aria-hidden="true" />
              <p className="mt-3 font-medium">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
