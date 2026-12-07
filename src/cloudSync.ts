import { supabase, isSupabaseConfigured } from './lib/supabase';
import {
  ErrorLogEntry,
  LessonItem,
  StreamId,
  StudentProfile,
  WeeklyChallengeConfig,
} from '../types';

export interface CloudStudyPayload {
  profile: Record<string, unknown>;
  syllabus_progress: Record<string, unknown>;
  error_logs: ErrorLogEntry[];
  challenges: Record<string, unknown>;
  updated_at?: string;
}

export interface BuildCloudPayloadInput {
  activeUser: StudentProfile | null;
  stream: StreamId;
  zScoreDistrict: string;
  zScoreTarget: number;
  pinnedCourseId: string;
  examDate: string;
  lessons: LessonItem[];
  errorLogs: ErrorLogEntry[];
  weeklyChallenge: WeeklyChallengeConfig;
}

export function buildCloudPayload(input: BuildCloudPayloadInput): CloudStudyPayload {
  const completedLessonIds = input.lessons.filter((l) => l.completed).map((l) => l.id);
  const customLessons = input.lessons.filter((l) => l.isCustom);

  return {
    profile: {
      id: input.activeUser?.id ?? null,
      fullName: input.activeUser?.fullName ?? '',
      email: input.activeUser?.email ?? '',
      stream: input.stream,
      district: input.zScoreDistrict,
      targetZ: input.zScoreTarget,
      pinnedCourseId: input.pinnedCourseId,
      examDate: input.examDate,
    },
    syllabus_progress: {
      completedIds: completedLessonIds,
      customLessons,
    },
    error_logs: input.errorLogs,
    challenges: {
      weeklyChallenge: input.weeklyChallenge,
    },
    updated_at: new Date().toISOString(),
  };
}

export async function fetchUserStudyData(
  userId: string
): Promise<CloudStudyPayload | null> {
  if (!isSupabaseConfigured || !supabase || !userId) return null;

  const { data, error } = await supabase
    .from('user_study_data')
    .select('profile, syllabus_progress, error_logs, challenges, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Supabase fetch error:', error.message);
    return null;
  }

  return data as CloudStudyPayload | null;
}

export async function upsertUserStudyData(
  userId: string,
  payload: CloudStudyPayload
): Promise<{ ok: boolean; errorMessage?: string }> {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { ok: false, errorMessage: 'Supabase is not configured.' };
  }

  const { error } = await supabase.from('user_study_data').upsert(
    {
      user_id: userId,
      profile: payload.profile,
      syllabus_progress: payload.syllabus_progress,
      error_logs: payload.error_logs,
      challenges: payload.challenges,
      updated_at: payload.updated_at ?? new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (error) {
    console.error('Supabase upsert error:', error.message);
    return { ok: false, errorMessage: error.message };
  }

  return { ok: true };
}
