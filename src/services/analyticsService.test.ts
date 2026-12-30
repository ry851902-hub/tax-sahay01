import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDashboardAnalytics } from './analyticsService';
import type {
  AfterSurveyRecord,
  BeforeSurveyRecord,
  FeedbackRecord,
} from '../types/models';

test('returns safe nulls and zero counts with empty collections (no NaN or Infinity)', () => {
  const result = computeDashboardAnalytics([], [], []);

  assert.equal(result.beforeCount, 0);
  assert.equal(result.afterCount, 0);
  assert.equal(result.feedbackCount, 0);
  assert.equal(result.avgBeforeAwareness, null);
  assert.equal(result.avgAfterAwareness, null);
  assert.equal(result.awarenessGainDelta, null);
  assert.equal(result.avgBeforeConfidence, null);
  assert.equal(result.avgAfterConfidence, null);
  assert.equal(result.portalAwarenessBeforePct, null);
  assert.equal(result.portalAwarenessAfterPct, null);
  assert.equal(result.avgFeedbackRating, null);
  assert.equal(result.avgLanguageClarityRating, null);
});

test('computes accurate metrics for mixed EN/HI/KN records and single feedback entry', () => {
  const before: BeforeSurveyRecord[] = [
    {
      id: 'b1',
      surveyType: 'before',
      language: 'en',
      submittedAt: null,
      clientSubmittedAt: '2026-12-01T10:00:00.000Z',
      answers: {
        knowsHouseTax: 'no',
        knowsOfficialPortal: 'no',
        paidOnlineBefore: 'no',
        confidenceLevel: 2,
        knowsRequiredDocuments: 'no',
        primaryChallenge: 'lack_of_awareness',
      },
      awarenessScore: 10,
      appVersion: '1.0.0',
    },
    {
      id: 'b2',
      surveyType: 'before',
      language: 'kn',
      submittedAt: null,
      clientSubmittedAt: '2026-12-01T11:00:00.000Z',
      answers: {
        knowsHouseTax: 'yes',
        knowsOfficialPortal: 'yes',
        paidOnlineBefore: 'yes',
        confidenceLevel: 4,
        knowsRequiredDocuments: 'somewhat',
        primaryChallenge: 'language_barrier',
      },
      awarenessScore: 83,
      appVersion: '1.0.0',
    },
  ];

  const after: AfterSurveyRecord[] = [
    {
      id: 'a1',
      surveyType: 'after',
      language: 'hi',
      submittedAt: null,
      clientSubmittedAt: '2026-12-01T12:00:00.000Z',
      answers: {
        understandsHouseTaxNow: 'yes',
        knowsOfficialPortalNow: 'yes',
        willUseOfficialPortal: 'yes',
        confidenceLevelAfter: 5,
        knowsRequiredDocumentsNow: 'yes',
        mostHelpfulFeature: 'local_language',
      },
      awarenessScore: 100,
      appVersion: '1.0.0',
    },
  ];

  const feedback: FeedbackRecord[] = [
    {
      id: 'f1',
      language: 'kn',
      submittedAt: null,
      clientSubmittedAt: '2026-12-01T13:00:00.000Z',
      overallRating: 5,
      easeOfUnderstanding: 'very_easy',
      languageClarityRating: 4,
      suggestions: 'ತುಂಬಾ ಉಪಯುಕ್ತವಾಗಿದೆ',
      appVersion: '1.0.0',
    },
  ];

  const result = computeDashboardAnalytics(before, after, feedback);

  assert.equal(result.beforeCount, 2);
  assert.equal(result.afterCount, 1);
  assert.equal(result.feedbackCount, 1);
  assert.equal(result.avgBeforeAwareness, 46.5);
  assert.equal(result.avgAfterAwareness, 100);
  assert.equal(result.awarenessGainDelta, 53.5);
  assert.equal(result.portalAwarenessBeforePct, 50);
  assert.equal(result.portalAwarenessAfterPct, 100);
  assert.equal(result.avgFeedbackRating, 5);
  assert.equal(result.avgLanguageClarityRating, 4);

  const langCounts = Object.fromEntries(result.languageBreakdown.map((l) => [l.code, l.count]));
  assert.deepEqual(langCounts, { en: 1, hi: 1, kn: 2 });

  const fiveStar = result.ratingDistribution.find((r) => r.rating === 5);
  assert.equal(fiveStar?.count, 1);
});
