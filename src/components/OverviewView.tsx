import { useState, useMemo, FormEvent } from 'react';
import {
  BarChart2,
  BookMarked,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  GraduationCap,
  Plus,
  RotateCcw,
  Share2,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  ActiveTab,
  FocusSession,
  Language,
  LessonItem,
  QuotaMode,
  ScoreEntry,
  StreamId,
  StudyBuddyEntry,
  SubjectId,
  UniversityCourse,
  WeeklyChallengeConfig,
} from '../types';
import { STREAM_LABELS, STREAM_SUBJECTS, SUBJECT_LABELS, TRANSLATIONS } from '../i18n';
import { SRI_LANKA_DISTRICTS, getEffectiveTargetZ } from '../data/zScoreData';
import { ShareProgressModal } from './ShareProgressModal';
import { StudyBuddyChallengeCard } from './StudyBuddyChallengeCard';
import { computeChallengeProgress } from '../utils/challengeUtils';

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, delta: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + delta);
  return next;
}

interface OverviewViewProps {
  language: Language;
  stream: StreamId;
  onChangeStream: (stream: StreamId) => void;
  electiveByStream: Record<StreamId, SubjectId>;
  onChangeElective: (stream: StreamId, subject: SubjectId) => void;
  examDate: string;
  onChangeExamDate: (date: string) => void;
  lessons: LessonItem[];
  onToggleLesson: (id: string) => void;
  onAddLesson: (subjectId: SubjectId, title: string) => void;
  onDeleteLesson: (id: string) => void;
  onResetSubject: (subjectId: SubjectId) => void;
  focusSessions: FocusSession[];
  scores: ScoreEntry[];
  zScoreTarget: number;
  zScoreDistrict: string;
  zScoreQuotaMode: QuotaMode;
  zScoreCourses: UniversityCourse[];
  pinnedCourseId: string;
  weeklyChallenge: WeeklyChallengeConfig;
  onChangeWeeklyChallenge: (next: WeeklyChallengeConfig) => void;
  studyBuddy: StudyBuddyEntry | null;
  onChangeStudyBuddy: (next: StudyBuddyEntry | null) => void;
  storagePrefix?: string;
  onNavigate: (tab: ActiveTab) => void;
}

export function OverviewView({
  language,
  stream,
  onChangeStream,
  electiveByStream,
  onChangeElective,
  examDate,
  onChangeExamDate,
  lessons,
  onToggleLesson,
  onAddLesson,
  onDeleteLesson,
  onResetSubject,
  focusSessions,
  scores,
  zScoreTarget,
  zScoreDistrict,
  zScoreQuotaMode,
  zScoreCourses,
  pinnedCourseId,
  weeklyChallenge,
  onChangeWeeklyChallenge,
  studyBuddy,
  onChangeStudyBuddy,
  storagePrefix = 'lanka_al',
  onNavigate,
}: OverviewViewProps) {
  const t = TRANSLATIONS[language];
  const streamConfig = STREAM_SUBJECTS[stream];
  const activeElective = electiveByStream[stream];
  const activeSubjects: SubjectId[] = [...streamConfig.core, activeElective];

  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(activeSubjects[0]);
  const [newLessonText, setNewLessonText] = useState('');
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [challengeLaunchNonce, setChallengeLaunchNonce] = useState(0);

  // Keep selectedSubject valid when stream or elective changes
  const currentSubject: SubjectId = activeSubjects.includes(selectedSubject)
    ? selectedSubject
    : activeSubjects[0];

  // Exam countdown math
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(examDate + 'T00:00:00');
  const diffMs = target.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  // Overall syllabus mastery across the 3 active subjects
  const streamLessons = lessons.filter((l) => activeSubjects.includes(l.subjectId));
  const completedStreamLessons = streamLessons.filter((l) => l.completed).length;
  const overallCompletion =
    streamLessons.length > 0 ? Math.round((completedStreamLessons / streamLessons.length) * 100) : 0;

  // Total focus minutes
  const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  // Study streak calculation (consecutive days with >= 1 focus session)
  const streakStats = useMemo(() => {
    const minutesByDay = new Map<string, number>();
    for (const session of focusSessions) {
      const parsed = new Date(session.completedAt);
      if (Number.isNaN(parsed.getTime())) continue;
      const key = toLocalDateKey(parsed);
      minutesByDay.set(key, (minutesByDay.get(key) ?? 0) + session.durationMinutes);
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const todayKey = toLocalDateKey(now);
    const yesterdayDate = addDays(now, -1);
    const yesterdayKey = toLocalDateKey(yesterdayDate);

    const studiedToday = minutesByDay.has(todayKey);
    let currentStreak = 0;
    let cursor: Date | null = studiedToday
      ? now
      : minutesByDay.has(yesterdayKey)
        ? yesterdayDate
        : null;

    while (cursor && minutesByDay.has(toLocalDateKey(cursor))) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }

    const sortedKeys = Array.from(minutesByDay.keys()).sort();
    let longestStreak = 0;
    let running = 0;
    let prevDate: Date | null = null;

    for (const key of sortedKeys) {
      const currentDate = new Date(`${key}T00:00:00`);
      if (prevDate) {
        const diffDays = Math.round((currentDate.getTime() - prevDate.getTime()) / 86400000);
        running = diffDays === 1 ? running + 1 : 1;
      } else {
        running = 1;
      }
      if (running > longestStreak) longestStreak = running;
      prevDate = currentDate;
    }

    const last7Days = Array.from({ length: 7 }, (_, idx) => {
      const d = addDays(now, idx - 6);
      const key = toLocalDateKey(d);
      const mins = minutesByDay.get(key) ?? 0;
      const weekday = d.toLocaleDateString(language === 'si' ? 'si-LK' : 'en-US', {
        weekday: 'short',
      });
      return {
        key,
        dayNumber: d.getDate(),
        weekday,
        minutes: mins,
        active: mins > 0,
        isToday: key === todayKey,
      };
    });

    const currentWeekMondayOffset = now.getDay() === 0 ? -6 : 1 - now.getDay();
    const monday = addDays(now, currentWeekMondayOffset);
    const weeklyHoursData = Array.from({ length: 7 }, (_, idx) => {
      const d = addDays(monday, idx);
      const key = toLocalDateKey(d);
      const mins = minutesByDay.get(key) ?? 0;
      const hours = Math.round((mins / 60) * 100) / 100;
      const weekday = d.toLocaleDateString(language === 'si' ? 'si-LK' : 'en-US', {
        weekday: 'short',
      });
      return {
        key,
        label: `${weekday} ${d.getDate()}`,
        weekday,
        hours,
        minutes: mins,
        isToday: key === todayKey,
      };
    });

    const weekTotalMinutes = weeklyHoursData.reduce((sum, item) => sum + item.minutes, 0);
    const weekTotalHours = Math.round((weekTotalMinutes / 60) * 100) / 100;
    const peakDay = weeklyHoursData.reduce<(typeof weeklyHoursData)[number] | null>(
      (best, item) => {
        if (item.minutes === 0) return best;
        if (!best || item.minutes > best.minutes) return item;
        return best;
      },
      null
    );

    return {
      currentStreak,
      longestStreak,
      studiedToday,
      last7Days,
      weeklyHoursData,
      weekTotalHours,
      peakDay,
    };
  }, [focusSessions, language]);

  // Average & most recent past paper score
  const avgScore =
    scores.length > 0
      ? Math.round((scores.reduce((sum, s) => sum + s.marks, 0) / scores.length) * 10) / 10
      : null;

  const recentScore = useMemo(() => {
    if (scores.length === 0) return null;
    const sorted = [...scores].sort((a, b) => {
      const timeA = new Date(a.date).getTime();
      const timeB = new Date(b.date).getTime();
      return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
    });
    return sorted[0]?.marks ?? null;
  }, [scores]);

  const dreamCourseInfo = useMemo(() => {
    const streamCourses = zScoreCourses.filter((c) => c.stream === stream);
    const dreamCourse = streamCourses.find((c) => c.id === pinnedCourseId) ?? streamCourses[0];
    if (!dreamCourse) return null;

    const effectiveTarget = getEffectiveTargetZ(dreamCourse, zScoreDistrict, zScoreQuotaMode);
    const gap = Math.round((zScoreTarget - effectiveTarget) * 100) / 100;
    const statusKind = gap >= 0 ? 'on_track' : gap >= -0.25 ? 'close' : 'stretch';
    const districtObj = SRI_LANKA_DISTRICTS.find((d) => d.id === zScoreDistrict);
    const districtLabel = districtObj
      ? language === 'en'
        ? districtObj.nameEn
        : districtObj.nameSi
      : zScoreDistrict;

    return {
      dreamCourse,
      effectiveTarget,
      gap,
      statusKind,
      districtLabel,
    };
  }, [zScoreCourses, stream, pinnedCourseId, zScoreDistrict, zScoreQuotaMode, zScoreTarget, language]);

  const challengeSummary = useMemo(
    () => computeChallengeProgress(weeklyChallenge, scores, focusSessions, language),
    [weeklyChallenge, scores, focusSessions, language]
  );

  const subjectLessons = lessons.filter((l) => l.subjectId === currentSubject);
  const subjectCompletedCount = subjectLessons.filter((l) => l.completed).length;
  const subjectPct =
    subjectLessons.length > 0 ? Math.round((subjectCompletedCount / subjectLessons.length) * 100) : 0;

  const handleAddLesson = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newLessonText.trim();
    if (!trimmed) return;
    onAddLesson(currentSubject, trimmed);
    setNewLessonText('');
  };

  return (
    <div className="space-y-8">
      {/* Hero / Exam Countdown Banner */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 tracking-wide">
              {t.overview.eyebrow}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              {t.overview.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.overview.heroSubtitle}
            </p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-end gap-3 pt-2 lg:pt-0">
            <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                {t.overview.examDateLabel}
              </span>
              <input
                type="date"
                value={examDate}
                onChange={(e) => {
                  if (e.target.value) onChangeExamDate(e.target.value);
                }}
                className="px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </label>

            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>{t.overview.shareProgressBtn}</span>
            </button>
          </div>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.overview.kpiDays}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {daysRemaining > 0 ? daysRemaining : 0}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {daysRemaining > 0 ? t.overview.daysLeftUnit : t.overview.examPassed}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.overview.kpiSyllabus}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {overallCompletion}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {completedStreamLessons} / {streamLessons.length} {t.overview.lessonsCount}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.overview.kpiFocus}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {totalFocusMinutes}
              <span className="ml-1 text-sm font-normal text-slate-500 dark:text-slate-400">
                {t.overview.minutesUnit}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {focusSessions.length} {language === 'en' ? 'sessions logged' : 'අධ්‍යයන වාර'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.overview.kpiAverage}
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {avgScore !== null ? `${avgScore}%` : '—'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {avgScore !== null
                ? `${scores.length} ${language === 'en' ? 'papers graded' : 'ප්‍රශ්න පත්‍ර'}`
                : t.overview.kpiNoScores}
            </p>
          </div>
        </div>
      </section>

      {/* Pinned Dream Course Card (Motivation Widget) */}
      {dreamCourseInfo && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                  <GraduationCap className="w-4 h-4" />
                  {t.overview.dreamCourseLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {zScoreQuotaMode === 'merit'
                    ? t.zscore.meritQuota
                    : `${dreamCourseInfo.districtLabel} · ${t.zscore.districtQuota}`}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                {language === 'en'
                  ? dreamCourseInfo.dreamCourse.nameEn
                  : dreamCourseInfo.dreamCourse.nameSi}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'en'
                  ? dreamCourseInfo.dreamCourse.universitiesEn
                  : dreamCourseInfo.dreamCourse.universitiesSi}
              </p>
            </div>

            {/* Target vs Current Z-Score Metrics */}
            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.overview.dreamTargetZ}
                </p>
                <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {dreamCourseInfo.effectiveTarget >= 0
                    ? `+${dreamCourseInfo.effectiveTarget.toFixed(2)}`
                    : dreamCourseInfo.effectiveTarget.toFixed(2)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.overview.dreamCurrentZ}
                </p>
                <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {zScoreTarget >= 0 ? `+${zScoreTarget.toFixed(2)}` : zScoreTarget.toFixed(2)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.overview.dreamGapLabel}
                </p>
                <p
                  className={`mt-1 text-xl font-bold font-mono tabular-nums ${
                    dreamCourseInfo.gap >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : dreamCourseInfo.gap >= -0.25
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {dreamCourseInfo.gap >= 0
                    ? `+${dreamCourseInfo.gap.toFixed(2)}`
                    : dreamCourseInfo.gap.toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              {dreamCourseInfo.statusKind === 'on_track' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.zscore.statusOnTrack}</span>
                </span>
              )}
              {dreamCourseInfo.statusKind === 'close' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  <span>{t.zscore.statusClose}</span>
                </span>
              )}
              {dreamCourseInfo.statusKind === 'stretch' && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <Target className="w-4 h-4 shrink-0" />
                  <span>{t.zscore.statusStretch}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('practice')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{t.overview.dreamStartTimer}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('error_log')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>{t.overview.dreamReviewErrors}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('zscore')}
                className="px-2.5 py-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                {t.overview.dreamEditTarget}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Study Streak Tracker */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Flame
                className={`w-5 h-5 shrink-0 ${
                  streakStats.currentStreak > 0
                    ? 'text-amber-500 dark:text-amber-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                {t.overview.streakTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.streakSubtitle}
            </p>
            <div className="pt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {streakStats.currentStreak}{' '}
                <span className="text-base font-semibold font-sans text-slate-600 dark:text-slate-300">
                  {streakStats.currentStreak === 1
                    ? t.overview.streakDaySingular
                    : t.overview.streakDaysPlural}
                </span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {t.overview.streakBestLabel}: {streakStats.longestStreak}{' '}
                {streakStats.longestStreak === 1
                  ? t.overview.streakDaySingular
                  : t.overview.streakDaysPlural}
              </span>
            </div>
            <p
              className={`text-xs font-medium pt-0.5 ${
                streakStats.studiedToday
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : streakStats.currentStreak > 0
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {streakStats.studiedToday
                ? t.overview.streakActiveToday
                : streakStats.currentStreak > 0
                  ? t.overview.streakExtendToday
                  : t.overview.streakStartPrompt}
            </p>
          </div>

          <div className="space-y-2 shrink-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.overview.streakLast7Days}
            </p>
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {streakStats.last7Days.map((day) => {
                const statusText = day.active
                  ? `${day.minutes} ${t.overview.minutesUnit} · ${t.overview.streakLoggedLabel}`
                  : t.overview.streakNoLogLabel;
                return (
                  <div
                    key={day.key}
                    title={`${day.key} — ${statusText}`}
                    aria-label={`${day.key}: ${statusText}`}
                    className={`flex flex-col items-center justify-center px-1 sm:px-2.5 py-2 sm:py-2.5 rounded-lg border text-center transition-colors ${
                      day.active
                        ? 'border-emerald-600/50 dark:border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : day.isToday
                          ? 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    <span className="text-[10px] sm:text-[11px] font-medium leading-none truncate max-w-full">
                      {day.weekday}
                    </span>
                    <span className="mt-1.5 text-xs font-mono tabular-nums font-semibold leading-none">
                      {day.dayNumber}
                    </span>
                    <span className="mt-1.5 text-[10px] font-mono tabular-nums leading-none">
                      {day.active ? `${day.minutes}m` : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Study Hours Chart (Recharts) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
                {t.overview.weeklyChartTitle}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.overview.weeklyChartSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {t.overview.weeklyTotalLabel}:{' '}
              </span>
              <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {streakStats.weekTotalHours} {t.overview.hoursUnit}
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400">
                {t.overview.weeklyPeakLabel}:{' '}
              </span>
              <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                {streakStats.peakDay
                  ? `${streakStats.peakDay.weekday} (${streakStats.peakDay.hours} ${t.overview.hoursUnit})`
                  : t.overview.weeklyNoPeak}
              </span>
            </div>
          </div>
        </div>

        <div className="h-60 w-full text-slate-500 dark:text-slate-400">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={streakStats.weeklyHoursData}
              margin={{ top: 10, right: 8, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                strokeOpacity={0.18}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'currentColor', fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={true}
                tick={{ fill: 'currentColor', fontSize: 12 }}
                tickFormatter={(val: number) => `${val}h`}
              />
              <Tooltip
                cursor={{ fill: 'currentColor', opacity: 0.06 }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const item = payload[0].payload as (typeof streakStats.weeklyHoursData)[number];
                  return (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-sm">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.label}
                      </p>
                      <p className="mt-1 font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {item.hours} {t.overview.hoursUnit} ({item.minutes}{' '}
                        {t.overview.minutesUnit})
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {streakStats.weeklyHoursData.map((entry) => {
                  const isPeak =
                    streakStats.peakDay !== null && entry.key === streakStats.peakDay.key;
                  const fillColor =
                    entry.hours === 0
                      ? '#334155'
                      : isPeak
                        ? '#10B981'
                        : '#059669';
                  return (
                    <Cell
                      key={entry.key}
                      fill={fillColor}
                      fillOpacity={entry.hours === 0 ? 0.2 : isPeak ? 1 : 0.72}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Study Buddy Challenge */}
      <StudyBuddyChallengeCard
        language={language}
        stream={stream}
        scores={scores}
        focusSessions={focusSessions}
        challengeConfig={weeklyChallenge}
        onChangeChallengeConfig={onChangeWeeklyChallenge}
        studyBuddy={studyBuddy}
        onChangeStudyBuddy={onChangeStudyBuddy}
        onOpenChallengeShare={() => {
          setChallengeLaunchNonce((n) => n + 1);
          setShareModalOpen(true);
        }}
      />

      {/* Stream & Subject Switcher + Progress Overview */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              {t.overview.streamTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {STREAM_LABELS[stream][language]} · {activeSubjects.map((s) => SUBJECT_LABELS[s][language]).join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Stream Segmented Switcher */}
            <div
              role="group"
              aria-label="Academic Stream"
              className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900"
            >
              {(['physical', 'biological'] as StreamId[]).map((sId) => {
                const isActive = stream === sId;
                return (
                  <button
                    key={sId}
                    type="button"
                    onClick={() => onChangeStream(sId)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {STREAM_LABELS[sId][language]}
                  </button>
                );
              })}
            </div>

            {/* 3rd Elective Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {t.overview.thirdSubjectLabel}:
              </span>
              <div className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                {streamConfig.electiveOptions.map((opt) => {
                  const isActive = activeElective === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onChangeElective(stream, opt);
                        setSelectedSubject(opt);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {language === 'en' ? SUBJECT_LABELS[opt].shortEn : SUBJECT_LABELS[opt].si}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Active Subject Progress Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {activeSubjects.map((subId) => {
            const subLessons = lessons.filter((l) => l.subjectId === subId);
            const subDone = subLessons.filter((l) => l.completed).length;
            const pct = subLessons.length > 0 ? Math.round((subDone / subLessons.length) * 100) : 0;
            const isSelected = currentSubject === subId;

            return (
              <button
                key={subId}
                type="button"
                onClick={() => setSelectedSubject(subId)}
                className={`text-left p-4 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isSelected
                    ? 'border-emerald-600/60 dark:border-emerald-500/60 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {SUBJECT_LABELS[subId][language]}
                  </span>
                  <span className="text-sm font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 shrink-0">
                    {pct}%
                  </span>
                </div>
                <div className="mt-3 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-500 transition-[width] duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {subDone} / {subLessons.length} {t.overview.completedLabel}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Subject Lesson Checklist */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {SUBJECT_LABELS[currentSubject][language]} — {t.overview.syllabusTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.overview.syllabusSubtitle} ({subjectPct}%)
              </p>
            </div>

            <button
              type="button"
              onClick={() => onResetSubject(currentSubject)}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.overview.resetSubjectBtn}</span>
            </button>
          </div>

          <form onSubmit={handleAddLesson} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newLessonText}
              onChange={(e) => setNewLessonText(e.target.value)}
              placeholder={t.overview.addLessonPlaceholder}
              className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.overview.addLessonBtn}</span>
            </button>
          </form>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {subjectLessons.map((lesson) => {
              const label = language === 'en' ? lesson.titleEn : lesson.titleSi;
              return (
                <li
                  key={lesson.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#0F1523] hover:bg-slate-50 dark:hover:bg-slate-900/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onToggleLesson(lesson.id)}
                    className="flex-1 flex items-center gap-3 text-left min-w-0 focus-visible:outline-none"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        lesson.completed
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-transparent'
                      }`}
                    >
                      {lesson.completed && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                      {lesson.unitNumber}
                    </span>
                    <span
                      className={`text-sm truncate ${
                        lesson.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {label}
                    </span>
                  </button>

                  {lesson.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteLesson(lesson.id)}
                      aria-label={t.overview.deleteCustom}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <ShareProgressModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        language={language}
        stream={stream}
        syllabusPct={overallCompletion}
        completedUnits={completedStreamLessons}
        totalUnits={streamLessons.length}
        avgScore={avgScore}
        recentScore={recentScore}
        currentStreak={streakStats.currentStreak}
        totalFocusMinutes={totalFocusMinutes}
        daysRemaining={daysRemaining > 0 ? daysRemaining : 0}
        dreamCourseName={
          dreamCourseInfo
            ? language === 'en'
              ? dreamCourseInfo.dreamCourse.nameEn
              : dreamCourseInfo.dreamCourse.nameSi
            : null
        }
        dreamTargetZ={dreamCourseInfo ? dreamCourseInfo.effectiveTarget : null}
        challengeSummary={challengeSummary}
        onUpdateChallengeCta={(nextCta) =>
          onChangeWeeklyChallenge({ ...weeklyChallenge, ctaText: nextCta })
        }
        challengeLaunchNonce={challengeLaunchNonce}
        storagePrefix={storagePrefix}
      />
    </div>
  );
}
