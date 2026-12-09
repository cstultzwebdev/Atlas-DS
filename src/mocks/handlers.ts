import { delay, http, HttpResponse } from 'msw';

import type { GrappleMapData } from '@/features/positions/server/grapplemap';

import { entries } from './data';
import { history, submissionStats } from './insights';
import { positionHandlers, samplePositionHandlers } from './positions';

/**
 * Mock API used by the dev server (VITE_USE_MOCKS=true), Storybook and unit tests.
 * Mirrors the real API contract, so the UI is built against the same shapes it will get in prod.
 * Paths start with `*` to match any origin/base URL.
 */
export const handlers = [
  http.get('*/api/entries', async ({ request }) => {
    await delay(300);
    const url = new URL(request.url);
    const q = url.searchParams.get('q')?.toLowerCase().trim();
    const category = url.searchParams.get('category');

    const items = entries.filter((e) => {
      if (category && e.category !== category) return false;
      if (!q) return true;
      return [e.title, e.summary, ...e.tags].some((s) => s.toLowerCase().includes(q));
    });

    return HttpResponse.json({ items, total: items.length });
  }),

  http.get('*/api/entries/:id', async ({ params }) => {
    await delay(200);
    const entry = entries.find((e) => e.id === params.id);
    return entry
      ? HttpResponse.json(entry)
      : HttpResponse.json({ message: 'Entry not found' }, { status: 404 });
  }),

  http.get('*/api/insights/submissions', async () => {
    await delay(250);
    return HttpResponse.json(submissionStats);
  }),

  http.get('*/api/insights/history', async () => {
    await delay(250);
    return HttpResponse.json(history);
  }),

  // Positions + quiz: production calls the real APIs (netlify/functions/positions.ts, quiz.ts, roll.ts), so no mock there
  // (unhandled requests pass through). Dev gets the full GrappleMap graph, loaded on first use;
  // tests get the small sample. E2E serves a production build with no functions behind it, so
  // Playwright sets VITE_MOCK_POSITIONS to mock them there as well.
  ...(import.meta.env.PROD && import.meta.env.VITE_MOCK_POSITIONS !== 'true'
    ? []
    : import.meta.env.MODE === 'test'
      ? samplePositionHandlers
      : positionHandlers(() =>
          import('@/features/positions/server/grapplemap.generated.json').then(
            (m) => m.default as GrappleMapData,
          ),
        )),
];
