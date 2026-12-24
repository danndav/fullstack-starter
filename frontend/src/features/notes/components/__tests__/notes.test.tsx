import { createNote } from '@/testing/mocks/db';
import {
  loginAsUser,
  renderApp,
  screen,
  waitFor,
  waitForLoadingToFinish,
  within,
} from '@/testing/test-utils';

import { CreateNote } from '../create-note';
import { NotesList } from '../notes-list';

const NotesScreen = () => (
  <>
    <CreateNote />
    <NotesList />
  </>
);

describe('Notes', () => {
  it('shows an empty state, then the note you add', async () => {
    loginAsUser();
    const { user } = renderApp(<NotesScreen />);
    await waitForLoadingToFinish();

    expect(screen.getByText('No notes yet')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Title'), 'Groceries');
    await user.type(screen.getByLabelText('Note'), 'Eggs, milk');
    await user.click(screen.getByRole('button', { name: /add note/i }));

    const list = await screen.findByRole('list', { name: 'Notes' });
    expect(within(list).getByText('Groceries')).toBeInTheDocument();
    expect(within(list).getByText('Eggs, milk')).toBeInTheDocument();
    // The form clears for the next note.
    await waitFor(() => expect(screen.getByLabelText('Title')).toHaveValue(''));
  });

  it('does not send a note without a title', async () => {
    loginAsUser();
    const { user } = renderApp(<NotesScreen />);
    await waitForLoadingToFinish();

    await user.click(screen.getByRole('button', { name: /add note/i }));

    expect(await screen.findByText('Give the note a title')).toBeInTheDocument();
  });

  it('deletes a note after you confirm', async () => {
    const owner = loginAsUser();
    createNote(owner.id, { title: 'Old idea' });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { user } = renderApp(<NotesScreen />);
    await waitForLoadingToFinish();

    await user.click(screen.getByRole('button', { name: /delete “old idea”/i }));

    expect(await screen.findByText('No notes yet')).toBeInTheDocument();
  });

  it('pages through notes', async () => {
    const owner = loginAsUser();
    for (let i = 1; i <= 12; i += 1) createNote(owner.id, { title: `Note ${i}` });
    const { user } = renderApp(<NotesScreen />);
    await waitForLoadingToFinish();

    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Notes' })).getAllByRole('listitem'),
    ).toHaveLength(2);
  });
});
