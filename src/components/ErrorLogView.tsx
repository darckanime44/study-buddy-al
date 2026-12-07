import { useState, useMemo, FormEvent } from 'react';
import {
  Search,
  Plus,
  Check,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  CheckCircle2,
  BookMarked,
} from 'lucide-react';
import { ErrorLogEntry, Language, SubjectId } from '../types';
import { SUBJECT_LABELS, TRANSLATIONS } from '../i18n';

interface ErrorLogViewProps {
  language: Language;
  entries: ErrorLogEntry[];
  onAddEntry: (entry: Omit<ErrorLogEntry, 'id' | 'createdAt'>) => void;
  onUpdateEntry: (id: string, updates: Partial<ErrorLogEntry>) => void;
  onToggleMastered: (id: string) => void;
  onDeleteEntry: (id: string) => void;
}

const ALL_SUBJECTS: SubjectId[] = [
  'combined_maths',
  'physics',
  'chemistry',
  'biology',
  'ict',
  'agri_science',
];

export function ErrorLogView({
  language,
  entries,
  onAddEntry,
  onUpdateEntry,
  onToggleMastered,
  onDeleteEntry,
}: ErrorLogViewProps) {
  const t = TRANSLATIONS[language];

  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'needs_review' | 'mastered'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formSubject, setFormSubject] = useState<SubjectId>('physics');
  const [formTopic, setFormTopic] = useState('');
  const [formSource, setFormSource] = useState('');
  const [formMistake, setFormMistake] = useState('');
  const [formSolution, setFormSolution] = useState('');
  const [formMastered, setFormMastered] = useState(false);

  const totalCount = entries.length;
  const masteredCount = entries.filter((e) => e.mastered).length;
  const needsReviewCount = totalCount - masteredCount;

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((entry) => {
        if (subjectFilter !== 'all' && entry.subject !== subjectFilter) return false;
        if (statusFilter === 'needs_review' && entry.mastered) return false;
        if (statusFilter === 'mastered' && !entry.mastered) return false;
        if (q) {
          const hay = `${entry.topic} ${entry.source} ${entry.mistakeNote} ${entry.correctConcept} ${SUBJECT_LABELS[entry.subject].en} ${SUBJECT_LABELS[entry.subject].si}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [entries, subjectFilter, statusFilter, searchQuery]);

  const openAddModal = () => {
    setEditingId(null);
    setFormSubject(subjectFilter === 'all' ? 'physics' : subjectFilter);
    setFormTopic('');
    setFormSource('');
    setFormMistake('');
    setFormSolution('');
    setFormMastered(false);
    setModalOpen(true);
  };

  const openEditModal = (entry: ErrorLogEntry) => {
    setEditingId(entry.id);
    setFormSubject(entry.subject);
    setFormTopic(entry.topic);
    setFormSource(entry.source);
    setFormMistake(entry.mistakeNote);
    setFormSolution(entry.correctConcept);
    setFormMastered(entry.mastered);
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formTopic.trim() || !formSource.trim() || !formMistake.trim() || !formSolution.trim()) {
      return;
    }
    if (editingId) {
      onUpdateEntry(editingId, {
        subject: formSubject,
        topic: formTopic.trim(),
        source: formSource.trim(),
        mistakeNote: formMistake.trim(),
        correctConcept: formSolution.trim(),
        mastered: formMastered,
      });
    } else {
      onAddEntry({
        subject: formSubject,
        topic: formTopic.trim(),
        source: formSource.trim(),
        mistakeNote: formMistake.trim(),
        correctConcept: formSolution.trim(),
        mastered: formMastered,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.errorLog.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.errorLog.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.errorLog.addEntryBtn}</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.errorLog.totalCount}</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {totalCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.errorLog.needsReviewCount}
          </p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {needsReviewCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.errorLog.masteredCount}</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {masteredCount}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Review Status"
          className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 self-start"
        >
          {(
            [
              { id: 'all', label: t.errorLog.filterAllStatus },
              { id: 'needs_review', label: t.errorLog.filterNeedsReview },
              { id: 'mastered', label: t.errorLog.filterMastered },
            ] as const
          ).map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.errorLog.searchPlaceholder}
              className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            aria-label={t.errorLog.subjectLabel}
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value as 'all' | SubjectId)}
            className="px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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

      {/* Entries List */}
      {filteredEntries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-12 text-center space-y-3">
          <BookMarked className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.errorLog.emptyState}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 sm:p-6 space-y-4"
            >
              {/* Top Row: Unboxed Metadata & Controls */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      {SUBJECT_LABELS[entry.subject][language]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{entry.createdAt.slice(0, 10)}</span>
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {entry.source}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleMastered(entry.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                      entry.mastered
                        ? 'border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {entry.mastered ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {entry.mastered
                        ? t.errorLog.statusMastered
                        : t.errorLog.statusNeedsReview}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(entry)}
                    aria-label={t.errorLog.editBtn}
                    className="p-2 text-slate-400 hover:text-emerald-500 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    aria-label={t.errorLog.deleteBtn}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mistake vs Solution Split */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {t.errorLog.mistakeLabel}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {entry.mistakeNote}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {t.errorLog.solutionLabel}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {entry.correctConcept}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 my-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {editingId ? t.errorLog.modalTitleEdit : t.errorLog.modalTitleAdd}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.papers.cancel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.errorLog.subjectLabel}
                  </label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value as SubjectId)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                    {t.errorLog.topicLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTopic}
                    onChange={(e) => setFormTopic(e.target.value)}
                    placeholder={t.errorLog.topicPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.errorLog.sourceLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={formSource}
                  onChange={(e) => setFormSource(e.target.value)}
                  placeholder={t.errorLog.sourcePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.errorLog.mistakeLabel} *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formMistake}
                  onChange={(e) => setFormMistake(e.target.value)}
                  placeholder={t.errorLog.mistakePlaceholder}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.errorLog.solutionLabel} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formSolution}
                  onChange={(e) => setFormSolution(e.target.value)}
                  placeholder={t.errorLog.solutionPlaceholder}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="button"
                onClick={() => setFormMastered((prev) => !prev)}
                className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200"
              >
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    formMastered
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {formMastered && <Check className="w-3.5 h-3.5" />}
                </span>
                <span>{t.errorLog.masteredCheckbox}</span>
              </button>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  {t.papers.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  {t.errorLog.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
