import { Module } from '@nestjs/common';

import { NotesInfrastructureModule } from '../infrastructure/infrastructure.module.js';
import { NotesService } from './services/notes.service.js';

@Module({
  imports: [NotesInfrastructureModule],
  providers: [NotesService],
  exports: [NotesService],
})
export class NotesApplicationModule {}
