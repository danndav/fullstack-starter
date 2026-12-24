import { Module } from '@nestjs/common';

import { UsersApiModule } from './api/api.module.js';

/** Accounts and sign-in. */
@Module({ imports: [UsersApiModule] })
export class UsersModule {}
