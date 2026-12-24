# Full-stack starter

A ready-to-build starting point for new projects: a **NestJS** API and a **Next.js** web app that
already talk to each other, with sign-in, one example feature, tests and CI.

|                         | Stack                                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`backend/`](backend)   | NestJS 12 (ESM) · TypeORM 1 · PostgreSQL 17 · Zod-checked env · JWT in an httpOnly cookie · Swagger · Vitest · oxlint         |
| [`frontend/`](frontend) | Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TanStack Query · React Hook Form + Zod · Vitest + Testing Library + MSW |

What's already working:

- **Accounts**: register, sign in, sign out, "who am I", roles (`USER` / `ADMIN`), rate-limited
  password routes, an admin-only endpoint.
- **Example feature (notes)**: create, list (paginated), update, delete, each user sees only their own.
  Copy it for your first real feature.
- **Production basics**: helmet security headers, CORS, request trace ids, one error shape for every
  error, health check, database migrations, structured logs.
- **Tests**: unit and end-to-end tests on the API (against a real Postgres), component tests on the web
  app (API faked with MSW), and GitHub Actions running all of it.
- **Deploy options**: a Dockerfile and an optional AWS Lambda handler (`serverless.yml`) for the API;
  the web app deploys anywhere Next.js runs (e.g. Vercel).

## Start a new project from it

Click **Use this template** on GitHub, or:

```bash
gh repo create my-app --private --template danndav/fullstack-starter --clone
cd my-app
```

Then rename things: `name` in both `package.json` files, the "Starter" text in
`frontend/src/app/layout.tsx` and the dashboard, and the API title in `backend/src/aop/open-api`.

## Run it locally

You need Node 22+ and Docker (for Postgres). Two terminals:

```bash
# 1. API on http://localhost:3005 (docs at /docs)
cd backend
cp .env.example .env            # then set JWT_SECRET to a long random string
npm install
npm run db:up                   # Postgres 17 on port 5442
npm run migration:run
npm run dev
```

```bash
# 2. Web app on http://localhost:3000
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000, create an account, add a note.

## How the two fit together

```
browser ──► Next.js (/api/*) ──rewrite──► NestJS (/api/v1/*) ──► Postgres
               │                              │
               └ pages, components            └ sets the httpOnly access_token cookie
```

The browser only calls its own site, so the sign-in cookie never leaves it, JavaScript can't read it,
and you need no CORS setup for the web app. Mobile apps or other clients can call the API directly with
`Authorization: Bearer <token>` (the token is also returned in the sign-in response).

## Where things go

Each app has its own README with the details:

- [backend/README.md](backend/README.md): layers (`aop/` for cross-cutting code,
  `subdomains/<name>/{api,application,domain,infrastructure}` per feature), migrations,
  auth, environment variables, deploy.
- [frontend/README.md](frontend/README.md): bulletproof-react layout (`app/` routes, `features/`,
  shared `components/` and `lib/`), import rules ESLint enforces, adding a feature.

## Checks

|        | Backend                                                 | Frontend                |
| ------ | ------------------------------------------------------- | ----------------------- |
| Lint   | `npm run lint` (oxlint, type-aware)                     | `npm run lint` (ESLint) |
| Types  | `npm run check-types`                                   | `npm run check-types`   |
| Tests  | `npm test` · `npm run test:e2e` (needs `npm run db:up`) | `npm test`              |
| Format | `npm run format`                                        | `npm run format`        |

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs all of them on every push and pull
request.

## Credits

The frontend structure follows [bulletproof-react](https://github.com/alan2207/bulletproof-react)
(MIT). The backend follows a layered, domain-driven NestJS layout.

## License

[MIT](LICENSE)
