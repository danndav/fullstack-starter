import { ConflictException, UnauthorizedException } from '@nestjs/common';

import type { TokenService } from '../../../../../aop/authentication/token.service.js';
import type { AuthenticatedContext, RequestContext } from '../../../../../aop/context/context.interface.js';
import { AppLogger } from '../../../../../aop/observability/logger.js';
import { User } from '../../../domain/entities/user.entity.js';
import { createUserRepositoryMock } from '../../../infrastructure/repositories/__mocks__/user.repository.mock.js';
import type { PasswordHasher } from '../../ports/password-hasher.js';
import { AuthService } from '../auth.service.js';

function makeUser(overrides: Partial<User> = {}): User {
  return Object.assign(new User(), {
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada',
    passwordHash: 'hashed',
    role: 'USER',
    createdAt: new Date('2026-01-01'),
    ...overrides,
  });
}

describe('AuthService', () => {
  const ctx: RequestContext = { traceId: 't', logger: new AppLogger('t'), currentUser: null };
  let users: ReturnType<typeof createUserRepositoryMock>;
  let passwords: { hash: ReturnType<typeof vi.fn>; verify: ReturnType<typeof vi.fn> };
  let tokens: { sign: ReturnType<typeof vi.fn> };
  let service: AuthService;

  beforeEach(() => {
    users = createUserRepositoryMock();
    passwords = { hash: vi.fn().mockResolvedValue('hashed'), verify: vi.fn().mockResolvedValue(true) };
    tokens = { sign: vi.fn().mockResolvedValue('signed-token') };
    service = new AuthService(users, passwords as unknown as PasswordHasher, tokens as unknown as TokenService);
  });

  describe('register', () => {
    it('hashes the password, saves the user and returns a token', async () => {
      const result = await service.register({ email: 'ada@example.com', name: 'Ada', password: 'long-password' }, ctx);

      expect(passwords.hash).toHaveBeenCalledWith('long-password');
      expect(users.save).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'ada@example.com', passwordHash: 'hashed', role: 'USER' }),
      );
      expect(result.accessToken).toBe('signed-token');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('refuses an email that already has an account', async () => {
      users.findByEmail.mockResolvedValue(makeUser());

      await expect(
        service.register({ email: 'ada@example.com', name: 'Ada', password: 'long-password' }, ctx),
      ).rejects.toThrow(ConflictException);
      expect(users.save).not.toHaveBeenCalled();
    });

    it('turns a unique-index race into a conflict', async () => {
      users.save.mockRejectedValue(Object.assign(new Error('duplicate'), { code: '23505' }));

      await expect(
        service.register({ email: 'ada@example.com', name: 'Ada', password: 'long-password' }, ctx),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('returns the user and a token for the right password', async () => {
      users.findByEmail.mockResolvedValue(makeUser());

      const result = await service.login({ email: 'ada@example.com', password: 'long-password' }, ctx);

      expect(passwords.verify).toHaveBeenCalledWith('long-password', 'hashed');
      expect(result.user.email).toBe('ada@example.com');
      expect(tokens.sign).toHaveBeenCalledWith({ id: 'user-1', email: 'ada@example.com', role: 'USER' });
    });

    it('gives the same error for a wrong password and an unknown email', async () => {
      users.findByEmail.mockResolvedValue(makeUser());
      passwords.verify.mockResolvedValue(false);
      const wrongPassword = service.login({ email: 'ada@example.com', password: 'nope' }, ctx);

      await expect(wrongPassword).rejects.toThrow(new UnauthorizedException('Invalid email or password'));

      users.findByEmail.mockResolvedValue(null);
      const unknownEmail = service.login({ email: 'who@example.com', password: 'nope' }, ctx);

      await expect(unknownEmail).rejects.toThrow(new UnauthorizedException('Invalid email or password'));
      // Still checked a password, so the timing matches a real account.
      expect(passwords.verify).toHaveBeenLastCalledWith('nope', undefined);
    });
  });

  describe('me', () => {
    it('loads the signed-in user fresh from the database', async () => {
      users.findById.mockResolvedValue(makeUser({ name: 'Ada L.' }));
      const authed: AuthenticatedContext = { ...ctx, currentUser: { id: 'user-1', email: 'a', role: 'USER' } };

      await expect(service.me(authed)).resolves.toMatchObject({ id: 'user-1', name: 'Ada L.' });
    });
  });
});
