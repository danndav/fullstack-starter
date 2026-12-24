# Backend

NestJS 12 + TypeORM + Postgres API. Every feature lives in its own **subdomain** folder, split into four layers.
Shared concerns (auth, database, logging, errors) live in `src/aop`.

## Quick start

You need Node 22.13+ and either Docker (for the database) or any Postgres 14+.

```bash
cp .env.example .env            # then set JWT_SECRET: openssl rand -base64 48
npm install
npm run db:up                   # Postgres 17 in Docker on localhost:5442 (also creates app_test)
npm run migration:run
npm run dev                     # http://localhost:3005/api/v1 — docs at http://localhost:3005/docs
```

No Docker? Point `DATABASE_URL` at any Postgres you have and create the database yourself.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start with reload on save |
| `npm run build` / `npm start` | Compile to `dist/` / run the compiled app |
| `npm test` | Unit tests (no database) |
| `npm run test:e2e` | End-to-end tests against a real Postgres. Copy `.env.test.example` to `.env.test` first. They wipe the database, so its name must end in `_test`. |
| `npm run lint` / `npm run format` / `npm run check-types` | oxlint, Prettier, TypeScript |
| `npm run migration:run` / `migration:revert` / `migration:show` | Apply, undo, list migrations |
| `npm run migration:generate -- AddPhoneToUsers` | Write a migration from your entity changes |
| `npm run migration:generate -- BackfillPhones --empty` | An empty migration to write by hand |

## Layout

```
src/
├── main.ts                 # HTTP server
├── lambda.ts               # Same app on AWS Lambda (optional, see serverless.yml)
├── app.ts                  # Shared setup: security headers, CORS, cookies, validation, errors, docs
├── root.module.ts          # Imports aop + every subdomain
├── aop/                    # Cross-cutting concerns, used by every subdomain
│   ├── authentication/     # Global guards (@Public, @Roles), JWT, auth cookie
│   ├── config/env.ts       # Every env var, validated at startup
│   ├── context/            # Request context: trace id, logger, current user (@Ctx, @AuthCtx)
│   ├── db/                 # TypeORM setup, BaseEntity, migrations
│   ├── filters/            # One error shape for the whole API
│   ├── health/             # GET /api/v1/health
│   ├── observability/      # Logger
│   └── open-api/           # Swagger at /docs (not in production)
└── subdomains/
    ├── generic/            # Shared helpers (pagination)
    ├── users/              # Accounts and sign-in
    └── notes/              # Example to copy: user-owned records with full CRUD
        ├── notes.module.ts
        ├── api/            # Controllers and DTOs (input validation, response shapes)
        ├── application/    # Services (the use cases) and factories (entity <-> DTO)
        ├── domain/         # Entities and enums
        └── infrastructure/ # Repositories (all database access)
```

Each layer only calls the layer below it: `api` → `application` → `infrastructure` → `domain`.
Tests sit next to the code in `__tests__/`, mocks in `__mocks__/`.

## Add a subdomain

Copy `src/subdomains/notes` and rename it. Then:

1. **Domain:** write the entity in `domain/entities/<name>.entity.ts`, extending `BaseEntity` (uuid id, timestamps, soft delete).
2. **Infrastructure:** write a repository that does every query, and register the entity with `TypeOrmModule.forFeature([...])`.
3. **Application:** write the service. It takes a `RequestContext` / `AuthenticatedContext` (from `@Ctx()` / `@AuthCtx()`) for the current user and logger. Add a factory that turns entities into response DTOs.
4. **API:** write the DTOs (class-validator) and the controller.
5. Import `<Name>Module` in `src/root.module.ts`.
6. Run `npm run migration:generate -- Create<Name>Table`, read the SQL, then run `npm run migration:run`.

## Auth

- Every route needs a signed-in user unless you mark it `@Public()`. Limit a route to roles with `@Roles('ADMIN')`.
- `POST /auth/register` and `POST /auth/login` return `{ user, accessToken }` and set the same token as an httpOnly, SameSite=Lax cookie (`access_token`).
  - Browsers use the cookie.
  - API and mobile clients send `Authorization: Bearer <accessToken>`.
- On each request the guard checks that the user still exists and reads their current role, so deleting a user or changing a role takes effect at once.
- Passwords are hashed with bcrypt (cost 12). A wrong password and an unknown email get the same error, and take about the same time.
- Routes that take a password are limited to 10 requests per minute per IP; everything else to 100.
- To make someone an admin: `UPDATE users SET role = 'ADMIN' WHERE email = 'you@example.com';`

## Environment

See `.env.example`. The app refuses to start if a value is missing or invalid (for example a `JWT_SECRET` under 32 characters).

| Variable | Notes |
| --- | --- |
| `DATABASE_URL`, `DATABASE_SSL` | Postgres connection. Most hosted databases need `DATABASE_SSL=true`. |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Signing secret (32+ chars) and token lifetime, e.g. `15m`, `12h`, `7d`. |
| `CORS_ORIGINS` | Comma-separated frontends allowed to call the API with cookies. |
| `COOKIE_SECURE` | `true` in production (HTTPS only). |
| `COOKIE_DOMAIN` | Only when the frontend and API are on different subdomains, e.g. `.example.com`. |

## Deploy

- **Any server or container host** (Railway, Render, Fly, ECS, a VPS): `docker build -t backend .`, then run it with your env vars. The container serves on port 3005. Run `npm run migration:run` against the production database as a release step.
- **AWS Lambda:** see `serverless.yml`. Build first; it ships `dist/` as it is.
