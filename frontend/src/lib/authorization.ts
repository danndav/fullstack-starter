import type { Role, User } from '@/types/api';

// UI-only checks: they decide what to show. The backend enforces the real rules on every request.

export const hasRole = (user: User | null | undefined, ...roles: Role[]) =>
  !!user && roles.includes(user.role);

export const canViewAdminTools = (user: User | null | undefined) => hasRole(user, 'ADMIN');
