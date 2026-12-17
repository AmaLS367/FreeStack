# FreeStack — Search Visibility Final Report

Living handoff document (spec §0.8). Per-item status:
**COMPLETED / PARTIALLY COMPLETED / NEEDS MANUAL ACTION / NOT IMPLEMENTED**,
each with evidence. Never claim rankings, indexing, citations, or submissions
that were not verified.

## Honest expectations (say this verbatim to stakeholders)

Nobody can guarantee #1 rankings — a new domain launched 16 Dec 2026 has no
history. Realistic path: Days 1–7 key pages indexed (Google + Bing), brand
queries appear · Weeks 2–8 first long-tail/constraint-query rankings ·
Months 2–6 page-1 for a growing long-tail set if content + links compound ·
6–18 months head terms (`free tools`, `free AI tools`). Strategy: win the
long tail first (constraint collections, MCP facets, tool-question pages)
with the wedge nobody else has: *source-cited, dated verification of what is
free, the limits, and whether a card is required — no paid placements.*

## 2026-12-17 session (this report's origin)

Baseline re-verified before any change: `npm run lint` clean · **140/140 tests
pass** · `validate:data` pass (8,463 offers · 8,268 verified · 195
needs_review · 8,435 no-card · 15,464 cited claims). Site is **live**:
Access pre-launch lock deleted (verified via Cloudflare API — only the
`freestack.pages.dev` lockdown app `c39569ff…` remains), latest Pages
deployment `d6e92c56` (commit `c150e52`) success, `SITE_URL=https://thefreestack.com`,
build `npm run build:pages` → `dist-pages` (auto-deploy on push to `main`).

### Live verification matrix (2026-12-17, curl + page_checks.py)

| Check | Result |
|---|---|
| `/` 200, self-canonical, 1 H1, title 48 chars, meta 144 chars, OG 1200×630 | ✅ 0 findings (47 checks) |
| `/offer/supabase-free-plan` 200, self-canonical, provider Org (no SoftwareApplication/$0 Offer) | ✅ 0 findings, 1,875 words |
| `/category/mcp` 200, FAQ visible+schema, ItemList | ✅ 0 findings (1 Low: SSR nav 106 children) |
| `/collections/free-llm-apis` 200 | ✅ 0 findings |
| `http://` → 301 https apex (1 hop) | ✅ |
| `www` → 301 apex, query preserved (zone rule `4eaaed01…`) | ✅ |
| `freestack.pages.dev` → 301 apex | ✅ (Access lockdown app) |
| Unknown path → real 404 + meta `noindex, follow` | ✅ (X-Robots-Tag header absent — accepted, D4) |
| `/explore?category=mcp` → 200 + `X-Robots-Tag: noindex, follow` | ✅ **after 2026-12-17 CF rule** (was ❌: `_routes.json` excludes Functions) |
| `/?q=…` query variant → header | ✅ after rule propagation (~1 min) |
| `/robots.txt`, `/sitemap.xml` (index → 4 children), `/llms.txt`, `/.well-known/ai-catalog.json`, `/.well-known/brand-facts.json`, IndexNow key file | ✅ all 200 |
| `/data`, `/contact` | 404 — owner-removed pages (D5), unlinked |

### Shipped 2026-12-17

1. **P0-2 restored at the edge** — Cloudflare zone response-header transform
   rule `freestack_query_noindex` (rule `b273ae92…`, phase
   `http_response_headers_transform`): apex + non-empty query →
   `X-Robots-Tag: noindex, follow` (excl. `/assets/ /_data/ /logos/ /fonts/`).
   Why not Functions: `_routes.json` deliberately excludes `/*` (Workers Free
   100k/day quota vs ~50k crawler req/day). Canonicals already consolidate;
   the header is now belt-and-suspenders, at zero Functions cost. Reversible
   in one API call / dashboard toggle.
2. **Bing daily slice submitted** — `npm run submit:bing`: 100 priority URLs
   validated (200 + indexable + self-canonical) and accepted (HTTP 200);
   quota daily 100→0, monthly 1,500→1,400. Backlog: 8,276 URLs (~83 days at
   100/day; IndexNow already covered all 8,473 on 2026-12-16). Log appended
   to `bing-url-submissions.txt`.
3. **`metadata.json` deleted** — AI-Studio leftover (`MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`),
   re-added accidentally by `899d9c8`, referenced by no code (git grep).
4. **Docs truth-up** — recreated `DECISIONS.md` (was deleted in `899d9c8`
   while other docs still referenced it), this `FINAL-REPORT.md`, corrected
   IMPLEMENTATION-REPORT invariant #2 (Content-Signal), fixed LAUNCH-CHECKLIST
   (`/explore` is now noindex — removed from request-indexing list), appended
   2026-12-17 competitor evidence to COMPETITOR-RESEARCH.md.

### Already true before this session (verified, not redone)

P0-3…P0-10 code items (Dec 15, IMPLEMENTATION-REPORT §3–§4): needs_review
noindex+sitemap exclusion, offer schema fixed, ownership/title freeze, proof
strip + decision chips, honest sitemap lastmod, contrast/touch fixes, Pages
perf budgets in CI (`verify:pages`). P1 §6.2–6.7 mostly shipped (ItemLists,
ARD-shaped ai-catalog, brand-facts.json, `_redirects`, IndexNow tooling,
footer H2 fix, category intros, best-free-mcp-servers collection, proof
panels, ReportIssueModal + search a11y). Bing property **verified**, sitemap
submitted, IndexNow 8,473 submitted 2026-12-16 (`BING-SUBMISSIONS.md`).
GSC verification TXT record present in DNS since 2026-12-16
(`google-site-verification=3cE2…`, Cloudflare DNS API) — see manual list.

### Competitor evidence, refreshed 2026-12-17 (page_checks.py)

- **parix.ai/free-ai-tools** — 3,835 words, 121 images, 209 links, 5 JSON-LD
  blocks, hreflang ×2, canonical self. Flaws: H1 duplicates its count
  ("100+ 100+ free AI tools…"), `og:image` only 500×263, first image
  lazy-loaded, 7 links without text. Surface strength is runnable consumer
  tools + age/backlinks — a different SERP from developer infra. Do not chase.
- **freestack.tools** — homepage only 933 words, meta description 161 chars
  (truncation-risk), first image lazy. Strength = exact-match-ish brand
  domain + free-plan-vs-trial clarity + age. FreeStack homepage (1,518 words,
  0 findings) and offer pages (1,875 words) are technically cleaner/deeper.
- Conclusion unchanged: the gap to close is **authority (age, editorial
  backlinks, brand mentions)** and intent-matched long-tail depth — not
  on-page mechanics, where FreeStack already beats both. No tactic in this
  spec can shortcut that honestly.

### NEEDS MANUAL ACTION (owner, in order)

1. **Google Search Console** — confirm the Domain property verifies with the
   DNS TXT already present (`google-site-verification=3cE2v48u…` at apex,
   added 2026-12-16). Submit `sitemap.xml`; request indexing for ~10 priority
   URLs (quota-limited): `/`, `/category/ai-ml`, `/category/mcp`,
   `/collections/no-credit-card`, `/collections/free-llm-apis`,
   `/collections/no-api-key-apis`, `/collections/official-mcp-servers`,
   `/collections/free-databases-no-card`, `/collections/always-free-cloud`,
   `/collections/student-no-edu`. (**Not** `/explore` — it is noindex, D2.)
2. **GitHub About box** — description still says "8,266 verified" (drift;
   current 8,268). MCP exposes no repo-metadata update tool. Set (gear icon):
   *Open-source directory of 8,400+ free developer tools (8,200+ verified):
   108 free AI & LLM APIs, 5,000+ MCP servers, 2,400+ public APIs (1,150
   no-API-key, 1,098 CORS), always-free cloud hosting, databases & student
   packs. Real usage limits, 8,400+ no-credit-card options, 0 free-trial
   bait & 0 cookies — thefreestack.com* · Website already `https://thefreestack.com` ✓ ·
   Topics (20) already strong ✓ · Upload 1280×640 social preview (§7.4).
3. **Daily Bing ramp** — schedule `npm run submit:bing` once/day (~83 days to
   clear backlog) or accept IndexNow-only coverage.
4. **Release `v1.2.0`** (§7.5) with canonical links + dataset — publish only
   when ready; supersedes ai.studio links in `v1.1.0` body (add note, don't
   rewrite history).
5. **Distribution** (§10): Show HN, Product Hunt (separate day), Indie
   Hackers, dev.to methodology post, AlternativeTo/SaaSHub, claim-your-listing
   batch 1, Reddit/Quora per community rules with disclosure. No bought
   links, no mass directories, no astroturfing.
6. **AI citation panel** (§8.5): `docs/seo/ai-prompts.csv` (30 fixed prompts)
   run weekly in ChatGPT/Gemini/Perplexity/Claude/Copilot; log to
   `ai-visibility-log.csv`. Methodology: `AI-CITATION-METHODOLOGY.md`.
7. **Analytics decision** (§8.4): site currently has zero third-party scripts
   (verified Dec 15–17, THIRD-PARTY-AUDIT.md). Adding GA4/PostHog is an owner
   decision: async/defer, privacy-policy update, AI-referrer segment.
8. **Drift baseline**: `/seo drift baseline https://thefreestack.com` now
   that the site is live.

### NOT IMPLEMENTED / deferred (honest list)

- `/alternatives/[slug]` comparison template (§6.1.2) — deliberately not
  rushed; needs its own quality-gate pass. No template = no pages.
- P0-9a full catalog-index sharding / Web Worker parse (main-thread INP risk
  on filter interactions; interim guards shipped: route-chunk-only prefetch,
  ≤100 KB detail buckets).
- `/data` Dataset landing + `/contact` pages — owner-removed (D5); dataset
  endpoints remain live.
- Edge `Accept: text/markdown` negotiation, WebMCP search tool (P2, only if
  fully valid).
- `anthropic-ai` / `Claude-Web` robots groups predate current Anthropic docs
  (only ClaudeBot/Claude-SearchBot/Claude-User documented) — harmless extras,
  keep or prune in a future robots edit.
- Backlink health score: **INSUFFICIENT DATA** by design (Tier-0 sources
  only; domain not yet in Common Crawl). No numeric score until Moz/Bing/
  DataForSEO data exists.

### Verification commands (re-run anytime)

```bash
npm run lint && npm test && npm run validate:data
npm run verify:pages   # + build:pages + perf:pages
npm run check:internal-links
curl -sI "https://thefreestack.com/explore?category=mcp"   # expect X-Robots-Tag: noindex, follow
curl -sI https://thefreestack.com/this-does-not-exist-xyz  # expect 404 + meta noindex in body
npm run submit:bing -- --status
```
