/**
 * Permanently retired routes and their canonical successors.
 *
 * Single source of truth for both delivery paths:
 * - Cloudflare Pages emits these as `_redirects` (`scripts/build-pages.ts`).
 * - The Express dev/parity server issues the same 301 (`createApp.ts`).
 *
 * Only add a route here when the page was previously live and could therefore
 * still hold external links or index entries. The single named exception is the
 * "homepage alias" (`/home` → `/`): the conventional path crawlers, tools, and
 * LLMs solicit by default, crawled as a 404 in GSC with no indexable duplicate
 * created by the 301. Every other URL that never existed must keep returning
 * 404 — a speculative redirect map would soften real 404 signals.
 */
export interface LegacyRedirect {
  /** Absolute path that used to serve an indexable page (no trailing slash), or the homepage alias. */
  from: string;
  /** Absolute canonical successor path. */
  to: string;
  status: 301;
}

export const LEGACY_REDIRECTS: ReadonlyArray<LegacyRedirect> = [
  // `/data` was a live, indexed Dataset landing page until it was removed on
  // 2026-12-15. The 2026 free-tier report now carries the `Dataset` JSON-LD and
  // the downloadable `_data/free-tier-state-2026.{json,csv}` dumps, so it is the
  // correct permanent successor for any lingering links or index entries.
  { from: '/data', to: '/reports/free-tier-state-2026', status: 301 },
  // `/home` is the conventional homepage alias, never a live FreeStack page.
  // GSC recorded it as the single 404 (not-found export, 2026-12-21) and
  // crawlers/tools/LLMs request it by default; a 301 to `/` removes the dead
  // end without creating an indexable duplicate. Named homepage-alias
  // exception only — never a precedent for speculative redirects; `/dataset`
  // and all other never-live paths stay 404.
  { from: '/home', to: '/', status: 301 },
];