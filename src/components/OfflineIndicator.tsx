import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n';

interface OfflineIndicatorProps {
  language: Language;
}

export function OfflineIndicator({ language }: OfflineIndicatorProps) {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  const t = TRANSLATIONS[language];

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/95 dark:bg-amber-950/95 px-3.5 py-2 text-xs font-semibold text-white dark:text-amber-200 shadow-sm backdrop-blur-xs"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{t.pwa.offlineBanner}</span>
    </div>
  );
}
