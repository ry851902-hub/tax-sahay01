import { useEffect, useState } from 'react';
import { AlertTriangle, Download, QrCode, RotateCcw } from 'lucide-react';
import QRCode from 'qrcode';
import { useLanguage } from '../contexts/LanguageContext';
import { validateQrUrl } from '../utils/urlValidation';

interface QRGeneratorProps {
  urlInput: string;
  onUrlChange: (value: string) => void;
  onResetUrl: () => void;
}

export function QRGenerator({ urlInput, onUrlChange, onResetUrl }: QRGeneratorProps) {
  const { t } = useLanguage();
  const [dataUrl, setDataUrl] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);

  const validation = validateQrUrl(urlInput);

  useEffect(() => {
    let cancelled = false;
    if (!validation.isValid) {
      setDataUrl('');
      setRenderError(null);
      return;
    }

    QRCode.toDataURL(validation.normalizedUrl, {
      errorCorrectionLevel: 'H',
      width: 1024,
      margin: 2,
      color: {
        dark: '#14532D',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setRenderError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl('');
          setRenderError(t.tools.urlInvalid);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [validation.isValid, validation.normalizedUrl, t.tools.urlInvalid]);

  const handleDownload = () => {
    if (!dataUrl || !validation.isValid) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'tax-sahay-qr-code.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* URL Controls */}
      <div className="lg:col-span-7 nb-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">{t.tools.qrCardTitle}</h2>
          <p className="text-sm text-body mt-1.5 leading-relaxed">{t.tools.qrCardDesc}</p>
        </div>

        <div className="space-y-2">
          <label htmlFor="qr-url-input" className="block text-sm font-semibold text-ink">
            {t.tools.urlLabel}
          </label>
          <input
            id="qr-url-input"
            type="url"
            value={urlInput}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="https://your-deployed-url.web.app"
            className={`w-full min-h-[46px] nb-input px-4 py-2.5 text-sm font-medium text-ink ${
              validation.isValid ? '' : 'border-danger bg-danger-soft/40'
            }`}
          />
          <p className="text-xs text-muted leading-relaxed">{t.tools.urlHint}</p>

          {(!validation.isValid || renderError) && (
            <p role="alert" className="text-xs font-semibold text-danger mt-1">
              {renderError || t.tools.urlInvalid}
            </p>
          )}
        </div>

        {validation.isValid && validation.isLocalOrPreview && (
          <div
            role="note"
            className="rounded-2xl bg-signal-soft border border-signal p-4 flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-ochre shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold text-ink">{t.tools.localPreviewWarningTitle}</p>
              <p className="text-body mt-0.5">{t.tools.localPreviewWarningBody}</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!dataUrl || !validation.isValid}
            className="min-h-[46px] px-5 py-2.5 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{t.tools.downloadQrBtn}</span>
          </button>

          <button
            type="button"
            onClick={onResetUrl}
            className="min-h-[46px] px-4 py-2.5 nb-btn bg-white border border-line text-ink text-sm font-semibold hover:bg-canvas inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic"
          >
            <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{t.tools.resetUrlBtn}</span>
          </button>
        </div>
      </div>

      {/* Live QR Preview */}
      <div className="lg:col-span-5 nb-card bg-civic-soft border-civic-border p-6 sm:p-8 flex flex-col items-center text-center">
        <div className="w-full max-w-[280px] aspect-square rounded-[20px] border border-line bg-white p-5 flex items-center justify-center shadow-[0_10px_28px_-12px_rgba(20,83,45,0.18)]">
          {dataUrl ? (
            <img
              src={dataUrl}
              alt={t.tools.qrAlt}
              className="w-full h-full object-contain"
              data-testid="qr-preview-image"
            />
          ) : (
            <div className="text-muted flex flex-col items-center gap-2">
              <QrCode className="w-10 h-10 opacity-40" aria-hidden="true" />
              <p className="text-xs font-medium">{t.tools.urlInvalid}</p>
            </div>
          )}
        </div>
        {validation.isValid && (
          <p className="mt-4 text-xs font-semibold text-civic break-all max-w-full bg-white border border-civic-border rounded-xl px-3 py-1.5">
            {validation.normalizedUrl}
          </p>
        )}
      </div>
    </div>
  );
}
