# Project conventions

Two independent apps in one repo. Run commands inside `backend/` or `frontend/`, never at the root.

## Backend (`backend/`): NestJS 12, ESM

- ESM only: relative imports end in `.js` (`import { x } from './x.js'`); use `import.meta.dirname`,
  not `__dirname`.
- Layers per feature in `src/subdomains/<name>/`:
  - `domain/entities` TypeORM entities (extend `BaseEntity`),
  - `infrastructure/repositories` the only code that touches the database,
  - `application/services` business rules (+ `factories` that map entities to responses),
  - `api/rest` controllers and DTOs (class-validator).
    Cross-cutting code (config, auth, db, logging, errors, health) lives in `src/aop/`.
- Every route needs a signed-in user unless marked `@Public()`. Restrict with `@Roles('ADMIN')`.
  Read the user with `@AuthCtx()`. Always scope queries to the owner (see `notes`).
- Schema changes go through migrations only (`synchronize` is off):
  `npm run migration:generate -- AddThing`, then check the file and `npm run migration:run`.
  New migration files are registered in `src/aop/db/migrations/index.ts` (the script does it; a test
  fails if one is missing).
- Read env through `src/aop/config/env.ts` (Zod), never `process.env` directly. Add new variables to
  the schema and both `.env.example` files.
- Errors: throw Nest HTTP exceptions with a message a user can read; the global filter shapes them.
  Unexpected errors become a generic 500 and are logged with the trace id.
- Checks before you finish: `npm run lint && npm run check-types && npm test && npm run test:e2e`.
  E2E tests refuse any database whose name does not end in `_test`.

## Frontend (`frontend/`): Next.js 16, bulletproof-react layout

- Read `frontend/AGENTS.md` first: this Next.js has breaking changes (e.g. `middleware` is now
  `src/proxy.ts`; Cache Components is on). The docs are in `frontend/node_modules/next/dist/docs/`.
- Imports flow one way: shared (`components`, `hooks`, `lib`, `types`, `utils`) → `features` → `app`.
  Features never import each other. Add each new feature to `FEATURES` in `eslint.config.mjs`.
- File and folder names are kebab-case (ESLint enforces it).
- Talk to the API only through `src/lib/api-client.ts` (`api.get('/notes')` → `/api/notes` → backend
  `/api/v1/notes`). Wrap calls in a feature's `api/` folder as query/mutation hooks.
- Layouts always render `{children}`; pages show their own loading state (Next validates instant
  navigation). Anything reading the URL's search params sits inside `<Suspense>`.
- Forms: `<Form schema={zodSchema}>` with `Input` / `Textarea` from `components/ui/form`.
- Tests use MSW: add the endpoint to `src/testing/mocks/handlers.ts`, render with `renderApp`.
- Checks before you finish: `npm run lint && npm run check-types && npm test && npm run build`
  (never run `next build` while `next dev` is running: they share `.next/`).
