import { AlertTriangle, Info } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { isFirebaseConfigured } from '../firebase/firebase';

export function DisclaimerBanner() {
  const { t } = useLanguage();

  return (
    <div className="space-y-3">
      <div
        role="note"
        className="rounded-[18px] bg-signal-soft border border-signal px-4 sm:px-5 py-3.5 flex items-start gap-3.5 shadow-[0_4px_18px_-12px_rgba(146,64,14,0.22)]"
      >
        <span className="w-8 h-8 rounded-[10px] bg-signal text-ochre inline-flex items-center justify-center shrink-0 mt-0.5">
          <Info className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="text-xs sm:text-sm leading-relaxed">
          <p className="font-semibold text-ink">{t.disclaimer.bannerShort}</p>
          <p className="text-body mt-0.5">{t.disclaimer.bannerDetail}</p>
        </div>
      </div>

      {!isFirebaseConfigured && (
        <div
          role="alert"
          className="rounded-[18px] bg-danger-soft border border-danger-border px-4 sm:px-5 py-3.5 flex items-start gap-3.5"
        >
          <span className="w-8 h-8 rounded-[10px] bg-danger text-white inline-flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </span>
          <div className="text-xs sm:text-sm leading-relaxed">
            <p className="font-semibold text-danger">{t.common.firebaseMissingNoticeTitle}</p>
            <p className="text-body mt-0.5">{t.common.firebaseMissingNoticeBody}</p>
          </div>
        </div>
      )}
    </div>
  );
}
