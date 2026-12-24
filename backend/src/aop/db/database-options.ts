import type { DataSourceOptions } from 'typeorm';

import { env } from '../config/env.js';
import { migrations } from './migrations/index.js';

/** Shared by the app (db.module.ts) and the migration CLI (data-source.ts). */
export const databaseOptions = {
  type: 'postgres',
  url: env.DATABASE_URL,
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: false } : false,
  applicationName: 'backend',
  logging: env.DATABASE_LOGGING,
  synchronize: false,
  migrations,
  migrationsTableName: 'migrations',
  // Keep Lambda / serverless connection counts low; raise for a long-running server if needed.
  extra: { max: 10 },
} satisfies DataSourceOptions;
