import fs from 'node:fs';
import path from 'node:path';
import {
  loadCategoriesFromDisk,
  loadOffersFromDisk,
} from '../src/lib/data/nodeLoader.ts';
import { resolveRouteMeta } from '../src/lib/server/htmlMeta.ts';
import {
  LOCALE_META,
  SUPPORTED_LOCALES,
  routeToDraftFilename,
  type LocaleCode,
  type LocalizedPageEntry,
} from '../src/lib/seo/i18n.ts';

interface ManifestRoute {
  route: string;
  kind: 'hub' | 'collection' | 'report' | 'offer';
  category?: string;
  priority: number;
  label: string;
}

interface Manifest {
  schemaVersion: string;
  locales: Array<{ code: LocaleCode }>;
  routes: ManifestRoute[];
}

const ROOT_DIR = process.cwd();
const SITE_URL = 'https://thefreestack.com';
const MANIFEST_PATH = path.join(ROOT_DIR, 'data', 'i18n', 'top-50-manifest.json');
const DRAFTS_ROOT = path.join(ROOT_DIR, 'content', 'i18n-drafts');

function main() {
  const overwrite = process.argv.includes('--overwrite');
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8')) as Manifest;
  const categories = loadCategoriesFromDisk(ROOT_DIR);
  const offers = loadOffersFromDisk(ROOT_DIR);
  const offerBySlug = new Map(offers.map((o) => [o.identity.slug, o]));
  const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

  let written = 0;
  let skipped = 0;

  for (const locale of SUPPORTED_LOCALES) {
    const localeDir = path.join(DRAFTS_ROOT, locale);
    fs.mkdirSync(localeDir, { recursive: true });
    const localeMeta = LOCALE_META[locale];

    for (const item of manifest.routes) {
      const outFile = path.join(localeDir, routeToDraftFilename(item.route));
      if (fs.existsSync(outFile) && !overwrite) {
        skipped += 1;
        continue;
      }

      const meta = resolveRouteMeta(
        item.route,
        false,
        SITE_URL,
        offerBySlug,
        categoryBySlug,
        offers
      );
      if (meta.status !== 200) {
        throw new Error(`Manifest route failed resolution: ${item.route} (HTTP ${meta.status})`);
      }

      const offer = item.route.startsWith('/offer/')
        ? offerBySlug.get(item.route.slice('/offer/'.length))
        : undefined;

      const keyPoints: string[] = [];
      if (offer) {
        keyPoints.push(
          `Card requirement: ${offer.access.requirements.card_required.replace(/_/g, ' ')}`
        );
        for (const lim of offer.access.free_limits.slice(0, 3)) {
          keyPoints.push(`${lim.name}: ${lim.value}`);
        }
      }

      const draft: LocalizedPageEntry = {
        schemaVersion: '1.0.0',
        locale,
        route: item.route,
        reviewStatus: 'draft',
        title: meta.title,
        description: meta.description,
        h1: item.label,
        summary: meta.description,
        keyPoints,
        uiStrings: {
          backToEnglish: localeMeta.viewEnglishLabel,
          keyLimitsHeading: localeMeta.limitationsLabel,
          sourceNote: localeMeta.officialSourceNote,
          reviewedByLabel: 'Reviewed by',
        },
        sourceEnglish: {
          title: meta.title,
          description: meta.description,
          url: `${SITE_URL}${item.route === '/' ? '/' : item.route}`,
        },
        reviewer: null,
        reviewedAt: null,
      };

      fs.writeFileSync(outFile, `${JSON.stringify(draft, null, 2)}\n`);
      written += 1;
    }
  }

  console.log(
    `[i18n:drafts] Complete: ${written} draft skeleton(s) written, ${skipped} existing file(s) preserved (reviewStatus="draft").`
  );
}

main();
