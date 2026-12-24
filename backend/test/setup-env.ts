import { existsSync } from 'node:fs';

import { config } from 'dotenv';

// Load .env.test before anything imports src/aop/config/env.ts. Variables already set (e.g. in CI) win.
if (existsSync('.env.test')) {
  config({ path: '.env.test', quiet: true });
}
process.env.NODE_ENV = 'test';

// The e2e tests empty every table. Refuse to run against anything that isn't clearly a test database.
const databaseName = new URL(process.env.DATABASE_URL ?? 'postgres://missing/missing').pathname.slice(1);
if (!databaseName.endsWith('_test')) {
  throw new Error(
    `E2E tests wipe the database, so its name must end in "_test" (got "${databaseName}"). ` +
      'Copy .env.test.example to .env.test and point DATABASE_URL at a test database.',
  );
}
