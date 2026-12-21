import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import type { Offer } from '../types/resource';
import {
  ALTERNATIVE_HUBS,
  getAlternativeHubBySlug,
} from '../lib/seo/seoHubs';
import { fetchOfferDetailApi } from '../lib/data/resources';
import {
  formatSlugLabel,
  getHubOfferLogo,
  getTargetToolLogo,
} from '../lib/seo/hubLogos';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';
import { ErrorFallbackPage } from '../components/layout/ErrorFallbackPage';
import { OfferLogo } from '../components/offers/OfferLogo';
import {
  HubBackButton,
  HubFaqAccordion,
  HubLogoTile,
} from '../components/offers/HubLogoTile';

interface AlternativesPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
  onBack?: (fallbackPath?: string) => void;
}

const INDEX_FAQS = [
  {
    question: 'Are all alternatives listed here genuinely free?',
    answer:
      'Yes. Every alternative links directly to a verified FreeStack listing with its documented free tier, open-source license, or permanent free plan — expiring trial-only offers are excluded.',
  },
  {
    question: 'Do you show credit card rules upfront?',
    answer:
      'Yes. Each card shows whether a payment card is required, not required, or unconfirmed in official docs. Unknown rules are never guessed.',
  },
  {
    question: 'Where does the quota and pricing data come from?',
    answer:
      'All free limits, pricing models, and verification dates are pulled directly from each provider’s official HTTPS documentation inside FreeStack’s live catalog.',
  },
];

function formatCardRule(offer: Offer): { label: string; isNoCard: boolean } {
  const rule = offer.access.requirements.card_required;
  if (rule === 'not_required') return { label: 'No card', isNoCard: true };
  if (rule === 'required') return { label: 'Card required', isNoCard: false };
  return { label: 'Card unconfirmed', isNoCard: false };
}

function formatPricingModel(offer: Offer): string {
  return offer.classification.pricing_model
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatLimits(offer: Offer): string[] {
  if (offer.access.free_limits.length === 0) return ['Free access tier'];
  return offer.access.free_limits.map(
    (l) =>
      `${l.name}: ${l.value === null ? 'See official docs' : String(l.value)}${
        l.period ? ` (${l.period})` : ''
      }`
  );
}

function formatValidity(offer: Offer): string {
  const type = offer.access.validity.type.replace(/_/g, ' ');
  return offer.access.validity.duration ? `${type} (${offer.access.validity.duration})` : type;
}

function formatEligibility(offer: Offer): string {
  const parts = [
    `Student access: ${offer.eligibility.student_access.replace(/_/g, ' ')}`,
    `Regions: ${
      offer.eligibility.regions.length > 0 ? offer.eligibility.regions.join(', ') : 'unknown'
    }`,
  ];
  if (offer.eligibility.region_limits) parts.push(`Region limits: ${offer.eligibility.region_limits}`);
  if (offer.eligibility.conditions) parts.push(`Conditions: ${offer.eligibility.conditions}`);
  return parts.join('; ');
}

export function AlternativesPage({ slug, onNavigate, onBack }: AlternativesPageProps) {
  const hub = slug ? getAlternativeHubBySlug(slug) : undefined;
  const [offersBySlug, setOffersBySlug] = useState<Record<string, Offer>>({});

  useEffect(() => {
    if (!hub) return;
    let active = true;
    const controller = new AbortController();
    setOffersBySlug({});
    Promise.all(
      hub.offerSlugs.map(async (offerSlug) => {
        try {
          const data = await fetchOfferDetailApi(offerSlug, controller.signal);
          return data.offer ? ([offerSlug, data.offer] as const) : null;
        } catch {
          return null;
        }
      })
    ).then((loaded) => {
      if (!active) return;
      const map: Record<string, Offer> = {};
      for (const entry of loaded) {
        if (entry) map[entry[0]] = entry[1];
      }
      setOffersBySlug(map);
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
        onBack={() => (onBack ? onBack('/alternatives') : onNavigate('/alternatives'))}
        backLabel="All free alternatives"
        backHref="/alternatives"
      />
    );
  }

  // Index View (/alternatives)
  if (!hub) {
    return (
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-7">
        <section className="bg-sky-blue rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
          <div className="flex flex-col gap-2.5 sm:gap-3.5 max-w-3xl">
            <HubBackButton label="Back" fallbackHref="/" onBack={onBack} onNavigate={onNavigate} />
            <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[36px] lg:text-[44px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
              Free alternatives to paid developer tools
            </h1>
            <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
              Switch from paid SaaS to verified open-source and permanent free tiers. Every option shows real limits, card rules, and official docs.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] sm:text-[12.5px] font-[var(--font-wallop)] font-semibold text-midnight-mouth">
              <span className="inline-flex items-center gap-1 bg-paper/90 rounded-full px-2.5 py-1">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {ALTERNATIVE_HUBS.length} guides
              </span>
              <span className="inline-flex items-center gap-1 bg-paper/90 rounded-full px-2.5 py-1">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Zero trial-only bait
              </span>
            </div>
          </div>
        </section>

        <section
          aria-label="Paid tools with free alternatives"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4"
        >
          {ALTERNATIVE_HUBS.map((item) => (
            <a
              key={item.slug}
              href={`/alternatives/${item.slug}`}
              onClick={(e) => go(e, `/alternatives/${item.slug}`)}
              className={`${getCategoryBgClass(item.accentColor)} rounded-[16px] sm:rounded-[22px] p-3.5 sm:p-5 flex flex-col justify-between gap-3 spring-card group`}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <HubLogoTile
                    src={getTargetToolLogo(item.slug)}
                    alt={`${item.targetName} logo`}
                    fallbackLabel={item.targetName}
                    size="md"
                  />
                  <div className="min-w-0">
                    <span className="block font-[var(--font-mono)] text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.04em] text-midnight-mouth/75">
                      {item.offerSlugs.length} free options
                    </span>
                    <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[20px] leading-[1.15] text-midnight-mouth group-hover:underline underline-offset-4 truncate">
                      Replace {item.targetName}
                    </h2>
                  </div>
                </div>
                <p className="font-[var(--font-inter)] text-[12px] sm:text-[13px] leading-[1.42] text-ink/85 line-clamp-2">
                  {item.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-midnight-mouth/10">
                <div className="flex items-center -space-x-1.5" aria-label={`Sample ${item.targetName} alternatives`}>
                  {item.offerSlugs.slice(0, 4).map((altSlug) => (
                    <HubLogoTile
                      key={altSlug}
                      src={getHubOfferLogo(altSlug)}
                      alt={`${formatSlugLabel(altSlug)} logo`}
                      fallbackLabel={formatSlugLabel(altSlug)}
                      size="xs"
                      className="rounded-full"
                    />
                  ))}
                  {item.offerSlugs.length > 4 && (
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-paper border border-midnight-mouth/12 font-[var(--font-wallop)] font-bold text-[10.5px] text-midnight-mouth">
                      +{item.offerSlugs.length - 4}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 font-[var(--font-wallop)] font-bold text-[12px] sm:text-[13px] text-midnight-mouth shrink-0">
                  <span>View</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </section>

        <HubFaqAccordion faqs={INDEX_FAQS} defaultOpenFirst={false} />
      </div>
    );
  }

  // Detail View (/alternatives/:slug)
  const loadedCount = Object.keys(offersBySlug).length;

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-7">
      <section className={`${getCategoryBgClass(hub.accentColor)} rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9`}>
        <div className="flex flex-col gap-2.5 sm:gap-3.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <HubBackButton
              label="Back"
              fallbackHref="/alternatives"
              onBack={onBack}
              onNavigate={onNavigate}
            />
            <a
              href="/alternatives"
              onClick={(e) => go(e, '/alternatives')}
              className="inline-flex items-center bg-paper/80 text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[12.5px] rounded-full px-3 py-1.5 min-h-[34px] hover:bg-paper transition-colors"
            >
              All alternatives
            </a>
          </div>
          <div className="flex items-center gap-3 sm:gap-4 pt-0.5">
            <HubLogoTile
              src={getTargetToolLogo(hub.slug)}
              alt={`${hub.targetName} logo`}
              fallbackLabel={hub.targetName}
              size="lg"
            />
            <h1 className="font-[var(--font-wallop)] font-extrabold text-[21px] sm:text-[34px] lg:text-[42px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
              {hub.heading}
            </h1>
          </div>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            {hub.summary}
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[24px] text-midnight-mouth">
            {hub.offerSlugs.length} verified free {hub.targetName} alternatives
          </h2>
          <p className="font-[var(--font-inter)] text-[12px] sm:text-[13px] text-ink/70">
            {loadedCount > 0 ? 'Live limits from FreeStack catalog' : 'Loading verified limits…'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
          {hub.offerSlugs.map((offerSlug) => {
            const offer = offersBySlug[offerSlug];
            if (!offer) {
              const label = formatSlugLabel(offerSlug);
              return (
                <a
                  key={offerSlug}
                  href={`/offer/${offerSlug}`}
                  onClick={(e) => go(e, `/offer/${offerSlug}`)}
                  className="bg-daylight rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 flex items-center justify-between gap-3 spring-card"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <HubLogoTile
                      src={getHubOfferLogo(offerSlug)}
                      alt={`${label} logo`}
                      fallbackLabel={label}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h3 className="font-[var(--font-wallop)] font-extrabold text-[15.5px] sm:text-[17px] text-midnight-mouth truncate">
                        {label}
                      </h3>
                      <p className="font-[var(--font-inter)] text-[12px] text-ink/65">
                        Inspect verified free tier
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-midnight-mouth shrink-0" aria-hidden="true" />
                </a>
              );
            }

            const card = formatCardRule(offer);
            return (
              <a
                key={offer.identity.slug}
                href={`/offer/${offer.identity.slug}`}
                onClick={(e) => go(e, `/offer/${offer.identity.slug}`)}
                className="bg-daylight rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 flex flex-col justify-between gap-3 spring-card group border border-midnight-mouth/8"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <OfferLogo
                        offer={offer}
                        imgClassName="w-10 h-10 sm:w-11 sm:h-11 p-1 bg-paper border border-midnight-mouth/12 rounded-[10px]"
                      />
                      <div className="min-w-0">
                        <h3 className="font-[var(--font-wallop)] font-extrabold text-[15.5px] sm:text-[18px] leading-[1.2] text-midnight-mouth group-hover:underline underline-offset-4">
                          {offer.identity.name}
                        </h3>
                        <p className="font-[var(--font-inter)] text-[11.5px] sm:text-[12.5px] text-ink/70 truncate">
                          {offer.identity.provider} · {formatPricingModel(offer)}
                        </p>
                      </div>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-midnight-mouth text-daylight inline-flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13px] leading-[1.45] text-ink/85">
                    {offer.description}
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-1 border-t border-midnight-mouth/10">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] sm:text-[11.5px] font-[var(--font-wallop)] font-semibold">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                        card.isNoCard
                          ? 'bg-grass-green/40 text-midnight-mouth'
                          : 'bg-paper text-midnight-mouth/85'
                      }`}
                    >
                      <CreditCard className="w-3 h-3" aria-hidden="true" />
                      {card.label}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-0.5 text-midnight-mouth/85 capitalize">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      {offer.verification.status.replace(/_/g, ' ')}
                    </span>
                    {offer.verification.last_verified_at && (
                      <span className="text-ink/60 font-[var(--font-inter)] font-medium">
                        Checked {offer.verification.last_verified_at}
                      </span>
                    )}
                  </div>

                  <div className="bg-paper rounded-[10px] px-3 py-1.5 text-[11.5px] sm:text-[12px] font-[var(--font-inter)] text-midnight-mouth">
                    <ul className="flex flex-col gap-0.5">
                      {formatLimits(offer).map((line, index) => (
                        <li key={index}>{line}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-1 text-[11px] sm:text-[11.5px] font-[var(--font-inter)] text-ink/75">
                    <p>
                      <span className="font-semibold text-midnight-mouth">Account:</span>{' '}
                      {offer.access.requirements.account_required.replace(/_/g, ' ')} ·{' '}
                      <span className="font-semibold text-midnight-mouth">Validity:</span>{' '}
                      {formatValidity(offer)} ·{' '}
                      <span className="font-semibold text-midnight-mouth">Category:</span>{' '}
                      {offer.classification.category} / {offer.classification.subcategory}
                    </p>
                    <p>
                      <span className="font-semibold text-midnight-mouth">Eligibility:</span>{' '}
                      {formatEligibility(offer)}
                    </p>
                    {offer.access.requirements.payment_method_notes && (
                      <p>
                        <span className="font-semibold text-midnight-mouth">Payment notes:</span>{' '}
                        {offer.access.requirements.payment_method_notes}
                      </p>
                    )}
                    {offer.access.restrictions.length > 0 && (
                      <p>
                        <span className="font-semibold text-midnight-mouth">Key restrictions:</span>{' '}
                        {offer.access.restrictions.join('; ')}
                      </p>
                    )}
                    {offer.classification.tags.length > 0 && (
                      <p>
                        <span className="font-semibold text-midnight-mouth">Tags:</span>{' '}
                        {offer.classification.tags.join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 border border-midnight-mouth/8">
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[14px] leading-[1.5] text-ink/85">
          <strong className="font-[var(--font-wallop)] text-midnight-mouth">Picking tip: </strong>
          {hub.editorialNote}
        </p>
      </section>

      <HubFaqAccordion faqs={hub.faqs} defaultOpenFirst={false} />
    </div>
  );
}
