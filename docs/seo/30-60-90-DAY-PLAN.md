# FreeStack — 30 / 60 / 90-Day Organic Visibility & Distribution Plan

- **Launch Date:** 16 December 2026, 2:30 PM IST
- **Goal:** Build durable non-brand rankings, AI citation share, and genuine developer backlinks without spam, fake reviews, or paid link schemes.

---

## Days 1–30: Indexing, Launch Momentum & Initial Authority

### Week 1 (Dec 16–22): Launch & Core Distribution
- **Technical Indexing:** Complete GSC + Bing Webmaster Tools verification, submit `sitemap.xml`, enable Cloudflare Crawler Hints (IndexNow), request indexing for the 10 core hubs.
- **GitHub `v1.0.0` Release:** Publish tagged release with full metrics & live links (`thefreestack.com`).
- **Community Showcases (Value-First, Transparent, Zero Spam):**
  - **Hacker News (`Show HN`):** Focus on engineering craft — *"Show HN: FreeStack – Open-source directory of 8,459 free dev tools, 5,000 MCP servers & 108 free AI APIs (97.7% live-verified, 0 cookies, 0 trial bait)"*. Share the verification audit methodology and how `8,669` pages ship as static HTML on Cloudflare Pages.
  - **Reddit (tailored per subreddit rules — never cross-post identical ads):**
    - `r/webdev` / `r/SideProject` / `r/opensource`: Share the engineering story, open AGPL-3.0 dataset, and zero-cookie/zero-trial design.
    - `r/ClaudeAI` / `r/mcp` / `r/LocalLLaMA`: Share the filtered **5,000 Free MCP Servers** hub (`/category/mcp`) and **108 Free AI & LLM APIs** hub (`/collections/free-llm-apis`) with real RPM/context limits.
    - `r/developersIndia` / `r/learnprogramming`: Share **No-Credit-Card tools** (`/collections/no-credit-card`), **Student Dev Tools (No `.edu`)** (`/collections/student-no-edu`), and **Free Learning Hub** (`/learning`).
  - **Product Hunt & Dev Communities:** Launch on Product Hunt, publish a transparent technical breakdown on **Dev.to** and **Hashnode** (*"How we HTTP-verified 8,459 free developer tools and removed 179 dead links"*).

### Weeks 2–4: High-Signal Backlinks & Directory Citations
- Submit PRs to relevant **GitHub Awesome Lists** (`awesome-mcp-servers`, `awesome-free-apps`, `awesome-public-apis`, `awesome-ai-devtools`) strictly where FreeStack genuinely fits contributor guidelines.
- Pitch developer newsletters with concrete data angles (e.g., *Console.dev*, *TLDR Dev*, *Bytes*, *Changelog*, *AI Engineer*): lead with the open JSON dataset (`/.well-known/ai-catalog.json`) and live audit findings (`179` dead links found across popular free lists).
- Answer high-intent questions on **Quora**, **Stack Overflow Discussions**, and **GitHub Discussions** (e.g., *"What are the best free LLM APIs without a credit card?"*) by giving a complete direct answer first and citing the relevant FreeStack collection URL naturally only when helpful.

---

## Days 31–60: Query-Driven Expansion & CTR Tuning

- **GSC Query Mining:** Export top impressions with position `8–25` or low CTR; tighten `<title>` and `<meta description>` wording on matching `/collections/*` and `/category/*` hubs.
- **High-Demand Comparison & Stack Guides:** Based on real GSC queries, add 3–5 new constraint-driven collections in `src/lib/seo/collections.ts` (for example: *Free Vector Databases (No Card)*, *Free Auth & Email APIs*, *Free GPU Notebooks*, *Free Coding Agents*).
- **Automated Link Freshness Cadence:** Run `npm run check:links` and publish a short monthly *"FreeStack Catalog Audit"* note on `/about` and GitHub Releases — recurring verifiable freshness is one of the strongest signals for both Google and AI search engines.

---

## Days 61–90: Compounding Authority & AI Citation Tracking

### Weekly AI Visibility Tracking Panel (15 Prompts)
Run these prompts every 2 weeks across **Google AI Overviews**, **ChatGPT Search**, **Perplexity**, **Claude**, and **Bing Copilot**, logging: *(a) whether `thefreestack.com` is cited, (b) whether entity facts are accurate vs. `freestack.co.uk` / `freestack.tools`, and (c) which competing pages were cited*:

1. `"What is FreeStack (thefreestack.com)?"`
2. `"Best directory of free developer tools with no credit card"`
3. `"Free LLM APIs without a credit card 2026"`
4. `"Best open-source directory of MCP servers for Claude and Cursor"`
5. `"Free public APIs with no API key required"`
6. `"CORS enabled free public APIs for frontend projects"`
7. `"Always free PostgreSQL databases without credit card"`
8. `"Always free cloud hosting platforms with no trial expiry"`
9. `"Alternative to free-for.dev with verified limits"`
10. `"Free student developer tools without a .edu email"`
11. `"Is NVIDIA NIM API free without a credit card?"`
12. `"What are Supabase free plan limits and pause rules?"`
13. `"Official MCP servers list for TypeScript and Python"`
14. `"Free AI web scraping and search APIs like Firecrawl and Tavily"`
15. `"Free computer science courses and developer roadmaps without paywalls"`
