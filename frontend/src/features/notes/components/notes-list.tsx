'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { formatDate } from '@/utils/format';

import { useNotes } from '../api/get-notes';

import { DeleteNote } from './delete-note';

export const NotesList = () => {
  const [page, setPage] = useState(1);
  const notesQuery = useNotes({ page, queryConfig: { placeholderData: (previous) => previous } });

  if (notesQuery.isPending) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (notesQuery.isError) {
    return (
      <p role="alert" className="py-12 text-center text-sm text-destructive">
        Couldn’t load your notes. Try again in a moment.
      </p>
    );
  }

  const { data: notes, meta } = notesQuery.data;

  if (notes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border py-12 text-center">
        <p className="font-medium">No notes yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Your first note will show up here.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <ul aria-label="Notes" className="divide-y divide-border rounded-lg border border-border">
        {notes.map((note) => (
          <li key={note.id} className="flex items-start gap-4 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-medium break-words">{note.title}</p>
              {note.body ? (
                <p className="mt-1 text-sm break-words whitespace-pre-line text-muted-foreground">
                  {note.body}
                </p>
              ) : null}
              <p className="mt-2 text-xs text-muted-foreground">{formatDate(note.createdAt)}</p>
            </div>
            <DeleteNote noteId={note.id} title={note.title} />
          </li>
        ))}
      </ul>

      {meta.totalPages > 1 ? (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-muted-foreground">
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </nav>
      ) : null}
    </div>
  );
};
