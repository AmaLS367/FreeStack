# FreeStack — Search Visibility Implementation Report (Agent Handoff)

- **Completed Date:** 2026-12-14
- **Purpose:** Concise, exact engineering record of all SEO, GEO, AEO, AIO, SXO, and accessibility upgrades so any future engineer or AI coding agent understands what changed and which test invariants must be preserved.

---

## 1. Files Created or Updated

| File | Change Summary |
| :--- | :--- |
| `public/og-image.png` | Compressed `1200×630` Open Graph image from `171,684` bytes (`168 KB`) to **`84,421` bytes (`82.4 KB`)** (`<= 100 KB`). |
| `public/favicon.ico`, `favicon-32x32.png`, `favicon-48x48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Replaced renamed-PNG `.ico` with true multi-resolution ICO (`16/32/48`) and generated full PNG icon suite (`32`, `48`, `180`, `192`, `512`). |
| `public/manifest.webmanifest` | Created Web App Manifest referencing `/icon-192.png` and `/icon-512.png`. |
| `index.html` | Fixed icon `<link>` tags (`favicon.ico`, `favicon.svg`, `32x32`, `48x48`, `180x180` PNG `apple-touch-icon`, `manifest.webmanifest`). |
| `data/site-facts.json` | Added canonical machine-readable single source of truth for brand identity, launch date, verified counts (`8,458` / `8,262` / `8,430`), endpoints, and privacy guarantees. |
| `src/lib/verification/editorialPolicy.ts` | Updated `EDITORIAL_POLICY.lastReviewed` from `2026-11-25` to `2026-12-14`. |
| `src/lib/server/createApp.ts` | Added explicit `Googlebot`, `Bingbot`, `Applebot`, `Claude-SearchBot`, and `Claude-User` allow blocks to `robots.txt` (keeping `Content-Signal` and zero `Disallow:` lines); enriched `/llms.txt` and `/.well-known/ai-catalog.json` with canonical brand & verification facts. |
| `src/lib/server/htmlMeta.ts` | Upgraded `Organization` JSON-LD (`@id`, square `icon-512.png` `ImageObject` logo, `founder`, `email`, `description`), linked `WebSite.publisher` → `@id`, upgraded `/about` to `AboutPage`, and added `CollectionPage` + `BreadcrumbList` JSON-LD to `/learning` and `/students`. |
| `src/lib/seo/faqs.ts` & `src/lib/seo/collections.ts` | Extracted lightweight shared `HOME_FAQ_ITEMS` and `buildOfferFaqItems` module (`~0.4 KB` gzip) so visible React FAQs and JSON-LD stay 1:1 without bloating `HomePage` JS bundle. |
| `src/pages/HomePage.tsx` | Synced curated stack counts (`8,430+`, `108`, `456`, `1,150+`, `1,098+`, `124+`) and rendered visible `Frequently asked questions` (`HOME_FAQ_ITEMS`) matching homepage `FAQPage` JSON-LD 1:1. |
| `src/pages/OfferDetailPage.tsx` | Added visible `Quick answers about [Tool]` FAQ section (`buildOfferFaqItems`) matching `FAQPage` JSON-LD 1:1, plus a safe-area-aware sticky mobile CTA bar (`Visit official site` + `Save`, `sm:hidden`). |
| `src/pages/AboutPage.tsx` | Added `Brand Facts & Open Data` E-E-A-T section with canonical license, scope, zero-paid-placements policy, and links to `/llms.txt`, `/.well-known/ai-catalog.json`, and `/api/quality-report`. |
| `src/pages/CollectionsIndexPage.tsx`, `src/pages/CollectionDetailPage.tsx`, `src/components/layout/ErrorFallbackPage.tsx` | Hardened low-opacity secondary text and placeholders (`text-ink/60` → `text-ink/80`, `placeholder:text-ink/50` → `placeholder:text-ink/70`) for WCAG 2.2 AA (`>= 4.5:1`) contrast. |
| `src/lib/server/seoAndAiVisibility.test.ts` | Added automated SEO regression test validating OG image `<= 100 KB`, full favicon/manifest presence, `data/site-facts.json` offer count parity, new `robots.txt` bots, and `/learning`, `/students`, `/about` JSON-LD. |
| `README.md` | Synced verification date (`Dec 14, 2026`), test count (`125`), and linked `data/site-facts.json` + `docs/seo/`. |

---

## 2. Critical Invariants for Future Coding Agents

Do **not** break these automated test contracts in `src/lib/server/seoAndAiVisibility.test.ts` and `scripts/perf-check.ts`:

1. **`meta.robots` exact string:** Must stay `'index, follow'` or `'noindex, follow'` (do not append extra tokens to `<meta name="robots">`; snippet hygiene is already clean with zero `nosnippet` tags).
2. **`robots.txt` rules:** Zero `Disallow:` lines; every named `User-agent:` group (and `*`) must repeat `Content-Signal: search=yes, ai-input=yes, ai-train=no`.
3. **Homepage H1 & subcopy:** Must render `'Find more. Spend less. Build anything.'` once and include `'Discover verified free AI models, MCP servers, APIs'`.
4. **No `SearchAction` in `WebSite` JSON-LD:** Explicitly asserted absent so `/search` (`noindex`) is never promoted as a sitelinks search box target.
5. **Performance & Cloudflare Pages limits:** First-load JS `<= 150 KB` gzip, fonts `<= 100 KB`, logos `<= 5 KB`, `og-image.png <= 100 KB`, `dist-pages/` total files `< 20,000`.
6. **Zero PII / personal email:** Never commit personal Gmail addresses; use `support@thefreestack.com`, `legal@thefreestack.com`, or `security@thefreestack.com`.

---

## 3. 2026-12-15 — Search Visibility Master Spec execution (P0 code items)

Spec: `FREESTACK-SEARCH-VISIBILITY-SPEC.md` (merged 15 Dec 2026). Decisions:
`docs/seo/DECISIONS.md`. Human-gated items (P0-1 unlock, P0-11 consoles,
§7 GitHub, §10 outreach) remain manual — see FINAL-REPORT once complete.

| Item | Files | Verification evidence |
| :--- | :--- | :--- |
| P0-2 query-noindex parity | `functions/_middleware.js` | Unit test: 200 + query string → `X-Robots-Tag: noindex, follow`; 404 behaviour unchanged. Post-unlock: `curl -I "https://thefreestack.com/explore?category=mcp"` |
| P0-3 category FAQ visible | `src/pages/CategoryDetailPage.tsx`, `offerCatalogIndex.ts` (`noCardCount` facet) | FAQs rendered 1:1 from `buildCategoryFaqItems` (hub page only); visible counts line replaces sr-only H1 suffix; sr-only results H2 before grid |
| P0-4 needs_review policy (option b) | `createApp.ts` (sitemap allowlist), `htmlMeta.ts` (noindex, no FAQ schema) | Test: needs_review slug absent from sitemap; offer meta `noindex, follow`, no `FAQPage` |
| P0-5 offer schema | `htmlMeta.ts` | `SoftwareApplication`/`Offer` node + category map removed → `WebPage` + provider `Organization` (`links.official/pricing/documentation`); test asserts absence/presence; `/explore` `numberOfItems` = category count; descriptions enriched from top limit + card fact, no stock CTA suffix |
| P0-6 ownership + verified labelling | `htmlMeta.ts` (`/explore` noindex), `createApp.ts` (sitemap exclusion), `DECISIONS.md` D2/D5, `build-bootstrap.ts` counts | Recount 2026-12-15: 8,458 / 8,262 verified / 196 needs_review / 8,430 no-card — matches `site-facts.json` exactly; llms/ai-catalog emit per-category verified counts + dated `verification` block; llms-full emits all subcategories |
| P0-7 proof strip + chips | `HomePage.tsx`, `scripts/build-bootstrap.ts`, `resources.ts`, `ResourceCard.tsx` | Strip counts generated from bootstrap (`VERIFIED_OFFERS_COUNT` etc.), CTA “Browse free tools” `min-h-[44px]`; card chips (No card / No API key / CORS / Official) from the same predicates as collections |
| P0-8 lastmod honesty + AI policy | `createApp.ts`, `DECISIONS.md` D3/D6 | Sitemap test: `/about` + category hubs carry traceable dates, `/` omits fabricated lastmod, collections = max over `matchesOffer`, paginated omit |
| P0-10 contrast + touch | `SearchBar.tsx`, `HomePage.tsx` dots, `ReportIssueModal.tsx`, `SiteHeader.tsx` | Placeholder `ink/55→/65`, border `/12→/45` (+`/55` focus), dots `/25→/60`, modal placeholder `/45→/70`; above-fold controls ≥44px mobile (search submit/clear, header Saved/GitHub/menu/logo, carousel dots). WCAG minimums: ≥4.5:1 normal / ≥3:1 large/UI |
| P0-3 (cont.) home aside removal | `src/main.tsx` | Home SSR aside is injected outside `#root`; bundle now removes `[data-freestack-ssr-context]` on load so hydrated DOM has no duplicate hidden copy (React home sections/FAQ replace it 1:1) |
| P0-9a prefetch restriction | `src/lib/data/resources.ts` | Static-mode `prefetchOffersQuery` is a no-op: hover/focus prefetch is route-chunk-only; the 10.4 MB catalog index loads once on real navigation. Offer-detail prefetch already uses ≤100 KB hash buckets. **PARTIAL:** full index sharding / Web Worker parse deferred to P1 (see below) |
| P0-9b Pages perf budgets + CI | `scripts/perf-check.ts` (`--pages`), `package.json` (`perf:pages`, `verify:pages`), `.github/workflows/ci.yml` | Real `build:pages` output (8,667 pages, 62s): entry JS 115.51/150 KB gz · CSS 12.94/40 · largest chunk 86.53/250 · largest route HTML 20.2/25 KB gz (0/8,668 over) · largest detail bucket 41.29/100 · catalog-index 10.4 MB raw (interim 12 MB guard). CI now builds Pages + runs `perf:pages` as blocking steps |

**Test status 2026-12-15:** `npm run lint` clean. Targeted SEO tests
(lastmod honesty, needs_review noindex/schema, Pages middleware query-noindex)
pass. `seoAndAiVisibility.test.ts` has **12 pre-existing failures** on a clean
checkout (stale `dist/` HTML-route integration tests; verified by stashing all
spec changes and re-running: 24 pass / 12 fail baseline vs 24 pass / 12+1 fail
before the lastmod test correction). `npm run build:pages` + `perf:pages`
pass on real output (see P0-9b row). Full `npm run verify` (Express build)
still required before deploy.
**Generated-output spot-checks (2026-12-15, `dist-pages/`):** verified offer →
`index, follow` + FAQPage + WebPage, no `SoftwareApplication`; needs_review
offer → `noindex, follow`, no FAQPage; sitemap excludes needs_review slug and
`/explore`, `/` carries no lastmod, `/about` carries `2026-12-14`; category
SSR snapshot contains the 3 FAQ Q&As (same builder as JSON-LD + React);
`/explore` meta `noindex, follow`; home proof strip + CTA present in HTML.
Known intentional diff: SSR category H1 keeps the “{count} Free & Verified
Options” suffix for non-rendering crawlers (guarded by test); hydrated React
H1 is name-only with the counts as a visible line beneath it.
**Not yet done:** P0-9a full sharding/Web Worker (P1), P0-1/P0-11
(unlock + consoles, human-gated), P1 items (§6), §7 GitHub (human).
