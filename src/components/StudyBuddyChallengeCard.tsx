import { FormEvent, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  HeartHandshake,
  Share2,
  Sparkles,
  Target,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  ChallengeGoalType,
  FocusSession,
  Language,
  ScoreEntry,
  StreamId,
  StudyBuddyEntry,
  WeeklyChallengeConfig,
} from '../types';
import { STREAM_LABELS, TRANSLATIONS } from '../i18n';
import {
  computeChallengeProgress,
  getDefaultChallengeCta,
  getDefaultTargetForGoalType,
} from '../utils/challengeUtils';

interface StudyBuddyChallengeCardProps {
  language: Language;
  stream: StreamId;
  scores: ScoreEntry[];
  focusSessions: FocusSession[];
  challengeConfig: WeeklyChallengeConfig;
  onChangeChallengeConfig: (next: WeeklyChallengeConfig) => void;
  studyBuddy: StudyBuddyEntry | null;
  onChangeStudyBuddy: (next: StudyBuddyEntry | null) => void;
  onOpenChallengeShare: () => void;
}

export function StudyBuddyChallengeCard({
  language,
  stream,
  scores,
  focusSessions,
  challengeConfig,
  onChangeChallengeConfig,
  studyBuddy,
  onChangeStudyBuddy,
  onOpenChallengeShare,
}: StudyBuddyChallengeCardProps) {
  const t = TRANSLATIONS[language];
  const ch = t.challenge;

  const summary = computeChallengeProgress(challengeConfig, scores, focusSessions, language);
  const [inviteCopied, setInviteCopied] = useState(false);

  const [editingBuddy, setEditingBuddy] = useState(false);
  const [buddyName, setBuddyName] = useState(studyBuddy?.name ?? '');
  const [buddyTarget, setBuddyTarget] = useState(studyBuddy?.targetLabel ?? '');
  const [buddyProgress, setBuddyProgress] = useState(studyBuddy?.progressLabel ?? '');

  const handleSelectGoalType = (goalType: ChallengeGoalType) => {
    const nextTarget = getDefaultTargetForGoalType(goalType);
    const prevAutoEn = getDefaultChallengeCta(
      challengeConfig.goalType,
      challengeConfig.targetValue,
      'en'
    );
    const prevAutoSi = getDefaultChallengeCta(
      challengeConfig.goalType,
      challengeConfig.targetValue,
      'si'
    );
    const trimmed = challengeConfig.ctaText.trim();
    const isUsingAuto = !trimmed || trimmed === prevAutoEn || trimmed === prevAutoSi;

    onChangeChallengeConfig({
      goalType,
      targetValue: nextTarget,
      ctaText: isUsingAuto ? getDefaultChallengeCta(goalType, nextTarget, language) : challengeConfig.ctaText,
    });
  };

  const handleTargetValueChange = (raw: string) => {
    const parsed = Number(raw);
    const clamped =
      challengeConfig.goalType === 'target_score'
        ? Math.min(100, Math.max(1, Number.isNaN(parsed) ? 1 : Math.round(parsed)))
        : Math.min(200, Math.max(1, Number.isNaN(parsed) ? 1 : Math.round(parsed)));

    const prevAutoEn = getDefaultChallengeCta(
      challengeConfig.goalType,
      challengeConfig.targetValue,
      'en'
    );
    const prevAutoSi = getDefaultChallengeCta(
      challengeConfig.goalType,
      challengeConfig.targetValue,
      'si'
    );
    const trimmed = challengeConfig.ctaText.trim();
    const isUsingAuto = !trimmed || trimmed === prevAutoEn || trimmed === prevAutoSi;

    onChangeChallengeConfig({
      ...challengeConfig,
      targetValue: clamped,
      ctaText: isUsingAuto
        ? getDefaultChallengeCta(challengeConfig.goalType, clamped, language)
        : challengeConfig.ctaText,
    });
  };

  const handleAutoFillCta = () => {
    onChangeChallengeConfig({
      ...challengeConfig,
      ctaText: getDefaultChallengeCta(
        challengeConfig.goalType,
        challengeConfig.targetValue,
        language
      ),
    });
  };

  const handleCopyInvite = async () => {
    const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
    const streamName = STREAM_LABELS[stream][language];
    const lines = [
      `${ch.inviteTemplateHeading} (${streamName})`,
      `${ch.targetValueLabel}: ${summary.goalLabel}`,
      `${ch.yourProgressTitle}: ${summary.progressLabel}`,
      `"${summary.ctaLine}"`,
      appUrl ? `${ch.inviteTemplateJoin} ${appUrl}` : null,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2200);
    } catch {
      // Ignore if clipboard permission denied
    }
  };

  const openBuddyForm = () => {
    setBuddyName(studyBuddy?.name ?? '');
    setBuddyTarget(studyBuddy?.targetLabel ?? '');
    setBuddyProgress(studyBuddy?.progressLabel ?? '');
    setEditingBuddy(true);
  };

  const handleSaveBuddy = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = buddyName.trim();
    const cleanTarget = buddyTarget.trim();
    const cleanProgress = buddyProgress.trim();
    if (!cleanName || !cleanTarget) return;

    onChangeStudyBuddy({
      name: cleanName,
      targetLabel: cleanTarget,
      progressLabel: cleanProgress || '—',
      updatedAt: new Date().toISOString(),
    });
    setEditingBuddy(false);
  };

  const goalTypeOptions: { id: ChallengeGoalType; label: string; min: number; max: number }[] = [
    { id: 'target_score', label: ch.typeTargetScore, min: 1, max: 100 },
    { id: 'papers_completed', label: ch.typePapersCompleted, min: 1, max: 50 },
    { id: 'focus_hours', label: ch.typeFocusHours, min: 1, max: 100 },
  ];

  const activeOption =
    goalTypeOptions.find((o) => o.id === challengeConfig.goalType) ?? goalTypeOptions[0];

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-50">
              {ch.title}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{ch.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {inviteCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{ch.inviteCopiedBtn}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>{ch.copyInviteBtn}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenChallengeShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>{ch.shareChallengeCardBtn}</span>
          </button>
        </div>
      </div>

      {/* 2-Column Layout: Weekly Challenge Goal Builder + Side-by-Side Buddy Check-In */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Weekly Goal Builder & Auto-Tracked Progress */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-5">
          {/* Goal Type Segmented Control */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {ch.goalTypeLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {goalTypeOptions.map((opt) => {
                const active = challengeConfig.goalType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectGoalType(opt.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Value + Friendly CTA */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <div className="sm:col-span-4">
              <label
                htmlFor="challenge-target-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                {ch.targetValueLabel}
              </label>
              <div className="relative">
                <input
                  id="challenge-target-input"
                  type="number"
                  min={activeOption.min}
                  max={activeOption.max}
                  value={challengeConfig.targetValue}
                  onChange={(e) => handleTargetValueChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  {challengeConfig.goalType === 'target_score'
                    ? ch.marksUnit
                    : challengeConfig.goalType === 'papers_completed'
                      ? ch.papersUnit
                      : ch.hoursUnit}
                </span>
              </div>
            </div>

            <div className="sm:col-span-8">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="challenge-cta-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 truncate"
                >
                  {ch.ctaLabel}
                </label>
                <button
                  type="button"
                  onClick={handleAutoFillCta}
                  className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                >
                  {ch.resetCtaBtn}
                </button>
              </div>
              <input
                id="challenge-cta-input"
                type="text"
                maxLength={85}
                value={challengeConfig.ctaText}
                onChange={(e) =>
                  onChangeChallengeConfig({ ...challengeConfig, ctaText: e.target.value })
                }
                placeholder={ch.ctaPlaceholder}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Live Weekly Progress Bar */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {ch.yourProgressTitle}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">{ch.thisWeekLabel}</span>
              </div>

              <div className="flex items-center gap-2">
                {summary.goalMet ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{ch.goalMetBadge}</span>
                  </span>
                ) : (
                  <span className="text-xs font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                    {summary.progressLabel}
                  </span>
                )}
              </div>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                style={{ width: `${summary.pct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>“{summary.ctaLine}”</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                {summary.pct}%
                {challengeConfig.goalType === 'target_score' && summary.weekPapersCount === 0
                  ? ` · ${ch.weekNoPapersHint}`
                  : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Side-by-Side Study Buddy Motivation Check-In */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{ch.buddyCardTitle}</span>
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {ch.buddyCardSubtitle}
              </p>
            </div>

            {!editingBuddy && studyBuddy && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={openBuddyForm}
                  aria-label={ch.editBuddyBtn}
                  className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeStudyBuddy(null)}
                  aria-label={ch.clearBuddyBtn}
                  className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {editingBuddy ? (
            <form onSubmit={handleSaveBuddy} className="space-y-3">
              <div>
                <label
                  htmlFor="buddy-name-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  {ch.buddyNameLabel}
                </label>
                <input
                  id="buddy-name-input"
                  type="text"
                  required
                  maxLength={32}
                  value={buddyName}
                  onChange={(e) => setBuddyName(e.target.value)}
                  placeholder={ch.buddyNamePlaceholder}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="buddy-target-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  {ch.buddyTargetLabel}
                </label>
                <input
                  id="buddy-target-input"
                  type="text"
                  required
                  maxLength={36}
                  value={buddyTarget}
                  onChange={(e) => setBuddyTarget(e.target.value)}
                  placeholder={ch.buddyTargetPlaceholder}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="buddy-progress-input"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  {ch.buddyProgressLabel}
                </label>
                <input
                  id="buddy-progress-input"
                  type="text"
                  maxLength={36}
                  value={buddyProgress}
                  onChange={(e) => setBuddyProgress(e.target.value)}
                  placeholder={ch.buddyProgressPlaceholder}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
                >
                  {ch.saveBuddyBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBuddy(false)}
                  className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  {ch.cancelBtn}
                </button>
              </div>
            </form>
          ) : studyBuddy ? (
            <div className="space-y-3">
              {/* Calm Side-by-Side Comparison Grid (Zero Leaderboard Pressure) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-emerald-600/30 dark:border-emerald-500/30 bg-white dark:bg-slate-900 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {ch.youLabel}
                  </p>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ch.targetShort}
                    </p>
                    <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                      {summary.goalLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ch.progressShort}
                    </p>
                    <p className="text-xs font-semibold font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {summary.shortProgressLabel}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                    {studyBuddy.name}
                  </p>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ch.targetShort}
                    </p>
                    <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50 truncate">
                      {studyBuddy.targetLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {ch.progressShort}
                    </p>
                    <p className="text-xs font-semibold font-mono tabular-nums text-slate-700 dark:text-slate-200 truncate">
                      {studyBuddy.progressLabel}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {ch.buddyEncouragement}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 p-4 space-y-3">
              <div className="flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>{ch.buddyEmptyHint}</span>
              </div>
              <button
                type="button"
                onClick={openBuddyForm}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-emerald-600/40 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{ch.logBuddyBtn}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
