import { NoteFactory } from '../note.factory.js';

describe('NoteFactory', () => {
  it('defaults the body to an empty string', () => {
    expect(NoteFactory.create('owner-1', { title: 'Hi' }).body).toBe('');
  });

  it('keeps the owner out of responses', () => {
    const note = NoteFactory.create('owner-1', { title: 'Hi', body: 'There' });
    Object.assign(note, { id: 'n1', createdAt: new Date(), updatedAt: new Date() });

    expect(NoteFactory.toResponse(note)).not.toHaveProperty('ownerId');
  });
});
