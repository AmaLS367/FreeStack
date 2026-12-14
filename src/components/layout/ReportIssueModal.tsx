import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { X, Mail, ExternalLink, Copy, Check, Flag } from 'lucide-react';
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

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2.5 sm:p-4 bg-midnight-mouth/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="report-issue-modal"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[92dvh] overflow-y-auto bg-daylight rounded-[20px] sm:rounded-[26px] p-4 sm:p-6 border border-midnight-mouth/12 shadow-xl flex flex-col gap-3.5 sm:gap-4"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-[12px] bg-sunshine-yellow flex items-center justify-center shrink-0 mt-0.5">
              <Flag className="w-4 h-4 text-midnight-mouth" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id={titleId}
                className="font-[var(--font-wallop)] font-extrabold text-[18px] sm:text-[21px] leading-[1.15] text-midnight-mouth"
              >
                Report an Issue or Feedback
              </h2>
              <p className="font-[var(--font-inter)] text-[12px] sm:text-[13px] text-ink/80 mt-0.5">
                Help keep FreeStack accurate and fast—no account or tracking required.
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="w-9 h-9 rounded-full bg-paper hover:bg-sunshine-yellow text-midnight-mouth inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Auto-detected Context Banner */}
        <div className="bg-paper rounded-[12px] px-3 py-2 border border-midnight-mouth/8 font-[var(--font-inter)] text-[11.5px] sm:text-[12.5px] text-ink/85 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-semibold text-midnight-mouth">
            {context.offerName ? 'Reporting offer:' : 'Current page:'}
          </span>
          <span className="font-[var(--font-mono)] text-[11px] sm:text-[12px] text-midnight-mouth break-all">
            {context.offerName ?? context.pagePath}
          </span>
        </div>

        {/* Report Category Selector */}
        <fieldset className="flex flex-col gap-2">
          <legend className="font-[var(--font-wallop)] font-bold text-[12.5px] sm:text-[13px] text-midnight-mouth mb-1">
            What would you like to report?
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {REPORT_CATEGORIES.map((item) => {
              const selected = item.id === category;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(item.id)}
                  className={`text-left rounded-[13px] p-2.5 sm:p-3 border transition-colors cursor-pointer flex flex-col gap-0.5 ${
                    selected
                      ? 'bg-sunshine-yellow border-midnight-mouth text-midnight-mouth'
                      : 'bg-paper border-midnight-mouth/10 text-ink hover:border-midnight-mouth/30'
                  }`}
                >
                  <span className="font-[var(--font-wallop)] font-bold text-[12.5px] sm:text-[13px] text-midnight-mouth leading-snug">
                    {item.label}
                  </span>
                  <span className="font-[var(--font-inter)] text-[11px] sm:text-[11.5px] text-ink/80 leading-snug">
                    {item.description}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Details Textarea */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={textareaId}
            className="font-[var(--font-wallop)] font-bold text-[12.5px] sm:text-[13px] text-midnight-mouth"
          >
            Describe the problem or suggestion
          </label>
          <textarea
            id={textareaId}
            rows={4}
            maxLength={2000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={categoryMeta.placeholder}
            className="w-full rounded-[13px] bg-paper border border-midnight-mouth/15 focus:border-midnight-mouth focus:outline-none px-3 py-2.5 font-[var(--font-inter)] text-[12.5px] sm:text-[13.5px] text-ink placeholder:text-ink/45 resize-y"
          />
          <p className="font-[var(--font-inter)] text-[11px] text-ink/70">
            Routes directly to{' '}
            <span className="font-[var(--font-mono)] font-semibold text-midnight-mouth">
              {draft.recipientEmail}
            </span>
            . FreeStack does not store form inputs on any server.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 pt-1">
          <a
            href={draft.mailtoHref}
            data-testid="report-send-email-link"
            className="flex-1 bg-midnight-mouth hover:opacity-92 text-daylight font-[var(--font-wallop)] font-semibold text-[13px] rounded-full px-4 py-2.5 min-h-[42px] inline-flex items-center justify-center gap-2 spring-pill"
          >
            <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Email {draft.recipientEmail}</span>
          </a>

          {categoryMeta.allowPublicGithubIssue && (
            <a
              href={draft.githubIssueHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="report-github-issue-link"
              className="bg-paper hover:bg-sunshine-yellow text-midnight-mouth border border-midnight-mouth/12 font-[var(--font-wallop)] font-semibold text-[12.5px] rounded-full px-4 py-2.5 min-h-[42px] inline-flex items-center justify-center gap-1.5 spring-pill"
            >
              <span>GitHub Issue</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={handleCopy}
            data-testid="report-copy-btn"
            className={`font-[var(--font-wallop)] font-semibold text-[12.5px] rounded-full px-3.5 py-2.5 min-h-[42px] inline-flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
              copied
                ? 'bg-grass-green border-midnight-mouth/15 text-[#101014]'
                : 'bg-paper hover:bg-sunshine-yellow border-midnight-mouth/12 text-midnight-mouth'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Copied!</span>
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
  );
}
