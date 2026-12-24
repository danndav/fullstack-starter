import { PasswordHasher } from '../password-hasher.js';

describe('PasswordHasher', () => {
  const hasher = new PasswordHasher();

  it('verifies the right password and rejects others', async () => {
    const hash = await hasher.hash('correct-horse');

    expect(hash).not.toContain('correct-horse');
    await expect(hasher.verify('correct-horse', hash)).resolves.toBe(true);
    await expect(hasher.verify('wrong-horse', hash)).resolves.toBe(false);
  });

  it('says no, without throwing, when there is no hash', async () => {
    await expect(hasher.verify('anything', undefined)).resolves.toBe(false);
    await expect(hasher.verify('anything', null)).resolves.toBe(false);
  });
});
