import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Home } from 'lucide-react';
import type { Offer } from '../types/resource';
import {
  ALTERNATIVE_HUBS,
  getAlternativeHubBySlug,
} from '../lib/seo/seoHubs';
import { fetchOfferDetailApi } from '../lib/data/resources';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';
import { ErrorFallbackPage } from '../components/layout/ErrorFallbackPage';

interface AlternativesPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

function formatCardRule(offer: Offer): string {
  const rule = offer.access.requirements.card_required;
  if (rule === 'not_required') return 'No card required';
  if (rule === 'required') return 'Card required';
  return 'Card rule unconfirmed';
}

export function AlternativesPage({ slug, onNavigate }: AlternativesPageProps) {
  const hub = slug ? getAlternativeHubBySlug(slug) : undefined;
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    if (!hub) return;
    let active = true;
    const controller = new AbortController();
    setOffers([]);
    Promise.all(
      hub.offerSlugs.map(async (offerSlug) => {
        try {
          const data = await fetchOfferDetailApi(offerSlug, controller.signal);
          return data.offer ?? null;
        } catch {
          return null;
        }
      })
    ).then((loaded) => {
      if (!active) return;
      setOffers(loaded.filter((o): o is Offer => Boolean(o)));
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
        onBack={() => onNavigate('/alternatives')}
        backLabel="All free alternatives"
        backHref="/alternatives"
      />
    );
  }

  if (!hub) {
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
              Free alternatives to paid developer tools
            </h1>
            <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
              Compare verified open-source and permanent free-tier replacements for popular paid coding editors, cloud hosts, AI APIs, databases, and team tools — with real usage limits and credit card rules.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {ALTERNATIVE_HUBS.map((item) => (
            <a
              key={item.slug}
              href={`/alternatives/${item.slug}`}
              onClick={(e) => go(e, `/alternatives/${item.slug}`)}
              className={`${getCategoryBgClass(item.accentColor)} rounded-[16px] sm:rounded-[22px] p-4 sm:p-5 flex flex-col justify-between gap-3 spring-card group`}
            >
              <div className="flex flex-col gap-1.5">
                <span className="font-[var(--font-wallop)] font-bold text-[11.5px] uppercase tracking-wide text-midnight-mouth/75">
                  {item.offerSlugs.length} verified options
                </span>
                <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[21px] leading-[1.18] text-midnight-mouth group-hover:underline underline-offset-4">
                  Free {item.targetName} Alternatives
                </h2>
                <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.45] text-ink/85">
                  {item.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-[var(--font-wallop)] font-semibold text-[13px] text-midnight-mouth">
                <span>Compare options</span>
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
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/alternatives"
              onClick={(e) => go(e, '/alternatives')}
              className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-3 py-1 sm:py-1.5 spring-pill"
            >
              <span>All Alternatives</span>
            </a>
          </div>
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            {hub.heading}
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            {hub.summary}
          </p>
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-6">
        <p className="font-[var(--font-inter)] text-[13px] sm:text-[14.5px] leading-[1.55] text-ink/90 max-w-4xl">
          {hub.editorialNote}
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-[var(--font-wallop)] font-extrabold text-[19px] sm:text-[26px] text-midnight-mouth">
          Verified free {hub.targetName} alternatives
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {offers.length > 0
            ? offers.map((offer) => (
                <a
                  key={offer.identity.slug}
                  href={`/offer/${offer.identity.slug}`}
                  onClick={(e) => go(e, `/offer/${offer.identity.slug}`)}
                  className="bg-daylight rounded-[16px] sm:rounded-[20px] p-4 sm:p-5 flex flex-col justify-between gap-3 spring-card group"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-[var(--font-wallop)] font-extrabold text-[16px] sm:text-[18px] text-midnight-mouth group-hover:underline underline-offset-4">
                          {offer.identity.name}
                        </h3>
                        <p className="font-[var(--font-inter)] text-[12px] text-ink/70">
                          {offer.identity.provider} · {formatCardRule(offer)}
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-full bg-midnight-mouth text-daylight inline-flex items-center justify-center shrink-0">
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="font-[var(--font-inter)] text-[13px] leading-[1.5] text-ink/85">
                      {offer.description}
                    </p>
                  </div>
                  {offer.access.free_limits[0] && (
                    <div className="bg-paper rounded-[10px] px-3 py-2 text-[12px] font-[var(--font-inter)] text-midnight-mouth">
                      <span className="font-semibold">{offer.access.free_limits[0].name}:</span>{' '}
                      {String(offer.access.free_limits[0].value ?? 'Free')}
                      {offer.access.free_limits[0].period ? ` (${offer.access.free_limits[0].period})` : ''}
                    </div>
                  )}
                </a>
              ))
            : hub.offerSlugs.map((offerSlug) => (
                <a
                  key={offerSlug}
                  href={`/offer/${offerSlug}`}
                  onClick={(e) => go(e, `/offer/${offerSlug}`)}
                  className="bg-daylight rounded-[16px] p-4 flex items-center justify-between gap-2 spring-card font-[var(--font-wallop)] font-bold text-midnight-mouth"
                >
                  <span>{offerSlug.replace(/-/g, ' ')}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              ))}
        </div>
      </section>

      {hub.faqs.length > 0 && (
        <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-4 sm:p-7 flex flex-col gap-3">
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[24px] text-midnight-mouth">
            Frequently asked questions
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
