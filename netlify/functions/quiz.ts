/**
 * GET /api/quiz/question?seed=&kind=&family=   → QuizQuestion
 *
 * Questions generated from the GrappleMap graph (src/features/positions/server/quiz.ts, shared
 * with the MSW mock). Seeded, so each URL always returns the same question and can be cached.
 */
import data from '../../src/features/positions/server/grapplemap.generated.json';
import type { GrappleMapData } from '../../src/features/positions/server/grapplemap';
import { createQuiz, parseQuestionParams } from '../../src/features/positions/server/quiz';

const quiz = createQuiz(data as GrappleMapData);

const json = (status: number, body: unknown, cache = false) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...(cache && {
        'Cache-Control': 'public, max-age=3600',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      }),
    },
  });

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'GET') return json(405, { message: `Method ${req.method} not allowed` });
  const params = parseQuestionParams(new URL(req.url).searchParams);
  if ('error' in params) return json(400, { message: params.error });
  const question = quiz.question(params);
  return question
    ? json(200, question, true)
    : json(404, { message: 'No question can be made for that family yet.' });
};

export const config = { path: '/api/quiz/question' };
