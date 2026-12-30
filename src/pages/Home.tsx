import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  ExternalLink,
  MessageSquareText,
  Mic,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { TopographicWaveBackdrop } from '../components/TopographicWaveBackdrop';
import { useLanguage } from '../contexts/LanguageContext';

const HERO_IMAGE = '/src/assets/images/hero_bengaluru_civic_1798564317612.jpg';

interface HomeProps {
  onOpenPortalModal: () => void;
  onOpenChat: () => void;
}

export function Home({ onOpenPortalModal, onOpenChat }: HomeProps) {
  const { t } = useLanguage();

  const journeySteps = [
    { num: '01', title: t.home.steps.step1Title, desc: t.home.steps.step1Desc },
    { num: '02', title: t.home.steps.step2Title, desc: t.home.steps.step2Desc },
    { num: '03', title: t.home.steps.step3Title, desc: t.home.steps.step3Desc },
    { num: '04', title: t.home.steps.step4Title, desc: t.home.steps.step4Desc },
  ];

  return (
    <div className="relative isolate space-y-8 sm:space-y-16 pb-10">
      <TopographicWaveBackdrop />

      {/* Gentle Sandstone Notice */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <DisclaimerBanner />
      </div>

      {/* Hero Split */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center space-y-4 sm:space-y-6">
            <p className="text-sm font-semibold text-civic tracking-wide">
              {t.home.kicker}
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[52px] font-bold tracking-tight text-ink leading-[1.12] text-balance">
              {t.home.heroTitle}
            </h1>

            <p className="text-[15px] sm:text-lg text-body leading-relaxed max-w-2xl">
              {t.home.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3 pt-1">
              <Link
                to="/guide"
                className="min-h-[50px] px-5 py-2.5 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover inline-flex items-center justify-center gap-2 sm:whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
              >
                <BookOpen className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.home.heroPrimaryCta}</span>
              </Link>
              <Link
                to="/survey/before"
                className="min-h-[50px] px-5 py-2.5 nb-btn bg-white border border-line text-ink text-sm font-semibold hover:bg-civic-soft hover:text-civic hover:border-civic-border inline-flex items-center justify-center gap-2 sm:whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
              >
                <ClipboardList className="w-4 h-4 shrink-0 text-civic" strokeWidth={2} aria-hidden="true" />
                <span>{t.home.heroSecondaryCta}</span>
              </Link>
              <button
                type="button"
                onClick={onOpenChat}
                className="min-h-[50px] px-5 py-2.5 nb-btn bg-civic-soft border border-civic-border text-civic text-sm font-semibold hover:bg-civic hover:text-white inline-flex items-center justify-center gap-2 sm:whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
              >
                <Mic className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{t.chatbot.launcherLabel}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[400px] rounded-[24px] overflow-hidden border border-line bg-canvas-warm shadow-[0_24px_56px_-22px_rgba(20,83,45,0.22)]">
              <img
                src={HERO_IMAGE}
                alt={t.home.heroImageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover block"
              />
            </div>
          </div>
        </div>

        {/* Calm 3-Column Trust Strip */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="nb-card p-6 space-y-1.5">
            <h3 className="text-base font-semibold text-civic">
              {t.home.trustStrip.noLoginTitle}
            </h3>
            <p className="text-sm text-body leading-relaxed">
              {t.home.trustStrip.noLoginDesc}
            </p>
          </div>
          <div className="nb-card bg-signal-soft border-signal p-6 space-y-1.5">
            <h3 className="text-base font-semibold text-ochre">
              {t.home.trustStrip.noPaymentTitle}
            </h3>
            <p className="text-sm text-body leading-relaxed">
              {t.home.trustStrip.noPaymentDesc}
            </p>
          </div>
          <div className="nb-card bg-civic-soft border-civic-border p-6 space-y-1.5">
            <h3 className="text-base font-semibold text-civic">
              {t.home.trustStrip.threeLangTitle}
            </h3>
            <p className="text-sm text-body leading-relaxed">
              {t.home.trustStrip.threeLangDesc}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Step Resident Journey Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-ink">
            {t.home.journeyHeading}
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            {t.home.journeySubtitle}
          </p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {journeySteps.map((step) => (
            <li
              key={step.num}
              className="nb-card p-6 flex flex-col gap-3"
            >
              <span className="font-display text-2xl font-bold text-civic tabular-nums leading-none">
                {step.num}.
              </span>
              <h3 className="text-base font-semibold text-ink leading-snug">{step.title}</h3>
              <p className="text-sm text-body leading-relaxed">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 6 Quick-Access Action Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-ink">
            {t.home.actionsHeading}
          </h2>
          <p className="text-sm sm:text-base text-body leading-relaxed">
            {t.home.actionsSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: House-Tax Guide */}
          <Link
            to="/guide"
            className="group nb-card nb-card-hover p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
          >
            <div className="space-y-3.5">
              <span className="w-11 h-11 rounded-[14px] bg-civic text-white inline-flex items-center justify-center">
                <BookOpen className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink group-hover:text-civic transition-colors">
                {t.home.cards.guideTitle}
              </h3>
              <p className="text-sm text-body leading-relaxed">{t.home.cards.guideDesc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-civic">
              <span>{t.home.cards.guideCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
            </span>
          </Link>

          {/* Card 2: Before Survey */}
          <Link
            to="/survey/before"
            className="group nb-card nb-card-hover p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
          >
            <div className="space-y-3.5">
              <span className="w-11 h-11 rounded-[14px] bg-civic-soft text-civic inline-flex items-center justify-center">
                <ClipboardList className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink group-hover:text-civic transition-colors">
                {t.home.cards.beforeTitle}
              </h3>
              <p className="text-sm text-body leading-relaxed">{t.home.cards.beforeDesc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-civic">
              <span>{t.home.cards.beforeCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
            </span>
          </Link>

          {/* Card 3: After Survey */}
          <Link
            to="/survey/after"
            className="group nb-card nb-card-hover bg-awareness-soft border-awareness-border p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-awareness"
          >
            <div className="space-y-3.5">
              <span className="w-11 h-11 rounded-[14px] bg-awareness text-white inline-flex items-center justify-center">
                <ClipboardCheck className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink group-hover:text-awareness transition-colors">
                {t.home.cards.afterTitle}
              </h3>
              <p className="text-sm text-body leading-relaxed">{t.home.cards.afterDesc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-awareness">
              <span>{t.home.cards.afterCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
            </span>
          </Link>

          {/* Card 4: Official BBMP Portal — Vidhana Soudha Terracotta */}
          <button
            type="button"
            onClick={onOpenPortalModal}
            className="group text-left nb-card nb-card-hover bg-portal-soft border-portal-border p-7 flex flex-col justify-between gap-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portal"
          >
            <div className="space-y-3.5">
              <span className="w-11 h-11 rounded-[14px] bg-portal text-white inline-flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink group-hover:text-portal transition-colors">
                {t.home.cards.portalTitle}
              </h3>
              <p className="text-sm text-body leading-relaxed">{t.home.cards.portalDesc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-portal">
              <span>{t.home.cards.portalCta}</span>
              <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            </span>
          </button>

          {/* Card 5: Share Feedback */}
          <Link
            to="/feedback"
            className="group nb-card nb-card-hover p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
          >
            <div className="space-y-3.5">
              <span className="w-11 h-11 rounded-[14px] bg-canvas-warm text-ink inline-flex items-center justify-center">
                <MessageSquareText className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink group-hover:text-civic transition-colors">
                {t.home.cards.feedbackTitle}
              </h3>
              <p className="text-sm text-body leading-relaxed">{t.home.cards.feedbackDesc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-civic">
              <span>{t.home.cards.feedbackCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
            </span>
          </Link>

          {/* Card 6: QR Code & Awareness Poster */}
          <Link
            to="/poster"
            className="group nb-card nb-card-hover bg-civic-soft border-civic-border p-7 flex flex-col justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
          >
            <div className="space-y-3.5">
              <span className="w-11 h-11 rounded-[14px] bg-white text-civic border border-civic-border inline-flex items-center justify-center">
                <QrCode className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-ink group-hover:text-civic transition-colors">
                {t.home.cards.posterTitle}
              </h3>
              <p className="text-sm text-body leading-relaxed">{t.home.cards.posterDesc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-civic">
              <span>{t.home.cards.posterCta}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
