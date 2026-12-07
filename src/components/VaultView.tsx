import { useState, useMemo, FormEvent } from 'react';
import { Search, Plus, X, Trash2, BookOpen, Calculator } from 'lucide-react';
import { Language, SubjectId, VaultCategory, VaultItem } from '../types';
import { SUBJECT_LABELS, TRANSLATIONS } from '../i18n';

interface VaultViewProps {
  language: Language;
  items: VaultItem[];
  onAddItem: (item: Omit<VaultItem, 'id' | 'isCustom'>) => void;
  onDeleteItem: (id: string) => void;
}

const ALL_SUBJECTS: SubjectId[] = [
  'combined_maths',
  'physics',
  'chemistry',
  'biology',
  'ict',
  'agri_science',
];

export function VaultView({ language, items, onAddItem, onDeleteItem }: VaultViewProps) {
  const t = TRANSLATIONS[language];

  const [mode, setMode] = useState<VaultCategory>('equations');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Add custom note form state
  const [formCategory, setFormCategory] = useState<VaultCategory>('equations');
  const [formSubject, setFormSubject] = useState<SubjectId>('physics');
  const [formTitle, setFormTitle] = useState('');
  const [formFormula, setFormFormula] = useState('');
  const [formExplanation, setFormExplanation] = useState('');
  const [formTopic, setFormTopic] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (item.category !== mode) return false;
      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;
      if (q) {
        const hay = `${item.titleEn} ${item.titleSi} ${item.formulaOrCore} ${item.explanationEn} ${item.explanationSi} ${item.topicTag}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, mode, subjectFilter, searchQuery]);

  const handleOpenAdd = () => {
    setFormCategory(mode);
    setFormSubject(subjectFilter === 'all' ? (mode === 'equations' ? 'physics' : 'biology') : subjectFilter);
    setModalOpen(true);
  };

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formFormula.trim()) return;
    onAddItem({
      category: formCategory,
      subject: formSubject,
      titleEn: formTitle.trim(),
      titleSi: formTitle.trim(),
      formulaOrCore: formFormula.trim(),
      explanationEn: formExplanation.trim() || 'Custom revision note.',
      explanationSi: formExplanation.trim() || 'පුනරීක්ෂණ සටහන.',
      topicTag: formTopic.trim() || 'General',
    });
    setFormTitle('');
    setFormFormula('');
    setFormExplanation('');
    setFormTopic('');
    setMode(formCategory);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t.vault.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.vault.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t.vault.addCardBtn}</span>
        </button>
      </div>

      {/* Mode Switcher + Search + Subject Filter */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Vault Mode"
          className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'equations'}
            onClick={() => setMode('equations')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'equations'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>{t.vault.equationsMode}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'concepts'}
            onClick={() => setMode('concepts')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'concepts'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.vault.conceptsMode}</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 lg:max-w-xl">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.vault.searchPlaceholder}
              className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <select
            aria-label={t.papers.subjectLabel}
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

      {/* Vault Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          {t.vault.noMatches}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {SUBJECT_LABELS[item.subject][language]}
                      </span>
                      <span aria-hidden="true" className="mx-2">
                        ·
                      </span>
                      <span>{item.topicTag}</span>
                    </p>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {language === 'en' ? item.titleEn : item.titleSi}
                    </h2>
                  </div>

                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={t.vault.deleteCard}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="px-3.5 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 font-mono text-sm text-slate-900 dark:text-emerald-300 overflow-x-auto">
                  {item.formulaOrCore}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {language === 'en' ? item.explanationEn : item.explanationSi}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Custom Note Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                {t.vault.addCardTitle}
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

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.vault.categoryLabel}
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as VaultCategory)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="equations">{t.vault.equationsMode}</option>
                    <option value="concepts">{t.vault.conceptsMode}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.papers.subjectLabel}
                  </label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value as SubjectId)}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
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
                    {t.vault.titleLabel} *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.vault.topicLabel}
                  </label>
                  <input
                    type="text"
                    value={formTopic}
                    onChange={(e) => setFormTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.vault.formulaLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={formFormula}
                  onChange={(e) => setFormFormula(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.vault.explanationLabel}
                </label>
                <textarea
                  rows={2}
                  value={formExplanation}
                  onChange={(e) => setFormExplanation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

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
                  {t.vault.saveCard}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
