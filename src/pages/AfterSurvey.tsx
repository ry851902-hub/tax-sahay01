import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AFTER_SURVEY_OPTIONS, FIELD_LIMITS } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';
import { isFirebaseConfigured } from '../firebase/firebase';
import { getSubmissionErrorKind, submitAfterSurvey } from '../services/surveyService';
import type {
  KnowsLevel,
  MostHelpfulFeature,
  RatingScale,
  WillUseOption,
  YesNo,
} from '../types/models';

const SESSION_KEY = 'tax_sahay_after_submitted';

interface AfterFormState {
  understandsHouseTaxNow: KnowsLevel | '';
  knowsOfficialPortalNow: YesNo | '';
  willUseOfficialPortal: WillUseOption | '';
  confidenceLevelAfter: RatingScale | null;
  knowsRequiredDocumentsNow: KnowsLevel | '';
  mostHelpfulFeature: MostHelpfulFeature | '';
  wardOrArea: string;
}

const INITIAL_STATE: AfterFormState = {
  understandsHouseTaxNow: '',
  knowsOfficialPortalNow: '',
  willUseOfficialPortal: '',
  confidenceLevelAfter: null,
  knowsRequiredDocumentsNow: '',
  mostHelpfulFeature: '',
  wardOrArea: '',
};

type RequiredField =
  | 'understandsHouseTaxNow'
  | 'knowsOfficialPortalNow'
  | 'willUseOfficialPortal'
  | 'confidenceLevelAfter'
  | 'knowsRequiredDocumentsNow'
  | 'mostHelpfulFeature';

const REQUIRED_FIELDS: RequiredField[] = [
  'understandsHouseTaxNow',
  'knowsOfficialPortalNow',
  'willUseOfficialPortal',
  'confidenceLevelAfter',
  'knowsRequiredDocumentsNow',
  'mostHelpfulFeature',
];

function checkSessionSubmitted(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AfterSurvey() {
  const { language, t } = useLanguage();
  const [form, setForm] = useState<AfterFormState>(INITIAL_STATE);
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
        if (!firstInvalidId) firstInvalidId = `after-field-${field}`;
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
      await submitAfterSurvey({
        language,
        wardOrArea: form.wardOrArea,
        answers: {
          understandsHouseTaxNow: form.understandsHouseTaxNow as KnowsLevel,
          knowsOfficialPortalNow: form.knowsOfficialPortalNow as YesNo,
          willUseOfficialPortal: form.willUseOfficialPortal as WillUseOption,
          confidenceLevelAfter: form.confidenceLevelAfter as RatingScale,
          knowsRequiredDocumentsNow: form.knowsRequiredDocumentsNow as KnowsLevel,
          mostHelpfulFeature: form.mostHelpfulFeature as MostHelpfulFeature,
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
            {t.afterSurvey.successTitle}
          </h1>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            {t.afterSurvey.successBody}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/feedback"
              className="min-h-[48px] px-6 py-3 nb-btn bg-awareness text-white text-sm font-semibold hover:bg-civic-hover inline-flex items-center justify-center gap-2"
            >
              <span>{t.afterSurvey.nextStepBtn}</span>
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
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-awareness">
          {t.afterSurvey.kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">{t.afterSurvey.title}</h1>
        <p className="text-sm sm:text-base text-body leading-relaxed">{t.afterSurvey.subtitle}</p>
      </header>

      {!isFirebaseConfigured && (
        <div role="alert" className="nb-card-sm bg-danger-soft border-danger-border p-4 text-sm font-medium text-danger">
          {t.common.errorNotConfigured}
        </div>
      )}

      {sessionNoticeVisible && (
        <div
          role="note"
          className="nb-card-sm bg-awareness-soft border-awareness-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-awareness">{t.surveyCommon.alreadySubmittedTitle}</p>
            <p className="text-body mt-0.5">{t.surveyCommon.alreadySubmittedBody}</p>
          </div>
          <button
            type="button"
            onClick={handleResetForAnother}
            className="min-h-[44px] px-4 py-2 nb-btn-sm bg-white border border-awareness-border text-awareness text-sm font-semibold hover:bg-awareness hover:text-white shrink-0 cursor-pointer"
          >
            {t.surveyCommon.submitAnotherBtn}
          </button>
        </div>
      )}

      {/* Progress Bar */}
      <div className="nb-card-sm bg-white p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
          <span className="text-ink">{t.surveyCommon.progressLabel}</span>
          <span className="text-awareness tabular-nums text-xs">
            {answeredCount} / {REQUIRED_FIELDS.length} {t.surveyCommon.answeredCount}
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-canvas-warm overflow-hidden">
          <div
            className="h-full rounded-full bg-awareness transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Q1 */}
        <fieldset
          id="after-field-understandsHouseTaxNow"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.understandsHouseTaxNow ? 'border-danger' : 'border-line'
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.afterSurvey.questions.understandsHouseTaxNow.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {AFTER_SURVEY_OPTIONS.understandsHouseTaxNow.map((value) => {
              const checked = form.understandsHouseTaxNow === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-awareness-soft border-awareness-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(22,101,52,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="understandsHouseTaxNow"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, understandsHouseTaxNow: value }));
                      clearFieldError('understandsHouseTaxNow');
                    }}
                    className="w-4 h-4 accent-awareness shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.afterSurvey.questions.understandsHouseTaxNow.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.understandsHouseTaxNow && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q2 */}
        <fieldset
          id="after-field-knowsOfficialPortalNow"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.knowsOfficialPortalNow ? 'border-danger' : 'border-line'
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.afterSurvey.questions.knowsOfficialPortalNow.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {AFTER_SURVEY_OPTIONS.knowsOfficialPortalNow.map((value) => {
              const checked = form.knowsOfficialPortalNow === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-awareness-soft border-awareness-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(22,101,52,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="knowsOfficialPortalNow"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, knowsOfficialPortalNow: value }));
                      clearFieldError('knowsOfficialPortalNow');
                    }}
                    className="w-4 h-4 accent-awareness shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.afterSurvey.questions.knowsOfficialPortalNow.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.knowsOfficialPortalNow && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q3 */}
        <fieldset
          id="after-field-willUseOfficialPortal"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.willUseOfficialPortal ? 'border-danger' : 'border-line'
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.afterSurvey.questions.willUseOfficialPortal.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {AFTER_SURVEY_OPTIONS.willUseOfficialPortal.map((value) => {
              const checked = form.willUseOfficialPortal === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-awareness-soft border-awareness-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(22,101,52,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="willUseOfficialPortal"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, willUseOfficialPortal: value }));
                      clearFieldError('willUseOfficialPortal');
                    }}
                    className="w-4 h-4 accent-awareness shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.afterSurvey.questions.willUseOfficialPortal.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.willUseOfficialPortal && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q4: Confidence 1-5 */}
        <fieldset
          id="after-field-confidenceLevelAfter"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.confidenceLevelAfter ? 'border-danger' : 'border-line'
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.afterSurvey.questions.confidenceLevelAfter.prompt}
          </legend>
          <div className="clear-both space-y-2.5">
            <div className="grid grid-cols-5 gap-2">
              {AFTER_SURVEY_OPTIONS.confidenceLevelAfter.map((level) => {
                const selected = form.confidenceLevelAfter === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${level} / 5`}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, confidenceLevelAfter: level }));
                      clearFieldError('confidenceLevelAfter');
                    }}
                    className={`min-h-[50px] rounded-xl border text-base font-semibold tabular-nums cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-awareness ${
                      selected
                        ? 'bg-awareness text-white border-awareness shadow-[0_6px_14px_-6px_rgba(22,101,52,0.45)]'
                        : 'bg-canvas/70 border-line text-ink hover:bg-awareness-soft hover:border-awareness-border'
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
          {errors.confidenceLevelAfter && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q5 */}
        <fieldset
          id="after-field-knowsRequiredDocumentsNow"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.knowsRequiredDocumentsNow ? 'border-danger' : 'border-line'
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.afterSurvey.questions.knowsRequiredDocumentsNow.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {AFTER_SURVEY_OPTIONS.knowsRequiredDocumentsNow.map((value) => {
              const checked = form.knowsRequiredDocumentsNow === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-awareness-soft border-awareness-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(22,101,52,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="knowsRequiredDocumentsNow"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, knowsRequiredDocumentsNow: value }));
                      clearFieldError('knowsRequiredDocumentsNow');
                    }}
                    className="w-4 h-4 accent-awareness shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.afterSurvey.questions.knowsRequiredDocumentsNow.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.knowsRequiredDocumentsNow && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Q6 */}
        <fieldset
          id="after-field-mostHelpfulFeature"
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.mostHelpfulFeature ? 'border-danger' : 'border-line'
          }`}
        >
          <legend className="text-base font-semibold text-ink leading-snug float-left w-full mb-2">
            {t.afterSurvey.questions.mostHelpfulFeature.prompt}
          </legend>
          <div className="clear-both grid grid-cols-1 gap-2.5">
            {AFTER_SURVEY_OPTIONS.mostHelpfulFeature.map((value) => {
              const checked = form.mostHelpfulFeature === value;
              return (
                <label
                  key={value}
                  className={`min-h-[48px] px-4 py-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                    checked
                      ? 'bg-awareness-soft border-awareness-border text-ink font-semibold shadow-[0_4px_12px_-6px_rgba(22,101,52,0.22)]'
                      : 'bg-canvas/70 border-line text-body font-medium hover:border-line-strong hover:bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="mostHelpfulFeature"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setForm((prev) => ({ ...prev, mostHelpfulFeature: value }));
                      clearFieldError('mostHelpfulFeature');
                    }}
                    className="w-4 h-4 accent-awareness shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">
                    {t.afterSurvey.questions.mostHelpfulFeature.options[value]}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.mostHelpfulFeature && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.surveyCommon.requiredError}
            </p>
          )}
        </fieldset>

        {/* Optional Ward / Area */}
        <div className="nb-card p-5 sm:p-6 space-y-2">
          <label htmlFor="after-ward" className="block text-sm font-semibold text-ink">
            {t.common.wardLabel}{' '}
            <span className="text-muted font-normal">({t.common.optional})</span>
          </label>
          <input
            id="after-ward"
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
          className="w-full sm:w-auto min-h-[52px] px-8 py-3 nb-btn bg-awareness text-white text-base font-semibold hover:bg-civic-hover disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-awareness focus-visible:ring-offset-2"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{isSubmitting ? t.common.submitting : t.afterSurvey.submitBtn}</span>
        </button>
      </form>
    </div>
  );
}
