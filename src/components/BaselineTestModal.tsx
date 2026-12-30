import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Save,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  getBaselineTestForYear,
  scoreBaselineTest,
} from '../data/baselineTests';
import {
  Group,
  InAppBaselineResult,
  Pupil,
  YearGroup,
  getStrandDefinition,
} from '../types/literacy';

interface BaselineTestModalProps {
  isOpen: boolean;
  initialPupil: Pupil | null;
  pupils: Pupil[];
  groups: Group[];
  onClose: () => void;
  onSaveBaseline: (
    pupilId: string,
    result: InAppBaselineResult,
    applySuggestedStrandsAndTier: boolean,
  ) => void;
}

type ModalStage = 'setup' | 'quiz' | 'complete';

const YEAR_GROUPS: YearGroup[] = ['P4', 'P5', 'P6', 'P7'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function BaselineTestModal({
  isOpen,
  initialPupil,
  pupils,
  groups,
  onClose,
  onSaveBaseline,
}: BaselineTestModalProps) {
  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const defaultPupil = initialPupil ?? pupils[0] ?? null;
  const defaultYear: YearGroup =
    (defaultPupil && groupMap.get(defaultPupil.groupId)?.yearGroup) ?? 'P5';

  const [selectedPupilId, setSelectedPupilId] = useState<string>(
    defaultPupil?.id ?? '',
  );
  const [selectedYear, setSelectedYear] = useState<YearGroup>(defaultYear);
  const [stage, setStage] = useState<ModalStage>('setup');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showTeacherResults, setShowTeacherResults] = useState(false);
  const [showQuestionReview, setShowQuestionReview] = useState(false);
  const [applySuggestions, setApplySuggestions] = useState<boolean>(
    !(typeof defaultPupil?.sas === 'number' && defaultPupil.sas > 0),
  );

  if (!isOpen) return null;

  const activePupil =
    pupils.find((p) => p.id === selectedPupilId) ?? pupils[0] ?? null;
  const test = getBaselineTestForYear(selectedYear);
  const questions = test.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentIndex === questions.length - 1;
  const currentSelection = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;

  const scored = useMemo(
    () => scoreBaselineTest(test, answers),
    [test, answers],
  );

  const handlePupilSelectChange = (nextId: string) => {
    setSelectedPupilId(nextId);
    const nextPupil = pupils.find((p) => p.id === nextId);
    if (nextPupil) {
      const grpYear = groupMap.get(nextPupil.groupId)?.yearGroup;
      if (grpYear) setSelectedYear(grpYear);
      setApplySuggestions(
        !(typeof nextPupil.sas === 'number' && nextPupil.sas > 0),
      );
    }
  };

  const handleStartQuiz = () => {
    if (!activePupil) return;
    setAnswers({});
    setCurrentIndex(0);
    setShowTeacherResults(false);
    setShowQuestionReview(false);
    setStage('quiz');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleNextOrFinish = () => {
    if (isLastQuestion) {
      setStage('complete');
      return;
    }
    setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1));
  };

  const handleSaveAndClose = () => {
    if (!activePupil) return;
    const { readingPercent: _rp, gpsPercent: _gp, ...resultToSave } = scored;
    void _rp;
    void _gp;
    onSaveBaseline(activePupil.id, resultToSave, applySuggestions);
    onClose();
  };

  const progressPercent = Math.round(
    ((currentIndex + 1) / questions.length) * 100,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-check-modal-title"
    >
      <div className="w-full max-w-4xl max-h-[94vh] bg-[#FEF9E7] border-2 border-amber-200/90 rounded-[28px] shadow-2xl flex flex-col overflow-hidden animate-card-reveal font-storybook text-[#1E293B]">
        {/* Top Modal Strip */}
        <div className="px-5 sm:px-7 py-4 bg-[#FFFBEB] border-b border-amber-200/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-300/80 text-amber-900 flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="quick-check-modal-title"
                className="font-display text-base sm:text-lg font-bold text-[#1E293B] truncate"
              >
                {stage === 'quiz'
                  ? `${test.yearGroup} Literacy Quick-Check`
                  : 'Interactive Literacy Baseline Quick-Check'}
              </h2>
              <p className="text-xs text-slate-600 truncate">
                {activePupil
                  ? `${activePupil.code} · 100% Offline · Reading & GPS`
                  : '100% Offline · Zero AI · Zero PII'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Baseline Quick-Check"
            className="p-2 rounded-xl text-slate-500 hover:text-[#1E293B] hover:bg-amber-100/80 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================================================================= */}
        {/* STAGE 1: QUICK TEACHER SETUP (PICK PUPIL & YEAR LEVEL)            */}
        {/* ================================================================= */}
        {stage === 'setup' && (
          <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
            <div className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-5 sm:p-6 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Teacher Setup · Before Handing to Pupil
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#1E293B]">
                  Ready for a calm 13-question reading &amp; GPS check
                </h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Designed for pupils who do not have GL Assessment PTE data yet. Runs
                  100% offline with 5 Reading Comprehension questions and 8 Grammar,
                  Punctuation &amp; Spelling questions.
                </p>
              </div>

              {pupils.length === 0 ? (
                <p className="text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4">
                  Add a pupil first in Baseline Check-in before running a Quick-Check.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="qc-pupil-select"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Pupil Taking Quick-Check
                    </label>
                    <select
                      id="qc-pupil-select"
                      value={activePupil?.id ?? ''}
                      onChange={(e) => handlePupilSelectChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-semibold bg-white border border-amber-300 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    >
                      {pupils.map((p) => {
                        const grp = groupMap.get(p.groupId);
                        return (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.code})
                            {grp ? ` · ${grp.yearGroup}` : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1.5">
                      Year Group Test Level
                    </span>
                    <div className="grid grid-cols-4 gap-2">
                      {YEAR_GROUPS.map((yg) => (
                        <button
                          key={yg}
                          type="button"
                          onClick={() => setSelectedYear(yg)}
                          className={`py-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                            selectedYear === yg
                              ? 'bg-[#14532D] text-white border-[#14532D] shadow-xs'
                              : 'bg-white text-[#1E293B] border-amber-200 hover:bg-amber-50'
                          }`}
                        >
                          {yg}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
                <div className="bg-white/90 border border-amber-200/80 rounded-xl p-3.5">
                  <p className="font-bold text-[#1E293B]">
                    Part 1 · Reading Comprehension (5 Qs)
                  </p>
                  <p className="mt-0.5">
                    Story: “{test.passageTitle}” · Literal, Inference &amp; Vocabulary
                  </p>
                </div>
                <div className="bg-white/90 border border-amber-200/80 rounded-xl p-3.5">
                  <p className="font-bold text-[#1E293B]">
                    Part 2 · Grammar, Punctuation &amp; Spelling (8 Qs)
                  </p>
                  <p className="mt-0.5">
                    Tense, punctuation, homophones, prefixes/suffixes &amp; spelling
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-amber-100/80 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!activePupil}
                onClick={handleStartQuiz}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-base font-bold bg-[#14532D] text-white hover:bg-[#166534] shadow-[0_3px_0_#0b351c] active:translate-y-0.5 disabled:opacity-45 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Start Quick-Check
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* STAGE 2: DISTRACTION-FREE ONE-QUESTION-AT-A-TIME PUPIL QUIZ       */}
        {/* ================================================================= */}
        {stage === 'quiz' && currentQuestion && (
          <div className="p-5 sm:p-7 space-y-5 overflow-y-auto flex-1">
            {/* Gentle Progress Bar */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                <span className="text-[#14532D]">
                  {currentQuestion.part === 'reading'
                    ? 'Part 1 · Reading Story'
                    : 'Part 2 · Grammar, Punctuation & Spelling'}
                </span>
                <span className="font-mono-tabular text-slate-700">
                  Question {currentIndex + 1} of {questions.length}
                </span>
              </div>
              <div
                className="w-full h-3 rounded-full bg-amber-100 border border-amber-200/80 overflow-hidden"
                role="progressbar"
                aria-valuenow={currentIndex + 1}
                aria-valuemin={1}
                aria-valuemax={questions.length}
              >
                <div
                  className="h-full bg-[#166534] rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Question Content Area */}
            <div
              className={
                currentQuestion.part === 'reading'
                  ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'
                  : 'max-w-2xl mx-auto space-y-5'
              }
            >
              {/* Warm Cream Storybook Passage (visible during Part 1 Reading questions) */}
              {currentQuestion.part === 'reading' && (
                <article className="lg:col-span-5 bg-[#FFFBEB] border-2 border-amber-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/70">
                    <h3 className="font-display text-lg font-bold text-[#1E293B]">
                      {test.passageTitle}
                    </h3>
                    <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      {test.yearGroup} Story
                    </span>
                  </div>
                  <p className="text-base sm:text-[17px] leading-[1.8] tracking-[0.01em] text-[#1E293B]">
                    {test.passage}
                  </p>
                </article>
              )}

              {/* Active Question + 4 Large Tap-Friendly Option Buttons */}
              <div
                key={currentQuestion.id}
                className={`${
                  currentQuestion.part === 'reading' ? 'lg:col-span-7' : ''
                } bg-[#FFFBEB] border-2 border-amber-200/90 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5 animate-card-reveal`}
              >
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1E293B] leading-snug">
                  {currentQuestion.prompt}
                </h3>

                <div className="space-y-3" role="radiogroup" aria-label={currentQuestion.prompt}>
                  {currentQuestion.options.map((option, optIdx) => {
                    const isSelected = currentSelection === optIdx;
                    return (
                      <button
                        key={`${currentQuestion.id}-opt-${optIdx}`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelectOption(optIdx)}
                        className={`w-full min-h-[56px] px-4 py-3.5 rounded-2xl border-2 text-left flex items-center gap-3.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D] ${
                          isSelected
                            ? 'bg-emerald-50 border-[#14532D] text-[#1E293B] shadow-[0_3px_0_#14532D]'
                            : 'bg-white border-amber-200/90 text-[#1E293B] hover:bg-amber-50/70 hover:border-amber-300 shadow-[0_2px_0_#fde68a]'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-extrabold shrink-0 ${
                            isSelected
                              ? 'bg-[#14532D] text-white'
                              : 'bg-amber-100 text-amber-950'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-base sm:text-lg font-semibold leading-snug flex-1">
                          {option}
                        </span>
                        {isSelected && (
                          <Check className="w-5 h-5 text-[#14532D] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Back / Next Navigation */}
            <div className="pt-3 border-t border-amber-200/80 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-base font-bold bg-white text-[#1E293B] border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
                Back
              </button>

              <span className="text-xs font-semibold text-slate-500 font-mono-tabular hidden sm:inline">
                {answeredCount} of {questions.length} answered
              </span>

              <button
                type="button"
                onClick={handleNextOrFinish}
                disabled={currentSelection === undefined}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-base font-bold bg-[#14532D] text-white shadow-[0_3px_0_#0b351c] hover:bg-[#166534] active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                {isLastQuestion ? 'Finish Quick-Check' : 'Next'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* STAGE 3: ENCOURAGING COMPLETION + TEACHER-ONLY RESULTS REVEAL     */}
        {/* ================================================================= */}
        {stage === 'complete' && activePupil && (
          <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
            {/* Pupil-Friendly Celebration Card */}
            <div className="bg-[#FFFBEB] border-2 border-amber-200 rounded-3xl p-6 sm:p-8 text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 border-2 border-emerald-300 text-[#14532D] flex items-center justify-center mx-auto">
                <Award className="w-9 h-9" />
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#1E293B]">
                All done! Great effort!
              </h3>
              <p className="text-base text-slate-600 max-w-md mx-auto">
                Thank you for trying your best on every question. Please pass the screen
                back to your teacher now.
              </p>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setShowTeacherResults((prev) => !prev)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-[#1E293B] text-white hover:bg-slate-800 transition-colors cursor-pointer"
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

            {/* Teacher-Only Breakdown & Save Panel */}
            {showTeacherResults && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 font-sans animate-card-reveal">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-semibold text-[#166534]">
                      Teacher Diagnostic Summary · {test.yearGroup} Quick-Check
                    </p>
                    <h4 className="mt-0.5 font-display text-lg font-bold text-[#1E293B]">
                      {activePupil.name}{' '}
                      <span className="font-mono-tabular text-sm font-semibold text-slate-500">
                        ({activePupil.code})
                      </span>
                    </h4>
                  </div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                      scored.suggestedTier === 'Targeted Support'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : scored.suggestedTier === 'Capable / Below Potential'
                          ? 'bg-amber-50 text-amber-900 border-amber-200'
                          : 'bg-emerald-50 text-[#14532D] border-emerald-200'
                    }`}
                  >
                    Suggested Tier: {scored.suggestedTier}
                  </span>
                </div>

                {/* Auto-Scored Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono-tabular">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                    <p className="text-xs font-sans font-medium text-slate-500">
                      Reading Comprehension
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                      {scored.readingScore}/{scored.readingTotal}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-semibold ${
                        scored.readingPercent < 70
                          ? 'text-rose-700'
                          : 'text-[#166534]'
                      }`}
                    >
                      {scored.readingPercent}%{' '}
                      {scored.readingPercent < 70 ? '(Below 70%)' : '(Secure)'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                    <p className="text-xs font-sans font-medium text-slate-500">
                      Grammar, Punct. &amp; Spelling
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                      {scored.gpsScore}/{scored.gpsTotal}
                    </p>
                    <p
                      className={`mt-0.5 text-xs font-semibold ${
                        scored.gpsPercent < 70 ? 'text-rose-700' : 'text-[#166534]'
                      }`}
                    >
                      {scored.gpsPercent}%{' '}
                      {scored.gpsPercent < 70 ? '(Below 70%)' : '(Secure)'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4">
                    <p className="text-xs font-sans font-medium text-[#14532D]">
                      Total Score
                    </p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#14532D]">
                      {scored.totalScore}/{scored.totalQuestions}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-[#166534]">
                      {scored.percentScore}% overall
                    </p>
                  </div>
                </div>

                {/* Suggested Weak Strands */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-600">
                    Suggested Weak Strands (strands scoring below 70%)
                  </p>
                  {scored.suggestedWeakStrands.length === 0 ? (
                    <p className="text-xs font-medium text-[#166534]">
                      Both Reading Comprehension and GPS scored 70% or above — no weak
                      strands flagged.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {scored.suggestedWeakStrands.map((strandName) => {
                        const sDef = getStrandDefinition(strandName);
                        return (
                          <span
                            key={strandName}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${sDef.teacherSoftBg} ${sDef.teacherText} ${sDef.teacherBorder}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${sDef.teacherDot}`}
                              aria-hidden="true"
                            />
                            {sDef.name}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Collapsible Question-by-Question Review */}
                <div className="border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowQuestionReview((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
                  >
                    {showQuestionReview ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    {showQuestionReview
                      ? 'Hide Question-by-Question Breakdown'
                      : 'View Question-by-Question Breakdown & Teacher Notes'}
                  </button>

                  {showQuestionReview && (
                    <div className="mt-3 space-y-2 max-h-60 overflow-y-auto pr-1">
                      {questions.map((q, idx) => {
                        const picked = answers[q.id];
                        const isCorrect = picked === q.correctIndex;
                        return (
                          <div
                            key={q.id}
                            className={`rounded-xl border p-3 text-xs space-y-1 ${
                              isCorrect
                                ? 'bg-emerald-50/40 border-emerald-200/80'
                                : 'bg-rose-50/50 border-rose-200/80'
                            }`}
                          >
                            <div className="flex items-start gap-2">
                              {isCorrect ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                              )}
                              <div className="space-y-0.5">
                                <p className="font-semibold text-[#1E293B]">
                                  Q{idx + 1} ({q.skill ?? q.gpsTopic}): {q.prompt}
                                </p>
                                <p className="text-slate-600">
                                  Pupil answered:{' '}
                                  <span className="font-semibold text-slate-900">
                                    {picked !== undefined ? q.options[picked] : 'None'}
                                  </span>
                                  {!isCorrect && (
                                    <>
                                      {' · '}Correct:{' '}
                                      <span className="font-semibold text-emerald-800">
                                        {q.options[q.correctIndex]}
                                      </span>
                                    </>
                                  )}
                                </p>
                                <p className="text-slate-500">{q.teacherExplanation}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Safe Non-Destructive Save Option */}
                <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applySuggestions}
                    onChange={(e) => setApplySuggestions(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-[#14532D] focus:ring-[#166534]"
                  />
                  <span className="text-xs text-slate-700 leading-relaxed">
                    <strong className="text-[#1E293B]">
                      Also apply suggested weak strands &amp; support tier to{' '}
                      {activePupil.name}&apos;s profile
                    </strong>
                    <br />
                    Leave unchecked to keep current strands/tier untouched. Any existing
                    GL Assessment PTE SAS/Stanine score is never overwritten.
                  </span>
                </label>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Close Without Saving
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAndClose}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Save Baseline to Pupil Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
