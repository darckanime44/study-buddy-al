import { useState, useMemo, FormEvent } from 'react';
import {
  Search,
  Plus,
  ExternalLink,
  X,
  CheckCircle2,
  FileText,
  Copy,
  Check,
  FilterX,
  Pin,
  Sparkles,
} from 'lucide-react';
import { Language, PaperItem, PaperType, StreamId, SubjectId } from '../types';
import { PAPER_TYPE_LABELS, STREAM_LABELS, SUBJECT_LABELS, TRANSLATIONS } from '../i18n';

function getSafeExternalUrl(raw: string): string {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Invalid URL
  }
  return 'https://doenets.lk/pastpapers';
}

interface PastPapersViewProps {
  language: Language;
  papers: PaperItem[];
  onSubmitPaper: (paper: Omit<PaperItem, 'id' | 'status' | 'createdAt'>) => void;
}

const ALL_SUBJECTS: SubjectId[] = [
  'combined_maths',
  'physics',
  'chemistry',
  'biology',
  'ict',
  'agri_science',
];

export function PastPapersView({ language, papers, onSubmitPaper }: PastPapersViewProps) {
  const t = TRANSLATIONS[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [streamFilter, setStreamFilter] = useState<'all' | StreamId>('all');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [yearFilter, setYearFilter] = useState<'all' | number>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | PaperType>('all');

  const [selectedPaper, setSelectedPaper] = useState<PaperItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [submitBanner, setSubmitBanner] = useState(false);

  // Submission Form State
  const [formTitle, setFormTitle] = useState('');
  const [formStream, setFormStream] = useState<StreamId | 'both'>('physical');
  const [formSubject, setFormSubject] = useState<SubjectId>('physics');
  const [formYear, setFormYear] = useState<number>(2025);
  const [formType, setFormType] = useState<PaperType>('past_paper');
  const [formLink, setFormLink] = useState('');
  const [formSubmitter, setFormSubmitter] = useState('');
  const [formNotes, setFormNotes] = useState('');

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

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(approvedPapers.map((p) => p.year)));
    return years.sort((a, b) => b - a);
  }, [approvedPapers]);

  const filteredPapers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvedPapers.filter((paper) => {
      if (streamFilter !== 'all' && paper.stream !== 'both' && paper.stream !== streamFilter) {
        return false;
      }
      if (subjectFilter !== 'all' && paper.subject !== subjectFilter) {
        return false;
      }
      if (yearFilter !== 'all' && paper.year !== yearFilter) {
        return false;
      }
      if (typeFilter !== 'all' && paper.type !== typeFilter) {
        return false;
      }
      if (q) {
        const hay = `${paper.title} ${paper.titleSi ?? ''} ${paper.source ?? ''} ${paper.notes ?? ''} ${paper.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [approvedPapers, searchQuery, streamFilter, subjectFilter, yearFilter, typeFilter]);

  const hasActiveFilters =
    searchQuery !== '' ||
    streamFilter !== 'all' ||
    subjectFilter !== 'all' ||
    yearFilter !== 'all' ||
    typeFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStreamFilter('all');
    setSubjectFilter('all');
    setYearFilter('all');
    setTypeFilter('all');
  };

  const handleCopySummary = async (paper: PaperItem) => {
    const summary = `${paper.title} (${SUBJECT_LABELS[paper.subject].en}, ${paper.year}) — ${paper.link}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedId(paper.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    onSubmitPaper({
      title: formTitle.trim(),
      stream: formStream,
      subject: formSubject,
      year: formYear,
      type: formType,
      link: formLink.trim() || 'https://doenets.lk/pastpapers',
      source: formSubmitter.trim() || 'Student Contribution',
      submittedBy: formSubmitter.trim() || 'Anonymous Student',
      notes: formNotes.trim() || undefined,
    });

    setFormTitle('');
    setFormLink('');
    setFormSubmitter('');
    setFormNotes('');
    setSubmitOpen(false);
    setSubmitBanner(true);
    setTimeout(() => setSubmitBanner(false), 5000);
  };

  const getStreamText = (stream: StreamId | 'both') => {
    if (stream === 'both') return t.papers.bothStreams;
    return STREAM_LABELS[stream][language];
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.papers.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.papers.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSubmitOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.papers.submitCta}</span>
        </button>
      </div>

      {/* Confirmation Banner */}
      {submitBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t.papers.submittedSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setSubmitBanner(false)}
            className="p-1 hover:opacity-75"
            aria-label={t.papers.closeModal}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.papers.searchPlaceholder}
              className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Stream Filter */}
          <div className="md:col-span-2">
            <select
              aria-label={t.papers.streamLabel}
              value={streamFilter}
              onChange={(e) => setStreamFilter(e.target.value as 'all' | StreamId)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">{t.papers.allStreams}</option>
              <option value="physical">{STREAM_LABELS.physical[language]}</option>
              <option value="biological">{STREAM_LABELS.biological[language]}</option>
            </select>
          </div>

          {/* Subject Filter */}
          <div className="md:col-span-2">
            <select
              aria-label={t.papers.subjectLabel}
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value as 'all' | SubjectId)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">{t.papers.allSubjects}</option>
              {ALL_SUBJECTS.map((sub) => (
                <option key={sub} value={sub}>
                  {SUBJECT_LABELS[sub][language]}
                </option>
              ))}
            </select>
          </div>

          {/* Year Filter */}
          <div className="md:col-span-2">
            <select
              aria-label={t.papers.yearLabel}
              value={yearFilter}
              onChange={(e) =>
                setYearFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
              }
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">{t.papers.allYears}</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Type Filter */}
          <div className="md:col-span-2">
            <select
              aria-label={t.papers.typeLabel}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | PaperType)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">{t.papers.allTypes}</option>
              <option value="past_paper">{PAPER_TYPE_LABELS.past_paper[language]}</option>
              <option value="term_test">{PAPER_TYPE_LABELS.term_test[language]}</option>
              <option value="marking_scheme">{PAPER_TYPE_LABELS.marking_scheme[language]}</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            {filteredPapers.length} {language === 'en' ? 'resources shown' : 'ප්‍රතිඵල පෙන්වයි'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
            >
              <FilterX className="w-3.5 h-3.5" />
              <span>{t.papers.clearFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Papers List */}
      {filteredPapers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-12 text-center space-y-3">
          <FileText className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 dark:text-slate-400">{t.papers.noResults}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {t.papers.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPapers.map((paper) => {
            const displayTitle = language === 'si' && paper.titleSi ? paper.titleSi : paper.title;
            const safeLink = getSafeExternalUrl(paper.link);
            return (
              <article
                key={paper.id}
                className={`rounded-xl border bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-4 transition-colors ${
                  paper.featured
                    ? 'border-amber-500/40 dark:border-amber-500/35 hover:border-amber-500/60'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="space-y-2">
                  {/* Unboxed clean metadata with typographic separators & curation indicators */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                        {paper.year}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{SUBJECT_LABELS[paper.subject][language]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{PAPER_TYPE_LABELS[paper.type][language]}</span>
                    </div>

                    {(paper.featured || paper.isNew) && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        {paper.featured && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25 whitespace-nowrap">
                            <Pin className="w-3 h-3" />
                            <span>{t.papers.featuredBadge}</span>
                          </span>
                        )}
                        {paper.isNew && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 whitespace-nowrap">
                            <Sparkles className="w-3 h-3" />
                            <span>{t.papers.newBadge}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {displayTitle}
                  </h3>

                  {paper.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {paper.notes}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {paper.source || getStreamText(paper.stream)}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedPaper(paper)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                    >
                      {t.papers.viewDownload}
                    </button>
                    <a
                      href={safeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.papers.openLink}: ${displayTitle}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600/20 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Paper Details / Download Modal */}
      {selectedPaper && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                      {selectedPaper.year}
                    </span>{' '}
                    · {SUBJECT_LABELS[selectedPaper.subject][language]} ·{' '}
                    {PAPER_TYPE_LABELS[selectedPaper.type][language]}
                  </p>
                  {selectedPaper.featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25">
                      <Pin className="w-3 h-3" />
                      <span>{t.papers.featuredBadge}</span>
                    </span>
                  )}
                  {selectedPaper.isNew && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                      <Sparkles className="w-3 h-3" />
                      <span>{t.papers.newBadge}</span>
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                  {language === 'si' && selectedPaper.titleSi
                    ? selectedPaper.titleSi
                    : selectedPaper.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                aria-label={t.papers.closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">{t.papers.previewNote}</p>

            <div className="space-y-3 text-sm border-t border-b border-slate-200 dark:border-slate-800 py-4">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{t.papers.streamLabel}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-right">
                  {getStreamText(selectedPaper.stream)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500 dark:text-slate-400">{t.papers.sourceLabel}</span>
                <span className="font-medium text-slate-900 dark:text-slate-100 text-right">
                  {selectedPaper.source || 'Department of Examinations'}
                </span>
              </div>
              {selectedPaper.notes && (
                <div className="pt-1">
                  <span className="text-slate-500 dark:text-slate-400 block text-xs mb-1">
                    {t.papers.notesLabel}
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                    {selectedPaper.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleCopySummary(selectedPaper)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {copiedId === selectedPaper.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t.papers.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{t.papers.copySummary}</span>
                  </>
                )}
              </button>

              <a
                href={getSafeExternalUrl(selectedPaper.link)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                <span>{t.papers.openLink}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Submit Paper Modal */}
      {submitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 my-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                  {t.papers.submitModalTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t.papers.submitModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSubmitOpen(false)}
                aria-label={t.papers.cancel}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.papers.paperTitleLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={t.papers.paperTitlePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.streamLabel}
                  </label>
                  <select
                    value={formStream}
                    onChange={(e) => setFormStream(e.target.value as StreamId | 'both')}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="physical">{STREAM_LABELS.physical[language]}</option>
                    <option value="biological">{STREAM_LABELS.biological[language]}</option>
                    <option value="both">{t.papers.bothStreams}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.subjectLabel}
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
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.yearLabel}
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2030}
                    required
                    value={formYear}
                    onChange={(e) => setFormYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.typeLabel}
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as PaperType)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                  value={formLink}
                  onChange={(e) => setFormLink(e.target.value)}
                  placeholder={t.papers.linkPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.papers.submitterLabel}
                </label>
                <input
                  type="text"
                  value={formSubmitter}
                  onChange={(e) => setFormSubmitter(e.target.value)}
                  placeholder={t.papers.submitterPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.papers.notesLabel}
                </label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder={t.papers.notesPlaceholder}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSubmitOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.papers.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                >
                  {t.papers.submitPaperBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
