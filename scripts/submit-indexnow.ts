/**
 * Submit every sitemap URL to IndexNow (api.indexnow.org).
 *
 * Key file is hosted at https://thefreestack.com/<key>.txt (public/ in this
 * repo — IndexNow keys are public by design; ownership is proven by hosting
 * the file). Collects URLs from the live sitemap index
 * (/sitemap.xml -> /sitemaps/*.xml children), then POSTs batches of up to
 * 10,000 URLs per IndexNow request.
 *
 * Usage:
 *   npx tsx scripts/submit-indexnow.ts [--dry-run]
 *
 * Re-run after large catalog changes (new offers, mass status flips) so
 * Bing/Yandex/etc. prioritize recrawling changed URLs.
 */
const HOST = 'thefreestack.com';
const KEY = '3a935cd4f7ef47108870148a6a182b9d';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_INDEX_URL = `https://${HOST}/sitemap.xml`;
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const BATCH_SIZE = 10_000;
const DRY_RUN = process.argv.includes('--dry-run');

function parseLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
}

async function collectUrls(): Promise<string[]> {
  const indexRes = await fetch(SITEMAP_INDEX_URL);
  if (!indexRes.ok) throw new Error(`Sitemap index fetch failed: HTTP ${indexRes.status}`);
  const indexXml = await indexRes.text();
  if (!indexXml.includes('<sitemapindex')) {
    return parseLocs(indexXml);
  }
  const urls: string[] = [];
  for (const childUrl of parseLocs(indexXml)) {
    const childRes = await fetch(childUrl);
    if (!childRes.ok) throw new Error(`Sitemap child fetch failed (${childUrl}): HTTP ${childRes.status}`);
    urls.push(...parseLocs(await childRes.text()));
  }
  return urls;
}

async function main(): Promise<void> {
  const urls = await collectUrls();
  console.log(`[submit-indexnow] collected ${urls.length} URLs from ${SITEMAP_INDEX_URL}`);
  console.log(`[submit-indexnow] first: ${urls[0]}`);
  console.log(`[submit-indexnow] last:  ${urls[urls.length - 1]}`);

  if (DRY_RUN) {
    console.log('[submit-indexnow] dry run — nothing submitted.');
    return;
  }

  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList: batch }),
    });
    const body = (await res.text()).slice(0, 500);
    console.log(
      `[submit-indexnow] batch ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} URLs -> HTTP ${res.status} ${body}`
    );
    if (res.status !== 200) {
      process.exit(1);
    }
  }
  console.log('[submit-indexnow] done.');
}

main().catch((err) => {
  console.error('[submit-indexnow] Failed:', err);
  process.exit(1);
});
