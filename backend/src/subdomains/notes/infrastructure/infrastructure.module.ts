import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Note } from '../domain/entities/note.entity.js';
import { NoteRepository } from './repositories/note.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([Note])],
  providers: [NoteRepository],
  exports: [NoteRepository],
})
export class NotesInfrastructureModule {}
