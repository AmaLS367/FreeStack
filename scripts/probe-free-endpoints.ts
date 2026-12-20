/**
 * Optional live endpoint probe script (feature-flag OFF by default).
 *
 * NEVER runs during local builds or CI `npm run verify`. Only issues HTTP
 * requests when `ENABLE_LIVE_PROBES=true` is explicitly set in the environment.
 *
 * Strict allowlist: only public, lightweight model-list endpoints where public
 * documentation permits basic connectivity checks. Providers requiring personal
 * tokens or unclear automated polling terms are explicitly listed as skipped
 * rather than guessed.
 */
import fs from 'node:fs';
import path from 'node:path';

interface ProbeTarget {
  slug: string;
  name: string;
  url: string;
  method: 'GET';
  envKey?: string;
  termsNote: string;
}

interface ProbeResult {
  slug: string;
  name: string;
  url: string;
  ok: boolean;
  status: number | null;
  latencyMs: number | null;
  checkedAt: string;
  error: string | null;
}

const PROBE_ALLOWLIST: readonly ProbeTarget[] = [
  {
    slug: 'llm7-io-anonymous-free-gateway',
    name: 'LLM7.io Anonymous Gateway',
    url: 'https://api.llm7.io/v1/models',
    method: 'GET',
    termsNote: 'Public unauthenticated OpenAI-compatible /v1/models listing.',
  },
];

const SKIPPED_PROVIDERS = [
  {
    name: 'OpenRouter',
    reason: 'Requires explicit API key and owner review of automated polling terms before enabling.',
  },
  {
    name: 'Groq',
    reason: 'Rate-limited per API key; enable only with dedicated read-only probe secret and ENABLE_LIVE_PROBES=true.',
  },
  {
    name: 'Google Gemini API',
    reason: 'Requires API key; automated token pings should stay manual/opt-in to respect free quota.',
  },
  {
    name: 'Cloudflare Workers AI',
    reason: 'Account-scoped API token required; excluded from unauthenticated probes.',
  },
];

const OUT_PATH = path.resolve(process.cwd(), 'data/enrichment/endpoint-status.json');
const TIMEOUT_MS = 8_000;

async function probeOne(target: ProbeTarget): Promise<ProbeResult> {
  const checkedAt = new Date().toISOString();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'User-Agent': 'FreeStack-Status-Probe/1.0 (+https://thefreestack.com/status)',
  };
  if (target.envKey) {
    const token = process.env[target.envKey];
    if (!token) {
      return {
        slug: target.slug,
        name: target.name,
        url: target.url,
        ok: false,
        status: null,
        latencyMs: null,
        checkedAt,
        error: `Skipped: ${target.envKey} not configured`,
      };
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(target.url, {
      method: target.method,
      headers,
      signal: controller.signal,
    });
    return {
      slug: target.slug,
      name: target.name,
      url: target.url,
      ok: res.ok,
      status: res.status,
      latencyMs: Date.now() - started,
      checkedAt,
      error: res.ok ? null : `HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      slug: target.slug,
      name: target.name,
      url: target.url,
      ok: false,
      status: null,
      latencyMs: null,
      checkedAt,
      error: err instanceof Error ? err.message : 'Request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main(): Promise<void> {
  if (process.env.ENABLE_LIVE_PROBES !== 'true') {
    console.log(
      '[probe-free-endpoints] ENABLE_LIVE_PROBES is not "true" — skipping all outbound requests.'
    );
    return;
  }

  const probes: ProbeResult[] = [];
  for (const target of PROBE_ALLOWLIST) {
    probes.push(await probeOne(target));
  }

  const payload = {
    schemaVersion: '1.0.0',
    enabled: true,
    generatedAt: new Date().toISOString(),
    note: 'Manual allowlisted lightweight endpoint checks. Never runs during standard builds.',
    allowlistCount: PROBE_ALLOWLIST.length,
    skippedProviders: SKIPPED_PROVIDERS,
    probes,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`[probe-free-endpoints] wrote ${probes.length} probe results to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error('[probe-free-endpoints] Failed:', err);
  process.exit(1);
});
