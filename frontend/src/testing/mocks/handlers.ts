import { http, HttpResponse } from 'msw/http';

import { AUTH_COOKIE_NAME } from '@/config/auth';

import { db } from './db';

const API = 'http://localhost:3000/api';

const publicUser = ({ password: _password, ...user }: (typeof db.users)[number]) => user;

// In Node, msw doesn't attach document.cookie to requests the way a browser does, so read it here.
function sessionToken(cookies: Record<string, string>) {
  const fromDocument = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(`${AUTH_COOKIE_NAME}=`))
    ?.slice(AUTH_COOKIE_NAME.length + 1);
  return cookies[AUTH_COOKIE_NAME] ?? fromDocument ?? '';
}

function currentUser(cookies: Record<string, string>) {
  const userId = db.sessions.get(sessionToken(cookies));
  return db.users.find((user) => user.id === userId);
}

const unauthorized = () =>
  HttpResponse.json(
    { statusCode: 401, code: 'UNAUTHORIZED', message: 'Unauthorized' },
    { status: 401 },
  );

function signIn(user: (typeof db.users)[number]) {
  const token = crypto.randomUUID();
  db.sessions.set(token, user.id);
  // jsdom keeps this cookie, so later requests are signed in, like a real browser.
  document.cookie = `${AUTH_COOKIE_NAME}=${token}; path=/`;
  return HttpResponse.json({ user: publicUser(user), accessToken: token });
}

/** Mirrors the backend routes the frontend uses. */
export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { email, password } = (await request.json()) as { email: string; password: string };
    const user = db.users.find((u) => u.email === email && u.password === password);
    if (!user) {
      return HttpResponse.json(
        { statusCode: 401, code: 'UNAUTHORIZED', message: 'Invalid email or password' },
        { status: 401 },
      );
    }
    return signIn(user);
  }),

  http.post(`${API}/auth/register`, async ({ request }) => {
    const input = (await request.json()) as { email: string; name: string; password: string };
    if (db.users.some((u) => u.email === input.email)) {
      return HttpResponse.json(
        { statusCode: 409, code: 'CONFLICT', message: 'An account with this email already exists' },
        { status: 409 },
      );
    }
    const user = {
      id: crypto.randomUUID(),
      role: 'USER' as const,
      createdAt: new Date().toISOString(),
      ...input,
    };
    db.users.push(user);
    return signIn(user);
  }),

  http.post(`${API}/auth/logout`, ({ cookies }) => {
    db.sessions.delete(sessionToken(cookies));
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0`;
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API}/auth/me`, ({ cookies }) => {
    const user = currentUser(cookies);
    return user ? HttpResponse.json(publicUser(user)) : unauthorized();
  }),

  http.get(`${API}/notes`, ({ cookies, request }) => {
    const user = currentUser(cookies);
    if (!user) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 20);
    const mine = db.notes.filter((note) => note.ownerId === user.id);
    const data = mine
      .slice((page - 1) * limit, page * limit)
      .map(({ ownerId: _o, ...note }) => note);
    return HttpResponse.json({
      data,
      meta: {
        page,
        limit,
        total: mine.length,
        totalPages: Math.max(1, Math.ceil(mine.length / limit)),
      },
    });
  }),

  http.post(`${API}/notes`, async ({ cookies, request }) => {
    const user = currentUser(cookies);
    if (!user) return unauthorized();
    const input = (await request.json()) as { title: string; body: string };
    const now = new Date().toISOString();
    const note = {
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ownerId: user.id,
      ...input,
    };
    db.notes.unshift(note);
    const { ownerId: _o, ...response } = note;
    return HttpResponse.json(response, { status: 201 });
  }),

  http.delete(`${API}/notes/:id`, ({ cookies, params }) => {
    const user = currentUser(cookies);
    if (!user) return unauthorized();
    const before = db.notes.length;
    db.notes = db.notes.filter((note) => !(note.id === params.id && note.ownerId === user.id));
    if (db.notes.length === before) {
      return HttpResponse.json(
        { statusCode: 404, code: 'NOT_FOUND', message: 'Note not found' },
        { status: 404 },
      );
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
