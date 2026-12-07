import { useState, useEffect, useRef, FormEvent } from 'react';
import { Play, Pause, RotateCcw, CheckCircle2, Trash2, Clock, TrendingUp } from 'lucide-react';
import { FocusSession, Language, ScoreEntry, SubjectId } from '../types';
import { SUBJECT_LABELS, TRANSLATIONS } from '../i18n';

interface PracticeViewProps {
  language: Language;
  scores: ScoreEntry[];
  onAddScore: (entry: Omit<ScoreEntry, 'id'>) => void;
  onDeleteScore: (id: string) => void;
  onLogFocusSession: (session: Omit<FocusSession, 'id' | 'completedAt'>) => void;
}

const ALL_SUBJECTS: SubjectId[] = [
  'combined_maths',
  'physics',
  'chemistry',
  'biology',
  'ict',
  'agri_science',
];

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio context restriction
  }
}

function formatHMS(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PracticeView({
  language,
  scores,
  onAddScore,
  onDeleteScore,
  onLogFocusSession,
}: PracticeViewProps) {
  const t = TRANSLATIONS[language];

  // 1. Past Paper Practice Timer State
  const [paperDurationMins, setPaperDurationMins] = useState(120);
  const [paperCustomMins, setPaperCustomMins] = useState('90');
  const [paperSecondsLeft, setPaperSecondsLeft] = useState(120 * 60);
  const [paperRunning, setPaperRunning] = useState(false);

  // 2. Focus Pomodoro Timer State
  const [focusPreset, setFocusPreset] = useState<{ work: number; rest: number }>({
    work: 25,
    rest: 5,
  });
  const [focusPhase, setFocusPhase] = useState<'work' | 'rest'>('work');
  const [focusSubject, setFocusSubject] = useState<SubjectId>('physics');
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusToast, setFocusToast] = useState(false);

  // 3. Score Tracker Form State
  const [scoreSubject, setScoreSubject] = useState<SubjectId>('physics');
  const [paperName, setPaperName] = useState('');
  const [marks, setMarks] = useState('75');
  const [timeTaken, setTimeTaken] = useState('120');
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);

  const paperIntervalRef = useRef<number | null>(null);
  const focusIntervalRef = useRef<number | null>(null);

  // Paper Timer Effect
  useEffect(() => {
    if (!paperRunning) return;
    paperIntervalRef.current = window.setInterval(() => {
      setPaperSecondsLeft((prev) => {
        if (prev <= 1) {
          setPaperRunning(false);
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (paperIntervalRef.current) clearInterval(paperIntervalRef.current);
    };
  }, [paperRunning]);

  // Focus Timer Effect
  useEffect(() => {
    if (!focusRunning) return;
    focusIntervalRef.current = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          playGentleChime();
          if (focusPhase === 'work') {
            onLogFocusSession({
              subject: focusSubject,
              durationMinutes: focusPreset.work,
              mode: 'focus',
            });
            setFocusToast(true);
            setTimeout(() => setFocusToast(false), 3500);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (focusIntervalRef.current) clearInterval(focusIntervalRef.current);
    };
  }, [focusRunning, focusPhase, focusSubject, focusPreset.work, onLogFocusSession]);

  const selectPaperPreset = (mins: number) => {
    setPaperRunning(false);
    setPaperDurationMins(mins);
    setPaperSecondsLeft(mins * 60);
  };

  const applyElapsedToScore = () => {
    const elapsedSecs = paperDurationMins * 60 - paperSecondsLeft;
    const elapsedMins = Math.max(1, Math.round(elapsedSecs / 60));
    setTimeTaken(String(elapsedMins));
  };

  const selectFocusPreset = (work: number, rest: number) => {
    setFocusRunning(false);
    setFocusPreset({ work, rest });
    setFocusPhase('work');
    setFocusSecondsLeft(work * 60);
  };

  const switchFocusPhase = (phase: 'work' | 'rest') => {
    setFocusRunning(false);
    setFocusPhase(phase);
    setFocusSecondsLeft((phase === 'work' ? focusPreset.work : focusPreset.rest) * 60);
  };

  const saveElapsedFocusNow = () => {
    const targetSecs = (focusPhase === 'work' ? focusPreset.work : focusPreset.rest) * 60;
    const elapsedMins = Math.max(1, Math.round((targetSecs - focusSecondsLeft) / 60));
    onLogFocusSession({
      subject: focusSubject,
      durationMinutes: elapsedMins,
      mode: 'focus',
    });
    setFocusToast(true);
    setTimeout(() => setFocusToast(false), 3500);
  };

  const handleScoreSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!paperName.trim()) return;
    const numMarks = Math.min(100, Math.max(0, Number(marks) || 0));
    const numTime = Math.max(1, Number(timeTaken) || 60);

    onAddScore({
      subject: scoreSubject,
      paperName: paperName.trim(),
      marks: numMarks,
      timeTakenMinutes: numTime,
      date: new Date().toISOString().slice(0, 10),
    });
    setPaperName('');
  };

  // Chart calculations
  const chronologicalScores = [...scores].sort((a, b) => a.date.localeCompare(b.date));
  const chartWidth = 640;
  const chartHeight = 220;
  const padX = 40;
  const padY = 20;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padY * 2;

  const chartPoints = chronologicalScores.map((entry, idx) => {
    const x =
      chronologicalScores.length === 1
        ? padX + innerW / 2
        : padX + (idx / (chronologicalScores.length - 1)) * innerW;
    const y = padY + innerH - (entry.marks / 100) * innerH;
    return { ...entry, x, y };
  });

  const polylinePoints = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints =
    chartPoints.length >= 2
      ? `${chartPoints[0].x},${padY + innerH} ${polylinePoints} ${chartPoints[chartPoints.length - 1].x},${padY + innerH}`
      : '';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t.practice.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.practice.subtitle}</p>
      </div>

      {/* Top Grid: Past Paper Timer & Pomodoro Focus Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Past Paper Timer */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.practice.paperTimerTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.practice.paperTimerSubtitle}
                </p>
              </div>
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            </div>

            {/* Presets */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => selectPaperPreset(120)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  paperDurationMins === 120
                    ? 'border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.practice.mcqPreset}
              </button>
              <button
                type="button"
                onClick={() => selectPaperPreset(180)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                  paperDurationMins === 180
                    ? 'border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {t.practice.essayPreset}
              </button>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={5}
                  max={300}
                  value={paperCustomMins}
                  onChange={(e) => setPaperCustomMins(e.target.value)}
                  aria-label={t.practice.customMinutes}
                  className="w-16 px-2 py-1.5 text-xs font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => selectPaperPreset(Math.max(5, Number(paperCustomMins) || 60))}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {t.practice.customMinutes}
                </button>
              </div>
            </div>
          </div>

          <div className="py-4 text-center">
            <div className="text-4xl sm:text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
              {formatHMS(paperSecondsLeft)}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaperRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                {paperRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{paperRunning ? t.practice.pause : t.practice.start}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaperRunning(false);
                  setPaperSecondsLeft(paperDurationMins * 60);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.practice.reset}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={applyElapsedToScore}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {t.practice.useTimeForScore}
            </button>
          </div>
        </section>

        {/* Study Focus Timer */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t.practice.focusTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {t.practice.focusSubtitle}
                </p>
              </div>
              <select
                aria-label={t.papers.subjectLabel}
                value={focusSubject}
                onChange={(e) => setFocusSubject(e.target.value as SubjectId)}
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                {ALL_SUBJECTS.map((sub) => (
                  <option key={sub} value={sub}>
                    {SUBJECT_LABELS[sub][language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { w: 25, r: 5, label: t.practice.pomodoro25 },
                  { w: 50, r: 10, label: t.practice.deep50 },
                  { w: 90, r: 15, label: t.practice.sprint90 },
                ].map((preset) => (
                  <button
                    key={preset.w}
                    type="button"
                    onClick={() => selectFocusPreset(preset.w, preset.r)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      focusPreset.work === preset.w
                        ? 'border-emerald-600 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => switchFocusPhase(focusPhase === 'work' ? 'rest' : 'work')}
                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 underline"
              >
                {focusPhase === 'work' ? t.practice.switchToBreak : t.practice.switchToFocus}
              </button>
            </div>
          </div>

          <div className="py-4 text-center space-y-1">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {focusPhase === 'work' ? t.practice.focusPhase : t.practice.breakPhase}
            </p>
            <div className="text-4xl sm:text-5xl font-bold font-mono tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
              {formatHMS(focusSecondsLeft)}
            </div>
            {focusToast && (
              <p className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.practice.focusLoggedToast}</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFocusRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
              >
                {focusRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{focusRunning ? t.practice.pause : t.practice.start}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSecondsLeft(
                    (focusPhase === 'work' ? focusPreset.work : focusPreset.rest) * 60
                  );
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.practice.reset}</span>
              </button>
            </div>

            {focusPhase === 'work' && (
              <button
                type="button"
                onClick={saveElapsedFocusNow}
                className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                {t.practice.logFocusNow}
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Score Tracker & Visual Progression Chart */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 sm:p-8 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            {t.practice.scoreTrackerTitle}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t.practice.scoreTrackerSubtitle}
          </p>
        </div>

        {/* Score Entry Form */}
        <form onSubmit={handleScoreSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.papers.subjectLabel}
            </label>
            <select
              value={scoreSubject}
              onChange={(e) => setScoreSubject(e.target.value as SubjectId)}
              className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {ALL_SUBJECTS.map((sub) => (
                <option key={sub} value={sub}>
                  {SUBJECT_LABELS[sub][language]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.practice.paperNameLabel}
            </label>
            <input
              type="text"
              required
              value={paperName}
              onChange={(e) => setPaperName(e.target.value)}
              placeholder={t.practice.paperNamePlaceholder}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {t.practice.marksLabel}
            </label>
            <input
              type="number"
              min={0}
              max={100}
              required
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-1">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 truncate">
              {t.practice.minsShort}
            </label>
            <input
              type="number"
              min={1}
              max={360}
              required
              value={timeTaken}
              onChange={(e) => setTimeTaken(e.target.value)}
              className="w-full px-2.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full px-4 py-2.5 min-h-[42px] text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors whitespace-nowrap"
            >
              {t.practice.logScoreBtn}
            </button>
          </div>
        </form>

        {/* Score Progression Chart */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t.practice.chartTitle}</span>
            </h3>
            {hoveredPointId && (
              <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {(() => {
                  const pt = chartPoints.find((p) => p.id === hoveredPointId);
                  return pt ? `${pt.paperName} — ${pt.marks}%` : '';
                })()}
              </span>
            )}
          </div>

          {chronologicalScores.length < 2 ? (
            <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              {t.practice.chartEmpty}
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full min-w-[460px] h-56 select-none"
                role="img"
                aria-label={t.practice.chartTitle}
              >
                <defs>
                  <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines (0, 25, 50, 75, 100) */}
                {[0, 25, 50, 75, 100].map((val) => {
                  const y = padY + innerH - (val / 100) * innerH;
                  return (
                    <g key={val}>
                      <line
                        x1={padX}
                        y1={y}
                        x2={chartWidth - padX}
                        y2={y}
                        stroke="currentColor"
                        className="text-slate-200 dark:text-slate-800"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padX - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Area & Line */}
                <polygon points={areaPoints} fill="url(#scoreAreaGrad)" />
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />

                {/* Data Nodes */}
                {chartPoints.map((pt) => {
                  const isHovered = hoveredPointId === pt.id;
                  return (
                    <g
                      key={pt.id}
                      onMouseEnter={() => setHoveredPointId(pt.id)}
                      onMouseLeave={() => setHoveredPointId(null)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isHovered ? 6 : 4}
                        className="fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-[#111827]"
                        strokeWidth="2"
                      />
                      <text
                        x={pt.x}
                        y={chartHeight - 4}
                        textAnchor="middle"
                        className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                      >
                        {pt.date.slice(5)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Attempt History Table */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {t.practice.historyTitle}
          </h3>
          {scores.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">{t.practice.noScoresYet}</p>
          ) : (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">{t.practice.paperNameLabel}</th>
                    <th className="py-2.5 px-4 font-medium">{t.papers.subjectLabel}</th>
                    <th className="py-2.5 px-4 font-medium text-right">{t.practice.marksLabel}</th>
                    <th className="py-2.5 px-4 font-medium text-right">
                      {t.practice.timeTakenLabel}
                    </th>
                    <th className="py-2.5 px-4 font-medium text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {[...scores]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .map((entry) => (
                      <tr
                        key={entry.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                      >
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          <div>{entry.paperName}</div>
                          <div className="text-xs text-slate-400 font-mono tabular-nums">
                            {entry.date}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 text-xs">
                          {SUBJECT_LABELS[entry.subject][language]}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                          {entry.marks}%
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {entry.timeTakenMinutes} {t.practice.minsShort}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteScore(entry.id)}
                            aria-label={t.practice.deleteEntry}
                            className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
