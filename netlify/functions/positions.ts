/**
 * GET /api/positions          ?q=&family=&page=&pageSize=   → PositionList
 * GET /api/positions/:id                                    → PositionDetail
 *
 * The GrappleMap graph (public domain) as a read-only API. Data and query logic come from
 * src/features/positions/server, the same module the MSW mock uses in dev.
 */
import data from '../../src/features/positions/server/grapplemap.generated.json';
import {
  createPositionsApi,
  parseListParams,
  type GrappleMapData,
} from '../../src/features/positions/server/grapplemap';

const api = createPositionsApi(data as GrappleMapData);

const json = (status: number, body: unknown, cache = false) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      // The data only changes with a deploy: browsers keep it 5 minutes, Netlify's CDN a day.
      ...(cache && {
        'Cache-Control': 'public, max-age=300',
        'Netlify-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      }),
    },
  });

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'GET') return json(405, { message: `Method ${req.method} not allowed` });

  const url = new URL(req.url);
  const id = decodeURIComponent(
    url.pathname.replace(/^\/api\/positions\/?/, '').split('/')[0] ?? '',
  );

  if (id) {
    const detail = api.detail(id);
    return detail ? json(200, detail, true) : json(404, { message: 'Position not found' });
  }

  const params = parseListParams(url.searchParams);
  if ('error' in params) return json(400, { message: params.error });
  return json(200, api.list(params), true);
};

export const config = { path: ['/api/positions', '/api/positions/*'] };
