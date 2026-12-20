import fs from 'node:fs';
import path from 'node:path';
import { loadOffersFromDisk } from '../src/lib/data/nodeLoader.ts';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist-pages');
const EXPECTED_ORIGIN = (process.env.SITE_URL ?? 'https://thefreestack.com')
  .trim()
  .replace(/\/+$/, '');
const EXPECTED_HOST = new URL(EXPECTED_ORIGIN).host;

const MAX_CF_FILES = 18_000;
const MAX_CF_FILE_BYTES = 24 * 1024 * 1024;
const REQUIRED_ROUTE_EXCLUSIONS = [
  '/logos/*',
  '/assets/*',
  '/badges/*',
  '/fonts/*',
  '/og/*',
  '/_data/*',
  '/favicon.svg',
] as const;

interface GateIssue {
  gate: string;
  file: string;
  detail: string;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

function walkFiles(dir: string, acc: Array<{ full: string; rel: string; size: number }> = []): Array<{ full: string; rel: string; size: number }> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (entry.isFile()) {
      const size = fs.statSync(full).size;
      const rel = path.relative(DIST_DIR, full).split(path.sep).join('/');
      acc.push({ full, rel, size });
    }
  }
  return acc;
}

function htmlRelToRoute(rel: string): string {
  if (rel === 'index.html') return '/';
  return `/${rel.replace(/\.html$/, '')}`;
}

function routeToHtmlRel(route: string): string {
  const clean = route.replace(/\/+$/, '') || '/';
  if (clean === '/') return 'index.html';
  return `${clean.replace(/^\/+/, '')}.html`;
}

function globMatches(pattern: string, testPath: string): boolean {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
  return new RegExp(`^${escaped}$`).test(testPath);
}

function extractMetaRobots(html: string): string {
  const m = /<meta\s+name="robots"\s+content="([^"]*)"/i.exec(html);
  return m ? decodeHtmlEntities(m[1]).toLowerCase() : '';
}

function extractTitle(html: string): string | null {
  const m = /<title>([\s\S]*?)<\/title>/i.exec(html);
  return m ? decodeHtmlEntities(m[1]).trim() : null;
}

function extractDescription(html: string): string | null {
  const m = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
  return m ? decodeHtmlEntities(m[1]).trim() : null;
}

function extractCanonical(html: string): string | null {
  const m = /<link\s+rel="canonical"\s+href="([^"]*)"/i.exec(html);
  return m ? decodeHtmlEntities(m[1]).trim() : null;
}

function extractHreflangs(html: string): Array<{ hreflang: string; href: string }> {
  const out: Array<{ hreflang: string; href: string }> = [];
  const re = /<link\s+[^>]*rel="alternate"[^>]*>/gi;
  for (const m of html.matchAll(re)) {
    const tag = m[0];
    const langMatch = /hreflang="([^"]+)"/i.exec(tag);
    const hrefMatch = /href="([^"]+)"/i.exec(tag);
    if (langMatch && hrefMatch) {
      out.push({
        hreflang: decodeHtmlEntities(langMatch[1]),
        href: decodeHtmlEntities(hrefMatch[1]),
      });
    }
  }
  return out;
}

function extractJsonLdBlocks(html: string): Array<{ raw: string }> {
  const out: Array<{ raw: string }> = [];
  const re = /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  for (const m of html.matchAll(re)) {
    out.push({ raw: m[1].trim() });
  }
  return out;
}

function checkCardPolarityContradiction(
  text: string,
  cardRequired: string
): string | null {
  const lower = text.toLowerCase();
  if (cardRequired === 'required') {
    if (
      /\bno credit card (?:is )?required\b/.test(lower) ||
      /\bdoes not require a credit card\b/.test(lower) ||
      /\bwithout a credit card\b/.test(lower)
    ) {
      return 'card_required=required but FAQ claims no credit card is required';
    }
  } else if (cardRequired === 'not_required') {
    // Allow negated mentions like "no credit card is required" or "not required"
    const cleaned = lower
      .replace(/\bno credit card (?:is )?required\b/g, '')
      .replace(/\bcredit card (?:is )?not required\b/g, '');
    if (/\ba credit card is required\b|\brequires a credit card\b/.test(cleaned)) {
      return 'card_required=not_required but FAQ claims a credit card is required';
    }
  }
  return null;
}

function collectSitemapUrls(distDir: string): string[] {
  const readLocs = (xml: string): string[] =>
    [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeHtmlEntities(m[1]));

  const indexPath = path.join(distDir, 'sitemap.xml');
  if (!fs.existsSync(indexPath)) return [];
  const indexXml = fs.readFileSync(indexPath, 'utf-8');
  if (!indexXml.includes('<sitemapindex')) return readLocs(indexXml);

  const urls: string[] = [];
  for (const childLoc of readLocs(indexXml)) {
    let rel: string;
    try {
      rel = new URL(childLoc).pathname.replace(/^\/+/, '');
    } catch {
      continue;
    }
    const childPath = path.join(distDir, rel);
    if (fs.existsSync(childPath)) {
      urls.push(...readLocs(fs.readFileSync(childPath, 'utf-8')));
    }
  }
  return urls;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error(`[check:seo-gates] dist-pages/ not found at ${DIST_DIR}. Run npm run build:pages first.`);
    process.exit(1);
  }

  const allFiles = walkFiles(DIST_DIR);
  const htmlFiles = allFiles.filter(
    (f) => f.rel.endsWith('.html') && !/^google[0-9a-f]+\.html$/i.test(path.basename(f.rel))
  );
  const htmlByRel = new Map(htmlFiles.map((f) => [f.rel, f]));
  const offers = loadOffersFromDisk(ROOT_DIR);
  const offerCardMap = new Map(offers.map((o) => [o.identity.slug, o.access.requirements.card_required]));
  const offerNameMap = new Map(offers.map((o) => [o.identity.slug, o.identity.name.trim()]));

  const issues: GateIssue[] = [];
  const titleMap = new Map<string, string[]>();
  const descMap = new Map<string, string[]>();
  const noindexRoutes = new Set<string>();
  const hreflangClusters = new Map<string, Array<{ hreflang: string; href: string }>>();

  let indexableCount = 0;
  let noindexCount = 0;
  let jsonLdChecked = 0;
  let faqOffersChecked = 0;
  let canonicalChecked = 0;
  let grandfatheredLongOfferTitles = 0;

  // Gates 1-4, 6, 7 collection pass
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file.full, 'utf-8');
    const route = htmlRelToRoute(file.rel);
    const robots = extractMetaRobots(html);
    const isNoindex = robots.includes('noindex');
    if (isNoindex) {
      noindexCount += 1;
      noindexRoutes.add(route);
    } else {
      indexableCount += 1;
    }

    // Gate 1 & 2: Title / description checks on indexable pages
    const title = extractTitle(html);
    const desc = extractDescription(html);
    if (!isNoindex) {
      if (!title) {
        issues.push({ gate: '1-missing-title', file: file.rel, detail: 'Missing <title>' });
      } else {
        const list = titleMap.get(title) ?? [];
        list.push(file.rel);
        titleMap.set(title, list);

        if (title.length > 65) {
          const offerSlug = route.startsWith('/offer/') ? route.slice('/offer/'.length) : null;
          const untouchedName = offerSlug ? offerNameMap.get(offerSlug) : undefined;
          if (untouchedName && title === `${untouchedName} | FreeStack`) {
            // Matches existing repo invariant (seoAndAiVisibility.test.ts:193-196):
            // never ellipsis-clip a provider's own long offer name.
            grandfatheredLongOfferTitles += 1;
          } else {
            issues.push({
              gate: '2-title-length',
              file: file.rel,
              detail: `Title length ${title.length} > 65: "${title}"`,
            });
          }
        }
        if (title.includes('— Rules | FreeStack')) {
          issues.push({
            gate: '2-rules-regression',
            file: file.rel,
            detail: `Title contains forbidden "— Rules | FreeStack": "${title}"`,
          });
        }
      }

      if (!desc) {
        issues.push({ gate: '1-missing-desc', file: file.rel, detail: 'Missing <meta name="description">' });
      } else {
        const list = descMap.get(desc) ?? [];
        list.push(file.rel);
        descMap.set(desc, list);

        if (desc.length < 50 || desc.length > 165) {
          issues.push({
            gate: '2-desc-length',
            file: file.rel,
            detail: `Description length ${desc.length} outside [50, 165]`,
          });
        }
      }

      // Gate 6: Canonical URL hygiene
      canonicalChecked += 1;
      const canonical = extractCanonical(html);
      if (!canonical) {
        issues.push({ gate: '6-canonical', file: file.rel, detail: 'Missing <link rel="canonical">' });
      } else {
        try {
          const parsed = new URL(canonical);
          if (parsed.protocol !== 'https:') {
            issues.push({ gate: '6-canonical', file: file.rel, detail: `Non-HTTPS canonical: ${canonical}` });
          }
          if (parsed.host !== EXPECTED_HOST) {
            issues.push({
              gate: '6-canonical',
              file: file.rel,
              detail: `Wrong host in canonical: ${canonical} (expected ${EXPECTED_HOST})`,
            });
          }
          const canonicalRoute = parsed.pathname.replace(/\/+$/, '') || '/';
          if (canonicalRoute !== route) {
            issues.push({
              gate: '6-canonical',
              file: file.rel,
              detail: `Canonical route mismatch: canonical=${canonicalRoute} file=${route}`,
            });
          }
        } catch {
          issues.push({ gate: '6-canonical', file: file.rel, detail: `Invalid canonical URL: ${canonical}` });
        }
      }
    }

    // Gate 3: JSON-LD syntax & schema structure
    const blocks = extractJsonLdBlocks(html);
    let faqJsonLdText = '';
    for (const block of blocks) {
      jsonLdChecked += 1;
      try {
        const data = JSON.parse(block.raw) as Record<string, unknown>;
        if (typeof data['@context'] !== 'string' || !data['@context'].trim()) {
          issues.push({ gate: '3-jsonld', file: file.rel, detail: 'JSON-LD missing @context' });
        }
        const hasType = typeof data['@type'] === 'string' && data['@type'].trim().length > 0;
        const graph = Array.isArray(data['@graph']) ? (data['@graph'] as Array<Record<string, unknown>>) : null;
        if (!hasType && (!graph || graph.length === 0)) {
          issues.push({ gate: '3-jsonld', file: file.rel, detail: 'JSON-LD missing @type and @graph' });
        }
        if (graph) {
          for (const node of graph) {
            if (!node || typeof node['@type'] !== 'string' || !node['@type'].trim()) {
              issues.push({ gate: '3-jsonld', file: file.rel, detail: 'JSON-LD @graph node missing @type' });
            }
            if (node && node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) {
              for (const q of node.mainEntity as Array<Record<string, unknown>>) {
                const ans = q?.acceptedAnswer as Record<string, unknown> | undefined;
                if (typeof ans?.text === 'string') {
                  faqJsonLdText += ` ${ans.text}`;
                }
              }
            }
          }
        }
      } catch (err) {
        issues.push({
          gate: '3-jsonld',
          file: file.rel,
          detail: `Invalid JSON-LD syntax: ${(err as Error).message}`,
        });
      }
    }

    // Gate 4: FAQ polarity contradictions on offer pages
    if (route.startsWith('/offer/')) {
      const slug = route.slice('/offer/'.length);
      const cardRequired = offerCardMap.get(slug);
      if (cardRequired && (cardRequired === 'required' || cardRequired === 'not_required')) {
        faqOffersChecked += 1;
        if (faqJsonLdText) {
          const err = checkCardPolarityContradiction(faqJsonLdText, cardRequired);
          if (err) {
            issues.push({ gate: '4-faq-polarity-jsonld', file: file.rel, detail: err });
          }
        }
        // Check rendered HTML FAQ section if present
        const faqHtmlMatch = /<section[^>]*aria-labelledby="[^"]*faq[^"]*"[\s\S]*?<\/section>/i.exec(html);
        if (faqHtmlMatch) {
          const plainFaq = decodeHtmlEntities(faqHtmlMatch[0].replace(/<[^>]+>/g, ' '));
          const err = checkCardPolarityContradiction(plainFaq, cardRequired);
          if (err) {
            issues.push({ gate: '4-faq-polarity-html', file: file.rel, detail: err });
          }
        }
      }
    }

    // Gate 7: Record hreflang clusters
    const hreflangs = extractHreflangs(html);
    if (hreflangs.length > 0) {
      hreflangClusters.set(route, hreflangs);
    }
  }

  // Duplicate title & description reporting (Gate 1)
  let duplicateTitles = 0;
  for (const [title, files] of titleMap.entries()) {
    if (files.length > 1) {
      duplicateTitles += 1;
      issues.push({
        gate: '1-dup-title',
        file: files.slice(0, 3).join(', '),
        detail: `Duplicate title across ${files.length} pages: "${title}"`,
      });
    }
  }
  let duplicateDescs = 0;
  for (const [desc, files] of descMap.entries()) {
    if (files.length > 1) {
      duplicateDescs += 1;
      issues.push({
        gate: '1-dup-desc',
        file: files.slice(0, 3).join(', '),
        detail: `Duplicate description across ${files.length} pages: "${desc.slice(0, 70)}..."`,
      });
    }
  }

  // Gate 5: No noindex page inside any sitemap*.xml
  const sitemapUrls = collectSitemapUrls(DIST_DIR);
  let noindexInSitemap = 0;
  for (const url of sitemapUrls) {
    try {
      const route = new URL(url).pathname.replace(/\/+$/, '') || '/';
      if (noindexRoutes.has(route)) {
        noindexInSitemap += 1;
        issues.push({
          gate: '5-sitemap-noindex',
          file: 'sitemap*.xml',
          detail: `Noindex route listed in sitemap: ${url}`,
        });
      }
    } catch {
      issues.push({ gate: '5-sitemap-invalid-url', file: 'sitemap*.xml', detail: `Invalid URL: ${url}` });
    }
  }

  // Gate 7: Verify reciprocal hreflang + x-default
  for (const [route, alternates] of hreflangClusters.entries()) {
    const hasXDefault = alternates.some((a) => a.hreflang === 'x-default');
    if (!hasXDefault) {
      issues.push({ gate: '7-hreflang', file: routeToHtmlRel(route), detail: 'Missing x-default alternate' });
    }
    for (const alt of alternates) {
      if (alt.hreflang === 'x-default') continue;
      let targetRoute: string;
      try {
        targetRoute = new URL(alt.href).pathname.replace(/\/+$/, '') || '/';
      } catch {
        issues.push({ gate: '7-hreflang', file: routeToHtmlRel(route), detail: `Invalid hreflang URL: ${alt.href}` });
        continue;
      }
      const targetRel = routeToHtmlRel(targetRoute);
      if (!htmlByRel.has(targetRel)) {
        issues.push({
          gate: '7-hreflang',
          file: routeToHtmlRel(route),
          detail: `hreflang target missing from dist-pages/: ${alt.href}`,
        });
        continue;
      }
      const backCluster = hreflangClusters.get(targetRoute) ?? [];
      const selfUrl = route === '/' ? `${EXPECTED_ORIGIN}/` : `${EXPECTED_ORIGIN}${route}`;
      const pointsBack = backCluster.some((b) => b.href.replace(/\/+$/, '') === selfUrl.replace(/\/+$/, ''));
      if (!pointsBack) {
        issues.push({
          gate: '7-hreflang-reciprocal',
          file: routeToHtmlRel(route),
          detail: `Non-reciprocal hreflang: ${route} -> ${targetRoute} lacks return link`,
        });
      }
    }
  }

  // Gate 8: Cloudflare Pages safety rails
  let largestFile = { rel: '', size: 0 };
  for (const f of allFiles) {
    if (f.size > largestFile.size) largestFile = { rel: f.rel, size: f.size };
  }
  if (allFiles.length > MAX_CF_FILES) {
    issues.push({
      gate: '8-cf-file-count',
      file: 'dist-pages/',
      detail: `File count ${allFiles.length} exceeds safe gate ${MAX_CF_FILES} (CF limit: 20,000)`,
    });
  }
  if (largestFile.size > MAX_CF_FILE_BYTES) {
    issues.push({
      gate: '8-cf-file-size',
      file: largestFile.rel,
      detail: `File size ${(largestFile.size / 1048576).toFixed(2)} MB exceeds safe gate 24 MB (CF limit: 25 MB)`,
    });
  }
  if (fs.existsSync(path.join(DIST_DIR, 'assets', 'aistudio'))) {
    issues.push({
      gate: '8-aistudio-leak',
      file: 'assets/aistudio',
      detail: 'Internal directory dist-pages/assets/aistudio must not exist',
    });
  }
  const routesJsonPath = path.join(DIST_DIR, '_routes.json');
  if (!fs.existsSync(routesJsonPath)) {
    issues.push({ gate: '8-routes-json', file: '_routes.json', detail: 'Missing dist-pages/_routes.json' });
  } else {
    const routesJson = JSON.parse(fs.readFileSync(routesJsonPath, 'utf-8')) as {
      exclude?: string[];
    };
    const excludes = routesJson.exclude ?? [];
    for (const req of REQUIRED_ROUTE_EXCLUSIONS) {
      if (!excludes.includes(req)) {
        issues.push({
          gate: '8-routes-json',
          file: '_routes.json',
          detail: `Missing required static asset exclusion: ${req}`,
        });
      }
    }
    if (excludes.includes('/*.svg')) {
      issues.push({
        gate: '8-routes-json',
        file: '_routes.json',
        detail: 'Forbidden wildcard /*.svg in exclude blocks dynamic /badge/<slug>.svg Function',
      });
    }
    if (excludes.some((pat) => globMatches(pat, '/badge/supabase-free-plan.svg'))) {
      issues.push({
        gate: '8-routes-json',
        file: '_routes.json',
        detail: 'Dynamic badge path /badge/supabase-free-plan.svg is accidentally excluded from Functions',
      });
    }
  }

  // Summary output grouped by gate
  const countsByGate = new Map<string, number>();
  for (const issue of issues) {
    countsByGate.set(issue.gate, (countsByGate.get(issue.gate) ?? 0) + 1);
  }

  console.log('\n=== FreeStack CI SEO Regression Gates ===');
  console.log(`  HTML scanned:       ${htmlFiles.length} (${indexableCount} indexable, ${noindexCount} noindex)`);
  console.log(`  Unique titles/desc: ${titleMap.size} titles (${duplicateTitles} dup), ${descMap.size} descs (${duplicateDescs} dup)`);
  console.log(`  Long offer names:   ${grandfatheredLongOfferTitles} untouched "<name> | FreeStack" > 65 chars (per existing invariant)`);
  console.log(`  JSON-LD blocks:     ${jsonLdChecked} checked`);
  console.log(`  Offer FAQ checks:   ${faqOffersChecked} checked`);
  console.log(`  Sitemap URLs:       ${sitemapUrls.length} (${noindexInSitemap} noindex leaks)`);
  console.log(`  Canonicals checked: ${canonicalChecked}`);
  console.log(`  hreflang clusters:  ${hreflangClusters.size}`);
  console.log(`  CF safety rails:    ${allFiles.length} / ${MAX_CF_FILES} files, largest ${(largestFile.size / 1048576).toFixed(2)} MB / 24.00 MB`);

  if (issues.length === 0) {
    console.log('\n[check:seo-gates] PASS — 0 failures across all 8 gates.');
    process.exit(0);
  }

  console.error(`\n[check:seo-gates] FAIL — ${issues.length} issue(s) across ${countsByGate.size} gate check(s):`);
  for (const [gate, count] of [...countsByGate.entries()].sort()) {
    console.error(`  - ${gate}: ${count}`);
  }
  console.error('\nSample issues (up to 30):');
  for (const issue of issues.slice(0, 30)) {
    console.error(`  [${issue.gate}] ${issue.file}: ${issue.detail}`);
  }
  process.exit(1);
}

main();
