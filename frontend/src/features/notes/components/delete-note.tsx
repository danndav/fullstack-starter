'use client';

import { Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { useDeleteNote } from '../api/delete-note';

export const DeleteNote = ({ noteId, title }: { noteId: string; title: string }) => {
  const deleteNote = useDeleteNote();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Delete “${title}”`}
      isLoading={deleteNote.isPending}
      icon={deleteNote.isPending ? undefined : <Trash2 className="size-4" aria-hidden="true" />}
      onClick={() => {
        if (window.confirm(`Delete “${title}”? This can’t be undone.`)) {
          deleteNote.mutate({ noteId });
        }
      }}
    />
  );
};
