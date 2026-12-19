import React, { useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import type { SeoFaqItem } from '../../lib/seo/faqs';

interface HubLogoTileProps {
  src?: string;
  alt: string;
  fallbackLabel?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<HubLogoTileProps['size']>, string> = {
  xs: 'w-7 h-7 p-1 rounded-[8px]',
  sm: 'w-8 h-8 sm:w-9 sm:h-9 p-1.5 rounded-[9px]',
  md: 'w-10 h-10 sm:w-11 sm:h-11 p-1.5 rounded-[11px]',
  lg: 'w-12 h-12 sm:w-14 sm:h-14 p-2 rounded-[14px]',
};

/** Crisp white rounded square logo tile with local WebP→PNG→initials fallback. */
export function HubLogoTile({
  src,
  alt,
  fallbackLabel,
  size = 'md',
  className = '',
}: HubLogoTileProps) {
  const [pngFallback, setPngFallback] = useState(false);
  const [failed, setFailed] = useState(false);

  const safeSrc =
    !failed && src && /^\/logos\/[a-z0-9-]+\.(?:svg|png|jpg|webp)$/i.test(src)
      ? pngFallback
        ? src.replace(/\.webp$/i, '.png')
        : src
      : null;

  const initials = (fallbackLabel || alt || 'FS')
    .replace(/ logo$/i, '')
    .split(/[\s\-_/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2) || 'FS';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 bg-paper border border-midnight-mouth/12 shadow-[0_1px_0_rgba(16,16,20,0.06)] overflow-hidden select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      {safeSrc ? (
        <img
          src={safeSrc}
          alt={alt}
          width={40}
          height={40}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (/\.webp$/i.test(safeSrc) && !pngFallback) {
              setPngFallback(true);
            } else {
              setFailed(true);
            }
          }}
          className="w-full h-full object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-[var(--font-wallop)] font-extrabold text-[11px] text-midnight-mouth leading-none"
        >
          {initials}
        </span>
      )}
    </span>
  );
}

interface HubBackButtonProps {
  label?: string;
  fallbackHref: string;
  onBack?: (fallbackPath?: string) => void;
  onNavigate: (path: string) => void;
}

/** Proper Back button that returns to previous history entry with a safe fallback route. */
export function HubBackButton({
  label = 'Back',
  fallbackHref,
  onBack,
  onNavigate,
}: HubBackButtonProps) {
  return (
    <button
      type="button"
      onClick={() => (onBack ? onBack(fallbackHref) : onNavigate(fallbackHref))}
      className="inline-flex items-center gap-1.5 self-start bg-paper text-midnight-mouth font-[var(--font-wallop)] font-semibold text-[12px] sm:text-[13px] rounded-full px-3 sm:px-3.5 py-1.5 min-h-[34px] sm:min-h-[36px] border border-midnight-mouth/12 hover:bg-midnight-mouth hover:text-daylight transition-colors spring-pill cursor-pointer"
    >
      <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

interface HubFaqAccordionProps {
  heading?: string;
  faqs: readonly SeoFaqItem[];
  defaultOpenFirst?: boolean;
}

/** Compact accessible FAQ accordion using native <details> so mobile pages stay concise while keeping full copy crawlable. */
export function HubFaqAccordion({
  heading = 'Frequently asked questions',
  faqs,
  defaultOpenFirst = true,
}: HubFaqAccordionProps) {
  if (faqs.length === 0) return null;
  return (
    <section className="bg-daylight rounded-[16px] sm:rounded-[24px] p-3.5 sm:p-6 md:p-7 flex flex-col gap-2.5 sm:gap-3.5">
      <h2 className="font-[var(--font-wallop)] font-extrabold text-[17px] sm:text-[22px] leading-[1.15] text-midnight-mouth">
        {heading}
      </h2>
      <div className="flex flex-col gap-2">
        {faqs.map((faq, idx) => (
          <details
            key={faq.question}
            open={defaultOpenFirst && idx === 0}
            className="group bg-paper rounded-[12px] sm:rounded-[14px] border border-midnight-mouth/10 overflow-hidden"
          >
            <summary className="list-none cursor-pointer px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 font-[var(--font-wallop)] font-bold text-[13.5px] sm:text-[15px] leading-[1.3] text-midnight-mouth hover:bg-midnight-mouth/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-blue/70 rounded-[12px] sm:rounded-[14px]">
              <span>{faq.question}</span>
              <ChevronDown
                className="w-4 h-4 shrink-0 text-midnight-mouth/70 transition-transform duration-150 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="px-3.5 pb-3 sm:px-4 sm:pb-3.5 pt-0.5 font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] leading-[1.5] text-ink/85">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
