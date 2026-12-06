import type { z } from 'zod';

import { env } from '@/lib/env';

import { ApiError } from './errors';

type Query = Record<string, string | number | boolean | undefined | null>;

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  query?: Query;
  body?: unknown;
  /** ms before the request is aborted with a `timeout` ApiError. */
  timeout?: number;
}

function buildUrl(path: string, query?: Query) {
  const base = env.VITE_API_BASE_URL.replace(/\/$/, '');
  const url = new URL(`${base}${path}`, globalThis.location?.origin ?? 'http://localhost');
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  return url;
}

/**
 * Typed fetch wrapper.
 * - Every response is validated with a Zod schema: third-party APIs change; we find out at the
 *   boundary instead of with `undefined is not a function` three components later.
 * - Timeouts + caller cancellation (TanStack Query passes `signal`) are combined.
 * - All failures surface as ApiError with a `kind`.
 */
export async function apiRequest<S extends z.ZodType>(
  path: string,
  schema: S,
  { query, body, timeout = 10_000, signal, headers, ...init }: RequestOptions = {},
): Promise<z.infer<S>> {
  const timeoutSignal = AbortSignal.timeout(timeout);
  const combined = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      ...init,
      signal: combined,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (cause) {
    if (timeoutSignal.aborted) throw new ApiError('timeout', 'Request timed out', { cause });
    if (signal?.aborted) throw new ApiError('aborted', 'Request aborted', { cause });
    throw new ApiError('network', 'Network error', { cause });
  }

  const data: unknown = await res.json().catch(() => undefined);

  if (!res.ok) {
    const fromBody =
      data && typeof data === 'object' && 'message' in data ? String(data.message) : '';
    const message = fromBody || res.statusText || `HTTP ${res.status}`;
    throw new ApiError('http', message, { status: res.status, details: data });
  }

  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new ApiError('parse', 'Response did not match schema', {
      status: res.status,
      details: parsed.error.issues,
    });
  }
  return parsed.data;
}
