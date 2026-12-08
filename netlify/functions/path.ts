/**
 * GET /api/path?from=&to=     → PathResult   (fewest moves to a position)
 * GET /api/path?from=&goal=   → PathResult   (fewest moves to anywhere in a family)
 * GET /api/path/positions     → Place[]      (named positions to pick from)
 *
 * The path finder over the GrappleMap graph (src/features/positions/server/path.ts, shared with
 * the MSW mock). Deterministic, so answers are cached at the CDN.
 */
import data from '../../src/features/positions/server/grapplemap.generated.json';
import type { GrappleMapData } from '../../src/features/positions/server/grapplemap';
import { createPaths, parsePathParams } from '../../src/features/positions/server/path';

const paths = createPaths(data as GrappleMapData);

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
  const url = new URL(req.url);
  if (url.pathname.endsWith('/positions')) return json(200, paths.places(), true);
  const params = parsePathParams(url.searchParams);
  if ('error' in params) return json(400, { message: params.error });
  const result = paths.find(params);
  if ('error' in result) return json(result.status, { message: result.error });
  return json(200, result, true);
};

export const config = { path: ['/api/path', '/api/path/positions'] };
