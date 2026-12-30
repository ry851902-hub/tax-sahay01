import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';

export function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-20 text-center">
      <div className="nb-card p-10 sm:p-12 space-y-5">
        <p className="font-display text-6xl sm:text-7xl font-semibold text-portal tabular-nums leading-none">
          {t.notFound.code}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink">{t.notFound.title}</h1>
        <p className="text-sm sm:text-base text-body leading-relaxed">{t.notFound.body}</p>
        <div className="pt-2">
          <Link
            to="/"
            className="min-h-[48px] px-6 py-2.5 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover inline-flex items-center justify-center"
          >
            {t.notFound.homeBtn}
          </Link>
        </div>
      </div>
    </div>
  );
}
