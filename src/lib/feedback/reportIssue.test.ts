import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildReportDraft, getReportCategoryMeta } from './reportIssue.ts';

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
});
