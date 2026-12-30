import type {
  AfterSurveyRecord,
  BeforeSurveyRecord,
  DashboardAnalytics,
  FeedbackRecord,
  LanguageCode,
  MostHelpfulFeature,
  PrimaryChallenge,
  RatingScale,
} from '../types/models';

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिंदी (Hindi)',
  kn: 'ಕನ್ನಡ (Kannada)',
};

const ALL_CHALLENGES: readonly PrimaryChallenge[] = [
  'lack_of_awareness',
  'language_barrier',
  'portal_complexity',
  'trust_concerns',
  'none',
];

const ALL_HELPFUL_FEATURES: readonly MostHelpfulFeature[] = [
  'tax_guide',
  'local_language',
  'bbmp_redirect',
  'qr_poster',
];

function safeAverage(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
  return Math.round((sum / values.length) * 10) / 10;
}

function safePercent(matchCount: number, total: number): number | null {
  if (total === 0) return null;
  return Math.round((matchCount / total) * 100);
}

/**
 * Pure, zero-division-safe analytics aggregator computing strictly from
 * live Firestore records. Never fabricates mock numbers or returns NaN.
 */
export function computeDashboardAnalytics(
  beforeSurveys: BeforeSurveyRecord[],
  afterSurveys: AfterSurveyRecord[],
  feedbackEntries: FeedbackRecord[]
): DashboardAnalytics {
  const beforeCount = beforeSurveys.length;
  const afterCount = afterSurveys.length;
  const feedbackCount = feedbackEntries.length;

  const avgBeforeAwareness = safeAverage(beforeSurveys.map((r) => r.awarenessScore));
  const avgAfterAwareness = safeAverage(afterSurveys.map((r) => r.awarenessScore));

  const awarenessGainDelta =
    avgBeforeAwareness !== null && avgAfterAwareness !== null
      ? Math.round((avgAfterAwareness - avgBeforeAwareness) * 10) / 10
      : null;

  const avgBeforeConfidence = safeAverage(
    beforeSurveys
      .map((r) => r.answers?.confidenceLevel)
      .filter((v): v is RatingScale => typeof v === 'number' && Number.isFinite(v))
  );

  const avgAfterConfidence = safeAverage(
    afterSurveys
      .map((r) => r.answers?.confidenceLevelAfter)
      .filter((v): v is RatingScale => typeof v === 'number' && Number.isFinite(v))
  );

  const portalKnownBefore = beforeSurveys.filter(
    (r) => r.answers?.knowsOfficialPortal === 'yes'
  ).length;
  const portalKnownAfter = afterSurveys.filter(
    (r) => r.answers?.knowsOfficialPortalNow === 'yes'
  ).length;

  const portalAwarenessBeforePct = safePercent(portalKnownBefore, beforeCount);
  const portalAwarenessAfterPct = safePercent(portalKnownAfter, afterCount);

  const avgFeedbackRating = safeAverage(
    feedbackEntries
      .map((r) => r.overallRating)
      .filter((v): v is RatingScale => typeof v === 'number' && Number.isFinite(v))
  );

  const avgLanguageClarityRating = safeAverage(
    feedbackEntries
      .map((r) => r.languageClarityRating)
      .filter((v): v is RatingScale => typeof v === 'number' && Number.isFinite(v))
  );

  // Language breakdown across all 3 separated collections
  const langCounts: Record<LanguageCode, number> = { en: 0, hi: 0, kn: 0 };
  for (const r of beforeSurveys) {
    if (r.language in langCounts) langCounts[r.language] += 1;
  }
  for (const r of afterSurveys) {
    if (r.language in langCounts) langCounts[r.language] += 1;
  }
  for (const r of feedbackEntries) {
    if (r.language in langCounts) langCounts[r.language] += 1;
  }

  const languageBreakdown: Array<{ code: LanguageCode; label: string; count: number }> = (
    ['en', 'hi', 'kn'] as const
  ).map((code) => ({
    code,
    label: LANGUAGE_LABELS[code],
    count: langCounts[code],
  }));

  // Feedback rating distribution (1..5 stars)
  const ratingCounts: Record<RatingScale, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of feedbackEntries) {
    const val = r.overallRating;
    if (val >= 1 && val <= 5) {
      ratingCounts[val] += 1;
    }
  }
  const ratingDistribution: Array<{ rating: RatingScale; label: string; count: number }> = (
    [1, 2, 3, 4, 5] as const
  ).map((rating) => ({
    rating,
    label: `${rating}★`,
    count: ratingCounts[rating],
  }));

  // Primary challenges (Before Survey)
  const challengeMap: Record<PrimaryChallenge, number> = {
    lack_of_awareness: 0,
    language_barrier: 0,
    portal_complexity: 0,
    trust_concerns: 0,
    none: 0,
  };
  for (const r of beforeSurveys) {
    const key = r.answers?.primaryChallenge;
    if (key && key in challengeMap) {
      challengeMap[key] += 1;
    }
  }
  const challengeBreakdown = ALL_CHALLENGES.map((key) => ({ key, count: challengeMap[key] }));

  // Most helpful features (After Survey)
  const helpfulMap: Record<MostHelpfulFeature, number> = {
    tax_guide: 0,
    local_language: 0,
    bbmp_redirect: 0,
    qr_poster: 0,
  };
  for (const r of afterSurveys) {
    const key = r.answers?.mostHelpfulFeature;
    if (key && key in helpfulMap) {
      helpfulMap[key] += 1;
    }
  }
  const helpfulFeatureBreakdown = ALL_HELPFUL_FEATURES.map((key) => ({
    key,
    count: helpfulMap[key],
  }));

  return {
    beforeCount,
    afterCount,
    feedbackCount,
    avgBeforeAwareness,
    avgAfterAwareness,
    awarenessGainDelta,
    avgBeforeConfidence,
    avgAfterConfidence,
    portalAwarenessBeforePct,
    portalAwarenessAfterPct,
    avgFeedbackRating,
    avgLanguageClarityRating,
    languageBreakdown,
    ratingDistribution,
    challengeBreakdown,
    helpfulFeatureBreakdown,
  };
}
