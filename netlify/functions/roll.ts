/**
 * GET /api/roll?seed=&style=&moves=   → Roll
 *
 * A simulated no-gi roll: a plausible walk through the GrappleMap graph, chained into one
 * continuous animation (src/features/positions/server/roll.ts, shared with the MSW mock).
 * Seeded, so a roll URL always replays the same roll and can be cached.
 */
import data from '../../src/features/positions/server/grapplemap.generated.json';
import type { GrappleMapData } from '../../src/features/positions/server/grapplemap';
import { createRolls, parseRollParams } from '../../src/features/positions/server/roll';

const rolls = createRolls(data as GrappleMapData);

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
  const params = parseRollParams(new URL(req.url).searchParams);
  if ('error' in params) return json(400, { message: params.error });
  return json(200, rolls.roll(params), true);
};

export const config = { path: '/api/roll' };
