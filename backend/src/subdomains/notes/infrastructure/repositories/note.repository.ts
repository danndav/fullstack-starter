import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';

import { pageToSkipTake } from '../../../generic/pagination/paginated.js';
import { Note } from '../../domain/entities/note.entity.js';

/** Every read and write is scoped to an owner, so one user can never reach another user's notes. */
@Injectable()
export class NoteRepository {
  constructor(@InjectRepository(Note) private readonly repository: Repository<Note>) {}

  findPageForOwner(ownerId: string, page: number, limit: number): Promise<[Note[], number]> {
    return this.repository.findAndCount({
      where: { ownerId },
      order: { createdAt: 'DESC' },
      ...pageToSkipTake(page, limit),
    });
  }

  findOneForOwner(id: string, ownerId: string): Promise<Note | null> {
    return this.repository.findOne({ where: { id, ownerId } });
  }

  save(note: Note): Promise<Note> {
    return this.repository.save(note);
  }

  /** Soft delete. Returns false when there was nothing of this owner's to delete. */
  async softDeleteForOwner(id: string, ownerId: string): Promise<boolean> {
    const result = await this.repository.softDelete({ id, ownerId });
    return (result.affected ?? 0) > 0;
  }
}
