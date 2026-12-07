import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ActiveTab,
  AnnouncementItem,
  AuthSession,
  BackupDataPayload,
  ErrorLogEntry,
  FocusSession,
  Language,
  LessonItem,
  PaperItem,
  QuotaMode,
  ScoreEntry,
  StreamId,
  StudentProfile,
  StudyBuddyEntry,
  SubjectId,
  ThemeMode,
  UniversityCourse,
  VaultItem,
  WeeklyChallengeConfig,
} from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  SEED_ERROR_LOGS,
  SEED_LESSONS,
  SEED_PAPERS,
  SEED_SCORES,
  SEED_VAULT,
} from './data/seedData';
import {
  SEED_UNIVERSITY_COURSES,
  SRI_LANKA_DISTRICTS,
} from './data/zScoreData';
import { Header } from './components/Header';
import { OverviewView } from './components/OverviewView';
import { PastPapersView } from './components/PastPapersView';
import { PracticeView } from './components/PracticeView';
import { VaultView } from './components/VaultView';
import { ErrorLogView } from './components/ErrorLogView';
import { ZScoreView } from './components/ZScoreView';
import { AdminView } from './components/AdminView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { BackupModal } from './components/BackupModal';
import { AuthModal } from './components/AuthModal';
import { EditProfileModal } from './components/EditProfileModal';
import { AnnouncementsBanner } from './components/AnnouncementsBanner';
import { TRANSLATIONS } from './i18n';
import { getUserStoragePrefix, seedNewUserStorage } from './utils/authUtils';
import { CheckCircle2, AlertCircle, UserPlus, X } from 'lucide-react';
import { buildCloudPayload, fetchUserStudyData, upsertUserStudyData } from './cloudSync';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const SEED_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-seed-1',
    category: 'exam_tip',
    titleEn: '2026 Past Paper Practice Focus',
    titleSi: '2026 පසුගිය ප්‍රශ්න පත්‍ර පුහුණු උපදෙස',
    messageEn:
      'Review official marking schemes immediately after each timed attempt and log tricky MCQ traps in your Error Log.',
    messageSi:
      'සෑම කාල සීමා පුහුණුවකින් පසුවම ලකුණු දීමේ පටිපාටිය පරීක්ෂා කර අපහසු ප්‍රශ්න ඔබේ වැරදුණු ප්‍රශ්න සටහන් පොතට එක් කරන්න.',
    active: true,
    createdAt: '2026-12-01T09:00:00Z',
  },
];

function getLocalTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const INITIAL_FOCUS_SESSIONS: FocusSession[] = [
  {
    id: 'fs-seed-1',
    subject: 'physics',
    durationMinutes: 50,
    mode: 'focus',
    completedAt: '2026-12-05T16:00:00Z',
  },
  {
    id: 'fs-seed-2',
    subject: 'chemistry',
    durationMinutes: 25,
    mode: 'focus',
    completedAt: '2026-12-06T19:15:00Z',
  },
  {
    id: 'fs-seed-3',
    subject: 'combined_maths',
    durationMinutes: 75,
    mode: 'focus',
    completedAt: '2026-12-07T15:30:00Z',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // Global app preferences & shared moderated resources/admin PIN
  const [theme, setTheme] = useLocalStorage<ThemeMode>('lanka_al_theme', 'dark');
  const [language, setLanguage] = useLocalStorage<Language>('lanka_al_lang', 'en');
  const [papers, setPapers] = useLocalStorage<PaperItem[]>('lanka_al_papers', SEED_PAPERS);
  const [adminPin, setAdminPin] = useLocalStorage<string>('lanka_al_admin_pin', '1234');
  const [announcements, setAnnouncements] = useLocalStorage<AnnouncementItem[]>(
    'lanka_al_announcements',
    SEED_ANNOUNCEMENTS
  );
  const [dismissedAnnouncementIds, setDismissedAnnouncementIds] = useLocalStorage<string[]>(
    'lanka_al_dismissed_announcements',
    []
  );
  const [sharedVaultItems, setSharedVaultItems] = useLocalStorage<VaultItem[]>(
    'lanka_al_shared_vault',
    SEED_VAULT
  );
  const [adminSyllabus, setAdminSyllabus] = useLocalStorage<LessonItem[]>(
    'lanka_al_admin_syllabus',
    []
  );

  // Local student accounts & active session
  const [accounts, setAccounts] = useLocalStorage<StudentProfile[]>('lanka_al_accounts', []);
  const [authSession, setAuthSession] = useLocalStorage<AuthSession | null>(
    'lanka_al_active_session',
    null
  );

  const activeUser =
    authSession?.mode === 'student'
      ? (accounts.find((a) => a.id === authSession.userId) ?? null)
      : null;
  const storagePrefix = getUserStoragePrefix(activeUser?.id ?? null);

  // Per-user isolated student progress & settings
  const [stream, setStream] = useLocalStorage<StreamId>(`${storagePrefix}_stream`, 'physical');
  const [electiveByStream, setElectiveByStream] = useLocalStorage<Record<StreamId, SubjectId>>(
    `${storagePrefix}_electives`,
    {
      physical: 'chemistry',
      biological: 'chemistry',
    }
  );
  const [examDate, setExamDate] = useLocalStorage<string>(
    `${storagePrefix}_exam_date`,
    '2027-08-04'
  );

  const [lessons, setLessons] = useLocalStorage<LessonItem[]>(
    `${storagePrefix}_lessons`,
    SEED_LESSONS
  );
  const [scores, setScores] = useLocalStorage<ScoreEntry[]>(`${storagePrefix}_scores`, SEED_SCORES);
  const [focusSessions, setFocusSessions] = useLocalStorage<FocusSession[]>(
    `${storagePrefix}_focus_sessions`,
    INITIAL_FOCUS_SESSIONS
  );
  const [vaultItems, setVaultItems] = useLocalStorage<VaultItem[]>(
    `${storagePrefix}_vault`,
    SEED_VAULT
  );
  const [errorLogs, setErrorLogs] = useLocalStorage<ErrorLogEntry[]>(
    `${storagePrefix}_error_logs`,
    SEED_ERROR_LOGS
  );

  const [zScoreTarget, setZScoreTarget] = useLocalStorage<number>(
    `${storagePrefix}_zscore_target`,
    1.65
  );
  const [zScoreDistrict, setZScoreDistrict] = useLocalStorage<string>(
    `${storagePrefix}_zscore_district`,
    'colombo'
  );
  const [zScoreQuotaMode, setZScoreQuotaMode] = useLocalStorage<QuotaMode>(
    `${storagePrefix}_zscore_quota`,
    'district'
  );
  const [zScoreCourses, setZScoreCourses] = useLocalStorage<UniversityCourse[]>(
    `${storagePrefix}_zscore_courses`,
    SEED_UNIVERSITY_COURSES
  );
  const [pinnedCourseId, setPinnedCourseId] = useLocalStorage<string>(
    `${storagePrefix}_pinned_course`,
    'ps-ai-mrt'
  );
  const [mockAvgMarks, setMockAvgMarks] = useLocalStorage<number>(
    `${storagePrefix}_mock_marks`,
    74
  );
  const [weeklyChallenge, setWeeklyChallenge] = useLocalStorage<WeeklyChallengeConfig>(
    `${storagePrefix}_weekly_challenge`,
    {
      goalType: 'target_score',
      targetValue: 75,
      ctaText: '',
    }
  );
  const [studyBuddy, setStudyBuddy] = useLocalStorage<StudyBuddyEntry | null>(
    `${storagePrefix}_study_buddy`,
    null
  );

  const [backupOpen, setBackupOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [guestBannerDismissed, setGuestBannerDismissed] = useState(false);
  const [toast, setToast] = useState<{ message: string; kind: 'success' | 'error' } | null>(null);

  const t = TRANSLATIONS[language];

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const showToast = useCallback((message: string, kind: 'success' | 'error') => {
    setToast({ message, kind });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4500);
  }, []);
  const [cloudUserId, setCloudUserId] = useState<string | null>(null);
  const [cloudHydrated, setCloudHydrated] = useState(false);

  // Listen to Supabase Auth session & hydrate user_study_data on login
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    let cancelled = false;

    const applyCloudForSession = async (sessionUserId: string | null, email?: string | null) => {
      if (cancelled) return;
      if (!sessionUserId) {
        setCloudUserId(null);
        setCloudHydrated(false);
        return;
      }

      setCloudUserId(sessionUserId);
      setCloudHydrated(false);

      const remote = await fetchUserStudyData(sessionUserId);
      if (cancelled) return;

      if (remote) {
        const p = (remote.profile ?? {}) as Record<string, unknown>;
        const sp = (remote.syllabus_progress ?? {}) as Record<string, unknown>;
        const ch = (remote.challenges ?? {}) as Record<string, unknown>;

        if (p.stream === 'physical' || p.stream === 'biological') {
          setStream(p.stream);
        }
        if (typeof p.district === 'string' && p.district) {
          setZScoreDistrict(p.district);
        }
        if (typeof p.targetZ === 'number') {
          setZScoreTarget(p.targetZ);
        }
        if (typeof p.pinnedCourseId === 'string' && p.pinnedCourseId) {
          setPinnedCourseId(p.pinnedCourseId);
        }
        if (typeof p.examDate === 'string' && p.examDate) {
          setExamDate(p.examDate);
        }

        const completedIds = Array.isArray(sp.completedIds)
          ? (sp.completedIds as string[])
          : [];
        const customLessons = Array.isArray(sp.customLessons)
          ? (sp.customLessons as LessonItem[])
          : [];

        if (completedIds.length > 0 || customLessons.length > 0) {
          const completedSet = new Set(completedIds);
          setLessons((prev) => {
            const mergedBase = prev.map((item) => ({
              ...item,
              completed: completedSet.has(item.id),
            }));
            const existingIds = new Set(mergedBase.map((i) => i.id));
            const extraCustom = customLessons.filter((c) => !existingIds.has(c.id));
            return [...mergedBase, ...extraCustom];
          });
        }

        if (Array.isArray(remote.error_logs)) {
          setErrorLogs(remote.error_logs);
        }

        if (ch.weeklyChallenge && typeof ch.weeklyChallenge === 'object') {
          setWeeklyChallenge(ch.weeklyChallenge as WeeklyChallengeConfig);
        }

        const displayName =
          (typeof p.fullName === 'string' && p.fullName.trim()) ||
          email?.split('@')[0] ||
          'Student';
        const nextStream: StreamId =
          p.stream === 'biological' ? 'biological' : 'physical';
        const nextDistrict =
          typeof p.district === 'string' && p.district ? p.district : 'colombo';

        setAccounts((prev) => {
          const existing = prev.find((acc) => acc.id === sessionUserId);
          if (existing) {
            return prev.map((acc) =>
              acc.id === sessionUserId
                ? {
                    ...acc,
                    fullName: displayName,
                    email: email ?? acc.email,
                    stream: nextStream,
                    district: nextDistrict,
                  }
                : acc
            );
          }
          return [
            ...prev,
            {
              id: sessionUserId,
              fullName: displayName,
              email: email ?? undefined,
              stream: nextStream,
              district: nextDistrict,
              createdAt: new Date().toISOString(),
            },
          ];
        });
        setAuthSession({ mode: 'student', userId: sessionUserId });
      } else {
        const fallbackName = email?.split('@')[0] || 'Student';
        setAccounts((prev) => {
          if (prev.some((acc) => acc.id === sessionUserId)) return prev;
          return [
            ...prev,
            {
              id: sessionUserId,
              fullName: fallbackName,
              email: email ?? undefined,
              stream,
              district: zScoreDistrict,
              createdAt: new Date().toISOString(),
            },
          ];
        });
        setAuthSession({ mode: 'student', userId: sessionUserId });

        const initialPayload = buildCloudPayload({
          activeUser: {
            id: sessionUserId,
            fullName: fallbackName,
            email: email ?? undefined,
            stream,
            district: zScoreDistrict,
            createdAt: new Date().toISOString(),
          },
          stream,
          zScoreDistrict,
          zScoreTarget,
          pinnedCourseId,
          examDate,
          lessons,
          errorLogs,
          weeklyChallenge,
        });
        await upsertUserStudyData(sessionUserId, initialPayload);
      }

      if (!cancelled) {
        setAuthModalOpen(false);
        setCloudHydrated(true);
      }
    };

    client.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        void applyCloudForSession(data.session.user.id, data.session.user.email);
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void applyCloudForSession(session.user.id, session.user.email);
      } else {
        setCloudUserId(null);
        setCloudHydrated(false);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  // Debounced cloud sync when signed in to Supabase (never runs in Guest Mode)
  useEffect(() => {
    if (!cloudUserId || !cloudHydrated) return;

    const timer = window.setTimeout(() => {
      const payload = buildCloudPayload({
        activeUser,
        stream,
        zScoreDistrict,
        zScoreTarget,
        pinnedCourseId,
        examDate,
        lessons,
        errorLogs,
        weeklyChallenge,
      });
      void upsertUserStudyData(cloudUserId, payload);
    }, 800);

    return () => window.clearTimeout(timer);
  }, [
    cloudUserId,
    cloudHydrated,
    activeUser,
    stream,
    zScoreDistrict,
    zScoreTarget,
    pinnedCourseId,
    examDate,
    lessons,
    errorLogs,
    weeklyChallenge,
  ]);

  const handleToggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'si' : 'en'));
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeStream = (nextStream: StreamId) => {
    setStream(nextStream);
    if (activeUser) {
      setAccounts((prev) =>
        prev.map((a) => (a.id === activeUser.id ? { ...a, stream: nextStream } : a))
      );
    }
  };

  const handleChangeDistrict = (nextDistrict: string) => {
    setZScoreDistrict(nextDistrict);
    if (activeUser) {
      setAccounts((prev) =>
        prev.map((a) => (a.id === activeUser.id ? { ...a, district: nextDistrict } : a))
      );
    }
  };

  const handleChangeElective = (targetStream: StreamId, subject: SubjectId) => {
    setElectiveByStream((prev) => ({ ...prev, [targetStream]: subject }));
  };

  const handleToggleLesson = (id: string) => {
    setLessons((prev) => {
      if (prev.some((l) => l.id === id)) {
        return prev.map((lesson) =>
          lesson.id === id ? { ...lesson, completed: !lesson.completed } : lesson
        );
      }
      const adminUnit = adminSyllabus.find((u) => u.id === id);
      if (!adminUnit) return prev;
      return [...prev, { ...adminUnit, completed: true, addedByAdmin: true }];
    });
  };

  const handleAddLesson = (subjectId: SubjectId, title: string) => {
    const countForSubject =
      lessons.filter((l) => l.subjectId === subjectId).length +
      adminSyllabus.filter((u) => u.subjectId === subjectId && !lessons.some((l) => l.id === u.id))
        .length;
    const unitNum = String(countForSubject + 1).padStart(2, '0');
    const newLesson: LessonItem = {
      id: `custom-${Date.now()}`,
      subjectId,
      unitNumber: unitNum,
      titleEn: title,
      titleSi: title,
      completed: false,
      isCustom: true,
    };
    setLessons((prev) => [...prev, newLesson]);
  };

  const handleDeleteLesson = (id: string) => {
    setLessons((prev) => prev.filter((l) => l.id !== id));
  };

  const handleResetSubject = (subjectId: SubjectId) => {
    setLessons((prev) =>
      prev.map((l) => (l.subjectId === subjectId ? { ...l, completed: false } : l))
    );
  };

  // Admin Syllabus Unit Editor Handlers
  const handleAddAdminSyllabusUnit = (
    unit: Omit<LessonItem, 'id' | 'completed' | 'addedByAdmin'>
  ) => {
    const newUnit: LessonItem = {
      ...unit,
      id: `admin-unit-${Date.now()}`,
      completed: false,
      addedByAdmin: true,
    };
    setAdminSyllabus((prev) => [...prev, newUnit]);
  };

  const handleDeleteAdminSyllabusUnit = (id: string) => {
    setAdminSyllabus((prev) => prev.filter((u) => u.id !== id));
  };

  const handleResetSyllabusSubject = (subjectId: SubjectId) => {
    setAdminSyllabus((prev) => prev.filter((u) => u.subjectId !== subjectId));
  };

  const handleResetAllAdminSyllabus = () => {
    setAdminSyllabus([]);
  };

  const handleSubmitPaper = (paper: Omit<PaperItem, 'id' | 'status' | 'createdAt'>) => {
    const newPaper: PaperItem = {
      ...paper,
      id: `paper-${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setPapers((prev) => [newPaper, ...prev]);
  };

  const handleAddApprovedPaper = (paper: Omit<PaperItem, 'id' | 'status' | 'createdAt'>) => {
    const newPaper: PaperItem = {
      ...paper,
      id: `paper-${Date.now()}`,
      status: 'approved',
      createdAt: new Date().toISOString(),
    };
    setPapers((prev) => [newPaper, ...prev]);
  };

  const handleApprovePaper = (id: string) => {
    setPapers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: 'approved' } : p))
    );
  };

  const handleBulkApprovePapers = (ids: string[]) => {
    const idSet = new Set(ids);
    setPapers((prev) =>
      prev.map((p) => (idSet.has(p.id) ? { ...p, status: 'approved' } : p))
    );
  };

  const handleUpdatePaper = (id: string, updates: Partial<PaperItem>) => {
    setPapers((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  };

  const handleBulkUpdatePapers = (
    ids: string[],
    updater: (paper: PaperItem) => Partial<PaperItem>
  ) => {
    const idSet = new Set(ids);
    setPapers((prev) =>
      prev.map((p) => (idSet.has(p.id) ? { ...p, ...updater(p) } : p))
    );
  };

  const handleDeletePaper = (id: string) => {
    setPapers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleBulkDeletePapers = (ids: string[]) => {
    const idSet = new Set(ids);
    setPapers((prev) => prev.filter((p) => !idSet.has(p.id)));
  };

  // Announcements CRUD Handlers
  const handleAddAnnouncement = (ann: Omit<AnnouncementItem, 'id' | 'createdAt'>) => {
    const next: AnnouncementItem = {
      ...ann,
      id: `ann-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAnnouncements((prev) => [next, ...prev]);
  };

  const handleUpdateAnnouncement = (id: string, updates: Partial<AnnouncementItem>) => {
    setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    setDismissedAnnouncementIds((prev) => prev.filter((d) => d !== id));
  };

  const handleDismissAnnouncement = (id: string) => {
    setDismissedAnnouncementIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  // Admin Ready-Made Vault CRUD Handlers
  const handleAddSharedVaultItem = (item: Omit<VaultItem, 'id' | 'isCustom'>) => {
    const next: VaultItem = {
      ...item,
      id: `vault-admin-${Date.now()}`,
      isCustom: false,
    };
    setSharedVaultItems((prev) => [next, ...prev]);
  };

  const handleUpdateSharedVaultItem = (id: string, updates: Partial<VaultItem>) => {
    setSharedVaultItems((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates } : v))
    );
  };

  const handleDeleteSharedVaultItem = (id: string) => {
    setSharedVaultItems((prev) => prev.filter((v) => v.id !== id));
  };

  const handleAddScore = (entry: Omit<ScoreEntry, 'id'>) => {
    const newScore: ScoreEntry = {
      ...entry,
      id: `score-${Date.now()}`,
    };
    setScores((prev) => [...prev, newScore]);
  };

  const handleDeleteScore = (id: string) => {
    setScores((prev) => prev.filter((s) => s.id !== id));
  };

  const handleLogFocusSession = useCallback(
    (session: Omit<FocusSession, 'id' | 'completedAt'>) => {
      const newSession: FocusSession = {
        ...session,
        id: `fs-${Date.now()}`,
        completedAt: new Date().toISOString(),
      };
      setFocusSessions((prev) => [...prev, newSession]);
    },
    [setFocusSessions]
  );

  const handleAddVaultItem = (item: Omit<VaultItem, 'id' | 'isCustom'>) => {
    const newItem: VaultItem = {
      ...item,
      id: `vault-${Date.now()}`,
      isCustom: true,
    };
    setVaultItems((prev) => [newItem, ...prev]);
  };

  const handleDeleteVaultItem = (id: string) => {
    setVaultItems((prev) => prev.filter((v) => v.id !== id));
  };

  const handleAddErrorLog = (entry: Omit<ErrorLogEntry, 'id' | 'createdAt'>) => {
    const newEntry: ErrorLogEntry = {
      ...entry,
      id: `err-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setErrorLogs((prev) => [newEntry, ...prev]);
  };

  const handleUpdateErrorLog = (id: string, updates: Partial<ErrorLogEntry>) => {
    setErrorLogs((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const handleToggleErrorMastered = (id: string) => {
    setErrorLogs((prev) =>
      prev.map((e) => (e.id === id ? { ...e, mastered: !e.mastered } : e))
    );
  };

  const handleDeleteErrorLog = (id: string) => {
    setErrorLogs((prev) => prev.filter((e) => e.id !== id));
  };

  const handleUpdateCourseCutoff = (courseId: string, newEffectiveZ: number) => {
    const bounded = Math.min(3.0, Math.max(-1.0, Math.round(newEffectiveZ * 100) / 100));
    const districtDelta =
      zScoreQuotaMode === 'district'
        ? (SRI_LANKA_DISTRICTS.find((d) => d.id === zScoreDistrict)?.quotaDelta ?? 0)
        : 0;

    setZScoreCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const offset = zScoreQuotaMode === 'merit' ? (c.meritOffset ?? 0.1) : districtDelta;
        return {
          ...c,
          referenceZ: Math.round((bounded - offset) * 100) / 100,
        };
      })
    );
  };

  const handleResetCourses = () => {
    setZScoreCourses(SEED_UNIVERSITY_COURSES);
  };

  const handleRestoreBackup = (data: BackupDataPayload) => {
    if (data.theme) setTheme(data.theme);
    if (data.language) setLanguage(data.language);
    if (data.stream) setStream(data.stream);
    if (data.electiveByStream) setElectiveByStream(data.electiveByStream);
    if (data.examDate) setExamDate(data.examDate);
    setLessons(data.lessons);
    setPapers(data.papers);
    setScores(data.scores);
    setFocusSessions(data.focusSessions);
    setVaultItems(data.vaultItems);
    setErrorLogs(data.errorLogs);
    if (data.adminPin) setAdminPin(data.adminPin);
    if (typeof data.zScoreTarget === 'number') setZScoreTarget(data.zScoreTarget);
    if (data.zScoreDistrict) setZScoreDistrict(data.zScoreDistrict);
    if (data.zScoreQuotaMode) setZScoreQuotaMode(data.zScoreQuotaMode);
    if (Array.isArray(data.zScoreCourses)) setZScoreCourses(data.zScoreCourses);
    if (data.pinnedCourseId) setPinnedCourseId(data.pinnedCourseId);
    if (typeof data.mockAvgMarks === 'number') setMockAvgMarks(data.mockAvgMarks);
    if (data.weeklyChallenge) setWeeklyChallenge(data.weeklyChallenge);
    if (data.studyBuddy !== undefined) setStudyBuddy(data.studyBuddy);
    if (Array.isArray(data.announcements)) setAnnouncements(data.announcements);
    if (Array.isArray(data.sharedVaultItems)) setSharedVaultItems(data.sharedVaultItems);
    if (Array.isArray(data.adminSyllabus)) setAdminSyllabus(data.adminSyllabus);
  };

  // Auth & Profile Handlers
  const handleCreateAccount = (profile: StudentProfile) => {
    seedNewUserStorage(profile.id, profile.stream, profile.district);
    setAccounts((prev) => [...prev, profile]);
    setAuthSession({ mode: 'student', userId: profile.id });
    setAuthModalOpen(false);
    setGuestBannerDismissed(false);
    showToast(t.auth.signupSuccessToast, 'success');
  };

  const handleLoginSuccess = (profile: StudentProfile) => {
    setAuthSession({ mode: 'student', userId: profile.id });
    setAuthModalOpen(false);
    setGuestBannerDismissed(false);
    showToast(`${t.auth.loginSuccessToast} ${profile.fullName}`, 'success');
  };

  const handleUpdateAccountPassword = (
    userId: string,
    passwordHash: string,
    passwordSalt: string
  ) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === userId ? { ...acc, passwordHash, passwordSalt } : acc
      )
    );
  };

  const handleContinueAsGuest = () => {
    setAuthSession({ mode: 'guest' });
    setAuthModalOpen(false);
  };

  const handleLogout = () => {
    setAuthSession({ mode: 'guest' });
    setGuestBannerDismissed(false);
    showToast(t.auth.logoutToast, 'success');
  };

  const handleSaveProfile = (updates: {
    fullName: string;
    stream: StreamId;
    district: string;
    targetZ: number;
    pinnedCourseId: string;
  }) => {
    if (!activeUser) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeUser.id
          ? {
              ...acc,
              fullName: updates.fullName,
              stream: updates.stream,
              district: updates.district,
            }
          : acc
      )
    );
    setStream(updates.stream);
    setZScoreDistrict(updates.district);
    setZScoreTarget(updates.targetZ);
    setPinnedCourseId(updates.pinnedCourseId);
    showToast(t.auth.profileSavedToast, 'success');
  };

  const pendingCount = papers.filter((p) => p.status === 'pending').length;
  const shouldShowAuthModal = authModalOpen || authSession === null;
  const isGuestMode = !activeUser && authSession?.mode === 'guest';

  const todayKey = getLocalTodayKey();
  const visibleAnnouncements = useMemo(
    () =>
      announcements.filter(
        (a) =>
          a.active &&
          (!a.expiresAt || a.expiresAt >= todayKey) &&
          !dismissedAnnouncementIds.includes(a.id)
      ),
    [announcements, todayKey, dismissedAnnouncementIds]
  );

  const effectiveLessons = useMemo(() => {
    const adminMap = new Map(adminSyllabus.map((u) => [u.id, u]));
    const filteredBase = lessons
      .filter((l) => !l.addedByAdmin || adminMap.has(l.id))
      .map((l) => {
        if (!l.addedByAdmin) return l;
        const latest = adminMap.get(l.id)!;
        return {
          ...latest,
          completed: l.completed,
          addedByAdmin: true,
        };
      });
    const existingIds = new Set(filteredBase.map((l) => l.id));
    const missingAdmin = adminSyllabus
      .filter((u) => !existingIds.has(u.id))
      .map((u) => ({ ...u, completed: false, addedByAdmin: true }));
    return [...filteredBase, ...missingAdmin];
  }, [lessons, adminSyllabus]);

  const combinedVaultItems = useMemo(
    () => [...vaultItems.filter((v) => v.isCustom), ...sharedVaultItems],
    [vaultItems, sharedVaultItems]
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenBackup={() => setBackupOpen(true)}
        pendingCount={pendingCount}
        activeUser={activeUser}
        onOpenAuth={(mode = 'login') => {
          setAuthModalMode(mode);
          setAuthModalOpen(true);
        }}
        onOpenEditProfile={() => setEditProfileOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {isGuestMode && !guestBannerDismissed && activeTab !== 'admin' && (
          <div className="mb-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-xs">
              <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
              <div className="space-y-0.5 sm:space-y-0 sm:flex sm:items-center sm:gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {t.auth.guestBannerTitle}
                </span>
                <span className="hidden sm:inline text-slate-400" aria-hidden="true">
                  ·
                </span>
                <span className="block sm:inline text-slate-500 dark:text-slate-400">
                  {t.auth.guestBannerDesc}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('signup');
                  setAuthModalOpen(true);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
              >
                {t.auth.guestBannerCta}
              </button>
              <button
                type="button"
                onClick={() => setGuestBannerDismissed(true)}
                aria-label={t.auth.closeBtn}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab !== 'admin' && (
          <AnnouncementsBanner
            language={language}
            announcements={visibleAnnouncements}
            onDismiss={handleDismissAnnouncement}
          />
        )}

        {activeTab === 'overview' && (
          <OverviewView
            language={language}
            stream={stream}
            onChangeStream={handleChangeStream}
            electiveByStream={electiveByStream}
            onChangeElective={handleChangeElective}
            examDate={examDate}
            onChangeExamDate={setExamDate}
            lessons={effectiveLessons}
            onToggleLesson={handleToggleLesson}
            onAddLesson={handleAddLesson}
            onDeleteLesson={handleDeleteLesson}
            onResetSubject={handleResetSubject}
            focusSessions={focusSessions}
            scores={scores}
            zScoreTarget={zScoreTarget}
            zScoreDistrict={zScoreDistrict}
            zScoreQuotaMode={zScoreQuotaMode}
            zScoreCourses={zScoreCourses}
            pinnedCourseId={pinnedCourseId}
            weeklyChallenge={weeklyChallenge}
            onChangeWeeklyChallenge={setWeeklyChallenge}
            studyBuddy={studyBuddy}
            onChangeStudyBuddy={setStudyBuddy}
            storagePrefix={storagePrefix}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'papers' && (
          <PastPapersView
            language={language}
            papers={papers}
            onSubmitPaper={handleSubmitPaper}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            language={language}
            scores={scores}
            onAddScore={handleAddScore}
            onDeleteScore={handleDeleteScore}
            onLogFocusSession={handleLogFocusSession}
          />
        )}

        {activeTab === 'vault' && (
          <VaultView
            language={language}
            items={combinedVaultItems}
            onAddItem={handleAddVaultItem}
            onDeleteItem={handleDeleteVaultItem}
          />
        )}

        {activeTab === 'error_log' && (
          <ErrorLogView
            language={language}
            entries={errorLogs}
            onAddEntry={handleAddErrorLog}
            onUpdateEntry={handleUpdateErrorLog}
            onToggleMastered={handleToggleErrorMastered}
            onDeleteEntry={handleDeleteErrorLog}
          />
        )}

        {activeTab === 'zscore' && (
          <ZScoreView
            language={language}
            stream={stream}
            onChangeStream={handleChangeStream}
            districtId={zScoreDistrict}
            onChangeDistrict={handleChangeDistrict}
            quotaMode={zScoreQuotaMode}
            onChangeQuotaMode={setZScoreQuotaMode}
            targetZ={zScoreTarget}
            onChangeTargetZ={setZScoreTarget}
            mockAvgMarks={mockAvgMarks}
            onChangeMockAvgMarks={setMockAvgMarks}
            scores={scores}
            courses={zScoreCourses}
            onUpdateCourseCutoff={handleUpdateCourseCutoff}
            onResetCourses={handleResetCourses}
            pinnedCourseId={pinnedCourseId}
            onPinCourse={setPinnedCourseId}
          />
        )}

        {activeTab === 'admin' && (
          <AdminView
            language={language}
            adminPin={adminPin}
            onUpdatePin={setAdminPin}
            papers={papers}
            onApprovePaper={handleApprovePaper}
            onBulkApprovePapers={handleBulkApprovePapers}
            onUpdatePaper={handleUpdatePaper}
            onBulkUpdatePapers={handleBulkUpdatePapers}
            onDeletePaper={handleDeletePaper}
            onBulkDeletePapers={handleBulkDeletePapers}
            onAddApprovedPaper={handleAddApprovedPaper}
            announcements={announcements}
            onAddAnnouncement={handleAddAnnouncement}
            onUpdateAnnouncement={handleUpdateAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            sharedVaultItems={sharedVaultItems}
            onAddSharedVaultItem={handleAddSharedVaultItem}
            onUpdateSharedVaultItem={handleUpdateSharedVaultItem}
            onDeleteSharedVaultItem={handleDeleteSharedVaultItem}
            adminSyllabus={adminSyllabus}
            onAddAdminSyllabusUnit={handleAddAdminSyllabusUnit}
            onDeleteAdminSyllabusUnit={handleDeleteAdminSyllabusUnit}
            onResetSyllabusSubject={handleResetSyllabusSubject}
            onResetAllAdminSyllabus={handleResetAllAdminSyllabus}
            focusSessions={focusSessions}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-5 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1280px] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {language === 'en'
              ? 'LankaAL Study Hub — G.C.E. A/L Physical & Biological Science'
              : 'LankaAL Study Hub — අ.පො.ස. උසස් පෙළ භෞතික හා ජීව විද්‍යා අධ්‍යයන සහායක'}
          </span>
          <span>
            {language === 'en'
              ? 'All progress and submissions saved locally in your browser.'
              : 'සියලුම ප්‍රගතිය සහ දත්ත ඔබගේ බ්‍රවුසරයේ ස්වයංක්‍රීයව සුරැකේ.'}
          </span>
        </div>
      </footer>

      <AuthModal
        open={shouldShowAuthModal}
        initialMode={authModalMode}
        canDismissToGuest
        onClose={handleContinueAsGuest}
        onContinueAsGuest={handleContinueAsGuest}
        language={language}
        accounts={accounts}
        onCreateAccount={handleCreateAccount}
        onLoginSuccess={handleLoginSuccess}
        onUpdateAccountPassword={handleUpdateAccountPassword}
      />

      <EditProfileModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        language={language}
        profile={activeUser}
        currentStream={stream}
        currentDistrict={zScoreDistrict}
        currentTargetZ={zScoreTarget}
        currentPinnedCourseId={pinnedCourseId}
        courses={zScoreCourses}
        onSaveProfile={handleSaveProfile}
      />

      <BackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        language={language}
        currentData={{
          theme,
          language,
          stream,
          electiveByStream,
          examDate,
          lessons,
          papers,
          scores,
          focusSessions,
          vaultItems,
          errorLogs,
          adminPin,
          zScoreTarget,
          zScoreDistrict,
          zScoreQuotaMode,
          zScoreCourses,
          pinnedCourseId,
          mockAvgMarks,
          weeklyChallenge,
          studyBuddy,
          announcements,
          sharedVaultItems,
          adminSyllabus,
        }}
        onRestore={handleRestoreBackup}
        onNotify={showToast}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 inline-flex items-center gap-2.5 rounded-lg border px-4 py-2.5 text-xs font-semibold shadow-sm backdrop-blur-xs ${
            toast.kind === 'success'
              ? 'border-emerald-500/40 bg-emerald-600 text-white'
              : 'border-rose-500/40 bg-rose-600 text-white'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="p-0.5 hover:opacity-80"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <OfflineIndicator language={language} />
    </div>
  );
}
