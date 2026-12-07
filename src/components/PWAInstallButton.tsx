import { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n';

interface PWAInstallButtonProps {
  language: Language;
  compactOnMobile?: boolean;
}

export function PWAInstallButton({ language, compactOnMobile = true }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = TRANSLATIONS[language];

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        {compactOnMobile ? (
          <>
            <span className="hidden lg:inline">{t.pwa.installBtn}</span>
            <span className="lg:hidden">{t.pwa.installBtnShort}</span>
          </>
        ) : (
          <span>{t.pwa.installBtn}</span>
        )}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          {compactOnMobile ? (
            <>
              <span className="hidden lg:inline">{t.pwa.installBtn}</span>
              <span className="lg:hidden">{t.pwa.installBtnShort}</span>
            </>
          ) : (
            <span>{t.pwa.installBtn}</span>
          )}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2
                    id="ios-install-title"
                    className="text-base font-bold text-slate-900 dark:text-slate-50"
                  >
                    {t.pwa.iosModalTitle}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {t.pwa.iosModalSubtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.papers.closeModal}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <div className="flex items-center gap-2 pt-0.5">
                    <Share className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm leading-snug">{t.pwa.iosStep1}</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div className="flex items-center gap-2 pt-0.5">
                    <PlusSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm leading-snug">{t.pwa.iosStep2}</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span className="text-xs sm:text-sm leading-snug pt-0.5">{t.pwa.iosStep3}</span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 px-4 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                {t.pwa.iosGotIt}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
