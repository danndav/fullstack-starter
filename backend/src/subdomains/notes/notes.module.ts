import { Module } from '@nestjs/common';

import { NotesApiModule } from './api/api.module.js';

/** Example subdomain to copy when you add your own: user-owned records with full CRUD. */
@Module({ imports: [NotesApiModule] })
export class NotesModule {}
