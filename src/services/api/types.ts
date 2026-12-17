export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined | null>;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
  skipAuth?: boolean;
  signal?: AbortSignal;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Headers;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface ApiErrorOptions {
  status?: number;
  code?: string;
  isNetworkError?: boolean;
  isTimeout?: boolean;
  isCancelled?: boolean;
  details?: unknown;
}

export class ApiError extends Error {
  readonly status?: number;
  readonly code: string;
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;
  readonly isCancelled: boolean;
  readonly details?: unknown;

  constructor(message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code || 'API_ERROR';
    this.isNetworkError = Boolean(options.isNetworkError);
    this.isTimeout = Boolean(options.isTimeout);
    this.isCancelled = Boolean(options.isCancelled);
    this.details = options.details;
  }
}
