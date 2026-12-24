import type { Mocked } from 'vitest';

import type { UserRepository } from '../user.repository.js';

export function createUserRepositoryMock(): Mocked<UserRepository> {
  return {
    findByEmail: vi.fn().mockResolvedValue(null),
    findById: vi.fn().mockResolvedValue(null),
    findAuthUser: vi.fn().mockResolvedValue(null),
    save: vi.fn().mockImplementation(async (user) => ({ ...user, id: 'user-1', createdAt: new Date() })),
    findPage: vi.fn().mockResolvedValue([[], 0]),
  } as unknown as Mocked<UserRepository>;
}
