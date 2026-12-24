import { User } from '../../../domain/entities/user.entity.js';
import { UserFactory } from '../user.factory.js';

describe('UserFactory', () => {
  it('creates new users with the USER role', () => {
    const user = UserFactory.create({ email: 'ada@example.com', name: 'Ada', passwordHash: 'h' });

    expect(user).toBeInstanceOf(User);
    expect(user.role).toBe('USER');
  });

  it('never puts the password hash in a response', () => {
    const user = Object.assign(new User(), {
      id: '1',
      email: 'ada@example.com',
      name: 'Ada',
      passwordHash: 'secret-hash',
      role: 'ADMIN',
      createdAt: new Date(),
      deletedAt: null,
    });

    const response = UserFactory.toResponse(user);

    expect(Object.keys(response).sort()).toEqual(['createdAt', 'email', 'id', 'name', 'role']);
  });
});
