import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, CreditCard, Layers, ShieldCheck } from 'lucide-react';
import type { Offer } from '../types/resource';
import { STACK_BLUEPRINTS, getStackBlueprintBySlug } from '../lib/seo/seoHubs';
import { fetchOfferDetailApi } from '../lib/data/resources';
import { formatSlugLabel, getHubOfferLogo } from '../lib/seo/hubLogos';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';
import { ErrorFallbackPage } from '../components/layout/ErrorFallbackPage';
import { OfferLogo } from '../components/offers/OfferLogo';
import {
  HubBackButton,
  HubFaqAccordion,
  HubLogoTile,
} from '../components/offers/HubLogoTile';

interface StacksPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
  onBack?: (fallbackPath?: string) => void;
}

const INDEX_FAQS = [
  {
    question: 'Do these $0 starter stacks use real free tiers?',
    answer:
      'Yes. Every layer links directly to a verified FreeStack listing backed by official HTTPS docs. We never include expiring trial-only promotions.',
  },
  {
    question: 'Can I swap out a tool in any stack?',
    answer:
      'Yes. Open any layer to inspect its free quotas and card rules, or use Free Alternatives and Comparisons to choose a drop-in substitute.',
  },
];

function cardBadgeText(offer: Offer): { label: string; noCard: boolean } {
  const rule = offer.access.requirements.card_required;
  if (rule === 'not_required') return { label: 'No card', noCard: true };
  if (rule === 'required') return { label: 'Card required', noCard: false };
  return { label: 'Card unconfirmed', noCard: false };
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

export function StacksPage({ slug, onNavigate, onBack }: StacksPageProps) {
  const stack = slug ? getStackBlueprintBySlug(slug) : undefined;
  const [offersBySlug, setOffersBySlug] = useState<Record<string, Offer>>({});

  useEffect(() => {
    if (!stack) return;
    let active = true;
    const controller = new AbortController();
    setOffersBySlug({});
    Promise.all(
      stack.layers.map(async (layer) => {
        try {
          const data = await fetchOfferDetailApi(layer.slug, controller.signal);
          return data.offer ? ([layer.slug, data.offer] as const) : null;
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
  }, [stack]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  if (slug && !stack) {
    return (
      <ErrorFallbackPage
        explicitVariant="not_found"
        notFound
        onNavigate={onNavigate}
        onBack={() => (onBack ? onBack('/stacks') : onNavigate('/stacks'))}
        backLabel="All starter stacks"
        backHref="/stacks"
      />
    );
  }

  // Index View (/stacks)
  if (!stack) {
    return (
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-7">
        <section className="bg-sunshine-yellow rounded-[16px] sm:rounded-[26px] p-4 sm:p-7 md:p-9">
          <div className="flex flex-col gap-2.5 sm:gap-3.5 max-w-3xl">
            <HubBackButton label="Back" fallbackHref="/" onBack={onBack} onNavigate={onNavigate} />
            <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[36px] lg:text-[44px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
              $0 Starter Stack Blueprints
            </h1>
            <p className="font-[var(--font-inter)] text-[13px] sm:text-[15px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
              Four complete, zero-budget architectures. See every tool, its exact role in the stack, and click straight into verified free limits.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] sm:text-[12.5px] font-[var(--font-wallop)] font-semibold text-midnight-mouth">
              <span className="inline-flex items-center gap-1.5 bg-paper rounded-full px-3 py-1">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                {STACK_BLUEPRINTS.length} blueprints
              </span>
              <span className="inline-flex items-center gap-1.5 bg-paper rounded-full px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                $0 verified free tiers
              </span>
              <span className="inline-flex items-center gap-1.5 bg-paper rounded-full px-3 py-1">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Official docs linked
              </span>
            </div>
          </div>
        </section>

        <section
          aria-label="Starter stack blueprints"
          className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-5"
        >
          {STACK_BLUEPRINTS.map((item, bpIdx) => (
            <a
              key={item.slug}
              href={`/stacks/${item.slug}`}
              onClick={(e) => go(e, `/stacks/${item.slug}`)}
              className="group bg-paper rounded-[18px] sm:rounded-[22px] border border-midnight-mouth/12 overflow-hidden flex flex-col justify-between transition-colors hover:border-midnight-mouth/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-blue"
            >
              <div>
                <div className={`h-2 w-full ${getCategoryBgClass(item.accentColor)}`} />
                <div className="p-4 sm:p-6 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <p className="font-[var(--font-mono)] font-semibold text-[10.5px] sm:text-[11px] uppercase tracking-[0.05em] text-ink/65">
                        Blueprint {String(bpIdx + 1).padStart(2, '0')} · {item.audience}
                      </p>
                      <h2 className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[22px] leading-[1.16] tracking-[-0.02em] text-midnight-mouth group-hover:underline underline-offset-4 mt-1">
                        {item.heading}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-full bg-daylight border border-midnight-mouth/10 px-2.5 py-1 font-[var(--font-mono)] font-bold text-[11px] text-midnight-mouth tabular-nums">
                      $0/mo
                    </span>
                  </div>

                  <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.45] text-ink/80">
                    {item.summary}
                  </p>

                  {/* Scannable architecture layer preview */}
                  <ul
                    aria-label={`${item.heading} layers`}
                    className="rounded-[12px] sm:rounded-[14px] bg-daylight/75 border border-midnight-mouth/8 divide-y divide-midnight-mouth/8 overflow-hidden"
                  >
                    {item.layers.map((layer, layerIdx) => {
                      const label = formatSlugLabel(layer.slug);
                      return (
                        <li
                          key={layer.slug}
                          className="px-2.5 sm:px-3.5 py-2 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="hidden sm:inline font-[var(--font-mono)] text-[10.5px] font-semibold text-ink/50 tabular-nums shrink-0">
                              {String(layerIdx + 1).padStart(2, '0')}
                            </span>
                            <HubLogoTile
                              src={getHubOfferLogo(layer.slug)}
                              alt=""
                              fallbackLabel={label}
                              size="xs"
                              className="w-6 h-6 p-0.5 rounded-[7px]"
                            />
                            <span className="font-[var(--font-wallop)] font-bold text-[12.5px] sm:text-[13px] text-midnight-mouth truncate">
                              {label}
                            </span>
                          </div>
                          <span className="font-[var(--font-inter)] text-[11px] sm:text-[12px] text-ink/65 text-right truncate max-w-[46%]">
                            {layer.role}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="px-4 sm:px-6 py-3 bg-daylight/40 border-t border-midnight-mouth/8 flex items-center justify-between gap-3">
                <span className="font-[var(--font-inter)] text-[11.5px] sm:text-[12px] text-ink/70 tabular-nums">
                  {item.layers.length} verified free layers
                </span>
                <span className="inline-flex items-center gap-1.5 font-[var(--font-wallop)] font-bold text-[12.5px] sm:text-[13px] text-midnight-mouth shrink-0">
                  <span>View blueprint</span>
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

  // Detail View (/stacks/:slug)
  const loadedOffers = Object.values(offersBySlug);
  const noCardLoadedCount = loadedOffers.filter(
    (o) => o.access.requirements.card_required === 'not_required'
  ).length;

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-6">
      <section className="bg-paper rounded-[18px] sm:rounded-[26px] border border-midnight-mouth/12 overflow-hidden">
        <div className={`h-2.5 w-full ${getCategoryBgClass(stack.accentColor)}`} />
        <div className="p-4 sm:p-7 md:p-9 flex flex-col gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <HubBackButton
              label="Back"
              fallbackHref="/stacks"
              onBack={onBack}
              onNavigate={onNavigate}
            />
            <a
              href="/stacks"
              onClick={(e) => go(e, '/stacks')}
              className="inline-flex items-center bg-daylight text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[12.5px] rounded-full px-3 py-1.5 min-h-[34px] hover:bg-midnight-mouth hover:text-daylight transition-colors"
            >
              All starter stacks
            </a>
          </div>

          <div className="flex flex-col gap-2 max-w-3xl">
            <p className="font-[var(--font-mono)] font-semibold text-[11px] uppercase tracking-[0.05em] text-ink/65">
              Best for: {stack.audience}
            </p>
            <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[36px] lg:text-[42px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
              {stack.heading}
            </h1>
            <p className="font-[var(--font-inter)] text-[13px] sm:text-[15px] leading-[1.5] text-ink/85 max-w-2xl">
              {stack.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11.5px] sm:text-[12.5px] font-[var(--font-wallop)] font-semibold text-midnight-mouth">
            <span className="inline-flex items-center gap-1.5 bg-daylight rounded-full px-3 py-1 tabular-nums">
              $0 / month
            </span>
            <span className="inline-flex items-center gap-1.5 bg-daylight rounded-full px-3 py-1 tabular-nums">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              {stack.layers.length} layers
            </span>
            {loadedOffers.length > 0 && (
              <span className="inline-flex items-center gap-1.5 bg-grass-green/35 rounded-full px-3 py-1 tabular-nums">
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                {noCardLoadedCount}/{loadedOffers.length} no credit card
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Architecture at a glance flow */}
      <section
        aria-label="Architecture overview"
        className="bg-daylight rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 flex flex-col gap-2.5"
      >
        <p className="font-[var(--font-mono)] font-bold text-[10.5px] sm:text-[11px] uppercase tracking-[0.05em] text-ink/65">
          Stack overview · jump to any layer
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {stack.layers.map((layer, index) => {
            const label = offersBySlug[layer.slug]?.identity.name ?? formatSlugLabel(layer.slug);
            return (
              <a
                key={layer.slug}
                href={`#layer-${layer.slug}`}
                className="inline-flex items-center gap-2 bg-paper rounded-full pl-1.5 pr-3 py-1 border border-midnight-mouth/10 hover:border-midnight-mouth/30 transition-colors"
              >
                <HubLogoTile
                  src={offersBySlug[layer.slug]?.identity.logo_url || getHubOfferLogo(layer.slug)}
                  alt=""
                  fallbackLabel={label}
                  size="xs"
                  className="w-6 h-6 p-0.5 rounded-full border-0"
                />
                <span className="font-[var(--font-mono)] text-[10.5px] font-semibold text-ink/55 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-[var(--font-wallop)] font-bold text-[12px] sm:text-[12.5px] text-midnight-mouth truncate max-w-[140px]">
                  {formatSlugLabel(layer.slug)}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Detailed layer cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4" aria-label="Architecture layers">
        {stack.layers.map((layer, index) => {
          const offer = offersBySlug[layer.slug];
          const label = offer?.identity.name ?? formatSlugLabel(layer.slug);
          const card = offer ? cardBadgeText(offer) : null;
          return (
            <a
              id={`layer-${layer.slug}`}
              key={layer.slug}
              href={`/offer/${layer.slug}`}
              onClick={(e) => go(e, `/offer/${layer.slug}`)}
              className="group bg-paper rounded-[16px] sm:rounded-[20px] border border-midnight-mouth/12 overflow-hidden flex flex-col justify-between transition-colors hover:border-midnight-mouth/30 scroll-mt-24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-blue"
            >
              <div>
                <div className={`h-1.5 w-full ${getCategoryBgClass(stack.accentColor)}`} />
                <div className="p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-daylight px-2.5 py-0.5 font-[var(--font-mono)] font-bold text-[10.5px] uppercase tracking-[0.04em] text-midnight-mouth/80">
                      {String(index + 1).padStart(2, '0')} · {layer.role}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-daylight text-midnight-mouth group-hover:bg-midnight-mouth group-hover:text-daylight transition-colors inline-flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {offer ? (
                      <OfferLogo
                        offer={offer}
                        imgClassName="w-10 h-10 sm:w-11 sm:h-11 p-1 bg-paper border border-midnight-mouth/12 rounded-[10px]"
                      />
                    ) : (
                      <HubLogoTile
                        src={getHubOfferLogo(layer.slug)}
                        alt={`${label} logo`}
                        fallbackLabel={label}
                        size="md"
                      />
                    )}
                    <div className="min-w-0">
                      <h2 className="font-[var(--font-wallop)] font-extrabold text-[15.5px] sm:text-[17px] leading-[1.2] text-midnight-mouth group-hover:underline underline-offset-4">
                        {label}
                      </h2>
                      {offer && (
                        <p className="font-[var(--font-inter)] text-[11.5px] text-ink/65 truncate mt-0.5">
                          {offer.identity.provider}
                        </p>
                      )}
                    </div>
                  </div>

                  <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13px] leading-[1.5] text-ink/85">
                    {layer.why}
                  </p>

                  {offer && (
                    <div className="flex flex-col gap-1 rounded-[10px] bg-daylight/60 px-3 py-2 text-[11.5px] sm:text-[12px] font-[var(--font-inter)] text-ink/85">
                      <p className="font-[var(--font-wallop)] font-semibold text-midnight-mouth capitalize">
                        Pricing model: {offer.classification.pricing_model.replace(/_/g, ' ')}
                      </p>
                      <ul className="flex flex-col gap-0.5">
                        {formatLimits(offer).map((line, limitIndex) => (
                          <li key={limitIndex}>• {line}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 sm:px-5 py-2.5 bg-daylight/40 border-t border-midnight-mouth/8 flex flex-wrap items-center justify-between gap-1.5">
                {card ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-[var(--font-wallop)] font-semibold ${
                      card.noCard
                        ? 'bg-grass-green/40 text-midnight-mouth'
                        : 'bg-paper text-midnight-mouth/85 border border-midnight-mouth/10'
                    }`}
                  >
                    <CreditCard className="w-3 h-3" aria-hidden="true" />
                    {card.label}
                  </span>
                ) : (
                  <span className="font-[var(--font-wallop)] font-semibold text-[12px] text-midnight-mouth">
                    View free limits →
                  </span>
                )}
                {offer?.verification.last_verified_at && (
                  <span className="font-[var(--font-inter)] text-[11px] text-ink/60 tabular-nums">
                    Checked {offer.verification.last_verified_at}
                  </span>
                )}
              </div>
            </a>
          );
        })}
      </section>

      <section className="bg-daylight rounded-[16px] sm:rounded-[20px] p-3.5 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] text-ink/80">
          Want to swap any layer? Browse verified drop-in options.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href="/alternatives"
            onClick={(e) => go(e, '/alternatives')}
            className="inline-flex items-center gap-1.5 bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[12.5px] rounded-full px-3.5 py-1.5 border border-midnight-mouth/12 hover:bg-midnight-mouth hover:text-daylight transition-colors"
          >
            <span>Free Alternatives</span>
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
            className="inline-flex items-center gap-1.5 bg-midnight-mouth text-daylight font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[12.5px] rounded-full px-3.5 py-1.5"
          >
            <span>All Starter Stacks</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      <HubFaqAccordion faqs={stack.faqs} defaultOpenFirst />
    </div>
  );
}
