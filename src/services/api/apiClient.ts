import auth from '@react-native-firebase/auth';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import {
  ApiError,
  ApiRequestConfig,
  ApiResponse,
  HttpMethod,
} from './types';

export type RequestInterceptor = (
  url: string,
  init: RequestInit,
) => Promise<{ url: string; init: RequestInit }> | { url: string; init: RequestInit };

export type ResponseInterceptor = (
  response: Response,
) => Promise<Response> | Response;

const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

const sleep = (ms: number) =>
  new Promise<void>(resolve => setTimeout(() => resolve(), ms));

const buildQueryString = (
  params?: Record<string, string | number | boolean | undefined | null>,
): string => {
  if (!params) {
    return '';
  }

  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== '',
  );

  if (entries.length === 0) {
    return '';
  }

  const query = entries
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    )
    .join('&');

  return `?${query}`;
};

const combineSignals = (
  timeoutSignal: AbortSignal,
  externalSignal?: AbortSignal,
): { signal: AbortSignal; cleanup: () => void } => {
  if (!externalSignal) {
    return { signal: timeoutSignal, cleanup: () => {} };
  }

  const controller = new AbortController();

  const onAbort = () => {
    controller.abort();
  };

  if (timeoutSignal.aborted || externalSignal.aborted) {
    controller.abort();
  } else {
    timeoutSignal.addEventListener('abort', onAbort);
    externalSignal.addEventListener('abort', onAbort);
  }

  return {
    signal: controller.signal,
    cleanup: () => {
      timeoutSignal.removeEventListener('abort', onAbort);
      externalSignal.removeEventListener('abort', onAbort);
    },
  };
};

class ApiClient {
  private baseUrl: string;
  private defaultTimeoutMs: number;
  private requestInterceptors: RequestInterceptor[] = [];
  private responseInterceptors: ResponseInterceptor[] = [];

  constructor(baseUrl: string, defaultTimeoutMs: number) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.defaultTimeoutMs = defaultTimeoutMs;
  }

  setBaseUrl(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  addRequestInterceptor(interceptor: RequestInterceptor): () => void {
    this.requestInterceptors.push(interceptor);
    return () => {
      this.requestInterceptors = this.requestInterceptors.filter(
        item => item !== interceptor,
      );
    };
  }

  addResponseInterceptor(interceptor: ResponseInterceptor): () => void {
    this.responseInterceptors.push(interceptor);
    return () => {
      this.responseInterceptors = this.responseInterceptors.filter(
        item => item !== interceptor,
      );
    };
  }

  private resolveUrl(
    endpoint: string,
    params?: ApiRequestConfig['params'],
  ): string {
    const isAbsolute = /^https?:\/\//i.test(endpoint);
    if (!isAbsolute && !this.baseUrl) {
      throw new ApiError(
        'API base URL is not configured. Set env.apiBaseUrl before calling relative endpoints.',
        { code: 'MISSING_BASE_URL' },
      );
    }

    const normalizedEndpoint = endpoint.startsWith('/')
      ? endpoint
      : `/${endpoint}`;
    const base = isAbsolute ? endpoint : `${this.baseUrl}${normalizedEndpoint}`;
    return `${base}${buildQueryString(params)}`;
  }

  private async getAuthToken(forceRefresh = false): Promise<string | null> {
    const currentUser = auth().currentUser;
    if (!currentUser) {
      return null;
    }

    try {
      return await currentUser.getIdToken(forceRefresh);
    } catch {
      return null;
    }
  }

  private async parseResponseBody(response: Response): Promise<unknown> {
    if (response.status === 204) {
      return null;
    }

    const contentType = response.headers.get('content-type') || '';
    const rawText = await response.text();

    if (!rawText) {
      return null;
    }

    if (contentType.includes('application/json')) {
      try {
        return JSON.parse(rawText);
      } catch {
        return rawText;
      }
    }

    return rawText;
  }

  private normalizeHttpError(status: number, body: unknown): ApiError {
    const serverMessage =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof (body as { message?: unknown }).message === 'string'
        ? (body as { message: string }).message
        : undefined;

    const serverCode =
      typeof body === 'object' &&
      body !== null &&
      'code' in body &&
      typeof (body as { code?: unknown }).code === 'string'
        ? (body as { code: string }).code
        : undefined;

    const fallbackMessages: Record<number, string> = {
      400: 'Invalid request parameters',
      401: 'Your session has expired. Please sign in again.',
      403: 'You do not have permission to perform this action.',
      404: 'Requested resource was not found.',
      408: 'Request timed out. Please try again.',
      429: 'Too many requests. Please wait a moment and try again.',
      500: 'Server error. Please try again later.',
    };

    return new ApiError(
      serverMessage ||
        fallbackMessages[status] ||
        `Request failed with status ${status}`,
      {
        status,
        code: serverCode || `HTTP_${status}`,
        details: body,
      },
    );
  }

  async request<T>(
    method: HttpMethod,
    endpoint: string,
    body?: unknown,
    config: ApiRequestConfig = {},
  ): Promise<ApiResponse<T>> {
    const {
      headers = {},
      params,
      timeoutMs = this.defaultTimeoutMs,
      retries = method === 'GET' ? 2 : 0,
      retryDelayMs = 600,
      skipAuth = false,
      signal: externalSignal,
    } = config;

    const baseUrl = this.resolveUrl(endpoint, params);
    let hasAttemptedTokenRefresh = false;

    for (let attempt = 0; attempt <= retries; attempt++) {
      const timeoutController = new AbortController();
      let didTimeout = false;

      const timeoutId = setTimeout(() => {
        didTimeout = true;
        timeoutController.abort();
      }, timeoutMs);

      const { signal, cleanup } = combineSignals(
        timeoutController.signal,
        externalSignal,
      );

      try {
        const isFormData =
          typeof FormData !== 'undefined' && body instanceof FormData;

        const requestHeaders: Record<string, string> = {
          Accept: 'application/json',
          ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
          ...headers,
        };

        if (!skipAuth && !requestHeaders.Authorization) {
          const token = await this.getAuthToken(hasAttemptedTokenRefresh);
          if (token) {
            requestHeaders.Authorization = `Bearer ${token}`;
          }
        }

        let url = baseUrl;
        let init: RequestInit = {
          method,
          headers: requestHeaders,
          signal,
          body:
            body === undefined
              ? undefined
              : isFormData
                ? (body as FormData)
                : JSON.stringify(body),
        };

        for (const interceptor of this.requestInterceptors) {
          const modified = await interceptor(url, init);
          url = modified.url;
          init = modified.init;
        }

        if (env.enableNetworkLogs) {
          logger.info(`API -> ${method} ${url}`, {
            attempt: attempt + 1,
            headers: init.headers,
          });
        }

        let response = await fetch(url, init);

        for (const interceptor of this.responseInterceptors) {
          response = await interceptor(response);
        }

        if (response.status === 401 && !skipAuth && !hasAttemptedTokenRefresh) {
          hasAttemptedTokenRefresh = true;
          const refreshedToken = await this.getAuthToken(true);
          if (refreshedToken) {
            continue;
          }
        }

        const parsedBody = await this.parseResponseBody(response);

        if (env.enableNetworkLogs) {
          logger.info(`API <- ${method} ${url}`, {
            status: response.status,
          });
        }

        if (!response.ok) {
          if (RETRYABLE_STATUS_CODES.has(response.status) && attempt < retries) {
            await sleep(retryDelayMs * Math.pow(2, attempt));
            continue;
          }
          throw this.normalizeHttpError(response.status, parsedBody);
        }

        return {
          data: parsedBody as T,
          status: response.status,
          headers: response.headers,
        };
      } catch (error: unknown) {
        if (error instanceof ApiError) {
          throw error;
        }

        const isAbort =
          error instanceof Error && error.name === 'AbortError';

        if (externalSignal?.aborted) {
          throw new ApiError('Request was cancelled', {
            code: 'REQUEST_CANCELLED',
            isCancelled: true,
          });
        }

        if (didTimeout || isAbort) {
          if (attempt < retries) {
            await sleep(retryDelayMs * Math.pow(2, attempt));
            continue;
          }
          throw new ApiError('Request timed out. Please check your connection.', {
            code: 'TIMEOUT',
            isTimeout: true,
          });
        }

        if (attempt < retries) {
          await sleep(retryDelayMs * Math.pow(2, attempt));
          continue;
        }

        throw new ApiError(
          'Network error. Please verify your internet connection and try again.',
          {
            code: 'NETWORK_ERROR',
            isNetworkError: true,
            details: error,
          },
        );
      } finally {
        clearTimeout(timeoutId);
        cleanup();
      }
    }

    throw new ApiError('Unexpected request failure', { code: 'UNKNOWN_ERROR' });
  }

  get<T>(endpoint: string, config?: ApiRequestConfig) {
    return this.request<T>('GET', endpoint, undefined, config);
  }

  post<T>(endpoint: string, body?: unknown, config?: ApiRequestConfig) {
    return this.request<T>('POST', endpoint, body, config);
  }

  put<T>(endpoint: string, body?: unknown, config?: ApiRequestConfig) {
    return this.request<T>('PUT', endpoint, body, config);
  }

  patch<T>(endpoint: string, body?: unknown, config?: ApiRequestConfig) {
    return this.request<T>('PATCH', endpoint, body, config);
  }

  delete<T>(endpoint: string, config?: ApiRequestConfig) {
    return this.request<T>('DELETE', endpoint, undefined, config);
  }
}

export const apiClient = new ApiClient(env.apiBaseUrl, env.apiTimeoutMs);
