import { SetMetadata } from '@nestjs/common';

import type { Role } from '../../context/context.interface.js';

export const ROLES_KEY = 'roles';

/** Limit a controller or route to some roles: `@Roles('ADMIN')`. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
