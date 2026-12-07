import { FormEvent, useEffect, useState } from 'react';
import { Save, UserCog, X } from 'lucide-react';
import { Language, StreamId, StudentProfile, UniversityCourse } from '../types';
import { STREAM_LABELS, TRANSLATIONS } from '../i18n';
import { SRI_LANKA_DISTRICTS } from '../data/zScoreData';

interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  profile: StudentProfile | null;
  currentStream: StreamId;
  currentDistrict: string;
  currentTargetZ: number;
  currentPinnedCourseId: string;
  courses: UniversityCourse[];
  onSaveProfile: (updates: {
    fullName: string;
    stream: StreamId;
    district: string;
    targetZ: number;
    pinnedCourseId: string;
  }) => void;
}

export function EditProfileModal({
  open,
  onClose,
  language,
  profile,
  currentStream,
  currentDistrict,
  currentTargetZ,
  currentPinnedCourseId,
  courses,
  onSaveProfile,
}: EditProfileModalProps) {
  const t = TRANSLATIONS[language];
  const a = t.auth;

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [stream, setStream] = useState<StreamId>(currentStream);
  const [district, setDistrict] = useState(currentDistrict);
  const [targetZ, setTargetZ] = useState(currentTargetZ);
  const [pinnedCourseId, setPinnedCourseId] = useState(currentPinnedCourseId);

  useEffect(() => {
    if (open && profile) {
      setFullName(profile.fullName);
      setStream(currentStream);
      setDistrict(currentDistrict);
      setTargetZ(currentTargetZ);
      setPinnedCourseId(currentPinnedCourseId);
    }
  }, [open, profile, currentStream, currentDistrict, currentTargetZ, currentPinnedCourseId]);

  if (!open || !profile) return null;

  const streamCourses = courses.filter((c) => c.stream === stream);
  const validPinnedCourseId = streamCourses.some((c) => c.id === pinnedCourseId)
    ? pinnedCourseId
    : (streamCourses[0]?.id ?? pinnedCourseId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    if (!cleanName) return;

    const boundedZ = Math.min(3.0, Math.max(-1.0, Math.round(targetZ * 100) / 100));
    onSaveProfile({
      fullName: cleanName,
      stream,
      district,
      targetZ: boundedZ,
      pinnedCourseId: validPinnedCourseId,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-profile-title"
    >
      <div className="w-full max-w-md my-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2
              id="edit-profile-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2"
            >
              <UserCog className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{a.editProfileTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {a.editProfileSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={a.closeBtn}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="edit-profile-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {a.fullNameLabel}
            </label>
            <input
              id="edit-profile-name"
              type="text"
              required
              maxLength={50}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="edit-profile-stream"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {a.streamLabel}
              </label>
              <select
                id="edit-profile-stream"
                value={stream}
                onChange={(e) => setStream(e.target.value as StreamId)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="physical">{STREAM_LABELS.physical[language]}</option>
                <option value="biological">{STREAM_LABELS.biological[language]}</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-profile-district"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {a.districtLabel}
              </label>
              <select
                id="edit-profile-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {SRI_LANKA_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {language === 'en' ? d.nameEn : d.nameSi}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-4">
              <label
                htmlFor="edit-profile-z"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {a.targetZLabel}
              </label>
              <input
                id="edit-profile-z"
                type="number"
                step="0.01"
                min="-1"
                max="3"
                value={targetZ}
                onChange={(e) => setTargetZ(Number(e.target.value) || 0)}
                className="w-full px-3 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="sm:col-span-8">
              <label
                htmlFor="edit-profile-course"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {a.pinnedCourseLabel}
              </label>
              <select
                id="edit-profile-course"
                value={validPinnedCourseId}
                onChange={(e) => setPinnedCourseId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {streamCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {language === 'en' ? c.nameEn : c.nameSi}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {a.cancelBtn}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{a.saveProfileBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
