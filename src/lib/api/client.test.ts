// @vitest-environment node
// (Node env: jsdom's AbortSignal isn't accepted by Node's native fetch.)
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';

import { apiRequest } from './client';
import { ApiError } from './errors';

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const Thing = z.object({ id: z.string(), count: z.number() });

describe('apiRequest', () => {
  it('returns schema-validated data', async () => {
    server.use(http.get('*/api/thing', () => HttpResponse.json({ id: 'a', count: 2 })));
    await expect(apiRequest('/thing', Thing)).resolves.toEqual({ id: 'a', count: 2 });
  });

  it('serialises query params and skips empty values', async () => {
    let seen = '';
    server.use(
      http.get('*/api/thing', ({ request }) => {
        seen = new URL(request.url).search;
        return HttpResponse.json({ id: 'a', count: 1 });
      }),
    );
    await apiRequest('/thing', Thing, { query: { q: 'x', page: 2, empty: '', none: undefined } });
    expect(seen).toBe('?q=x&page=2');
  });

  it('throws a parse error when the shape is wrong', async () => {
    server.use(http.get('*/api/thing', () => HttpResponse.json({ id: 1 })));
    await expect(apiRequest('/thing', Thing)).rejects.toMatchObject({ kind: 'parse' });
  });

  it('throws an http error with status and server message', async () => {
    server.use(
      http.get('*/api/thing', () => HttpResponse.json({ message: 'Nope' }, { status: 404 })),
    );
    const err = await apiRequest('/thing', Thing).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ kind: 'http', status: 404, message: 'Nope', isNotFound: true });
  });

  it('marks 5xx as retryable and 4xx as not', () => {
    expect(new ApiError('http', 'x', { status: 503 }).isRetryable).toBe(true);
    expect(new ApiError('http', 'x', { status: 400 }).isRetryable).toBe(false);
  });
});
