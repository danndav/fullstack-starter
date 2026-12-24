import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';

import { resetDatabase, signUp, startTestApp } from './helpers.js';

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
  });
  beforeEach(() => resetDatabase(app));
  afterAll(() => app.close());

  it('registers, sets an httpOnly cookie and returns the user without the password hash', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: '  Ada@Example.com ', name: 'Ada', password: 'correct-horse-battery' })
      .expect(201);

    expect(response.body.user).toMatchObject({ email: 'ada@example.com', name: 'Ada', role: 'USER' });
    expect(response.body.user).not.toHaveProperty('passwordHash');
    expect(response.body.accessToken).toEqual(expect.any(String));

    const cookie = String(response.headers['set-cookie']);
    expect(cookie).toContain('access_token=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
  });

  it('stores a bcrypt hash, never the password', async () => {
    await signUp(app, { email: 'hash@example.com' });

    const [row] = await app.get(DataSource).query(`SELECT password_hash FROM users WHERE email = 'hash@example.com'`);
    expect(row.password_hash).toMatch(/^\$2[aby]\$12\$/);
  });

  it('refuses a second account with the same email', async () => {
    await signUp(app, { email: 'twice@example.com' });

    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'TWICE@example.com', name: 'Again', password: 'correct-horse-battery' })
      .expect(409);

    expect(response.body).toMatchObject({ code: 'CONFLICT', statusCode: 409 });
  });

  it('rejects bad input with a readable message and unknown fields', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ email: 'not-an-email', name: '', password: 'short', isAdmin: true })
      .expect(400);

    expect(response.body.code).toBe('BAD_REQUEST');
    expect(response.body.details).toEqual(
      expect.arrayContaining(['Enter a valid email address', 'property isAdmin should not exist']),
    );
  });

  it('signs in with the cookie, then /auth/me and logout work', async () => {
    const { credentials } = await signUp(app, { email: 'login@example.com' });
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/api/v1/auth/login')
      .send({ email: credentials.email, password: credentials.password })
      .expect(200);
    const me = await agent.get('/api/v1/auth/me').expect(200);
    expect(me.body.email).toBe('login@example.com');

    const logout = await agent.post('/api/v1/auth/logout').expect(204);
    expect(String(logout.headers['set-cookie'])).toMatch(/access_token=;/);
    await agent.get('/api/v1/auth/me').expect(401);
  });

  it('accepts the token as a Bearer header too', async () => {
    const { accessToken } = await signUp(app);

    await request(app.getHttpServer()).get('/api/v1/auth/me').set('Authorization', `Bearer ${accessToken}`).expect(200);
  });

  it('gives one message for a wrong password and an unknown email', async () => {
    const { credentials } = await signUp(app);
    const server = app.getHttpServer();

    const wrong = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: credentials.email, password: 'wrong-password' });
    const unknown = await request(server)
      .post('/api/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'wrong-password' });

    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe('Invalid email or password');
    expect(unknown.body.message).toBe(wrong.body.message);
  });

  it('turns away missing, forged and deleted-user tokens', async () => {
    const server = app.getHttpServer();
    await request(server).get('/api/v1/auth/me').expect(401);
    await request(server).get('/api/v1/auth/me').set('Authorization', 'Bearer not-a-real-token').expect(401);

    const { accessToken, user } = await signUp(app);
    await app.get(DataSource).query(`DELETE FROM users WHERE id = $1`, [user.id]);
    await request(server).get('/api/v1/auth/me').set('Authorization', `Bearer ${accessToken}`).expect(401);
  });

  it('keeps admin routes for admins', async () => {
    const { agent, user } = await signUp(app);
    await agent.get('/api/v1/admin/users').expect(403);

    await app.get(DataSource).query(`UPDATE users SET role = 'ADMIN' WHERE id = $1`, [user.id]);
    const response = await agent.get('/api/v1/admin/users').expect(200);
    expect(response.body.meta.total).toBe(1);
    expect(response.body.data[0]).not.toHaveProperty('passwordHash');
  });
});
