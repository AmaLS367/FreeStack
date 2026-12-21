import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import type { CategoryColorToken, Offer } from '../src/types/resource.ts';
import { loadOffersFromDisk } from '../src/lib/data/nodeLoader.ts';
import { compareOffersByPopularity } from '../src/lib/filters/popularityRankings.ts';
import { SEO_COLLECTIONS } from '../src/lib/seo/collections.ts';
import { CUSTOM_REPORT_OG_SLUGS } from '../src/lib/seo/customOgPaths.ts';
import {
  CATALOG_NO_CARD_OFFERS,
  CATALOG_TOTAL_OFFERS,
  CATALOG_VERIFIED_OFFERS,
  formatCatalogCount,
} from '../src/lib/seo/catalogStats.ts';

const execFileAsync = promisify(execFile);
const ROOT_DIR = process.cwd();
const PUBLIC_OG_DIR = path.join(ROOT_DIR, 'public', 'og');
const MANIFEST_PATH = path.join(ROOT_DIR, 'src', 'lib', 'seo', 'customOgPaths.ts');
const FINGERPRINT_PATH = path.join(ROOT_DIR, 'data', 'og-fingerprint.json');
const MAX_OG_BYTES = 300 * 1024;
const RENDER_CONCURRENCY = 6;

const ACCENT_HEX: Record<CategoryColorToken, { bg: string; pillBg: string; pillText: string; badge: string }> = {
  'sky-blue': { bg: '#65b4ff', pillBg: '#e4f1ff', pillText: '#0b4f8c', badge: '#1a75d2' },
  'bubblegum-pink': { bg: '#ff96c5', pillBg: '#ffeaf3', pillText: '#8c1d52', badge: '#d63384' },
  'grass-green': { bg: '#63d68b', pillBg: '#e6f9ed', pillText: '#145c2f', badge: '#1b8a44' },
  'sunshine-yellow': { bg: '#ffd84d', pillBg: '#fff7d6', pillText: '#755300', badge: '#b88200' },
  tangerine: { bg: '#ffa15a', pillBg: '#fff0e4', pillText: '#8c3d00', badge: '#c95c06' },
  daylight: { bg: '#7aa7ff', pillBg: '#ebf1ff', pillText: '#1e3e8a', badge: '#2c5ce0' },
};

const CATEGORY_ACCENT: Record<string, CategoryColorToken> = {
  'ai-ml': 'sky-blue',
  mcp: 'sunshine-yellow',
  'apis-integrations': 'tangerine',
  'databases-backend': 'grass-green',
  'cloud-hosting': 'daylight',
  'developer-tools': 'bubblegum-pink',
  'security-networking': 'sky-blue',
  'productivity-collaboration': 'grass-green',
  'design-creative': 'bubblegum-pink',
  learning: 'sunshine-yellow',
  'student-benefits': 'tangerine',
};

const OFFER_QUOTAS: ReadonlyArray<{ category: string; limit: number }> = [
  { category: 'ai-ml', limit: 120 }, // includes all 107 verified ai-ml offers
  { category: 'databases-backend', limit: 40 },
  { category: 'cloud-hosting', limit: 35 },
  { category: 'developer-tools', limit: 18 },
  { category: 'security-networking', limit: 10 },
];

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxChars) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        break;
      }
    }
  }
  const usedWords = lines.join(' ').split(' ').filter(Boolean).length;
  const remaining = words.slice(usedWords).join(' ');
  if (remaining) {
    const clipped =
      remaining.length > maxChars
        ? `${remaining.slice(0, Math.max(1, maxChars - 1)).replace(/\s+\S*$/, '').trim()}…`
        : remaining;
    lines.push(clipped);
  }
  return lines.slice(0, maxLines);
}

interface OgCardSpec {
  outPath: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  pills: string[];
  accentToken: CategoryColorToken;
  sideLabel: string;
  sideValue: string;
}

async function renderOgCardPng(options: OgCardSpec): Promise<number> {
  const accent = ACCENT_HEX[options.accentToken] ?? ACCENT_HEX['sky-blue'];
  fs.mkdirSync(path.dirname(options.outPath), { recursive: true });

  const titleLines = wrapText(options.title, 22, 2);
  const subLines = wrapText(options.subtitle, 45, 3);
  const titleFontSize = titleLines.length > 1 ? 48 : 54;
  const titleStartY = titleLines.length > 1 ? 268 : 292;
  const subStartY = titleStartY + titleLines.length * (titleFontSize + 10) + 20;

  const eyebrowText = options.eyebrow.toUpperCase().slice(0, 36);
  const eyebrowWidth = Math.min(620, Math.max(210, Math.round(eyebrowText.length * 12.2 + 54)));

  const drawCommands: string[] = [
    // Subtle soft background split
    `fill #eff5ff roundrectangle 0,0 1200,630 0,0`,
    `fill #f8fbff roundrectangle 0,0 1200,520 0,0`,
    // FreeStack 5-bar logo mark
    `fill #4ea8ff roundrectangle 64,54 126,64 5,5`,
    `fill #52d184 roundrectangle 64,68 102,78 5,5`,
    `fill #ffdb58 roundrectangle 64,82 118,92 5,5`,
    `fill #ff91c2 roundrectangle 64,96 106,106 5,5`,
    `fill #ff9955 roundrectangle 64,110 96,120 5,5`,
    // Domain pill top-right (generous padding around thefreestack.com)
    `fill #111827 roundrectangle 862,54 1140,108 27,27`,
    // Eyebrow pill
    `fill ${accent.pillBg} stroke ${accent.bg} stroke-width 2 roundrectangle 64,162 ${64 + eyebrowWidth},204 21,21`,
    // Right accent card
    `fill ${accent.bg} roundrectangle 862,162 1140,462 40,40`,
    `fill #ffffff roundrectangle 894,204 1108,366 28,28`,
    `fill #ffffff roundrectangle 894,388 1108,434 23,23`,
  ];

  // Bottom 3 metadata pills with generous centered boxes
  let pillX = 64;
  const pillBoxes: Array<{ x: number; w: number; text: string }> = [];
  for (const rawPill of options.pills.slice(0, 3)) {
    const label = rawPill.slice(0, 28);
    const width = Math.min(310, Math.max(168, Math.round(label.length * 11.4 + 46)));
    drawCommands.push(
      `fill #ffffff stroke #cbd5e1 stroke-width 2 roundrectangle ${pillX},526 ${pillX + width},574 24,24`
    );
    pillBoxes.push({ x: pillX, w: width, text: label });
    pillX += width + 18;
  }

  const centerOffset = (cx: number, cy: number): string => {
    const dx = Math.round(cx - 600);
    const dy = Math.round(cy - 315);
    return `${dx >= 0 ? '+' : ''}${dx}${dy >= 0 ? '+' : ''}${dy}`;
  };

  const args: string[] = [
    '-size',
    '1200x630',
    'xc:#f8fbff',
    '-draw',
    drawCommands.join(' '),
    // FreeStack wordmark
    '-gravity',
    'NorthWest',
    '-font',
    'DejaVu-Sans-Bold',
    '-pointsize',
    '36',
    '-fill',
    '#111827',
    '-annotate',
    '+144+67',
    'FreeStack',
    // Left-aligned title & subtitle
  ];

  titleLines.forEach((line, idx) => {
    args.push(
      '-font',
      'DejaVu-Sans-Bold',
      '-pointsize',
      String(titleFontSize),
      '-fill',
      '#0f172a',
      '-annotate',
      `+64+${titleStartY - 40 + idx * (titleFontSize + 10)}`,
      line
    );
  });

  subLines.forEach((line, idx) => {
    args.push(
      '-font',
      'DejaVu-Sans',
      '-pointsize',
      '23',
      '-fill',
      '#334155',
      '-annotate',
      `+64+${subStartY - 22 + idx * 33}`,
      line
    );
  });

  // Switch to full-canvas Center gravity for rock-solid pill centering in ImageMagick 6.9
  const sideVal = options.sideValue.slice(0, 10);
  const sideValFont = sideVal.length > 6 ? 34 : 44;
  args.push(
    '-gravity',
    'Center',
    // Domain pill top-right (box: x=862..1140, y=54..108 -> center 1001, 81)
    '-font',
    'DejaVu-Sans-Bold',
    '-pointsize',
    '21',
    '-fill',
    '#ffffff',
    '-annotate',
    centerOffset(1001, 81),
    'thefreestack.com',
    // Eyebrow pill (box: x=64..64+eyebrowWidth, y=162..204 -> cy=183)
    '-pointsize',
    '16',
    '-fill',
    accent.pillText,
    '-annotate',
    centerOffset(64 + eyebrowWidth / 2, 183),
    eyebrowText,
    // Right card big centered stat (box: x=894..1108, y=204..366 -> center 1001, 285)
    '-pointsize',
    String(sideValFont),
    '-fill',
    accent.badge,
    '-annotate',
    centerOffset(1001, 285),
    sideVal,
    // Right card centered label (box: x=894..1108, y=388..434 -> center 1001, 411)
    '-pointsize',
    '17',
    '-fill',
    '#111827',
    '-annotate',
    centerOffset(1001, 411),
    options.sideLabel.slice(0, 20)
  );

  // Centered bottom pill labels (box: y=526..574 -> cy=550)
  for (const p of pillBoxes) {
    args.push(
      '-font',
      'DejaVu-Sans-Bold',
      '-pointsize',
      '16',
      '-fill',
      '#0f172a',
      '-annotate',
      centerOffset(p.x + p.w / 2, 550),
      p.text
    );
  }

  args.push('-strip', '-colors', '64', `PNG8:${options.outPath}`);
  await execFileAsync('convert', args);

  const stat = fs.statSync(options.outPath);
  if (stat.size >= MAX_OG_BYTES) {
    throw new Error(`OG image exceeded 300 KB: ${options.outPath} (${stat.size} bytes)`);
  }
  return stat.size;
}

async function runPool<T>(items: T[], concurrency: number, fn: (item: T) => Promise<void>): Promise<void> {
  let index = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await fn(current);
    }
  });
  await Promise.all(workers);
}

function selectTopOffers(offers: Offer[]): Offer[] {
  const verified = offers.filter((o) => o.verification.status === 'verified');
  const selected: Offer[] = [];
  const seen = new Set<string>();

  for (const quota of OFFER_QUOTAS) {
    const bucket = verified
      .filter((o) => o.classification.category === quota.category)
      .sort(compareOffersByPopularity)
      .slice(0, quota.limit);
    for (const offer of bucket) {
      if (!seen.has(offer.identity.slug)) {
        seen.add(offer.identity.slug);
        selected.push(offer);
      }
    }
  }
  return selected;
}

async function main() {
  const offers = loadOffersFromDisk(ROOT_DIR);

  // Clean generated subdirectories so stale slugs never linger.
  for (const sub of ['report', 'collection', 'offer']) {
    fs.rmSync(path.join(PUBLIC_OG_DIR, sub), { recursive: true, force: true });
    fs.mkdirSync(path.join(PUBLIC_OG_DIR, sub), { recursive: true });
  }

  const jobs: OgCardSpec[] = [];

  // 1. Annual Report OG image
  jobs.push({
    outPath: path.join(PUBLIC_OG_DIR, 'report', 'free-tier-state-2026.png'),
    eyebrow: '2026 Open Data Report',
    title: 'State of Developer Free Tiers',
    subtitle: `Audited across ${formatCatalogCount(CATALOG_TOTAL_OFFERS)} tools: verification ratios, card rules & category breakdowns.`,
    pills: [
      `${formatCatalogCount(CATALOG_VERIFIED_OFFERS)} Verified`,
      `${formatCatalogCount(CATALOG_NO_CARD_OFFERS)} No Card`,
      'Official Sources',
    ],
    accentToken: 'grass-green',
    sideValue: '2026',
    sideLabel: 'Catalog Audit',
  });

  // 2. All curated Collection OG images
  const collectionSlugs: string[] = [];
  for (const col of SEO_COLLECTIONS) {
    const count = offers.filter((o) => col.matchesOffer(o)).length;
    jobs.push({
      outPath: path.join(PUBLIC_OG_DIR, 'collection', `${col.slug}.png`),
      eyebrow: col.heroEyebrow,
      title: col.heroHeading,
      subtitle: col.description,
      pills: ['Zero Trial Bait', 'Official Docs Cited', `${formatCatalogCount(count)} Listings`],
      accentToken: col.accentColor,
      sideValue: formatCatalogCount(count),
      sideLabel: col.shortLabel,
    });
    collectionSlugs.push(col.slug);
  }

  // 3. Top highest-value verified Offer OG images
  const topOffers = selectTopOffers(offers);
  const offerSlugs: string[] = [];
  for (const offer of topOffers) {
    const cardLabel =
      offer.access.requirements.card_required === 'not_required'
        ? 'No Credit Card'
        : offer.access.requirements.card_required === 'required'
          ? 'Card Required'
          : 'Card: Unknown';
    const pricingLabel = offer.classification.pricing_model
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const eyebrow = `${offer.identity.provider} · ${offer.classification.subcategory}`;
    const firstLimit = offer.access.free_limits[0];
    const sideVal =
      offer.access.requirements.card_required === 'not_required' ? '$0' : 'FREE';
    const sideLabel =
      offer.access.requirements.card_required === 'not_required'
        ? 'No Card Needed'
        : 'Verified Listing';

    jobs.push({
      outPath: path.join(PUBLIC_OG_DIR, 'offer', `${offer.identity.slug}.png`),
      eyebrow,
      title: offer.identity.name.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim(),
      subtitle: firstLimit
        ? `${firstLimit.name}: ${firstLimit.value === null ? 'Free' : String(firstLimit.value)}`
        : offer.description,
      pills: [cardLabel, pricingLabel, 'Official Docs Cited'],
      accentToken: CATEGORY_ACCENT[offer.classification.category] ?? 'sky-blue',
      sideValue: sideVal,
      sideLabel,
    });
    offerSlugs.push(offer.identity.slug);
  }

  let totalFiles = 0;
  let maxSize = 0;
  let sumSize = 0;
  await runPool(jobs, RENDER_CONCURRENCY, async (spec) => {
    const size = await renderOgCardPng(spec);
    totalFiles += 1;
    sumSize += size;
    if (size > maxSize) maxSize = size;
  });

  // Record the catalog counts baked into the cards so `check:og` can detect a
  // catalog refresh that left the committed PNGs stale.
  const fingerprint: {
    catalog: { total: number; verified: number; noCard: number };
    report: string[];
    collections: string[];
    offers: string[];
  } = {
    catalog: {
      total: CATALOG_TOTAL_OFFERS,
      verified: CATALOG_VERIFIED_OFFERS,
      noCard: CATALOG_NO_CARD_OFFERS,
    },
    report: [...CUSTOM_REPORT_OG_SLUGS].sort(),
    collections: collectionSlugs.slice().sort(),
    offers: offerSlugs.slice().sort(),
  };
  fs.writeFileSync(FINGERPRINT_PATH, `${JSON.stringify(fingerprint, null, 2)}\n`, 'utf-8');

  // Emit lightweight lookup manifest so htmlMeta.ts never emits a 404 OG URL.
  collectionSlugs.sort();
  offerSlugs.sort();
  const manifestSource = `/**
 * Auto-generated by scripts/generate-og-images.ts — do not edit manually.
 * Lists slugs that have dedicated static 1200x630 PNG OG images under /og/.
 */
export const CUSTOM_REPORT_OG_SLUGS: ReadonlySet<string> = new Set([
  'free-tier-state-2026',
]);

export const CUSTOM_COLLECTION_OG_SLUGS: ReadonlySet<string> = new Set([
${collectionSlugs.map((s) => `  '${s}',`).join('\n')}
]);

export const CUSTOM_OFFER_OG_SLUGS: ReadonlySet<string> = new Set([
${offerSlugs.map((s) => `  '${s}',`).join('\n')}
]);
`;
  fs.writeFileSync(MANIFEST_PATH, manifestSource, 'utf-8');

  console.log(
    `[og] Generated ${totalFiles} PNGs (1 report, ${collectionSlugs.length} collections, ${offerSlugs.length} offers). Max=${(maxSize / 1024).toFixed(1)} KB, Avg=${(sumSize / totalFiles / 1024).toFixed(1)} KB, Total=${(sumSize / 1048576).toFixed(2)} MB.`
  );
}

main().catch((err) => {
  console.error('[og] Failed:', err);
  process.exit(1);
});
