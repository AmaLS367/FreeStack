#!/usr/bin/env tsx
/**
 * Bing Webmaster Tools MCP Server
 *
 * Exposes Bing Webmaster Tools API as Model Context Protocol tools over stdio.
 * Read-only by default for quota/status checks; URL submission requires explicit consent
 * because it spends Bing's daily SubmitUrl allowance.
 *
 * Environment:
 *   BING_WEBMASTER_API_KEY  — Bing Webmaster API key (from .env, never committed)
 *   BING_SITE_URL           — Site URL to query (default: https://thefreestack.com/)
 *
 * Usage:
 *   npx tsx src/mcp/bing-webmaster.ts
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load .env from the project root regardless of the process working
// directory (MCP clients spawn servers from arbitrary directories).
const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(HERE, '..', '..');
dotenv.config({ path: process.env.BING_ENV_FILE ?? path.join(PROJECT_ROOT, '.env'), quiet: true });

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import fs from 'node:fs';

const API_BASE = 'https://ssl.bing.com/webmaster/api.svc/json';
const SITE_URL = process.env.BING_SITE_URL ?? 'https://thefreestack.com/';
const ORIGIN = SITE_URL.replace(/\/$/, '');
const SITEMAP_INDEX_URL = `${ORIGIN}/sitemap.xml`;
const DEFAULT_STATE_PATH = path.join('docs', 'seo', 'bing-url-submissions.txt');

interface Quota {
  DailyQuota: number;
  MonthlyQuota: number;
}

function apiKey(): string {
  const key = process.env.BING_WEBMASTER_API_KEY;
  if (!key) throw new Error('BING_WEBMASTER_API_KEY is not set. Add it to .env (gitignored).');
  return key;
}

async function bingJson(
  endpoint: string,
  options: { method?: string; body?: unknown; query?: Record<string, string> } = {}
): Promise<unknown> {
  const url = new URL(`${API_BASE}/${endpoint}`);
  url.searchParams.set('apikey', apiKey());
  for (const [key, value] of Object.entries(options.query ?? {})) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers: { accept: 'application/json', 'content-type': 'application/json; charset=utf-8' },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Bing ${endpoint} failed: HTTP ${response.status} ${text.slice(0, 300)}`);
  }
  if (!text.trim()) return null;
  return JSON.parse(text);
}

function parseLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, '&'));
}

async function collectSitemapUrls(): Promise<string[]> {
  const indexRes = await fetch(SITEMAP_INDEX_URL);
  if (!indexRes.ok) throw new Error(`Sitemap index fetch failed: HTTP ${indexRes.status}`);
  const indexXml = await indexRes.text();

  if (!indexXml.includes('<sitemapindex')) {
    return parseLocs(indexXml);
  }

  const urls: string[] = [];
  for (const childUrl of parseLocs(indexXml)) {
    const childRes = await fetch(childUrl);
    if (!childRes.ok) {
      throw new Error(`Sitemap child fetch failed (${childUrl}): HTTP ${childRes.status}`);
    }
    urls.push(...parseLocs(await childRes.text()));
  }
  return urls;
}

function readSubmitted(statePath: string): Set<string> {
  if (!fs.existsSync(statePath)) return new Set();
  const lines = fs.readFileSync(statePath, 'utf-8').split(/\r?\n/);
  return new Set(
    lines
      .map((line) => line.split('\t')[0].trim())
      .filter((line) => line.length > 0 && !line.startsWith('#'))
  );
}

function toolResult(text: string) {
  return { content: [{ type: 'text', text }], isError: false };
}

function toolError(message: string) {
  return { content: [{ type: 'text', text: message }], isError: true };
}

const server = new Server(
  {
    name: 'freestack-bing-webmaster',
    version: '1.0.0',
  },
  {
    capabilities: { tools: {} },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'bing_get_quota',
      description:
        'Check the daily and monthly URL submission quota remaining for the verified Bing site.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
    },
    {
      name: 'bing_status',
      description:
        'Combined status: quota remaining, sitemap URL count, already-submitted count, and pending count.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
    },
    {
      name: 'bing_list_sitemap_urls',
      description:
        'List URLs from the site sitemap (read-only, does not submit anything).',
      inputSchema: {
        type: 'object',
        properties: {
          limit: {
            type: 'number',
            description: 'Maximum number of URLs to return (default: 50).',
            minimum: 1,
          },
        },
        additionalProperties: false,
      },
    },
    {
      name: 'bing_submit_urls',
      description:
        'Submit URLs to Bing for indexing. Spends the daily SubmitUrl allowance — use sparingly. Only URLs that return HTTP 200, are not noindex, and self-canonical are accepted.',
      inputSchema: {
        type: 'object',
        properties: {
          limit: {
            type: 'number',
            description: 'Max URLs to submit this run (default: full remaining daily quota).',
            minimum: 1,
          },
          dryRun: {
            type: 'boolean',
            description: 'Validate and preview without submitting (default: false).',
          },
        },
        additionalProperties: false,
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'bing_get_quota': {
        const quota = (await bingJson('GetUrlSubmissionQuota', {
          query: { siteUrl: SITE_URL },
        })) as { d?: Quota } | null;
        const daily = quota?.d?.DailyQuota ?? 0;
        const monthly = quota?.d?.MonthlyQuota ?? 0;
        return toolResult(
          `Bing URL submission quota for ${SITE_URL}\n` +
            `  Daily remaining:   ${daily}\n` +
            `  Monthly remaining: ${monthly}`
        );
      }

      case 'bing_status': {
        const quota = (await bingJson('GetUrlSubmissionQuota', {
          query: { siteUrl: SITE_URL },
        })) as { d?: Quota } | null;
        const daily = quota?.d?.DailyQuota ?? 0;
        const monthly = quota?.d?.MonthlyQuota ?? 0;

        const sitemapUrls = await collectSitemapUrls();
        const submitted = readSubmitted(DEFAULT_STATE_PATH);
        const pending = sitemapUrls.filter((url) => !submitted.has(url));

        return toolResult(
          `Bing status for ${SITE_URL}\n` +
            `  Daily quota remaining:   ${daily}\n` +
            `  Monthly quota remaining: ${monthly}\n` +
            `  Sitemap URLs total:      ${sitemapUrls.length.toLocaleString()}\n` +
            `  Already submitted:       ${submitted.size.toLocaleString()}\n` +
            `  Pending (not submitted): ${pending.length.toLocaleString()}`
        );
      }

      case 'bing_list_sitemap_urls': {
        const limit = (args?.limit as number | undefined) ?? 50;
        const sitemapUrls = await collectSitemapUrls();
        const slice = sitemapUrls.slice(0, limit);
        return toolResult(
          `Sitemap URLs for ${SITE_URL} (showing ${slice.length} of ${sitemapUrls.length}):\n` +
            slice.map((u, i) => `  ${i + 1}. ${u}`).join('\n')
        );
      }

      case 'bing_submit_urls': {
        const limit = args?.limit as number | undefined;
        const dryRun = args?.dryRun === true;

        const quota = (await bingJson('GetUrlSubmissionQuota', {
          query: { siteUrl: SITE_URL },
        })) as { d?: Quota } | null;
        const daily = quota?.d?.DailyQuota ?? 0;

        const sitemapUrls = await collectSitemapUrls();
        const submitted = readSubmitted(DEFAULT_STATE_PATH);
        const pending = sitemapUrls.filter((url) => !submitted.has(url));

        const requested = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Number(limit) : NaN;
        const cap = dryRun
          ? (Number.isFinite(requested) ? Math.min(requested, pending.length) : Math.min(pending.length, daily > 0 ? daily : 97))
          : Math.min(daily, Number.isFinite(requested) ? requested : daily);

        if (cap <= 0) {
          return toolResult(
            `[submit-bing] daily quota exhausted (daily ${daily}); nothing to submit. Re-run after the Bing quota resets.`
          );
        }

        const slice = pending.slice(0, cap);
        const accepted: string[] = [];
        const rejected: Array<{ url: string; reason: string }> = [];

        for (const url of slice) {
          try {
            const response = await fetch(url, { redirect: 'manual' });
            if (response.status !== 200) {
              rejected.push({ url, reason: `HTTP ${response.status}` });
              continue;
            }
            const html = await response.text();
            if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html)) {
              rejected.push({ url, reason: 'noindex' });
              continue;
            }
            const canonical = /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i.exec(html)?.[1];
            if (canonical && canonical !== url) {
              rejected.push({ url, reason: `canonical -> ${canonical}` });
              continue;
            }
            accepted.push(url);
          } catch (error) {
            rejected.push({ url, reason: `fetch error: ${String(error).slice(0, 80)}` });
          }
        }

        let lines: string[] = [];
        lines.push(`Bing submit for ${SITE_URL}`);
        lines.push(`  Attempted: ${slice.length}`);
        lines.push(`  Accepted:  ${accepted.length}`);
        lines.push(`  Rejected:  ${rejected.length}`);
        lines.push(`  Dry run:   ${dryRun}`);
        if (rejected.length > 0) {
          lines.push('');
          lines.push('Rejected:');
          for (const bad of rejected.slice(0, 10)) {
            lines.push(`  - ${bad.url} — ${bad.reason}`);
          }
        }
        if (accepted.length > 0 && !dryRun) {
          await bingJson('SubmitUrlBatch', {
            method: 'POST',
            body: { siteUrl: SITE_URL, urlList: accepted },
          });
          fs.mkdirSync(path.dirname(DEFAULT_STATE_PATH), { recursive: true });
          const header = fs.existsSync(DEFAULT_STATE_PATH)
            ? ''
            : `# Bing SubmitUrl log for ${SITE_URL}\n# One URL per line, in submission order. Lines starting with # are ignored.\n`;
          const stamp = new Date().toISOString();
          fs.appendFileSync(
            DEFAULT_STATE_PATH,
            `${header}${accepted.map((u) => `${u}\t${stamp}`).join('\n')}\n`
          );
          const after = (await bingJson('GetUrlSubmissionQuota', {
            query: { siteUrl: SITE_URL },
          })) as { d?: Quota } | null;
          lines.push(`  Submitted: ${accepted.length} -> HTTP 200`);
          lines.push(`  Daily quota now: ${after?.d?.DailyQuota ?? '?'}`);
          lines.push(`  Logged to: ${DEFAULT_STATE_PATH}`);
        } else if (accepted.length > 0 && dryRun) {
          lines.push(`  Would submit: ${accepted.length} (dry run, no quota spent)`);
        }

        return toolResult(lines.join('\n'));
      }

      default: {
        return toolError(`Unknown tool: ${name}`);
      }
    }
  } catch (error) {
    return toolError(`Bing MCP error: ${error instanceof Error ? error.message : String(error)}`);
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[bing-mcp] server ready on stdio');
