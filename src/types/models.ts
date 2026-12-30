export type LanguageCode = 'en' | 'hi' | 'kn';

export type KnowsLevel = 'yes' | 'somewhat' | 'no';
export type YesNo = 'yes' | 'no';
export type PaidOnlineOption = 'yes' | 'no' | 'not_applicable';
export type WillUseOption = 'yes' | 'maybe' | 'no';
export type RatingScale = 1 | 2 | 3 | 4 | 5;

export type PrimaryChallenge =
  | 'lack_of_awareness'
  | 'language_barrier'
  | 'portal_complexity'
  | 'trust_concerns'
  | 'none';

export type MostHelpfulFeature =
  | 'tax_guide'
  | 'local_language'
  | 'bbmp_redirect'
  | 'qr_poster';

export type EaseOfUnderstanding = 'very_easy' | 'easy' | 'neutral' | 'difficult';

export interface BeforeSurveyAnswers {
  knowsHouseTax: KnowsLevel;
  knowsOfficialPortal: YesNo;
  paidOnlineBefore: PaidOnlineOption;
  confidenceLevel: RatingScale;
  knowsRequiredDocuments: KnowsLevel;
  primaryChallenge: PrimaryChallenge;
}

export interface AfterSurveyAnswers {
  understandsHouseTaxNow: KnowsLevel;
  knowsOfficialPortalNow: YesNo;
  willUseOfficialPortal: WillUseOption;
  confidenceLevelAfter: RatingScale;
  knowsRequiredDocumentsNow: KnowsLevel;
  mostHelpfulFeature: MostHelpfulFeature;
}

/** Supports Firestore Timestamp objects, plain date-like objects, or null (pending local write). */
export interface FirestoreTimestampLike {
  toDate?: () => Date;
  seconds?: number;
  nanoseconds?: number;
}

export interface BeforeSurveyRecord {
  id: string;
  surveyType: 'before';
  language: LanguageCode;
  submittedAt: FirestoreTimestampLike | null;
  clientSubmittedAt: string;
  wardOrArea?: string;
  answers: BeforeSurveyAnswers;
  awarenessScore: number;
  appVersion: '1.0.0';
}

export interface AfterSurveyRecord {
  id: string;
  surveyType: 'after';
  language: LanguageCode;
  submittedAt: FirestoreTimestampLike | null;
  clientSubmittedAt: string;
  wardOrArea?: string;
  answers: AfterSurveyAnswers;
  awarenessScore: number;
  appVersion: '1.0.0';
}

export interface FeedbackRecord {
  id: string;
  language: LanguageCode;
  submittedAt: FirestoreTimestampLike | null;
  clientSubmittedAt: string;
  name?: string;
  wardOrArea?: string;
  overallRating: RatingScale;
  easeOfUnderstanding: EaseOfUnderstanding;
  languageClarityRating: RatingScale;
  suggestions: string;
  appVersion: '1.0.0';
}

export interface BeforeSurveySubmissionInput {
  language: LanguageCode;
  wardOrArea?: string;
  answers: BeforeSurveyAnswers;
}

export interface AfterSurveySubmissionInput {
  language: LanguageCode;
  wardOrArea?: string;
  answers: AfterSurveyAnswers;
}

export interface FeedbackSubmissionInput {
  language: LanguageCode;
  name?: string;
  wardOrArea?: string;
  overallRating: RatingScale;
  easeOfUnderstanding: EaseOfUnderstanding;
  languageClarityRating: RatingScale;
  suggestions: string;
}

export interface DashboardAnalytics {
  beforeCount: number;
  afterCount: number;
  feedbackCount: number;
  avgBeforeAwareness: number | null;
  avgAfterAwareness: number | null;
  awarenessGainDelta: number | null;
  avgBeforeConfidence: number | null;
  avgAfterConfidence: number | null;
  portalAwarenessBeforePct: number | null;
  portalAwarenessAfterPct: number | null;
  avgFeedbackRating: number | null;
  avgLanguageClarityRating: number | null;
  languageBreakdown: Array<{ code: LanguageCode; label: string; count: number }>;
  ratingDistribution: Array<{ rating: RatingScale; label: string; count: number }>;
  challengeBreakdown: Array<{ key: PrimaryChallenge; count: number }>;
  helpfulFeatureBreakdown: Array<{ key: MostHelpfulFeature; count: number }>;
}
