# FreeStack — Phase 0 Technical SEO & Data Quality Gap Analysis

- **Repo / Site:** `aniketkolse/FreeStack` · `https://thefreestack.com`
- **Audit date:** 2026-12-20
- **Mode:** Phase 0 (strictly read-only; no source code, schema, data, or `docs/seo/AUDIT-REPORT.md` modified)
- **Catalog snapshot:** `8,468` total offers · `8,272` `verified` (`97.7%`) · `196` `needs_review` · `8,437` `card_required: not_required` · `27` `required` · `4` `unknown`
- **Environment notes:**
  - Sandbox has **no `.git` directory** (`GIT=NO`). Steps requiring git commit history (true per-file `lastmod`, git-diff changelog, historical trend report v2) must be run from the owner's git clone or GitHub Actions.
  - Sandbox runtime is **Node `v22.24.0`**, while `package.json` declares `"engines": { "node": ">=24.0.0" }`.
  - `npm ci` was **not** run because `node_modules` is already populated in the container; `npm run verify`, `npm run check:internal-links`, and `SITE_URL=https://thefreestack.com npm run build:pages` all passed (exit `0`).

---

## 1. Release Gate & Build Verification

| Check | Result | Measured output |
| :--- | :--- | :--- |
| `npm run verify` | PASS | Exited `0`; Home first-load JS **`129.57 KB` / `150 KB` gzip**; Total CSS `0 KB` (inlined); Largest chunk `129.57 KB` (`index-9BQoNDne.js`); Home data payload `2.9 KB` gzip; Critical fonts `73.83 KB` raw woff2; Max logo `4,987 B` (`0` over `5 KB`) |
| `npm run check:internal-links` | PASS | **`8,468 / 8,468`** offer pages have ≥ 1 internal inlink in SSR HTML (`0` orphans) |
| `SITE_URL=https://thefreestack.com npm run build:pages` | PASS (`55.5s`) | **`8,721`** pre-rendered HTML pages · `200` detail shards · **`10,951 / 20,000`** total files · Largest file **`10.42 MB`** (`_data/catalog-index.json`) / `25.00 MB` limit · Total output **`372.9 MB`** · Sitemap single-origin check passed (**`8,520` URLs** on `https://thefreestack.com`) |

---

## 2. Confirmation of "Already Built" Surfaces

| Surface | Status | Evidence |
| :--- | :--- | :--- |
| `llms.txt` + `llms-full.txt` | Working | Generated in `dist-pages/llms.txt` & `llms-full.txt` via `createApp.ts` |
| `Content-Signal` in `robots.txt` | **REGRESSION vs prompt** | **Absent** in both `dist-pages/robots.txt` and live `https://thefreestack.com/robots.txt`. `src/lib/server/createApp.ts:649-657` explicitly notes it was removed again on `2026-12-20` (owner decision) after `DECISIONS.md` had logged removal on `2026-12-17` and re-addition on `2026-12-19`. |
| Markdown negotiation (`Accept: text/markdown`) | Working (GET only) | Live `GET https://thefreestack.com/offer/supabase-free-plan` with `Accept: text/markdown` returned YAML frontmatter + Markdown. (`HEAD` returns HTML because `functions/_middleware.js:87` requires `request.method === 'GET'`.) |
| RFC 9727 API catalog + OpenAPI + discovery `.well-known/*` | Working | Present in `dist-pages/.well-known/` (`api-catalog`, `openapi.json`, `ai-catalog.json`, `ard.json`, `brand-facts.json`, `oauth-protected-resource`, `security.txt`); live apex HTML emits `Link:` header pointing to `api-catalog`, `service-desc`, `service-doc`, `describedby`. |
| MCP Server Card + public search endpoint | Working | `server.json` & `dist-pages/.well-known/mcp/server-card.json` (`com.thefreestack/catalog-search`, Cloudflare AI Search endpoint `https://bb93fc7c-4327-4571-92a8-924240e4b936.search.ai.cloudflare.com/mcp`). |
| Agent Skills index | Working | `dist-pages/.well-known/agent-skills/index.json` + `freestack-catalog-search/SKILL.md` (with SHA-256 digest computed from exact bytes). |
| `/changelog` + `/changelog.xml` | Working (date-clustered) | `dist-pages/changelog.xml` has `50` items. Because `8,220` offers share `2026-12-10`, bulk re-check collapsing is triggered on `/changelog`. |
| `/alternatives`, `/compare`, `/stacks`, `/badge`, `/submit`, `/reports/free-tier-state-2026` | Working | All pre-rendered flat HTML (`20` alternative files, `10` compare, `4` stacks, `4` badges, `1` report). |
| `/api/quality-report` | Working | Emitted statically at `dist-pages/api/quality-report` (`totalOffers: 8468`, plus `verifiedCount`, `needsReviewCount`, `totalEvidenceSources`, `totalEvidenceClaims`, `highConfidenceClaims`, `latestVerificationDate`, etc.). |
| Split sitemaps | Working | `sitemap.xml` index → `pages.xml` (`248` URLs, `19.7 KB`), `offers-mcp.xml` (`5,004` URLs, `552.6 KB`), `offers-apis.xml` (`2,231` URLs, `244.1 KB`), `offers-rest.xml` (`1,037` URLs, `117.5 KB`). Total: `8,520` URLs. |
| `FAQPage` + `BreadcrumbList` JSON-LD | Working (but FAQ text bugged!) | Emitted on Home, Categories (p1), Collections, Alternatives, Compare, Stacks, and Verified Offers — **but affected by Gap #2**. |
| `CITATION.cff` | **Stale counts** | Contains `8,463` / `8,268` / `195` / `5,000` / `2,424` / `1,150` / `1,098` (actual: `8,468` / `8,272` / `196` / `5,004` / `2,426` / `1,151` / `1,099`). Author is `"FreeStack Team"`. |
| `functions/_middleware.js` vs docs | **Doc drift** | `DEPLOY.md` and `DECISIONS.md` D4 claim `_routes.json` excludes `/*`, but **actual `scripts/build-pages.ts:608-665` and `dist-pages/_routes.json` set `include: ["/*"]`** with asset/doc exclusions, and live `Link:` + `Vary: Accept` + Markdown response prove the middleware **is running in production** (project set to `fail_open=true`). |

---

## 3. Verification of the 9 Known Gaps

| # | Gap | Verdict | Exact file & line / root cause | Measured impact |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Duplicate pages on `freestack.ai.studio` | **Mitigated / 404 live now** (historical/cache risk) | `src/lib/server/createApp.ts:560-568,1308-1328` and `functions/_middleware.js:30-42,268-287` both include `freestack.ai.studio` & `www.freestack.ai.studio` in `NON_CANONICAL_PRODUCTION_HOSTS` and issue `301` to `https://thefreestack.com` when served by this app. Live check on `2026-12-20`: both `https://freestack.ai.studio/` and `https://freestack.ai.studio/offer/supabase-free-plan` returned **`HTTP/2 404` (`content-length: 272`)** — the AI Studio host is currently serving a 404 rather than a 301 redirect or 200 duplicate. | `0` live 200 duplicates observed today; however, no 301 redirect passes equity from old indexed `freestack.ai.studio` URLs if Google still has them cached. |
| 2 | Offer FAQ `"Is X free without a credit card?"` answers `"No."` then says no card is required | **CONFIRMED (Critical)** | `src/lib/seo/faqs.ts:152-196` — single shared generator (`buildOfferFaqItems`) feeds **both** visible DOM FAQ (`OfferDetailPage.tsx`, `ssrSnapshot.ts:474`) and `FAQPage` JSON-LD (`htmlMeta.ts:108`). Question asks *"Is X free **without** a credit card?"* (expected `"Yes."`), but line 157 answers **`"No. ${name} does not require a credit or debit card..."`**. Same inverted polarity on line 159 for `required` (`"Yes."` when expected `"No."`). | **`8,464 / 8,468`** offers (`99.95%`) inverted: **`8,437`** `not_required` start with `"No."`, **`27`** `required` start with `"Yes."` (**`8,269 / 8,272`** indexed verified offers). |
| 3 | `"More verified free resources"` on offer pages are alphabetical neighbours | **CONFIRMED** | `src/lib/server/ssrSnapshot.ts:394-412` (`renderCatalogRing`) hashes `slug` into `ctx.offers` and grabs **`24` consecutive items** from the catalog array (which is loaded alphabetically by slug/file), giving NVIDIA NIM → `Genderize.io`, `GeneradorDNI`, `GENESIS`, `Genieacs MCP`, and Supabase → `ip-api`, `IP-API.io`, `ip-fast.com`. Even the 6-item `related` block in `renderOfferSnapshot` (`ssrSnapshot.ts:416-426`) uses `hashSlug % sameCategory.length` consecutive slices rather than subcategory/tag similarity (contrast with client `offerCatalogIndex.ts:589-606`, which sorts by same subcategory + featured). Purpose is `check:internal-links` zero-orphan coverage. | **`8,468`** offer pages emit 24 arbitrary adjacent-slug links in SSR HTML (plus 6 hash-sliced same-category links). |
| 4 | Offer descriptions truncated with `…`, `"— Rules \| FreeStack"` titles, shared OG images | **CONFIRMED** | `src/lib/seo/faqs.ts:10-17` (`clampText`) slices at `lastSpace` and appends `…`. `htmlMeta.ts:50` clamps to `155` chars. `src/lib/seo/faqs.ts:63-102` (`buildOfferTitle`) falls back to `` `${base} — Rules | FreeStack` `` (line 72) when name contains `"free"` and longer suffixes exceed 60 chars; takes only `offerName` (no quota/card/year). `htmlMeta.ts:63` assigns category-level `/og/category/<slug>.png` to all offers; collections (`htmlMeta.ts:779-833`) and `/reports/free-tier-state-2026` inherit default `/og-image.png`. | **`5,029 / 8,468` (`59.4%`)** offer descriptions >155 chars clamped with `…` (`other`: `848`, `mcp`: `3,982`, `public-api`: `99`, `ai-ml`: `100`). **`42`** titles use `"— Rules \| FreeStack"` (`35` other, `7` ai-ml). **`194`** titles exceed 60 chars (`189` other, `3` ai-ml, `2` public-api). `11` category OG PNGs (`83.8–96.9 KB`) + `1` default `og-image.png` (`71.4 KB`). |
| 5 | Collection `free-llm-apis`: promises RPM/TPM, renders ~24 of `88`, mixes non-LLM tools | **CONFIRMED** | `src/lib/seo/collections.ts:173-220`: `heroSummary` promises *"exact RPM/TPM rate limits and context windows"*, yet `matchesOffer` includes **all** `ai-ml` + `not_required` + `ai_model \| api`. `scripts/build-pages.ts:467` and `ssrSnapshot.ts:508` cap SSR output to **`24`** offers (`limit: 24, offset: 0`) with **no pagination links** to the remaining `64` items. Client `CollectionDetailPage.tsx:54` also loads 24 initially with JS-only "Load more" (and its glance table at lines 224-277 shows only top `5` items with `free_limits[0]` — 1 line per item). Also contains hardcoded stale counts in `collections.ts` (e.g., `"450+"` vs `451` tagged official MCP; `"1,000+"`, `"990+"`, `"2,500+"`, `"1,500+"`). | **`88`** matches: `23` Vision, `19` Text & Reasoning, `13` Inference APIs, `11` Code/Agentic, **`8` Audio & Speech**, **`7` Image & Video Gen**, **`6` Embeddings & Rerankers**, `1` AI Models & LLMs (`21` pure non-LLM = **`23.9%`**). Top-10 rendered list includes **ElevenLabs (TTS)** (#9) and **Voyage AI (Embeddings)** (#10). Only **`47 / 88` (`53.4%`)** carry RPM/TPM/RPD limits (`88 / 88` have context info/tags). **`64 / 88`** omitted from SSR HTML. |
| 6 | ~88% of listings (MCP + public APIs) are short templated pages — thin/index-bloat risk | **CONFIRMED** | `mcp` (`5,004`) + `apis-integrations` (`2,426`) = **`7,430 / 8,468` (`87.7%`)**. Both are rendered with the same full offer template and submitted in `offers-mcp.xml` (`5,004`) and `offers-apis.xml` (`2,231`). See Section 7 for exact field sparsity, numeric-limit sparsity, and duplicate/templated descriptions. | `mcp`: only **`8 / 5,004` (`0.16%`)** have numeric limits and **`5`** have `links.pricing`. `public-api`: only **`9 / 2,426` (`0.37%`)** have numeric limits, **`5`** have `links.pricing`, **`426`** match thin-page criteria (`!pricing && desc<120 && limits<=1 && claims<=1`), and **`25`** share exact duplicate descriptions (`10` groups). |
| 7 | `"Verified"` mixes evidence types; missing structured fields | **CONFIRMED** | `schema/offer.schema.json` has **no** `evidence_type`, `phone_verification`, `id_kyc`, `waitlist`, `commercial_use`, `end_date`, `region_limits`, `rpm`/`rpd`/`tpm`/`tpd`, `context`, or `last_changed`. Per-source `source_type` mixes `official_pricing`, `official_docs`, `student_page`, `official_repo`, plus **non-enum values appearing in data**: `github_repo` (`121`) and `pricing_page` (`93`) in `other`. `OfferDetailPage.tsx` shows a single `"Verified"` badge without distinguishing pricing-doc verification vs GitHub-repo-only verification. | **`4,968 / 5,004` (`99.3%`)** of MCP listings have **only `official_repo` (GitHub)** sources (`2` have `official_pricing`, `36` `official_docs`). **`303 / 2,426` (`12.5%`)** of public APIs and **`12 / 108` (`11.1%`)** of AI/ML have only `official_repo`. **`8,220 / 8,468` (`97.1%`)** share the single bulk `last_verified_at` date `2026-12-10` (only `12` distinct dates total). |
| 8 | 2026 report only counts catalog; git change history unused | **CONFIRMED** (+ sandbox blocker) | `src/pages/StateReportPage.tsx` computes only live snapshot totals (`TOTAL_OFFERS_COUNT`, `VERIFIED_OFFERS_COUNT`, `NO_CREDIT_CARD_OFFERS_COUNT`, category counts, `siteFacts.catalogMetrics.trialOnlyOffers`). Zero longitudinal/time-series/change-history data is used. SSR HTML `<main>` is only `3,155` chars (`10.5 KB` total page). | Snapshot-only report. **Blocker in sandbox:** `.git` directory is absent (`GIT=NO`), so git-history analysis must run in the owner's git clone or CI. |
| 9 | No visible maintainer identity (footer says `"FreeStack Team"`) | **CONFIRMED (Intentional tension)** | `src/lib/verification/editorialPolicy.ts:6,14-16` sets `editor.name: 'FreeStack Team'` and `profileUrl: 'https://github.com/aniketkolse/FreeStack'`. `CITATION.cff` also uses `"FreeStack Team"`. Note: the owner previously explicitly requested removing `"Aniket Kolse"` from public UI/policy pages in favor of `"FreeStack Team"`. Meanwhile `package.json:4` still has `"author": "Aniket Kolse"`. | E-E-A-T tension: anonymous `"FreeStack Team"` satisfies the owner's privacy preference but weakens named-author/editor accountability signals for search engines and AI citation. |

### Bonus Findings Discovered During Phase 0 (Not in the Original 9 Gaps)

1. **Private/internal assets bundled in `dist-pages/assets/aistudio/` (`4.0 MB`, `22` files):** `public/assets/aistudio/` contains user screenshots and audit PDFs — including `Semrush-Site_Audit__Full_Report-thefreestack_com-19th_Dec_2026_3addc2be.pdf` (`1.26 MB`, 2nd largest file in the entire Cloudflare Pages deploy!) and `Web_analytics___FreeStack___Cloudflare_*.pdf` (`0.56 MB`, `0.42 MB`, etc.). These are copied verbatim into `dist-pages/` and publicly accessible on production unless excluded or deleted.
2. **Stale counts & drifted docs:**
   - `CITATION.cff` reports `8,463` / `8,268` / `195` (actual: `8,468` / `8,272` / `196`).
   - `DEPLOY.md` and `DECISIONS.md` D4 still say `_routes.json` excludes `/*`, contradicting `scripts/build-pages.ts` and live production headers.
   - `PERF.md` says `7,881` offers / `~76 KB` JS (actual: `8,468` / `129.57 KB` gzip).
   - `DECISIONS.md` D5 says `/contact` returns `404` and must not be linked, yet `htmlMeta.ts:184`, `ssrSnapshot.ts:630`, and `build-pages.ts:540` now publish `/contact`.
3. **Node version mismatch:** `package.json` specifies `"engines": { "node": ">=24.0.0" }`, container runs `v22.24.0`.
4. **Source-type schema drift:** `other` contains `github_repo` (`121`) and `pricing_page` (`93`), while `mcp`/`public-api`/`ai-ml` use `official_repo` / `official_pricing`. Verify consistency across validator/schema/UI.

---

## 4. Infrastructure: Hosts, Redirects, `_headers`, `robots.txt`, Sitemaps & Crawler Policy

| Component | Where generated | Current behavior |
| :--- | :--- | :--- |
| **Canonical host & redirects** | `src/lib/server/createApp.ts:560-568,1308-1328` (Express) · `functions/_middleware.js:30-42,268-287` (Pages Functions) · `scripts/build-pages.ts:669-677` (`_redirects`) | `https://thefreestack.com` is the sole canonical origin (enforced by build-time single-origin guard on canonicals & sitemaps). `_redirects` handles `/index.html → /` (`301`) and `/category/:slug/page/1 → /category/:slug` (`301`). Live: `www.thefreestack.com` → `301`; `thefreestack.com` → `200`; `freestack.ai.studio` → `404`. |
| **Security & caching `_headers`** | `scripts/build-pages.ts:167-354` | Strict hash-based CSP (`script-src 'self'`, zero `unsafe-inline` scripts), HSTS preload, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP: same-origin`. Long immutable caching for `/assets/*`, `/logos/*`, `/fonts/*`. `X-Robots-Tag: noindex, nofollow` on `/_data/*`, `/api/*`; `noindex, follow` on `/search`, `/saved`, `/404.html`. |
| **`_routes.json` (Functions routing)** | `scripts/build-pages.ts:608-665` | `include: ["/*"]`, excluding static/discovery paths (`/assets/*`, `/_data/*`, `/fonts/*`, `/logos/*`, `/og/*`, `/sitemaps/*`, `/.well-known/*`, `/api/*`, `*.json`/`txt`/`xml`/`md`/`css`/`js`/media/fonts). **Live confirmed active** via `Link:` header, `Vary: Accept`, and Markdown negotiation on `GET`. Project configured `fail_open=true`. |
| **`robots.txt` & crawler policy** | `src/lib/server/createApp.ts:620-674` → `dist-pages/robots.txt` | `Allow: /` for `*` plus 20 explicit bot groups (search + AI search + training: `Googlebot`, `Bingbot`, `Applebot`, `OAI-SearchBot`, `PerplexityBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `anthropic-ai`, `Claude-Web`, `Perplexity-User`, `Amazonbot`, `MistralAI-User`, `GPTBot`, `Google-Extended`, `ClaudeBot`, `CCBot`, `Applebot-Extended`, `Bytespider`, `Meta-ExternalAgent`). `Sitemap: https://thefreestack.com/sitemap.xml`. **Zero `Disallow:` rules. Zero `Content-Signal:` lines** (removed `2026-12-20`). |
| **Split sitemaps** | `src/lib/server/createApp.ts:311-541` → `dist-pages/sitemap.xml` + `sitemaps/*.xml` | Index lists 4 children (`pages.xml`: `248`, `offers-mcp.xml`: `5,004`, `offers-apis.xml`: `2,231`, `offers-rest.xml`: `1,037` = **`8,520` URLs**). `needs_review` (`196`), `/explore`, `/search`, `/saved`, `/design-system` are excluded. `<lastmod>` uses `last_verified_at` fallback `metadata.updated_at` (`8,220` share `2026-12-10` — bulk-date signal is low-value). |

---

## 5. JSON-LD Structured Data Matrix (Present vs Missing)

Source: `src/lib/server/htmlMeta.ts` (verified by code grep and inspecting built HTML).

| Template | Present `@type`s | Missing / Opportunity |
| :--- | :--- | :--- |
| Home (`/`) | `WebSite`, `WebPage`, `Organization` (with `ContactPoint`, `ImageObject`), `FAQPage` | `SearchAction` (optional sitelinks search box; deprecated by Google in Nov 2024 so low priority), `Dataset` (for the open JSON catalog) |
| Offer (`/offer/:slug`) | `WebPage` (with `mainEntity: Organization` provider), `BreadcrumbList`, `FAQPage` (verified only; **text polarity broken**) | `SoftwareApplication` / `WebAPI` / `Course` / `CreativeWork` subtype where applicable; `dateModified` only accurate once real per-offer change dates exist |
| Category p1 (`/category/:slug`) | `CollectionPage`, `ItemList` (window of 48), `BreadcrumbList`, `FAQPage` | `Dataset` or richer `ItemList` descriptions |
| Category p2+ (`/category/:slug/page/:n`) | `CollectionPage`, `ItemList`, `BreadcrumbList` | OK (clean `rel="prev"` / `rel="next"`) |
| Collection (`/collections/:slug`) | `CollectionPage`, `ItemList` (24 only), `BreadcrumbList`, `FAQPage` | `ItemList` reflects only first 24 of matching offers (e.g., 24 of 88) |
| Alternatives / Stacks | `CollectionPage`, `ItemList`, `BreadcrumbList`, `FAQPage` | OK |
| Compare (`/compare/:slug`) | `WebPage`, `ItemList`, `BreadcrumbList`, `FAQPage` | OK |
| Report (`/reports/free-tier-state-2026`) | `Article`, `BreadcrumbList` | `Dataset` node for open report stats; custom OG image |
| About (`/about`) | `AboutPage`, `Organization`, `BreadcrumbList` | `Person` (intentionally omitted in favor of `FreeStack Team` org — see Gap #9) |
| `/learning`, `/students` | `CollectionPage`, `ItemList`, `BreadcrumbList` | OK |
| `/explore`, `/categories`, `/collections`, `/alternatives`, `/compare`, `/stacks` | `CollectionPage`, `ItemList`, `BreadcrumbList` | OK (`/explore` is `noindex, follow`) |
| `/badge`, `/submit`, `/changelog`, `/privacy`, `/privacy-requests`, `/terms` | `WebPage`, `BreadcrumbList` | OK |
| `/contact`, `/methodology` | **`null` (none!)** | Missing `ContactPage` / `WebPage` + `BreadcrumbList` |

**Global grep confirmed absent across `htmlMeta.ts`:** `Dataset`, `SearchAction`, `SoftwareApplication`, `Person`.

---

## 6. `dist-pages/` File Count & Size Budget vs Cloudflare Pages Limits

| Metric | Measured | Cloudflare Pages Limit | Headroom |
| :--- | :--- | :--- | :--- |
| **Total files** | **`10,951`** | `20,000` (Free) / `100,000` (Pro) | **`9,049`** files left on Free (**54.8% used**) |
| **Largest single file** | **`10.42 MB`** (`_data/catalog-index.json`) | `25.00 MB` | `14.58 MB` left (**41.7% used**) |
| **Total output size** | **`372.9 MB`** | — | Watch growth of `_data/catalog-index.json` + `offer/` |

**Directory breakdown (`10,951` files):** `offer/` `8,468` · `logos/` `1,905` · `_data/` `201` · `category/` `183` · `assets/` `69` (incl. `22` files in `assets/aistudio/`, `4.0 MB`!) · `(root)` `43` · `alternatives/` `20` · `collections/` `13` · `og/` `11` · `.well-known/` `10` · `compare/` `10` · `badges/` `4` · `sitemaps/` `4` · `stacks/` `4` · `fonts/` `3` · `api/` `2` · `reports/` `1`.

*Note: Adding `~8,468` per-offer OG PNGs would hit `19,419 / 20,000` files — dangerously close to the Free plan cap. Per-offer OG images should therefore either be dynamically generated on demand, limited to high-value templates (e.g., AI/ML, databases, collections, report ≈ 200–350 files), or switched to a higher plan / R2.*

---

## 7. Per-Template Quality & Thin-Content Metrics

Source: read-only scan of all `8,468` offers via `loadOffersFromDisk()`.

| Metric | `llm-api` (`ai-ml`) | `mcp` | `public-api` (`apis-integrations`) | `other` (8 categories) |
| :--- | ---: | ---: | ---: | ---: |
| **Total offers (% catalog)** | `108` (`1.3%`) | `5,004` (`59.1%`) | `2,426` (`28.6%`) | `930` (`11.0%`) |
| `verified` / `needs_review` | `107` / `1` | `5,004` / `0` | `2,231` / `195` | `930` / `0` |
| `card_required`: no / yes / unk | `108` / `0` / `0` | `5,004` / `0` / `0` | `2,425` / `0` / `1` | `900` / `27` / `3` |
| `links.pricing` populated | `18` (`16.7%`) | `5` (`0.1%`) | `5` (`0.2%`) | `253` (`27.2%`) |
| `links.documentation` populated | `104` (`96.3%`) | `4,995` (`99.8%`) | `2,423` (`99.9%`) | `918` (`98.7%`) |
| `links.official` on `github.com` | `3` (`2.8%`) | `4,971` (`99.3%`) | `122` (`5.0%`) | `55` (`5.9%`) |
| `free_limits` non-empty / **has digit** | `108` / **`108` (`100%`)** | `5,004` / **`8` (`0.16%`)** | `2,426` / **`9` (`0.37%`)** | `930` / **`664` (`71.4%`)** |
| `restrictions` non-empty | `97` (`89.8%`) | `4,994` (`99.8%`) | `2,126` (`87.6%`) | `724` (`77.8%`) |
| `evidence.claims` non-empty | `108` (`100%`) | `5,004` (`100%`) | `2,426` (`100%`) | `930` (`100%`) |
| **Only `official_repo` source** | `12` (`11.1%`) | **`4,968` (`99.3%`)** | `303` (`12.5%`) | `2` (`0.2%`) |
| `official-implementation` tag | `0` | `451` (`9.0%`) | `0` | `0` |
| Median description length | `206` ch | `199` ch | `113` ch | `190` ch |
| Description `< 85` ch / `> 155` ch (`…`) | `0` / **`100` (`92.6%`)** | `28` / **`3,982` (`79.6%`)** | `304` / `99` (`4.1%`) | `0` / **`848` (`91.2%`)** |
| Exact duplicate descriptions (offers / groups) | `0` / `0` | `2` / `1` | **`25` / `10`** | `0` / `0` |
| Templated prefix (≥5 offers share prefix) | `0` | `0` | `18` | `0` |
| Title `"— Rules \| FreeStack"` | `7` | `0` | `0` | `35` |
| Title `> 60` ch | `3` | `0` | `2` | `189` |
| Thin-page candidates (`!pricing && desc<120 && limits<=1 && claims<=1`) | `0` | `6` | **`426` (`17.6%`)** | `0` |

**Top global exact duplicate description clusters (`11` groups, `27` offers total):**
- `×4`: *"Cryptocurrency trading platform. Verified HTTPS Cryptocurrency API (Auth: apiKey..."* (`bitfinex`, `coinbase-pro`, `coindcx`, `kucoin`)
- `×4`: *"File sharing and storage. Verified HTTPS Cloud Storage & File Sharing API (Auth:..."* (`box`, `dropbox`, `google-drive`, `onedrive`)
- `×3`: *"IP/Domain/URL reputation. Verified HTTPS Anti-Malware API (Auth: apiKey..."* (`abuseipdb`, `alienvault-otx`, `web-of-trust`)
- `×2`: *"Job board aggregator. Verified HTTPS Jobs API (Auth: apiKey, CORS: Unknown)."* (`adzuna`, `reed`)
- `×2`: *"Realtime and historical stock data. Verified HTTPS Finance API..."* (`alpha-vantage`, `financial-modeling-prep`)

---

## 8. Findings from the 10 Inspected Built Pages (`dist-pages/`)

| # | Page | File / Size | Title (len) | Desc len / `…`? | OG Image | JSON-LD `@type`s | Key observation |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Home | `index.html` (`169.6 KB`) | `FreeStack — Free Dev Tools, AI, MCP, APIs & More` | `142` ch / No | `/og-image.png` | `WebSite`, `WebPage`, `Organization`, `FAQPage` | Clean canonical; `8` unique `/offer/` links; no visible `"Data last verified"` line in hero (per owner request) |
| 2 | LLM API | `offer/nvidia-nim-free-api-catalog.html` (`30.7 KB`) | `NVIDIA Build Models (Free NIM API) — Rules \| FreeStack` (`54` ch) | `156` ch / **Yes (`…`)** | `/og/category/ai-ml.png` | `WebPage`, `BreadcrumbList`, `FAQPage` | `"— Rules"` title; truncated `…` desc; FAQ says `"No."`; `"More Verified Free Resources"` links `Genderize.io`, `GeneradorDNI`, `GENESIS`, `Genieacs MCP` |
| 3 | MCP (official) | `offer/github-mcp-server.html` (`31.5 KB`) | `GitHub Official MCP Server — Free Limits & Rules \| FreeStack` (`64` raw / `59` unesc) | `150` ch / **Yes (`…`)** | `/og/category/mcp.png` | `WebPage`, `BreadcrumbList`, `FAQPage` | FAQ says `"No."`; ring links `B2b Enrichment MCP`, `BAAI bge-multilingual`, `Babelscribe MCP` |
| 4 | Public API | `offer/genderize-io-development-api.html` (`30.8 KB`) | `Genderize.io API — Free Tier Limits & Rules \| FreeStack` (`59` ch) | `91` ch / No | `/og/category/apis-integrations.png` | `WebPage`, `BreadcrumbList`, `FAQPage` | Short templated desc; FAQ says `"No."`; ring links `Signathing MCP`, `Signdocs MCP Server`, `Signer MCP` |
| 5 | Database | `offer/supabase-free-plan.html` (`30.7 KB`) | `Supabase Free Plan — Verified Tier & Card Rules \| FreeStack` (`63` raw / `59` unesc) | `150` ch / No | `/og/category/databases-backend.png` | `WebPage`, `BreadcrumbList`, `FAQPage` | FAQ says `"No."`; ring links `ip-api`, `IP-API.io`, `ip-fast.com API`, `ip2geo.dev API` |
| 6 | Learning | `offer/harvard-cs50x.html` (`31.2 KB`) | `Harvard CS50x — Free Tier Limits & Rules \| FreeStack` (`56` ch) | `140` ch / No | `/og/category/learning.png` | `WebPage`, `BreadcrumbList`, `FAQPage` | Odd `"Free Tier Limits"` title phrasing for a course; FAQ says `"No."`; ring links `Turso Starter`, `TuViMCP`, `TVDB API` |
| 7 | Collection | `collections/free-llm-apis.html` (`73.5 KB`) | `Free AI & LLM APIs Without Credit Card \| FreeStack` (`54` ch) | `136` ch / No | **`/og-image.png`** (default) | `CollectionPage`, `BreadcrumbList`, `FAQPage` | Renders **`24` of `88`** offers in SSR with no pagination links; top 10 include `ElevenLabs` (TTS) & `Voyage AI` (embeddings) |
| 8 | Category | `category/ai-ml.html` (`82.4 KB`) | `Free AI Models Resources & Limits \| FreeStack` (`49` ch) | `132` ch / No | `/og/category/ai-ml.png` | `CollectionPage`, `BreadcrumbList`, `FAQPage` | `48` offers + `rel="next"` to `/category/ai-ml/page/2` |
| 9 | Paginated | `category/mcp/page/2.html` (`131.5 KB`) | `Free MCP Resources (Page 2) \| FreeStack` (`39` ch) | `148` ch / No | `/og/category/mcp.png` | `CollectionPage`, `BreadcrumbList` | `48` offers + `rel="prev"` + `rel="next"` (`Page 2 of 105`) |
| 10 | Report | `reports/free-tier-state-2026.html` (`10.5 KB`) | `State of Developer Free Tiers (2026) \| FreeStack` (`48` ch) | `152` ch / No | **`/og-image.png`** (default) | `Article`, `BreadcrumbList` | Only `3,155` chars of SSR `<main>` content; snapshot counts only; no longitudinal/change-history data |

*(Note: raw HTML character counts for titles containing `&amp;` reflect escaped entity length; rendered text length is 4 chars shorter.)*

---

## 9. Prioritized Plan (Proposed Phases — Do Not Start Until Approved)

1. **Phase 1 — High-Impact Bug & Hygiene Fixes (lowest risk, huge trust/SEO lift):**
   - Fix **Gap #2** (`src/lib/seo/faqs.ts:155-160`): flip `"No."` ↔ `"Yes."` polarity on all `8,464` affected offer FAQ items + JSON-LD, and add a regression test asserting polarity.
   - Remove **`public/assets/aistudio/`** (`4.0 MB`, `22` internal audit PDFs/screenshots) from public build output (or exclude in Vite/build).
   - Fix **Gap #4** metadata: sentence-boundary description builder (eliminate mid-sentence `…` on `5,029` offers), eliminate `"— Rules \| FreeStack"` on `42` offers, tailor title templates by category (e.g., Learning courses shouldn't say `"Free Tier Limits"`).
   - Sync **`CITATION.cff`** counts (and stale hardcoded counts in `src/lib/seo/collections.ts` descriptions).
   - Add `WebPage`/`ContactPage` + `BreadcrumbList` JSON-LD to `/contact` and `/methodology`.
   - Reconcile stale docs (`DEPLOY.md`, `DECISIONS.md` D4/D5, `PERF.md`).

2. **Phase 2 — Internal Linking, Collections & Evidence Honesty:**
   - Replace **Gap #3** `renderCatalogRing()` alphabetical slug-neighbors with relevance-weighted related offers (same subcategory + shared tags + pricing/auth match) **while keeping `npm run check:internal-links` at 0 orphans** (e.g., structured category/paginated hub coverage + relevance-scored cross-links).
   - Split/tighten **Gap #5** `free-llm-apis` collection so pure TTS/image/music/embedding tools move to dedicated/appropriately labeled multimodal/audio/image/embedding groupings, expose all `88` (or paginated HTML windows) in SSR, and only claim RPM/TPM where populated.
   - Address **Gap #7** evidence transparency: normalize `source_type` values (`github_repo` → `official_repo`, `pricing_page` → `official_pricing` if approved), display verification tier clearly in UI (*"Pricing-doc verified"* vs *"Docs verified"* vs *"GitHub repo link-checked"*), and propose additive schema fields (`phone_verification`, `id_kyc`, `commercial_use`, `end_date`, `rpm`/`rpd`/`tpm`/`tpd`) for approval.

3. **Phase 3 — Index Quality, Thin Content & OG Images:**
   - Address **Gap #6**: review exact-duplicate descriptions (`27` offers / `11` groups) and `426` thin `public-api` candidates; decide index/tier policy (keep indexed vs enrich vs consolidate vs `noindex` — requires explicit owner approval before enabling `noindex`!).
   - Generate targeted OG images for **collections (`12`) + report (`1`) + top AI/DB offers** without breaching the 20,000-file Free plan limit (currently `10,951 / 20,000`).

4. **Phase 4 — Longitudinal Freshness & Report v2 (Requires real `.git` history):**
   - Run in owner's git clone / GitHub Actions (`GIT=NO` in sandbox): true per-file `lastmod`, real diff-based `/changelog`, and longitudinal **State of Developer Free Tiers (2026) v2** report.

---

## 10. Open Questions Requiring Owner Decision Before Phase 1

1. **`Content-Signal` in `robots.txt`:** Your prompt says keep `Content-Signal: ai-train=no, search=yes, ai-input=yes`, **but** `createApp.ts:649-657` notes it was removed on `2026-12-20` (and live `thefreestack.com/robots.txt` currently omits it). Should Phase 1 **restore** `Content-Signal: ai-train=no, search=yes, ai-input=yes` or **keep it removed**?
2. **`public/assets/aistudio/` (`4.0 MB`, `22` files incl. Semrush & Cloudflare audit PDFs):** Should we remove these from `public/` so they stop shipping to production `dist-pages/`? (Check if anything on the site embeds them first — none expected.)
3. **Maintainer identity (Gap #9):** You previously asked to replace `"Aniket Kolse"` with `"FreeStack Team"` on the site (while `package.json:4` still has `"author": "Aniket Kolse"`). Should we keep `"FreeStack Team"` everywhere for privacy, or show a named maintainer on `/about`/`/methodology` for stronger E-E-A-T?
4. **Old `freestack.ai.studio` host (Gap #1):** It currently returns `HTTP/2 404` (not a `200` duplicate, not a `301`). Do you still control that AI Studio deployment / DNS to add a `301` redirect or request Search Console removal?
5. **Thin-content / index policy (Gap #6):** Are you open to reviewing `noindex` or consolidation for the `426` thin `public-api` candidates / `27` exact-duplicate descriptions, or do you prefer enriching descriptions while keeping everything indexed?
6. **OG image budget (Gap #4):** Generating per-offer PNGs for all `8,468` offers would push `dist-pages/` to `~19,419 / 20,000` files (Free limit). Prefer targeted PNGs for collections (`12`) + report (`1`) + top offers (`~100–300` files), or Cloudflare R2 / Pro plan?
7. **`free-llm-apis` collection (Gap #5):** Should pure image/audio/music/embedding entries (`21` of `88`) be filtered out into a separate collection, or should `free-llm-apis` be renamed/framed clearly as *"Free AI Model APIs (Text, Vision, Audio & Embeddings)"*?
8. **Git-history phases (Phase 4):** Because this sandbox container has no `.git` directory, should Phase 4 be implemented as scripts/CI workflows for you to run in your local git clone / GitHub Actions?
9. **Node version:** `package.json` requires `>=24.0.0`, while this sandbox runs `v22.24.0`. Just confirming all builds/scripts remain compatible until run on Node 24 in CI.

---

**STOP:** Phase 0 is complete. Waiting for your direction (e.g., `"start Phase 1"` and answers to any of the questions above) before editing any files.


---

## Phase 1 Execution Log (2026-12-20)

> **Environment note:** This container has no `.git` directory (`GIT=NO`), so changes could not be placed on a dedicated git branch or committed here. Node runtime is `v22.24.0` (`package.json` specifies `>=24.0.0`).

### Completed Changes
1. **FAQ polarity fix (`src/lib/seo/faqs.ts`)** — Fixed inverted `"No."` / `"Yes."` answers on `"Is X free without a credit card?"` across all `8,468` offers (`8,437` `not_required` now answer `"Yes."`; `27` `required` now answer `"No."`; `4` `unknown` remain honest).
2. **Offer metadata polish (`src/lib/seo/faqs.ts`, `src/lib/server/htmlMeta.ts`)** — Added sentence-boundary `clampDescription()` (cutting truncated `…` descriptions from `5,029` down to `1,905`, a **62% drop**), eliminated all `42` `"— Rules | FreeStack"` titles (**0 remaining**), and tailored `learning` offer titles (`Free Course & Guide` / `Free Resource` / `Free Guide`).
3. **Maintainer identity & missing JSON-LD (`src/lib/verification/editorialPolicy.ts`, `src/pages/AboutPage.tsx`, `src/pages/MethodologyPage.tsx`, `src/lib/server/ssrSnapshot.ts`, `src/lib/server/htmlMeta.ts`)** — Kept `"FreeStack"` / `"FreeStack Team"` in the global footer and `Organization` JSON-LD; added named maintainer **`Aniket Kolsepatil`** (`https://github.com/aniketkolse`) on `/about` and `/methodology` with matching `Person` JSON-LD; added `ContactPage` + `BreadcrumbList` JSON-LD on `/contact` and `WebPage` + `BreadcrumbList` + `Person` JSON-LD on `/methodology`.
4. **Public audit files removed (`public/assets/aistudio/` → `docs/archive/aistudio/`)** — Moved all 22 audit PDFs, CSVs, and screenshots (`4.0 MB`) out of `public/` and added a build-time assertion in `scripts/build-pages.ts` so `dist-pages/assets/aistudio` can never ship. (Since 2026-12-21 `docs/archive/` is a local, gitignored evidence folder rather than a tracked one — see **D10** in `docs/seo/DECISIONS.md`.)
5. **`robots.txt` `Content-Signal`** — Kept removed and confirmed live `https://thefreestack.com/robots.txt` has zero `Content-Signal:`, zero `Disallow:`, and zero Cloudflare Managed `robots.txt` injection across `*` and 20 search/AI crawler groups.
6. **`free-llm-apis` strict filter & stale counts (`src/lib/seo/collections.ts`, `src/lib/server/offersQueryParams.ts`, `src/lib/server/offerCatalogIndex.ts`)** — Filtered out `Audio & Speech Models`, `Image & Video Generation`, and `Embeddings & Rerankers` (`67` kept, `21` removed) with matching validated `excludeSubcategory` query parameter so SSR and client API stay 1:1; qualified rate-limit wording honestly (`48/67` publish RPM/TPM/RPD/req limits); synced hardcoded collection counts (`1,151`, `1,099`, `2,745`, `1,610`, `2,856`, `2,608`).
   - **21 removed slugs (to re-home in Phase 2 multimodal/image/audio/embedding collections):**
     `agnes-image-2-0-flash-api`, `alibaba-qwen3-tts-voice-cloning`, `alibaba-z-image-turbo-free`, `baai-bge-multilingual-gemma2-reranker`, `baidu-ernie-image-alibaba-z-image`, `black-forest-labs-flux-2-dev-free`, `elevenlabs-free-voice-tts-api`, `faster-whisper-meta-muse-voice-asr`, `google-embeddinggemma-text-embedding-004`, `google-lyria-3-pro-music-audio`, `google-text-embedding-004-cohere-embed-4`, `nomic-embed-text-v2-moe-open`, `nvidia-riva-tts-ovh-free`, `openai-whisper-large-v3-turbo-free`, `pollinations-agnes-free-image-api`, `qwen3-embedding-8b-baai-bge-m3-free`, `recraft-ai-free-image-vector-gen`, `resemble-chatterbox-orpheus-tts`, `stability-sdxl-base-1-0-ovh`, `suno-ai-free-music-generation`, `voyage-ai-free-embeddings-api`.
7. **Quality-tier `noindex` feature flag (`src/lib/seo/qualityTier.ts`, `scripts/quality-tier-report.ts`, `src/lib/server/htmlMeta.ts`)** — Default **OFF** (`QUALITY_TIER_NOINDEX` unset/`false`). Refined classifier strips MCP boilerplate tails and ignores generic `"Public API Access"` limits:
   - `llm-api`: `total=108` (`tier1_rich=108`, `tier2_standard=0`, `tier3_thin=0`, `exact_dup_desc=0`)
   - `mcp`: `total=5004` (`tier1_rich=3062`, `tier2_standard=1562`, `tier3_thin=380`, `exact_dup_desc=2`)
   - `public-api`: `total=2426` (`tier1_rich=844`, `tier2_standard=1404`, `tier3_thin=178`, `exact_dup_desc=25`)
   - `other`: `total=930` (`tier1_rich=926`, `tier2_standard=4`, `tier3_thin=0`, `exact_dup_desc=0`)
   - **Total `tier3_thin`: `558` (`6.6%`, all verified)** — remains indexed until owner enables the flag.
8. **Targeted static OG images (`scripts/generate-og-images.ts`, `src/lib/seo/customOgPaths.ts`)** — Generated **224** static `1200×630` PNG8 cards (no R2, no new npm deps): `1` report, `13` collections, `210` top verified offers (`ai-ml`, `databases-backend`, `cloud-hosting`, `developer-tools`, `security-networking`). Max **`60.9 KB`** (< 300 KB), Avg **`50.9 KB`**, Total **`11.12 MB`**. Other offers fall back to `/og/category/<slug>.png`. Home keeps existing `public/og-image.png` (`71.4 KB`).
9. **Citation & doc reconciliation (`CITATION.cff`, `docs/seo/DECISIONS.md`, `DEPLOY.md`)** — Updated `CITATION.cff` counts (`8,468` / `8,272` / `196` / `5,004` / `2,426` / `1,151` / `1,099`) and aligned D3/D4/D5 and `DEPLOY.md` with live production behavior.
