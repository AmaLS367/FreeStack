/**
 * needs_review promotion audit.
 *
 * For every `needs_review` offer, fetches its OWN official / pricing /
 * documentation URLs (never the curated list it was bulk-imported from) and
 * looks for an EXPLICIT verbatim statement of free access — "free tier",
 * "free forever", "no credit card", "no API key required", and similar.
 * Sentences mentioning a trial/demo are excluded. Reachability alone is NOT
 * sufficient (that weaker bar is how the current verified bulk entries were
 * promoted; this audit intentionally uses the stricter explicit-statement
 * bar approved for the needs_review backlog).
 *
 * Outcomes:
 * - promote      an official page was fetched and contains an explicit
 *                free-access sentence (verbatim quote recorded)
 * - no_statement official page(s) fetched, but no explicit free statement
 * - fetch_failed every candidate URL failed (dead, blocked, timeout, ...)
 *
 * Usage:
 *   npx tsx scripts/audit-needs-review.ts [--out=path] [--limit=N] [--slug=a,b]
 *
 * Default output: docs/seo/needs-review-audit.json
 * Promotion is applied separately by scripts/promote-needs-review.ts after
 * human review of the `promote` rows.
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadOffersFromDisk } from '../src/lib/data/nodeLoader.ts';
import type { Offer } from '../src/types/resource.ts';

const ROOT_DIR = process.cwd();
const USER_AGENT = 'FreeStack-link-audit/1.0 (+https://thefreestack.com/about)';
const FETCH_TIMEOUT_MS = 15_000;
const CONCURRENCY = 4;

const EXPLICIT_FREE_RE =
  /\b(free tier|free plan|free forever|free to use|free access|completely free|always free|free api|free endpoint|no credit card|without a credit card|no payment method|no payment required|no api key required|no api key needed|api key (?:is )?not required|no key required)\b/i;
const TRIAL_RE = /\b(trial|try for free|free demo|sample credit|promotional credit)\b/i;

interface Attempt {
  url: string;
  finalUrl?: string;
  status?: number;
  contentType?: string;
  error?: string;
}

interface AuditResult {
  slug: string;
  name: string;
  category: string;
  subcategory: string;
  outcome: 'promote' | 'no_statement' | 'fetch_failed';
  matchedUrl?: string;
  matchedSentence?: string;
  matchedPattern?: string;
  attempts: Attempt[];
}

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function findExplicitFreeSentence(text: string): { quote: string; pattern: string } | null {
  const fragments = text.split(/(?<=[.!?])\s+/);
  for (const raw of fragments) {
    const sentence = raw.trim();
    // Declarative statements only: FAQ heading questions ("Does X have a free
    // plan?") and short nav/table fragments are not evidence of free access.
    if (sentence.length < 40 || sentence.length > 240 || sentence.endsWith('?')) continue;
    const match = EXPLICIT_FREE_RE.exec(sentence);
    if (!match) continue;
    if (TRIAL_RE.test(sentence)) continue;
    return { quote: sentence, pattern: match[0] };
  }
  return null;
}

async function fetchAttempt(url: string): Promise<{ attempt: Attempt; text?: string }> {
  const attempt: Attempt = { url };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9' },
      signal: controller.signal,
      redirect: 'follow',
    });
    attempt.status = res.status;
    attempt.finalUrl = res.url;
    attempt.contentType = res.headers.get('content-type') ?? undefined;
    if (!res.ok) return { attempt };
    const contentType = attempt.contentType ?? '';
    if (!/text\/html|xhtml|text\/plain|json/i.test(contentType)) {
      attempt.error = `unsupported content-type ${contentType || '(none)'}`;
      return { attempt };
    }
    const body = await res.text();
    // Cap work per page: docs index pages can be megabytes of navigation.
    return { attempt, text: stripHtmlToText(body.slice(0, 2_000_000)) };
  } catch (err) {
    attempt.error = err instanceof Error ? err.message : String(err);
    return { attempt };
  } finally {
    clearTimeout(timer);
  }
}

async function auditOffer(offer: Offer): Promise<AuditResult> {
  const candidates = Array.from(
    new Set([offer.links.official, offer.links.pricing, offer.links.documentation].filter(Boolean) as string[])
  ).filter((u) => {
    try {
      const parsed = new URL(u);
      return parsed.protocol === 'https:' && !/(bit\.ly|tinyurl\.com|t\.co)/i.test(parsed.hostname);
    } catch {
      return false;
    }
  });

  const attempts: Attempt[] = [];
  for (const url of candidates) {
    const { attempt, text } = await fetchAttempt(url);
    attempts.push(attempt);
    if (text) {
      const hit = findExplicitFreeSentence(text);
      if (hit) {
        return {
          slug: offer.identity.slug,
          name: offer.identity.name,
          category: offer.classification.category,
          subcategory: offer.classification.subcategory,
          outcome: 'promote',
          matchedUrl: attempt.finalUrl ?? url,
          matchedSentence: hit.quote,
          matchedPattern: hit.pattern,
          attempts,
        };
      }
    }
  }

  const fetchedOk = attempts.some((a) => a.status !== undefined && a.status >= 200 && a.status < 300);
  return {
    slug: offer.identity.slug,
    name: offer.identity.name,
    category: offer.classification.category,
    subcategory: offer.classification.subcategory,
    outcome: fetchedOk ? 'no_statement' : 'fetch_failed',
    attempts,
  };
}

async function main(): Promise<void> {
  const outArg = process.argv.find((a) => a.startsWith('--out='))?.slice('--out='.length);
  const limitArg = process.argv.find((a) => a.startsWith('--limit='))?.slice('--limit='.length);
  const slugArg = process.argv.find((a) => a.startsWith('--slug='))?.slice('--slug='.length);

  let offers = loadOffersFromDisk(ROOT_DIR).filter((o) => o.verification?.status === 'needs_review');
  if (slugArg) {
    const wanted = new Set(slugArg.split(',').map((s) => s.trim()).filter(Boolean));
    offers = offers.filter((o) => wanted.has(o.identity.slug));
  }
  if (limitArg) {
    const limit = Number.parseInt(limitArg, 10);
    if (Number.isFinite(limit) && limit > 0) offers = offers.slice(0, limit);
  }

  const checkedDate = new Date().toISOString().slice(0, 10);
  console.log(`[audit-needs-review] ${offers.length} needs_review offers (checked ${checkedDate})`);

  const results: AuditResult[] = new Array(offers.length);
  let next = 0;
  async function worker(): Promise<void> {
    for (;;) {
      const index = next;
      next += 1;
      if (index >= offers.length) return;
      results[index] = await auditOffer(offers[index]);
      const r = results[index];
      console.log(`  [${index + 1}/${offers.length}] ${r.outcome.padEnd(12)} ${r.slug}`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const summary = {
    promote: results.filter((r) => r.outcome === 'promote').length,
    no_statement: results.filter((r) => r.outcome === 'no_statement').length,
    fetch_failed: results.filter((r) => r.outcome === 'fetch_failed').length,
  };
  const report = { generatedAt: new Date().toISOString(), checkedDate, total: results.length, summary, results };
  const outPath = outArg ? path.resolve(ROOT_DIR, outArg) : path.join(ROOT_DIR, 'docs', 'seo', 'needs-review-audit.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`[audit-needs-review] promote=${summary.promote} no_statement=${summary.no_statement} fetch_failed=${summary.fetch_failed}`);
  console.log(`[audit-needs-review] Report: ${path.relative(ROOT_DIR, outPath)}`);
}

main().catch((err) => {
  console.error('[audit-needs-review] Failed:', err);
  process.exit(1);
});
