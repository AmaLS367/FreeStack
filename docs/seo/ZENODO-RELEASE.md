# Zenodo Quarterly Dataset Release Guide

FreeStack publishes deterministic quarterly snapshots of its verified catalog (`offers-verified.jsonl`, `offers-verified.csv`, `dataset-manifest.json`, `SHA256SUMS.txt`, and `CITATION.cff`). Release artifacts are written to `release/` (outside `dist-pages/`) so Cloudflare Pages stays well below its 20,000-file limit.

**License:** `AGPL-3.0-only` (original code & catalog metadata; third-party logos excluded). See **D9** in `docs/seo/DECISIONS.md` for open data-licensing options under review before changing licenses.

---

## 1. Build a quarterly snapshot locally

```bash
# Default: writes release/freestack-dataset-v<version>-<YYYY-MM-DD>/
npx tsx scripts/build-dataset-release.ts

# Optional: specify release version/date and sync root CITATION.cff
npx tsx scripts/build-dataset-release.ts --version 2026.Q4 --date 2026-12-20 --sync-citation
```

Verify the generated bundle checksums:

```bash
cd release/freestack-dataset-v2026.Q4-2026-12-20 && sha256sum -c SHA256SUMS.txt
```

---

## 2. Enable GitHub → Zenodo DOI archiving (one-time)

1. Sign in to [Zenodo](https://zenodo.org) with your GitHub account.
2. Open **GitHub** settings in Zenodo (`zenodo.org/account/settings/github/`).
3. Flip the toggle **ON** for **`aniketkolse/FreeStack`**.
4. Confirm `CITATION.cff` is up to date on `main` (`cff-version: 1.2.0`, `version`, `date-released`, `license: AGPL-3.0-only`).

---

## 3. Publish a quarterly GitHub Release (manual step)

1. Run `npm run verify && npm run check:internal-links`.
2. Build the snapshot bundle: `npx tsx scripts/build-dataset-release.ts --version <YYYY.Q#> --sync-citation`.
3. Commit the synced `CITATION.cff` on `main`.
4. Tag and push a release (e.g. `v2026.Q4`):
   ```bash
   git tag -a v2026.Q4 -m "FreeStack quarterly verified catalog snapshot 2026.Q4"
   git push origin v2026.Q4
   ```
5. Create a GitHub Release for that tag and attach the files from `release/freestack-dataset-v2026.Q4-<date>/` (`offers-verified.jsonl`, `offers-verified.csv`, `dataset-manifest.json`, `SHA256SUMS.txt`).
6. Zenodo automatically archives the tagged release and mints a permanent DOI. Record that DOI back in `CITATION.cff` (`doi:` field) and `/reports/free-tier-state-2026`.

## 4. What this never does automatically

- Never flips the license away from `AGPL-3.0-only`.
- Never uploads or publishes to Zenodo during builds or CI tests.
- Never writes release bundles into `dist-pages/`.
