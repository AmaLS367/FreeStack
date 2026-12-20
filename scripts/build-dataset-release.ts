/**
 * Deterministic quarterly dataset release bundler for Zenodo / GitHub Releases.
 *
 * Writes normalized JSONL + CSV of verified offers, dataset-manifest.json,
 * SHA256SUMS.txt, and a synced CITATION.cff copy into `release/` (OUTSIDE
 * `dist-pages/` so Cloudflare Pages' 20,000-file cap is unaffected).
 *
 * Usage:
 *   npx tsx scripts/build-dataset-release.ts [--version 2026.Q4] [--date 2026-12-20] [--out release/...] [--sync-citation]
 *
 * Never flips the license away from AGPL-3.0-only and never uploads externally.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadOffersFromDisk } from '../src/lib/data/nodeLoader.ts';
import {
  extractExtraRequirements,
  extractStructuredQuotas,
  inferEvidenceType,
} from '../src/lib/seo/offerStructuredFacts.ts';
import type { Offer } from '../src/types/resource.ts';

function readArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 ? process.argv[idx + 1] : undefined;
}

function csvCell(value: string | number | null | undefined): string {
  const s = value === null || value === undefined ? '' : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function serializeVerifiedOffer(offer: Offer) {
  const quotas = extractStructuredQuotas(offer);
  const extra = extractExtraRequirements(offer);
  return {
    slug: offer.identity.slug,
    name: offer.identity.name,
    provider: offer.identity.provider,
    category: offer.classification.category,
    subcategory: offer.classification.subcategory ?? null,
    pricing_model: offer.classification.pricing_model,
    resource_type: offer.classification.resource_type,
    card_required: offer.access.requirements.card_required,
    account_required: offer.access.requirements.account_required,
    phone_verification: extra.phone_verification,
    id_kyc: extra.id_kyc,
    waitlist: extra.waitlist,
    commercial_use: extra.commercial_use,
    rpm: quotas.rpm ?? null,
    rpd: quotas.rpd ?? null,
    tpm: quotas.tpm ?? null,
    tpd: quotas.tpd ?? null,
    context: quotas.context ?? null,
    evidence_type: inferEvidenceType(offer),
    official_url: offer.links.official,
    last_verified_at: offer.verification.last_verified_at ?? null,
    source_urls: (offer.evidence?.sources ?? []).map((s) => s.url),
  };
}

function buildCitationText(raw: string, version: string, releaseDate: string): string {
  return raw
    .replace(/^version:\s*".*"$/m, `version: "${version}"`)
    .replace(/^date-released:\s*".*"$/m, `date-released: "${releaseDate}"`);
}

function main(): void {
  const rootDir = process.cwd();
  const version = (readArg('--version') ?? '1.0.0').replace(/[^a-zA-Z0-9._-]/g, '');
  const releaseDate = readArg('--date') ?? new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(releaseDate)) {
    throw new Error(`Invalid --date (expected YYYY-MM-DD): ${releaseDate}`);
  }
  const syncCitation = process.argv.includes('--sync-citation');
  const outArg = readArg('--out');
  const outDir = path.resolve(
    rootDir,
    outArg ?? path.join('release', `freestack-dataset-v${version}-${releaseDate}`)
  );

  // Confine output inside repo root and never inside dist-pages/
  if (!outDir.startsWith(rootDir + path.sep)) {
    throw new Error(`Output path must stay inside repository root: ${outDir}`);
  }
  const distPagesDir = path.join(rootDir, 'dist-pages');
  if (outDir === distPagesDir || outDir.startsWith(distPagesDir + path.sep)) {
    throw new Error('Dataset release bundles must NOT be written into dist-pages/.');
  }

  const allOffers = loadOffersFromDisk(rootDir);
  const verified = allOffers
    .filter((o) => o.verification.status === 'verified')
    .sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));

  const records = verified.map(serializeVerifiedOffer);
  const jsonl = records.map((r) => JSON.stringify(r)).join('\n') + '\n';

  const csvHeader = [
    'slug',
    'name',
    'provider',
    'category',
    'subcategory',
    'pricing_model',
    'card_required',
    'phone_verification',
    'id_kyc',
    'waitlist',
    'commercial_use',
    'rpm',
    'rpd',
    'tpm',
    'tpd',
    'context',
    'evidence_type',
    'official_url',
    'last_verified_at',
  ].join(',');

  const csvBody = records.map((r) =>
    [
      csvCell(r.slug),
      csvCell(r.name),
      csvCell(r.provider),
      csvCell(r.category),
      csvCell(r.subcategory),
      csvCell(r.pricing_model),
      csvCell(r.card_required),
      csvCell(r.phone_verification),
      csvCell(r.id_kyc),
      csvCell(r.waitlist),
      csvCell(r.commercial_use),
      r.rpm ?? '',
      r.rpd ?? '',
      r.tpm ?? '',
      r.tpd ?? '',
      r.context ?? '',
      csvCell(r.evidence_type),
      csvCell(r.official_url),
      csvCell(r.last_verified_at),
    ].join(',')
  );
  const csv = [csvHeader, ...csvBody].join('\n') + '\n';

  const citationPath = path.join(rootDir, 'CITATION.cff');
  const citationRaw = fs.readFileSync(citationPath, 'utf8');
  const citationContent = buildCitationText(citationRaw, version, releaseDate);

  const files: Array<{ name: string; content: string }> = [
    { name: 'offers-verified.jsonl', content: jsonl },
    { name: 'offers-verified.csv', content: csv },
    { name: 'CITATION.cff', content: citationContent },
  ];

  const manifest = JSON.stringify(
    {
      schemaVersion: '1.0.0',
      name: 'FreeStack Verified Developer Free Tiers Dataset',
      version,
      releaseDate,
      license: 'AGPL-3.0-only',
      repository: 'https://github.com/aniketkolse/FreeStack',
      homepage: 'https://thefreestack.com',
      totalCatalogOffers: allOffers.length,
      verifiedOffersExported: records.length,
      excludedNeedsReview: allOffers.length - records.length,
      files: files.map((f) => ({
        name: f.name,
        bytes: Buffer.byteLength(f.content, 'utf8'),
        sha256: sha256(f.content),
      })),
    },
    null,
    2
  ) + '\n';

  files.push({ name: 'dataset-manifest.json', content: manifest });

  const checksums = files.map((f) => `${sha256(f.content)}  ${f.name}`).join('\n') + '\n';

  fs.mkdirSync(outDir, { recursive: true });
  for (const f of files) {
    fs.writeFileSync(path.join(outDir, f.name), f.content, 'utf8');
  }
  fs.writeFileSync(path.join(outDir, 'SHA256SUMS.txt'), checksums, 'utf8');

  if (syncCitation) {
    fs.writeFileSync(citationPath, citationContent, 'utf8');
  }

  console.log(
    `[build-dataset-release] wrote ${records.length} verified offers (${allOffers.length - records.length} needs_review excluded) to ${path.relative(rootDir, outDir)}`
  );
  if (syncCitation) {
    console.log(`[build-dataset-release] synced CITATION.cff (version=${version}, date-released=${releaseDate})`);
  }
}

main();
