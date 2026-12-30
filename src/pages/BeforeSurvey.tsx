import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BEFORE_SURVEY_OPTIONS, FIELD_LIMITS } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';
import { isFirebaseConfigured } from '../firebase/firebase';
import { getSubmissionErrorKind, submitBeforeSurvey } from '../services/surveyService';
import type {
  KnowsLevel,
  PaidOnlineOption,
  PrimaryChallenge,
  RatingScale,
  YesNo,
} from '../types/models';

const SESSION_KEY = 'tax_sahay_before_submitted';

interface BeforeFormState {
  knowsHouseTax: KnowsLevel | '';
  knowsOfficialPortal: YesNo | '';
  paidOnlineBefore: PaidOnlineOption | '';
  confidenceLevel: RatingScale | null;
  knowsRequiredDocuments: KnowsLevel | '';
  primaryChallenge: PrimaryChallenge | '';
  wardOrArea: string;
}

const INITIAL_STATE: BeforeFormState = {
  knowsHouseTax: '',
  knowsOfficialPortal: '',
  paidOnlineBefore: '',
  confidenceLevel: null,
  knowsRequiredDocuments: '',
  primaryChallenge: '',
  wardOrArea: '',
};

type RequiredField =
  | 'knowsHouseTax'
  | 'knowsOfficialPortal'
  | 'paidOnlineBefore'
  | 'confidenceLevel'
  | 'knowsRequiredDocuments'
  | 'primaryChallenge';

const REQUIRED_FIELDS: RequiredField[] = [
  'knowsHouseTax',
  'knowsOfficialPortal',
  'paidOnlineBefore',
  'confidenceLevel',
  'knowsRequiredDocuments',
  'primaryChallenge',
];

function checkSessionSubmitted(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function BeforeSurvey() {
  const { language, t } = useLanguage();
  const [form, setForm] = useState<BeforeFormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<Partial<Record<RequiredField, boolean>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [sessionNoticeVisible, setSessionNoticeVisible] = useState<boolean>(checkSessionSubmitted);

  const answeredCount = REQUIRED_FIELDS.filter((field) => {
    const val = form[field];
    return val !== '' && val !== null;
  }).length;

  const progressPct = Math.round((answeredCount / REQUIRED_FIELDS.length) * 100);

  const clearFieldError = (field: RequiredField) => {
    setErrors((prev) => ({ ...prev, [field]: false }));
    setSubmitError(null);
  };

  const handleResetForAnother = () => {
    setForm(INITIAL_STATE);
    setErrors({});
    setSubmitError(null);
    setSubmittedSuccess(false);
    setSessionNoticeVisible(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const nextErrors: Partial<Record<RequiredField, boolean>> = {};
    let firstInvalidId: string | null = null;

    for (const field of REQUIRED_FIELDS) {
      const value = form[field];
      if (value === '' || value === null) {
        nextErrors[field] = true;
        if (!firstInvalidId) firstInvalidId = `before-field-${field}`;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setSubmitError(t.surveyCommon.validationSummary);
      if (firstInvalidId) {
        document.getElementById(firstInvalidId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    setIsSubmitting(true);
    try {
      await submitBeforeSurvey({
        language,
        wardOrArea: form.wardOrArea,
        answers: {
          knowsHouseTax: form.knowsHouseTax as KnowsLevel,
          knowsOfficialPortal: form.knowsOfficialPortal as YesNo,
          paidOnlineBefore: form.paidOnlineBefore as PaidOnlineOption,
          confidenceLevel: form.confidenceLevel as RatingScale,
          knowsRequiredDocuments: form.knowsRequiredDocuments as KnowsLevel,
          primaryChallenge: form.primaryChallenge as PrimaryChallenge,
        },
      });
      try {
        window.sessionStorage.setItem(SESSION_KEY, 'true');
      } catch {
        // Ignore storage error.
      }
      setSubmittedSuccess(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      const kind = getSubmissionErrorKind(error);
      if (kind === 'notConfigured') setSubmitError(t.common.errorNotConfigured);
      else if (kind === 'permission') setSubmitError(t.common.errorPermission);
      else if (kind === 'offline') setSubmitError(t.common.errorOffline);
      else setSubmitError(t.common.errorGeneric);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="nb-card bg-awareness-soft border-awareness-border p-8 sm:p-10 text-center space-y-5">
          <span className="w-16 h-16 rounded-2xl bg-awareness text-white inline-flex items-center justify-center shadow-[0_8px_20px_-8px_rgba(22,101,52,0.5)]">
            <CheckCircle2 className="w-8 h-8" strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
            {t.beforeSurvey.successTitle}
          </h1>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            {t.beforeSurvey.successBody}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/guide"
              className="min-h-[48px] px-6 py-3 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover inline-flex items-center justify-center gap-2"
            >
              <span>{t.beforeSurvey.nextStepBtn}</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleResetForAnother}
              className="min-h-[48px] px-5 py-3 nb-btn bg-white border border-line text-ink text-sm font-semibold hover:bg-canvas-warm cursor-pointer"
            >
              {t.surveyCommon.submitAnotherBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-civic">
          {t.beforeSurvey.kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">{t.beforeSurvey.title}</h1>
        <p className="text-sm sm:text-base text-body leading-relaxed">{t.beforeSurvey.subtitle}</p>
      </header>

      {!isFirebaseConfigured && (
        <div role="alert" className="nb-card-sm bg-danger-soft border-danger-border p-4 text-sm font-medium text-danger">
          {t.common.errorNotConfigured}
        </div>
      )}

      {sessionNoticeVisible && (
        <div
          role="note"
          className="nb-card-sm bg-civic-soft border-civic-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-civic">{t.surveyCommon.alreadySubmittedTitle}</p>
            <p className="text-body mt-0.5">{t.surveyCommon.alreadySubmittedBody}</p>
          </div>
          <button
            type="button"
            onClick={handleResetForAnother}
            className="min-h-[44px] px-4 py-2 nb-btn-sm bg-white border border-civic-border text-civic text-sm font-semibold hover:bg-civic hover:text-white shrink-0 cursor-pointer"
          >
            {t.surveyCommon.submitAnotherBtn}
          </button>
        </div>
      )}

      {/* Progress Bar */}
      <div className="nb-card-sm bg-white p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
          <span className="text-ink">{t.surveyCommon.progressLabel}</span>
          <span className="text-civic tabular-nums text-xs">
            {answeredCount} / {REQUIRED_FIELDS.length} {t.surveyCommon.answeredCount}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-canvas-warm overflow-hidden">
          <div
            className="h-full rounded-full bg-civic transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Q1 */}
        <fieldset
          id="before-field-knowsHouseTax"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.knowsHouseTax ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.beforeSurvey.questions.knowsHouseTax.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {BEFORE_SURVEY_OPTIONS.knowsHouseTax.map((value) => {
              const checked = form.knowsHouseTax === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-civic-soft border-civic-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(20,83,45,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="knowsHouseTax"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, knowsHouseTax: value }));
                      clearFieldError('knowsHouseTax');
                    }}
                    className="w-4 h-4 accent-civic shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.beforeSurvey.questions.knowsHouseTax.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.knowsHouseTax && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q2 */}
        <fieldset
          id="before-field-knowsOfficialPortal"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.knowsOfficialPortal ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.beforeSurvey.questions.knowsOfficialPortal.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BEFORE_SURVEY_OPTIONS.knowsOfficialPortal.map((value) => {
              const checked = form.knowsOfficialPortal === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-civic-soft border-civic-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(20,83,45,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="knowsOfficialPortal"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, knowsOfficialPortal: value }));
                      clearFieldError('knowsOfficialPortal');
                    }}
                    className="w-4 h-4 accent-civic shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.beforeSurvey.questions.knowsOfficialPortal.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.knowsOfficialPortal && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q3 */}
        <fieldset
          id="before-field-paidOnlineBefore"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.paidOnlineBefore ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.beforeSurvey.questions.paidOnlineBefore.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {BEFORE_SURVEY_OPTIONS.paidOnlineBefore.map((value) => {
              const checked = form.paidOnlineBefore === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-civic-soft border-civic-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(20,83,45,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="paidOnlineBefore"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, paidOnlineBefore: value }));
                      clearFieldError('paidOnlineBefore');
                    }}
                    className="w-4 h-4 accent-civic shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.beforeSurvey.questions.paidOnlineBefore.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.paidOnlineBefore && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q4: Confidence Scale 1-5 */}
        <fieldset
          id="before-field-confidenceLevel"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.confidenceLevel ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-bold text-ink leading-snug float-left w-full mb-2">
            {t.beforeSurvey.questions.confidenceLevel.prompt}
          </legend>
          <div className="clear-both space-y-2.5">
            <div className="grid grid-cols-5 gap-2.5">
              {BEFORE_SURVEY_OPTIONS.confidenceLevel.map((level) => {
                const selected = form.confidenceLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${level} / 5`}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, confidenceLevel: level }));
                      clearFieldError('confidenceLevel');
                    }}
                    className={`min-h-[50px] rounded-xl border text-base font-semibold tabular-nums cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic ${
                      selected
                        ? 'bg-civic text-white border-civic shadow-[0_6px_14px_-6px_rgba(20,83,45,0.45)]'
                        : 'bg-canvas/70 border-line text-ink hover:bg-civic-soft hover:border-civic-border'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span>{t.surveyCommon.scaleLabels.low}</span>
              <span>{t.surveyCommon.scaleLabels.high}</span>
            </div>
          </div>
          {errors.confidenceLevel && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q5 */}
        <fieldset
          id="before-field-knowsRequiredDocuments"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.knowsRequiredDocuments ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.beforeSurvey.questions.knowsRequiredDocuments.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {BEFORE_SURVEY_OPTIONS.knowsRequiredDocuments.map((value) => {
              const checked = form.knowsRequiredDocuments === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-civic-soft border-civic-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(20,83,45,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="knowsRequiredDocuments"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, knowsRequiredDocuments: value }));
                      clearFieldError('knowsRequiredDocuments');
                    }}
                    className="w-4 h-4 accent-civic shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.beforeSurvey.questions.knowsRequiredDocuments.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.knowsRequiredDocuments && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q6 */}
        <fieldset
          id="before-field-primaryChallenge"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.primaryChallenge ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.beforeSurvey.questions.primaryChallenge.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {BEFORE_SURVEY_OPTIONS.primaryChallenge.map((value) => {
              const checked = form.primaryChallenge === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-civic-soft border-civic-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(20,83,45,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="primaryChallenge"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, primaryChallenge: value }));
                      clearFieldError('primaryChallenge');
                    }}
                    className="w-4 h-4 accent-civic shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.beforeSurvey.questions.primaryChallenge.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.primaryChallenge && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Optional Ward / Area */}
        <div className="nb-card p-5 sm:p-6 space-y-2">
          <label htmlFor="before-ward" className="block text-sm font-semibold text-ink">
            {t.common.wardLabel}{' '}
            <span className="text-muted font-normal">({t.common.optional})</span>
          </label>
          <input
            id="before-ward"
            type="text"
            maxLength={FIELD_LIMITS.wardOrAreaMax}
            value={form.wardOrArea}
            onChange={(e) => setForm((prev) => ({ ...prev, wardOrArea: e.target.value }))}
            placeholder={t.common.wardPlaceholder}
            className="w-full min-h-[46px] nb-input px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        {submitError && (
          <div
            role="alert"
            className="nb-card-sm bg-danger-soft border-danger-border px-4 py-3 flex items-start gap-2.5 text-sm font-medium text-danger"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto min-h-[52px] px-8 py-3 nb-btn bg-civic text-white text-base font-semibold hover:bg-civic-hover disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{isSubmitting ? t.common.submitting : t.beforeSurvey.submitBtn}</span>
        </button>
      </form>
    </div>
  );
}
