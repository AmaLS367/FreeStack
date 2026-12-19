import React from 'react';
import { ArrowRight, Home } from 'lucide-react';
import {
  CATEGORIES,
  NO_CREDIT_CARD_OFFERS_COUNT,
  TOTAL_OFFERS_COUNT,
  VERIFIED_OFFERS_COUNT,
  getCategoryCounts,
} from '../lib/data/resources';
import { EDITORIAL_POLICY } from '../lib/verification/editorialPolicy';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';

interface StateReportPageProps {
  onNavigate: (path: string) => void;
}

export function StateReportPage({ onNavigate }: StateReportPageProps) {
  const counts = getCategoryCounts();
  const verifiedPct =
    TOTAL_OFFERS_COUNT > 0 ? ((VERIFIED_OFFERS_COUNT / TOTAL_OFFERS_COUNT) * 100).toFixed(1) : '0';
  const noCardPct =
    TOTAL_OFFERS_COUNT > 0 ? ((NO_CREDIT_CARD_OFFERS_COUNT / TOTAL_OFFERS_COUNT) * 100).toFixed(1) : '0';

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-8">
      <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
        <div className="flex flex-col gap-2 sm:gap-3 max-w-3xl">
          <a
            href="/"
            onClick={(e) => go(e, '/')}
            className="inline-flex items-center gap-1.5 self-start bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-2.5 sm:px-3.5 py-1 sm:py-1.5 min-h-[28px] sm:min-h-[32px] spring-pill"
          >
            <Home className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
            <span>Home</span>
          </a>
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            State of Free Developer Tiers (2026 Report)
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            Live dataset findings from auditing {TOTAL_OFFERS_COUNT.toLocaleString('en-US')} developer tools, AI &amp; LLM APIs, MCP servers, public APIs, cloud tiers, and student packs against official HTTPS documentation (last reviewed {EDITORIAL_POLICY.lastReviewed}).
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-daylight rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
          <p className="font-[var(--font-inter)] text-[12px] text-ink/70">Total catalog listings</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[26px] sm:text-[34px] text-midnight-mouth tabular-nums mt-1">
            {TOTAL_OFFERS_COUNT.toLocaleString('en-US')}
          </p>
        </div>
        <div className="bg-grass-green rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
          <p className="font-[var(--font-inter)] text-[12px] text-midnight-mouth/80">Link-verified (HTTP 200)</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[26px] sm:text-[34px] text-midnight-mouth tabular-nums mt-1">
            {verifiedPct}%
          </p>
          <p className="font-[var(--font-inter)] text-[11.5px] text-midnight-mouth/75 tabular-nums">
            {VERIFIED_OFFERS_COUNT.toLocaleString('en-US')} verified
          </p>
        </div>
        <div className="bg-sunshine-yellow rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
          <p className="font-[var(--font-inter)] text-[12px] text-midnight-mouth/80">No credit card required</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[26px] sm:text-[34px] text-midnight-mouth tabular-nums mt-1">
            {noCardPct}%
          </p>
          <p className="font-[var(--font-inter)] text-[11.5px] text-midnight-mouth/75 tabular-nums">
            {NO_CREDIT_CARD_OFFERS_COUNT.toLocaleString('en-US')} no-card tools
          </p>
        </div>
        <div className="bg-bubblegum-pink rounded-[16px] sm:rounded-[20px] p-4 sm:p-5">
          <p className="font-[var(--font-inter)] text-[12px] text-midnight-mouth/80">Trial-only listings</p>
          <p className="font-[var(--font-wallop)] font-extrabold text-[26px] sm:text-[34px] text-midnight-mouth tabular-nums mt-1">
            0
          </p>
          <p className="font-[var(--font-inter)] text-[11.5px] text-midnight-mouth/75">
            Excluded by policy
          </p>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-7 flex flex-col gap-3">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[26px] text-midnight-mouth">
          2026 Breakdown by Developer Category
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.slug}
              href={`/category/${cat.slug}`}
              onClick={(e) => go(e, `/category/${cat.slug}`)}
              className="bg-paper rounded-[14px] p-3.5 flex items-center justify-between gap-3 spring-card"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`${getCategoryBgClass(cat.color)} w-3 h-3 rounded-full shrink-0`} />
                <span className="font-[var(--font-wallop)] font-bold text-[14px] text-midnight-mouth truncate">
                  {cat.name}
                </span>
              </div>
              <span className="font-[var(--font-wallop)] font-extrabold text-[14px] text-midnight-mouth tabular-nums shrink-0">
                {(counts[cat.slug] ?? 0).toLocaleString('en-US')}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-7 flex flex-col gap-3">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[24px] text-midnight-mouth">
          Methodology &amp; open dataset citation
        </h2>
        <p className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] leading-[1.55] text-ink/90 max-w-4xl">
          Unlike commercial SaaS directories that mix expiring trials with permanent free tiers, FreeStack checks every listing’s official HTTPS pricing page or repository, records card requirements strictly (leaving unknowns explicitly labeled <code className="font-mono bg-paper px-1 rounded">unknown</code>), and excludes unverified <code className="font-mono bg-paper px-1 rounded">needs_review</code> records from search indexes. Cite the live JSON snapshot directly via{' '}
          <a href="/api/quality-report" className="font-semibold text-midnight-mouth underline underline-offset-4">
            /api/quality-report
          </a>{' '}
          or{' '}
          <a href="/.well-known/brand-facts.json" className="font-semibold text-midnight-mouth underline underline-offset-4">
            /.well-known/brand-facts.json
          </a>.
        </p>
        <div className="pt-1 flex flex-wrap gap-2.5">
          <a
            href="/stacks"
            onClick={(e) => go(e, '/stacks')}
            className="inline-flex items-center gap-1.5 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[13px] rounded-full px-4 py-2 spring-pill"
          >
            <span>Explore $0 Starter Stacks</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="/compare"
            onClick={(e) => go(e, '/compare')}
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[13px] rounded-full px-4 py-2 spring-pill"
          >
            <span>Head-to-Head Comparisons</span>
          </a>
        </div>
      </section>
    </div>
  );
}
