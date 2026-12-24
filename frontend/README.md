# Frontend

Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + TanStack Query, laid out the
[bulletproof-react](https://github.com/alan2207/bulletproof-react) way.

## Quick start

```bash
cp .env.example .env.local   # API_URL points at the backend
npm install
npm run dev                  # http://localhost:3000 (start the backend first)
```

## Scripts

| Script                    | What it does                                 |
| ------------------------- | -------------------------------------------- |
| `npm run dev`             | Dev server with hot reload                   |
| `npm run build` / `start` | Production build / serve it                  |
| `npm run lint`            | ESLint (incl. the import boundaries below)   |
| `npm run check-types`     | TypeScript                                   |
| `npm test`                | Vitest + Testing Library, API faked with MSW |
| `npm run format`          | Prettier (sorts Tailwind classes too)        |

## How it talks to the backend

The browser only ever calls `/api/*` on this site. `next.config.ts` forwards those calls to
`${API_URL}/api/v1/*`. So:

- the backend's **httpOnly cookie** stays on this site's domain: no tokens in JavaScript, no CORS;
- `src/proxy.ts` sends visitors with no cookie on `/app/*` straight to sign-in (a quick check only);
- the dashboard layout asks the backend who you are (`useUser()`) and sends you to sign-in if the
  session has expired. The backend checks the token on every call either way.

## Layout

```
src/
  app/            routes only: pages, layouts, and their private _components
  components/     shared UI (ui/ = buttons, form fields, toasts; layouts/; errors/)
  config/         paths.ts (every URL), auth.ts
  features/       one folder per feature: api/ (requests + query hooks) and components/
  hooks/          shared hooks
  lib/            api-client, auth (current user, sign in/out), react-query setup, authorization
  styles/         globals.css with the design tokens (@theme)
  testing/        test setup, render helpers, MSW handlers + in-memory db
  types/          shapes the API returns
  utils/          small helpers (cn, format)
```

ESLint enforces the bulletproof rules:

- a feature never imports another feature (compose them in `app/` instead);
- code flows one way: `shared (components, hooks, lib, types, utils)` → `features` → `app`;
- file and folder names are kebab-case.

## Add a feature

1. Add the backend endpoint first (see `backend/README.md`).
2. Add its response type to `src/types/api.ts`.
3. Create `src/features/<name>/api/*.ts` (copy `features/notes/api/`) and `components/`.
4. Add `<name>` to the `FEATURES` list in `eslint.config.mjs` so the boundaries cover it.
5. Add a route in `src/app/app/<name>/page.tsx` and a link in `paths.ts` + the dashboard nav.
6. Fake the endpoint in `src/testing/mocks/handlers.ts` and test the screen.

## Environment

| Variable  | Default                 | Notes                               |
| --------- | ----------------------- | ----------------------------------- |
| `API_URL` | `http://localhost:3005` | Backend base URL (server-side only) |

`API_URL` is baked into the build (the `/api` forwarding rule is fixed when you run `next build`),
so set it in your host's build environment (e.g. Vercel project settings) before deploying.
