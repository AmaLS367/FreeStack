# auth.md — FreeStack

FreeStack (https://thefreestack.com) is a public, open-source directory of
verified free developer tools, free AI APIs, MCP servers, public APIs, cloud
tiers, databases, learning resources and student benefits. Every listing
cites official provider sources for its limits and card requirements.

## Audience

This document is for AI agents that want to discover and query the FreeStack
catalog on behalf of a user. There are no protected resources: every
endpoint below is public and requires no account, token, or registration.

## Registration

Registration: none. FreeStack has no user accounts, no sign-up, and no OAuth
flow, so there is no registration endpoint to call — do not POST
registrations to this service (there is no `/agent/identity` endpoint).
Agents and humans read the same public catalog anonymously.

## Supported methods

- **anonymous** — the only supported method. Access is immediate and
  unauthenticated; no credential is issued, presented, or required, and
  there is no claim ceremony because no accounts exist to claim.

```json
{
  "identity_types_supported": ["anonymous"],
  "anonymous": {
    "credential_types_supported": [],
    "claim_uri": "https://thefreestack.com/auth.md"
  }
}
```

## Agent flow

1. **Discover** — fetch the API catalog at
   https://thefreestack.com/.well-known/api-catalog (or the OpenAPI
   description at https://thefreestack.com/.well-known/openapi.json) to find
   the public endpoints. Protected Resource Metadata at
   https://thefreestack.com/.well-known/oauth-protected-resource declares
   no authorization servers, no scopes, and no bearer methods, because no
   endpoint requires a bearer token.
2. **Register** — nothing to do. Anonymous is the only supported method:
   there is no registration endpoint (do not POST to `/agent/identity` on
   this service — it does not exist), and no credential is issued.
3. **Call** — request the public endpoints directly, with no
   `Authorization` header or other credential. Cache responses where
   possible; the catalog dataset is published for bulk download.
4. **Claim** — not applicable. No accounts or registrations exist, so there
   is nothing for a user to claim.

## Public endpoints (no credentials required)

- Catalog dataset (full JSON array of offers):
  https://thefreestack.com/_data/catalog-index.json
- Machine-readable catalog index: https://thefreestack.com/.well-known/ai-catalog.json
- API catalog (RFC 9727 linkset): https://thefreestack.com/.well-known/api-catalog
- OpenAPI description: https://thefreestack.com/.well-known/openapi.json
- Health check: https://thefreestack.com/api/health
- Quality report: https://thefreestack.com/api/quality-report
- Recent verifications (RSS): https://thefreestack.com/changelog.xml
- Plain-text site guide: https://thefreestack.com/llms.txt
- MCP search endpoint (AI Search public endpoint, `search` tool):
  https://bb93fc7c-4327-4571-92a8-924240e4b936.search.ai.cloudflare.com/mcp

## Credential use

- FreeStack issues **no** API keys, tokens, or sessions for the resources
  above. Send no credentials to FreeStack.
- Individual third-party providers linked from catalog listings may require
  their own free accounts or API keys (for example, an inference provider).
  Those are issued by the provider directly to you — FreeStack never asks
  for, receives, or stores them. Never send API keys or passwords to
  FreeStack support addresses.

## Etiquette and limits

- Respect https://thefreestack.com/robots.txt and the Content Signals it
  declares (`ai-train=no, search=yes, ai-input=yes`).
- Prefer the catalog dataset/API endpoints over scraping HTML pages, and
  cache responses instead of re-fetching per query.
- Report a wrong quota, card rule, or dead link via
  https://github.com/aniketkolse/FreeStack/issues or
  support@thefreestack.com.
