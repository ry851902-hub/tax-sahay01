import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Download, Printer, RotateCcw } from 'lucide-react';
import QRCode from 'qrcode';
import { OFFICIAL_BBMP_PORTAL_URL } from '../config/surveyConfig';
import { useLanguage } from '../contexts/LanguageContext';
import { validateQrUrl } from '../utils/urlValidation';

interface PosterStudioProps {
  urlInput: string;
  onUrlChange: (value: string) => void;
  onResetUrl: () => void;
}

const POSTER_WIDTH = 1200;
const POSTER_HEIGHT = 1600;
const FONT_STACK = "'Plus Jakarta Sans', 'Noto Sans Devanagari', 'Noto Sans Kannada', sans-serif";
const DISPLAY_FONT_STACK = "'Fraunces', 'Noto Sans Devanagari', 'Noto Sans Kannada', Georgia, serif";

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      if (ctx.measureText(word).width > maxWidth) {
        let slice = '';
        for (const ch of word) {
          if (ctx.measureText(slice + ch).width <= maxWidth) {
            slice += ch;
          } else {
            if (slice) lines.push(slice);
            slice = ch;
          }
        }
        currentLine = slice;
      } else {
        currentLine = word;
      }
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function PosterStudio({ urlInput, onUrlChange, onResetUrl }: PosterStudioProps) {
  const { language, t } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [posterReady, setPosterReady] = useState(false);

  const validation = validateQrUrl(urlInput);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas || !validation.isValid) {
      setPosterReady(false);
      return;
    }

    async function renderPoster() {
      const targetCanvas = canvasRef.current;
      if (!targetCanvas) return;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      if (document.fonts && typeof document.fonts.ready !== 'undefined') {
        try {
          await document.fonts.ready;
        } catch {
          // Proceed with fallback system fonts if offline.
        }
      }

      if (cancelled) return;

      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, validation.normalizedUrl, {
        errorCorrectionLevel: 'H',
        width: 460,
        margin: 2,
        color: { dark: '#14532D', light: '#FFFFFF' },
      });

      if (cancelled) return;

      // Warm Sandstone Paper background
      ctx.fillStyle = '#FAF7F2';
      ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

      // Subtle organic curved wave lines behind poster card
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 83, 45, 0.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 260);
      ctx.bezierCurveTo(320, 170, 840, 340, POSTER_WIDTH, 210);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(194, 65, 12, 0.08)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 1380);
      ctx.bezierCurveTo(360, 1290, 820, 1450, POSTER_WIDTH, 1340);
      ctx.stroke();
      ctx.restore();

      // Lalbagh Botanical Green header band
      ctx.fillStyle = '#14532D';
      ctx.fillRect(0, 0, POSTER_WIDTH, 136);

      // Terracotta hairline accent stripe
      ctx.fillStyle = '#C2410C';
      ctx.fillRect(0, 136, POSTER_WIDTH, 6);

      // Brand header text
      ctx.fillStyle = '#FAF7F2';
      ctx.font = `700 44px ${DISPLAY_FONT_STACK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('TAX SAHAY', 68, 68);

      // Header right language text
      ctx.fillStyle = '#EBF3EE';
      ctx.font = `600 22px ${FONT_STACK}`;
      ctx.textAlign = 'right';
      ctx.fillText('EN · हिंदी · ಕನ್ನಡ', POSTER_WIDTH - 68, 68);

      // Ultra-soft warm shadow + crisp white 28px rounded card
      ctx.save();
      ctx.shadowColor = 'rgba(28, 25, 23, 0.09)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 14;
      drawRoundedRect(ctx, 56, 182, POSTER_WIDTH - 112, 1244, 28);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      drawRoundedRect(ctx, 56, 182, POSTER_WIDTH - 112, 1244, 28);
      ctx.strokeStyle = '#E8E1D7';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Warm ochre disclaimer callout
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 22px ${FONT_STACK}`;
      const badgeLines = wrapCanvasText(ctx, t.tools.poster.badge, 940);
      const badgeHeight = Math.max(58, badgeLines.length * 34 + 26);

      drawRoundedRect(ctx, 108, 224, POSTER_WIDTH - 216, badgeHeight, 16);
      ctx.fillStyle = '#FBF6EC';
      ctx.fill();
      ctx.strokeStyle = '#F5E6C8';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#92400E';
      let cursorY = 224 + badgeHeight / 2 - ((badgeLines.length - 1) * 32) / 2;
      for (const line of badgeLines) {
        ctx.fillText(line, POSTER_WIDTH / 2, cursorY);
        cursorY += 32;
      }

      // Main headline
      let y = 224 + badgeHeight + 70;
      ctx.fillStyle = '#1C1917';
      const headlineSize = language === 'en' ? 54 : 46;
      const headlineFont = language === 'en' ? DISPLAY_FONT_STACK : FONT_STACK;
      ctx.font = `700 ${headlineSize}px ${headlineFont}`;
      const headlineLines = wrapCanvasText(ctx, t.tools.poster.headline, 980);
      const headlineLineHeight = Math.round(headlineSize * 1.36);
      for (const line of headlineLines) {
        ctx.fillText(line, POSTER_WIDTH / 2, y);
        y += headlineLineHeight;
      }

      // Subheadline
      y += 14;
      ctx.fillStyle = '#3F3A36';
      ctx.font = `500 28px ${FONT_STACK}`;
      const subLines = wrapCanvasText(ctx, t.tools.poster.subheadline, 940);
      for (const line of subLines) {
        ctx.fillText(line, POSTER_WIDTH / 2, y);
        y += 42;
      }

      // 3 Action Steps Block (Soft Lalbagh botanical sage container)
      y += 30;
      const steps = [t.tools.poster.step1, t.tools.poster.step2, t.tools.poster.step3];
      ctx.textAlign = 'left';
      ctx.font = `600 26px ${FONT_STACK}`;
      const stepBoxLines = steps.map((step) => wrapCanvasText(ctx, step, 890));
      const totalStepLines = stepBoxLines.reduce((sum, lines) => sum + lines.length, 0);
      const stepsBoxHeight = totalStepLines * 40 + (steps.length - 1) * 18 + 52;

      drawRoundedRect(ctx, 108, y, POSTER_WIDTH - 216, stepsBoxHeight, 20);
      ctx.fillStyle = '#ECF4EE';
      ctx.fill();
      ctx.strokeStyle = '#C5DEC9';
      ctx.lineWidth = 2;
      ctx.stroke();

      let sy = y + 40;
      ctx.fillStyle = '#14532D';
      for (const lines of stepBoxLines) {
        for (const line of lines) {
          ctx.fillText(line, 148, sy);
          sy += 40;
        }
        sy += 18;
      }

      // Centered QR code block with soft warm shadow
      const qrSectionTop = y + stepsBoxHeight + 38;
      const qrAvailableBottom = 1384;
      const qrMaxSize = Math.min(380, Math.max(245, qrAvailableBottom - qrSectionTop - 135));
      const qrBoxPad = 20;
      const qrFrameSize = qrMaxSize + qrBoxPad * 2;
      const qrFrameX = (POSTER_WIDTH - qrFrameSize) / 2;

      ctx.save();
      ctx.shadowColor = 'rgba(20, 83, 45, 0.14)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      drawRoundedRect(ctx, qrFrameX, qrSectionTop, qrFrameSize, qrFrameSize, 24);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      drawRoundedRect(ctx, qrFrameX, qrSectionTop, qrFrameSize, qrFrameSize, 24);
      ctx.strokeStyle = '#E8E1D7';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.drawImage(
        qrCanvas,
        qrFrameX + qrBoxPad,
        qrSectionTop + qrBoxPad,
        qrMaxSize,
        qrMaxSize
      );

      // Scan caption + URL under QR
      ctx.textAlign = 'center';
      let captionY = qrSectionTop + qrFrameSize + 40;
      ctx.fillStyle = '#14532D';
      ctx.font = `700 26px ${FONT_STACK}`;
      ctx.fillText(t.tools.poster.scanLabel, POSTER_WIDTH / 2, captionY);

      captionY += 36;
      ctx.fillStyle = '#C2410C';
      ctx.font = `600 22px ${FONT_STACK}`;
      const urlLines = wrapCanvasText(ctx, validation.normalizedUrl, 960).slice(0, 2);
      for (const line of urlLines) {
        ctx.fillText(line, POSTER_WIDTH / 2, captionY);
        captionY += 28;
      }

      // Bottom footer disclaimer bar in Deep Charcoal
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(0, 1468, POSTER_WIDTH, 132);

      ctx.fillStyle = '#F5E6C8';
      ctx.font = `600 21px ${FONT_STACK}`;
      const discLines = wrapCanvasText(
        ctx,
        t.tools.poster.disclaimer.replace(OFFICIAL_BBMP_PORTAL_URL.replace('https://', ''), 'bbmptax.karnataka.gov.in'),
        1060
      ).slice(0, 2);
      let dy = discLines.length === 1 ? 1512 : 1500;
      for (const line of discLines) {
        ctx.fillText(line, POSTER_WIDTH / 2, dy);
        dy += 30;
      }

      ctx.fillStyle = '#E8E1D7';
      ctx.font = `500 20px ${FONT_STACK}`;
      ctx.fillText(t.tools.poster.attribution, POSTER_WIDTH / 2, 1568);

      setPosterReady(true);
    }

    void renderPoster();

    return () => {
      cancelled = true;
    };
  }, [language, t, validation.isValid, validation.normalizedUrl]);

  const handleDownloadPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas || !posterReady) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `tax-sahay-poster-${language}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPoster = () => {
    if (!posterReady) return;
    window.print();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Controls Column */}
      <div className="lg:col-span-5 nb-card p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl font-bold text-ink">{t.tools.posterCardTitle}</h2>
          <p className="text-sm text-body mt-1.5 leading-relaxed">{t.tools.posterCardDesc}</p>
        </div>

        <div className="space-y-2">
          <label htmlFor="poster-url-input" className="block text-sm font-semibold text-ink">
            {t.tools.urlLabel}
          </label>
          <input
            id="poster-url-input"
            type="url"
            value={urlInput}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="https://your-deployed-url.web.app"
            className={`w-full min-h-[46px] nb-input px-4 py-2.5 text-sm font-medium text-ink ${
              validation.isValid ? '' : 'border-danger bg-danger-soft/40'
            }`}
          />
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <p className="text-xs text-muted leading-relaxed">{t.tools.urlHint}</p>
            <button
              type="button"
              onClick={onResetUrl}
              className="text-xs font-semibold text-civic hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              <span>{t.tools.resetUrlBtn}</span>
            </button>
          </div>
        </div>

        <p className="text-xs font-medium text-civic leading-relaxed bg-civic-soft border border-civic-border rounded-xl px-4 py-3">
          {t.tools.posterLanguageHint}
        </p>

        {!validation.isValid && (
          <div role="alert" className="rounded-xl bg-danger-soft border border-danger-border p-3.5 text-xs text-danger font-semibold">
            {t.tools.urlInvalid}
          </div>
        )}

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

        <div className="flex flex-col sm:flex-row lg:flex-col gap-3 pt-1">
          <button
            type="button"
            onClick={handleDownloadPoster}
            disabled={!posterReady || !validation.isValid}
            className="min-h-[48px] px-5 py-2.5 nb-btn bg-civic text-white text-sm font-semibold hover:bg-civic-hover disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{t.tools.downloadPosterBtn}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPoster}
            disabled={!posterReady || !validation.isValid}
            className="min-h-[48px] px-5 py-2.5 nb-btn bg-portal-soft border border-portal-border text-portal text-sm font-semibold hover:bg-portal hover:text-white disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-portal"
          >
            <Printer className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{t.tools.printPosterBtn}</span>
          </button>
        </div>
      </div>

      {/* Live Canvas Preview */}
      <div className="lg:col-span-7 flex justify-center">
        <div
          id="tax-sahay-print-poster"
          className="w-full max-w-[540px] rounded-[22px] overflow-hidden border border-line bg-white shadow-[0_20px_50px_-20px_rgba(28,25,23,0.16)]"
        >
          <canvas
            ref={canvasRef}
            width={POSTER_WIDTH}
            height={POSTER_HEIGHT}
            data-testid="poster-canvas"
            data-language={language}
            data-ready={posterReady ? 'true' : 'false'}
            className="w-full h-auto block"
          />
        </div>
      </div>
    </div>
  );
}
