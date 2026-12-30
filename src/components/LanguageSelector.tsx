import { useLanguage } from '../contexts/LanguageContext';
import type { LanguageCode } from '../types/models';

const LANGUAGES: Array<{ code: LanguageCode; label: string; ariaLabel: string }> = [
  { code: 'en', label: 'EN', ariaLabel: 'Switch language to English' },
  { code: 'hi', label: 'हिंदी', ariaLabel: 'भाषा हिंदी में बदलें' },
  { code: 'kn', label: 'ಕನ್ನಡ', ariaLabel: 'ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ' },
];

export function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.common.languageLabel}
      className="inline-flex items-center rounded-xl bg-canvas-warm p-1 border border-line shrink-0"
    >
      {LANGUAGES.map((item) => {
        const active = language === item.code;
        return (
          <button
            key={item.code}
            type="button"
            aria-label={item.ariaLabel}
            aria-pressed={active}
            onClick={() => setLanguage(item.code)}
            className={`min-h-[32px] min-w-[34px] sm:min-w-[40px] px-2 sm:px-2.5 py-1 text-[11px] sm:text-[13px] leading-snug rounded-[9px] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic ${
              active
                ? 'bg-white text-civic font-semibold shadow-[0_2px_6px_-2px_rgba(28,25,23,0.12)]'
                : 'text-body font-medium hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
