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
| `data/site-facts.json` | Added canonical machine-readable single source of truth for brand identity, launch date, verified counts (`8,459` / `8,265` / `8,431`), endpoints, and privacy guarantees. |
| `src/lib/verification/editorialPolicy.ts` | Updated `EDITORIAL_POLICY.lastReviewed` from `2026-11-25` to `2026-12-14`. |
| `src/lib/server/createApp.ts` | Added explicit `Googlebot`, `Bingbot`, `Applebot`, `Claude-SearchBot`, and `Claude-User` allow blocks to `robots.txt` (keeping `Content-Signal` and zero `Disallow:` lines); enriched `/llms.txt` and `/.well-known/ai-catalog.json` with canonical brand & verification facts. |
| `src/lib/server/htmlMeta.ts` | Upgraded `Organization` JSON-LD (`@id`, square `icon-512.png` `ImageObject` logo, `founder`, `email`, `description`), linked `WebSite.publisher` → `@id`, upgraded `/about` to `AboutPage`, and added `CollectionPage` + `BreadcrumbList` JSON-LD to `/learning` and `/students`. |
| `src/lib/seo/faqs.ts` & `src/lib/seo/collections.ts` | Extracted lightweight shared `HOME_FAQ_ITEMS` and `buildOfferFaqItems` module (`~0.4 KB` gzip) so visible React FAQs and JSON-LD stay 1:1 without bloating `HomePage` JS bundle. |
| `src/pages/HomePage.tsx` | Synced curated stack counts (`8,431+`, `108`, `456`, `1,150+`, `1,098+`, `124+`) and rendered visible `Frequently asked questions` (`HOME_FAQ_ITEMS`) matching homepage `FAQPage` JSON-LD 1:1. |
| `src/pages/OfferDetailPage.tsx` | Added visible `Quick answers about [Tool]` FAQ section (`buildOfferFaqItems`) matching `FAQPage` JSON-LD 1:1, plus a safe-area-aware sticky mobile CTA bar (`Visit official site` + `Save`, `sm:hidden`). |
| `src/pages/AboutPage.tsx` | Added `Brand Facts & Open Data` E-E-A-T section with canonical license, scope, zero-paid-placements policy, and links to `/llms.txt`, `/.well-known/ai-catalog.json`, and `/api/quality-report`. |
| `src/pages/CollectionsIndexPage.tsx`, `src/pages/CollectionDetailPage.tsx`, `src/components/layout/ErrorFallbackPage.tsx` | Hardened low-opacity secondary text and placeholders (`text-ink/60` → `text-ink/80`, `placeholder:text-ink/50` → `placeholder:text-ink/70`) for WCAG 2.2 AA (`>= 4.5:1`) contrast. |
| `src/lib/server/seoAndAiVisibility.test.ts` | Added automated SEO regression test validating OG image `<= 100 KB`, full favicon/manifest presence, `data/site-facts.json` offer count parity, new `robots.txt` bots, and `/learning`, `/students`, `/about` JSON-LD. |
| `README.md` | Synced verification date (`Dec 14, 2026`), test count (`125`), and linked `data/site-facts.json` + `docs/seo/`. |

---

## 2. Critical Invariants for Future Coding Agents

Do **not** break these automated test contracts in `src/lib/server/seoAndAiVisibility.test.ts` and `scripts/perf-check.ts`:

1. **`meta.robots` exact string:** Must stay `'index, follow'` or `'noindex, follow'` (do not append extra tokens to `<meta name="robots">`; snippet hygiene is already clean with zero `nosnippet` tags).
2. **`robots.txt` rules:** Zero `Disallow:` lines; every named `User-agent:` group (and `*`) is `Allow: /`. **No `Content-Signal` lines** — removed 2026-12-17 (commit `68f90be`): the voluntary directive made Lighthouse `robots-txt` fail ("Unknown directive") and no major search engine parses it. Test asserts absence. See DECISIONS.md D3. (This supersedes the earlier Content-Signal invariant.)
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
| P0-6 ownership + verified labelling | `htmlMeta.ts` (`/explore` noindex), `createApp.ts` (sitemap exclusion), `DECISIONS.md` D2/D5, `build-bootstrap.ts` counts | Recount 2026-12-15: 8,459 / 8,265 verified / 194 needs_review / 8,431 no-card — matches `site-facts.json` exactly; llms/ai-catalog emit per-category verified counts + dated `verification` block; llms-full emits all subcategories |
| P0-7 proof strip + chips | `HomePage.tsx`, `scripts/build-bootstrap.ts`, `resources.ts`, `ResourceCard.tsx` | Strip counts generated from bootstrap (`VERIFIED_OFFERS_COUNT` etc.), CTA “Browse free tools” `min-h-[44px]`; card chips (No card / No API key / CORS / Official) from the same predicates as collections |
| P0-8 lastmod honesty + AI policy | `createApp.ts`, `DECISIONS.md` D3/D6 | Sitemap test: `/about` + category hubs carry traceable dates, `/` omits fabricated lastmod, collections = max over `matchesOffer`, paginated omit |
| P0-10 contrast + touch | `SearchBar.tsx`, `HomePage.tsx` dots, `ReportIssueModal.tsx`, `SiteHeader.tsx` | Placeholder `ink/55→/65`, border `/12→/45` (+`/55` focus), dots `/25→/60`, modal placeholder `/45→/70`; above-fold controls ≥44px mobile (search submit/clear, header Saved/GitHub/menu/logo, carousel dots). WCAG minimums: ≥4.5:1 normal / ≥3:1 large/UI |
| P0-3 (cont.) home aside removal | `src/main.tsx` | Home SSR aside is injected outside `#root`; bundle now removes `[data-freestack-ssr-context]` on load so hydrated DOM has no duplicate hidden copy (React home sections/FAQ replace it 1:1) |
| P0-9a prefetch restriction | `src/lib/data/resources.ts` | Static-mode `prefetchOffersQuery` is a no-op: hover/focus prefetch is route-chunk-only; the 10.4 MB catalog index loads once on real navigation. Offer-detail prefetch already uses ≤100 KB hash buckets. **PARTIAL:** full index sharding / Web Worker parse deferred to P1 (see below) |
| P0-9b Pages perf budgets + CI | `scripts/perf-check.ts` (`--pages`), `package.json` (`perf:pages`, `verify:pages`), `.github/workflows/ci.yml` | Real `build:pages` output (8,669 pages, 62s): entry JS 115.51/150 KB gz · CSS 12.94/40 · largest chunk 86.53/250 · largest route HTML 20.2/25 KB gz (0/8,668 over) · largest detail bucket 41.29/100 · catalog-index 10.4 MB raw (interim 12 MB guard). CI now builds Pages + runs `perf:pages` as blocking steps |

**Test status 2026-12-15 (corrected):** `npm run lint` clean; **132/132 tests
pass** after `npm ci` + `npm run build`. The earlier "12 pre-existing
failures" were a stale local environment (Express 4.22.3 in `node_modules`
vs `^5.3.0` in the manifest/lockfile, so the Express-5 `/{*path}` catch-all
never matched and every HTML-route test 404'd) plus a stale `dist/`. CI was
never affected (`npm ci` installs 5.3.0). `npm run build:pages` +
`perf:pages` pass on real output (see P0-9b row).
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

---

## 4. 2026-12-15 (evening) — P1 execution (§6)

| Item | Files | Verification evidence |
| :--- | :--- | :--- |
| §6.2 ItemList + ListItem `url→item` | `htmlMeta.ts` | `mainEntity` ItemList (first-page offers, absolute `/offer/…`) on category/collection/learning/students; test asserts counts, URLs, first item |
| §6.2 `/about` @graph | `htmlMeta.ts` | AboutPage + BreadcrumbList + Organization `@id` graph; test asserts node types + `@id` |
| §6.2 `/data` Dataset page | `DataPage.tsx`, `App.tsx`, `htmlMeta.ts`, `createApp.ts` (sitemap + `/data` guard exemption), `build-pages.ts`, `ssrSnapshot.ts`, `routePrefetch.ts` | Dataset JSON-LD with AGPL + 3 distributions; snapshot test; sitemap contains `/data`; generated HTML spot-check |
| §6.2 `/contact` page | `ContactPage.tsx`, same wiring | ContactPage JSON-LD with support/legal/security contactPoints; snapshot test |
| §6.3 canonical descriptions | `site-facts.json`, `brandDescription.ts`, `faqs.ts`, `htmlMeta.ts`, `createApp.ts`, `package.json` | Test: llms/ai-catalog/Organization/Home-FAQ + `package.json` description all equal `siteFacts.brand.shortDescription` verbatim |
| §6.3/§6.4 `brand-facts.json` | `createApp.ts` (generator + route + guard allowlist), `build-pages.ts` (emitter, `_headers`, requiredOutputs) | Fetch test: descriptions match site-facts, generated counts; generated file spot-check (8,459/8,265/194/8,431/11/13) |
| §6.4 ARD fix | `createApp.ts`, `htmlMeta.ts` | `ai-catalog.json` is now ARD 1.0 (`specVersion`, `urn:air:<host>:catalog`, entry `data` payload, no top-level `collections`); `ard.json` aliases it; `<link rel="ai-catalog">`; ARD-shape + catalog tests pass |
| §6.4 llms-full parity + CORS | `createApp.ts`, `build-pages.ts` | Long description + verification block prepended; subcategories Markdown-linked, all emitted; ACAO `*` on llms/llms-full/ai-catalog/security.txt (Express + Pages `_headers`) |
| §6.6 `_redirects` + strict SITE_URL | `build-pages.ts` | Generated `_redirects` (`/index.html / 301`, 11× category page/1→hub) in requiredOutputs; `validateSiteUrl(..., strict)` when `SITE_URL` set; generated-file spot-check |
| §6.6 IndexNow | `public/<key>.txt`, `scripts/submit-indexnow.ts`, `package.json` | Dry-run: 8,466 canonical locs from sitemap (8,663 − 194 needs_review − `/explore`), key discovery self-validates. Live submit runs post-unlock (human/CI) |
| §6.2 footer H2 + links | `SiteFooter.tsx` | 4 column `<h2>`→`<p>`; Open Dataset/Contact/GitHub links; render test asserts no `<h2>` in footer |
| §6.2 About editor/methodology | `AboutPage.tsx` | Editor name/role/GitHub + review cadence visible; cadence/corrections paragraph added |
| §6.2 category intros + last-updated | `collections.ts` (`buildCategoryIntro`), `offerCatalogIndex.ts` (`lastVerifiedAt`), `CategoryDetailPage.tsx`, `ssrSnapshot.ts`, `htmlMeta.ts` | Test: every category intro 120–180 words; schema `dateModified` = max `last_verified_at`; snapshot carries same intro text |
| §6.1 best-free-mcp-servers | `collections.ts` (13th), `CollectionDetailPage.tsx` (top-10 panel), `site-facts.json`, `HomePage.tsx`, `htmlMeta.ts` | Gate check: 5,000 verified MCP matches, title 40 chars, desc 156, snapshot 1,738 words/1 H1. Panel lists card rule + verified date from catalog data (no fabricated install commands — no such field exists) |
| §6.1.3 proof panels | `CollectionDetailPage.tsx` | no-key/CORS: live `fetch()` snippet from first matching offer's official URL; free-llm: top-5 limit table from `free_limits` data |
| §6.5 ReportIssueModal | `reportIssue.ts` (`validateReportDetails`), `ReportIssueModal.tsx` | Per-category minimums block placeholder submissions (unit-tested); inline error + `aria-invalid`/`aria-describedby`, char counter (no silent truncation), focus textarea + trap + return-focus, visible clipboard-failure message |
| §6.5 Search | `SearchBar.tsx`, `HomePage.tsx`, `ExplorePage.tsx` | Suggestions on Home; top-5 filtered autocomplete + aria-live; ⌘K/Ctrl+K focus; home-clear stays home; Explore reset is mode-aware (`/search` no longer teleports to `/explore`) + draft reset; aria-live result counts; refresh-failure banners (Explore + Collection) |
| §6.5/§6.6 touch | `ResourceCard.tsx`, `OfferDetailPage.tsx`, `SearchBar.tsx`, `ReportIssueModal.tsx` | Card actions ≥44px mobile; offer sticky CTA 42→48px; modal close/suggestion chips raised; home subhead 13→15px mobile |
| §6.7 title parity | `src/lib/seo/titles.ts`, `htmlMeta.ts`, `App.tsx` | `buildOfferTitle`/`buildCategoryTitle` extracted to one shared module; parity test vs SSR titles. `metadata.json` (AI-Studio leftover, unreferenced) deleted |

**Final gate 2026-12-15:** `npm run lint` clean · **`npm test` 132/132** ·
`validate:data` pass (8,459 files; 8,265 verified / 194 needs_review) ·
`build:pages` 8,670 pages · `perf:pages` + `perf:check` pass (entry JS
115.25/150 KB gz, route HTML max 21.4/25 KB gz, 0 over).

**Addendum 2026-12-15 (post-PR #21):** upstream merge `e8241b4` removed the
`/data` and `/contact` pages, IndexNow script/key, shared `titles.ts`,
`brandDescription.ts`, `DECISIONS.md`/`FINAL-REPORT.md`, and the P0-7 home
proof strip. Launch-day re-audit found no dead `/data`/`/contact` links left
behind; the proof strip + CTA (P0-7 launch gate) was restored. ARD-shaped
ai-catalog, `brand-facts.json`, `_redirects`, ItemLists, category intros,
and the 13th collection all survived the merge.

**Not yet done (honest list):** P0-9a full catalog-index sharding / Web
Worker parse (P1 remainder; interim guards shipped) · §6.1.2
`/alternatives/[slug]` template (deliberately not rushed; needs its own
quality-gate pass) · sticky filter bar extension to 640–1023px + `clamp()`
H1 sizing (deferred polish) · P0-1 unlock + P0-11 consoles (human, launch
day) · §7 GitHub About/topics/social-preview/release `v1.2.0` (human) ·
§10 outreach (human) · IndexNow live submission (post-unlock command ready).

---

## 5b. 2026-12-17 (2) — SERP site name + favicon legibility

Owner screenshot (`free stack` query): thefreestack.com ranked #4 showing
domain-as-name + near-invisible white/light favicon, while freestack.co.uk
shows name "FreeStack" with that name occupied.

| Item | Files | Verification evidence |
| :--- | :--- | :--- |
| Site-name fallback | `htmlMeta.ts` (home WebSite node), `seoAndAiVisibility.test.ts` | All name signals already = "FreeStack" (WebSite `name`, `og:site_name`, title — verified live in served HTML). Per Google's site-names docs, Google won't assign one global site name to two sites, so it fell back to the domain. Owner then set the preferred name itself to the distinct **"the Freestack"** (2026-12-17): `WebSite.name = "the Freestack"`, `alternateName: ["FreeStack", "FreeStack Directory", "thefreestack.com"]`, and `og:site_name` aligned to "the Freestack" (htmlMeta fallback + index.html) per Google's consistency guidance. Test asserts name + alternateName + og:site_name. Effect after deploy + recrawl: **days–weeks**; Google may still prefer "FreeStack" if brand signals overtake — not guaranteed/controllable. |
| Favicon legibility | `public/favicon.svg`, `favicon.ico`, `favicon-32x32.png`, `favicon-48x48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` (regenerated via PIL from the SVG geometry) | Same stacked-bars geometry/white background, bars now solid brand ink `#101014` (midnight-mouth), height 7.5→8, gradients + white shine + light border removed (washed out at ~16px SERP size). Sizes: 512 52,874→21,272 B; ico 3,766 B. Previewed at 16/32/48px in a SERP-style circle — bars clearly legible. SSR header/footer `<img src="/favicon.svg">` inherits the dark mark. Tests 140/140 + lint pass. Deploy (push to `main`) + GSC Request Indexing on `/` refreshes Google's favicon cache. |

## 5. 2026-12-17 — Post-launch re-audit + edge query-noindex (see FINAL-REPORT.md)

Site live since 2026-12-16 14:30 IST (Access lock deleted — verified Cloudflare API).
Baseline: lint clean, **140/140 tests**, validate:data 8,463 / 8,268 verified / 195 needs_review.

| Item | Files / system | Verification evidence |
| :--- | :--- | :--- |
| P0-2 prod gap found + fixed | Cloudflare zone rule `freestack_query_noindex` (`b273ae92…`); `docs/seo/DECISIONS.md` D4 | Live: `_routes.json` excludes `/*` from Functions (Workers Free quota), so middleware header never fired in prod. Transform rule sets `X-Robots-Tag: noindex, follow` for apex+query (excl. assets). Verified: `/explore?category=mcp`, `/category/mcp?sort=name`, `/?q=…` → 200+header; plain `/explore` → no header (meta noindex). 404 header accepted absent (404.html meta noindex verified live). |
| Bing daily slice | `docs/seo/bing-url-submissions.txt` | `npm run submit:bing`: 100 URLs validated+accepted HTTP 200; daily 100→0, monthly 1,500→1,400; 8,276 pending. |
| `metadata.json` deleted | repo root | AI-Studio leftover re-added by `899d9c8`; `git grep` = no code references. |
| Docs truth-up | `DECISIONS.md` (recreated), `FINAL-REPORT.md` (new), invariant #2 above, `LAUNCH-CHECKLIST.md`, `COMPETITOR-RESEARCH.md` addendum | DECISIONS/FINAL-REPORT were deleted by owner commit `899d9c8` while docs still referenced them; §2 invariant corrected (Content-Signal removed); checklist no longer lists noindex `/explore` for indexing requests. |
| GitHub About drift | manual (no MCP update tool) | API: homepage ✓ thefreestack.com, 20 topics ✓, 9★/6 forks, description says "8,266 verified" (current 8,268) — exact text to paste is in FINAL-REPORT manual list. |

**Not done (unchanged):** `/data` + `/contact` (owner-removed, D5 — do not
restore without approval) · alternatives template · catalog-index sharding ·
GSC property confirmation (DNS TXT present since 2026-12-16; no GSC API
credentials in this environment) · release v1.2.0 · outreach · analytics
decision · drift baseline.
