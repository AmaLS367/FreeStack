import React from 'react';
import { ArrowRight, ArrowUpRight, Home } from 'lucide-react';
import { STACK_BLUEPRINTS, getStackBlueprintBySlug } from '../lib/seo/seoHubs';
import { getCategoryBgClass } from '../components/illustrations/TocaStickers';
import { ErrorFallbackPage } from '../components/layout/ErrorFallbackPage';

interface StacksPageProps {
  slug?: string;
  onNavigate: (path: string) => void;
}

export function StacksPage({ slug, onNavigate }: StacksPageProps) {
  const stack = slug ? getStackBlueprintBySlug(slug) : undefined;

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
        onBack={() => onNavigate('/stacks')}
        backLabel="All starter stacks"
        backHref="/stacks"
      />
    );
  }

  if (!stack) {
    return (
      <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 pt-2 sm:pt-5 pb-8 sm:pb-12 flex flex-col gap-4 sm:gap-8">
        <section className="bg-sunshine-yellow rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9">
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
              $0 Starter Stack Blueprints
            </h1>
            <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
              Complete zero-budget developer architectures combining verified free hosting, databases, AI APIs, MCP servers, security tools, and student perks.
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
          {STACK_BLUEPRINTS.map((item) => (
            <a
              key={item.slug}
              href={`/stacks/${item.slug}`}
              onClick={(e) => go(e, `/stacks/${item.slug}`)}
              className={`${getCategoryBgClass(item.accentColor)} rounded-[16px] sm:rounded-[24px] p-4 sm:p-6 flex flex-col justify-between gap-4 spring-card group`}
            >
              <div className="flex flex-col gap-1.5">
                <span className="font-[var(--font-wallop)] font-bold text-[11.5px] uppercase tracking-wide text-midnight-mouth/75">
                  {item.audience}
                </span>
                <h2 className="font-[var(--font-wallop)] font-extrabold text-[19px] sm:text-[24px] leading-[1.15] text-midnight-mouth group-hover:underline underline-offset-4">
                  {item.heading}
                </h2>
                <p className="font-[var(--font-inter)] text-[13px] sm:text-[14px] leading-[1.45] text-ink/85">
                  {item.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 font-[var(--font-wallop)] font-semibold text-[13px] text-midnight-mouth">
                <span>View {item.layers.length}-layer blueprint</span>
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
      <section className={`${getCategoryBgClass(stack.accentColor)} rounded-[16px] sm:rounded-[26px] p-3.5 sm:p-7 md:p-9`}>
        <div className="flex flex-col gap-2 sm:gap-3 max-w-3xl">
          <a
            href="/stacks"
            onClick={(e) => go(e, '/stacks')}
            className="inline-flex items-center gap-1.5 self-start bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[11.5px] sm:text-[13px] rounded-full px-3 py-1 sm:py-1.5 spring-pill"
          >
            <span>All Starter Stacks</span>
          </a>
          <h1 className="font-[var(--font-wallop)] font-extrabold text-[22px] sm:text-[38px] lg:text-[46px] leading-[1.06] sm:leading-[1.04] tracking-[-0.03em] text-midnight-mouth">
            {stack.heading}
          </h1>
          <p className="font-[var(--font-inter)] text-[12.5px] sm:text-[15.5px] leading-[1.45] sm:leading-[1.5] text-ink max-w-2xl">
            {stack.summary} Best for: {stack.audience}.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {stack.layers.map((layer) => (
          <a
            key={layer.slug}
            href={`/offer/${layer.slug}`}
            onClick={(e) => go(e, `/offer/${layer.slug}`)}
            className="bg-daylight rounded-[16px] sm:rounded-[20px] p-4 sm:p-5 flex flex-col justify-between gap-3 spring-card group"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <span className="font-[var(--font-wallop)] font-bold text-[11.5px] uppercase tracking-wide text-ink/70">
                  {layer.role}
                </span>
                <span className="w-7 h-7 rounded-full bg-midnight-mouth text-daylight inline-flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
              <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] text-midnight-mouth capitalize group-hover:underline underline-offset-4">
                {layer.slug.replace(/-/g, ' ')}
              </h2>
              <p className="font-[var(--font-inter)] text-[13px] leading-[1.45] text-ink/85">
                {layer.why}
              </p>
            </div>
            <span className="font-[var(--font-wallop)] font-semibold text-[12.5px] text-midnight-mouth">
              Check free limits &amp; card rule →
            </span>
          </a>
        ))}
      </section>
    </div>
  );
}
