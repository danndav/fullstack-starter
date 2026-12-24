import type { CreateNoteDto } from '../../api/rest/dto/input/create-note.dto.js';
import type { NoteResponseDto } from '../../api/rest/dto/output/note-response.dto.js';
import { Note } from '../../domain/entities/note.entity.js';

export class NoteFactory {
  static create(ownerId: string, input: CreateNoteDto): Note {
    const note = new Note();
    note.ownerId = ownerId;
    note.title = input.title;
    note.body = input.body ?? '';
    return note;
  }

  static toResponse(note: Note): NoteResponseDto {
    return { id: note.id, title: note.title, body: note.body, createdAt: note.createdAt, updatedAt: note.updatedAt };
  }
}
