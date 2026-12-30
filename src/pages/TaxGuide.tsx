import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { OFFICIAL_BBMP_PORTAL_URL } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';

const GUIDE_IMAGE = '/src/assets/images/guide_digital_home_1798564316163.jpg';

interface TaxGuideProps {
  onOpenPortalModal: () => void;
}

export function TaxGuide({ onOpenPortalModal }: TaxGuideProps) {
  const { t } = useLanguage();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((current) => (current === idx ? null : idx));
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <DisclaimerBanner />

      {/* Page Header */}
      <header className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-3">
          <p className="text-sm font-semibold text-civic">
            {t.guide.kicker}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight text-balance">
            {t.guide.pageTitle}
          </h1>
          <p className="text-base text-body leading-relaxed">{t.guide.pageSubtitle}</p>
        </div>
        <div className="md:col-span-5">
          <div className="aspect-[4/3] rounded-[20px] overflow-hidden border border-line shadow-[0_18px_42px_-18px_rgba(20,83,45,0.2)] bg-civic-soft">
            <img
              src={GUIDE_IMAGE}
              alt={t.guide.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover block"
            />
          </div>
        </div>
      </header>

      {/* Module 1 */}
      <section className="nb-card p-6 sm:p-8 space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
          {t.guide.module1.title}
        </h2>
        <p className="text-sm sm:text-base text-body leading-relaxed">{t.guide.module1.intro}</p>
        <ul className="space-y-3 pt-1">
          {t.guide.module1.points.map((point, index) => (
            <li key={index} className="flex items-start gap-3 text-sm sm:text-base text-ink leading-relaxed">
              <span className="w-6 h-6 rounded-lg bg-civic-soft text-civic flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Module 2 */}
      <section className="nb-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
            {t.guide.module2.title}
          </h2>
          <p className="text-sm sm:text-base text-body mt-2 leading-relaxed">{t.guide.module2.intro}</p>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          {t.guide.module2.items.map((item, index) => (
            <li
              key={index}
              className="rounded-2xl bg-canvas border border-line px-4 py-3.5 text-sm text-ink font-medium leading-relaxed flex items-start gap-3"
            >
              <span className="w-6 h-6 rounded-lg bg-civic text-white text-xs font-semibold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs sm:text-sm font-medium text-ochre bg-signal-soft border border-signal rounded-2xl px-4 py-3.5 leading-relaxed">
          {t.guide.module2.note}
        </p>
      </section>

      {/* Module 3 */}
      <section className="nb-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
            {t.guide.module3.title}
          </h2>
          <p className="text-sm sm:text-base text-body mt-2 leading-relaxed">
            {t.guide.module3.intro}
          </p>
        </div>

        <ol className="divide-y divide-line">
          {t.guide.module3.steps.map((step, index) => (
            <li key={index} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
              <span className="w-9 h-9 rounded-xl bg-civic-soft text-civic text-sm font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                {index + 1}
              </span>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-ink leading-snug">{step.title}</h3>
                <p className="text-sm text-body leading-relaxed">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Vidhana Soudha Terracotta Official BBMP Portal Card */}
      <section className="nb-card bg-portal-soft border-portal-border p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-portal">
            <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{t.guide.portalCard.badge}</span>
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
            {t.guide.portalCard.title}
          </h2>
          <p className="text-sm text-body leading-relaxed">{t.guide.portalCard.description}</p>
          <p className="text-xs text-ink font-medium pt-1">
            {t.guide.portalCard.urlLabel}:{' '}
            <span className="bg-white border border-portal-border rounded-lg px-2.5 py-0.5 text-portal font-semibold break-all inline-block mt-1 sm:mt-0">
              {OFFICIAL_BBMP_PORTAL_URL}
            </span>
          </p>
          <p className="text-xs text-muted">{t.guide.portalCard.verifyNote}</p>
        </div>

        <button
          type="button"
          onClick={onOpenPortalModal}
          className="min-h-[50px] px-6 py-3 nb-btn bg-portal text-white text-sm font-semibold hover:bg-portal-hover inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portal focus-visible:ring-offset-2"
        >
          <span>{t.guide.portalCard.button}</span>
          <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        </button>
      </section>

      {/* Module 4: Safety & Scam Awareness */}
      <section className="nb-card bg-danger-soft/55 border-danger-border p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3.5">
          <span className="w-10 h-10 rounded-[12px] bg-danger text-white inline-flex items-center justify-center shrink-0 mt-0.5">
            <ShieldAlert className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-ink leading-snug">
              {t.guide.module4.title}
            </h2>
            <p className="text-sm sm:text-base text-body mt-1 leading-relaxed">
              {t.guide.module4.intro}
            </p>
          </div>
        </div>
        <ul className="space-y-2.5 pt-1">
          {t.guide.module4.tips.map((tip, index) => (
            <li
              key={index}
              className="rounded-2xl bg-white border border-danger-border/70 px-4 py-3 text-sm font-medium text-ink leading-relaxed"
            >
              {tip}
            </li>
          ))}
        </ul>
      </section>

      {/* Interactive Accordion FAQ */}
      <section className="nb-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-ink">{t.guide.faq.title}</h2>
          <p className="text-sm text-body mt-1">{t.guide.faq.subtitle}</p>
        </div>

        <div className="space-y-3">
          {t.guide.faq.items.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div
                key={idx}
                className={`border rounded-2xl transition-colors ${
                  isOpen ? 'bg-civic-soft border-civic-border' : 'bg-canvas border-line'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleFaq(idx)}
                  className="w-full min-h-[54px] px-5 py-3.5 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic rounded-2xl"
                >
                  <span className="text-sm sm:text-base font-semibold text-ink leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-civic shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-5 pb-4 pt-1 border-t border-civic-border/60 text-sm text-body leading-relaxed"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner to After-Awareness Survey */}
      <section className="nb-card bg-awareness-soft border-awareness-border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1 max-w-xl">
          <h2 className="text-lg sm:text-xl font-bold text-ink">{t.guide.nextCta.title}</h2>
          <p className="text-sm text-body leading-relaxed">{t.guide.nextCta.subtitle}</p>
        </div>
        <Link
          to="/survey/after"
          className="min-h-[50px] px-6 py-3 nb-btn bg-awareness text-white text-sm font-semibold hover:bg-civic-hover inline-flex items-center justify-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-awareness focus-visible:ring-offset-2"
        >
          <span>{t.guide.nextCta.button}</span>
          <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
