import type { Note, User } from '@/types/api';

// A tiny in-memory backend for tests. Reset before every test.

type StoredUser = User & { password: string };

export const db = {
  users: [] as StoredUser[],
  notes: [] as (Note & { ownerId: string })[],
  sessions: new Map<string, string>(), // token -> userId
};

export function resetDb() {
  db.users = [];
  db.notes = [];
  db.sessions.clear();
}

export function createUser(overrides: Partial<StoredUser> = {}): StoredUser {
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    role: 'USER',
    createdAt: new Date('2026-01-01').toISOString(),
    password: 'correct-horse-battery',
    ...overrides,
  };
  db.users.push(user);
  return user;
}

export function createNote(ownerId: string, overrides: Partial<Note> = {}) {
  const now = new Date().toISOString();
  const note = {
    id: crypto.randomUUID(),
    title: 'A note',
    body: '',
    createdAt: now,
    updatedAt: now,
    ownerId,
    ...overrides,
  };
  db.notes.unshift(note);
  return note;
}
