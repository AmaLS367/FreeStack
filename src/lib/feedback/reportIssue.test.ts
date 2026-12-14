import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReportDraft,
  getReportCategoryMeta,
  validateReportDetails,
} from './reportIssue.ts';

describe('Report Issue & Feedback Draft Builder', () => {
  it('routes broken offer reports to support@thefreestack.com with canonical offer URL and GitHub issue link', () => {
    const draft = buildReportDraft({
      category: 'broken_offer',
      context: {
        pagePath: '/offer/supabase-free-plan',
        offerName: 'Supabase Free Plan',
        offerSlug: 'supabase-free-plan',
      },
      details: 'Signup URL returned 404 today.',
    });

    assert.equal(draft.recipientEmail, 'support@thefreestack.com');
    assert.ok(draft.subject.includes('[Broken Offer]'));
    assert.ok(draft.subject.includes('Supabase Free Plan'));
    assert.ok(draft.body.includes('https://thefreestack.com/offer/supabase-free-plan'));
    assert.ok(draft.body.includes('Signup URL returned 404 today.'));
    assert.ok(draft.mailtoHref.startsWith('mailto:support@thefreestack.com?subject='));
    assert.ok(draft.githubIssueHref.startsWith('https://github.com/aniketkolse/FreeStack/issues/new?title='));
    assert.equal(getReportCategoryMeta('broken_offer').allowPublicGithubIssue, true);
  });

  it('routes website UX feedback to support@thefreestack.com and takedown complaints to legal@thefreestack.com', () => {
    const uxDraft = buildReportDraft({
      category: 'site_ux',
      context: { pagePath: '/explore' },
      details: 'Filter pill wraps awkwardly on 360px screen.',
    });
    assert.equal(uxDraft.recipientEmail, 'support@thefreestack.com');
    assert.ok(uxDraft.subject.includes('[Website Feedback]'));
    assert.ok(uxDraft.body.includes('https://thefreestack.com/explore'));

    const legalDraft = buildReportDraft({
      category: 'takedown_legal',
      context: { pagePath: '/offer/example-tool', offerName: 'Example Tool', offerSlug: 'example-tool' },
      details: 'Authorized brand owner requesting logo removal.',
    });
    assert.equal(legalDraft.recipientEmail, 'legal@thefreestack.com');
    assert.ok(legalDraft.mailtoHref.startsWith('mailto:legal@thefreestack.com?subject='));
    assert.equal(getReportCategoryMeta('takedown_legal').allowPublicGithubIssue, false);
  });

  it('blocks empty/short details with per-category minimums and over-length text', () => {
    assert.ok(validateReportDetails('broken_offer', '') !== null, 'empty must fail');
    assert.ok(validateReportDetails('broken_offer', 'short') !== null, 'under 10 chars must fail');
    assert.equal(validateReportDetails('broken_offer', 'Signup URL returned 404 today.'), null);
    assert.ok(
      validateReportDetails('wrong_details', 'limit changed') !== null,
      'wrong_details needs >= 15 chars'
    );
    assert.equal(validateReportDetails('wrong_details', 'Monthly limit changed to 100'), null);
    assert.ok(
      validateReportDetails('takedown_legal', 'please remove this') !== null,
      'takedown_legal needs >= 20 chars'
    );
    assert.equal(
      validateReportDetails('takedown_legal', 'Authorized brand owner requesting logo removal.'),
      null
    );
    assert.ok(
      validateReportDetails('site_ux', 'x'.repeat(2001)) !== null,
      'over 2000 chars must fail instead of truncating silently'
    );
    assert.equal(validateReportDetails('site_ux', 'Filter pill wraps awkwardly'), null);
  });
});
