# FreeStack — AI Citation Tracking Playbook (50-Prompt Panel)

- **Aligned with:** [`docs/seo/AI-CITATION-METHODOLOGY.md`](./seo/AI-CITATION-METHODOLOGY.md) (expands the 15-prompt baseline panel into a 50-prompt, multi-region tracking sheet; zero contradictions in definitions or controls).
- **Tracking sheet:** [`docs/seo/ai-citation-tracking-template.csv`](./seo/ai-citation-tracking-template.csv)
- **Canonical claim source:** [`data/site-facts.json`](../data/site-facts.json) (`8,468` offers, `8,272` verified, `196` `needs_review`, `8,437` no-card; `11` categories, `16` curated collections).
- **Privacy & analytics confirmation:** **Zero** extra client analytics scripts, pixels, cookies, or trackers were added for AI citation tracking. Site measurement remains strictly cookieless Cloudflare Web Analytics (`static.cloudflareinsights.com`).

## 1. Tracked Engines (4)

| Engine | Capture Method | What Drives Grounding |
| :--- | :--- | :--- |
| **ChatGPT** | Logged-out web session (Search enabled) | Web index + `OAI-SearchBot` crawl access |
| **Google AI Overviews / AI Mode** | Logged-out SERP capture (match region) | Google index + structured data + rich factual copy |
| **Perplexity** | Logged-out web session | Live web retrieval + `PerplexityBot` crawl access |
| **Copilot** | Logged-out Bing Copilot session | Bing index + IndexNow / Bing Webmaster submissions |

## 2. Recorded Fields Per Prompt & Engine

For each of the 50 non-branded prompts in `docs/seo/ai-citation-tracking-template.csv`, record:

1. **Citation present** (`yes` / `no`) — `thefreestack.com` appears as a clickable cited link.
2. **Exact cited URL** — e.g. `https://thefreestack.com/collections/free-llm-apis` (or blank).
3. **Brand mention without link** (`yes` / `no`) — answer names FreeStack without linking.
4. **Competing domains cited** — semicolon-separated list (e.g. `github.com;free-for.dev;groq.com`).
5. **Accuracy of quoted limit** (`accurate` / `inaccurate` / `n/a`) — verified directly against official provider docs and `data/offers/**`. A mention quoting the wrong limit counts as a **failure**, matching `AI-CITATION-METHODOLOGY.md`.

## 3. Prompt Panel Composition (50 Non-Branded Prompts)

| Bucket | Count | Focus |
| :--- | :---: | :--- |
| Free LLM & multimodal APIs | 10 | Text/chat LLM APIs, image, audio/TTS, embeddings, rate limits |
| Zero-friction access | 8 | No credit card, no phone verification, no KYC, permanent vs. trial |
| Free databases, hosting & auth | 8 | Postgres, MongoDB, Redis, serverless hosting, static sites, auth |
| MCP servers | 6 | Official MCP servers, directories, GitHub/Playwright/DB integrations |
| Student perks | 4 | Student developer packs, no-`.edu` alternatives |
| Provider comparisons | 4 | Head-to-head free-tier checks (incl. `Groq vs Cerebras free tier`) |
| Regional & international | 10 | India / no international card (2), Brazil (2), LATAM (2), Indonesia (2), Japan (2) |
| **Total** | **50** | All non-branded; zero "FreeStack" entity bias |

## 4. Scoring & Cadence

Use the same three separate metrics defined in `AI-CITATION-METHODOLOGY.md`:

```text
mention_rate  = prompts with brand mention (linked or unlinked) / 50
citation_rate = prompts with clickable thefreestack.com link / 50
accuracy_rate = prompts with limit_quote_accurate=accurate / mentioned prompts
```

- **Sample-size honesty**: With `n = 50`, each prompt represents **2%**. Report exact `n` and date alongside every score; treat shifts under `±4%` (`≤ 2` prompts) as noise.
- **Cadence**: Run **weekly** for the first 12 weeks post-launch, then **monthly** (plus within 72 hours of catalog changes `> 100` offers or major schema updates).
- **Controls**: Logged out, private/incognito window, no account memory, match declared region (VPN or local test where needed), capture screenshots outside the public repo if archiving evidence.
- **Important**: Do **not** commit personal browser cookies, session data, or paid API keys. Store completed run copies as `docs/seo/ai-citation-run-YYYY-MM-DD.csv`.
