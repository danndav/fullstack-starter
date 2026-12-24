import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';

import { createApp } from '../src/app.js';

export async function startTestApp(): Promise<INestApplication<App>> {
  const app = (await createApp()) as INestApplication<App>;
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();

  return app;
}

/** Empties every table the migrations created (except the migrations log), between tests. */
export async function resetDatabase(app: INestApplication): Promise<void> {
  const dataSource = app.get(DataSource);
  const tables: { tablename: string }[] = await dataSource.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'migrations'`,
  );
  if (tables.length > 0) {
    await dataSource.query(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(', ')} RESTART IDENTITY CASCADE`);
  }
}

let counter = 0;

/** Registers a fresh user and returns a supertest agent that carries its auth cookie. */
export async function signUp(app: INestApplication<App>, overrides: { email?: string; name?: string } = {}) {
  counter += 1;
  const agent = request.agent(app.getHttpServer());
  const credentials = {
    email: overrides.email ?? `user${counter}@example.com`,
    name: overrides.name ?? `User ${counter}`,
    password: 'correct-horse-battery',
  };
  const response = await agent.post('/api/v1/auth/register').send(credentials).expect(201);

  return { agent, credentials, user: response.body.user, accessToken: response.body.accessToken as string };
}
