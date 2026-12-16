/**
 * Generate lossless WebP twins for every PNG in public/logos/.
 *
 * Source PNGs are kept (fallback for older clients and for any reference we
 * intentionally leave as PNG, e.g. social OG cards which stay PNG for
 * WhatsApp/Facebook preview compatibility). Offer logo references in
 * src/lib/offers/offerLogos.ts point at the .webp files; OfferLogo falls
 * back to the .png on error.
 *
 * Requires ffmpeg on PATH (libwebp encoder). This is a local maintenance
 * utility — the generated .webp files are committed, so production builds
 * (Cloudflare Pages) do not need ffmpeg.
 *
 * Usage: npx tsx scripts/convert-logos-to-webp.ts [--force]
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT_DIR = process.cwd();
const LOGOS_DIR = path.join(ROOT_DIR, 'public', 'logos');
const FORCE = process.argv.includes('--force');

function main(): void {
  const pngs = fs
    .readdirSync(LOGOS_DIR)
    .filter((f) => f.toLowerCase().endsWith('.png'))
    .sort();
  let created = 0;
  let skipped = 0;
  let pngBytes = 0;
  let webpBytes = 0;
  for (const file of pngs) {
    const pngPath = path.join(LOGOS_DIR, file);
    const webpPath = path.join(LOGOS_DIR, file.replace(/\.png$/i, '.webp'));
    pngBytes += fs.statSync(pngPath).size;
    if (fs.existsSync(webpPath) && !FORCE) {
      skipped += 1;
      webpBytes += fs.statSync(webpPath).size;
      continue;
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', pngPath, '-lossless', '1', webpPath], {
      stdio: 'inherit',
    });
    created += 1;
    webpBytes += fs.statSync(webpPath).size;
  }
  const savedPct = pngBytes > 0 ? (((pngBytes - webpBytes) / pngBytes) * 100).toFixed(1) : '0.0';
  console.log(
    `[convert-logos-to-webp] ${pngs.length} PNGs (${(pngBytes / 1024).toFixed(1)} KB) -> WebP ${(webpBytes / 1024).toFixed(1)} KB (${savedPct}% smaller); created=${created} skipped=${skipped}`
  );
}

main();
