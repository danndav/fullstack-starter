import type { AuthUser } from '../context/context.interface.js';

/**
 * The auth guard asks this on every request whether the token's user still exists and what role it has now,
 * so a deleted user or a changed role takes effect at once. The users subdomain provides it.
 */
export const AUTH_USER_LOOKUP = Symbol('AUTH_USER_LOOKUP');

export interface AuthUserLookup {
  findAuthUser(id: string): Promise<AuthUser | null>;
}
