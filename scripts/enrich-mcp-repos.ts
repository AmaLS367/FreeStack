import fs from 'node:fs';
import path from 'node:path';
import type { Offer } from '../src/types/resource.ts';
import type { McpGithubRepoMeta, McpSidecarFile } from '../src/lib/seo/mcpSidecar.ts';

/**
 * MCP GitHub metadata enrichment script (sidecar architecture).
 *
 * Reads MCP listings from `data/offers/mcp/`, queries ONLY the canonical GitHub
 * REST endpoint `https://api.github.com/repos/<owner>/<repo>` with ETag caching
 * and strict rate-limit backoff, and writes compact metadata to:
 *   `data/enrichment/mcp-github-meta.json`
 *
 * NEVER modifies `data/offers/mcp/awesome-mcp-servers-catalog.json` in place.
 *
 * Usage (requires GITHUB_TOKEN in env for bulk runs):
 *   GITHUB_TOKEN=... npx tsx scripts/enrich-mcp-repos.ts --limit 200
 */

const OWNER_REPO_RE = /^[A-Za-z0-9_.-]{1,100}$/;
const INSTALL_CMD_RE = /\b((?:npx|uvx|pipx?\s+install|npm\s+install\s+-g|go\s+install)\s+[@A-Za-z0-9_./:-]+)/i;

interface CacheEntry {
  etag?: string;
  meta: McpGithubRepoMeta;
}

export function parseGithubRepoUrl(url: string | null | undefined): { owner: string; repo: string } | null {
  if (!url || typeof url !== 'string') return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.hostname.toLowerCase() !== 'github.com' && parsed.hostname.toLowerCase() !== 'www.github.com') {
      return null;
    }
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return null;
    const owner = parts[0];
    const repo = parts[1].replace(/\.git$/i, '');
    if (!OWNER_REPO_RE.test(owner) || !OWNER_REPO_RE.test(repo)) return null;
    return { owner, repo };
  } catch {
    return null;
  }
}

function extractInstallCommand(offer: Offer): string | null {
  const blob = [offer.description, ...(offer.access?.restrictions ?? [])].join(' ');
  const m = blob.match(INSTALL_CMD_RE);
  return m ? m[1].trim() : null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const root = process.cwd();
  const token = process.env.GITHUB_TOKEN?.trim() || '';
  const limitIdx = process.argv.indexOf('--limit');
  const limit = limitIdx !== -1 ? Math.max(1, Number(process.argv[limitIdx + 1]) || 50) : token ? 250 : 25;
  const dryRun = process.argv.includes('--dry-run');

  const cachePath = path.join(root, 'data', 'enrichment', '.github-cache.json');
  const outPath = path.join(root, 'data', 'enrichment', 'mcp-github-meta.json');
  const cache: Record<string, CacheEntry> = fs.existsSync(cachePath)
    ? JSON.parse(fs.readFileSync(cachePath, 'utf8'))
    : {};

  const existingOut: McpSidecarFile = fs.existsSync(outPath)
    ? JSON.parse(fs.readFileSync(outPath, 'utf8'))
    : { schemaVersion: '1.0.0', generatedAt: null, source: 'sidecar', repos: {} };

  const mcpCatalogPath = path.join(root, 'data', 'offers', 'mcp', 'awesome-mcp-servers-catalog.json');
  const rawCatalog = JSON.parse(fs.readFileSync(mcpCatalogPath, 'utf8')) as Offer[];

  // Prioritize official MCP servers first, then featured
  const candidates = rawCatalog
    .filter((o) => parseGithubRepoUrl(o.links.official) !== null)
    .sort((a, b) => {
      const offA = a.classification.tags.some((t) => /official/i.test(t)) ? 1 : 0;
      const offB = b.classification.tags.some((t) => /official/i.test(t)) ? 1 : 0;
      if (offB !== offA) return offB - offA;
      return a.identity.slug.localeCompare(b.identity.slug);
    })
    .slice(0, limit);

  if (dryRun) {
    console.log(`[enrich-mcp] dry-run candidates=${candidates.length} token=${token ? 'present' : 'absent'}`);
    return;
  }

  let fetched = 0;
  let notModified = 0;
  let skipped = 0;
  const today = new Date().toISOString().slice(0, 10);

  for (const offer of candidates) {
    const repoInfo = parseGithubRepoUrl(offer.links.official);
    if (!repoInfo) {
      skipped += 1;
      continue;
    }
    const repoKey = `${repoInfo.owner}/${repoInfo.repo}`.toLowerCase();
    const cached = cache[repoKey];

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'FreeStack-MCP-Enricher/1.0 (+https://thefreestack.com)',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (cached?.etag) headers['If-None-Match'] = cached.etag;

    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(repoInfo.owner)}/${encodeURIComponent(repoInfo.repo)}`;
    const res = await fetch(apiUrl, { headers, redirect: 'error', signal: AbortSignal.timeout(10000) });

    const remaining = Number(res.headers.get('x-ratelimit-remaining') ?? '999');
    if (res.status === 304 && cached) {
      existingOut.repos[offer.identity.slug] = cached.meta;
      notModified += 1;
    } else if (res.ok) {
      const json = (await res.json()) as {
        full_name?: string;
        stargazers_count?: number;
        language?: string | null;
        pushed_at?: string | null;
        license?: { spdx_id?: string | null } | null;
      };
      const meta: McpGithubRepoMeta = {
        repo: json.full_name ?? `${repoInfo.owner}/${repoInfo.repo}`,
        license: json.license?.spdx_id && json.license.spdx_id !== 'NOASSERTION' ? json.license.spdx_id : null,
        last_commit: typeof json.pushed_at === 'string' ? json.pushed_at.slice(0, 10) : null,
        stars: typeof json.stargazers_count === 'number' ? json.stargazers_count : null,
        language: typeof json.language === 'string' ? json.language : null,
        install_command: extractInstallCommand(offer),
        checked_at: today,
      };
      cache[repoKey] = { etag: res.headers.get('etag') ?? undefined, meta };
      existingOut.repos[offer.identity.slug] = meta;
      fetched += 1;
    } else if (res.status === 403 || res.status === 429) {
      console.warn(`[enrich-mcp] Rate limit hit (status=${res.status}, remaining=${remaining}). Stopping cleanly.`);
      break;
    } else {
      skipped += 1;
    }

    if (remaining <= 5) {
      console.warn(`[enrich-mcp] Low rate-limit budget (${remaining} remaining). Stopping cleanly.`);
      break;
    }

    await sleep(token ? 150 : 1200);
  }

  existingOut.generatedAt = today;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n', 'utf8');
  fs.writeFileSync(outPath, JSON.stringify(existingOut, null, 2) + '\n', 'utf8');

  console.log(
    `[enrich-mcp] fetched=${fetched} not_modified=${notModified} skipped=${skipped} total_sidecar_repos=${Object.keys(existingOut.repos).length}`
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((err) => {
    console.error('[enrich-mcp] failed:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
