import { Module } from '@nestjs/common';

import { AuthenticationModule } from '../../../aop/authentication/authentication.module.js';
import { UsersInfrastructureModule } from '../infrastructure/infrastructure.module.js';
import { PasswordHasher } from './ports/password-hasher.js';
import { AuthService } from './services/auth.service.js';
import { UsersAdminService } from './services/users.admin.service.js';

@Module({
  imports: [UsersInfrastructureModule, AuthenticationModule],
  providers: [AuthService, UsersAdminService, PasswordHasher],
  exports: [AuthService, UsersAdminService],
})
export class UsersApplicationModule {}
