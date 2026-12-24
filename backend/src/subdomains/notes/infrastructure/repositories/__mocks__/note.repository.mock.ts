import type { Mocked } from 'vitest';

import type { NoteRepository } from '../note.repository.js';

export function createNoteRepositoryMock(): Mocked<NoteRepository> {
  return {
    findPageForOwner: vi.fn().mockResolvedValue([[], 0]),
    findOneForOwner: vi.fn().mockResolvedValue(null),
    save: vi.fn().mockImplementation(async (note) => ({
      id: 'note-1',
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
      ...note,
    })),
    softDeleteForOwner: vi.fn().mockResolvedValue(true),
  } as unknown as Mocked<NoteRepository>;
}
