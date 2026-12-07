export type Language = 'en' | 'si';
export type ThemeMode = 'dark' | 'light';
export type ActiveTab =
  | 'overview'
  | 'papers'
  | 'practice'
  | 'vault'
  | 'error_log'
  | 'zscore'
  | 'admin';

export type StreamId = 'physical' | 'biological';
export type SubjectId =
  | 'combined_maths'
  | 'physics'
  | 'chemistry'
  | 'ict'
  | 'biology'
  | 'agri_science';

export type PaperType = 'past_paper' | 'term_test' | 'marking_scheme';
export type PaperStatus = 'approved' | 'pending';

export interface LessonItem {
  id: string;
  subjectId: SubjectId;
  unitNumber: string;
  titleEn: string;
  titleSi: string;
  completed: boolean;
  isCustom?: boolean;
  addedByAdmin?: boolean;
}

export interface PaperItem {
  id: string;
  title: string;
  titleSi?: string;
  stream: StreamId | 'both';
  subject: SubjectId;
  year: number;
  type: PaperType;
  link: string;
  notes?: string;
  source?: string;
  status: PaperStatus;
  submittedBy?: string;
  createdAt: string;
  featured?: boolean;
  isNew?: boolean;
}

export type AnnouncementCategory = 'update' | 'exam_tip' | 'alert';

export interface AnnouncementItem {
  id: string;
  category: AnnouncementCategory;
  titleEn: string;
  titleSi?: string;
  messageEn: string;
  messageSi?: string;
  active: boolean;
  expiresAt?: string;
  createdAt: string;
}

export interface ScoreEntry {
  id: string;
  subject: SubjectId;
  paperName: string;
  marks: number;
  timeTakenMinutes: number;
  date: string;
  notes?: string;
}

export interface FocusSession {
  id: string;
  subject: SubjectId;
  durationMinutes: number;
  mode: 'focus' | 'paper_practice';
  completedAt: string;
}

export type VaultCategory = 'equations' | 'concepts';

export interface VaultItem {
  id: string;
  category: VaultCategory;
  subject: SubjectId;
  titleEn: string;
  titleSi: string;
  formulaOrCore: string;
  explanationEn: string;
  explanationSi: string;
  topicTag: string;
  isCustom?: boolean;
}

export interface ErrorLogEntry {
  id: string;
  subject: SubjectId;
  topic: string;
  source: string;
  mistakeNote: string;
  correctConcept: string;
  mastered: boolean;
  createdAt: string;
}

export type QuotaMode = 'district' | 'merit';

export type ChallengeGoalType = 'target_score' | 'papers_completed' | 'focus_hours';

export interface WeeklyChallengeConfig {
  goalType: ChallengeGoalType;
  targetValue: number;
  ctaText: string;
}

export interface StudyBuddyEntry {
  name: string;
  targetLabel: string;
  progressLabel: string;
  updatedAt: string;
}

export interface StudentProfile {
  id: string;
  fullName: string;
  identifier?: string;
  email?: string;
  stream: StreamId;
  district: string;
  passwordHash?: string;
  passwordSalt?: string;
  createdAt: string;
}

export type AuthSession =
  | { mode: 'guest' }
  | { mode: 'student'; userId: string };

export interface UniversityCourse {
  id: string;
  stream: StreamId;
  nameEn: string;
  nameSi: string;
  universitiesEn: string;
  universitiesSi: string;
  referenceZ: number;
  meritOffset?: number;
}

export interface BackupDataPayload {
  theme: ThemeMode;
  language: Language;
  stream: StreamId;
  electiveByStream: Record<StreamId, SubjectId>;
  examDate: string;
  lessons: LessonItem[];
  papers: PaperItem[];
  scores: ScoreEntry[];
  focusSessions: FocusSession[];
  vaultItems: VaultItem[];
  errorLogs: ErrorLogEntry[];
  adminPin: string;
  zScoreTarget?: number;
  zScoreDistrict?: string;
  zScoreQuotaMode?: QuotaMode;
  zScoreCourses?: UniversityCourse[];
  pinnedCourseId?: string;
  mockAvgMarks?: number;
  weeklyChallenge?: WeeklyChallengeConfig;
  studyBuddy?: StudyBuddyEntry | null;
  announcements?: AnnouncementItem[];
  sharedVaultItems?: VaultItem[];
  adminSyllabus?: LessonItem[];
}

export interface BackupFileEnvelope {
  app: string;
  version: number;
  exportedAt: string;
  data: BackupDataPayload;
}
