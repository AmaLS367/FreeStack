# FreeStack — Search Visibility Final Report

Spec: `FREESTACK-SEARCH-VISIBILITY-SPEC.md` (merged 15 Dec 2026) ·
Decisions: `DECISIONS.md` · Per-item evidence: `IMPLEMENTATION-REPORT.md`

## Before → after (measured)

| Metric | Before (14–15 Dec audits) | After (15 Dec, verified) |
| :--- | :--- | :--- |
| Offer JSON-LD | `SoftwareApplication` + `$0 Offer` on all 8,458 third-party offers | `WebPage` + provider Organization; no `Offer` node |
| `needs_review` (196) in sitemap / index | In sitemap, indexable, FAQ schema asserted | Excluded from sitemap, `noindex, follow`, no FAQ schema |
| Sitemap `lastmod` | Fabricated catalog-wide date on static routes | Traceable per-route dates or omitted; collections = max over matches |
| Category FAQ | JSON-LD only, invisible | Visible 1:1 in React + SSR snapshot |
| `/explore` | Indexable, competing with home | `noindex` utility page (DECISIONS D2), out of sitemap |
| ItemList offers | Absent on category/collection/learning/students | `mainEntity` ItemList, first-page offers, absolute URLs |
| `/data`, `/contact` | Did not exist | Dataset page (Dataset schema) + Contact page live |
| ai-catalog.json | Custom shape, top-level `collections` | Valid ARD 1.0 (`urn:air:thefreestack.com:catalog`, entry `data`) |
| Brand descriptions | ≥7 divergent strings | One canonical pair in `site-facts.json`, consumed verbatim everywhere |
| `brand-facts.json` | Absent | Published (Express + Pages), generated counts |
| Collections | 12 | 13 (`best-free-mcp-servers` with ranked top-10 panel) |
| Pages perf gate | Express-only check (CSS false-pass 0 KB) | `perf:pages` on `dist-pages`, enforced in CI |
| CI | Express build only | Blocking `build:pages` + `perf:pages` steps |
| Test suite | 117/132 locally (stale Express 4 + stale `dist/`) | **132/132** after `npm ci` + rebuild |
| Duplicate `lastmod`/counts in docs | `CITATION.cff`/`DEPLOY.md` stale (8,442/92) | Synced (8,458/108); zero `8,442` left in repo docs |

## Shipped

- **P0 code gates:** P0-2 query-noindex parity (Pages middleware), P0-3 visible
  category FAQs + aside removal, P0-4 needs_review option (b), P0-5 WebPage
  schema, P0-6 ownership freeze + verified labelling, P0-7 proof strip +
  decision chips, P0-8 lastmod honesty + AI-training decision, P0-9b Pages
  budgets + CI, P0-10 contrast/touch (P0-9a PARTIAL — see below).
- **P1:** ItemLists + `/about` @graph, `/data` + `/contact`, canonical brand
  descriptions + `brand-facts.json`, ARD-valid ai-catalog, llms-full parity,
  CORS parity, `_redirects`, strict `SITE_URL`, IndexNow (key + script,
  dry-run verified), footer heading/link fixes, About editor surface,
  category intros + `dateModified`, best-free-MCP collection + proof panels,
  report-modal validation/a11y, SearchBar ⌘K/autocomplete, Explore reset
  fix, aria-live counts, refresh banners, touch targets, shared title
  builders, stale-file cleanup.

## Human-required (launch day, Wed 16 Dec 2026)

1. **Unlock (P0-1):** delete Access app `57a99e6e-a8a8-45b2-9e2a-7546a0cd6e33`,
   then run the bot-UA + curl matrix in §11 of the spec.
2. **Consoles (P0-11):** GSC Domain property + sitemap + request-index 10
   priority URLs; Bing import + sitemap; confirm IndexNow submissions
   (`npm run indexnow:submit` after unlock).
3. **GitHub (§7):** About website/description, topics trim, social preview,
   publish release `v1.2.0` with dataset (supersedes ai.studio links in v1.1.0).
4. **Distribution (§10):** Show HN, Product Hunt (separate day), Indie
   Hackers, dev.to — human-in-the-loop only.

## Deferred / partial (documented, not hidden)

- **P0-9a full sharding/Web Worker:** PARTIAL. Shipped: static hover-prefetch
  restricted to route chunks; detail buckets ≤100 KB gz enforced; catalog
  index interim guard (12 MB raw). Remaining: shard `catalog-index.json`
  and/or worker-based parse — P1/P2 follow-up with the guard in place.
- **§6.1.2 `/alternatives/[slug]` template:** not built. Needs its own
  quality-gate pass seeded from real comparison data; rushing it pre-launch
  risks thin programmatic pages.
- **Sticky filter bar (640–1023px) + `clamp()` H1:** deferred polish; mobile
  filter bars and touch targets already meet the P0 minimums.

## Verification (15 Dec 2026, this machine)

`lint` clean · `npm test` **132/132** · `validate:data` pass ·
`build:pages` 8,670 pages / 10,340 files · `perf:pages` pass (entry JS
115.25/150 KB gz; largest route HTML 21.4/25 KB gz, 0 over; buckets
41.29/100) · `perf:check` pass · generated-output spot-checks for schema,
sitemap exclusions, `/data`, ARD shape, brand-facts counts, `_redirects`.

No rankings, indexing, or AI citations are claimed — those are post-launch
outcomes (spec §0 expectation table applies).
