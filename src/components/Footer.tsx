import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { OFFICIAL_BBMP_PORTAL_URL } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';
import { BotanicalHouseIcon } from './BotanicalHouseIcon';

interface FooterProps {
  onOpenPortalModal: () => void;
}

export function Footer({ onOpenPortalModal }: FooterProps) {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-line mt-20 pb-20 sm:pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Project Identity & Academic Attribution */}
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-3">
              <span className="w-10 h-10 rounded-[12px] bg-civic text-canvas flex items-center justify-center shrink-0">
                <BotanicalHouseIcon className="w-5 h-5" />
              </span>
              <div>
                <p className="font-display text-lg font-bold tracking-tight text-ink leading-tight">
                  {t.common.brandName}
                </p>
                <p className="text-xs font-medium text-muted leading-snug">{t.common.projectSubtitle}</p>
              </div>
            </div>
            <p className="text-sm text-body leading-relaxed max-w-md">{t.footer.description}</p>
            <div className="rounded-[16px] bg-canvas border border-line p-4 space-y-1 text-xs text-body leading-relaxed max-w-md">
              <p className="font-semibold text-ink">{t.footer.institution}</p>
              <p>{t.footer.department}</p>
              <p>
                {t.footer.course} · {t.footer.academicYear}
              </p>
              <p>
                {t.footer.guideLabel}: <span className="text-ink font-semibold">{t.footer.guideName}</span> ·{' '}
                {t.footer.teamLabel}: {t.footer.teamValue}
              </p>
            </div>
          </div>

          {/* Quick Resident Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-ink mb-4">
              {t.footer.quickLinksHeading}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/guide" className="text-body hover:text-civic transition-colors inline-block py-0.5">
                  {t.nav.guide}
                </Link>
              </li>
              <li>
                <Link to="/survey/before" className="text-body hover:text-civic transition-colors inline-block py-0.5">
                  {t.nav.beforeSurvey}
                </Link>
              </li>
              <li>
                <Link to="/survey/after" className="text-body hover:text-civic transition-colors inline-block py-0.5">
                  {t.nav.afterSurvey}
                </Link>
              </li>
              <li>
                <Link to="/feedback" className="text-body hover:text-civic transition-colors inline-block py-0.5">
                  {t.nav.feedback}
                </Link>
              </li>
              <li>
                <Link to="/poster" className="text-body hover:text-civic transition-colors inline-block py-0.5">
                  {t.nav.poster}
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Portal Redirection Only — Vidhana Soudha Terracotta */}
          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-ink mb-4">
              {t.footer.officialHeading}
            </h3>
            <div className="rounded-[20px] bg-portal-soft border border-portal-border p-5 space-y-3.5">
              <p className="text-xs text-body leading-relaxed">{t.footer.officialNote}</p>
              <button
                type="button"
                onClick={onOpenPortalModal}
                className="w-full min-h-[46px] nb-btn bg-portal text-white px-4 py-2.5 text-sm font-semibold hover:bg-portal-hover inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portal focus-visible:ring-offset-2"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{t.footer.openOfficialBtn}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
              </button>
              <p className="text-xs text-portal font-semibold text-center break-all">
                {OFFICIAL_BBMP_PORTAL_URL.replace('https://', '')}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Admin Link Bar */}
        <div className="mt-10 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted">
          <div className="space-y-1">
            <p className="text-body font-medium">{t.footer.disclaimerLine}</p>
            <p>{t.footer.copyright}</p>
          </div>
          <Link
            to="/admin/login"
            className="nb-btn-sm bg-canvas border border-line px-4 py-2 text-ink hover:bg-civic-soft hover:text-civic font-semibold whitespace-nowrap shrink-0 inline-flex items-center justify-center self-start sm:self-auto"
          >
            {t.footer.adminLoginLink}
          </Link>
        </div>
      </div>
    </footer>
  );
}
