import { useMutation, useQueryClient } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import type { MutationConfig } from '@/lib/react-query';

export const deleteNote = ({ noteId }: { noteId: string }) => api.delete<void>(`/notes/${noteId}`);

type UseDeleteNoteOptions = {
  mutationConfig?: MutationConfig<typeof deleteNote>;
};

export const useDeleteNote = ({ mutationConfig }: UseDeleteNoteOptions = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig ?? {};

  return useMutation({
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: deleteNote,
  });
};
