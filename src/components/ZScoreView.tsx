import { Info, Pin, RotateCcw, CheckCircle2, TrendingUp, Target } from 'lucide-react';
import { Language, QuotaMode, ScoreEntry, StreamId, UniversityCourse } from '../types';
import { STREAM_LABELS, TRANSLATIONS } from '../i18n';
import {
  SRI_LANKA_DISTRICTS,
  estimateZScoreFromMarks,
  getEffectiveTargetZ,
} from '../data/zScoreData';

interface ZScoreViewProps {
  language: Language;
  stream: StreamId;
  onChangeStream: (stream: StreamId) => void;
  districtId: string;
  onChangeDistrict: (districtId: string) => void;
  quotaMode: QuotaMode;
  onChangeQuotaMode: (mode: QuotaMode) => void;
  targetZ: number;
  onChangeTargetZ: (z: number) => void;
  mockAvgMarks: number;
  onChangeMockAvgMarks: (marks: number) => void;
  scores: ScoreEntry[];
  courses: UniversityCourse[];
  onUpdateCourseCutoff: (courseId: string, newEffectiveZ: number) => void;
  onResetCourses: () => void;
  pinnedCourseId: string;
  onPinCourse: (courseId: string) => void;
}

export function ZScoreView({
  language,
  stream,
  onChangeStream,
  districtId,
  onChangeDistrict,
  quotaMode,
  onChangeQuotaMode,
  targetZ,
  onChangeTargetZ,
  mockAvgMarks,
  onChangeMockAvgMarks,
  scores,
  courses,
  onUpdateCourseCutoff,
  onResetCourses,
  pinnedCourseId,
  onPinCourse,
}: ZScoreViewProps) {
  const t = TRANSLATIONS[language];

  const trackedAvg =
    scores.length > 0
      ? Math.round((scores.reduce((sum, s) => sum + s.marks, 0) / scores.length) * 10) / 10
      : null;

  const suggestedZ = estimateZScoreFromMarks(mockAvgMarks);
  const suggestedLow = Math.max(-1.0, Math.round((suggestedZ - 0.1) * 100) / 100);
  const suggestedHigh = Math.min(3.0, Math.round((suggestedZ + 0.1) * 100) / 100);

  const streamCourses = courses.filter((c) => c.stream === stream);

  const formatSignedZ = (val: number) => {
    const rounded = Math.round(val * 100) / 100;
    return `${rounded >= 0 ? '+' : ''}${rounded.toFixed(2)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="max-w-3xl">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t.zscore.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.zscore.subtitle}</p>
      </div>

      {/* Non-intrusive Disclaimer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 px-4 py-3.5 flex items-start gap-3">
        <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {t.zscore.disclaimerTitle}:{' '}
          </span>
          <span>{t.zscore.disclaimerBody}</span>
        </div>
      </div>

      {/* Student Profile & Target Z-Score Controls */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
          {t.zscore.profileTitle}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Stream Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.zscore.streamLabel}
            </label>
            <div
              role="group"
              aria-label={t.zscore.streamLabel}
              className="grid grid-cols-2 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900"
            >
              {(['physical', 'biological'] as StreamId[]).map((sId) => {
                const active = stream === sId;
                return (
                  <button
                    key={sId}
                    type="button"
                    onClick={() => onChangeStream(sId)}
                    className={`px-2.5 py-2 text-xs font-semibold rounded-md transition-colors truncate ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {STREAM_LABELS[sId][language]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 25 Districts Selector */}
          <div className="space-y-2">
            <label
              htmlFor="zscore-district-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              {t.zscore.districtLabel}
            </label>
            <select
              id="zscore-district-select"
              value={districtId}
              onChange={(e) => onChangeDistrict(e.target.value)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {SRI_LANKA_DISTRICTS.map((dist) => (
                <option key={dist.id} value={dist.id}>
                  {language === 'en' ? dist.nameEn : `${dist.nameSi} (${dist.nameEn})`}
                </option>
              ))}
            </select>
          </div>

          {/* District Quota vs All-Island Merit Toggle */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.zscore.quotaModeLabel}
            </label>
            <div
              role="group"
              aria-label={t.zscore.quotaModeLabel}
              className="grid grid-cols-2 p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900"
            >
              {(
                [
                  { id: 'district', label: t.zscore.districtQuota },
                  { id: 'merit', label: t.zscore.meritQuota },
                ] as const
              ).map((mode) => {
                const active = quotaMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onChangeQuotaMode(mode.id)}
                    className={`px-2.5 py-2 text-xs font-semibold rounded-md transition-colors truncate ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Target Z-Score Slider + Past Paper Marks Auto-Suggester */}
        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="zscore-target-number"
                className="text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {t.zscore.targetZLabel}
              </label>
              <input
                id="zscore-target-number"
                type="number"
                min={-1.0}
                max={3.0}
                step={0.01}
                value={targetZ}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val)) {
                    onChangeTargetZ(Math.min(3.0, Math.max(-1.0, Math.round(val * 100) / 100)));
                  }
                }}
                className="w-24 px-3 py-1.5 text-right text-base font-bold font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <input
              type="range"
              min={-1.0}
              max={3.0}
              step={0.01}
              value={targetZ}
              aria-label={t.zscore.targetZLabel}
              onChange={(e) => onChangeTargetZ(parseFloat(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
              <span>-1.00</span>
              <span>0.00</span>
              <span>+1.00</span>
              <span>+2.00</span>
              <span>+3.00</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="zscore-marks-input"
                className="text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                {t.zscore.marksSuggestLabel}
              </label>
              {trackedAvg !== null && (
                <button
                  type="button"
                  onClick={() => onChangeMockAvgMarks(trackedAvg)}
                  className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline tabular-nums"
                >
                  {t.zscore.useLoggedAvgBtn} ({trackedAvg}%)
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                id="zscore-marks-input"
                type="number"
                min={0}
                max={100}
                step={0.5}
                value={mockAvgMarks}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (!Number.isNaN(val)) {
                    onChangeMockAvgMarks(Math.min(100, Math.max(0, val)));
                  }
                }}
                placeholder={t.zscore.marksSuggestPlaceholder}
                className="w-28 px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              <div className="flex-1 min-w-[160px] text-xs text-slate-600 dark:text-slate-300">
                <span className="text-slate-500 dark:text-slate-400">
                  {t.zscore.suggestedBandLabel}:{' '}
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {formatSignedZ(suggestedLow)} – {formatSignedZ(suggestedHigh)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onChangeTargetZ(suggestedZ)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
              >
                {t.zscore.applySuggestedBtn} ({formatSignedZ(suggestedZ)})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Degree Course Match & Gap Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {t.zscore.coursesTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.zscore.coursesSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onResetCourses}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.zscore.resetDefaultsBtn}</span>
          </button>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4 font-medium">{t.zscore.colCourse}</th>
                <th className="py-3 px-3 font-medium text-right whitespace-nowrap">
                  {t.zscore.colReferenceZ}
                </th>
                <th className="py-3 px-3 font-medium text-right whitespace-nowrap">
                  {t.zscore.colYourZ}
                </th>
                <th className="py-3 px-3 font-medium text-right whitespace-nowrap">
                  {t.zscore.colGap}
                </th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">{t.zscore.colStatus}</th>
                <th className="py-3 px-4 font-medium text-right whitespace-nowrap">
                  {t.zscore.colPin}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {streamCourses.map((course) => {
                const effectiveRef = getEffectiveTargetZ(course, districtId, quotaMode);
                const gap = Math.round((targetZ - effectiveRef) * 100) / 100;
                const isPinned = pinnedCourseId === course.id;

                const statusKind =
                  gap >= 0 ? 'on_track' : gap >= -0.25 ? 'close' : 'stretch';

                return (
                  <tr
                    key={course.id}
                    className={`transition-colors ${
                      isPinned
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-900/50'
                    }`}
                  >
                    <td className="py-3.5 px-4 min-w-[220px]">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {language === 'en' ? course.nameEn : course.nameSi}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {language === 'en' ? course.universitiesEn : course.universitiesSi}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <input
                        type="number"
                        min={-1.0}
                        max={3.0}
                        step={0.01}
                        aria-label={`${t.zscore.colReferenceZ} - ${course.nameEn}`}
                        value={effectiveRef}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!Number.isNaN(val)) {
                            onUpdateCourseCutoff(course.id, val);
                          }
                        }}
                        className="w-20 px-2 py-1 text-right text-xs font-mono tabular-nums font-semibold rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-300">
                      {formatSignedZ(targetZ)}
                    </td>

                    <td
                      className={`py-3.5 px-3 text-right font-mono tabular-nums text-xs font-bold ${
                        gap >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : gap >= -0.25
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {formatSignedZ(gap)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {statusKind === 'on_track' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.zscore.statusOnTrack}</span>
                        </span>
                      )}
                      {statusKind === 'close' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.zscore.statusClose}</span>
                        </span>
                      )}
                      {statusKind === 'stretch' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                          <Target className="w-3.5 h-3.5 shrink-0" />
                          <span>{t.zscore.statusStretch}</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onPinCourse(course.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          isPinned
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Pin className="w-3 h-3 shrink-0" />
                        <span>{isPinned ? t.zscore.pinnedBadge : t.zscore.pinBtn}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{t.zscore.editableHint}</span>
          {quotaMode === 'merit' && <span>{t.zscore.meritNote}</span>}
        </div>
      </section>
    </div>
  );
}
