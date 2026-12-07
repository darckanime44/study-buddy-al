import { AlertTriangle, Lightbulb, Megaphone, X } from 'lucide-react';
import { AnnouncementCategory, AnnouncementItem, Language } from '../types';
import { TRANSLATIONS } from '../i18n';

interface AnnouncementsBannerProps {
  language: Language;
  announcements: AnnouncementItem[];
  onDismiss: (id: string) => void;
}

const CATEGORY_STYLES: Record<
  AnnouncementCategory,
  {
    wrapper: string;
    badge: string;
    iconClass: string;
  }
> = {
  update: {
    wrapper:
      'border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/25 dark:border-emerald-500/30',
    badge:
      'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  exam_tip: {
    wrapper: 'border-sky-500/30 bg-sky-50/70 dark:bg-sky-950/25 dark:border-sky-500/30',
    badge: 'bg-sky-600/15 text-sky-700 dark:text-sky-300 border border-sky-500/30',
    iconClass: 'text-sky-600 dark:text-sky-400',
  },
  alert: {
    wrapper: 'border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/25 dark:border-amber-500/35',
    badge: 'bg-amber-600/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
    iconClass: 'text-amber-600 dark:text-amber-400',
  },
};

export function AnnouncementsBanner({
  language,
  announcements,
  onDismiss,
}: AnnouncementsBannerProps) {
  const t = TRANSLATIONS[language];

  if (announcements.length === 0) return null;

  const getCategoryLabel = (cat: AnnouncementCategory) => {
    if (cat === 'exam_tip') return t.admin.catExamTip;
    if (cat === 'alert') return t.admin.catAlert;
    return t.admin.catUpdate;
  };

  const renderIcon = (cat: AnnouncementCategory, className: string) => {
    if (cat === 'exam_tip') return <Lightbulb className={`w-4 h-4 shrink-0 ${className}`} />;
    if (cat === 'alert') return <AlertTriangle className={`w-4 h-4 shrink-0 ${className}`} />;
    return <Megaphone className={`w-4 h-4 shrink-0 ${className}`} />;
  };

  return (
    <div className="mb-6 space-y-2.5" role="region" aria-label={t.admin.announcementsTitle}>
      {announcements.map((item) => {
        const style = CATEGORY_STYLES[item.category];
        const title =
          language === 'si' && item.titleSi?.trim() ? item.titleSi : item.titleEn;
        const message =
          language === 'si' && item.messageSi?.trim() ? item.messageSi : item.messageEn;

        return (
          <div
            key={item.id}
            className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 ${style.wrapper}`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5">{renderIcon(item.category, style.iconClass)}</div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap ${style.badge}`}
                  >
                    {getCategoryLabel(item.category)}
                  </span>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {title}
                  </p>
                  {item.expiresAt && (
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      · {item.expiresAt}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {message}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label={t.admin.dismissBanner}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/70 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
