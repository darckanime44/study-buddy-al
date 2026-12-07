import {
  ChallengeGoalType,
  FocusSession,
  Language,
  ScoreEntry,
  WeeklyChallengeConfig,
} from '../types';
import { TRANSLATIONS } from '../i18n';

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentWeekBounds(): { mondayKey: string; sundayKey: string } {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const mondayOffset = now.getDay() === 0 ? -6 : 1 - now.getDay();
  const monday = new Date(now);
  monday.setDate(monday.getDate() + mondayOffset);
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  return {
    mondayKey: toLocalDateKey(monday),
    sundayKey: toLocalDateKey(sunday),
  };
}

export function getDefaultTargetForGoalType(goalType: ChallengeGoalType): number {
  switch (goalType) {
    case 'target_score':
      return 75;
    case 'papers_completed':
      return 3;
    case 'focus_hours':
      return 12;
  }
}

export function getDefaultChallengeCta(
  goalType: ChallengeGoalType,
  targetValue: number,
  language: Language
): string {
  if (language === 'si') {
    switch (goalType) {
      case 'target_score':
        return `මේ සතියේ ${targetValue}+ ගමුද?`;
      case 'papers_completed':
        return `මේ සතියේ ප්‍රශ්න පත්‍ර ${targetValue}ක් කරමුද?`;
      case 'focus_hours':
        return `මේ සතියේ පැය ${targetValue}ක් පාඩම් කරමුද?`;
    }
  }
  switch (goalType) {
    case 'target_score':
      return `Let's hit ${targetValue}+ this week!`;
    case 'papers_completed':
      return `Let's finish ${targetValue} papers this week!`;
    case 'focus_hours':
      return `Let's log ${targetValue} study hours this week!`;
  }
}

export interface ChallengeProgressSummary {
  goalType: ChallengeGoalType;
  targetValue: number;
  currentValue: number;
  pct: number;
  goalMet: boolean;
  goalLabel: string;
  progressLabel: string;
  shortProgressLabel: string;
  ctaLine: string;
  weekPapersCount: number;
}

export function computeChallengeProgress(
  config: WeeklyChallengeConfig,
  scores: ScoreEntry[],
  focusSessions: FocusSession[],
  language: Language
): ChallengeProgressSummary {
  const t = TRANSLATIONS[language].challenge;
  const { mondayKey, sundayKey } = getCurrentWeekBounds();

  const weekScores = scores.filter((s) => s.date >= mondayKey && s.date <= sundayKey);

  let weekMinutes = 0;
  for (const session of focusSessions) {
    const parsed = new Date(session.completedAt);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = toLocalDateKey(parsed);
    if (key >= mondayKey && key <= sundayKey) {
      weekMinutes += session.durationMinutes;
    }
  }
  const weekHours = Math.round((weekMinutes / 60) * 10) / 10;

  const targetValue = Math.max(1, config.targetValue);
  let currentValue = 0;
  let goalLabel = '';
  let progressLabel = '';
  let shortProgressLabel = '';

  if (config.goalType === 'target_score') {
    currentValue =
      weekScores.length > 0 ? Math.max(...weekScores.map((s) => s.marks)) : 0;
    goalLabel =
      language === 'si' ? `${t.marksUnit} ${targetValue}+` : `${targetValue}+ ${t.marksUnit}`;
    progressLabel = `${currentValue} / ${targetValue} ${t.marksUnit}`;
    shortProgressLabel = `${currentValue} ${t.marksUnit}`;
  } else if (config.goalType === 'papers_completed') {
    currentValue = weekScores.length;
    goalLabel = `${targetValue} ${t.papersUnit}`;
    progressLabel = `${currentValue} / ${targetValue} ${t.papersUnit}`;
    shortProgressLabel = `${currentValue} / ${targetValue} ${t.papersUnit}`;
  } else {
    currentValue = weekHours;
    goalLabel = `${targetValue} ${t.hoursUnit}`;
    progressLabel = `${currentValue} / ${targetValue} ${t.hoursUnit}`;
    shortProgressLabel = `${currentValue} / ${targetValue} ${t.hoursUnit}`;
  }

  const pct = Math.min(100, Math.round((currentValue / targetValue) * 100));
  const goalMet = currentValue >= targetValue;
  const ctaLine =
    config.ctaText.trim() || getDefaultChallengeCta(config.goalType, targetValue, language);

  return {
    goalType: config.goalType,
    targetValue,
    currentValue,
    pct,
    goalMet,
    goalLabel,
    progressLabel,
    shortProgressLabel,
    ctaLine,
    weekPapersCount: weekScores.length,
  };
}
