import {
  AlertCircle,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Highlighter,
  KeyRound,
  Layers,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { HFW_BANDS, resolveHfwBand } from '../data/hfwWords';
import {
  buildSpiralQuestionBank,
  parseAiGeneratedQuestions,
} from '../data/questionBank';
import { callGeminiSafely } from '../lib/privacy';
import {
  Group,
  HfwBand,
  HfwCheckRecord,
  HfwWordMark,
  HighFrequencyWord,
  LESSON_PHASES,
  LITERACY_STRANDS,
  LessonPhase,
  LessonPlan,
  LiteracyStrandName,
  Pupil,
  QuestionItem,
  WORD_LISTS,
  WordListName,
  getStrandDefinition,
} from '../types/literacy';
import { HfwFlashCheckPanel } from './HfwFlashCheckPanel';
import { HighlightedWord } from './HighlightedWord';
import { ProjectorDeckPayload } from './HfwTab';
import { SmartboardDoodles } from './SmartboardDoodles';

export type ProjectorViewMode = 'lesson-board' | 'hfw-flash';

interface LessonProjectorProps {
  // Lesson Board & Spiral Question Bank props
  groups: Group[];
  lessonPlans: LessonPlan[];
  selectedGroupId: string;
  onSelectGroupId: (groupId: string) => void;
  activePlanId: string | null;
  onSelectPlanId: (planId: string | null) => void;
  initialMode: ProjectorViewMode;
  apiKey: string;
  onOpenApiKeyModal: () => void;
  onAppendQuestionsToPlan: (
    targetPlan: LessonPlan,
    newQuestions: QuestionItem[],
  ) => void;
  onGoToPlanner: () => void;

  // HFW Flash props (preserved seamlessly)
  allWords: HighFrequencyWord[];
  projectorDeckIds: string[];
  projectorDeckLabel: string;
  projectorListName: WordListName | 'All' | 'Custom';
  projectorBand: HfwBand | 'All 100';
  initialWordId?: string | null;
  onSelectDeckSource: (payload: ProjectorDeckPayload) => void;
  onGoToHfwTab: () => void;

  // Pupil HFW Check integration inside HFW Flash
  pupils?: Pupil[];
  selectedPupilId?: string;
  onSelectPupilId?: (pupilId: string) => void;
  isDemoMode?: boolean;
  onSaveHfwCheck?: (
    pupilId: string,
    check: HfwCheckRecord,
    wordMarks: Record<string, HfwWordMark>,
  ) => void;
  onGoToBaseline?: () => void;
  onLoadDemoMode?: () => void;
}

const TIMER_PRESETS = [
  { label: '2m', seconds: 120 },
  { label: '5m', seconds: 300 },
  { label: '10m', seconds: 600 },
];

function formatTimerClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function LessonProjector({
  groups,
  lessonPlans,
  selectedGroupId,
  onSelectGroupId,
  activePlanId,
  onSelectPlanId,
  initialMode,
  apiKey,
  onOpenApiKeyModal,
  onAppendQuestionsToPlan,
  onGoToPlanner,
  allWords,
  projectorDeckIds,
  projectorDeckLabel,
  projectorListName,
  projectorBand,
  initialWordId,
  onSelectDeckSource,
  onGoToHfwTab,
  pupils = [],
  selectedPupilId = '',
  onSelectPupilId,
  isDemoMode = false,
  onSaveHfwCheck,
  onGoToBaseline,
  onLoadDemoMode,
}: LessonProjectorProps) {
  const [mode, setMode] = useState<ProjectorViewMode>(initialMode);
  const [hfwSubMode, setHfwSubMode] = useState<'practice' | 'check'>('practice');

  // Sync mode if caller explicitly opens Lesson Board (from Planner) or HFW Flash (from HFW Bank)
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // =========================================================================
  // LESSON BOARD & SPIRAL QUESTION BANK STATE
  // =========================================================================
  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null,
    [groups, selectedGroupId],
  );

  const activePlan = useMemo(() => {
    if (activePlanId) {
      const direct = lessonPlans.find((p) => p.id === activePlanId);
      if (direct) return direct;
    }
    if (activeGroup) {
      const forGroup = lessonPlans
        .filter((p) => p.groupId === activeGroup.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      if (forGroup.length > 0) return forGroup[0];
    }
    return lessonPlans[0] ?? null;
  }, [activePlanId, lessonPlans, activeGroup]);

  const effectiveYearGroup =
    activePlan?.yearGroup ?? activeGroup?.yearGroup ?? 'P5';

  const effectiveFocusStrands: LiteracyStrandName[] = useMemo(() => {
    if (activePlan?.focusStrands && activePlan.focusStrands.length > 0) {
      return activePlan.focusStrands;
    }
    if (activeGroup?.focusStrands && activeGroup.focusStrands.length > 0) {
      return activeGroup.focusStrands;
    }
    if (activePlan?.primaryStrand) {
      return [activePlan.primaryStrand];
    }
    return [
      'Reading: Comprehension & Inference',
      'Reading: Phonics & Fluency',
    ];
  }, [activePlan, activeGroup]);

  // Full 21–24+ item Spiral Question Bank for the active group & plan
  const spiralBank = useMemo(
    () =>
      buildSpiralQuestionBank({
        yearGroup: effectiveYearGroup,
        focusStrands: effectiveFocusStrands,
        customQuestions: activePlan?.questions ?? [],
        targetPerPhase: 8,
      }),
    [effectiveYearGroup, effectiveFocusStrands, activePlan?.questions],
  );

  const [strandFilter, setStrandFilter] = useState<LiteracyStrandName | 'All'>(
    'All',
  );
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  );
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);

  // Friendly Countdown Timer state
  const [timerPresetSeconds, setTimerPresetSeconds] = useState(300); // 5m default
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);

  // AI "Generate More" state
  const [isGeneratingMore, setIsGeneratingMore] = useState(false);
  const [aiBankError, setAiBankError] = useState<string | null>(null);
  const [aiBankNotice, setAiBankNotice] = useState<string | null>(null);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    if (!aiBankNotice) return;
    const timer = window.setTimeout(() => setAiBankNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [aiBankNotice]);

  // Filtered bank when teacher taps a strand button on smartboard
  const visibleBank = useMemo(() => {
    if (strandFilter === 'All') return spiralBank;
    const matching = spiralBank.filter((q) => q.strand === strandFilter);
    return matching.length > 0 ? matching : spiralBank;
  }, [spiralBank, strandFilter]);

  // Keep selected question valid whenever group/filter changes
  const activeQuestionIndex = useMemo(() => {
    if (visibleBank.length === 0) return 0;
    if (selectedQuestionId) {
      const idx = visibleBank.findIndex((q) => q.id === selectedQuestionId);
      if (idx >= 0) return idx;
    }
    return 0;
  }, [visibleBank, selectedQuestionId]);

  const activeQuestion = visibleBank[activeQuestionIndex] ?? null;

  const projectQuestionById = useCallback((id: string) => {
    setSelectedQuestionId(id);
    setShowHint(false);
    setShowAnswer(false);
  }, []);

  const handlePrevQuestion = useCallback(() => {
    if (visibleBank.length <= 1) return;
    const nextIdx =
      (activeQuestionIndex - 1 + visibleBank.length) % visibleBank.length;
    projectQuestionById(visibleBank[nextIdx].id);
  }, [visibleBank, activeQuestionIndex, projectQuestionById]);

  const handleNextQuestion = useCallback(() => {
    if (visibleBank.length <= 1) return;
    const nextIdx = (activeQuestionIndex + 1) % visibleBank.length;
    projectQuestionById(visibleBank[nextIdx].id);
  }, [visibleBank, activeQuestionIndex, projectQuestionById]);

  const jumpToPhase = (phase: LessonPhase) => {
    const firstInPhase = visibleBank.find((q) => q.phase === phase);
    if (firstInPhase) {
      projectQuestionById(firstInPhase.id);
    } else {
      // If strand filter hid this phase, clear strand filter and jump
      setStrandFilter('All');
      const fallback = spiralBank.find((q) => q.phase === phase);
      if (fallback) projectQuestionById(fallback.id);
    }
  };

  const handleSelectTimerPreset = (seconds: number) => {
    setTimerRunning(false);
    setTimerPresetSeconds(seconds);
    setSecondsLeft(seconds);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(timerPresetSeconds);
  };

  const handleGenerateMoreQuestions = async () => {
    setAiBankError(null);
    setAiBankNotice(null);

    if (!apiKey.trim()) {
      setAiBankError(
        'Save your local Gemini API key first to generate 5 fresh literacy questions.',
      );
      return;
    }

    setIsGeneratingMore(true);
    try {
      const existingPrompts = spiralBank
        .slice(0, 12)
        .map((q) => `- ${q.prompt.slice(0, 90)}`)
        .join('\n');

      // Strictly zero pupil PII: only year group, focus strands, WALT, and non-personal prompts
      const prompt = [
        'You are a Northern Ireland Primary Literacy Support specialist (NI CCEA Language & Literacy, GL Assessment PTE).',
        'Generate 5 brand-new, engaging classroom smartboard questions/activities tailored ONLY to:',
        `- Year Group: ${effectiveYearGroup}`,
        `- Focus Strands: ${effectiveFocusStrands.join(', ')}`,
        `- WALT: ${activePlan?.objective ?? 'Build reading fluency, inference, and writing accuracy.'}`,
        '',
        'Distribute the 5 items across the 3 phases ("Warm-Up Retrieval", "Core Lesson Focus", "Stretch & Reasoning").',
        'Avoid duplicating these existing items:',
        existingPrompts,
        '',
        'Return ONLY a valid JSON array of 5 objects with these exact keys:',
        '[{"phase":"Warm-Up Retrieval"|"Core Lesson Focus"|"Stretch & Reasoning","strand":"Talking & Listening"|"Reading: Comprehension & Inference"|"Reading: Phonics & Fluency"|"Writing: Composition & Structure"|"Writing: Grammar, Punctuation & Spelling","prompt":"Classroom-ready question or short task","hint":"Helpful child-friendly clue","answer":"Clear model answer or teaching point"}]',
      ].join('\n');

      const rawResponse = await callGeminiSafely(prompt, [], apiKey);
      const generated = parseAiGeneratedQuestions(
        rawResponse,
        effectiveFocusStrands[0] ?? 'Reading: Comprehension & Inference',
      );

      if (generated.length === 0) {
        throw new Error(
          'Could not parse generated questions. Please try again.',
        );
      }

      const today = new Date().toISOString().slice(0, 10);
      const targetPlan: LessonPlan = activePlan ?? {
        id: `lp-${Date.now()}`,
        title: `${activeGroup?.name ?? `${effectiveYearGroup} Literacy`} Session`,
        groupId: activeGroup?.id ?? 'general-group',
        yearGroup: effectiveYearGroup,
        date: today,
        primaryStrand: effectiveFocusStrands[0],
        focusStrands: effectiveFocusStrands,
        objective: `Build confidence in ${getStrandDefinition(effectiveFocusStrands[0]).shortName} (${effectiveYearGroup}).`,
        successCriteria: [],
        questions: [],
        hfwWordIds: [],
      };

      onAppendQuestionsToPlan(targetPlan, generated);
      setStrandFilter('All');
      projectQuestionById(generated[0].id);
      setAiBankNotice(
        `Added ${generated.length} fresh ${effectiveYearGroup} questions to the Spiral Bank.`,
      );
    } catch (err) {
      setAiBankError(
        err instanceof Error
          ? err.message
          : 'Unable to generate more questions right now.',
      );
    } finally {
      setIsGeneratingMore(false);
    }
  };

  // =========================================================================
  // HFW FLASH STATE (100% intact with First/Second/Third 100 + 10-word bands)
  // =========================================================================
  const [deckOrder, setDeckOrder] = useState<string[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [highlightTricky, setHighlightTricky] = useState(true);
  const [showSentence, setShowSentence] = useState(false);

  const wordsWithBands = useMemo(() => {
    const counters: Record<WordListName, number> = {
      'First 100': 0,
      'Second 100': 0,
      'Third 100': 0,
    };
    return allWords.map((w) => {
      const idx = counters[w.listName] ?? 0;
      counters[w.listName] = idx + 1;
      return {
        ...w,
        resolvedBand: resolveHfwBand(w, idx),
      };
    });
  }, [allWords]);

  const wordMap = useMemo(() => {
    const map = new Map<string, (typeof wordsWithBands)[number]>();
    for (const w of wordsWithBands) map.set(w.id, w);
    return map;
  }, [wordsWithBands]);

  useEffect(() => {
    const resolvedIds =
      projectorDeckIds.length > 0
        ? projectorDeckIds.filter((id) => wordMap.has(id))
        : wordsWithBands.map((w) => w.id);

    setDeckOrder(resolvedIds);
    if (initialWordId) {
      const idx = resolvedIds.indexOf(initialWordId);
      setCurrentWordIndex(idx >= 0 ? idx : 0);
      setMode('hfw-flash');
    } else {
      setCurrentWordIndex(0);
    }
    setShowSentence(false);
  }, [projectorDeckIds, initialWordId, wordMap, wordsWithBands]);

  const deckWords = useMemo(
    () =>
      deckOrder
        .map((id) => wordMap.get(id))
        .filter((w): w is (typeof wordsWithBands)[number] => Boolean(w)),
    [deckOrder, wordMap],
  );

  const safeWordIndex =
    deckWords.length > 0 ? Math.min(currentWordIndex, deckWords.length - 1) : 0;
  const activeWord = deckWords[safeWordIndex] ?? null;

  const handlePrevWord = useCallback(() => {
    if (deckWords.length === 0) return;
    setCurrentWordIndex(
      (prev) => (prev - 1 + deckWords.length) % deckWords.length,
    );
  }, [deckWords.length]);

  const handleNextWord = useCallback(() => {
    if (deckWords.length === 0) return;
    setCurrentWordIndex((prev) => (prev + 1) % deckWords.length);
  }, [deckWords.length]);

  const handleShuffleDeck = useCallback(() => {
    if (deckWords.length <= 1) return;
    setDeckOrder((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setCurrentWordIndex(0);
  }, [deckWords.length]);

  // Keyboard navigation (← / →) for Lesson Board and Whole-Class HFW Flash modes
  useEffect(() => {
    if (mode === 'hfw-flash' && hfwSubMode === 'check') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (mode === 'hfw-flash') handleNextWord();
        else handleNextQuestion();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (mode === 'hfw-flash') handlePrevWord();
        else handlePrevQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    mode,
    hfwSubMode,
    handleNextWord,
    handlePrevWord,
    handleNextQuestion,
    handlePrevQuestion,
  ]);

  const applySmartboardSet = (
    targetList: WordListName,
    targetBand: HfwBand | 'All 100',
  ) => {
    const matched = wordsWithBands.filter((w) => {
      if (w.listName !== targetList) return false;
      if (targetBand !== 'All 100' && w.resolvedBand !== targetBand) return false;
      return true;
    });
    const label =
      targetBand === 'All 100'
        ? `${targetList} • All 100`
        : `${targetList} • Words ${targetBand}`;

    onSelectDeckSource({
      wordIds: matched.map((w) => w.id),
      label,
      listName: targetList,
      band: targetBand,
    });
  };

  const activeSelectorList: WordListName =
    projectorListName === 'First 100' ||
    projectorListName === 'Second 100' ||
    projectorListName === 'Third 100'
      ? projectorListName
      : 'First 100';

  const isSpecificHundred =
    projectorListName === 'First 100' ||
    projectorListName === 'Second 100' ||
    projectorListName === 'Third 100';

  const progressPillText = useMemo(() => {
    const cardText =
      deckWords.length > 0
        ? `Card ${safeWordIndex + 1} of ${deckWords.length}`
        : '0 cards';
    if (isSpecificHundred) {
      const bandPart =
        projectorBand === 'All 100' ? 'All 100' : `Words ${projectorBand}`;
      return `${projectorListName} • ${bandPart} • ${cardText}`;
    }
    return `${projectorDeckLabel} • ${cardText}`;
  }, [
    deckWords.length,
    safeWordIndex,
    isSpecificHundred,
    projectorListName,
    projectorBand,
    projectorDeckLabel,
  ]);

  const activeStrandDef = activeQuestion
    ? getStrandDefinition(activeQuestion.strand)
    : getStrandDefinition(effectiveFocusStrands[0]);

  const activePhase = activeQuestion?.phase ?? 'Warm-Up Retrieval';

  const bankByPhase = useMemo(() => {
    return LESSON_PHASES.map((phase) => ({
      phase,
      items: visibleBank.filter((q) => q.phase === phase),
    }));
  }, [visibleBank]);

  return (
    <div className="smartboard-backdrop min-h-[calc(100vh-128px)] relative py-5 sm:py-7 px-4 sm:px-6 lg:px-8">
      <SmartboardDoodles />

      <div className="relative z-10 max-w-7xl mx-auto space-y-5">
        {/* Top Smartboard Mode Switcher + Group Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Mode Switcher */}
          <div className="inline-flex items-center p-1 bg-amber-100/95 border border-amber-200 rounded-2xl shadow-2xs self-start">
            <button
              type="button"
              onClick={() => setMode('lesson-board')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'lesson-board'
                  ? 'bg-[#FFFBEB] text-[#1E293B] shadow-sm'
                  : 'text-amber-950/75 hover:text-[#1E293B]'
              }`}
            >
              <BookOpenCheck className="w-4 h-4 text-emerald-700" />
              Lesson Board &amp; Question Bank
            </button>
            <button
              type="button"
              onClick={() => setMode('hfw-flash')}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'hfw-flash'
                  ? 'bg-[#FFFBEB] text-[#1E293B] shadow-sm'
                  : 'text-amber-950/75 hover:text-[#1E293B]'
              }`}
            >
              <Sparkles className="w-4 h-4 text-rose-600" />
              HFW Flash
            </button>
          </div>

          {/* Right Context Controls */}
          {mode === 'lesson-board' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {groups.length > 0 && (
                <select
                  aria-label="Select support group on smartboard"
                  value={activeGroup?.id ?? ''}
                  onChange={(e) => {
                    onSelectGroupId(e.target.value);
                    onSelectPlanId(null);
                    setSelectedQuestionId(null);
                    setStrandFilter('All');
                    setShowHint(false);
                    setShowAnswer(false);
                  }}
                  className="px-3.5 py-2 text-xs sm:text-sm font-bold bg-white/95 border border-amber-200 rounded-xl text-[#1E293B] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1E293B]"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.yearGroup} · {g.name}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                onClick={onGoToPlanner}
                className="px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl bg-white/90 text-[#14532D] border border-amber-200 hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Edit Plan in Planner
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onGoToHfwTab}
              className="text-xs sm:text-sm font-bold text-[#14532D] hover:underline self-start lg:self-auto whitespace-nowrap cursor-pointer"
            >
              Manage HFW Word Bank
            </button>
          )}
        </div>

        {/* ================================================================= */}
        {/* MODE 1: LESSON BOARD & SPIRAL QUESTION BANK                       */}
        {/* ================================================================= */}
        {mode === 'lesson-board' ? (
          <div className="space-y-5">
            {/* Rounded Phase Pills + Distinct Colour-Coded 5 Strand Buttons */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Jump to lesson phase"
                >
                  {LESSON_PHASES.map((phase) => {
                    const isSelected = activePhase === phase;
                    return (
                      <button
                        key={phase}
                        type="button"
                        onClick={() => jumpToPhase(phase)}
                        className={`px-4 py-2 text-xs sm:text-[13px] font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E293B] ${
                          isSelected
                            ? 'bg-[#1E293B] text-white shadow-[0_4px_12px_rgba(30,41,59,0.22)] -translate-y-0.5'
                            : 'bg-[#FFFBEB] text-[#1E293B] border border-amber-200/90 shadow-[0_3px_10px_rgba(217,119,6,0.12)] hover:bg-white'
                        }`}
                      >
                        {phase}
                      </button>
                    );
                  })}
                </div>

                {/* Friendly Built-In Countdown Timer */}
                <div
                  className={`inline-flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl border transition-colors shadow-[0_4px_12px_rgba(30,41,59,0.06)] ${
                    secondsLeft === 0
                      ? 'bg-rose-50 border-rose-300 text-rose-900'
                      : 'bg-white/95 border-amber-200 text-[#1E293B]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 pr-1">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <span className="font-mono-tabular text-base sm:text-lg font-extrabold tracking-tight">
                      {formatTimerClock(secondsLeft)}
                    </span>
                    {secondsLeft === 0 && (
                      <span className="text-xs font-bold text-rose-700 ml-1">
                        Time’s up!
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 border-l border-amber-200/80 pl-2">
                    {TIMER_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => handleSelectTimerPreset(preset.seconds)}
                        className={`px-2 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                          timerPresetSeconds === preset.seconds && !timerRunning
                            ? 'bg-amber-200/90 text-[#1E293B]'
                            : 'bg-amber-50 text-slate-700 hover:bg-amber-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 border-l border-amber-200/80 pl-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (secondsLeft === 0) setSecondsLeft(timerPresetSeconds);
                        setTimerRunning((prev) => !prev);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        timerRunning
                          ? 'bg-amber-500 text-[#1E293B] hover:bg-amber-400'
                          : 'bg-[#14532D] text-white hover:bg-[#166534]'
                      }`}
                    >
                      {timerRunning ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          Start
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetTimer}
                      aria-label="Reset timer"
                      className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Distinct Colour-Coded Strand Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStrandFilter('All');
                    setShowHint(false);
                    setShowAnswer(false);
                  }}
                  className={`px-3 py-2.5 rounded-2xl text-xs font-bold text-center transition-all cursor-pointer ${
                    strandFilter === 'All'
                      ? 'bg-[#1E293B] text-white ring-2 ring-slate-300 shadow-[0_2px_0_#0f172a]'
                      : 'bg-white text-[#1E293B] border border-amber-200 shadow-[0_2px_0_#fde68a] hover:bg-amber-50'
                  }`}
                >
                  All Strands ({spiralBank.length})
                </button>

                {LITERACY_STRANDS.map((strand) => {
                  const isSelected = strandFilter === strand.name;
                  return (
                    <button
                      key={strand.id}
                      type="button"
                      onClick={() => {
                        setStrandFilter(isSelected ? 'All' : strand.name);
                        setSelectedQuestionId(null);
                        setShowHint(false);
                        setShowAnswer(false);
                      }}
                      className={`px-3 py-2.5 rounded-2xl text-xs font-bold leading-snug text-center transition-all active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E293B] ${
                        isSelected
                          ? strand.smartboardButtonActive
                          : strand.smartboardButton
                      }`}
                    >
                      {strand.shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Two-Zone Smartboard Layout: Main Cream Smartboard Card (8 cols) + Spiral Bank (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* MAIN CREAM SMARTBOARD CARD */}
              <section
                aria-live="polite"
                className="lg:col-span-8 bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-6 sm:p-8 flex flex-col justify-between min-h-[520px]"
              >
                {/* Large Readable WALT Banner */}
                <div className="rounded-2xl bg-[#FEF9E7] border border-amber-200/90 px-5 py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#14532D]">
                      WALT · {effectiveYearGroup}
                      {activeGroup ? ` · ${activeGroup.name}` : ''}
                    </span>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#1E293B] text-white shadow-2xs">
                      {activePhase}
                    </span>
                  </div>
                  <p className="font-display text-lg sm:text-xl font-bold text-[#1E293B] leading-snug">
                    {activePlan?.objective ??
                      `Build confidence and fluency in ${getStrandDefinition(effectiveFocusStrands[0]).shortName}.`}
                  </p>
                </div>

                {/* Active Question Stage */}
                {activeQuestion ? (
                  <div
                    key={activeQuestion.id}
                    className="py-7 sm:py-10 flex flex-col items-center text-center space-y-5 animate-card-reveal"
                  >
                    <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full font-bold border ${activeStrandDef.smartboardSoft} ${activeStrandDef.smartboardText}`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${activeStrandDef.teacherDot}`}
                          aria-hidden="true"
                        />
                        {activeStrandDef.name}
                      </span>
                      <span className="font-mono-tabular font-bold text-slate-500">
                        Activity {activeQuestionIndex + 1} of {visibleBank.length}
                      </span>
                    </div>

                    <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-bold text-[#1E293B] leading-snug max-w-3xl text-balance">
                      {activeQuestion.prompt}
                    </h2>

                    {/* Optional Hint */}
                    {showHint && activeQuestion.hint && (
                      <div className="w-full max-w-2xl px-5 py-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-950 text-base sm:text-lg font-medium animate-card-reveal text-left">
                        <span className="font-bold text-sky-800">Hint: </span>
                        {activeQuestion.hint}
                      </div>
                    )}

                    {/* Reveal Answer on Board (hidden by default so pupils think first) */}
                    {showAnswer && (
                      <div className="w-full max-w-2xl px-5 py-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 text-base sm:text-xl font-semibold animate-card-reveal text-left">
                        <span className="block text-xs font-extrabold uppercase tracking-wider text-emerald-800 mb-1">
                          Model Answer / Teaching Point
                        </span>
                        {activeQuestion.answer}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-16 text-center text-slate-500 text-sm">
                    Select any activity from the Spiral Question Bank to project it onto
                    the smartboard.
                  </div>
                )}

                {/* Bottom Smartboard Controls: Hint + Reveal Answer + Previous/Next */}
                <div className="pt-5 border-t border-amber-200/80 space-y-4">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {activeQuestion?.hint && (
                      <button
                        type="button"
                        aria-pressed={showHint}
                        onClick={() => setShowHint((prev) => !prev)}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                          showHint
                            ? 'bg-sky-700 text-white shadow-[0_2px_0_#0c4a6e]'
                            : 'bg-sky-600 text-white shadow-[0_3px_0_#075985] hover:bg-sky-700'
                        }`}
                      >
                        <Lightbulb className="w-4 h-4" />
                        {showHint ? 'Hide Hint' : 'Show Hint'}
                      </button>
                    )}

                    <button
                      type="button"
                      aria-pressed={showAnswer}
                      onClick={() => setShowAnswer((prev) => !prev)}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl transition-all cursor-pointer ${
                        showAnswer
                          ? 'bg-emerald-700 text-white shadow-[0_2px_0_#064e3b]'
                          : 'bg-emerald-600 text-white shadow-[0_3px_0_#065f46] hover:bg-emerald-700'
                      }`}
                    >
                      {showAnswer ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                      {showAnswer
                        ? 'Hide Answer on Board'
                        : 'Reveal Answer on Board'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handlePrevQuestion}
                      disabled={visibleBank.length <= 1}
                      className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold rounded-2xl bg-white text-[#1E293B] border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1] hover:bg-slate-50 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-w-[130px] justify-center"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      Previous
                    </button>

                    <span className="text-xs text-slate-500 hidden sm:inline">
                      Use ← / → keys or tap any card in the Spiral Bank
                    </span>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      disabled={visibleBank.length <= 1}
                      className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold rounded-2xl bg-[#1E293B] text-white shadow-[0_3px_0_#0f172a] hover:bg-slate-800 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-w-[130px] justify-center"
                    >
                      Next
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </section>

              {/* SIDE / BOTTOM SPIRAL QUESTION & ACTIVITY BANK (20–25+ ITEMS) */}
              <aside className="lg:col-span-4 bg-white/95 border-2 border-amber-200/90 rounded-[24px] shadow-[0_10px_24px_rgba(30,41,59,0.06)] flex flex-col max-h-[680px] overflow-hidden">
                <div className="px-5 py-4 border-b border-amber-100 bg-[#FEF9E7]/80 flex items-center justify-between gap-2 shrink-0">
                  <div>
                    <h3 className="font-display text-base font-bold text-[#1E293B]">
                      Spiral Question Bank
                    </h3>
                    <p className="text-xs text-slate-600 font-mono-tabular">
                      {visibleBank.length} activities · Tap any item to project
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateMoreQuestions}
                    disabled={isGeneratingMore}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
                  >
                    {isGeneratingMore ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {isGeneratingMore ? 'Adding...' : 'Generate More'}
                  </button>
                </div>

                {/* AI Feedback Banner inside Bank */}
                {aiBankError && (
                  <div className="mx-4 mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs space-y-2 shrink-0">
                    <div className="flex items-start gap-2 font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{aiBankError}</span>
                    </div>
                    {!apiKey.trim() && (
                      <button
                        type="button"
                        onClick={onOpenApiKeyModal}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-rose-800 border border-rose-300 font-semibold hover:bg-rose-100 cursor-pointer"
                      >
                        <KeyRound className="w-3 h-3" />
                        Set API Key
                      </button>
                    )}
                  </div>
                )}

                {aiBankNotice && (
                  <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold shrink-0">
                    {aiBankNotice}
                  </div>
                )}

                {/* 3-Phase Scrollable Question List */}
                <div className="p-4 space-y-5 overflow-y-auto flex-1">
                  {bankByPhase.map(({ phase, items }) => (
                    <div key={phase} className="space-y-2">
                      <div className="flex items-center justify-between gap-2 sticky top-0 bg-white/95 py-1 z-10">
                        <span className="text-xs font-extrabold text-[#1E293B]">
                          {phase}
                        </span>
                        <span className="text-[11px] font-mono-tabular font-semibold text-slate-400">
                          {items.length}
                        </span>
                      </div>

                      {items.length === 0 ? (
                        <p className="text-xs text-slate-400 italic px-2 py-1">
                          No items for this strand filter.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {items.map((item) => {
                            const isProjected = activeQuestion?.id === item.id;
                            const sDef = getStrandDefinition(item.strand);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => projectQuestionById(item.id)}
                                className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                                  isProjected
                                    ? 'bg-[#FFFBEB] border-amber-400 ring-2 ring-amber-300/60 shadow-2xs'
                                    : 'bg-slate-50/70 border-slate-200/80 hover:bg-amber-50/60 hover:border-amber-200'
                                }`}
                              >
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span
                                    className={`w-2 h-2 rounded-full shrink-0 ${sDef.teacherDot}`}
                                    aria-hidden="true"
                                  />
                                  <span
                                    className={`text-[11px] font-bold truncate ${sDef.teacherText}`}
                                  >
                                    {sDef.shortName}
                                  </span>
                                  {item.id.startsWith('q-ai-') && (
                                    <span className="ml-auto text-[10px] font-bold text-emerald-700">
                                      AI
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-medium text-[#1E293B] line-clamp-2 leading-relaxed">
                                  {item.prompt}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </div>
        ) : (
          /* ================================================================= */
          /* MODE 2: HFW FLASH (Whole Class Practice | Pupil HFW Check)        */
          /* ================================================================= */
          <div className="max-w-5xl mx-auto space-y-5">
            {onSaveHfwCheck && onSelectPupilId && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="inline-flex items-center p-1 bg-white/95 rounded-xl border border-amber-200/90 shadow-xs"
                  role="group"
                  aria-label="HFW Flash mode"
                >
                  <button
                    type="button"
                    onClick={() => setHfwSubMode('practice')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      hfwSubMode === 'practice'
                        ? 'bg-[#14532D] text-white shadow-xs'
                        : 'text-[#1E293B] hover:bg-amber-50'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Practice Flash (Whole Class)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHfwSubMode('check')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      hfwSubMode === 'check'
                        ? 'bg-[#14532D] text-white shadow-xs'
                        : 'text-[#1E293B] hover:bg-amber-50'
                    }`}
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    Pupil HFW Check
                  </button>
                </div>
              </div>
            )}

            {hfwSubMode === 'check' && onSaveHfwCheck && onSelectPupilId ? (
              <HfwFlashCheckPanel
                words={allWords}
                groups={groups}
                pupils={pupils}
                selectedPupilId={selectedPupilId}
                onSelectPupilId={onSelectPupilId}
                isDemoMode={isDemoMode}
                onSaveHfwCheck={onSaveHfwCheck}
                onSendToProjector={(payload) => {
                  onSelectDeckSource(payload);
                  setHfwSubMode('practice');
                }}
                onGoToBaseline={onGoToBaseline ?? onGoToHfwTab}
                onLoadDemoMode={onLoadDemoMode ?? (() => {})}
                initialList={
                  projectorListName === 'First 100' ||
                  projectorListName === 'Second 100' ||
                  projectorListName === 'Third 100'
                    ? projectorListName
                    : 'First 100'
                }
                initialBand={projectorBand}
                compactLayout
              />
            ) : (
            <>
            {/* Live One-Tap Smartboard Set Selectors */}
            <div className="bg-white/90 border border-amber-200/90 rounded-2xl p-3.5 shadow-[0_6px_18px_rgba(30,41,59,0.05)] space-y-2.5">
              {/* List selector row */}
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="group"
                aria-label="Quick select 100-word list"
              >
                <span className="text-xs font-bold text-slate-500 mr-1">
                  Word List:
                </span>
                {WORD_LISTS.map((list) => {
                  const isActive = projectorListName === list;
                  return (
                    <button
                      key={list}
                      type="button"
                      onClick={() =>
                        applySmartboardSet(
                          list,
                          isSpecificHundred ? projectorBand : '1–10',
                        )
                      }
                      aria-pressed={isActive}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E293B] ${
                        isActive
                          ? 'bg-[#14532D] text-white shadow-[0_2px_6px_rgba(20,83,45,0.22)]'
                          : 'bg-amber-50 text-[#1E293B] border border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {list}
                    </button>
                  );
                })}
              </div>

              {/* 10-word band selector row */}
              <div
                className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-amber-100"
                role="group"
                aria-label="Quick select 10-word band"
              >
                <span className="text-xs font-bold text-slate-500 mr-1">
                  Set of 10:
                </span>
                {(['All 100', ...HFW_BANDS] as const).map((band) => {
                  const isActive = isSpecificHundred && projectorBand === band;
                  return (
                    <button
                      key={band}
                      type="button"
                      onClick={() => applySmartboardSet(activeSelectorList, band)}
                      aria-pressed={isActive}
                      className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E293B] ${
                        isActive
                          ? 'bg-[#1E293B] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-amber-100 hover:text-[#1E293B]'
                      }`}
                    >
                      {band}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Warm Cream (#FFFBEB) HFW Flash Card */}
            <section
              aria-live="polite"
              className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-6 sm:p-10 min-h-[420px] flex flex-col justify-between"
            >
              {/* Card Header Row with Smartboard Progress Pill */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
                <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white border border-amber-200/90 shadow-[0_2px_8px_rgba(217,119,6,0.12)] text-xs sm:text-sm font-bold text-[#1E293B] font-mono-tabular">
                  {progressPillText}
                </div>

                {activeWord && (
                  <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                    {activeWord.listName} · Band {activeWord.resolvedBand}
                  </span>
                )}
              </div>

              {/* Word Stage */}
              {activeWord ? (
                <div
                  key={activeWord.id}
                  className="py-10 sm:py-14 flex flex-col items-center justify-center text-center animate-card-reveal"
                >
                  <h2
                    className="font-display font-bold tracking-tight text-[#1E293B] leading-none select-text"
                    style={{ fontSize: 'clamp(3.25rem, 9vw, 6.25rem)' }}
                  >
                    <HighlightedWord
                      word={activeWord.word}
                      trickyPart={activeWord.trickyPart}
                      highlight={highlightTricky}
                      variant="smartboard"
                    />
                  </h2>

                  {highlightTricky && activeWord.trickyPart && (
                    <p className="mt-5 text-base sm:text-lg font-medium text-rose-800">
                      Tricky part:{' '}
                      <span className="font-mono font-semibold bg-rose-100 px-2 py-0.5 rounded-lg">
                        {activeWord.trickyPart}
                      </span>
                    </p>
                  )}

                  {showSentence && (
                    <div className="mt-6 max-w-2xl px-6 py-4 rounded-2xl bg-white/90 border border-amber-200 shadow-xs animate-card-reveal">
                      <p className="text-lg sm:text-2xl font-medium text-[#1E293B] leading-snug">
                        {activeWord.exampleSentence ??
                          `Can you use "${activeWord.word}" in your own clear sentence?`}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-16 text-center space-y-3">
                  <h2 className="font-display text-2xl font-bold text-[#1E293B]">
                    No flashcard words in this set
                  </h2>
                  <p className="text-slate-600 text-sm">
                    Tap another list or 10-word set above to start flashing words.
                  </p>
                </div>
              )}

              {/* Bottom Classroom Controls */}
              <div className="pt-5 border-t border-amber-200/70 space-y-4">
                {/* Display Toggles */}
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    aria-pressed={highlightTricky}
                    onClick={() => setHighlightTricky((prev) => !prev)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                      highlightTricky
                        ? 'bg-rose-600 text-white border-rose-700 shadow-[0_3px_0_#9f1239]'
                        : 'bg-white text-[#1E293B] border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    <Highlighter className="w-4 h-4" />
                    Highlight Tricky Part
                  </button>

                  <button
                    type="button"
                    aria-pressed={showSentence}
                    onClick={() => setShowSentence((prev) => !prev)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                      showSentence
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-[0_3px_0_#065f46]'
                        : 'bg-white text-[#1E293B] border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    {showSentence ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                    Show Example Sentence
                  </button>
                </div>

                {/* Big Previous / Shuffle / Next Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handlePrevWord}
                    disabled={deckWords.length <= 1}
                    className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold rounded-2xl bg-white text-[#1E293B] border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1] hover:bg-slate-50 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-w-[130px] justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    Previous
                  </button>

                  <div className="flex items-center gap-2 order-3 sm:order-2 w-full sm:w-auto justify-center">
                    <button
                      type="button"
                      onClick={handleShuffleDeck}
                      disabled={deckWords.length <= 1}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-bold rounded-2xl bg-amber-400 text-[#1E293B] shadow-[0_3px_0_#b45309] hover:bg-amber-300 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4" />
                      Shuffle
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextWord}
                    disabled={deckWords.length <= 1}
                    className="inline-flex items-center gap-2 px-5 py-3 text-base font-bold rounded-2xl bg-[#1E293B] text-white shadow-[0_3px_0_#0f172a] hover:bg-slate-800 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-w-[130px] justify-center order-2 sm:order-3"
                  >
                    Next
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-center text-xs text-slate-400 hidden sm:block">
                  Tip: use ← / → arrow keys on the keyboard or smartboard remote
                </p>
              </div>
            </section>
            </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
