import { Module } from '@nestjs/common';

import { AopModule } from './aop/aop.module.js';
import { NotesModule } from './subdomains/notes/notes.module.js';
import { UsersModule } from './subdomains/users/users.module.js';

@Module({
  imports: [
    AopModule,
    // Subdomains — add new ones here.
    UsersModule,
    NotesModule,
  ],
})
export class RootModule {}
