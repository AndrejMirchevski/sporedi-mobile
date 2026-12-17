import { getStrings } from '@/i18n';

import { BASE_URL, REQUEST_TIMEOUT_MS } from './config';

/**
 * Error thrown by every API call.
 * `status` is the HTTP status, or 0 when no response arrived
 * (`message` is then 'network' or 'timeout'). For HTTP errors `message` holds the start of the response body.
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const MAX_ERROR_BODY_LENGTH = 300;

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(/^https?:\/\//.test(path) ? path : BASE_URL + path, {
      ...init,
      headers: { Accept: 'application/json', ...init.headers },
      signal: controller.signal,
    });
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new ApiError(response.status, body.slice(0, MAX_ERROR_BODY_LENGTH));
    }
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, timedOut ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }
}

/** POST a JSON body. `{}` means no filters. */
export function postJson<T>(path: string, body: object = {}): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

/** GET without a body. `path` is relative to the base URL, or a full URL for another service. */
export function getJson<T>(path: string): Promise<T> {
  return request<T>(path, { method: 'GET' });
}

/** What went wrong, so a screen can pick a fitting icon: no connection, too slow, or the server failed. */
export type ErrorKind = 'network' | 'timeout' | 'server';

/** Sorts any error thrown by the client into an `ErrorKind`. */
export function errorKind(error: unknown): ErrorKind {
  if (error instanceof ApiError && error.status === 0) return error.message === 'timeout' ? 'timeout' : 'network';
  return 'server';
}

/** Friendly text, in the current UI language, for any error thrown by the client. Call it while rendering. */
export function userMessage(error: unknown): string {
  return getStrings().errors[errorKind(error)];
}
