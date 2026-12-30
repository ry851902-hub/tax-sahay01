import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FEEDBACK_OPTIONS, FIELD_LIMITS } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';
import { isFirebaseConfigured } from '../firebase/firebase';
import { getSubmissionErrorKind, submitFeedback } from '../services/surveyService';
import type { EaseOfUnderstanding, RatingScale } from '../types/models';

function StarRatingSelector({
  id,
  label,
  value,
  onChange,
  hasError,
}: {
  id: string;
  label: string;
  value: RatingScale | null;
  onChange: (rating: RatingScale) => void;
  hasError: boolean;
}) {
  return (
    <fieldset
      id={id}
      className={`nb-card p-5 sm:p-6 space-y-3 ${
        hasError ? 'border-danger-border ring-1 ring-danger/25' : ''
      }`}
    >
      <legend className="text-base font-semibold text-ink float-left w-full mb-1">
        {label}
      </legend>
      <div className="clear-both flex flex-wrap items-center gap-2.5">
        {FEEDBACK_OPTIONS.ratingScale.map((star) => {
          const active = value !== null && star <= value;
          return (
            <button
              key={star}
              type="button"
              aria-pressed={value === star}
              aria-label={`${star} / 5`}
              onClick={() => onChange(star)}
              className={`min-w-[48px] min-h-[48px] rounded-xl border inline-flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic ${
                active
                  ? 'bg-signal border-ochre/30 text-ochre shadow-[0_4px_12px_-6px_rgba(146,64,14,0.35)]'
                  : 'bg-canvas/70 border-line text-muted hover:bg-signal-soft hover:text-ochre hover:border-ochre/25'
              }`}
            >
              <Star className="w-5 h-5" strokeWidth={2} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          );
        })}
        {value !== null && (
          <span className="ml-2 text-sm font-semibold text-ochre tabular-nums">
            {value} / 5
          </span>
        )}
      </div>
    </fieldset>
  );
}

export function Feedback() {
  const { language, t } = useLanguage();
  const [name, setName] = useState('');
  const [wardOrArea, setWardOrArea] = useState('');
  const [overallRating, setOverallRating] = useState<RatingScale | null>(null);
  const [easeOfUnderstanding, setEaseOfUnderstanding] = useState<EaseOfUnderstanding | ''>('');
  const [languageClarityRating, setLanguageClarityRating] = useState<RatingScale | null>(null);
  const [suggestions, setSuggestions] = useState('');

  const [errors, setErrors] = useState<{
    overallRating?: boolean;
    ease?: boolean;
    languageClarity?: boolean;
    suggestions?: boolean;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const trimmedSuggestions = suggestions.trim();
    const nextErrors = {
      overallRating: overallRating === null,
      ease: easeOfUnderstanding === '',
      languageClarity: languageClarityRating === null,
      suggestions:
        trimmedSuggestions.length < FIELD_LIMITS.suggestionsMin ||
        trimmedSuggestions.length > FIELD_LIMITS.suggestionsMax,
    };

    if (
      nextErrors.overallRating ||
      nextErrors.ease ||
      nextErrors.languageClarity ||
      nextErrors.suggestions
    ) {
      setErrors(nextErrors);
      setSubmitError(t.surveyCommon.validationSummary);
      return;
    }

    setIsSubmitting(true);
    try {
      await submitFeedback({
        language,
        name,
        wardOrArea,
        overallRating: overallRating as RatingScale,
        easeOfUnderstanding: easeOfUnderstanding as EaseOfUnderstanding,
        languageClarityRating: languageClarityRating as RatingScale,
        suggestions: trimmedSuggestions,
      });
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
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">{t.feedback.successTitle}</h1>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            {t.feedback.successBody}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              to="/"
              className="min-h-[48px] px-6 py-3 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover inline-flex items-center justify-center"
            >
              {t.common.backToHome}
            </Link>
            <Link
              to="/guide"
              className="min-h-[48px] px-6 py-3 nb-btn bg-white border border-line text-ink text-sm font-semibold hover:bg-canvas-warm inline-flex items-center justify-center"
            >
              {t.feedback.backToGuideBtn}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ochre">
          {t.feedback.kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">{t.feedback.title}</h1>
        <p className="text-sm sm:text-base text-body leading-relaxed">{t.feedback.subtitle}</p>
      </header>

      {!isFirebaseConfigured && (
        <div role="alert" className="nb-card-sm bg-danger-soft border-danger-border p-4 text-sm font-medium text-danger">
          {t.common.errorNotConfigured}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="space-y-2">
          <StarRatingSelector
            id="feedback-overall"
            label={t.feedback.overallRatingLabel}
            value={overallRating}
            hasError={Boolean(errors.overallRating)}
            onChange={(val) => {
              setOverallRating(val);
              setErrors((prev) => ({ ...prev, overallRating: false }));
            }}
          />
          {errors.overallRating && (
            <p role="alert" className="text-xs font-medium text-danger px-1">
              {t.feedback.ratingRequiredError}
            </p>
          )}
        </div>

        {/* Ease of Understanding */}
        <fieldset
          className={`nb-card p-5 sm:p-6 space-y-3 ${
            errors.ease ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <legend className="text-base font-semibold text-ink float-left w-full mb-2">
            {t.feedback.easeLabel}
          </legend>
          <div className="clear-both grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FEEDBACK_OPTIONS.easeOfUnderstanding.map((value) => {
              const checked = easeOfUnderstanding === value;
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
                    name="easeOfUnderstanding"
                    value={value}
                    checked={checked}
                    onChange={() => {
                      setEaseOfUnderstanding(value);
                      setErrors((prev) => ({ ...prev, ease: false }));
                    }}
                    className="w-4 h-4 accent-civic shrink-0"
                  />
                  <span className="text-sm sm:text-base">{t.feedback.easeOptions[value]}</span>
                </label>
              );
            })}
          </div>
          {errors.ease && (
            <p role="alert" className="text-xs font-medium text-danger pt-1">
              {t.feedback.easeRequiredError}
            </p>
          )}
        </fieldset>

        <div className="space-y-2">
          <StarRatingSelector
            id="feedback-clarity"
            label={t.feedback.languageClarityLabel}
            value={languageClarityRating}
            hasError={Boolean(errors.languageClarity)}
            onChange={(val) => {
              setLanguageClarityRating(val);
              setErrors((prev) => ({ ...prev, languageClarity: false }));
            }}
          />
          {errors.languageClarity && (
            <p role="alert" className="text-xs font-bold text-danger px-1">
              {t.feedback.ratingRequiredError}
            </p>
          )}
        </div>

        {/* Optional Name + Ward */}
        <div className="nb-card p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="feedback-name" className="block text-sm font-semibold text-ink">
              {t.feedback.nameLabel}{' '}
              <span className="text-muted font-normal">({t.common.optional})</span>
            </label>
            <input
              id="feedback-name"
              type="text"
              maxLength={FIELD_LIMITS.nameMax}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.feedback.namePlaceholder}
              className="w-full min-h-[46px] nb-input px-3.5 py-2.5 text-sm text-ink"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="feedback-ward" className="block text-sm font-semibold text-ink">
              {t.common.wardLabel}{' '}
              <span className="text-muted font-normal">({t.common.optional})</span>
            </label>
            <input
              id="feedback-ward"
              type="text"
              maxLength={FIELD_LIMITS.wardOrAreaMax}
              value={wardOrArea}
              onChange={(e) => setWardOrArea(e.target.value)}
              placeholder={t.common.wardPlaceholder}
              className="w-full min-h-[46px] nb-input px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
        </div>

        {/* Suggestions Textarea */}
        <div
          className={`nb-card p-5 sm:p-6 space-y-2 ${
            errors.suggestions ? 'border-danger-border ring-1 ring-danger/25' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="feedback-suggestions" className="text-base font-semibold text-ink">
              {t.feedback.suggestionsLabel}
            </label>
            <span className="text-xs font-medium text-muted tabular-nums">
              {suggestions.length} / {FIELD_LIMITS.suggestionsMax}
            </span>
          </div>
          <textarea
            id="feedback-suggestions"
            rows={4}
            maxLength={FIELD_LIMITS.suggestionsMax}
            value={suggestions}
            onChange={(e) => {
              setSuggestions(e.target.value);
              setErrors((prev) => ({ ...prev, suggestions: false }));
            }}
            placeholder={t.feedback.suggestionsPlaceholder}
            className="w-full nb-input px-3.5 py-3 text-sm text-ink leading-relaxed"
          />
          {errors.suggestions && (
            <p role="alert" className="text-xs font-medium text-danger">
              {t.feedback.suggestionsError}
            </p>
          )}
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
          <span>{isSubmitting ? t.common.submitting : t.feedback.submitBtn}</span>
        </button>
      </form>
    </div>
  );
}
