import { queryOptions, useQuery } from '@tanstack/react-query';

import { api } from '@/lib/api-client';
import type { QueryConfig } from '@/lib/react-query';
import type { Note, Paginated } from '@/types/api';

export const NOTES_PAGE_SIZE = 10;

export const getNotes = ({ page = 1 }: { page?: number } = {}) =>
  api.get<Paginated<Note>>('/notes', { params: { page, limit: NOTES_PAGE_SIZE } });

export const getNotesQueryOptions = ({ page = 1 }: { page?: number } = {}) =>
  queryOptions({
    queryKey: ['notes', { page }],
    queryFn: () => getNotes({ page }),
  });

type UseNotesOptions = {
  page?: number;
  queryConfig?: QueryConfig<typeof getNotesQueryOptions>;
};

export const useNotes = ({ page, queryConfig }: UseNotesOptions = {}) =>
  useQuery({ ...getNotesQueryOptions({ page }), ...queryConfig });
