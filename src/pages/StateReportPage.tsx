import React from 'react';
import { ArrowRight, CheckCircle2, FileJson, ShieldCheck } from 'lucide-react';
import {
  CATEGORIES,
  NO_CREDIT_CARD_OFFERS_COUNT,
  TOTAL_OFFERS_COUNT,
  VERIFIED_OFFERS_COUNT,
  getCategoryCounts,
} from '../lib/data/resources';
import siteFacts from '../../data/site-facts.json';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';
import { HubBackButton } from '../components/offers/HubLogoTile';

interface StateReportPageProps {
  onNavigate: (path: string) => void;
  onBack?: (fallbackPath?: string) => void;
}

export function StateReportPage({ onNavigate, onBack }: StateReportPageProps) {
  const counts = getCategoryCounts();
  const needsReviewCount = Math.max(0, TOTAL_OFFERS_COUNT - VERIFIED_OFFERS_COUNT);
  const cardOrUnknownCount = Math.max(0, TOTAL_OFFERS_COUNT - NO_CREDIT_CARD_OFFERS_COUNT);
  const verifiedPct =
    TOTAL_OFFERS_COUNT > 0 ? ((VERIFIED_OFFERS_COUNT / TOTAL_OFFERS_COUNT) * 100).toFixed(1) : '0';
  const noCardPct =
    TOTAL_OFFERS_COUNT > 0 ? ((NO_CREDIT_CARD_OFFERS_COUNT / TOTAL_OFFERS_COUNT) * 100).toFixed(1) : '0';
  const lastAudited = siteFacts.lastAudited;

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-7">
      <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <div className="flex flex-col gap-2.5 sm:gap-3.5 max-w-3xl">
          <HubBackButton label="Back" fallbackHref="/" onBack={onBack} onNavigate={onNavigate} />
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <img
              src="/badges/state-report-logo.svg?v=5"
              alt="FreeStack 2026 State Report"
              width={52}
              height={52}
              className="w-10 h-10 sm:w-13 sm:h-13 rounded-[11px] sm:rounded-[13px] shrink-0"
            />
            <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[36px] lg:text-[44px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
              State of Free Developer Tiers (2026 Report)
            </h1>
          </div>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            Live snapshot across {TOTAL_OFFERS_COUNT.toLocaleString('en-US')} developer tools, AI APIs, MCP servers, public APIs, cloud tiers, and student packs checked against official HTTPS docs.
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] sm:text-[12.5px] font-[var(--font-wallop)] font-semibold text-midnight-mouth">
            <span className="inline-flex items-center gap-1 bg-paper/90 rounded-full px-2.5 py-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Last audited {lastAudited}
            </span>
            <span className="inline-flex items-center gap-1 bg-paper/90 rounded-full px-2.5 py-1">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Zero trial-only bait
            </span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4" aria-label="Headline catalog metrics">
        <div className="bg-daylight rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 border border-midnight-mouth/8">
          <p className="font-[var(--font-inter)] text-[11.5px] sm:text-[12px] text-ink/70">Total catalog listings</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[24px] sm:text-[34px] text-midnight-mouth tabular-nums mt-0.5">
            {TOTAL_OFFERS_COUNT.toLocaleString('en-US')}
          </p>
          <p className="font-[var(--font-inter)] text-[11px] sm:text-[11.5px] text-ink/65 tabular-nums">
            {CATEGORIES.length} stack categories
          </p>
        </div>
        <div className="bg-grass-green rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5">
          <p className="font-[var(--font-inter)] text-[11.5px] sm:text-[12px] text-midnight-mouth/80">Link-verified (HTTP 200)</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[24px] sm:text-[34px] text-midnight-mouth tabular-nums mt-0.5">
            {verifiedPct}%
          </p>
          <p className="font-[var(--font-inter)] text-[11px] sm:text-[11.5px] text-midnight-mouth/75 tabular-nums">
            {VERIFIED_OFFERS_COUNT.toLocaleString('en-US')} verified · {needsReviewCount} review
          </p>
        </div>
        <div className="bg-sunshine-yellow rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5">
          <p className="font-[var(--font-inter)] text-[11.5px] sm:text-[12px] text-midnight-mouth/80">No credit card required</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[24px] sm:text-[34px] text-midnight-mouth tabular-nums mt-0.5">
            {noCardPct}%
          </p>
          <p className="font-[var(--font-inter)] text-[11px] sm:text-[11.5px] text-midnight-mouth/75 tabular-nums">
            {NO_CREDIT_CARD_OFFERS_COUNT.toLocaleString('en-US')} no-card · {cardOrUnknownCount} other
          </p>
        </div>
        <div className="bg-bubblegum-pink rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5">
          <p className="font-[var(--font-inter)] text-[11.5px] sm:text-[12px] text-midnight-mouth/80">Trial-only listings</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[24px] sm:text-[34px] text-midnight-mouth tabular-nums mt-0.5">
            {siteFacts.catalogMetrics.trialOnlyOffers}
          </p>
          <p className="font-[var(--font-inter)] text-[11px] sm:text-[11.5px] text-midnight-mouth/75">
            Excluded by policy
          </p>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-3.5 sm:p-7 flex flex-col gap-3 border border-midnight-mouth/8">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[24px] text-midnight-mouth">
            Breakdown by developer category
          </h2>
          <p className="font-[var(--font-inter)] text-[11.5px] sm:text-[12.5px] text-ink/70 tabular-nums">
            Live counts from {TOTAL_OFFERS_COUNT.toLocaleString('en-US')} catalog records
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.slug}
              href={`/category/${cat.slug}`}
              onClick={(e) => go(e, `/category/${cat.slug}`)}
              className="bg-paper rounded-[12px] sm:rounded-[14px] p-3 sm:p-3.5 flex items-center justify-between gap-3 spring-card border border-midnight-mouth/8"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`${getCategoryBgClass(cat.color)} w-3 h-3 rounded-full shrink-0`} />
                <span className="font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[14px] text-midnight-mouth truncate">
                  {cat.name}
                </span>
              </div>
              <span className="font-[var(--font-wallop)] font-extrabold text-[13.5px] sm:text-[14px] text-midnight-mouth tabular-nums shrink-0">
                {(counts[cat.slug] ?? 0).toLocaleString('en-US')}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-3.5 sm:p-6 flex flex-col gap-3 border border-midnight-mouth/8">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[22px] text-midnight-mouth">
          Methodology &amp; open dataset citation
        </h2>
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14px] leading-[1.5] text-ink/90 max-w-4xl">
          FreeStack checks each official HTTPS pricing page or repository directly. Unknown payment card rules stay labeled{' '}
          <code className="font-mono bg-paper px-1 rounded">unknown</code>, and{' '}
          <code className="font-mono bg-paper px-1 rounded">needs_review</code> listings stay out of search indexes.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/quality-report"
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[12.5px] rounded-full px-3 py-1.5 border border-midnight-mouth/12 hover:bg-midnight-mouth hover:text-daylight transition-colors"
          >
            <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
            <span>quality-report JSON</span>
          </a>
          <a
            href="/alternatives"
            onClick={(e) => go(e, '/alternatives')}
            className="inline-flex items-center gap-1.5 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[12.5px] rounded-full px-3.5 py-1.5 spring-pill"
          >
            <span>Free Alternatives</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href="/compare"
            onClick={(e) => go(e, '/compare')}
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[12.5px] rounded-full px-3.5 py-1.5 border border-midnight-mouth/12 hover:bg-midnight-mouth hover:text-daylight transition-colors"
          >
            <span>Comparisons</span>
          </a>
          <a
            href="/stacks"
            onClick={(e) => go(e, '/stacks')}
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[12.5px] rounded-full px-3.5 py-1.5 border border-midnight-mouth/12 hover:bg-midnight-mouth hover:text-daylight transition-colors"
          >
            <span>$0 Starter Stacks</span>
          </a>
        </div>
      </section>
    </div>
  );
}
