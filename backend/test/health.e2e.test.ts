import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

import { startTestApp } from './helpers.js';

describe('Health and errors (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
  });
  afterAll(() => app.close());

  it('reports the database is up, without signing in', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);

    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });

  it('sends security headers and a trace id on every response', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').set('x-trace-id', 'abc-123');

    expect(response.headers['x-trace-id']).toBe('abc-123');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  it('answers unknown routes with the standard error shape', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/nope').expect(404);

    expect(response.body).toMatchObject({ statusCode: 404, code: 'NOT_FOUND', path: '/api/v1/nope' });
    expect(response.body.traceId).toEqual(expect.any(String));
  });

  it('allows the configured frontend origin with credentials', async () => {
    const response = await request(app.getHttpServer())
      .options('/api/v1/auth/login')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'POST');

    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });
});
