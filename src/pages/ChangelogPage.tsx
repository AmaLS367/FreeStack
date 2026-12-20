import React, { useMemo } from 'react';
import { Home, Rss } from 'lucide-react';
import { usePaginatedOffersQuery } from '../lib/data/useOffersApi';
import { buildChangelogGroups } from '../lib/changelog';
import { getAllOfferHistoryEntries, getOfferHistoryMeta } from '../lib/seo/offerHistory';

interface ChangelogPageProps {
  onNavigate: (path: string) => void;
}

function formatChangelogDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function ChangelogPage({ onNavigate }: ChangelogPageProps) {
  const { items, hasMore, isInitialLoading, isFetchingMore, error, loadMore, retry } =
    usePaginatedOffersQuery('sort=recently_verified', 48);
  const { groups, collapsed } = useMemo(() => buildChangelogGroups(items, { perGroupLimit: 48 }), [items]);
  const historyMeta = getOfferHistoryMeta();
  const diffEntries = getAllOfferHistoryEntries(40);

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-9">
      <section className="bg-sunshine-yellow rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <div className="flex flex-col gap-2 sm:gap-3 max-w-3xl">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 self-start bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-2.5 sm:px-3.5 py-1 sm:py-1.5 min-h-[28px] sm:min-h-[32px] spring-pill"
          >
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span>Home</span>
          </a>
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            FreeStack Changelog
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-xl">
            The most recently verified listings in the catalog. Dates show when each listing was last
            checked against official provider sources — free tiers change often, so we re-verify on a
            rolling basis and link every claim to its source.
          </p>
          <div className="pt-0.5 sm:pt-1">
            <a
              href="/changelog.xml"
              className="inline-flex items-center gap-1.5 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[14px] rounded-full px-3.5 sm:px-5 py-2 sm:py-2.5 min-h-[36px] sm:min-h-[42px] spring-pill"
            >
              <Rss className="w-4 h-4" aria-hidden="true" />
              <span>Subscribe via RSS</span>
            </a>
          </div>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[22px] p-3.5 sm:p-6 flex flex-col gap-2.5 border border-midnight-mouth/8">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[22px] text-midnight-mouth">
          Tracked free-tier changes
        </h2>
        {diffEntries.length > 0 ? (
          <ul className="flex flex-col gap-2 font-[var(--font-inter)] text-[12.5px] sm:text-[14px] text-ink/90">
            {diffEntries.map((entry) => (
              <li key={`${entry.slug}-${entry.commit}-${entry.date}`} className="bg-paper rounded-[11px] p-2.5 sm:p-3">
                <time dateTime={entry.date} className="font-semibold text-midnight-mouth tabular-nums">
                  {formatChangelogDate(entry.date)}
                </time>{' '}
                —{' '}
                <a
                  href={`/offer/${entry.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/offer/${entry.slug}`);
                  }}
                  className="font-semibold text-midnight-mouth hover:underline underline-offset-4"
                >
                  {entry.name}
                </a>
                :{' '}
                {entry.changes.length > 0
                  ? entry.changes
                      .map((c) => `${c.field}: ${String(c.previousValue ?? 'unknown')} → ${String(c.nextValue ?? 'unknown')}`)
                      .join('; ')
                  : entry.changeType}
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14px] text-ink/80">
            Per-field git change history ({historyMeta.source}) is not bundled in this build yet. Showing verified official link-check dates below until <code className="font-mono bg-paper px-1 rounded">data/offer-history.json</code> is generated from the git repository.
          </p>
        )}
      </section>

      {isInitialLoading ? (
        <p className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] text-ink/80">
          Loading recent verifications…
        </p>
      ) : error ? (
        <div role="alert" className="flex flex-col gap-3 items-start">
          <p className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] text-ink/80">
            Recent verifications could not be loaded.
          </p>
          <button
            type="button"
            onClick={retry}
            className="inline-flex items-center bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[14px] rounded-full px-3.5 sm:px-5 py-2 sm:py-2.5 min-h-[36px] spring-pill"
          >
            Try again
          </button>
        </div>
      ) : (
        <>
          {collapsed && (
            <section>
              <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[24px] leading-[1.15] text-midnight-mouth mb-1.5">
                Bulk re-verification — {formatChangelogDate(collapsed.date)}
              </h2>
              <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14.5px] leading-[1.5] text-ink/85 max-w-3xl">
                {collapsed.count.toLocaleString('en-US')} listings were last verified on this date in a
                single catalog-wide re-check, so they are collapsed into this summary instead of listed
                one by one. Open any listing page to see its individual verification date and sources.
              </p>
            </section>
          )}

          {groups.map((group) => (
            <section key={group.date}>
              <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[24px] leading-[1.15] text-midnight-mouth mb-2">
                <time dateTime={group.date}>{formatChangelogDate(group.date)}</time>
              </h2>
              <ul className="flex flex-col gap-1">
                {group.offers.map((offer) => {
                  const path = `/offer/${offer.identity.slug}`;
                  return (
                    <li key={offer.identity.slug}>
                      <a
                        href={path}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(path);
                        }}
                        className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] text-ink hover:text-midnight-mouth underline-offset-4 hover:underline"
                      >
                        <span className="font-semibold">{offer.identity.name}</span>
                        <span className="text-ink/70">
                          {' '}
                          — {offer.identity.provider} · {offer.classification.category}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          {hasMore && (
            <div>
              <button
                type="button"
                onClick={loadMore}
                disabled={isFetchingMore}
                className="inline-flex items-center bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12.5px] sm:text-[14px] rounded-full px-3.5 sm:px-5 py-2 sm:py-2.5 min-h-[36px] spring-pill disabled:opacity-60"
              >
                {isFetchingMore ? 'Loading…' : 'Load more recent verifications'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
