import type { Metadata } from 'next';

import { ContentLayout } from '@/components/layouts/content-layout';
import { CreateNote } from '@/features/notes/components/create-note';
import { NotesList } from '@/features/notes/components/notes-list';

export const metadata: Metadata = { title: 'Notes' };

export default function NotesPage() {
  return (
    <ContentLayout title="Notes" description="Only you can see your notes.">
      <div className="grid gap-6">
        <CreateNote />
        <NotesList />
      </div>
    </ContentLayout>
  );
}
