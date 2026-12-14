import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { X, Mail, ArrowUpRight, Copy, Check } from 'lucide-react';
import {
  REPORT_CATEGORIES,
  buildReportDraft,
  getReportCategoryMeta,
  type ReportCategory,
  type ReportContext,
} from '../../lib/feedback/reportIssue';

interface ReportIssueModalProps {
  isOpen: boolean;
  context: ReportContext;
  onClose: () => void;
}

const COMPACT_CATEGORY_LABELS: Record<ReportCategory, string> = {
  broken_offer: 'Offer not working',
  wrong_details: 'Wrong limits / card',
  site_ux: 'Website / UX issue',
  takedown_legal: 'Takedown / legal',
};

const COMPACT_PLACEHOLDERS: Record<ReportCategory, string> = {
  broken_offer: 'Broken link or expired free tier...',
  wrong_details: 'Updated quota, pricing, or card rule...',
  site_ux: 'Bug, layout glitch, or UX suggestion...',
  takedown_legal: 'Affected URL and takedown details...',
};

export function ReportIssueModal({ isOpen, context, onClose }: ReportIssueModalProps) {
  const [category, setCategory] = useState<ReportCategory>(
    context.defaultCategory ?? (context.offerSlug ? 'broken_offer' : 'site_ux')
  );
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);
  const titleId = useId();
  const textareaId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setCategory(context.defaultCategory ?? (context.offerSlug ? 'broken_offer' : 'site_ux'));
    setDetails('');
    setCopied(false);
  }, [isOpen, context.defaultCategory, context.offerSlug, context.pagePath]);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const categoryMeta = getReportCategoryMeta(category);
  const draft = useMemo(
    () => buildReportDraft({ category, context, details }),
    [category, context, details]
  );

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(draft.clipboardText);
      } else {
        const el = document.createElement('textarea');
        el.value = draft.clipboardText;
        el.setAttribute('readonly', '');
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard unavailable; mailto and GitHub links remain active
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-5 bg-midnight-mouth/28 backdrop-blur-[4px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="report-issue-modal"
        onClick={(e) => e.stopPropagation()}
        className="card-enter w-full max-w-[490px] max-h-[92dvh] overflow-y-auto bg-daylight rounded-[24px] sm:rounded-[28px] p-3.5 sm:p-4 ring-1 ring-midnight-mouth/8 shadow-[0_24px_64px_-16px_rgba(16,16,20,0.2)] flex flex-col gap-3.5"
      >
        {/* FreeStack Sky-Blue Header Slab */}
        <div className="bg-sky-blue text-midnight-mouth rounded-[18px] sm:rounded-[20px] px-4 py-3.5 sm:px-5 sm:py-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11.5px] font-[var(--font-mono)] font-medium text-midnight-mouth/80 mb-1 min-w-0">
              <span className="shrink-0">
                {context.offerName ? 'Offer' : 'Page'}
              </span>
              <span aria-hidden="true" className="text-midnight-mouth/45">
                ·
              </span>
              <span className="text-midnight-mouth truncate">
                {context.offerName ?? context.pagePath}
              </span>
            </div>
            <h2
              id={titleId}
              className="font-[var(--font-wallop)] font-extrabold text-[19px] sm:text-[21px] leading-[1.15] tracking-[-0.025em] text-midnight-mouth"
            >
              Report an issue
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="w-9 h-9 -mr-1 -mt-0.5 rounded-full bg-paper/85 hover:bg-paper text-midnight-mouth inline-flex items-center justify-center shrink-0 cursor-pointer spring-pill"
          >
            <X className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        {/* Category Grid */}
        <fieldset className="px-0.5">
          <legend className="sr-only">Report category</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {REPORT_CATEGORIES.map((item) => {
              const selected = item.id === category;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(item.id)}
                  className={`filter-pill text-left rounded-[14px] px-3.5 py-2.5 min-h-[44px] border cursor-pointer flex items-center justify-between gap-2 ${
                    selected
                      ? 'bg-sunshine-yellow border-midnight-mouth/15 text-midnight-mouth shadow-xs'
                      : 'bg-paper border-midnight-mouth/8 text-midnight-mouth hover:bg-sunshine-yellow/35 hover:border-midnight-mouth/18'
                  }`}
                >
                  <span className="font-[var(--font-wallop)] font-bold text-[13px] leading-snug tracking-[-0.01em]">
                    {COMPACT_CATEGORY_LABELS[item.id]}
                  </span>
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full bg-paper text-midnight-mouth inline-flex items-center justify-center shrink-0"
                    >
                      <Check className="w-3 h-3" strokeWidth={2.75} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Minimal Input Surface */}
        <div className="px-0.5">
          <label htmlFor={textareaId} className="sr-only">
            Describe the issue
          </label>
          <textarea
            id={textareaId}
            rows={3}
            maxLength={2000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={COMPACT_PLACEHOLDERS[category]}
            className="w-full rounded-[16px] bg-paper border border-midnight-mouth/10 focus:border-sky-blue focus:ring-2 focus:ring-sky-blue/25 focus:outline-none px-4 py-3 font-[var(--font-inter)] text-[16px] sm:text-[13.5px] leading-[1.5] text-midnight-mouth placeholder:text-ink/70 resize-y transition-colors duration-150"
          />
        </div>

        {/* Actions */}
        <div className="px-0.5 pb-0.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <a
            href={draft.mailtoHref}
            data-testid="report-send-email-link"
            className="sm:flex-1 bg-bubblegum-pink hover:brightness-95 text-midnight-mouth font-[var(--font-wallop)] font-bold text-[13px] rounded-full px-4 min-h-[44px] inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 spring-pill"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
            <span className="truncate">Email {draft.recipientEmail}</span>
          </a>

          <div className="flex items-center gap-2">
            {categoryMeta.allowPublicGithubIssue && (
              <a
                href={draft.githubIssueHref}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="report-github-issue-link"
                className="flex-1 sm:flex-none bg-paper hover:bg-sunshine-yellow text-midnight-mouth border border-midnight-mouth/10 font-[var(--font-wallop)] font-semibold text-[12.5px] rounded-full px-3.5 min-h-[44px] inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 spring-pill"
              >
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={handleCopy}
              data-testid="report-copy-btn"
              aria-live="polite"
              className={`flex-1 sm:flex-none font-[var(--font-wallop)] font-semibold text-[12.5px] rounded-full px-3.5 min-h-[44px] inline-flex items-center justify-center gap-1.5 border whitespace-nowrap shrink-0 cursor-pointer spring-pill ${
                copied
                  ? 'bg-sunshine-yellow border-midnight-mouth/15 text-midnight-mouth'
                  : 'bg-paper hover:bg-sunshine-yellow border-midnight-mouth/10 text-midnight-mouth'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
