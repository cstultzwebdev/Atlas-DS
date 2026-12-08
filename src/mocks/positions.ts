import { delay, http, HttpResponse } from 'msw';

import {
  createPositionsApi,
  parseListParams,
  type GrappleMapData,
  type PositionsApi,
} from '@/features/positions/server/grapplemap';
import sample from '@/features/positions/server/grapplemap.sample.json';
import { createPaths, parsePathParams, type Paths } from '@/features/positions/server/path';
import { createQuiz, parseQuestionParams, type Quiz } from '@/features/positions/server/quiz';
import { createRolls, parseRollParams, type Rolls } from '@/features/positions/server/roll';

/**
 * /api/positions, /api/quiz/question, /api/roll and /api/path handlers backed by the same modules as
 * the Netlify functions, so the mock and production answer identically. `load` picks the data: the full graph in dev, a small sample
 * in tests and stories.
 */
export function positionHandlers(load: () => Promise<GrappleMapData>) {
  let api: Promise<PositionsApi> | undefined;
  let quiz: Promise<Quiz> | undefined;
  const get = () => (api ??= load().then(createPositionsApi));
  const getQuiz = () => (quiz ??= load().then(createQuiz));
  let rolls: Promise<Rolls> | undefined;
  const getRolls = () => (rolls ??= load().then(createRolls));
  let paths: Promise<Paths> | undefined;
  const getPaths = () => (paths ??= load().then(createPaths));

  return [
    http.get('*/api/positions', async ({ request }) => {
      await delay(250);
      const params = parseListParams(new URL(request.url).searchParams);
      if ('error' in params) return HttpResponse.json({ message: params.error }, { status: 400 });
      return HttpResponse.json((await get()).list(params));
    }),

    http.get('*/api/positions/:id', async ({ params }) => {
      await delay(200);
      const detail = (await get()).detail(String(params.id));
      return detail
        ? HttpResponse.json(detail)
        : HttpResponse.json({ message: 'Position not found' }, { status: 404 });
    }),

    http.get('*/api/quiz/question', async ({ request }) => {
      await delay(200);
      const params = parseQuestionParams(new URL(request.url).searchParams);
      if ('error' in params) return HttpResponse.json({ message: params.error }, { status: 400 });
      const question = (await getQuiz()).question(params);
      return question
        ? HttpResponse.json(question)
        : HttpResponse.json(
            { message: 'No question can be made for that family yet.' },
            { status: 404 },
          );
    }),

    http.get('*/api/roll', async ({ request }) => {
      await delay(250);
      const params = parseRollParams(new URL(request.url).searchParams);
      if ('error' in params) return HttpResponse.json({ message: params.error }, { status: 400 });
      return HttpResponse.json((await getRolls()).roll(params));
    }),

    http.get('*/api/path/positions', async () => {
      await delay(150);
      return HttpResponse.json((await getPaths()).places());
    }),

    http.get('*/api/path', async ({ request }) => {
      await delay(250);
      const params = parsePathParams(new URL(request.url).searchParams);
      if ('error' in params) return HttpResponse.json({ message: params.error }, { status: 400 });
      const result = (await getPaths()).find(params);
      return 'error' in result
        ? HttpResponse.json({ message: result.error }, { status: result.status })
        : HttpResponse.json(result);
    }),
  ];
}

export const samplePositionHandlers = positionHandlers(async () => sample as GrappleMapData);
