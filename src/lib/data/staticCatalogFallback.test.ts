import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getSafeGoUrl } from '../utils/formatters.ts';
import {
  STATIC_DETAIL_BUCKET_COUNT,
  getStaticDetailBucketId,
} from './staticCatalogFallback.ts';

describe('Cloudflare Pages Static Catalog Helpers', () => {
  it('hashes offer slugs deterministically into valid 3-digit shard IDs (000..199)', () => {
    const slugs = [
      'supabase-free-plan',
      'nvidia-nim-free-api-catalog',
      'cloudflare-1-1-1-1-dns-waf-ddos',
      'official-mcp-inspector',
      'figma-starter-plan',
    ];
    for (const slug of slugs) {
      const a = getStaticDetailBucketId(slug);
      const b = getStaticDetailBucketId(slug);
      assert.equal(a, b, `Bucket hash must be deterministic for ${slug}`);
      assert.match(a, /^\d{3}$/, `Bucket ID must be 3 digits, got ${a}`);
      const numeric = Number.parseInt(a, 10);
      assert.ok(
        numeric >= 0 && numeric < STATIC_DETAIL_BUCKET_COUNT,
        `Bucket ID out of bounds: ${numeric}`
      );
    }
  });

  it('builds safe outbound URLs and rejects unsafe schemes', () => {
    assert.equal(
      getSafeGoUrl('supabase-free-plan', 'https://supabase.com/pricing', 'pricing'),
      '/go/supabase-free-plan?target=pricing'
    );
    assert.equal(
      getSafeGoUrl('supabase-free-plan', 'https://supabase.com'),
      '/go/supabase-free-plan'
    );
    assert.equal(getSafeGoUrl('bad-offer', 'javascript:alert(1)'), null);
    assert.equal(getSafeGoUrl('bad-offer', 'http://insecure.example.com'), null);
  });
});
