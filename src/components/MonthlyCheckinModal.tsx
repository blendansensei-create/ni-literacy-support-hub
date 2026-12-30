import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Save,
  TrendingDown,
  TrendingUp,
  Minus,
  X,
  XCircle,
} from 'lucide-react';
import {
  MONTHLY_SET_KEYS,
  getDefaultMonthLabel,
  getMonthlyCheckinSet,
  getNextRecommendedSetKey,
  getUpcomingMonthSuggestions,
  scoreMonthlyCheckin,
} from '../data/monthlyCheckins';
import {
  Group,
  MonthlyCheckinResult,
  MonthlyCheckinSetKey,
  Pupil,
  YearGroup,
  getStrandDefinition,
} from '../types/literacy';

interface MonthlyCheckinModalProps {
  isOpen: boolean;
  initialPupil: Pupil | null;
  pupils: Pupil[];
  groups: Group[];
  onClose: () => void;
  onSaveMonthlyCheckin: (pupilId: string, result: MonthlyCheckinResult) => void;
}

type ModalStage = 'setup' | 'quiz' | 'complete';

const YEAR_GROUPS: YearGroup[] = ['P4', 'P5', 'P6', 'P7'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function MonthlyCheckinModal({
  isOpen,
  initialPupil,
  pupils,
  groups,
  onClose,
  onSaveMonthlyCheckin,
}: MonthlyCheckinModalProps) {
  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const defaultPupil = initialPupil ?? pupils[0] ?? null;
  const defaultYear: YearGroup =
    (defaultPupil && groupMap.get(defaultPupil.groupId)?.yearGroup) ?? 'P5';
  const defaultSetKey: MonthlyCheckinSetKey = getNextRecommendedSetKey(
    defaultPupil,
    defaultYear,
  );

  const monthSuggestions = useMemo(() => getUpcomingMonthSuggestions(), []);

  const [selectedPupilId, setSelectedPupilId] = useState<string>(
    defaultPupil?.id ?? '',
  );
  const [selectedYear, setSelectedYear] = useState<YearGroup>(defaultYear);
  const [selectedSetKey, setSelectedSetKey] =
    useState<MonthlyCheckinSetKey>(defaultSetKey);
  const [monthLabel, setMonthLabel] = useState<string>(() =>
    getDefaultMonthLabel(),
  );
  const [stage, setStage] = useState<ModalStage>('setup');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showTeacherResults, setShowTeacherResults] = useState(false);
  const [showQuestionReview, setShowQuestionReview] = useState(false);

  const selectedPupil = useMemo(
    () => pupils.find((p) => p.id === selectedPupilId) ?? null,
    [pupils, selectedPupilId],
  );

  const activeSet = useMemo(
    () => getMonthlyCheckinSet(selectedYear, selectedSetKey),
    [selectedYear, selectedSetKey],
  );

  const completedSetKeysForYear = useMemo(() => {
    const history = selectedPupil?.monthlyCheckins ?? [];
    return new Set(
      history
        .filter((item) => item.yearGroup === selectedYear)
        .map((item) => item.setKey),
    );
  }, [selectedPupil, selectedYear]);

  const questions = activeSet.questions;
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex] ?? questions[0];

  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers],
  );

  const result = useMemo<MonthlyCheckinResult | null>(() => {
    if (stage !== 'complete') return null;
    return scoreMonthlyCheckin(activeSet, answers, monthLabel);
  }, [stage, activeSet, answers, monthLabel]);

  const comparisonTarget = useMemo(() => {
    if (!selectedPupil) return null;
    const prevCheckins = selectedPupil.monthlyCheckins ?? [];
    if (prevCheckins.length > 0) {
      const latest = prevCheckins[prevCheckins.length - 1];
      return {
        label: `Previous (${latest.monthLabel})`,
        percent: latest.totalPercent,
      };
    }
    if (selectedPupil.inAppBaseline) {
      return {
        label: 'In-App Baseline',
        percent: selectedPupil.inAppBaseline.percentScore,
      };
    }
    return null;
  }, [selectedPupil]);

  if (!isOpen) return null;

  const handlePupilChange = (nextId: string) => {
    setSelectedPupilId(nextId);
    const nextPupil = pupils.find((p) => p.id === nextId) ?? null;
    const nextYear =
      (nextPupil && groupMap.get(nextPupil.groupId)?.yearGroup) ?? selectedYear;
    setSelectedYear(nextYear);
    setSelectedSetKey(getNextRecommendedSetKey(nextPupil, nextYear));
  };

  const handleYearChange = (nextYear: YearGroup) => {
    setSelectedYear(nextYear);
    setSelectedSetKey(getNextRecommendedSetKey(selectedPupil, nextYear));
  };

  const handleStartCheckin = () => {
    if (!selectedPupil) return;
    setAnswers({});
    setCurrentIndex(0);
    setShowTeacherResults(false);
    setShowQuestionReview(false);
    setStage('quiz');
  };

  const handleSelectOption = (optionIdx: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setStage('complete');
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSave = () => {
    if (!selectedPupil || !result) return;
    onSaveMonthlyCheckin(selectedPupil.id, result);
  };

  const progressPct = Math.round(((currentIndex + 1) / totalQuestions) * 100);
  const currentAnswer = answers[currentQuestion.id];
  const isReadingQuestion = currentQuestion.part === 'reading';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="monthly-checkin-modal-title"
    >
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFBEB] border-2 border-amber-200/90 shadow-2xl overflow-hidden flex flex-col max-h-[94vh] text-[#1E293B] font-storybook">
        {/* Top Bar */}
        <header className="px-5 sm:px-7 py-4 bg-[#FEF9E7] border-b border-amber-200/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 border border-amber-300/80 text-amber-900 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="monthly-checkin-modal-title"
                className="text-base sm:text-lg font-extrabold text-[#1E293B] truncate"
              >
                {stage === 'setup'
                  ? 'Monthly Literacy Check-in'
                  : `${activeSet.title} · ${monthLabel.trim() || getDefaultMonthLabel()}`}
              </h2>
              <p className="text-xs text-slate-600 truncate">
                {selectedPupil
                  ? `${selectedPupil.name} (${selectedPupil.code}) · 100% Offline`
                  : 'Short 7-question progress check · 100% Offline'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Monthly Check-in"
            className="p-2 rounded-xl text-slate-500 hover:text-[#1E293B] hover:bg-amber-100/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          {/* STAGE 1: SETUP */}
          {stage === 'setup' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="rounded-2xl bg-white/80 border border-amber-200/80 p-5 sm:p-6 space-y-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100/90 text-[#14532D] border border-emerald-200">
                    Short Progress Check · 7 Questions (~4 mins)
                  </span>
                  <h3 className="mt-3 text-xl sm:text-2xl font-extrabold text-[#1E293B]">
                    Ready for a quick Monthly Check-in?
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    A short, low-stress mini reading passage (3 questions) and 4
                    quick GPS checks. Rotating sets keep each month fresh without
                    overwriting earlier scores.
                  </p>
                </div>

                {/* Pupil Picker */}
                <div>
                  <label
                    htmlFor="monthly-pupil-select"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    Pupil
                  </label>
                  <select
                    id="monthly-pupil-select"
                    value={selectedPupilId}
                    onChange={(e) => handlePupilChange(e.target.value)}
                    className="w-full px-4 py-3 text-base font-bold bg-[#FFFBEB] border-2 border-amber-200 rounded-2xl text-[#1E293B] focus:outline-none focus:border-[#166534]"
                  >
                    {pupils.map((p) => {
                      const g = groupMap.get(p.groupId);
                      const count = p.monthlyCheckins?.length ?? 0;
                      return (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.code}) — {g?.yearGroup ?? 'P5'}
                          {count > 0 ? ` · ${count} saved` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Year Group Selector */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    Year Group Level
                  </span>
                  <div className="grid grid-cols-4 gap-2.5">
                    {YEAR_GROUPS.map((yg) => {
                      const active = selectedYear === yg;
                      return (
                        <button
                          key={yg}
                          type="button"
                          onClick={() => handleYearChange(yg)}
                          className={`py-2.5 rounded-2xl text-base font-extrabold border-2 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#14532D] text-white border-[#14532D] shadow-xs'
                              : 'bg-[#FFFBEB] text-[#1E293B] border-amber-200 hover:border-amber-400'
                          }`}
                        >
                          {yg}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Rotating Set Picker & Month Label */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="monthly-set-select"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Rotating Question Set
                    </label>
                    <select
                      id="monthly-set-select"
                      value={selectedSetKey}
                      onChange={(e) =>
                        setSelectedSetKey(e.target.value as MonthlyCheckinSetKey)
                      }
                      className="w-full px-3.5 py-2.5 text-sm font-bold bg-[#FFFBEB] border-2 border-amber-200 rounded-2xl text-[#1E293B] focus:outline-none focus:border-[#166534]"
                    >
                      {MONTHLY_SET_KEYS.map((key) => {
                        const candidate = getMonthlyCheckinSet(selectedYear, key);
                        const alreadyDone = completedSetKeysForYear.has(key);
                        return (
                          <option key={key} value={key}>
                            {candidate.setLabel} — “{candidate.passageTitle}”
                            {alreadyDone ? ' (Completed)' : ' (Fresh)'}
                          </option>
                        );
                      })}
                    </select>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Auto-picked next fresh set for {selectedPupil?.name ?? 'pupil'}.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="monthly-label-input"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Month Label
                    </label>
                    <input
                      id="monthly-label-input"
                      type="text"
                      value={monthLabel}
                      onChange={(e) => setMonthLabel(e.target.value)}
                      placeholder="e.g. January 2027"
                      className="w-full px-3.5 py-2.5 text-sm font-bold bg-[#FFFBEB] border-2 border-amber-200 rounded-2xl text-[#1E293B] focus:outline-none focus:border-[#166534]"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {monthSuggestions.slice(0, 4).map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setMonthLabel(suggestion)}
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            monthLabel === suggestion
                              ? 'bg-[#14532D] text-white border-[#14532D]'
                              : 'bg-amber-50 text-amber-950 border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Preview Box */}
                <div className="rounded-2xl bg-[#FEF9E7] border border-amber-200/80 px-4 py-3 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-[#1E293B]">
                      {activeSet.setLabel}:
                    </strong>{' '}
                    “{activeSet.passageTitle}” (3 Reading + 4 GPS)
                  </span>
                  {selectedPupil?.inAppBaseline && (
                    <span className="font-mono-tabular font-bold text-[#14532D]">
                      Baseline: {selectedPupil.inAppBaseline.percentScore}%
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-2xl text-sm font-bold text-slate-600 hover:bg-amber-100/70 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!selectedPupil}
                  onClick={handleStartCheckin}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl text-base font-extrabold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-45 shadow-sm transition-colors cursor-pointer"
                >
                  Start Monthly Check-in
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 2: DISTRACTION-FREE QUIZ */}
          {stage === 'quiz' && (
            <div className="space-y-5">
              {/* Gentle Progress Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm font-bold">
                  <span className="inline-flex items-center gap-2 text-[#14532D]">
                    {isReadingQuestion ? (
                      <>
                        <BookOpen className="w-4 h-4" />
                        Part 1 · Mini Story
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Part 2 · Grammar, Punctuation &amp; Spelling
                      </>
                    )}
                  </span>
                  <span className="font-mono-tabular text-slate-700">
                    Question {currentIndex + 1} of {totalQuestions}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-amber-100 border border-amber-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#166534] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Question Layout */}
              <div
                className={
                  isReadingQuestion
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
                    : 'max-w-2xl mx-auto'
                }
              >
                {/* Warm Cream Storybook Mini Passage */}
                {isReadingQuestion && (
                  <aside className="lg:col-span-5 rounded-3xl bg-[#FEF9E7] border-2 border-amber-200/90 p-5 sm:p-6 space-y-3 shadow-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                        Read Carefully
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {activeSet.yearGroup} · {activeSet.setLabel}
                      </span>
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B]">
                      {activeSet.passageTitle}
                    </h3>
                    <p className="text-base sm:text-[17px] leading-[1.85] tracking-[0.01em] text-[#1E293B]">
                      {activeSet.passage}
                    </p>
                  </aside>
                )}

                {/* Question & Tap-Friendly Options */}
                <section
                  className={
                    isReadingQuestion
                      ? 'lg:col-span-7 rounded-3xl bg-white border-2 border-amber-200/80 p-5 sm:p-6 space-y-5 shadow-xs'
                      : 'rounded-3xl bg-white border-2 border-amber-200/80 p-6 sm:p-7 space-y-5 shadow-xs'
                  }
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-950">
                        Q{currentIndex + 1}
                      </span>
                      {currentQuestion.skill && (
                        <span className="text-xs font-bold text-slate-500">
                          {currentQuestion.skill}
                        </span>
                      )}
                      {currentQuestion.gpsTopic && (
                        <span className="text-xs font-bold text-slate-500">
                          {currentQuestion.gpsTopic}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-[#1E293B] leading-snug whitespace-pre-line">
                      {currentQuestion.prompt}
                    </h3>
                  </div>

                  {/* 4 Tap-Friendly Option Cards */}
                  <div className="space-y-3">
                    {currentQuestion.options.map((optionText, idx) => {
                      const isSelected = currentAnswer === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left px-4 py-3.5 sm:py-4 rounded-2xl border-2 transition-all flex items-center gap-3.5 cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-50 border-[#166534] ring-2 ring-emerald-500/20 text-[#14532D]'
                              : 'bg-[#FFFBEB]/60 border-amber-200/80 hover:border-amber-400 hover:bg-[#FEF9E7] text-[#1E293B]'
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-[#14532D] text-white'
                                : 'bg-amber-100 text-amber-950 border border-amber-200'
                            }`}
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span className="text-base sm:text-[17px] font-bold leading-snug flex-1">
                            {optionText}
                          </span>
                          {isSelected && (
                            <Check className="w-5 h-5 text-[#14532D] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Navigation Row */}
                  <div className="pt-3 border-t border-amber-100 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={currentIndex === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-bold text-slate-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Back
                    </button>

                    <span className="text-xs font-bold text-slate-500 font-mono-tabular">
                      {answeredCount}/{totalQuestions} answered
                    </span>

                    <button
                      type="button"
                      onClick={handleNext}
                      disabled={currentAnswer === undefined}
                      className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl text-sm sm:text-base font-extrabold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-colors cursor-pointer"
                    >
                      {currentIndex === totalQuestions - 1 ? 'Finish' : 'Next'}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* STAGE 3: ENCOURAGING FINISH + TEACHER RESULTS */}
          {stage === 'complete' && result && selectedPupil && (
            <div className="max-w-2xl mx-auto space-y-6">
              {/* Calm Encouraging Pupil Banner */}
              <div className="rounded-3xl bg-white border-2 border-amber-200/90 p-6 sm:p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-100 border-2 border-emerald-200 text-[#14532D] flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                    All done! Brilliant effort!
                  </h3>
                  <p className="mt-2 text-base text-slate-600 max-w-md mx-auto">
                    Thank you, <strong className="text-[#1E293B]">{selectedPupil.name}</strong>!
                    You finished your {result.monthLabel} Check-in ({activeSet.setLabel}).
                    Please hand the device back to your teacher now.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowTeacherResults((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold bg-[#FEF9E7] text-amber-950 border-2 border-amber-300 hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    {showTeacherResults ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        Hide Teacher Results
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        Show Teacher Results
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Teacher-Only Results Panel */}
              {showTeacherResults && (
                <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 sm:p-6 space-y-5 font-sans">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                        Teacher Summary · {result.monthLabel} · {result.setId}
                      </p>
                      <h4 className="mt-0.5 font-display text-lg font-bold text-[#1E293B]">
                        {selectedPupil.name} ({selectedPupil.code})
                      </h4>
                    </div>

                    {comparisonTarget && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 font-mono-tabular">
                        <span>
                          {comparisonTarget.label}: {comparisonTarget.percent}% →{' '}
                          {result.totalPercent}%
                        </span>
                        {result.totalPercent - comparisonTarget.percent >= 4 ? (
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                        ) : result.totalPercent - comparisonTarget.percent <= -4 ? (
                          <TrendingDown className="w-4 h-4 text-rose-600" />
                        ) : (
                          <Minus className="w-4 h-4 text-amber-600" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Score Cards */}
                  <div className="grid grid-cols-3 gap-3 font-mono-tabular">
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                      <p className="text-xs font-sans font-medium text-slate-500">
                        Reading
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#1E293B]">
                        {result.readingScore}
                        <span className="text-sm font-normal text-slate-400">
                          /{result.readingTotal}
                        </span>
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                      <p className="text-xs font-sans font-medium text-slate-500">
                        GPS
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#1E293B]">
                        {result.gpsScore}
                        <span className="text-sm font-normal text-slate-400">
                          /{result.gpsTotal}
                        </span>
                      </p>
                    </div>
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-center">
                      <p className="text-xs font-sans font-semibold text-[#14532D]">
                        Total Score
                      </p>
                      <p className="mt-1 text-2xl font-bold text-[#14532D]">
                        {result.totalPercent}%
                      </p>
                      <p className="text-[11px] text-[#166534]">
                        {result.totalScore}/{result.totalQuestions} correct
                      </p>
                    </div>
                  </div>

                  {/* Flagged Strands */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Flagged Strands (&lt; 70%)
                    </p>
                    {result.flaggedStrands.length === 0 ? (
                      <p className="text-xs font-semibold text-[#166534] bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                        Both Reading and GPS scored 70% or above — strong monthly progress!
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {result.flaggedStrands.map((strandName) => {
                          const def = getStrandDefinition(strandName);
                          return (
                            <span
                              key={strandName}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${def.teacherSoftBg} ${def.teacherText} ${def.teacherBorder}`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${def.teacherDot}`}
                              />
                              {def.shortName}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Collapsible Question-by-Question Review */}
                  <div className="border border-slate-200 rounded-2xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowQuestionReview((prev) => !prev)}
                      className="w-full px-4 py-3 bg-slate-50 hover:bg-slate-100/80 flex items-center justify-between gap-2 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <span>Question-by-Question Breakdown (7 items)</span>
                      {showQuestionReview ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {showQuestionReview && (
                      <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                        {questions.map((q, idx) => {
                          const chosen = answers[q.id];
                          const isCorrect = chosen === q.correctIndex;
                          return (
                            <div key={q.id} className="p-3.5 text-xs space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-[#1E293B]">
                                  Q{idx + 1}. {q.prompt.replace('\n', ' — ')}
                                </span>
                                {isCorrect ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                                )}
                              </div>
                              <p className="text-slate-600">
                                Pupil answered:{' '}
                                <strong
                                  className={
                                    isCorrect ? 'text-emerald-700' : 'text-rose-700'
                                  }
                                >
                                  {chosen !== undefined ? q.options[chosen] : 'Skipped'}
                                </strong>
                                {!isCorrect && (
                                  <>
                                    {' · '}Correct:{' '}
                                    <strong className="text-[#14532D]">
                                      {q.options[q.correctIndex]}
                                    </strong>
                                  </>
                                )}
                              </p>
                              <p className="text-slate-500 italic">
                                {q.teacherExplanation}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Save Button Row */}
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">
                      Appends to monthly history — previous months &amp; PTE scores stay untouched.
                    </p>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors shadow-xs cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Save Monthly Check-in
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
