# FreeStack — Cloudflare Analytics Dashboard & Live-Tracking Record

- **Site:** `https://thefreestack.com` (Cloudflare zone `86b24dc2bb4ef223a65023d143a30d74`, Free plan; Pages project `freestack`; account `12078cbd8b4bf26cf1da19c495220b0f`)
- **Stack:** Cloudflare Web Analytics only (cookieless). No GA4, no cookies, no third-party trackers — this preserves the site's public "0 cookies, 0 trackers" claim.
- **Report recipient:** `thefreestack07@gmail.com`
- **Status:** Access pre-launch lock deleted 2026-12-16; exactly one analytics beacon verified live; `freestack.pages.dev` now `301`s to the apex (account-level bulk redirect) and the RUM host filter was narrowed to the apex — both 2026-12-16; weekly automation active (first run Mon 2026-12-21 09:00 Asia/Kolkata).

---

## 1. Beacon dedupe — what is actually live (verified, not assumed)

Two RUM sites exist in the account:

| Site tag | Type | Token | Observed behaviour |
| :--- | :--- | :--- | :--- |
| `102fe1c75d09437489a46ca01b77f7d0` | Pages-project site, host **`thefreestack.com`** (exact host; was the regex `(freestack.pages.dev\|thefreestack.com)$` until 2026-12-16) | `ae9104de789e42a1bb1fd1cb33b37559` | **This is the beacon that fires** — present exactly once in the served HTML of live apex/offer pages |
| `2429eee805bc4b8fb7c5423eb199c462` | Zone automatic-install site (ruleset enabled on the zone) | `7669c067575df44672ac938fabb8e598da` | Does **not** add a second beacon to the served HTML; its loader can still inject one client-side (observed 2026-12-16: source HTML has 1 beacon, live DOM has 2), and that site tag has recorded **0 rows**, so no double-counting is observed — re-check §1 before trusting a sudden jump in numbers |

Host-filter narrowing (2026-12-16): the Pages-host half of the regex was dropped because `freestack.pages.dev` now `301`s to the apex before any HTML is served, so no page view can originate there. Ingestion is unaffected — apex beacons already reported `thefreestack.com` as their host. Site tag and token are unchanged.

Dedupe test performed during setup: the prompt-literal switch (null the Pages project `web_analytics_tag/token` via `pages_edit`, expecting the zone site to take over) was executed and reverted. The Pages beacon kept firing with the project fields nulled, and the zone site never injected its own token — i.e. the Pages-token beacon is the effective ingestion path for this Pages-served site, and Cloudflare does not double-inject when a beacon is already present. The original token values were restored unchanged.

**Current verified state: exactly 1 beacon in the served HTML → no double-counting.** Re-verify after any analytics change:

```bash
# count must be 1
curl -s https://thefreestack.com/ | grep -o 'cloudflareinsights.com/beacon' | wc -l
```

If a future edit ever produces 0 or 2, fix ingestion before trusting any numbers.

## 2. Cloudflare UI dashboard (your live view)

Open <https://dash.cloudflare.com> → account **FreeStack** → bookmark these:

### Web Analytics (human visits — cookieless)
- Entry: **Web Analytics** in the left nav (account level), site `thefreestack.com` (exact host since 2026-12-16; previously shown as the `(freestack.pages.dev|thefreestack.com)` host regex).
- Views to check (last 7d and 30d): Overview (visits, pageviews, unique visitors), **Geography** (countries), **Top pages**, **Referrers** (Google/GitHub/HN…), **Devices/Browsers**, **Core Web Vitals** (LCP/INP/CLS).
- Caveat: RUM only counts browsers that execute the beacon. Bots, curl, and most crawlers are *not* in these numbers — by design.

### Zone Analytics (edge requests — includes bots)
- Entry: select zone `thefreestack.com` → **Analytics & Logs → Traffic / HTTP Requests** (new dashboard layouts may nest this under Analytics; the zone name in the URL is `thefreestack.com`).
- Check: requests by **country**, **status codes** (watch 404/5xx), **cache status** (hit/miss), bandwidth, **top requested paths** (404 hunting), and Security/Events filtered by user-agent (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `OAI-SearchBot`, `Googlebot`, `Bingbot`) to watch AI/search crawl health on `/robots.txt`, `/sitemap.xml`, `/sitemaps/*.xml`, `/offer/*`.

Dashboard URLs can shift with Cloudflare UI redesigns; the navigation paths above are the stable recipe.

## 3. Alert notification policies (created via API)

Emailed to `thefreestack07@gmail.com` on trigger (account-level policies):

| Policy | Type | Policy ID |
| :--- | :--- | :--- |
| FreeStack — HTTP DDoS attack alert | `dos_attack_l7` | `b6911768cf3a48dba536291ed09de829` |
| FreeStack — Passive origin monitoring | `real_origin_monitoring` | `c788f5fd91a846788d3b4553b199c323` |

**Not available on this Free account** (checked against the account's creatable alert list — 62 types): traffic-drop/volume anomaly alerts and generic 5xx-surge alerts are entitlement-gated. Those thresholds are covered by the weekly automation report instead (§4). Zone-scoped filters were rejected by the API for these two types (error 17007); both policies are therefore account-level.

## 4. Weekly scheduled report (automation)

- **Job:** `aut_27d7fbf5d001OWBhsz6dRCkT5m` — "FreeStack weekly analytics report"
- **Schedule:** cron `0 9 * * 1` **Asia/Kolkata** (Mondays 09:00 IST); status `active`; first run **2026-12-21 09:00 IST**
- **Delivery:** email via Cloudflare Email Sending (`emailSending_send`) from `support@thefreestack.com` ("FreeStack Analytics") to `thefreestack07@gmail.com`, subject `[FreeStack] Weekly analytics — <date>`, plus the full report text returned in chat. Sending domain DNS is already in place (SPF `include:_spf.mx.cloudflare.net`, DKIM `cf2024-1._domainkey`, MX via Cloudflare Email Routing).
- **Backlink discovery (separate job):** `aut_27dc6d138001PTG7e2J0ewrOmd` — "FreeStack weekly backlink discovery", Mondays **09:30 Asia/Kolkata** (first run 2026-12-21). Fully automated, read-only: web-search mention/link discovery + GitHub code search (`thefreestack.com`, external repos only) + Common Crawl CDX captures for the domain; diffs against an embedded baseline (self-updated in its own prompt when the automation API allows) and emails `[FreeStack] Weekly backlinks — <date>` to the same recipient. Launch-day baseline (2026-12-16): genuine external backlinks ≈ only the self-owned GitHub repo homepage link; GitHub code search total_count 43 (mostly self-repo); Common Crawl CC-MAIN-2026-47: **No Captures found**; web search otherwise shows only name-collision domains (`freestack.com`, `freestackhq.com`, `freestack.co.uk`) and `freestack.ai.studio` mirrors. Honest limits: no Ahrefs/Moz/GSC-Links/Bing-backlink API is connected, so anchor text / authority metrics are never invented — GSC's own Links report (user's Google session) remains the richest source if ever exported.
- **Test send at setup:** delivered — message `<Tbv2hRXv4dlZgZO1kp6elcIFCtfUSszUO7q1@thefreestack.com>` to `thefreestack07@gmail.com`. ✅
- **Contents:** RUM visits/pageviews WoW by country, top pages, referrers, devices, CWV; zone status/cache/top-404s; AI/search crawler counts **reported separately, never merged into human visits**; GSC/Bing/CrUX *only if* verified/accessible (otherwise the report lists remaining manual steps — it must never invent search numbers); max 5 evidence-based suggested changes.
- **Alert thresholds flagged in every report:** visits −30% WoW · 5xx >1% of requests · any 404 path >50 hits/day (non-bot) · CWV LCP/INP degraded · beacon missing/duplicated on live spot-check.

### Datasets for future runs (Analytics SQL API)
Use `analytics_sql_get` (`GET /accounts/{id}/analytics/sql`) with **schema-qualified** names (confirm via `analytics_sql_accounts_introspection_get`): `events.rumPageloadEvents`, `events.rumPerformanceEvents`, `events.rumWebvitalsEvents`, `events.httpRequests`. Every query needs a scope filter **and** a time range, e.g.:

```sql
SELECT count() AS n FROM events.rumPageloadEvents
WHERE accountTag = '12078cbd8b4bf26cf1da19c495220b0f'
  AND timestamp >= '2026-12-16T00:00:00Z'
FORMAT JSON
```

(Zone-scope equivalent: `events.httpRequests` with `zoneTag = '86b24dc2bb4ef223a65023d143a30d74'`.)

## 5. Baseline observed at setup (honest starting point)

- Access lock deleted 2026-12-16; from `2026-12-16T00:00:00Z` the zone edge recorded **405 `httpRequests`** (sampled count; includes verification fetches and any probes — this is *requests*, not visits).
- **RUM pageloads recorded: 0** under the site filter at setup time. Expected: verification/curl fetches don't execute JS, and browser traffic had only just been unlocked. Treat early RUM numbers as *insufficient data* until browser visits accumulate (rule: under ~100 visits, ignore WoW swings).
- Live verification at setup (all read-only HTTP): apex `200` (CSP ✅, HSTS `max-age=31536000; includeSubDomains; preload` ✅, JSON-LD ✅, canonical apex ✅); `www` `301`→apex ✅; `/robots.txt` `200` ✅; `/sitemap.xml` `200` index + 4 children `200` (205/5,001/2,231/1,033 locs) ✅; unknown route `404` + `X-Robots-Tag: noindex, follow` ✅ *(superseded 2026-12-16: the Pages Functions middleware was removed from the routing path, so that header no longer exists — unmatched routes still return HTTP `404` and `/404.html` carries `<meta name="robots" content="noindex, follow">`)*; GPTBot/ClaudeBot/PerplexityBot/Googlebot/Bingbot all `200` on `/robots.txt` ✅; `npm run check:canonical-hosts` **PASS** (0 failures; legacy domains detached → WARN only).

## 6. Definitions & caveats (apply to every number)

- **Visits/pageviews (RUM):** browser-executed beacon only. Ad-blockers and privacy tools cause a **~10–30% undercount** vs reality. No cookies, no fingerprints, no personal data — aggregates only.
- **Zone requests (edge logs):** every HTTP request hitting Cloudflare, **including bots/crawlers/link-preview fetchers**. Never add these to RUM visits.
- **Free-plan limits:** limited analytics retention windows and sampled datasets (`abr_multiplier` may exceed 1 on large scans — counts can be estimates). Long-term trend history lives in the weekly email/chat reports, not in the dashboard.
- **Counts drift check:** if numbers ever look impossible (e.g. visits ≫ zone requests), suspect beacon duplication first (§1 re-check) before believing the larger number.

## 7. Still manual (needs a human with account access)

1. **Google Search Console:** add domain property `thefreestack.com` (DNS TXT — no `google-site-verification` TXT record exists in the zone yet), then submit `https://thefreestack.com/sitemap.xml`.
2. **Bing Webmaster Tools:** import from GSC (or add site + verify), submit the same sitemap. Bing feeds ChatGPT Search/Copilot.
3. **IndexNow:** ✅ Done 2026-12-16. Key hosted at `https://thefreestack.com/3a935cd4f7ef47108870148a6a182b9d.txt` (from `public/3a935cd4f7ef47108870148a6a182b9d.txt`); `scripts/submit-indexnow.ts` collects all URLs from the live sitemap index+children and POSTs to `api.indexnow.org` (batches of 10,000). First attempt returned `403 SiteVerificationNotCompleted` (verification/propagation lag); retry returned **HTTP 200 — all 8,470 URLs accepted**. Re-run the script after large catalog changes. Optional extra: enable **Crawler Hints** in the zone dashboard (no matching zone-setting/API found on this plan during setup — dashboard toggle under the zone's caching settings); IndexNow submission above is the substantive step either way.
4. **GitHub About → Website** → `https://thefreestack.com` + launch release (still pending from the launch checklist).
