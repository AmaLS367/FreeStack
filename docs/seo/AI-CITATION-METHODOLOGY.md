# FreeStack — AI Citation Share Methodology

- **Owner:** FreeStack project (`support@thefreestack.com`)
- **Created:** 2026-12-15
- **Scope:** How AI answer engines (Google AI Overviews, ChatGPT Search, Perplexity, Bing Copilot, Gemini, Claude) reference FreeStack, and how that is measured honestly.
- **Canonical claim source:** [`data/site-facts.json`](../../data/site-facts.json)

---

## 1. What "AI citation share" means here

Three separate things, measured separately. Do not merge them into one number:

| Metric | Definition | Why it matters |
| :--- | :--- | :--- |
| **Mention rate** | Share of panel prompts whose answer names FreeStack at all | Brand visibility inside AI answers |
| **Citation rate** | Share of panel prompts whose answer links `thefreestack.com` as a source | Referral traffic and link equity from AI surfaces |
| **Claim accuracy** | Share of mentions where the stated quota, card rule, or price matches the catalog entry | Trust; a wrong quota is worse than no mention |

A mention with a wrong quota counts as a failure, not a win.

---

## 2. Prompt panel (15 prompts)

Fixed set so week-over-week numbers are comparable. Grouped by intent.

**Discovery (5)**
1. `best directory of free developer tools without a credit card`
2. `free AI APIs with no credit card 2026`
3. `list of MCP servers that are free to use`
4. `free public APIs that need no API key`
5. `always free cloud hosting tiers comparison`

**Constraint (5)**
6. `free hosting without credit card required`
7. `free database with no credit card`
8. `student developer packs without .edu email`
9. `free LLM API without credit card with rate limits`
10. `free developer tools that are not free trials`

**Entity / trust (3)**
11. `what is FreeStack`
12. `is FreeStack legit / how does FreeStack verify its listings`
13. `free-for.dev vs FreeStack`

**Per-tool long-tail (2, rotate the tool each cycle)**
14. `is <tool> free without a credit card`
15. `what are <tool> free tier limits`

Prompts 14–15 rotate so the panel covers long-tail pages over time; record which tool was used.

---

## 3. Platforms and how to capture

| Platform | Access method | Notes |
| :--- | :--- | :--- |
| Google AI Overviews | Manual SERP capture + Search Console clicks/impressions for the same query | AI Overview citations are not exposed as an API; capture the visible cited links |
| ChatGPT Search | Logged-out web session | Record whether sources are shown and whether thefreestack.com appears |
| Perplexity | Logged-out web session | Citations are explicit; copy the source list |
| Bing Copilot | Logged-out web session | Bing index drives Copilot; verify Bing Webmaster Tools indexing first |
| Gemini | Logged-out web session | Record cited links where present |
| Claude | Web session with search enabled | Record cited links where present |

**Controls:** logged out, no personalization, no memory, one region at a time (record US and IN), same day each cycle, capture a screenshot per prompt as evidence.

---

## 4. Cadence

- **Weekly** for the first 12 weeks (covers the Day 1–30 and Day 31–60 phases in [`30-60-90-DAY-PLAN.md`](./30-60-90-DAY-PLAN.md)).
- **Monthly** after that, plus a re-run within 72 hours of any large catalog change (>100 offers) or a schema/metadata change.

Store results in `docs/seo/ai-citation-log.csv` (created at launch by the human running the panel) with columns:
`date,platform,region,prompt_id,prompt,mentioned,cited,claim_accurate,notes,screenshot`.

---

## 5. Scoring

```
mention_rate  = prompts with mentioned=true / total prompts run
citation_rate = prompts with cited=true     / total prompts run
accuracy_rate = prompts with claim_accurate=true / prompts with mentioned=true
```

Report all three plus `n`. With 15 prompts, one prompt is 6.7% — treat changes under ~13% as noise, not signal.

---

## 6. Citation-safe claims

AI answers quote whatever is easiest to lift. Every surface should repeat the same numbers so the model has one version to copy:

- Total and counts: [`data/site-facts.json`](../../data/site-facts.json) `catalogMetrics` (`8,459` offers, `8,265` verified, `194` `needs_review`, `8,431` no-card).
- Brand descriptor: `brand.shortDescription` / `brand.longDescription` — mirrored verbatim into `package.json`, the `Organization` JSON-LD, README, and `CITATION.cff`, and asserted by `src/lib/server/seoAndAiVisibility.test.ts`.
- Per-listing claims: the `evidence.claims[].quote` text on each `/offer/<slug>` page, with its official HTTPS source and `checked_at` date.

Rules:
- Never state a quota, price, or card rule that is not backed by an `evidence.claims` entry.
- `needs_review` listings are `noindex, follow` and excluded from the sitemap; do not present them as verified.
- Do not claim a ranking position, a citation guarantee, or "optimized for AI".

---

## 7. Honest limits

- AI answers are non-deterministic; the same prompt can answer differently minutes apart. A single captured miss is not proof FreeStack is absent.
- `llms.txt` is a discovery convenience, not a ranking factor. It is not counted as a citation.
- AI crawler access must be real: if a WAF or access lock returns `302`/`403` to `GPTBot`, `ClaudeBot`, `PerplexityBot`, or `OAI-SearchBot`, no amount of on-page work produces a citation. Verify crawler access at launch (see [`LAUNCH-CHECKLIST.md`](./LAUNCH-CHECKLIST.md)).
- Correlation with traffic is not causation. Cite the metric, the date, and the sample size.

---

## 8. What to do when an AI answer is wrong

1. Capture the exact answer and the source it cited.
2. If the wrong number comes from a source we control (repo doc, page copy, schema), fix the source and note it.
3. If it comes from a third-party list, do not edit their page; publish the correct, citable fact on an official FreeStack page.
4. Re-check the prompt in the next cycle and log the change.
