import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import {
  AFTER_SURVEY_OPTIONS,
  APP_VERSION,
  BEFORE_SURVEY_OPTIONS,
  computeAfterAwarenessScore,
  computeBeforeAwarenessScore,
  FEEDBACK_OPTIONS,
  FIELD_LIMITS,
} from '../config/surveyConfig';
import { db, isFirebaseConfigured } from '../firebase/firebase';
import type {
  AfterSurveyAnswers,
  AfterSurveyRecord,
  AfterSurveySubmissionInput,
  BeforeSurveyAnswers,
  BeforeSurveyRecord,
  BeforeSurveySubmissionInput,
  FeedbackRecord,
  FeedbackSubmissionInput,
  LanguageCode,
} from '../types/models';
import {
  handleFirestoreError,
  OperationType,
  TaxSahayFirestoreError,
} from './firestoreError';

export const COLLECTIONS = {
  before: 'before_surveys',
  after: 'after_surveys',
  feedback: 'feedback',
} as const;

const ADMIN_FETCH_LIMIT = 500;
const VALID_LANGS: readonly LanguageCode[] = ['en', 'hi', 'kn'];

function assertConfigured(): void {
  if (!isFirebaseConfigured || !db) {
    throw new TaxSahayFirestoreError(
      {
        error: 'Firebase is not configured.',
        code: 'app/not-configured',
        operationType: OperationType.WRITE,
        path: null,
        authInfo: { providerInfo: [] },
      },
      'app/not-configured'
    );
  }
}

function isValidLang(lang: string): lang is LanguageCode {
  return (VALID_LANGS as readonly string[]).includes(lang);
}

function cleanOptionalText(raw: string | undefined, maxLen: number): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function assertIncludes<T extends string | number>(
  list: readonly T[],
  value: T,
  fieldName: string
): void {
  if (!list.includes(value)) {
    throw new Error(`Invalid value for ${fieldName}.`);
  }
}

function validateBeforeAnswers(answers: BeforeSurveyAnswers): void {
  assertIncludes(BEFORE_SURVEY_OPTIONS.knowsHouseTax, answers.knowsHouseTax, 'knowsHouseTax');
  assertIncludes(
    BEFORE_SURVEY_OPTIONS.knowsOfficialPortal,
    answers.knowsOfficialPortal,
    'knowsOfficialPortal'
  );
  assertIncludes(
    BEFORE_SURVEY_OPTIONS.paidOnlineBefore,
    answers.paidOnlineBefore,
    'paidOnlineBefore'
  );
  assertIncludes(BEFORE_SURVEY_OPTIONS.confidenceLevel, answers.confidenceLevel, 'confidenceLevel');
  assertIncludes(
    BEFORE_SURVEY_OPTIONS.knowsRequiredDocuments,
    answers.knowsRequiredDocuments,
    'knowsRequiredDocuments'
  );
  assertIncludes(
    BEFORE_SURVEY_OPTIONS.primaryChallenge,
    answers.primaryChallenge,
    'primaryChallenge'
  );
}

function validateAfterAnswers(answers: AfterSurveyAnswers): void {
  assertIncludes(
    AFTER_SURVEY_OPTIONS.understandsHouseTaxNow,
    answers.understandsHouseTaxNow,
    'understandsHouseTaxNow'
  );
  assertIncludes(
    AFTER_SURVEY_OPTIONS.knowsOfficialPortalNow,
    answers.knowsOfficialPortalNow,
    'knowsOfficialPortalNow'
  );
  assertIncludes(
    AFTER_SURVEY_OPTIONS.willUseOfficialPortal,
    answers.willUseOfficialPortal,
    'willUseOfficialPortal'
  );
  assertIncludes(
    AFTER_SURVEY_OPTIONS.confidenceLevelAfter,
    answers.confidenceLevelAfter,
    'confidenceLevelAfter'
  );
  assertIncludes(
    AFTER_SURVEY_OPTIONS.knowsRequiredDocumentsNow,
    answers.knowsRequiredDocumentsNow,
    'knowsRequiredDocumentsNow'
  );
  assertIncludes(
    AFTER_SURVEY_OPTIONS.mostHelpfulFeature,
    answers.mostHelpfulFeature,
    'mostHelpfulFeature'
  );
}

/** Writes strictly to `before_surveys`. Throws on failure — never fakes success. */
export async function submitBeforeSurvey(input: BeforeSurveySubmissionInput): Promise<string> {
  assertConfigured();
  if (!isValidLang(input.language)) {
    throw new Error('Invalid language code.');
  }
  validateBeforeAnswers(input.answers);

  const wardOrArea = cleanOptionalText(input.wardOrArea, FIELD_LIMITS.wardOrAreaMax);
  const awarenessScore = computeBeforeAwarenessScore(input.answers);

  // Build payload matching firestore.rules `isValidBeforeSurvey` key-for-key.
  const payload: Record<string, unknown> = {
    surveyType: 'before',
    language: input.language,
    submittedAt: serverTimestamp(),
    clientSubmittedAt: new Date().toISOString(),
    answers: {
      knowsHouseTax: input.answers.knowsHouseTax,
      knowsOfficialPortal: input.answers.knowsOfficialPortal,
      paidOnlineBefore: input.answers.paidOnlineBefore,
      confidenceLevel: input.answers.confidenceLevel,
      knowsRequiredDocuments: input.answers.knowsRequiredDocuments,
      primaryChallenge: input.answers.primaryChallenge,
    },
    awarenessScore,
    appVersion: APP_VERSION,
  };

  if (wardOrArea !== undefined) {
    payload.wardOrArea = wardOrArea;
  }

  try {
    const ref = await addDoc(collection(db!, COLLECTIONS.before), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.before);
  }
}

/** Writes strictly to `after_surveys`. Throws on failure — never fakes success. */
export async function submitAfterSurvey(input: AfterSurveySubmissionInput): Promise<string> {
  assertConfigured();
  if (!isValidLang(input.language)) {
    throw new Error('Invalid language code.');
  }
  validateAfterAnswers(input.answers);

  const wardOrArea = cleanOptionalText(input.wardOrArea, FIELD_LIMITS.wardOrAreaMax);
  const awarenessScore = computeAfterAwarenessScore(input.answers);

  // Build payload matching firestore.rules `isValidAfterSurvey` key-for-key.
  const payload: Record<string, unknown> = {
    surveyType: 'after',
    language: input.language,
    submittedAt: serverTimestamp(),
    clientSubmittedAt: new Date().toISOString(),
    answers: {
      understandsHouseTaxNow: input.answers.understandsHouseTaxNow,
      knowsOfficialPortalNow: input.answers.knowsOfficialPortalNow,
      willUseOfficialPortal: input.answers.willUseOfficialPortal,
      confidenceLevelAfter: input.answers.confidenceLevelAfter,
      knowsRequiredDocumentsNow: input.answers.knowsRequiredDocumentsNow,
      mostHelpfulFeature: input.answers.mostHelpfulFeature,
    },
    awarenessScore,
    appVersion: APP_VERSION,
  };

  if (wardOrArea !== undefined) {
    payload.wardOrArea = wardOrArea;
  }

  try {
    const ref = await addDoc(collection(db!, COLLECTIONS.after), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.after);
  }
}

/** Writes strictly to `feedback`. Throws on failure — never fakes success. */
export async function submitFeedback(input: FeedbackSubmissionInput): Promise<string> {
  assertConfigured();
  if (!isValidLang(input.language)) {
    throw new Error('Invalid language code.');
  }

  assertIncludes(FEEDBACK_OPTIONS.ratingScale, input.overallRating, 'overallRating');
  assertIncludes(
    FEEDBACK_OPTIONS.easeOfUnderstanding,
    input.easeOfUnderstanding,
    'easeOfUnderstanding'
  );
  assertIncludes(
    FEEDBACK_OPTIONS.ratingScale,
    input.languageClarityRating,
    'languageClarityRating'
  );

  const suggestions = input.suggestions.trim();
  if (
    suggestions.length < FIELD_LIMITS.suggestionsMin ||
    suggestions.length > FIELD_LIMITS.suggestionsMax
  ) {
    throw new Error('Suggestions must be between 5 and 1000 characters.');
  }

  const name = cleanOptionalText(input.name, FIELD_LIMITS.nameMax);
  const wardOrArea = cleanOptionalText(input.wardOrArea, FIELD_LIMITS.wardOrAreaMax);

  // Build payload matching firestore.rules `isValidFeedback` key-for-key.
  const payload: Record<string, unknown> = {
    language: input.language,
    submittedAt: serverTimestamp(),
    clientSubmittedAt: new Date().toISOString(),
    overallRating: input.overallRating,
    easeOfUnderstanding: input.easeOfUnderstanding,
    languageClarityRating: input.languageClarityRating,
    suggestions,
    appVersion: APP_VERSION,
  };

  if (name !== undefined) {
    payload.name = name;
  }
  if (wardOrArea !== undefined) {
    payload.wardOrArea = wardOrArea;
  }

  try {
    const ref = await addDoc(collection(db!, COLLECTIONS.feedback), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.feedback);
  }
}

function mapBeforeDoc(snap: QueryDocumentSnapshot): BeforeSurveyRecord {
  const data = snap.data();
  return {
    id: snap.id,
    surveyType: 'before',
    language: isValidLang(data.language) ? data.language : 'en',
    submittedAt: data.submittedAt ?? null,
    clientSubmittedAt: typeof data.clientSubmittedAt === 'string' ? data.clientSubmittedAt : '',
    wardOrArea: typeof data.wardOrArea === 'string' ? data.wardOrArea : undefined,
    answers: data.answers as BeforeSurveyAnswers,
    awarenessScore: typeof data.awarenessScore === 'number' ? data.awarenessScore : 0,
    appVersion: '1.0.0',
  };
}

function mapAfterDoc(snap: QueryDocumentSnapshot): AfterSurveyRecord {
  const data = snap.data();
  return {
    id: snap.id,
    surveyType: 'after',
    language: isValidLang(data.language) ? data.language : 'en',
    submittedAt: data.submittedAt ?? null,
    clientSubmittedAt: typeof data.clientSubmittedAt === 'string' ? data.clientSubmittedAt : '',
    wardOrArea: typeof data.wardOrArea === 'string' ? data.wardOrArea : undefined,
    answers: data.answers as AfterSurveyAnswers,
    awarenessScore: typeof data.awarenessScore === 'number' ? data.awarenessScore : 0,
    appVersion: '1.0.0',
  };
}

function mapFeedbackDoc(snap: QueryDocumentSnapshot): FeedbackRecord {
  const data = snap.data();
  return {
    id: snap.id,
    language: isValidLang(data.language) ? data.language : 'en',
    submittedAt: data.submittedAt ?? null,
    clientSubmittedAt: typeof data.clientSubmittedAt === 'string' ? data.clientSubmittedAt : '',
    name: typeof data.name === 'string' ? data.name : undefined,
    wardOrArea: typeof data.wardOrArea === 'string' ? data.wardOrArea : undefined,
    overallRating: data.overallRating,
    easeOfUnderstanding: data.easeOfUnderstanding,
    languageClarityRating: data.languageClarityRating,
    suggestions: typeof data.suggestions === 'string' ? data.suggestions : '',
    appVersion: '1.0.0',
  };
}

export async function fetchBeforeSurveys(): Promise<BeforeSurveyRecord[]> {
  assertConfigured();
  try {
    const q = query(
      collection(db!, COLLECTIONS.before),
      orderBy('submittedAt', 'desc'),
      limit(ADMIN_FETCH_LIMIT)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(mapBeforeDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.before);
  }
}

export async function fetchAfterSurveys(): Promise<AfterSurveyRecord[]> {
  assertConfigured();
  try {
    const q = query(
      collection(db!, COLLECTIONS.after),
      orderBy('submittedAt', 'desc'),
      limit(ADMIN_FETCH_LIMIT)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(mapAfterDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.after);
  }
}

export async function fetchFeedbackEntries(): Promise<FeedbackRecord[]> {
  assertConfigured();
  try {
    const q = query(
      collection(db!, COLLECTIONS.feedback),
      orderBy('submittedAt', 'desc'),
      limit(ADMIN_FETCH_LIMIT)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(mapFeedbackDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTIONS.feedback);
  }
}

export function getSubmissionErrorKind(error: unknown): 'notConfigured' | 'permission' | 'offline' | 'generic' {
  if (error instanceof TaxSahayFirestoreError) {
    if (error.code === 'app/not-configured') return 'notConfigured';
    if (error.code === 'permission-denied') return 'permission';
    if (error.code === 'unavailable' || error.code === 'deadline-exceeded') return 'offline';
  }
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  if (msg.includes('offline') || msg.includes('network')) return 'offline';
  if (msg.includes('permission')) return 'permission';
  return 'generic';
}
