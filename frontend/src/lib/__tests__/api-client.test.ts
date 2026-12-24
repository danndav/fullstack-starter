import { http, HttpResponse } from 'msw/http';

import { useNotifications } from '@/components/ui/notifications';
import { server } from '@/testing/mocks/server';

import { api, ApiError, setUnauthorizedHandler } from '../api-client';

describe('api client', () => {
  it('sends JSON to /api and drops empty query params', async () => {
    let seenUrl = '';
    server.use(
      http.get('http://localhost:3000/api/things', ({ request }) => {
        seenUrl = request.url;
        return HttpResponse.json({ ok: true });
      }),
    );

    await expect(api.get('/things', { params: { page: 2, q: undefined } })).resolves.toEqual({
      ok: true,
    });
    expect(seenUrl).toBe('http://localhost:3000/api/things?page=2');
  });

  it('turns error bodies into an ApiError and a toast', async () => {
    server.use(
      http.post('http://localhost:3000/api/things', () =>
        HttpResponse.json(
          { statusCode: 409, code: 'CONFLICT', message: 'Already exists' },
          { status: 409 },
        ),
      ),
    );

    const error = await api.post('/things', {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: 'CONFLICT', message: 'Already exists' });
    expect(useNotifications.getState().notifications).toEqual([
      expect.objectContaining({ type: 'error', message: 'Already exists' }),
    ]);
  });

  it('stays quiet when asked to', async () => {
    server.use(
      http.get('http://localhost:3000/api/quiet', () => new HttpResponse(null, { status: 500 })),
    );

    await expect(api.get('/quiet', { silent: true })).rejects.toBeInstanceOf(ApiError);
    expect(useNotifications.getState().notifications).toHaveLength(0);
  });

  it('handles 204 No Content', async () => {
    server.use(
      http.delete(
        'http://localhost:3000/api/things/1',
        () => new HttpResponse(null, { status: 204 }),
      ),
    );

    await expect(api.delete('/things/1')).resolves.toBeUndefined();
  });

  it('treats a 401 outside /auth as a lost session: no toast, handler called', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    server.use(
      http.get('http://localhost:3000/api/notes', () =>
        HttpResponse.json(
          { statusCode: 401, code: 'UNAUTHORIZED', message: 'Unauthorized' },
          { status: 401 },
        ),
      ),
    );

    await expect(api.get('/notes')).rejects.toMatchObject({ status: 401 });
    expect(handler).toHaveBeenCalledTimes(1);
    expect(useNotifications.getState().notifications).toHaveLength(0);
    setUnauthorizedHandler(undefined);
  });
});
