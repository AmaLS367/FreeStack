import type { Offer } from '../../types/resource';
import { CATEGORIES, type OfferDetailApiResponse, type OffersApiResponse } from './resources';
import { OfferCatalogIndex } from '../server/offerCatalogIndex';
import { parseOffersQuery, toOffersApiPayload } from '../server/offersQueryParams';

export const STATIC_DETAIL_BUCKET_COUNT = 200;

/**
 * Deterministic 32-bit FNV-1a bucket hash (000..199) shared between
 * `scripts/build-pages.ts` and the Cloudflare Pages client runtime.
 */
export function getStaticDetailBucketId(slug: string): string {
  let hash = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return String((hash >>> 0) % STATIC_DETAIL_BUCKET_COUNT).padStart(3, '0');
}

let catalogIndexPromise: Promise<OfferCatalogIndex> | null = null;
const detailBucketCache = new Map<string, Promise<Record<string, OfferDetailApiResponse>>>();

function loadStaticCatalogIndex(): Promise<OfferCatalogIndex> {
  if (!catalogIndexPromise) {
    catalogIndexPromise = (async () => {
      const res = await fetch('/_data/catalog-index.json', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        catalogIndexPromise = null;
        throw new Error(`Failed to load static catalog index (HTTP ${res.status})`);
      }
      const offers = (await res.json()) as Offer[];
      return new OfferCatalogIndex(offers, CATEGORIES);
    })();
  }
  return catalogIndexPromise;
}

function loadDetailBucket(bucketId: string): Promise<Record<string, OfferDetailApiResponse>> {
  const existing = detailBucketCache.get(bucketId);
  if (existing) return existing;

  const promise = (async () => {
    const res = await fetch(`/_data/details/${bucketId}.json`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      detailBucketCache.delete(bucketId);
      throw new Error(`Failed to load resource detail shard (HTTP ${res.status})`);
    }
    return (await res.json()) as Record<string, OfferDetailApiResponse>;
  })();

  detailBucketCache.set(bucketId, promise);
  return promise;
}

/**
 * Executes an `/api/offers` query string locally against the pre-built static index
 * using the exact same parser, filter engine, facets, and serializer as Express.
 */
export async function queryStaticOffers(queryString: string): Promise<OffersApiResponse> {
  const index = await loadStaticCatalogIndex();
  const rawQuery: Record<string, unknown> = {};
  const searchParams = new URLSearchParams(queryString);

  for (const [key, value] of searchParams.entries()) {
    if (!Object.prototype.hasOwnProperty.call(rawQuery, key)) {
      rawQuery[key] = value;
    }
  }

  const parsed = parseOffersQuery(rawQuery);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  return toOffersApiPayload(index.query(parsed.options)) as OffersApiResponse;
}

/**
 * Fetches an offer detail + related offers from its hash-sharded static JSON bucket.
 */
export async function fetchStaticOfferDetail(slug: string): Promise<OfferDetailApiResponse> {
  const normalized = slug.trim();
  if (!/^[a-z0-9-]{1,120}$/.test(normalized)) {
    throw new Error('NOT_FOUND');
  }
  const bucketId = getStaticDetailBucketId(normalized);
  const bucket = await loadDetailBucket(bucketId);
  const detail = Object.prototype.hasOwnProperty.call(bucket, normalized)
    ? bucket[normalized]
    : undefined;
  if (!detail) {
    throw new Error('NOT_FOUND');
  }
  return detail;
}
