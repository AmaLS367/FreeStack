import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { onRequest } from '../../../functions/_middleware.js';
import { getSessionFunnelCounts, trackFunnelEvent } from '../analytics/funnel';

test('index.html has clean UTF-8 em-dashes and prioritizes font preloads before favicons', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.doesNotMatch(html, /â€”|â€“|â€™/);
  assert.match(html, /<title>FreeStack — Free Dev Tools, AI, MCP, APIs &amp; More<\/title>/);
  const fontPos = html.indexOf('/fonts/plus-jakarta-sans-latin-wght-normal.woff2');
  const iconPos = html.indexOf('/favicon.ico');
  assert.ok(fontPos > -1 && iconPos > -1 && fontPos < iconPos);
});

test('edge middleware isolates HTML and Markdown cache keys and skips query strings and 404s', async () => {
  const store = new Map<string, Response>();
  const originalCaches = (globalThis as { caches?: unknown }).caches;
  (globalThis as { caches?: unknown }).caches = {
    default: {
      async match(req: Request) {
        const found = store.get(req.url);
        return found ? found.clone() : undefined;
      },
      async put(req: Request, res: Response) {
        store.set(req.url, res.clone());
      },
    },
  };

  let originCalls = 0;
  const htmlBody =
    '<!doctype html><html><head><title>Test — FreeStack</title></head><body><main><h1>Hello</h1><p>' +
    'Verified free developer tools with honest limits and documentation. '.repeat(4) +
    '</p></main></body></html>';

  const makeCtx = (url: string, headers?: Record<string, string>, status = 200) => ({
    request: new Request(url, { method: 'GET', headers }),
    waitUntil(p: Promise<unknown>) {
      return p;
    },
    async next() {
      originCalls += 1;
      return new Response(status === 404 ? 'Not found' : htmlBody, {
        status,
        headers: { 'content-type': 'text/html; charset=utf-8' },
      });
    },
  });

  try {
    // 1. Clean HTML MISS populates __html=1
    const r1 = await onRequest(makeCtx('https://thefreestack.com/alternatives'));
    assert.equal(r1.status, 200);
    assert.match(r1.headers.get('vary') || '', /accept/i);
    assert.match(r1.headers.get('cache-control') || '', /s-maxage=300/);
    assert.equal(originCalls, 1);

    // 2. Clean HTML repeat HIT bypasses origin and keeps Vary: Accept
    const r2 = await onRequest(makeCtx('https://thefreestack.com/alternatives'));
    assert.equal(r2.headers.get('x-freestack-edge-cache'), 'HIT');
    assert.match(r2.headers.get('content-type') || '', /text\/html/i);
    assert.match(r2.headers.get('vary') || '', /accept/i);
    assert.equal(originCalls, 1);
    assert.equal(store.get('https://thefreestack.com/alternatives?__html=1')?.headers.get('vary'), null);

    // 3. Markdown request on same URL does NOT get HTML cache hit
    const r3 = await onRequest(
      makeCtx('https://thefreestack.com/alternatives', { Accept: 'text/markdown' })
    );
    assert.match(r3.headers.get('content-type') || '', /text\/markdown/i);
    assert.equal(originCalls, 2);

    // 4. Repeat Markdown request hits __md=1 cache without calling origin
    const r4 = await onRequest(
      makeCtx('https://thefreestack.com/alternatives', { Accept: 'text/markdown' })
    );
    assert.equal(r4.headers.get('x-freestack-edge-cache'), 'HIT');
    assert.match(r4.headers.get('content-type') || '', /text\/markdown/i);
    assert.match(r4.headers.get('vary') || '', /accept/i);
    assert.equal(originCalls, 2);
    assert.equal(store.get('https://thefreestack.com/alternatives?__md=1')?.headers.get('vary'), null);

    // 5. Query-string URLs are never cached and keep X-Robots-Tag: noindex, follow
    const r5 = await onRequest(makeCtx('https://thefreestack.com/alternatives?foo=1'));
    assert.equal(r5.headers.get('x-robots-tag'), 'noindex, follow');
    assert.equal(originCalls, 3);
    assert.equal(
      [...store.keys()].some((k) => k.includes('foo=1')),
      false
    );

    // 6. 404 responses are never cached and keep X-Robots-Tag: noindex, follow
    const r6 = await onRequest(makeCtx('https://thefreestack.com/does-not-exist', undefined, 404));
    assert.equal(r6.status, 404);
    assert.equal(r6.headers.get('x-robots-tag'), 'noindex, follow');
    assert.equal(
      [...store.keys()].some((k) => k.includes('does-not-exist')),
      false
    );
  } finally {
    if (originalCaches === undefined) {
      delete (globalThis as { caches?: unknown }).caches;
    } else {
      (globalThis as { caches?: unknown }).caches = originalCaches;
    }
  }
});

test('trackFunnelEvent safely no-ops outside browser without throwing', () => {
  assert.doesNotThrow(() => trackFunnelEvent('hub_click'));
  assert.deepEqual(getSessionFunnelCounts(), {});
});

test('www 301 redirect includes Strict-Transport-Security header', async () => {
  const res = await onRequest({
    request: new Request('https://www.thefreestack.com/alternatives?ref=test', { method: 'GET' }),
    waitUntil() {},
    async next() {
      throw new Error('origin must not be called for non-canonical host redirect');
    },
  });
  assert.equal(res.status, 301);
  assert.equal(res.headers.get('location'), 'https://thefreestack.com/alternatives?ref=test');
  assert.equal(
    res.headers.get('strict-transport-security'),
    'max-age=31536000; includeSubDomains; preload'
  );
});

test('SiteFooter uses descriptive anchor text for the public issue tracker link', () => {
  const footerSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/layout/SiteFooter.tsx'),
    'utf8'
  );
  assert.match(footerSrc, /text:\s*'FreeStack GitHub Issues'/);
  assert.doesNotMatch(footerSrc, /issuesUrl\.replace/);
});
