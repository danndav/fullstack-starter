// Shapes the backend returns. Keep in step with the backend DTOs (or generate them from /docs/json).

export type Role = 'USER' | 'ADMIN';

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
};

export type AuthResponse = {
  user: User;
  accessToken: string;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paginated<T> = {
  data: T[];
  meta: PageMeta;
};

/** The error body every backend error uses. */
export type ApiErrorBody = {
  statusCode: number;
  code: string;
  message: string;
  details?: string[];
  traceId?: string;
};
