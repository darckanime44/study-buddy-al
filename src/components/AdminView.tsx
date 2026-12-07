import { useState, useMemo, FormEvent } from 'react';
import {
  Lock,
  Unlock,
  Check,
  Pencil,
  Trash2,
  Plus,
  X,
  KeyRound,
  ExternalLink,
  Pin,
  Sparkles,
  Megaphone,
  BookOpen,
  Calculator,
  ListChecks,
  RotateCcw,
  FileText,
  Clock,
  Power,
  Search,
} from 'lucide-react';
import {
  AnnouncementCategory,
  AnnouncementItem,
  FocusSession,
  Language,
  LessonItem,
  PaperItem,
  PaperType,
  StreamId,
  SubjectId,
  VaultCategory,
  VaultItem,
} from '../types';
import {
  PAPER_TYPE_LABELS,
  STREAM_LABELS,
  STREAM_SUBJECTS,
  SUBJECT_LABELS,
  TRANSLATIONS,
} from '../i18n';
import { SEED_LESSONS } from '../data/seedData';

type AdminSubTab = 'moderation' | 'announcements' | 'vault' | 'syllabus' | 'security';

interface AdminViewProps {
  language: Language;
  adminPin: string;
  onUpdatePin: (newPin: string) => void;
  papers: PaperItem[];
  onApprovePaper: (id: string) => void;
  onBulkApprovePapers: (ids: string[]) => void;
  onUpdatePaper: (id: string, updates: Partial<PaperItem>) => void;
  onBulkUpdatePapers: (ids: string[], updater: (paper: PaperItem) => Partial<PaperItem>) => void;
  onDeletePaper: (id: string) => void;
  onBulkDeletePapers: (ids: string[]) => void;
  onAddApprovedPaper: (paper: Omit<PaperItem, 'id' | 'status' | 'createdAt'>) => void;
  announcements: AnnouncementItem[];
  onAddAnnouncement: (ann: Omit<AnnouncementItem, 'id' | 'createdAt'>) => void;
  onUpdateAnnouncement: (id: string, updates: Partial<AnnouncementItem>) => void;
  onDeleteAnnouncement: (id: string) => void;
  sharedVaultItems: VaultItem[];
  onAddSharedVaultItem: (item: Omit<VaultItem, 'id' | 'isCustom'>) => void;
  onUpdateSharedVaultItem: (id: string, updates: Partial<VaultItem>) => void;
  onDeleteSharedVaultItem: (id: string) => void;
  adminSyllabus: LessonItem[];
  onAddAdminSyllabusUnit: (unit: Omit<LessonItem, 'id' | 'completed' | 'addedByAdmin'>) => void;
  onDeleteAdminSyllabusUnit: (id: string) => void;
  onResetSyllabusSubject: (subjectId: SubjectId) => void;
  onResetAllAdminSyllabus: () => void;
  focusSessions: FocusSession[];
}

const ALL_SUBJECTS: SubjectId[] = [
  'combined_maths',
  'physics',
  'chemistry',
  'biology',
  'ict',
  'agri_science',
];

function getLocalTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getSafeExternalUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Fallback below
  }
  return 'https://doenets.lk/pastpapers';
}

export function AdminView({
  language,
  adminPin,
  onUpdatePin,
  papers,
  onApprovePaper,
  onBulkApprovePapers,
  onUpdatePaper,
  onBulkUpdatePapers,
  onDeletePaper,
  onBulkDeletePapers,
  onAddApprovedPaper,
  announcements,
  onAddAnnouncement,
  onUpdateAnnouncement,
  onDeleteAnnouncement,
  sharedVaultItems,
  onAddSharedVaultItem,
  onUpdateSharedVaultItem,
  onDeleteSharedVaultItem,
  adminSyllabus,
  onAddAdminSyllabusUnit,
  onDeleteAdminSyllabusUnit,
  onResetSyllabusSubject,
  onResetAllAdminSyllabus,
  focusSessions,
}: AdminViewProps) {
  const t = TRANSLATIONS[language];

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>('moderation');

  // Security PIN State
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState(false);

  // Direct Add Paper Form State
  const [addTitle, setAddTitle] = useState('');
  const [addTitleSi, setAddTitleSi] = useState('');
  const [addStream, setAddStream] = useState<StreamId | 'both'>('physical');
  const [addSubject, setAddSubject] = useState<SubjectId>('physics');
  const [addYear, setAddYear] = useState(2025);
  const [addType, setAddType] = useState<PaperType>('past_paper');
  const [addLink, setAddLink] = useState('');
  const [addSource, setAddSource] = useState('Department of Examinations');
  const [addNotes, setAddNotes] = useState('');
  const [addFeatured, setAddFeatured] = useState(false);
  const [addIsNew, setAddIsNew] = useState(true);

  // Edit Paper Modal & Bulk Selection State
  const [editingPaper, setEditingPaper] = useState<PaperItem | null>(null);
  const [selectedPendingIds, setSelectedPendingIds] = useState<string[]>([]);
  const [selectedApprovedIds, setSelectedApprovedIds] = useState<string[]>([]);

  // Announcements Manager State
  const [annModalOpen, setAnnModalOpen] = useState(false);
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);
  const [annCategory, setAnnCategory] = useState<AnnouncementCategory>('update');
  const [annTitleEn, setAnnTitleEn] = useState('');
  const [annTitleSi, setAnnTitleSi] = useState('');
  const [annMessageEn, setAnnMessageEn] = useState('');
  const [annMessageSi, setAnnMessageSi] = useState('');
  const [annExpiresAt, setAnnExpiresAt] = useState('');
  const [annActive, setAnnActive] = useState(true);

  // Vault Manager State
  const [vaultModeFilter, setVaultModeFilter] = useState<VaultCategory>('equations');
  const [vaultSubjectFilter, setVaultSubjectFilter] = useState<'all' | SubjectId>('all');
  const [vaultSearch, setVaultSearch] = useState('');
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [editingVaultId, setEditingVaultId] = useState<string | null>(null);
  const [vaultFormCategory, setVaultFormCategory] = useState<VaultCategory>('equations');
  const [vaultFormSubject, setVaultFormSubject] = useState<SubjectId>('physics');
  const [vaultFormTopic, setVaultFormTopic] = useState('');
  const [vaultFormTitleEn, setVaultFormTitleEn] = useState('');
  const [vaultFormTitleSi, setVaultFormTitleSi] = useState('');
  const [vaultFormFormula, setVaultFormFormula] = useState('');
  const [vaultFormExpEn, setVaultFormExpEn] = useState('');
  const [vaultFormExpSi, setVaultFormExpSi] = useState('');

  // Syllabus Editor State
  const [syllabusStream, setSyllabusStream] = useState<StreamId>('physical');
  const [syllabusSubject, setSyllabusSubject] = useState<SubjectId>('combined_maths');
  const [unitNumberInput, setUnitNumberInput] = useState('');
  const [unitTitleEnInput, setUnitTitleEnInput] = useState('');
  const [unitTitleSiInput, setUnitTitleSiInput] = useState('');

  const pendingPapers = useMemo(
    () => papers.filter((p) => p.status === 'pending'),
    [papers]
  );

  const approvedPapers = useMemo(
    () =>
      papers
        .filter((p) => p.status === 'approved')
        .sort(
          (a, b) =>
            (b.featured ? 1 : 0) - (a.featured ? 1 : 0) ||
            b.year - a.year ||
            b.createdAt.localeCompare(a.createdAt)
        ),
    [papers]
  );

  const todayKey = getLocalTodayKey();
  const activeAnnouncementCount = useMemo(
    () =>
      announcements.filter(
        (a) => a.active && (!a.expiresAt || a.expiresAt >= todayKey)
      ).length,
    [announcements, todayKey]
  );

  const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const validStreamSubjects = useMemo(() => {
    const cfg = STREAM_SUBJECTS[syllabusStream];
    return [...cfg.core, ...cfg.electiveOptions];
  }, [syllabusStream]);

  const effectiveSyllabusSubject: SubjectId = validStreamSubjects.includes(syllabusSubject)
    ? syllabusSubject
    : validStreamSubjects[0];

  const subjectUnits = useMemo(() => {
    const builtIn = SEED_LESSONS.filter((l) => l.subjectId === effectiveSyllabusSubject);
    const adminAdded = adminSyllabus.filter((l) => l.subjectId === effectiveSyllabusSubject);
    return {
      builtIn,
      adminAdded,
      combined: [...builtIn, ...adminAdded],
    };
  }, [effectiveSyllabusSubject, adminSyllabus]);

  const filteredVaultItems = useMemo(() => {
    const q = vaultSearch.trim().toLowerCase();
    return sharedVaultItems.filter((item) => {
      if (item.category !== vaultModeFilter) return false;
      if (vaultSubjectFilter !== 'all' && item.subject !== vaultSubjectFilter) return false;
      if (q) {
        const hay = `${item.titleEn} ${item.titleSi} ${item.formulaOrCore} ${item.explanationEn} ${item.explanationSi} ${item.topicTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sharedVaultItems, vaultModeFilter, vaultSubjectFilter, vaultSearch]);

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === adminPin) {
      setUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  // Paper Handlers
  const handleDirectAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!addTitle.trim()) return;
    onAddApprovedPaper({
      title: addTitle.trim(),
      titleSi: addTitleSi.trim() || undefined,
      stream: addStream,
      subject: addSubject,
      year: addYear,
      type: addType,
      link: getSafeExternalUrl(addLink.trim() || 'https://doenets.lk/pastpapers'),
      source: addSource.trim() || 'Department of Examinations',
      notes: addNotes.trim() || undefined,
      featured: addFeatured,
      isNew: addIsNew,
    });
    setAddTitle('');
    setAddTitleSi('');
    setAddLink('');
    setAddNotes('');
    setAddFeatured(false);
    setAddIsNew(true);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingPaper) return;
    onUpdatePaper(editingPaper.id, {
      title: editingPaper.title.trim(),
      titleSi: editingPaper.titleSi?.trim() || undefined,
      stream: editingPaper.stream,
      subject: editingPaper.subject,
      year: editingPaper.year,
      type: editingPaper.type,
      link: getSafeExternalUrl(editingPaper.link.trim()),
      source: editingPaper.source?.trim() || undefined,
      notes: editingPaper.notes?.trim() || undefined,
      featured: Boolean(editingPaper.featured),
      isNew: Boolean(editingPaper.isNew),
    });
    setEditingPaper(null);
  };

  const togglePendingSelect = (id: string) => {
    setSelectedPendingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllPending = () => {
    if (selectedPendingIds.length === pendingPapers.length) {
      setSelectedPendingIds([]);
    } else {
      setSelectedPendingIds(pendingPapers.map((p) => p.id));
    }
  };

  const toggleApprovedSelect = (id: string) => {
    setSelectedApprovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAllApproved = () => {
    if (selectedApprovedIds.length === approvedPapers.length) {
      setSelectedApprovedIds([]);
    } else {
      setSelectedApprovedIds(approvedPapers.map((p) => p.id));
    }
  };

  // Announcement Handlers
  const openCreateAnnouncement = () => {
    setEditingAnnId(null);
    setAnnCategory('update');
    setAnnTitleEn('');
    setAnnTitleSi('');
    setAnnMessageEn('');
    setAnnMessageSi('');
    setAnnExpiresAt('');
    setAnnActive(true);
    setAnnModalOpen(true);
  };

  const openEditAnnouncement = (ann: AnnouncementItem) => {
    setEditingAnnId(ann.id);
    setAnnCategory(ann.category);
    setAnnTitleEn(ann.titleEn);
    setAnnTitleSi(ann.titleSi ?? '');
    setAnnMessageEn(ann.messageEn);
    setAnnMessageSi(ann.messageSi ?? '');
    setAnnExpiresAt(ann.expiresAt ?? '');
    setAnnActive(ann.active);
    setAnnModalOpen(true);
  };

  const handleSaveAnnouncement = (e: FormEvent) => {
    e.preventDefault();
    if (!annTitleEn.trim() || !annMessageEn.trim()) return;
    const payload = {
      category: annCategory,
      titleEn: annTitleEn.trim(),
      titleSi: annTitleSi.trim() || undefined,
      messageEn: annMessageEn.trim(),
      messageSi: annMessageSi.trim() || undefined,
      expiresAt: annExpiresAt.trim() || undefined,
      active: annActive,
    };
    if (editingAnnId) {
      onUpdateAnnouncement(editingAnnId, payload);
    } else {
      onAddAnnouncement(payload);
    }
    setAnnModalOpen(false);
  };

  // Vault Handlers
  const openCreateVaultModal = () => {
    setEditingVaultId(null);
    setVaultFormCategory(vaultModeFilter);
    setVaultFormSubject(
      vaultSubjectFilter === 'all'
        ? vaultModeFilter === 'equations'
          ? 'physics'
          : 'biology'
        : vaultSubjectFilter
    );
    setVaultFormTopic('');
    setVaultFormTitleEn('');
    setVaultFormTitleSi('');
    setVaultFormFormula('');
    setVaultFormExpEn('');
    setVaultFormExpSi('');
    setVaultModalOpen(true);
  };

  const openEditVaultModal = (item: VaultItem) => {
    setEditingVaultId(item.id);
    setVaultFormCategory(item.category);
    setVaultFormSubject(item.subject);
    setVaultFormTopic(item.topicTag);
    setVaultFormTitleEn(item.titleEn);
    setVaultFormTitleSi(item.titleSi);
    setVaultFormFormula(item.formulaOrCore);
    setVaultFormExpEn(item.explanationEn);
    setVaultFormExpSi(item.explanationSi);
    setVaultModalOpen(true);
  };

  const handleSaveVaultModal = (e: FormEvent) => {
    e.preventDefault();
    if (!vaultFormTitleEn.trim() || !vaultFormFormula.trim()) return;
    const payload = {
      category: vaultFormCategory,
      subject: vaultFormSubject,
      topicTag: vaultFormTopic.trim() || 'General',
      titleEn: vaultFormTitleEn.trim(),
      titleSi: vaultFormTitleSi.trim() || vaultFormTitleEn.trim(),
      formulaOrCore: vaultFormFormula.trim(),
      explanationEn: vaultFormExpEn.trim() || 'Key A/L revision concept.',
      explanationSi:
        vaultFormExpSi.trim() ||
        vaultFormExpEn.trim() ||
        'විභාග පුනරීක්ෂණ සඳහා වැදගත් කරුණකි.',
    };
    if (editingVaultId) {
      onUpdateSharedVaultItem(editingVaultId, payload);
    } else {
      onAddSharedVaultItem(payload);
      setVaultModeFilter(vaultFormCategory);
    }
    setVaultModalOpen(false);
  };

  // Syllabus Unit Handler
  const handleAddUnitSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!unitTitleEnInput.trim()) return;
    const nextNum =
      unitNumberInput.trim() || String(subjectUnits.combined.length + 1).padStart(2, '0');
    onAddAdminSyllabusUnit({
      subjectId: effectiveSyllabusSubject,
      unitNumber: nextNum,
      titleEn: unitTitleEnInput.trim(),
      titleSi: unitTitleSiInput.trim() || unitTitleEnInput.trim(),
    });
    setUnitNumberInput('');
    setUnitTitleEnInput('');
    setUnitTitleSiInput('');
  };

  const handleChangePin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (cleaned.length < 4 || cleaned.length > 8) return;
    onUpdatePin(cleaned);
    setNewPin('');
    setPinSavedMsg(true);
    setTimeout(() => setPinSavedMsg(false), 3000);
  };

  const getCategoryLabel = (cat: AnnouncementCategory) => {
    if (cat === 'exam_tip') return t.admin.catExamTip;
    if (cat === 'alert') return t.admin.catAlert;
    return t.admin.catUpdate;
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto my-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-11 h-11 rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            {t.admin.lockTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {t.admin.lockSubtitle}
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-4">
          <div>
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                setPinError(false);
              }}
              placeholder={t.admin.pinPlaceholder}
              aria-label={t.admin.pinPlaceholder}
              className="w-full px-4 py-3 text-center text-lg font-mono tracking-widest rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {pinError && (
              <p className="mt-2 text-xs text-rose-500 text-center">{t.admin.invalidPin}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
          >
            <Unlock className="w-4 h-4" />
            <span>{t.admin.unlockBtn}</span>
          </button>

          <p className="text-xs text-center text-slate-400 dark:text-slate-500 font-mono">
            {t.admin.defaultPinHint}
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Lock Button */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.admin.dashboardTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.admin.dashboardSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <div className="hidden md:flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pr-2 border-r border-slate-200 dark:border-slate-800">
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5 text-emerald-500" />
              {focusSessions.length} · {totalFocusMinutes}m
            </span>
          </div>
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{t.admin.lockBtn}</span>
          </button>
        </div>
      </div>

      {/* Admin Insights Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.statApproved}</p>
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          </div>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {approvedPapers.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.statPending}</p>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          </div>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {pendingPapers.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.admin.statVaultCards}</p>
            <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
          </div>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {sharedVaultItems.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.admin.statActiveAnnouncements}
            </p>
            <Megaphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          </div>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {activeAnnouncementCount}
          </p>
        </div>
      </div>

      {/* Management Section Sub-Tabs */}
      <div
        role="tablist"
        aria-label="Admin Management Tools"
        className="flex flex-wrap gap-1.5 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]"
      >
        {(
          [
            {
              id: 'moderation' as AdminSubTab,
              label: t.admin.tabModeration,
              icon: FileText,
              count: pendingPapers.length > 0 ? pendingPapers.length : undefined,
            },
            {
              id: 'announcements' as AdminSubTab,
              label: t.admin.tabAnnouncements,
              icon: Megaphone,
              count: activeAnnouncementCount > 0 ? activeAnnouncementCount : undefined,
            },
            {
              id: 'vault' as AdminSubTab,
              label: t.admin.tabVault,
              icon: BookOpen,
            },
            {
              id: 'syllabus' as AdminSubTab,
              label: t.admin.tabSyllabus,
              icon: ListChecks,
            },
            {
              id: 'security' as AdminSubTab,
              label: t.admin.tabSecurity,
              icon: KeyRound,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSubTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {'count' in tab && tab.count !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-mono tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PAPERS & MODERATION */}
      {activeSubTab === 'moderation' && (
        <div className="space-y-6">
          {/* Pending Submissions Queue */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.admin.pendingTitle} ({pendingPapers.length})
                </h2>
                {pendingPapers.length > 0 && (
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={
                        pendingPapers.length > 0 &&
                        selectedPendingIds.length === pendingPapers.length
                      }
                      onChange={toggleAllPending}
                      className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span>{t.admin.selectAll}</span>
                  </label>
                )}
              </div>

              {selectedPendingIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {selectedPendingIds.length} {t.admin.selectedCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkApprovePapers(selectedPendingIds);
                      setSelectedPendingIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.admin.bulkApproveBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkDeletePapers(selectedPendingIds);
                      setSelectedPendingIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.admin.bulkDeleteBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPendingIds([])}
                    className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    {t.admin.clearSelection}
                  </button>
                </div>
              )}
            </div>

            {pendingPapers.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                {t.admin.pendingEmpty}
              </p>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {pendingPapers.map((paper) => {
                  const checked = selectedPendingIds.includes(paper.id);
                  return (
                    <div
                      key={paper.id}
                      className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                        checked ? 'bg-emerald-500/5' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePendingSelect(paper.id)}
                          aria-label={paper.title}
                          className="mt-1 rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500 shrink-0"
                        />
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                              {paper.year}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{SUBJECT_LABELS[paper.subject][language]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{PAPER_TYPE_LABELS[paper.type][language]}</span>
                            {paper.submittedBy && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {t.admin.submittedBy}: {paper.submittedBy}
                                </span>
                              </>
                            )}
                          </div>

                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {paper.title}
                          </p>
                          {paper.notes && (
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {paper.notes}
                            </p>
                          )}
                          <a
                            href={getSafeExternalUrl(paper.link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                          >
                            <span className="truncate max-w-xs">{paper.link}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onApprovePaper(paper.id);
                            setSelectedPendingIds((prev) => prev.filter((i) => i !== paper.id));
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{t.admin.approveBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPaper(paper)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>{t.admin.editBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeletePaper(paper.id);
                            setSelectedPendingIds((prev) => prev.filter((i) => i !== paper.id));
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.admin.rejectBtn}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Direct Add Paper */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.admin.addDirectTitle}
            </h2>

            <form onSubmit={handleDirectAdd} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  required
                  value={addTitle}
                  onChange={(e) => setAddTitle(e.target.value)}
                  placeholder={t.papers.paperTitlePlaceholder}
                  className="px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />

                <input
                  type="text"
                  value={addTitleSi}
                  onChange={(e) => setAddTitleSi(e.target.value)}
                  placeholder={
                    language === 'en'
                      ? 'Sinhala Title (Optional)'
                      : 'සිංහල මාතෘකාව (අත්‍යවශ්‍ය නොවේ)'
                  }
                  className="px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />

                <select
                  value={addStream}
                  onChange={(e) => setAddStream(e.target.value as StreamId | 'both')}
                  className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  <option value="physical">{STREAM_LABELS.physical[language]}</option>
                  <option value="biological">{STREAM_LABELS.biological[language]}</option>
                  <option value="both">{t.papers.bothStreams}</option>
                </select>

                <select
                  value={addSubject}
                  onChange={(e) => setAddSubject(e.target.value as SubjectId)}
                  className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  {ALL_SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {SUBJECT_LABELS[sub][language]}
                    </option>
                  ))}
                </select>

                <input
                  type="number"
                  min={2000}
                  max={2030}
                  value={addYear}
                  onChange={(e) => setAddYear(Number(e.target.value))}
                  className="px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />

                <select
                  value={addType}
                  onChange={(e) => setAddType(e.target.value as PaperType)}
                  className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  <option value="past_paper">{PAPER_TYPE_LABELS.past_paper[language]}</option>
                  <option value="term_test">{PAPER_TYPE_LABELS.term_test[language]}</option>
                  <option value="marking_scheme">
                    {PAPER_TYPE_LABELS.marking_scheme[language]}
                  </option>
                </select>

                <input
                  type="url"
                  value={addLink}
                  onChange={(e) => setAddLink(e.target.value)}
                  placeholder={t.papers.linkPlaceholder}
                  className="px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />

                <input
                  type="text"
                  value={addSource}
                  onChange={(e) => setAddSource(e.target.value)}
                  placeholder={t.papers.sourceLabel}
                  className="px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />

                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={addNotes}
                    onChange={(e) => setAddNotes(e.target.value)}
                    placeholder={t.papers.notesPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700 dark:text-slate-300">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={addFeatured}
                      onChange={(e) => setAddFeatured(e.target.checked)}
                      className="rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
                    />
                    <Pin className="w-3.5 h-3.5 text-amber-500" />
                    <span>{t.admin.markFeaturedLabel}</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={addIsNew}
                      onChange={(e) => setAddIsNew(e.target.checked)}
                      className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                    />
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.admin.markNewLabel}</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.admin.addDirectBtn}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Approved Papers Management Table */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.admin.manageTitle} ({approvedPapers.length})
              </h2>

              {selectedApprovedIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {selectedApprovedIds.length} {t.admin.selectedCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkUpdatePapers(selectedApprovedIds, (p) => ({
                        featured: !p.featured,
                      }));
                      setSelectedApprovedIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-500/35 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10 whitespace-nowrap"
                  >
                    <Pin className="w-3.5 h-3.5" />
                    <span>{t.admin.bulkFeatureBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkUpdatePapers(selectedApprovedIds, (p) => ({
                        isNew: !p.isNew,
                      }));
                      setSelectedApprovedIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-emerald-500/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.admin.bulkNewBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onBulkDeletePapers(selectedApprovedIds);
                      setSelectedApprovedIds([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.admin.bulkDeleteBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedApprovedIds([])}
                    className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    {t.admin.clearSelection}
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 w-10">
                      <input
                        type="checkbox"
                        checked={
                          approvedPapers.length > 0 &&
                          selectedApprovedIds.length === approvedPapers.length
                        }
                        onChange={toggleAllApproved}
                        aria-label={t.admin.selectAll}
                        className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                      />
                    </th>
                    <th className="py-2.5 px-3 font-medium">{t.papers.paperTitleLabel}</th>
                    <th className="py-2.5 px-3 font-medium">{t.papers.subjectLabel}</th>
                    <th className="py-2.5 px-3 font-medium">{t.papers.yearLabel}</th>
                    <th className="py-2.5 px-3 font-medium">{t.papers.typeLabel}</th>
                    <th className="py-2.5 px-3 font-medium text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {approvedPapers.map((paper) => {
                    const checked = selectedApprovedIds.includes(paper.id);
                    return (
                      <tr
                        key={paper.id}
                        className={`hover:bg-slate-50 dark:hover:bg-slate-900/50 ${
                          checked ? 'bg-emerald-500/5' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleApprovedSelect(paper.id)}
                            aria-label={paper.title}
                            className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 max-w-sm">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate">{paper.title}</span>
                            {paper.featured && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                                {t.admin.featuredBadge}
                              </span>
                            )}
                            {paper.isNew && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                                {t.admin.newBadge}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {SUBJECT_LABELS[paper.subject][language]}
                        </td>
                        <td className="py-2.5 px-3 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {paper.year}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {PAPER_TYPE_LABELS[paper.type][language]}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePaper(paper.id, { featured: !paper.featured })
                            }
                            aria-label={t.admin.toggleFeaturedAria}
                            title={t.admin.featuredBadge}
                            className={`p-1.5 rounded transition-colors mr-1 ${
                              paper.featured
                                ? 'text-amber-500 bg-amber-500/10'
                                : 'text-slate-400 hover:text-amber-500'
                            }`}
                          >
                            <Pin className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdatePaper(paper.id, { isNew: !paper.isNew })}
                            aria-label={t.admin.toggleNewAria}
                            title={t.admin.newBadge}
                            className={`p-1.5 rounded transition-colors mr-1 ${
                              paper.isNew
                                ? 'text-emerald-500 bg-emerald-500/10'
                                : 'text-slate-400 hover:text-emerald-500'
                            }`}
                          >
                            <Sparkles className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPaper(paper)}
                            aria-label={t.admin.editBtn}
                            className="p-1.5 text-slate-400 hover:text-emerald-500 transition-colors mr-1"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeletePaper(paper.id);
                              setSelectedApprovedIds((prev) =>
                                prev.filter((i) => i !== paper.id)
                              );
                            }}
                            aria-label={t.admin.rejectBtn}
                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENTS MANAGER */}
      {activeSubTab === 'announcements' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.admin.announcementsTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.admin.announcementsSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateAnnouncement}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{t.admin.addAnnouncementBtn}</span>
            </button>
          </div>

          {announcements.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              {t.admin.annEmpty}
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
              {announcements.map((ann) => {
                const isExpired = Boolean(ann.expiresAt && ann.expiresAt < todayKey);
                const statusLabel = isExpired
                  ? t.admin.annExpiredStatus
                  : ann.active
                    ? t.admin.annActiveStatus
                    : t.admin.annInactiveStatus;

                return (
                  <div
                    key={ann.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded-md font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                          {getCategoryLabel(ann.category)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md font-semibold ${
                            isExpired
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                              : ann.active
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {statusLabel}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {ann.expiresAt
                            ? `${t.admin.annExpiryLabel}: ${ann.expiresAt}`
                            : t.admin.annNoExpiry}
                        </span>
                      </div>

                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {language === 'si' && ann.titleSi ? ann.titleSi : ann.titleEn}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {language === 'si' && ann.messageSi ? ann.messageSi : ann.messageEn}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateAnnouncement(ann.id, { active: !ann.active })}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                          ann.active
                            ? 'border-emerald-500/35 text-emerald-700 dark:text-emerald-300 bg-emerald-500/10'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{ann.active ? t.admin.annActiveStatus : t.admin.annInactiveStatus}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditAnnouncement(ann)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>{t.admin.editBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteAnnouncement(ann.id)}
                        aria-label={t.admin.rejectBtn}
                        className="p-2 rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: FORMULA & CONCEPT VAULT MANAGER */}
      {activeSubTab === 'vault' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.admin.vaultTitle} ({sharedVaultItems.length})
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.admin.vaultSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateVaultModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>{t.admin.addVaultBtn}</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 self-start">
              <button
                type="button"
                onClick={() => setVaultModeFilter('equations')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  vaultModeFilter === 'equations'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>{t.vault.equationsMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setVaultModeFilter('concepts')}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  vaultModeFilter === 'concepts'
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.vault.conceptsMode}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 flex-1 lg:max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={vaultSearch}
                  onChange={(e) => setVaultSearch(e.target.value)}
                  placeholder={t.vault.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <select
                value={vaultSubjectFilter}
                onChange={(e) => setVaultSubjectFilter(e.target.value as 'all' | SubjectId)}
                className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              >
                <option value="all">{t.vault.allSubjects}</option>
                {ALL_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {SUBJECT_LABELS[sub][language]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredVaultItems.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
              {t.admin.vaultEmpty}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredVaultItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {SUBJECT_LABELS[item.subject][language]}
                        </span>{' '}
                        · {item.topicTag}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                        {language === 'en' ? item.titleEn : item.titleSi}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditVaultModal(item)}
                        aria-label={t.admin.editBtn}
                        className="p-1.5 text-slate-400 hover:text-emerald-500 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSharedVaultItem(item.id)}
                        aria-label={t.admin.rejectBtn}
                        className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] font-mono text-xs text-slate-900 dark:text-emerald-300 overflow-x-auto">
                    {item.formulaOrCore}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {language === 'en' ? item.explanationEn : item.explanationSi}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: SYLLABUS UNIT EDITOR */}
      {activeSubTab === 'syllabus' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.admin.syllabusTitle}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {t.admin.syllabusSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={subjectUnits.adminAdded.length === 0}
                onClick={() => onResetSyllabusSubject(effectiveSyllabusSubject)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.admin.syllabusResetSubjectBtn}</span>
              </button>

              <button
                type="button"
                disabled={adminSyllabus.length === 0}
                onClick={onResetAllAdminSyllabus}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.admin.syllabusResetAllBtn}</span>
              </button>
            </div>
          </div>

          {/* Stream & Subject Pickers + Add Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.admin.syllabusStreamLabel}
                  </label>
                  <select
                    value={syllabusStream}
                    onChange={(e) => setSyllabusStream(e.target.value as StreamId)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
                  >
                    <option value="physical">{STREAM_LABELS.physical[language]}</option>
                    <option value="biological">{STREAM_LABELS.biological[language]}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    {t.admin.syllabusSubjectLabel}
                  </label>
                  <select
                    value={effectiveSyllabusSubject}
                    onChange={(e) => setSyllabusSubject(e.target.value as SubjectId)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
                  >
                    {validStreamSubjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {SUBJECT_LABELS[sub][language]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <form
                onSubmit={handleAddUnitSubmit}
                className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="grid grid-cols-4 gap-2.5">
                  <div className="col-span-1">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.admin.syllabusUnitNumLabel}
                    </label>
                    <input
                      type="text"
                      value={unitNumberInput}
                      onChange={(e) => setUnitNumberInput(e.target.value)}
                      placeholder={String(subjectUnits.combined.length + 1).padStart(2, '0')}
                      className="w-full px-2.5 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      {t.admin.syllabusTitleEnLabel} *
                    </label>
                    <input
                      type="text"
                      required
                      value={unitTitleEnInput}
                      onChange={(e) => setUnitTitleEnInput(e.target.value)}
                      placeholder="e.g. Semiconductor Devices & Op-Amps"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {t.admin.syllabusTitleSiLabel}
                  </label>
                  <input
                    type="text"
                    value={unitTitleSiInput}
                    onChange={(e) => setUnitTitleSiInput(e.target.value)}
                    placeholder="උදා: අර්ධ සන්නායක උපාංග සහ කාරකාත්මක වර්ධක"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.admin.syllabusAddUnitBtn}</span>
                </button>
              </form>
            </div>

            {/* Existing Units List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {SUBJECT_LABELS[effectiveSyllabusSubject][language]}
                </span>
                <span className="font-mono tabular-nums">
                  {subjectUnits.combined.length} {t.admin.syllabusUnitsCount}
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                {subjectUnits.combined.map((unit) => {
                  const isAdminUnit = Boolean(unit.addedByAdmin);
                  return (
                    <div
                      key={unit.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="font-mono tabular-nums text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0">
                          {unit.unitNumber}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                            {language === 'si' && unit.titleSi ? unit.titleSi : unit.titleEn}
                          </p>
                          {language === 'en' && unit.titleSi && unit.titleSi !== unit.titleEn && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {unit.titleSi}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                            isAdminUnit
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isAdminUnit ? t.admin.syllabusAdminBadge : t.admin.syllabusCoreBadge}
                        </span>
                        {isAdminUnit && (
                          <button
                            type="button"
                            onClick={() => onDeleteAdminSyllabusUnit(unit.id)}
                            aria-label={t.admin.rejectBtn}
                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 5: PIN SECURITY */}
      {activeSubTab === 'security' && (
        <section className="max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.admin.pinSettingsTitle}
            </h2>
          </div>

          <form onSubmit={handleChangePin} className="space-y-3">
            <label className="block text-xs text-slate-500 dark:text-slate-400">
              {t.admin.newPinLabel}
            </label>
            <input
              type="password"
              minLength={4}
              maxLength={8}
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="••••"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="w-full px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
            >
              {t.admin.updatePinBtn}
            </button>
            {pinSavedMsg && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                {t.admin.pinUpdated}
              </p>
            )}
          </form>
        </section>
      )}

      {/* Edit Paper Modal */}
      {editingPaper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 my-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {t.admin.editModalTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEditingPaper(null)}
                aria-label={t.papers.cancel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.papers.paperTitleLabel}
                </label>
                <input
                  type="text"
                  required
                  value={editingPaper.title}
                  onChange={(e) => setEditingPaper({ ...editingPaper, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.subjectLabel}
                  </label>
                  <select
                    value={editingPaper.subject}
                    onChange={(e) =>
                      setEditingPaper({ ...editingPaper, subject: e.target.value as SubjectId })
                    }
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {ALL_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {SUBJECT_LABELS[sub][language]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.yearLabel}
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2030}
                    value={editingPaper.year}
                    onChange={(e) =>
                      setEditingPaper({ ...editingPaper, year: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.streamLabel}
                  </label>
                  <select
                    value={editingPaper.stream}
                    onChange={(e) =>
                      setEditingPaper({
                        ...editingPaper,
                        stream: e.target.value as StreamId | 'both',
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="physical">{STREAM_LABELS.physical[language]}</option>
                    <option value="biological">{STREAM_LABELS.biological[language]}</option>
                    <option value="both">{t.papers.bothStreams}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.typeLabel}
                  </label>
                  <select
                    value={editingPaper.type}
                    onChange={(e) =>
                      setEditingPaper({ ...editingPaper, type: e.target.value as PaperType })
                    }
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="past_paper">{PAPER_TYPE_LABELS.past_paper[language]}</option>
                    <option value="term_test">{PAPER_TYPE_LABELS.term_test[language]}</option>
                    <option value="marking_scheme">
                      {PAPER_TYPE_LABELS.marking_scheme[language]}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.papers.linkLabel}
                </label>
                <input
                  type="url"
                  value={editingPaper.link}
                  onChange={(e) => setEditingPaper({ ...editingPaper, link: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.papers.notesLabel}
                </label>
                <textarea
                  rows={2}
                  value={editingPaper.notes || ''}
                  onChange={(e) => setEditingPaper({ ...editingPaper, notes: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(editingPaper.featured)}
                    onChange={(e) =>
                      setEditingPaper({ ...editingPaper, featured: e.target.checked })
                    }
                    className="rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
                  />
                  <span>{t.admin.markFeaturedLabel}</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(editingPaper.isNew)}
                    onChange={(e) =>
                      setEditingPaper({ ...editingPaper, isNew: e.target.checked })
                    }
                    className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{t.admin.markNewLabel}</span>
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingPaper(null)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  {t.papers.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {t.admin.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Announcement Create / Edit Modal */}
      {annModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 my-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {editingAnnId ? t.admin.editAnnouncementTitle : t.admin.createAnnouncementTitle}
              </h2>
              <button
                type="button"
                onClick={() => setAnnModalOpen(false)}
                aria-label={t.papers.cancel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAnnouncement} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.admin.annCategoryLabel}
                  </label>
                  <select
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value as AnnouncementCategory)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="update">{t.admin.catUpdate}</option>
                    <option value="exam_tip">{t.admin.catExamTip}</option>
                    <option value="alert">{t.admin.catAlert}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.admin.annExpiryLabel}
                  </label>
                  <input
                    type="date"
                    value={annExpiresAt}
                    onChange={(e) => setAnnExpiresAt(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.admin.annTitleEnLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={annTitleEn}
                  onChange={(e) => setAnnTitleEn(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.admin.annTitleSiLabel}
                </label>
                <input
                  type="text"
                  value={annTitleSi}
                  onChange={(e) => setAnnTitleSi(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.admin.annMessageEnLabel} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={annMessageEn}
                  onChange={(e) => setAnnMessageEn(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.admin.annMessageSiLabel}
                </label>
                <textarea
                  rows={2}
                  value={annMessageSi}
                  onChange={(e) => setAnnMessageSi(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={annActive}
                  onChange={(e) => setAnnActive(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                />
                <span>{t.admin.annActiveLabel}</span>
              </label>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAnnModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  {t.papers.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {t.admin.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vault Create / Edit Modal */}
      {vaultModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 my-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {editingVaultId ? t.admin.editVaultTitle : t.admin.createVaultTitle}
              </h2>
              <button
                type="button"
                onClick={() => setVaultModalOpen(false)}
                aria-label={t.papers.cancel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVaultModal} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.admin.vaultCategoryLabel}
                  </label>
                  <select
                    value={vaultFormCategory}
                    onChange={(e) => setVaultFormCategory(e.target.value as VaultCategory)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="equations">{t.vault.equationsMode}</option>
                    <option value="concepts">{t.vault.conceptsMode}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.admin.vaultSubjectLabel}
                  </label>
                  <select
                    value={vaultFormSubject}
                    onChange={(e) => setVaultFormSubject(e.target.value as SubjectId)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    {ALL_SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {SUBJECT_LABELS[sub][language]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.admin.vaultTopicLabel}
                  </label>
                  <input
                    type="text"
                    value={vaultFormTopic}
                    onChange={(e) => setVaultFormTopic(e.target.value)}
                    placeholder="e.g. Mechanics"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.admin.vaultTitleEnLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    value={vaultFormTitleEn}
                    onChange={(e) => setVaultFormTitleEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    {t.admin.vaultTitleSiLabel}
                  </label>
                  <input
                    type="text"
                    value={vaultFormTitleSi}
                    onChange={(e) => setVaultFormTitleSi(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.admin.vaultFormulaLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={vaultFormFormula}
                  onChange={(e) => setVaultFormFormula(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.admin.vaultExplanationEnLabel}
                </label>
                <textarea
                  rows={2}
                  value={vaultFormExpEn}
                  onChange={(e) => setVaultFormExpEn(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.admin.vaultExplanationSiLabel}
                </label>
                <textarea
                  rows={2}
                  value={vaultFormExpSi}
                  onChange={(e) => setVaultFormExpSi(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setVaultModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  {t.papers.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {t.admin.saveChanges}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
