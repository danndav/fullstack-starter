import { useNotifications } from '@/components/ui/notifications';
import type { ApiErrorBody } from '@/types/api';

type Params = Record<string, string | number | boolean | undefined | null>;

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  params?: Params;
  headers?: Record<string, string>;
  /** Don't show an error toast (for calls whose failure is expected, like "am I signed in?"). */
  silent?: boolean;
  signal?: AbortSignal;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string,
    readonly details?: string[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let onUnauthorized: (() => void) | undefined;

/**
 * Called when the backend answers 401 outside /auth/* (session expired or revoked).
 * AppProvider uses it to mark the user signed out, which sends them to sign in.
 */
export function setUnauthorizedHandler(handler: (() => void) | undefined) {
  onUnauthorized = handler;
}

/**
 * Browser-side calls to the backend. They go to /api/* on this site, which next.config.ts forwards
 * to the backend, so the httpOnly auth cookie is sent automatically.
 */
function buildUrl(path: string, params?: Params): string {
  const url = new URL(`/api${path}`, window.location.origin);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, params, headers, silent, signal } = options;

  const response = await fetch(buildUrl(path, params), {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
    signal,
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as Partial<ApiErrorBody> | null;
    const error = new ApiError(
      response.status,
      errorBody?.message ?? response.statusText ?? 'Request failed',
      errorBody?.code,
      errorBody?.details,
    );

    const sessionLost = response.status === 401 && !path.startsWith('/auth/');
    if (sessionLost) {
      onUnauthorized?.();
    } else if (!silent) {
      useNotifications.getState().addNotification({
        type: 'error',
        title: 'Something went wrong',
        message: error.message,
      });
    }
    throw error;
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};
