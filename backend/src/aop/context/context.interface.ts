import type { AppLogger } from '../observability/logger.js';

export const ROLES = ['USER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

/** The signed-in user, as the auth guard puts it on the request. */
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}

/** Passed from controllers into services: who is asking, and a logger tied to this request. */
export interface RequestContext {
  traceId: string;
  logger: AppLogger;
  currentUser: AuthUser | null;
}

export interface AuthenticatedContext extends RequestContext {
  currentUser: AuthUser;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      traceId?: string;
      user?: AuthUser;
    }
  }
}
