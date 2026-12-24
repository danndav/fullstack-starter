import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AUTH_USER_LOOKUP } from '../../../aop/authentication/auth-user-lookup.js';
import { User } from '../domain/entities/user.entity.js';
import { UserRepository } from './repositories/user.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserRepository, { provide: AUTH_USER_LOOKUP, useExisting: UserRepository }],
  exports: [UserRepository, AUTH_USER_LOOKUP],
})
export class UsersInfrastructureModule {}
