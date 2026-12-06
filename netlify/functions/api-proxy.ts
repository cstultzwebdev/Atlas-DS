/**
 * Serverless API proxy — keeps third-party API keys off the client.
 *
 *   Browser → /api/proxy/<provider>/<path>?<query>  →  this function  →  provider (with secret key)
 *
 * Why it matters (and why reviewers look for it):
 *  - Keys live in Netlify env vars, never in the JS bundle.
 *  - Allowlist: only providers + methods you list here can be reached (not an open proxy).
 *  - One place to add caching headers, rate-limit handling and error normalisation.
 *
 * Add a provider: add an entry to PROVIDERS and its key to Netlify env (and .env for `netlify dev`).
 */

interface Provider {
  baseUrl: string;
  /** Env var holding the secret. Omit for keyless APIs you still want to route/cache. */
  keyEnv?: string;
  /** How the key is attached. */
  auth?: (key: string) => { headers?: Record<string, string>; query?: Record<string, string> };
  methods?: string[];
  /** Seconds the CDN may cache successful GETs. */
  cacheSeconds?: number;
}

const PROVIDERS: Record<string, Provider> = {
  // Example of a keyed API (bearer token). Rename/replace with the API you actually use.
  example: {
    baseUrl: 'https://api.example.com/v1',
    keyEnv: 'EXAMPLE_API_KEY',
    auth: (key) => ({ headers: { Authorization: `Bearer ${key}` } }),
    methods: ['GET'],
    cacheSeconds: 300,
  },
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export default async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  const [, , , providerName, ...rest] = url.pathname.split('/'); // '', 'api', 'proxy', provider, ...path
  const provider = providerName ? PROVIDERS[providerName] : undefined;

  if (!provider) return json(404, { message: `Unknown provider "${providerName ?? ''}"` });
  if (!(provider.methods ?? ['GET']).includes(req.method)) {
    return json(405, { message: `Method ${req.method} not allowed` });
  }

  const target = new URL(`${provider.baseUrl}/${rest.join('/')}`);
  url.searchParams.forEach((v, k) => target.searchParams.set(k, v));

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (provider.keyEnv) {
    const key = process.env[provider.keyEnv];
    if (!key) return json(500, { message: `Server is missing ${provider.keyEnv}` });
    const auth = provider.auth?.(key) ?? {};
    Object.assign(headers, auth.headers);
    for (const [k, v] of Object.entries(auth.query ?? {})) target.searchParams.set(k, v);
  }

  try {
    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: req.method === 'GET' || req.method === 'HEAD' ? undefined : await req.text(),
      signal: AbortSignal.timeout(10_000),
    });
    const res = new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json' },
    });
    if (upstream.ok && req.method === 'GET' && provider.cacheSeconds) {
      res.headers.set('Cache-Control', `public, max-age=0, s-maxage=${provider.cacheSeconds}`);
    }
    return res;
  } catch {
    return json(502, { message: `Upstream ${providerName} unavailable` });
  }
};

export const config = { path: '/api/proxy/*' };
