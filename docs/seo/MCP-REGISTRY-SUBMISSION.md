# MCP Registry & Directory Submission Guide

FreeStack publishes a read-only, unauthenticated Streamable HTTP MCP server for catalog search (`com.thefreestack/catalog-search`).

**Endpoint:** `https://bb93fc7c-4327-4571-92a8-924240e4b936.search.ai.cloudflare.com/mcp`  
**Transport:** `streamable-http`  
**Manifest:** `server.json` (schema `https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json`)  
**Server Card:** `https://thefreestack.com/.well-known/mcp/server-card.json`  
**API Catalog:** `https://thefreestack.com/.well-known/api-catalog`  
**OpenAPI Spec:** `https://thefreestack.com/.well-known/openapi.json`  
**Agent Skill:** `https://thefreestack.com/.well-known/agent-skills/freestack-catalog-search/SKILL.md`

---

## 1. Pre-submission verification (run locally)

```bash
npm run verify && npm run check:internal-links
curl -sS -X POST https://bb93fc7c-4327-4571-92a8-924240e4b936.search.ai.cloudflare.com/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Verify the `tools/list` response matches the live `search` tool referenced in `SKILL.md` and that `server.json` matches the Server Card (`name`, `title`, `description`, `version`, `remotes[0].url`).

---

## 2. Official MCP Registry (`registry.modelcontextprotocol.io`)

FreeStack uses reverse-DNS namespace **`com.thefreestack/catalog-search`**. You must prove DNS control over `thefreestack.com` before publishing.

1. Install the official CLI (`mcp-publisher`):
   ```bash
   brew install mcp-publisher
   # or download the latest release binary from github.com/modelcontextprotocol/registry
   ```
2. Generate an Ed25519 key pair (keep the private key outside git):
   ```bash
   openssl genpkey -algorithm Ed25519 -out ~/.config/freestack-mcp-key.pem
   openssl pkey -in ~/.config/freestack-mcp-key.pem -pubout -out /tmp/freestack-mcp-pub.pem
   ```
3. Add the TXT record returned by `mcp-publisher` (or the documented `v=MCPv1; k=ed25519; p=<base64-pubkey>` record) on `thefreestack.com` in Cloudflare DNS.
4. Authenticate and validate:
   ```bash
   mcp-publisher login dns --domain thefreestack.com --private-key ~/.config/freestack-mcp-key.pem
   mcp-publisher validate server.json
   ```
5. Publish (manual step — never automated without owner approval):
   ```bash
   mcp-publisher publish server.json
   ```

---

## 3. Major MCP Directories (manual submissions)

Submit the same canonical metadata (`com.thefreestack/catalog-search`, `https://thefreestack.com`, `https://github.com/aniketkolse/FreeStack`, Streamable HTTP URL above):

- **Glama** (`glama.ai/mcp/servers`): Add from GitHub repo `aniketkolse/FreeStack` (includes `server.json`).
- **Smithery** (`smithery.ai`): Submit remote Streamable HTTP server URL (zero auth).
- **mcp.so / PulseMCP**: Submit `https://thefreestack.com/.well-known/mcp/server-card.json` + GitHub repo.
- **Awesome MCP Servers PR**: Add FreeStack under Search / Developer Tools referencing `https://thefreestack.com`.

## 4. What stays untouched

- No API keys, OAuth tokens, or accounts are ever required by callers.
- `server.json` never references private credentials.
- Automated builds and CI tests never submit to external registries.
