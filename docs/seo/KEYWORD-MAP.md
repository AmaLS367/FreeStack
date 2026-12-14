# FreeStack — Keyword-to-Page Architecture Map

- **Last Updated:** 2026-12-14
- **Note on Search Volume:** No third-party keyword tool (Ahrefs/Semrush) was queried; therefore **zero search volumes are fabricated**. Clusters are prioritized by developer intent, competitive gap vs. the 6 audited competitors, and FreeStack's verified catalog inventory.

---

## 1. Non-Brand Primary Keyword Clusters Mapped to Canonical Routes

| Cluster | Primary Target Keywords (Non-Brand) | Search Intent | Canonical FreeStack URL | Supporting Internal Links |
| :--- | :--- | :--- | :--- | :--- |
| **Core Directory** | `free developer tools`, `free dev tools directory`, `free developer tools no credit card`, `free-for.dev alternative` | Discovery / Comparison | `/` & `/explore` | `/collections/no-credit-card`, `/categories`, `/about` |
| **No Credit Card** | `free developer tools without credit card`, `free cloud tools no credit card`, `always free tools no card` | Constraint / Transactional | `/collections/no-credit-card` | `/collections/free-databases-no-card`, `/collections/always-free-cloud` |
| **Free AI & LLM APIs** | `free AI APIs`, `free LLM API no credit card`, `free AI tools for developers`, `free Gemini Groq OpenRouter API limits` | Developer Integration | `/collections/free-llm-apis` & `/category/ai-ml` | Offer pages (NVIDIA NIM, Gemini, Groq, OpenRouter, Cerebras) |
| **MCP Servers (Core)** | `free MCP servers directory`, `Model Context Protocol servers list`, `MCP servers for Claude and Cursor` | Discovery / Integration | `/category/mcp` | `/collections/official-mcp-servers`, `/collections/typescript-mcp-servers`, `/collections/python-mcp-servers` |
| **Official & Filtered MCP** | `official MCP servers`, `TypeScript MCP servers`, `Python MCP servers`, `local stdio MCP servers`, `remote cloud MCP servers` | Filtered Technical | `/collections/official-mcp-servers`, `/collections/typescript-mcp-servers`, `/collections/python-mcp-servers`, `/collections/local-mcp-servers`, `/collections/cloud-mcp-servers` | `/category/mcp`, `/offer/official-mcp-registry`, `/offer/official-mcp-inspector` |
| **Public APIs (General)** | `free public APIs`, `free REST APIs for developers`, `public-apis alternative` | Discovery / Prototyping | `/category/apis-integrations` | `/collections/no-api-key-apis`, `/collections/cors-enabled-apis` |
| **No-API-Key & CORS APIs** | `free public APIs no API key`, `free APIs without authentication`, `CORS enabled free public APIs` | Instant Integration | `/collections/no-api-key-apis` & `/collections/cors-enabled-apis` | `/category/apis-integrations`, `/collections/no-credit-card` |
| **Free Databases** | `free PostgreSQL database no credit card`, `free serverless database`, `Supabase vs Neon free tier limits` | Architecture / Comparison | `/collections/free-databases-no-card` & `/category/databases-backend` | Offer pages (Supabase, Neon, Turso, MongoDB Atlas M0, Upstash) |
| **Always-Free Cloud** | `always free cloud hosting`, `free static site hosting`, `free serverless hosting no credit card` | Deployment | `/collections/always-free-cloud` & `/category/cloud-hosting` | Offer pages (Cloudflare Pages, Vercel Hobby, Render, Oracle Always Free) |
| **Student Perks & Learning** | `free student developer packs`, `student developer tools without edu email`, `free computer science courses` | Educational / Eligibility | `/students`, `/collections/student-no-edu`, `/learning` | `/category/student-benefits`, `/category/learning` |
| **Per-Tool Limit Queries (Long-Tail)** | `"[Tool Name] free tier limits"`, `"is [Tool Name] free without credit card"`, `"does [Tool Name] free tier expire"` | Question / Zero-Click AEO | `/offer/:slug` (`8,458` pages) | Parent `/category/:slug` + matching `/collections/*` |
| **Brand & Disambiguation** | `FreeStack`, `thefreestack`, `FreeStack GitHub`, `FreeStack MCP directory`, `FreeStack free AI APIs` | Navigational | `/` & `/about` & `github.com/aniketkolse/FreeStack` | `/collections`, `/llms.txt` |

---

## 2. AEO Question-Targeting Pattern (40–60 Word Direct Answers)

Every high-priority route answers natural-language and voice queries directly in visible text **and** matching `FAQPage` JSON-LD:

- **Homepage (`/`):** *"What is FreeStack?"*, *"Do FreeStack developer tools require a credit card?"*, *"How is FreeStack better than static lists like free-for.dev or public-apis?"*, *"Does FreeStack require an account or track my bookmarks?"*
- **Curated Collections (`/collections/:slug`):** 3 constraint-specific Q&As per hub (36 total).
- **Offer Detail Pages (`/offer/:slug`):** *"Is [Tool] free without a credit card?"*, *"What are the free tier limits for [Tool]?"*, *"Does [Tool] free access expire?"* — rendered visibly in `Quick answers about [Tool]` AND in `FAQPage` JSON-LD.

---

## 3. Cannibalization Guardrails

1. `/search` and `/saved` are strictly `noindex, follow` (and `X-Robots-Tag: noindex, follow`) so dynamic query pages never compete with canonical `/category/:slug` or `/collections/:slug` hubs.
2. Filtered query parameters on `/explore`, `/category/:slug`, and `/collections/:slug` automatically flip `<meta name="robots">` to `noindex, follow` while keeping canonical pointed to the clean URL.
3. Paginated category routes (`/category/:slug/page/:n`) use self-referencing canonicals + `rel="prev"`/`rel="next"` and omit `FAQPage` JSON-LD (FAQ schema stays only on Page 1) so deep pages support crawl discovery without competing with Page 1.
