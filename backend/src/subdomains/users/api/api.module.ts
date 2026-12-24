import { Module } from '@nestjs/common';

import { UsersApplicationModule } from '../application/application.module.js';
import { AuthController } from './rest/controllers/auth.controller.js';
import { UsersAdminController } from './rest/controllers/users.admin.controller.js';

@Module({
  imports: [UsersApplicationModule],
  controllers: [AuthController, UsersAdminController],
})
export class UsersApiModule {}
