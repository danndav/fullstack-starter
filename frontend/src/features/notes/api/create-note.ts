import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { api } from '@/lib/api-client';
import type { MutationConfig } from '@/lib/react-query';
import type { Note } from '@/types/api';

export const createNoteInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give the note a title')
    .max(200, 'Keep the title under 200 characters'),
  body: z.string().max(10_000, 'Keep the note under 10,000 characters'),
});

export type CreateNoteInput = z.infer<typeof createNoteInputSchema>;

export const createNote = ({ data }: { data: CreateNoteInput }) => api.post<Note>('/notes', data);

type UseCreateNoteOptions = {
  mutationConfig?: MutationConfig<typeof createNote>;
};

export const useCreateNote = ({ mutationConfig }: UseCreateNoteOptions = {}) => {
  const queryClient = useQueryClient();
  const { onSuccess, ...restConfig } = mutationConfig ?? {};

  return useMutation({
    onSuccess: (...args) => {
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
      onSuccess?.(...args);
    },
    ...restConfig,
    mutationFn: createNote,
  });
};
