import { useEffect, useRef } from 'react';
import { ExternalLink, ShieldAlert, X } from 'lucide-react';
import { OFFICIAL_BBMP_PORTAL_URL } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';

interface ExternalPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExternalPortalModal({ isOpen, onClose }: ExternalPortalModalProps) {
  const { t } = useLanguage();
  const stayButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    stayButtonRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="external-portal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-[22px] bg-white border border-line shadow-[0_28px_60px_-20px_rgba(28,25,23,0.28)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-portal-soft border-b border-portal-border flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-[12px] bg-portal text-white inline-flex items-center justify-center shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-portal">{t.modal.notice}</p>
              <h2
                id="external-portal-modal-title"
                className="text-xl font-bold text-ink leading-snug mt-0.5"
              >
                {t.modal.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-w-[38px] min-h-[38px] -mr-1 -mt-1 rounded-xl bg-white/80 border border-portal-border inline-flex items-center justify-center text-ink hover:bg-white cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portal"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4 text-sm text-body leading-relaxed">
          <p>{t.modal.body1}</p>
          <p>{t.modal.body2}</p>

          <div className="rounded-[14px] bg-canvas border border-line px-4 py-3.5">
            <p className="text-xs text-muted font-medium">{t.modal.destinationLabel}</p>
            <p className="text-sm font-semibold text-portal mt-1 break-all">
              {OFFICIAL_BBMP_PORTAL_URL}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-canvas/80 border-t border-line flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            ref={stayButtonRef}
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 py-2.5 nb-btn bg-white border border-line text-ink text-sm font-semibold hover:bg-canvas-warm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
          >
            {t.modal.stayBtn}
          </button>
          <a
            href={OFFICIAL_BBMP_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="min-h-[46px] px-5 py-2.5 nb-btn bg-portal text-white text-sm font-semibold hover:bg-portal-hover inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portal focus-visible:ring-offset-2"
          >
            <span>{t.modal.proceedBtn}</span>
            <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
