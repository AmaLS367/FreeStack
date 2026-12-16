# FreeStack — Bing Webmaster Submissions (17 December 2026)

- **Property:** `https://thefreestack.com/` — **verified** in Bing Webmaster Tools (`IsVerified: true`)
- **Credential:** Bing Webmaster Tools API key, stored **outside the repo** (see §1)
- **Automation:** `npm run submit:indexnow` (bulk), `npm run submit:bing` (priority slice)
- **Submission log:** `docs/seo/bing-url-submissions.txt`
- **IndexNow key file:** `https://thefreestack.com/3a935cd4f7ef47108870148a6a182b9d.txt` (`200`)

---

## 1. Credential handling

The Bing Webmaster API key is **never** stored in this repository. It lives in the
local SEO credential store used by the agent tooling:

```
~/.config/opencode-seo/backlinks-api.json   # { "bing_api_key": "…", "bing_verified_sites": ["thefreestack.com"] }
```

That file is created with permissions restricted to the current OS user (on Windows:
`icacls … /inheritance:r`, verified to grant only the owning account).

`scripts/submit-bing-urls.ts` reads the key from the `BING_WEBMASTER_API_KEY`
environment variable only. It deliberately does **not** accept the key as a CLI
argument, which would expose it in shell history and the process list.

---

## 2. Two independent submission paths

Bing exposes two unrelated intake channels. FreeStack uses both, because they have
very different throughput.

| Path | Endpoint | Throughput | Covers | Google impact |
| --- | --- | --- | --- | --- |
| **IndexNow** | `https://api.indexnow.org/IndexNow` | 10,000 URLs per request | Bing, Yandex, Seznam.cz, Naver | None — Google does not implement IndexNow |
| **Bing SubmitUrl** | `ssl.bing.com/webmaster/api.svc/json/SubmitUrlBatch` | **97/day, 1,597/month** for this property | Bing only | None |

IndexNow carries bulk coverage of the whole catalog. The Bing SubmitUrl allowance is
far too small for the catalog, so it is spent on the highest-value URLs first.

---

## 3. Quota math

```
sitemap URLs                          8,473
Bing SubmitUrl allowance per day         97
→ 8,473 / 97 ≈ 87.4 days (~88 days) if the entire catalog were pushed via SubmitUrl
```

Because IndexNow already submitted all 8,473 URLs, the ~88-day ramp is a
**prioritisation nicety, not the only path to coverage**. Its job is to put the
site's strongest pages in Bing's own review queue first instead of relying solely
on crawler discovery.

Quota is read live from `GetUrlSubmissionQuota` at the start of every run and the
batch is clamped to whatever remains, because exceeding the allowance makes Bing
reject the whole batch.

---

## 4. Priority order

`scripts/submit-bing-urls.ts` reads candidates from the live sitemap, so only URLs
the site declares indexable are ever submitted — `needs_review` offers are excluded
from the sitemap and are therefore never submitted. Order is:

1. **Hub pages** — home, `/collections`, `/categories`, `/learning`, `/students`, `/about`, `/explore`, then `/collections/*`, then unpaginated `/category/*`.
2. **Offer pages** — sorted by the catalog's own popularity ranking
   (`src/lib/filters/popularityRankings.ts`, the same comparator the UI sorts by).
3. **Remaining sitemap URLs** — paginated listings and legal pages, last.

Every URL is validated immediately before submission (HTTP `200`, no `robots`
`noindex`, self-referencing canonical). A redirect or a de-indexed page can never
burn a quota slot; rejected URLs are reported and skipped.

---

## 5. Running it

```bash
# Bulk: every sitemap URL to Bing + Yandex + Seznam + Naver (one request)
npm run submit:indexnow

# Bing priority slice (spends up to the remaining daily allowance)
BING_WEBMASTER_API_KEY=… npm run submit:bing

# Inspect quota, progress, and the next URLs in line without submitting
BING_WEBMASTER_API_KEY=… npx tsx scripts/submit-bing-urls.ts --status

# Validate a preview slice without spending quota
BING_WEBMASTER_API_KEY=… npx tsx scripts/submit-bing-urls.ts --dry-run --limit 20
```

Supported flags: `--limit <n>`, `--state <path>`, `--dry-run`, `--status`.
The script exits `0` when the quota is exhausted, so a daily cron job will not
raise a false alarm.

---

## 6. Progress

| Date (UTC) | Path | URLs | Result |
| --- | --- | --- | --- |
| 2026-12-16 19:31 | `SubmitFeed` | `/sitemap.xml` + `/sitemaps/pages.xml` | `200`, status `Pending` |
| 2026-12-16 19:32 | `SubmitUrlBatch` (hubs) | 30 | `200`, all accepted |
| 2026-12-16 19:40 | `SubmitUrlBatch` (top offers) | 67 | `200`, all accepted |
| 2026-12-16 19:40 | IndexNow | **8,473** | HTTP `200`, single batch |

Quota moved `97 → 0` daily and `1,597 → 1,500` monthly, confirming all 97 Bing
submissions were counted. Remaining backlog at close of the first day:
**8,376 URLs**.

The first day's 97 URLs were submitted manually (before this script existed) and are
recorded in `docs/seo/bing-url-submissions.txt` with a `2026-12-16T19:40:00Z`
timestamp so the automated ramp never re-spends those slots.

---

## 7. Bing Webmaster API quirks

Verified by direct calls while building this integration — worth knowing before
automating anything against this API.

- **`SubmitFeed` accepts POST with a JSON body only.** GET returns `405`; POST with
  `siteUrl`/`feedUrl` as query parameters returns `400` `ErrorCode: 8 InvalidParameter`.
  Body-only works: `POST /SubmitFeed?apikey=… {"siteUrl": "…", "feedUrl": "…"}` → `200 {"d":null}`.
- **Read endpoints degrade to empty, not to errors.** `GetRankAndTrafficStats`,
  `GetQueryStats`, `GetCrawlStats`, `GetCrawlIssues` and `GetUrlInfo` can return
  `200` with `d: []` under throttling. `GetUrlInfo` returned real crawl dates on the
  first call and `DateTime.MinValue` (`-62135596800000`) for the same URL afterwards.
  Treat empty results as *unknown*, never as *not indexed*.
- **This domain is still too new for Bing to report on.** Rank, query, crawl and
  issue reports are all empty. That is expected, not a defect.
- Quota and feed state are reliable and consistent: `GetUrlSubmissionQuota` and
  `GetFeeds` both matched our own accounting exactly.

---

## 8. Current state summary

- Bing property verified; sitemap index accepted (4 child sitemaps).
- IndexNow: all 8,473 sitemap URLs submitted once, `200`.
- Bing SubmitUrl: 97 of 8,376 remaining URLs submitted, in the priority order above.
- Daily cron recommended: `npm run submit:bing` once per day until the backlog clears.
