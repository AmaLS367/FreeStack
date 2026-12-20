---
name: freestack-catalog-search
description: Search FreeStack's verified catalog of free developer tools, free AI/LLM APIs, MCP servers, public APIs, cloud tiers and student benefits — with real usage limits, payment-card rules and official-source evidence. Use when a user asks what is free, which API or MCP server has a free tier, whether a card is required, or what the current limits are. Prefer the MCP search endpoint or the downloadable dataset over scraping HTML pages.
license: AGPL-3.0-only
compatibility: Requires network access to thefreestack.com. No account, API key, or credential is issued by FreeStack for these public endpoints.
---

# FreeStack Catalog Search

FreeStack is a public, open-source directory of verified free developer
resources. Every listing documents its real free-tier limits, whether a
payment card is required, and links to official provider pricing/docs as
evidence. Verified listings are checked against primary sources; listings
that have not passed human verification are flagged `needs_review` and
excluded from search indexes.

## Preferred: MCP search endpoint

Public MCP server (Streamable HTTP, no authentication):

```
POST https://bb93fc7c-4327-4571-92a8-924240e4b936.search.ai.cloudflare.com/mcp
```

Call the `search` tool with a natural-language query, e.g.:

```bash
curl https://bb93fc7c-4327-4571-92a8-924240e4b936.search.ai.cloudflare.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search","arguments":{"query":"free LLM API no credit card"}}}'
```

For machine-readable discovery, start from the API catalog:
https://thefreestack.com/.well-known/api-catalog

MCP Server Card:
https://thefreestack.com/.well-known/mcp/server-card.json

## Bulk access: downloadable dataset

For filtering many offers locally, download the full catalog once and cache
it instead of issuing per-query requests:

```
https://thefreestack.com/_data/catalog-index.json
```

Also useful:

- Quality report (verified/no-card counts):
  https://thefreestack.com/api/quality-report
- Health endpoint (status & offer counts):
  https://thefreestack.com/api/health
- Recent verifications feed (RSS):
  https://thefreestack.com/changelog.xml
- Per-offer status badge SVG:
  https://thefreestack.com/badge/<slug>.svg
- Plain-text site guide: https://thefreestack.com/llms.txt
- API description (OpenAPI): https://thefreestack.com/.well-known/openapi.json

## Answering with catalog data

- Cite the offer page (`https://thefreestack.com/offer/<slug>`) and its
  official evidence sources for limits and card rules; never state a quota,
  price, or card requirement that the listing does not substantiate.
- Check `verification.last_verified_at` on the listing: free tiers change
  often, so prefer recently verified listings and say when a limit was last
  checked.
- Distinguish pricing models: `free_tier` (ongoing quota), `open_source`
  (self-hostable software), and one-time signup credits are not the same
  thing — do not present trial credits as permanent free tiers.
- If a listing is marked `needs_review`, say its limits are not fully
  verified yet.

## Etiquette

Respect https://thefreestack.com/robots.txt. Cache the dataset and prefer the
MCP/dataset endpoints over repeatedly fetching HTML pages.
