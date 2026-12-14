import fs from 'node:fs';
import path from 'node:path';

/**
 * IndexNow submission (Bing feeds Copilot; Google ignores IndexNow).
 * Reads canonical URLs from the generated sitemap, keeps only URLs on the
 * canonical origin, and POSTs them to api.indexnow.org in chunks of <=10,000.
 * The key lives in public/<key>.txt (served at the site root) and is only
 * ever used by this Node script — never in browser code.
 *
 * Usage:
 *   npm run indexnow:submit            # submit dist-pages/sitemap.xml URLs
 *   npm run indexnow:submit -- --dry-run
 *   SITE_URL=https://thefreestack.com npm run indexnow:submit -- --fetch
 */

const ROOT_DIR = process.cwd();
const SITE_URL = (
  (process.env.SITE_URL ?? 'https://thefreestack.com').trim().replace(/\/+$/, '')
).toLowerCase();
const HOST = new URL(SITE_URL).host;
const KEY_RE = /^[a-f0-9]{32}$/;

function discoverKey(): string {
  const override = (process.env.INDEXNOW_KEY ?? '').trim().toLowerCase();
  if (override && KEY_RE.test(override)) return override;
  const candidates = fs
    .readdirSync(path.join(ROOT_DIR, 'public'))
    .filter((f) => KEY_RE.test(f.replace(/\.txt$/, '')));
  if (candidates.length !== 1) {
    throw new Error(
      `Expected exactly one IndexNow key file matching public/<32-hex>.txt, found ${candidates.length}.`
    );
  }
  const key = candidates[0].replace(/\.txt$/, '').toLowerCase();
  const content = fs
    .readFileSync(path.join(ROOT_DIR, 'public', candidates[0]), 'utf-8')
    .trim()
    .toLowerCase();
  if (content !== key) {
    throw new Error(`IndexNow key file ${candidates[0]} content does not match its filename.`);
  }
  return key;
}

async function loadSitemapUrls(fetchRemote: boolean): Promise<string[]> {
  if (!fetchRemote) {
    const localPath = path.join(ROOT_DIR, 'dist-pages', 'sitemap.xml');
    if (fs.existsSync(localPath)) {
      return extractLocs(fs.readFileSync(localPath, 'utf-8'));
    }
  }
  const res = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!res.ok) throw new Error(`Failed to fetch sitemap (HTTP ${res.status})`);
  return extractLocs(await res.text());
}

function extractLocs(xml: string): string[] {
  return Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const fetchRemote = args.includes('--fetch');
  const key = discoverKey();
  const keyLocation = `${SITE_URL}/${key}.txt`;

  const allLocs = await loadSitemapUrls(fetchRemote);
  const urls = allLocs.filter((u) => {
    try {
      const parsed = new URL(u);
      return parsed.host.toLowerCase() === HOST && parsed.protocol === 'https:';
    } catch {
      return false;
    }
  });

  console.log(
    `[indexnow] ${allLocs.length} sitemap locs, ${urls.length} canonical (${SITE_URL})`
  );
  console.log(`[indexnow] keyLocation: ${keyLocation}`);

  if (dryRun) {
    console.log('[indexnow] Dry run — no requests sent.');
    return;
  }

  const CHUNK = 10_000;
  for (let i = 0; i < urls.length; i += CHUNK) {
    const chunk = urls.slice(i, i + CHUNK);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: HOST, key, keyLocation, urlList: chunk }),
    });
    console.log(
      `[indexnow] chunk ${Math.floor(i / CHUNK) + 1}: ${chunk.length} URLs -> HTTP ${res.status}`
    );
    if (res.status !== 200 && res.status !== 202) {
      throw new Error(`IndexNow submission failed with HTTP ${res.status}: ${await res.text()}`);
    }
  }
  console.log('[indexnow] Submission complete.');
}

main().catch((err) => {
  console.error(`[indexnow] FAILED: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
