import { useState } from 'react';
import { FileImage, QrCode } from 'lucide-react';
import { PosterStudio } from '../components/PosterStudio';
import { QRGenerator } from '../components/QRGenerator';
import { useLanguage } from '../contexts/LanguageContext';
import { getDefaultSiteUrl } from '../utils/urlValidation';

export function AwarenessTools() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'qr' | 'poster'>('qr');
  const [urlInput, setUrlInput] = useState<string>(getDefaultSiteUrl);

  const handleResetUrl = () => {
    setUrlInput(getDefaultSiteUrl());
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-3 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-civic">
          {t.tools.kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink leading-tight">
          {t.tools.title}
        </h1>
        <p className="text-sm sm:text-base text-body leading-relaxed">{t.tools.subtitle}</p>
      </header>

      {/* Accessible Organic Segmented Tab Switcher */}
      <div
        role="tablist"
        aria-label={t.tools.title}
        className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-canvas-warm border border-line"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'qr'}
          onClick={() => setActiveTab('qr')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic ${
            activeTab === 'qr'
              ? 'bg-civic text-white shadow-[0_4px_12px_-4px_rgba(20,83,45,0.4)]'
              : 'bg-transparent text-body hover:text-ink hover:bg-white/70'
          }`}
        >
          <QrCode className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>{t.tools.tabQr}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'poster'}
          onClick={() => setActiveTab('poster')}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic ${
            activeTab === 'poster'
              ? 'bg-civic text-white shadow-[0_4px_12px_-4px_rgba(20,83,45,0.4)]'
              : 'bg-transparent text-body hover:text-ink hover:bg-white/70'
          }`}
        >
          <FileImage className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>{t.tools.tabPoster}</span>
        </button>
      </div>

      {activeTab === 'qr' ? (
        <QRGenerator
          urlInput={urlInput}
          onUrlChange={setUrlInput}
          onResetUrl={handleResetUrl}
        />
      ) : (
        <PosterStudio
          urlInput={urlInput}
          onUrlChange={setUrlInput}
          onResetUrl={handleResetUrl}
        />
      )}
    </div>
  );
}
