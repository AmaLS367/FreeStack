/**
 * Cloudflare Pages Functions middleware.
 *
 * Cloudflare Pages matches `_headers` rules against the incoming request path
 * rather than the served `404.html` fallback, so unmatched routes only inherit
 * the global `/*` rule. This middleware leaves all non-404 responses untouched
 * (preserving every `_headers` rule) and sets `X-Robots-Tag: noindex, follow`
 * only when the downstream asset response has HTTP status 404.
 */
export async function onRequest(context) {
  const response = await context.next();
  if (response.status !== 404) {
    return response;
  }

  const nextResponse = new Response(response.body, response);
  nextResponse.headers.set('X-Robots-Tag', 'noindex, follow');
  return nextResponse;
}
