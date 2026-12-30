import type {
  AfterSurveyAnswers,
  BeforeSurveyAnswers,
  EaseOfUnderstanding,
  KnowsLevel,
  MostHelpfulFeature,
  PaidOnlineOption,
  PrimaryChallenge,
  RatingScale,
  WillUseOption,
  YesNo,
} from '../types/models';

/** Official Government of Karnataka BBMP Property Tax Portal URL (never change to unofficial links). */
export const OFFICIAL_BBMP_PORTAL_URL = 'https://bbmptax.karnataka.gov.in';

export const APP_VERSION = '1.0.0' as const;

export const FIELD_LIMITS = {
  wardOrAreaMax: 100,
  nameMax: 80,
  suggestionsMin: 5,
  suggestionsMax: 1000,
} as const;

/**
 * Centralized Survey Configuration
 * --------------------------------
 * Student team note:
 * If your final approved PPT/synopsis updates the survey wording, edit the text
 * strings in `src/translations/en.ts`, `hi.ts`, and `kn.ts` corresponding to
 * these keys. Keeping the option `value` identifiers and weights below unchanged
 * preserves Firestore Security Rules compatibility and Admin Dashboard charts.
 */
export const BEFORE_SURVEY_OPTIONS = {
  knowsHouseTax: ['yes', 'somewhat', 'no'] as const satisfies readonly KnowsLevel[],
  knowsOfficialPortal: ['yes', 'no'] as const satisfies readonly YesNo[],
  paidOnlineBefore: ['yes', 'no', 'not_applicable'] as const satisfies readonly PaidOnlineOption[],
  confidenceLevel: [1, 2, 3, 4, 5] as const satisfies readonly RatingScale[],
  knowsRequiredDocuments: ['yes', 'somewhat', 'no'] as const satisfies readonly KnowsLevel[],
  primaryChallenge: [
    'lack_of_awareness',
    'language_barrier',
    'portal_complexity',
    'trust_concerns',
    'none',
  ] as const satisfies readonly PrimaryChallenge[],
};

export const AFTER_SURVEY_OPTIONS = {
  understandsHouseTaxNow: ['yes', 'somewhat', 'no'] as const satisfies readonly KnowsLevel[],
  knowsOfficialPortalNow: ['yes', 'no'] as const satisfies readonly YesNo[],
  willUseOfficialPortal: ['yes', 'maybe', 'no'] as const satisfies readonly WillUseOption[],
  confidenceLevelAfter: [1, 2, 3, 4, 5] as const satisfies readonly RatingScale[],
  knowsRequiredDocumentsNow: ['yes', 'somewhat', 'no'] as const satisfies readonly KnowsLevel[],
  mostHelpfulFeature: [
    'tax_guide',
    'local_language',
    'bbmp_redirect',
    'qr_poster',
  ] as const satisfies readonly MostHelpfulFeature[],
};

export const FEEDBACK_OPTIONS = {
  easeOfUnderstanding: [
    'very_easy',
    'easy',
    'neutral',
    'difficult',
  ] as const satisfies readonly EaseOfUnderstanding[],
  ratingScale: [1, 2, 3, 4, 5] as const satisfies readonly RatingScale[],
};

/**
 * Shared deterministic awareness score weighting (Total = 100 points).
 * Both Before and After surveys use the EXACT same weights so the delta
 * between baseline and post-guidance awareness is mathematically comparable.
 */
export const AWARENESS_WEIGHTS = {
  houseTaxKnowledge: { yes: 25, somewhat: 13, no: 0 } as Record<KnowsLevel, number>,
  officialPortalKnowledge: { yes: 25, no: 0 } as Record<YesNo, number>,
  documentsKnowledge: { yes: 25, somewhat: 13, no: 0 } as Record<KnowsLevel, number>,
  confidencePerStep: 5, // 1..5 -> 5..25 points
} as const;

function clampInt(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function computeBeforeAwarenessScore(answers: BeforeSurveyAnswers): number {
  const total =
    AWARENESS_WEIGHTS.houseTaxKnowledge[answers.knowsHouseTax] +
    AWARENESS_WEIGHTS.officialPortalKnowledge[answers.knowsOfficialPortal] +
    AWARENESS_WEIGHTS.documentsKnowledge[answers.knowsRequiredDocuments] +
    answers.confidenceLevel * AWARENESS_WEIGHTS.confidencePerStep;
  return clampInt(total, 0, 100);
}

export function computeAfterAwarenessScore(answers: AfterSurveyAnswers): number {
  const total =
    AWARENESS_WEIGHTS.houseTaxKnowledge[answers.understandsHouseTaxNow] +
    AWARENESS_WEIGHTS.officialPortalKnowledge[answers.knowsOfficialPortalNow] +
    AWARENESS_WEIGHTS.documentsKnowledge[answers.knowsRequiredDocumentsNow] +
    answers.confidenceLevelAfter * AWARENESS_WEIGHTS.confidencePerStep;
  return clampInt(total, 0, 100);
}
