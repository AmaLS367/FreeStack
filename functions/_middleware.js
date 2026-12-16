/**
 * Cloudflare Pages Functions middleware.
 *
 * Cloudflare Pages matches `_headers` rules against the incoming request path
 * rather than the served `404.html` fallback, so unmatched routes only inherit
 * the global `/*` rule. This middleware attaches `X-Robots-Tag: noindex, follow`
 * when the downstream asset response has HTTP status 404, and mirrors the
 * Express behaviour of noindexing query-string variants of otherwise
 * indexable HTML pages (clean canonicals stay in place).
 *
 * Only binary/asset paths and the two static API JSON files are excluded from
 * Functions via _routes.json. Discovery documents (robots.txt, sitemaps,
 * llms*.txt, /.well-known/*, /og/*, favicons) DO run here on purpose, so the
 * non-canonical-host 301 below covers them as well — otherwise those files
 * would answer 200 with duplicate content on www/legacy/*.pages.dev.
 */
const CANONICAL_ORIGIN = 'https://thefreestack.com';
// Known www/legacy production hosts that must never serve duplicate 200 copies
// of the apex site. Mirrors NON_CANONICAL_PRODUCTION_HOSTS in
// src/lib/server/createApp.ts (Express parity); the baked-in canonicals in the
// static HTML already point at the apex, so these hosts consolidate with a 301.
const NON_CANONICAL_HOSTS = new Set([
  'www.thefreestack.com',
  'freestack.ai.studio',
  'www.freestack.ai.studio',
  'freestack.io',
  'www.freestack.io',
  'freestack.dev',
  'www.freestack.dev',
  // Default Pages subdomain: cannot be removed from the project, so 301 it
  // to the apex — thefreestack.com is the only host that should serve content
  // (analytics beacon is host-regex based and unaffected by this redirect).
  'freestack.pages.dev',
]);

export async function onRequest(context) {
  // Single-origin consolidation: redirect www/legacy hosts to the apex,
  // preserving path + query string. Best-effort: any URL parse failure falls
  // through to the normal downstream handling below.
  try {
    const requestUrl = new URL(context.request.url);
    const hostname = requestUrl.hostname.toLowerCase();
    if (NON_CANONICAL_HOSTS.has(hostname)) {
      return Response.redirect(`${CANONICAL_ORIGIN}${requestUrl.pathname}${requestUrl.search}`, 301);
    }
  } catch {
    // No usable request URL (e.g. unit-test contexts) — continue untouched.
  }

  const response = await context.next();

  if (response.status === 404) {
    const nextResponse = new Response(response.body, response);
    nextResponse.headers.set('X-Robots-Tag', 'noindex, follow');
    return nextResponse;
  }

  if (response.status === 200 && !response.headers.has('X-Robots-Tag')) {
    let search = '';
    try {
      search = new URL(context.request.url).search;
    } catch {
      search = '';
    }
    if (search.length > 1) {
      const nextResponse = new Response(response.body, response);
      nextResponse.headers.set('X-Robots-Tag', 'noindex, follow');
      return nextResponse;
    }
  }

  return response;
}
