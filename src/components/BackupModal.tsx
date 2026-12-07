import { useState, useRef, ChangeEvent } from 'react';
import { Download, Upload, X, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BackupDataPayload, BackupFileEnvelope, Language } from '../types';
import { TRANSLATIONS } from '../i18n';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  currentData: BackupDataPayload;
  onRestore: (data: BackupDataPayload) => void;
  onNotify: (message: string, kind: 'success' | 'error') => void;
}

function isValidBackupEnvelope(obj: unknown): obj is BackupFileEnvelope {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Partial<BackupFileEnvelope>;
  if (!candidate.data || typeof candidate.data !== 'object') return false;
  const d = candidate.data as Partial<BackupDataPayload>;

  return (
    Array.isArray(d.lessons) &&
    Array.isArray(d.papers) &&
    Array.isArray(d.scores) &&
    Array.isArray(d.focusSessions) &&
    Array.isArray(d.vaultItems) &&
    Array.isArray(d.errorLogs) &&
    typeof d.examDate === 'string' &&
    typeof d.adminPin === 'string'
  );
}

export function BackupModal({
  open,
  onClose,
  language,
  currentData,
  onRestore,
  onNotify,
}: BackupModalProps) {
  const t = TRANSLATIONS[language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingBackup, setPendingBackup] = useState<BackupFileEnvelope | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  if (!open) return null;

  const handleExport = () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const envelope: BackupFileEnvelope = {
      app: 'LankaAL Study Hub',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: currentData,
    };

    const blob = new Blob([JSON.stringify(envelope, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `LankaAL-Backup-${todayStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onNotify(t.backup.exportSuccessToast, 'success');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParseError(null);

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      if (!isValidBackupEnvelope(parsed)) {
        setPendingBackup(null);
        setParseError(t.backup.invalidFileError);
        return;
      }
      setPendingBackup(parsed);
    } catch {
      setPendingBackup(null);
      setParseError(t.backup.invalidFileError);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmRestore = () => {
    if (!pendingBackup) return;
    onRestore(pendingBackup.data);
    setPendingBackup(null);
    setParseError(null);
    onClose();
    onNotify(t.backup.restoreSuccessToast, 'success');
  };

  const handleClose = () => {
    setPendingBackup(null);
    setParseError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 my-8 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="backup-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              {t.backup.title}
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{t.backup.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.backup.cancelBtn}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmation Screen when a valid backup file is staged */}
        {pendingBackup ? (
          <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-start gap-2.5 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold">{t.backup.confirmTitle}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {t.backup.confirmSubtitle}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.exportedOnLabel}</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {pendingBackup.exportedAt.slice(0, 10)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.summaryLessons}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {pendingBackup.data.lessons.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.summaryPapers}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {pendingBackup.data.papers.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.summaryScores}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {pendingBackup.data.scores.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.summaryErrors}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {pendingBackup.data.errorLogs.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.summaryFocus}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {pendingBackup.data.focusSessions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t.backup.summaryVault}</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {pendingBackup.data.vaultItems.length}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {t.backup.cancelBtn}
              </button>
              <button
                type="button"
                onClick={handleConfirmRestore}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.backup.confirmRestoreBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5 pt-2 border-t border-slate-200 dark:border-slate-800">
            {/* Export Section */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.backup.exportTitle}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.backup.exportDesc}
              </p>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{t.backup.exportBtn}</span>
              </button>
            </div>

            {/* Import Section */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t.backup.importTitle}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.backup.importDesc}
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                aria-label={t.backup.chooseFileBtn}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{t.backup.chooseFileBtn}</span>
              </button>

              {parseError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {parseError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
