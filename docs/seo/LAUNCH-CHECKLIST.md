# FreeStack — Launch Checklist (16 December 2026, 2:30 PM IST)

- **Target Domain:** `https://thefreestack.com`
- **Repository:** `https://github.com/aniketkolse/FreeStack`
- **Launch Window:** Wednesday, 16 December 2026 at 14:30 IST (`09:00 UTC`)

---

## Post-Merge Operator Checklist (Consolidated Phases 1–4 — Run in Order)

Execute these manual, off-repo steps in order after merging Phases 1–4. Current catalog facts (`data/site-facts.json`): **`8,468` offers** (`8,272` verified, `196` `needs_review`, `8,437` no-card), **`11` categories**, **`16` curated collections**.

1. **Sync git & generate real offer history (local/CI with `.git`)**:
   - Commit on a branch per phase (or review diff), push to `github.com/aniketkolse/FreeStack`, and confirm GitHub Actions CI passes including `npm run check:seo-gates`.
   - With `.git` present, run `npx tsx scripts/build-offer-history.ts` so `data/offer-history.json` populates real per-slug commit timestamps (replacing `source: "none"`).
2. **Verify Cloudflare edge configuration**:
   - Confirm Bulk/Redirect rule redirects `www.thefreestack.com/*` and `freestack.ai.studio/*` (if attached) -> `https://thefreestack.com/*` (`301`).
   - Confirm **Crawler Hints** is ON (`Cloudflare Dashboard → Caching → Configuration → Crawler Hints`).
   - Confirm Managed `robots.txt` is NOT injecting blocks against `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, or `ChatGPT-User`.
   - Spot-check `https://thefreestack.com/badge/supabase-free-plan.svg` returns `200 image/svg+xml` via Functions while `/logos/*` and `/assets/*` bypass Functions.
3. **Google Search Console (GSC)**:
   - Confirm Domain property `thefreestack.com` shows **Verified** and `https://thefreestack.com/sitemap.xml` shows **Success**.
   - Request indexing for `/` and updated hubs: `/reports/free-tier-state-2026`, `/collections/free-llm-apis`, `/collections/free-image-generation-apis`, `/collections/free-audio-speech-apis`, `/collections/free-embedding-apis`, `/for-providers`, `/status`.
4. **Bing Webmaster Tools & IndexNow (safe dry-run first)**:
   - Confirm `public/d757bdb14c7c4f679f5ba20e269b2fb4.txt` is removed on deploy and `https://thefreestack.com/3a935cd4f7ef47108870148a6a182b9d.txt` still returns `200`.
   - Run `npm run submit:indexnow` (dry-run by default) to preview changed verified offer URLs; run with `--submit` only when ready to notify Bing/Yandex.
   - Continue daily priority ramp: `npm run submit:bing` (see `docs/seo/BING-SUBMISSIONS.md`).
5. **Submit MCP Registry listing**:
   - Follow `docs/seo/MCP-REGISTRY-SUBMISSION.md` to publish `server.json` (verifying `websiteUrl`, remote endpoint, and parity with `/.well-known/mcp/server-card.json`).
6. **Publish Zenodo dataset release (optional DOI)**:
   - Run `npx tsx scripts/build-dataset-release.ts`, verify `SHA256SUMS.txt`, and follow `docs/seo/ZENODO-RELEASE.md` to mint a DOI (keeping `AGPL-3.0-only`).
7. **Enable optional maintenance workflows (manual trigger only)**:
   - MCP GitHub metadata enrichment: manually run `.github/workflows/enrich-mcp.yml` when ready.
   - Endpoint health probes: leave `.github/workflows/probe-endpoints.yml` disabled until approved; run with `ENABLE_LIVE_PROBES=true` only after reviewing rate limits.
8. **Run baseline AI citation tracking (Week 1)**:
   - Copy `docs/seo/ai-citation-tracking-template.csv` to `docs/seo/ai-citation-run-YYYY-MM-DD.csv` and score all 50 non-branded prompts logged out across ChatGPT, Google AI Overviews / AI Mode, Perplexity, and Copilot (see `docs/ai-citation-tracking.md`).
9. **Evaluate `QUALITY_TIER_NOINDEX` after 4–8 weeks of GSC data**:
   - Inspect impression/click data for thin public-api stubs before deciding whether to flip `QUALITY_TIER_NOINDEX` from `OFF` to `ON`.
10. **Human-reviewed i18n rollout (when native reviewers are ready)**:
    - Translate drafts under `content/i18n-drafts/{es,pt-BR,hi,id,ja}/`, follow `docs/seo/I18N-WORKFLOW.md`, flip `reviewStatus` to `"approved"` with `reviewer` + `reviewedAt`, rebuild, and verify `npm run check:seo-gates`.

---

## 1. Automated Pre-Launch Verification (Run Before Deploy)

```bash
npm run verify
npm run check:internal-links
SITE_URL=https://thefreestack.com npm run build:pages
```

Confirm all checks pass:
- `0` TypeScript lint errors, `136 / 136` tests passing, `8,459 / 8,459` offers valid, `0` orphan internal links.
- First-load JS `< 150 KB` gzip, `og-image.png <= 100 KB`, `dist-pages/` `< 20,000` files.
- Spot-check deployed URLs immediately after Cloudflare Pages deploy:
  - `https://thefreestack.com/` → `200`, `<link rel="canonical" href="https://thefreestack.com/" />`
  - `https://www.thefreestack.com/` → `301` redirect to `https://thefreestack.com/`
  - `https://thefreestack.com/robots.txt` → `200`, includes `Sitemap: https://thefreestack.com/sitemap.xml` and AI bot rules
  - `https://thefreestack.com/sitemap.xml` → `200`, valid XML
  - `https://thefreestack.com/llms.txt` & `/llms-full.txt` & `/.well-known/ai-catalog.json` & `/.well-known/ard.json` → `200`
  - `https://thefreestack.com/og-image.png` → `200`, `<= 100 KB`
  - `https://thefreestack.com/favicon-32x32.png` & `/apple-touch-icon.png` & `/manifest.webmanifest` → `200`
  - `https://thefreestack.com/does-not-exist-test` → `404` + custom 404 UI + `X-Robots-Tag: noindex, follow`

---

## 2. Manual Setup: Google Search Console (GSC)

*(Must be completed manually in your Google account — cannot be automated from code.)*

1. Open [Google Search Console](https://search.google.com/search-console) → **Add Property** → choose **Domain** (`thefreestack.com`) and verify via Cloudflare DNS TXT record (you also already have `public/googlef5870a88a480e784.html` and `<meta name="google-site-verification" ...>` in `index.html` for URL-prefix verification).
2. Go to **Sitemaps** → submit `https://thefreestack.com/sitemap.xml` → verify status reads **Success**.
3. Use **URL Inspection → Request Indexing** on the top 10 launch URLs right after going live:
   - `https://thefreestack.com/`
   - `https://thefreestack.com/category/ai-ml`
   - `https://thefreestack.com/collections`
   - `https://thefreestack.com/collections/no-credit-card`
   - `https://thefreestack.com/collections/free-llm-apis`
   - `https://thefreestack.com/collections/official-mcp-servers`
   - `https://thefreestack.com/collections/no-api-key-apis`
   - `https://thefreestack.com/collections/cors-enabled-apis`
   - `https://thefreestack.com/category/mcp`
   - `https://thefreestack.com/about`
4. Validate structured data via [Google Rich Results Test](https://search.google.com/test/rich-results) on `/`, `/collections/free-llm-apis`, `/offer/google-ai-studio-gemini-free`, and `/about`.

---

## 3. Manual Setup: Bing Webmaster Tools & IndexNow

*(Also feeds DuckDuckGo, Yahoo, Ecosia, and ChatGPT/Copilot search grounding.)*

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters) → **Add Site** → choose **Import from Google Search Console** (fastest) or verify `thefreestack.com` via DNS TXT.
2. Submit `https://thefreestack.com/sitemap.xml` under **Sitemaps**.
3. Enable **IndexNow** (optional instant-indexing ping):
   - Generate a 32-char hex key (e.g., `openssl rand -hex 16`), save it verbatim at `public/<your-key>.txt`, redeploy, and POST top URLs to `https://api.indexnow.org/indexnow`.
   - Or enable **Cloudflare Crawler Hints** (Cloudflare Dashboard → Caching → Configuration → Crawler Hints → ON), which automatically notifies Bing/Yandex via IndexNow when pages update!

---

## 4. Manual Setup: GitHub Repository Optimization (`aniketkolse/FreeStack`)

Apply these exact settings in GitHub Repository → **About (gear icon)**, **Settings**, and **Releases**:

1. **Repository Description (About):**
   > Open-source directory of 8,459 verified free developer tools, 108 free AI & LLM APIs, 5,000 MCP servers & 2,424 public APIs — no credit card traps, zero free trials.
2. **Website URL:** `https://thefreestack.com`
3. **GitHub Topics (add up to 20):**
   `freestack`, `free-developer-tools`, `free-ai-tools`, `free-llm-api`, `free-apis`, `public-apis`, `no-api-key`, `cors`, `mcp`, `mcp-servers`, `model-context-protocol`, `no-credit-card`, `free-tier`, `always-free`, `free-databases`, `student-developer-pack`, `awesome-list`, `developer-tools`, `open-source`, `cloudflare-pages`
4. **Social Preview Image:** Repository → Settings → General → Social Preview → Upload a clean `1280×640` banner (or export from `public/og-image.png` scaled to `1280×640`).
5. **Publish Release `v1.0.0` at Launch (16 Dec, 2:30 PM IST):**
   - Tag: `v1.0.0`
   - Title: `FreeStack v1.0.0 — 8,459 Verified Free Dev Tools, 108 Free AI APIs, 5,000 MCP Servers & 2,424 Public APIs`
   - Body: Highlight 97.7% live HTTP-200 verification (`8,265/8,459`), zero trial-only bait, `8,431` no-card tools, zero cookies/trackers, and link to `https://thefreestack.com` + `/llms.txt` + `/.well-known/ai-catalog.json`.
6. **Enable GitHub Discussions** (optional): Add categories `Tool Suggestions` and `Show Your $0 Stack` to encourage community submissions and organic GitHub search signals.
7. **Enable `Package` / `Citation`**: Already have `LICENSE`, `NOTICE`, `TRADEMARKS.md`, `CONTRIBUTING.md`, `SECURITY.md` — verify all Community Health files show green in Repository → **Insights → Community Standards**.

---

## 5. Social Preview Verification (Day 0)

Test `https://thefreestack.com` in:
- [OpenGraph.xyz](https://www.opengraph.xyz/) / LinkedIn Post Inspector / X Card Validator / Facebook Sharing Debugger — verify `og-image.png` (`1200×630`, `82.4 KB`), title, and description render crisply.

---

## 6. Status as of 2026-12-17 (post-launch)

- ✅ **Live:** Access pre-launch lock deleted (Cloudflare API verified; only the `freestack.pages.dev` lockdown app remains). Latest Pages deploy `d6e92c56` success, `SITE_URL=https://thefreestack.com`.
- ✅ **Bing:** property verified, sitemap submitted, IndexNow all 8,473 URLs (2026-12-16), SubmitUrl daily ramp running (100/day → `npm run submit:bing`; 8,276 pending after 2026-12-17 slice). See `BING-SUBMISSIONS.md`.
- ⏳ **Google:** verification TXT is live in DNS (`google-site-verification=3cE2…`, added 2026-12-16) — confirm the Domain property shows Verified in GSC, submit `sitemap.xml`, then request indexing for the §2 list (updated: `/explore` removed — it is `noindex` by design, DECISIONS.md D2).
- ✅ **Query variants:** `X-Robots-Tag: noindex, follow` on apex+query URLs via Cloudflare response-header transform rule `freestack_query_noindex` (2026-12-17; Pages Functions are excluded by `_routes.json` — DECISIONS.md D4). Spot-check: `curl -sI "https://thefreestack.com/explore?category=mcp"`.
- ⏳ **GitHub:** About homepage/topics already correct; paste the drift-fixed description + upload 1280×640 social preview (FINAL-REPORT.md manual list).
- Full evidence + remaining manual actions: `FINAL-REPORT.md`.
