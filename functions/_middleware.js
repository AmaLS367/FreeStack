/**
 * Cloudflare Pages Functions middleware.
 *
 * Cloudflare Pages matches `_headers` rules against the incoming request path
 * rather than the served `404.html` fallback, so unmatched routes only inherit
 * the global `/*` rule. This middleware attaches `X-Robots-Tag: noindex, follow`
 * when the downstream asset response has HTTP status 404, and mirrors the
 * Express behaviour of noindexing query-string variants of otherwise
 * indexable HTML pages (clean canonicals stay in place). Pure static assets,
 * /_data/*, /api/* and discovery files bypass Functions via _routes.json and
 * carry their own _headers rules, so they are never touched here.
 */
export async function onRequest(context) {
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
