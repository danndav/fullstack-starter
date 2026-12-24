import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';

import { resetDatabase, signUp, startTestApp } from './helpers.js';

describe('Notes (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await startTestApp();
  });
  beforeEach(() => resetDatabase(app));
  afterAll(() => app.close());

  it('needs a signed-in user', async () => {
    await request(app.getHttpServer()).get('/api/v1/notes').expect(401);
  });

  it('creates, lists, reads, updates and deletes a note', async () => {
    const { agent } = await signUp(app);

    const created = await agent.post('/api/v1/notes').send({ title: '  First  ', body: 'Hello' }).expect(201);
    expect(created.body).toMatchObject({ title: 'First', body: 'Hello' });
    expect(created.body).not.toHaveProperty('ownerId');
    const id = created.body.id as string;

    const list = await agent.get('/api/v1/notes').expect(200);
    expect(list.body.meta).toEqual({ page: 1, limit: 20, total: 1, totalPages: 1 });

    await agent.get(`/api/v1/notes/${id}`).expect(200);
    const updated = await agent.patch(`/api/v1/notes/${id}`).send({ title: 'Renamed' }).expect(200);
    expect(updated.body).toMatchObject({ title: 'Renamed', body: 'Hello' });

    await agent.delete(`/api/v1/notes/${id}`).expect(204);
    await agent.get(`/api/v1/notes/${id}`).expect(404);
    expect((await agent.get('/api/v1/notes').expect(200)).body.meta.total).toBe(0);
  });

  it('paginates newest first', async () => {
    const { agent } = await signUp(app);
    for (const title of ['one', 'two', 'three']) {
      await agent.post('/api/v1/notes').send({ title }).expect(201);
    }

    const page = await agent.get('/api/v1/notes?page=2&limit=2').expect(200);

    expect(page.body.meta).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
    expect(page.body.data.map((note: { title: string }) => note.title)).toEqual(['one']);
  });

  it('never shows or changes another user’s notes', async () => {
    const owner = await signUp(app);
    const stranger = await signUp(app);
    const { body: note } = await owner.agent.post('/api/v1/notes').send({ title: 'Private' }).expect(201);

    await stranger.agent.get(`/api/v1/notes/${note.id}`).expect(404);
    await stranger.agent.patch(`/api/v1/notes/${note.id}`).send({ title: 'Hacked' }).expect(404);
    await stranger.agent.delete(`/api/v1/notes/${note.id}`).expect(404);
    expect((await stranger.agent.get('/api/v1/notes')).body.meta.total).toBe(0);

    const stillThere = await owner.agent.get(`/api/v1/notes/${note.id}`).expect(200);
    expect(stillThere.body.title).toBe('Private');
  });

  it('validates ids, input and page size', async () => {
    const { agent } = await signUp(app);

    await agent.get('/api/v1/notes/not-a-uuid').expect(400);
    await agent.post('/api/v1/notes').send({ title: '' }).expect(400);
    await agent
      .post('/api/v1/notes')
      .send({ title: 'x'.repeat(201) })
      .expect(400);
    await agent.get('/api/v1/notes?limit=1000').expect(400);
  });
});
