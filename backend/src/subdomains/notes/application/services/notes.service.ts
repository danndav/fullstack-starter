import { Injectable, NotFoundException } from '@nestjs/common';

import type { AuthenticatedContext } from '../../../../aop/context/context.interface.js';
import { type Paginated, toPaginated } from '../../../generic/pagination/paginated.js';
import type { PaginationQueryDto } from '../../../generic/pagination/pagination-query.dto.js';
import type { CreateNoteDto } from '../../api/rest/dto/input/create-note.dto.js';
import type { UpdateNoteDto } from '../../api/rest/dto/input/update-note.dto.js';
import type { NoteResponseDto } from '../../api/rest/dto/output/note-response.dto.js';
import type { Note } from '../../domain/entities/note.entity.js';
import { NoteRepository } from '../../infrastructure/repositories/note.repository.js';
import { NoteFactory } from '../factories/note.factory.js';

@Injectable()
export class NotesService {
  constructor(private readonly notes: NoteRepository) {}

  async list(ctx: AuthenticatedContext, query: PaginationQueryDto): Promise<Paginated<NoteResponseDto>> {
    const [notes, total] = await this.notes.findPageForOwner(ctx.currentUser.id, query.page, query.limit);
    return toPaginated(
      notes.map((note) => NoteFactory.toResponse(note)),
      total,
      query.page,
      query.limit,
    );
  }

  async get(ctx: AuthenticatedContext, id: string): Promise<NoteResponseDto> {
    return NoteFactory.toResponse(await this.findOwned(ctx, id));
  }

  async create(ctx: AuthenticatedContext, input: CreateNoteDto): Promise<NoteResponseDto> {
    const saved = await this.notes.save(NoteFactory.create(ctx.currentUser.id, input));
    ctx.logger.info('Note created', { noteId: saved.id });
    return NoteFactory.toResponse(saved);
  }

  async update(ctx: AuthenticatedContext, id: string, input: UpdateNoteDto): Promise<NoteResponseDto> {
    const note = await this.findOwned(ctx, id);
    if (input.title !== undefined) note.title = input.title;
    if (input.body !== undefined) note.body = input.body;
    return NoteFactory.toResponse(await this.notes.save(note));
  }

  async remove(ctx: AuthenticatedContext, id: string): Promise<void> {
    const deleted = await this.notes.softDeleteForOwner(id, ctx.currentUser.id);
    if (!deleted) throw new NotFoundException('Note not found');
    ctx.logger.info('Note deleted', { noteId: id });
  }

  /** Someone else's note answers "not found", so ids can't be probed. */
  private async findOwned(ctx: AuthenticatedContext, id: string): Promise<Note> {
    const note = await this.notes.findOneForOwner(id, ctx.currentUser.id);
    if (!note) throw new NotFoundException('Note not found');
    return note;
  }
}
