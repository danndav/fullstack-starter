import { NotFoundException } from '@nestjs/common';

import type { AuthenticatedContext } from '../../../../../aop/context/context.interface.js';
import { AppLogger } from '../../../../../aop/observability/logger.js';
import { Note } from '../../../domain/entities/note.entity.js';
import { createNoteRepositoryMock } from '../../../infrastructure/repositories/__mocks__/note.repository.mock.js';
import { NotesService } from '../notes.service.js';

const ctx: AuthenticatedContext = {
  traceId: 't',
  logger: new AppLogger('t'),
  currentUser: { id: 'owner-1', email: 'ada@example.com', role: 'USER' },
};

function makeNote(overrides: Partial<Note> = {}): Note {
  return Object.assign(new Note(), {
    id: 'note-1',
    ownerId: 'owner-1',
    title: 'Title',
    body: 'Body',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-01'),
    ...overrides,
  });
}

describe('NotesService', () => {
  let notes: ReturnType<typeof createNoteRepositoryMock>;
  let service: NotesService;

  beforeEach(() => {
    notes = createNoteRepositoryMock();
    service = new NotesService(notes);
  });

  it('lists only the signed-in user’s notes, paginated', async () => {
    notes.findPageForOwner.mockResolvedValue([[makeNote()], 21]);

    const result = await service.list(ctx, { page: 2, limit: 20 });

    expect(notes.findPageForOwner).toHaveBeenCalledWith('owner-1', 2, 20);
    expect(result.meta).toEqual({ page: 2, limit: 20, total: 21, totalPages: 2 });
    expect(result.data[0]).not.toHaveProperty('ownerId');
  });

  it('creates notes owned by the signed-in user', async () => {
    await service.create(ctx, { title: 'Hello' });

    expect(notes.save).toHaveBeenCalledWith(expect.objectContaining({ ownerId: 'owner-1', title: 'Hello', body: '' }));
  });

  it('only changes the fields that were sent', async () => {
    notes.findOneForOwner.mockResolvedValue(makeNote());

    const result = await service.update(ctx, 'note-1', { body: 'New body' });

    expect(result).toMatchObject({ title: 'Title', body: 'New body' });
  });

  it('answers not found for a note that is missing or someone else’s', async () => {
    notes.findOneForOwner.mockResolvedValue(null);
    notes.softDeleteForOwner.mockResolvedValue(false);

    await expect(service.get(ctx, 'note-x')).rejects.toThrow(NotFoundException);
    await expect(service.update(ctx, 'note-x', { title: 'x' })).rejects.toThrow(NotFoundException);
    await expect(service.remove(ctx, 'note-x')).rejects.toThrow(NotFoundException);
    expect(notes.findOneForOwner).toHaveBeenCalledWith('note-x', 'owner-1');
  });
});
