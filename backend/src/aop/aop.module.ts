import { Module } from '@nestjs/common';

import { AuthenticationModule } from './authentication/authentication.module.js';
import { DbModule } from './db/db.module.js';
import { HealthModule } from './health/health.module.js';

/** Cross-cutting concerns every subdomain relies on: database, auth, rate limiting, health. */
@Module({
  imports: [DbModule, AuthenticationModule, HealthModule],
  exports: [AuthenticationModule],
})
export class AopModule {}
