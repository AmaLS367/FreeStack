import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Home } from 'lucide-react';
import type { Offer } from '../types/resource';
import { COMPARISON_HUBS, getComparisonHubBySlug } from '../lib/seo/seoHubs';
import { fetchOfferDetailApi } from '../lib/data/resources';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';
import { ErrorFallbackPage } from '../components/layout/ErrorFallbackPage';

interface ComparePageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

function cardLabel(offer: Offer | null): string {
  if (!offer) return 'View listing';
  const r = offer.access.requirements.card_required;
  if (r === 'not_required') return 'No credit card required';
  if (r === 'required') return 'Credit card required';
  return 'Unconfirmed — check official docs';
}

function limitLabel(offer: Offer | null): string {
  if (!offer || offer.access.free_limits.length === 0) return 'See official listing';
  return offer.access.free_limits
    .slice(0, 3)
    .map((l) => `${l.name}: ${l.value === null ? 'Free' : String(l.value)}${l.period ? ` (${l.period})` : ''}`)
    .join(' · ');
}

export function ComparePage({ slug, onNavigate }: ComparePageProps) {
  const hub = slug ? getComparisonHubBySlug(slug) : undefined;
  const [leftOffer, setLeftOffer] = useState<Offer | null>(null);
  const [rightOffer, setRightOffer] = useState<Offer | null>(null);

  useEffect(() => {
    if (!hub) return;
    let active = true;
    const controller = new AbortController();
    setLeftOffer(null);
    setRightOffer(null);
    Promise.all([
      fetchOfferDetailApi(hub.leftSlug, controller.signal).catch(() => null),
      fetchOfferDetailApi(hub.rightSlug, controller.signal).catch(() => null),
    ]).then(([lData, rData]) => {
      if (!active) return;
      setLeftOffer(lData?.offer ?? null);
      setRightOffer(rData?.offer ?? null);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [hub]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  if (slug && !hub) {
    return (
      <ErrorFallbackPage
        explicitVariant="not_found"
        notFound
        onNavigate={onNavigate}
        onBack={() => onNavigate('/compare')}
        backLabel="All comparisons"
        backHref="/compare"
      />
    );
  }

  if (!hub) {
    return (
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-8">
        <section className="bg-bubblegum-pink rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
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
              Compare free developer tiers head-to-head
            </h1>
            <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
              Side-by-side comparisons of popular free databases, hosting platforms, AI inference APIs, authentication tools, and open-source automation platforms.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {COMPARISON_HUBS.map((item) => (
            <a
              key={item.slug}
              href={`/compare/${item.slug}`}
              onClick={(e) => go(e, `/compare/${item.slug}`)}
              className={`${getCategoryBgClass(item.accentColor)} rounded-[16px] sm:rounded-[22px] p-4 sm:p-5 flex flex-col justify-between gap-3 spring-card group`}
            >
              <div className="flex flex-col gap-1.5">
                <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[20px] leading-[1.2] text-midnight-mouth group-hover:underline underline-offset-4">
                  {item.heading.replace(' — Free Tier Comparison', '').replace(' — Free Database Comparison', '').replace(' — Free Hosting Comparison', '').replace(' — Free Auth Comparison', '').replace(' — Open-Source PaaS Comparison', '').replace(' — Free API Client Comparison', '').replace(' — Free AI Tier Comparison', '').replace(' — Free Automation Comparison', '').replace(' — Free LLM API Comparison', '')}
                </h2>
                <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.45] text-ink/85">
                  {item.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-[var(--font-wallop)] font-semibold text-[13px] text-midnight-mouth">
                <span>View comparison</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </a>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-8">
      <section className={`${getCategoryBgClass(hub.accentColor)} rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9`}>
        <div className="flex flex-col gap-2 sm:gap-3 max-w-3xl">
          <a
            href="/compare"
            onClick={(e) => go(e, '/compare')}
            className="inline-flex items-center gap-1.5 self-start bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-3 py-1 sm:py-1.5 spring-pill"
          >
            <span>All Comparisons</span>
          </a>
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            {hub.heading}
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            {hub.summary}
          </p>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 overflow-x-auto">
        <table className="w-full min-w-[540px] text-left border-collapse">
          <thead>
            <tr className="border-b border-midnight-mouth/15">
              <th className="py-3 pr-4 font-[var(--font-wallop)] font-bold text-[13px] text-ink/70 w-[24%]">
                Feature
              </th>
              <th className="py-3 px-4 font-[var(--font-wallop)] font-extrabold text-[15px] text-midnight-mouth w-[38%]">
                {leftOffer?.identity.name ?? hub.leftSlug.replace(/-/g, ' ')}
              </th>
              <th className="py-3 pl-4 font-[var(--font-wallop)] font-extrabold text-[15px] text-midnight-mouth w-[38%]">
                {rightOffer?.identity.name ?? hub.rightSlug.replace(/-/g, ' ')}
              </th>
            </tr>
          </thead>
          <tbody className="font-[var(--font-inter)] text-[13px] sm:text-[13.5px] text-ink/90">
            <tr className="border-b border-midnight-mouth/10">
              <td className="py-3 pr-4 font-semibold text-midnight-mouth">Credit card rule</td>
              <td className="py-3 px-4">{cardLabel(leftOffer)}</td>
              <td className="py-3 pl-4">{cardLabel(rightOffer)}</td>
            </tr>
            <tr className="border-b border-midnight-mouth/10">
              <td className="py-3 pr-4 font-semibold text-midnight-mouth">Pricing model</td>
              <td className="py-3 px-4">
                {leftOffer?.classification.pricing_model.replace(/_/g, ' ') ?? 'Verified free tier'}
              </td>
              <td className="py-3 pl-4">
                {rightOffer?.classification.pricing_model.replace(/_/g, ' ') ?? 'Verified free tier'}
              </td>
            </tr>
            <tr className="border-b border-midnight-mouth/10">
              <td className="py-3 pr-4 font-semibold text-midnight-mouth">Free tier limits</td>
              <td className="py-3 px-4">{limitLabel(leftOffer)}</td>
              <td className="py-3 pl-4">{limitLabel(rightOffer)}</td>
            </tr>
            <tr className="border-b border-midnight-mouth/10">
              <td className="py-3 pr-4 font-semibold text-midnight-mouth">Validity</td>
              <td className="py-3 px-4">
                {leftOffer?.access.validity.type.replace(/_/g, ' ') ?? 'Ongoing'}
              </td>
              <td className="py-3 pl-4">
                {rightOffer?.access.validity.type.replace(/_/g, ' ') ?? 'Ongoing'}
              </td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-semibold text-midnight-mouth">Full details</td>
              <td className="py-3 px-4">
                <a
                  href={`/offer/${hub.leftSlug}`}
                  onClick={(e) => go(e, `/offer/${hub.leftSlug}`)}
                  className="inline-flex items-center gap-1 font-semibold text-midnight-mouth underline underline-offset-4"
                >
                  <span>Inspect full limits</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </td>
              <td className="py-3 pl-4">
                <a
                  href={`/offer/${hub.rightSlug}`}
                  onClick={(e) => go(e, `/offer/${hub.rightSlug}`)}
                  className="inline-flex items-center gap-1 font-semibold text-midnight-mouth underline underline-offset-4"
                >
                  <span>Inspect full limits</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 flex flex-col gap-2">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[22px] text-midnight-mouth">
          Quick verdict
        </h2>
        <p className="font-[var(--font-inter)] text-[13.5px] sm:text-[14.5px] leading-[1.55] text-ink/90 max-w-4xl">
          {hub.verdict}
        </p>
      </section>

      {hub.faqs.length > 0 && (
        <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-7 flex flex-col gap-3">
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[24px] text-midnight-mouth">
            Frequently asked questions
          </h2>
          <dl className="grid grid-cols-1 gap-3">
            {hub.faqs.map((faq) => (
              <div key={faq.question} className="bg-paper rounded-[14px] p-4 flex flex-col gap-1.5">
                <dt className="font-[var(--font-wallop)] font-bold text-[14.5px] sm:text-[15.5px] text-midnight-mouth">
                  {faq.question}
                </dt>
                <dd className="font-[var(--font-inter)] text-[13px] leading-[1.5] text-ink/85">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
