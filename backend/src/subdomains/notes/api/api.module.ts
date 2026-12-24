import { Module } from '@nestjs/common';

import { NotesApplicationModule } from '../application/application.module.js';
import { NotesController } from './rest/controllers/notes.controller.js';

@Module({
  imports: [NotesApplicationModule],
  controllers: [NotesController],
})
export class NotesApiModule {}
