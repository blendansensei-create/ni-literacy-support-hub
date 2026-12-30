import {
  CheckCircle2,
  ClipboardCheck,
  Highlighter,
  History,
  MonitorPlay,
  RotateCcw,
  Save,
  Sparkles,
  Undo2,
  UserCheck,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { HFW_BANDS, resolveHfwBand } from '../data/hfwWords';
import {
  Group,
  HfwBand,
  HfwCheckRecord,
  HfwWordMark,
  HighFrequencyWord,
  Pupil,
  WORD_LISTS,
  WordListName,
} from '../types/literacy';
import { HighlightedWord } from './HighlightedWord';
import { ProjectorDeckPayload } from './HfwTab';

type BandFilter = 'All 100' | HfwBand;

interface HfwFlashCheckPanelProps {
  words: HighFrequencyWord[];
  groups: Group[];
  pupils: Pupil[];
  selectedPupilId: string;
  onSelectPupilId: (pupilId: string) => void;
  isDemoMode: boolean;
  onSaveHfwCheck: (
    pupilId: string,
    check: HfwCheckRecord,
    wordMarks: Record<string, HfwWordMark>,
  ) => void;
  onSendToProjector: (payload: ProjectorDeckPayload) => void;
  onGoToBaseline: () => void;
  onLoadDemoMode: () => void;
  initialList?: WordListName;
  initialBand?: BandFilter;
  compactLayout?: boolean;
}

export function HfwFlashCheckPanel({
  words,
  groups,
  pupils,
  selectedPupilId,
  onSelectPupilId,
  isDemoMode,
  onSaveHfwCheck,
  onSendToProjector,
  onGoToBaseline,
  onLoadDemoMode,
  initialList = 'First 100',
  initialBand = '1–10',
  compactLayout = false,
}: HfwFlashCheckPanelProps) {
  const [groupFilter, setGroupFilter] = useState<string>('all');
  const [checkList, setCheckList] = useState<WordListName>(initialList);
  const [checkBand, setCheckBand] = useState<BandFilter>(initialBand);
  const [showTrickyPart, setShowTrickyPart] = useState(true);

  const [cardIndex, setCardIndex] = useState(0);
  const [wordMarks, setWordMarks] = useState<Record<string, HfwWordMark>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  // Resolve every word's band once
  const wordsWithBands = useMemo(() => {
    const counters: Record<WordListName, number> = {
      'First 100': 0,
      'Second 100': 0,
      'Third 100': 0,
    };
    return words.map((item) => {
      const idx = counters[item.listName] ?? 0;
      counters[item.listName] = idx + 1;
      return {
        ...item,
        resolvedBand: resolveHfwBand(item, idx),
      };
    });
  }, [words]);

  const effectiveGroupFilter =
    groupFilter === 'all' || groups.some((g) => g.id === groupFilter)
      ? groupFilter
      : 'all';

  const pupilOptions = useMemo(() => {
    if (effectiveGroupFilter === 'all') return pupils;
    return pupils.filter((p) => p.groupId === effectiveGroupFilter);
  }, [pupils, effectiveGroupFilter]);

  const activePupil = useMemo(() => {
    if (pupilOptions.length === 0) return null;
    return (
      pupilOptions.find((p) => p.id === selectedPupilId) ?? pupilOptions[0]
    );
  }, [pupilOptions, selectedPupilId]);

  const deckWords = useMemo(() => {
    return wordsWithBands.filter((item) => {
      if (item.listName !== checkList) return false;
      if (checkBand !== 'All 100' && item.resolvedBand !== checkBand) {
        return false;
      }
      return true;
    });
  }, [wordsWithBands, checkList, checkBand]);

  const resetSession = useCallback(() => {
    setCardIndex(0);
    setWordMarks({});
    setIsComplete(false);
    setIsSaved(false);
  }, []);

  // Reset check progress if the external selectedPupilId changes to a different pupil
  useEffect(() => {
    resetSession();
  }, [activePupil?.id, resetSession]);

  const currentWord = deckWords[cardIndex] ?? null;

  const summary = useMemo(() => {
    let known = 0;
    let hesitated = 0;
    let unknown = 0;
    const unknownWords: string[] = [];
    const hesitatedWords: string[] = [];
    const trickyWordIds: string[] = [];

    for (const item of deckWords) {
      const mark = wordMarks[item.id];
      if (mark === 'known') {
        known += 1;
      } else if (mark === 'hesitated') {
        hesitated += 1;
        hesitatedWords.push(item.word);
        trickyWordIds.push(item.id);
      } else if (mark === 'unknown') {
        unknown += 1;
        unknownWords.push(item.word);
        trickyWordIds.push(item.id);
      }
    }

    const total = deckWords.length;
    const knownPercent = total > 0 ? Math.round((known / total) * 100) : 0;

    return {
      known,
      hesitated,
      unknown,
      marked: known + hesitated + unknown,
      total,
      knownPercent,
      unknownWords,
      hesitatedWords,
      trickyWordIds,
    };
  }, [deckWords, wordMarks]);

  const handleGradeCurrent = useCallback(
    (mark: HfwWordMark) => {
      if (!currentWord || isComplete) return;
      setWordMarks((prev) => ({ ...prev, [currentWord.id]: mark }));
      setIsSaved(false);

      if (cardIndex + 1 >= deckWords.length) {
        setIsComplete(true);
      } else {
        setCardIndex((prev) => prev + 1);
      }
    },
    [currentWord, isComplete, cardIndex, deckWords.length],
  );

  const handleUndoPrevious = useCallback(() => {
    if (deckWords.length === 0) return;
    if (isComplete) {
      setIsComplete(false);
      setIsSaved(false);
      setCardIndex(Math.max(0, deckWords.length - 1));
      return;
    }
    if (cardIndex === 0) return;
    setCardIndex((prev) => Math.max(0, prev - 1));
  }, [deckWords.length, isComplete, cardIndex]);

  // Keyboard shortcuts: 1 Known, 2 Hesitated, 3 Unknown, Backspace / Left Arrow Undo
  useEffect(() => {
    if (!activePupil || deckWords.length === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!isComplete) {
        if (event.key === '1') {
          event.preventDefault();
          handleGradeCurrent('known');
        } else if (event.key === '2') {
          event.preventDefault();
          handleGradeCurrent('hesitated');
        } else if (event.key === '3') {
          event.preventDefault();
          handleGradeCurrent('unknown');
        }
      }

      if (event.key === 'Backspace' || event.key === 'ArrowLeft') {
        if (isComplete || cardIndex > 0) {
          event.preventDefault();
          handleUndoPrevious();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activePupil,
    deckWords.length,
    isComplete,
    cardIndex,
    handleGradeCurrent,
    handleUndoPrevious,
  ]);

  const handleSaveToProfile = () => {
    if (!activePupil || deckWords.length === 0 || summary.marked === 0 || isSaved) {
      return;
    }

    const marksForDeck: Record<string, HfwWordMark> = {};
    for (const item of deckWords) {
      const m = wordMarks[item.id];
      if (m) marksForDeck[item.id] = m;
    }

    const record: HfwCheckRecord = {
      id: `hfwc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: new Date().toISOString().slice(0, 10),
      listName: checkList,
      band: checkBand,
      knownCount: summary.known,
      hesitatedCount: summary.hesitated,
      unknownCount: summary.unknown,
      totalCount: deckWords.length,
      unknownWords: summary.unknownWords,
      hesitatedWords: summary.hesitatedWords,
    };

    onSaveHfwCheck(activePupil.id, record, marksForDeck);
    setIsSaved(true);
  };

  const handleStartNextBand = () => {
    if (checkBand !== 'All 100') {
      const currentIdx = HFW_BANDS.indexOf(checkBand);
      if (currentIdx >= 0 && currentIdx + 1 < HFW_BANDS.length) {
        setCheckBand(HFW_BANDS[currentIdx + 1]);
        resetSession();
        return;
      }
    }
    resetSession();
  };

  const handleFlashWordsByText = (wordTexts: string[], label: string) => {
    const lowerSet = new Set(wordTexts.map((w) => w.toLowerCase()));
    const matchedIds = words
      .filter((w) => lowerSet.has(w.word.toLowerCase()))
      .map((w) => w.id);
    if (matchedIds.length === 0) return;
    onSendToProjector({
      wordIds: matchedIds,
      label,
      listName: 'Custom',
      band: 'All 100',
    });
  };

  const selectedPupilHistory = useMemo(() => {
    const raw = activePupil?.hfwChecks ?? [];
    return [...raw].reverse();
  }, [activePupil]);

  if (pupils.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center mx-auto">
          <UserCheck className="w-6 h-6" />
        </div>
        <h3 className="mt-4 font-display text-xl font-bold text-[#1E293B]">
          No pupils in this workspace yet
        </h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Add pupils in Baseline &amp; Checks or load Demo Mode to run flashcard
          High-Frequency Word check-ins and save results to pupil profiles.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoToBaseline}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" />
            Open Baseline &amp; Checks
          </button>
          {!isDemoMode && (
            <button
              type="button"
              onClick={onLoadDemoMode}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Load Safe Demo Mode
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        compactLayout
          ? 'space-y-5'
          : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
      }
    >
      {/* Main Flashcard Assessment Stage */}
      <section className={compactLayout ? 'space-y-4' : 'lg:col-span-8 space-y-4'}>
        {/* Compact Pupil, Word List & Set of 10 Selector Bar */}
        <div className="bg-white/95 border border-amber-200/90 rounded-2xl p-3.5 sm:p-4 shadow-[0_6px_18px_rgba(30,41,59,0.05)] space-y-3">
          {/* Row 1: Pupil Picker + Group Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <label
                htmlFor="hfw-flash-check-pupil"
                className="text-xs font-bold text-slate-600 shrink-0"
              >
                Pupil:
              </label>
              <select
                id="hfw-flash-check-pupil"
                value={activePupil?.id ?? ''}
                onChange={(e) => {
                  onSelectPupilId(e.target.value);
                  resetSession();
                }}
                className="flex-1 min-w-0 px-3 py-1.5 text-sm font-semibold bg-amber-50/60 border border-amber-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white cursor-pointer"
              >
                {pupilOptions.map((p) => {
                  const grp = groupMap.get(p.groupId);
                  const checkCount = p.hfwChecks?.length ?? 0;
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                      {grp ? ` · ${grp.yearGroup}` : ''}
                      {checkCount > 0 ? ` · ${checkCount} saved` : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {groups.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="hfw-flash-check-group"
                  className="text-xs font-semibold text-slate-500 shrink-0"
                >
                  Group:
                </label>
                <select
                  id="hfw-flash-check-group"
                  value={effectiveGroupFilter}
                  onChange={(e) => {
                    const nextGroup = e.target.value;
                    setGroupFilter(nextGroup);
                    const nextList =
                      nextGroup === 'all'
                        ? pupils
                        : pupils.filter((p) => p.groupId === nextGroup);
                    if (
                      nextList.length > 0 &&
                      !nextList.some((p) => p.id === selectedPupilId)
                    ) {
                      onSelectPupilId(nextList[0].id);
                    }
                    resetSession();
                  }}
                  className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#166534] cursor-pointer"
                >
                  <option value="all">All Groups</option>
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.yearGroup})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Row 2: Word List Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-amber-100"
            role="group"
            aria-label="Choose 100-word list"
          >
            <span className="text-xs font-bold text-slate-500 mr-1">
              Word List:
            </span>
            {WORD_LISTS.map((list) => {
              const isActive = checkList === list;
              return (
                <button
                  key={list}
                  type="button"
                  onClick={() => {
                    if (checkList === list) return;
                    setCheckList(list);
                    resetSession();
                  }}
                  aria-pressed={isActive}
                  className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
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

          {/* Row 3: Set of 10 Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-amber-100"
            role="group"
            aria-label="Choose set of 10 words"
          >
            <span className="text-xs font-bold text-slate-500 mr-1">
              Set of 10:
            </span>
            {(['All 100', ...HFW_BANDS] as BandFilter[]).map((band) => {
              const isActive = checkBand === band;
              return (
                <button
                  key={band}
                  type="button"
                  onClick={() => {
                    if (checkBand === band) return;
                    setCheckBand(band);
                    resetSession();
                  }}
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

        {/* ================================================================= */}
        {/* WARM CREAM (#FFFBEB) FLASHCARD STAGE OR COMPLETION SUMMARY CARD   */}
        {/* ================================================================= */}
        {!isComplete ? (
          <div className="space-y-4">
            {/* Warm Cream Flashcard */}
            <section
              aria-live="polite"
              className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-5 sm:p-8 min-h-[310px] sm:min-h-[350px] flex flex-col justify-between"
            >
              {/* Card Top Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-amber-200/70">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white border border-amber-200/90 shadow-[0_2px_8px_rgba(217,119,6,0.12)] text-xs sm:text-sm font-bold text-[#1E293B] font-mono-tabular">
                    Card {Math.min(cardIndex + 1, deckWords.length)} of{' '}
                    {deckWords.length}
                  </span>

                  <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                    {checkList} ·{' '}
                    {checkBand === 'All 100' ? 'All 100' : `Words ${checkBand}`}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Quick Show / Hide Tricky Part toggle */}
                  <button
                    type="button"
                    aria-pressed={showTrickyPart}
                    onClick={() => setShowTrickyPart((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                      showTrickyPart
                        ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                        : 'bg-white text-[#1E293B] border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    <span>
                      {showTrickyPart ? 'Hide Tricky Part' : 'Show Tricky Part'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Giant Warm Cream Word Stage */}
              {currentWord ? (
                <div
                  key={`${currentWord.id}-${cardIndex}`}
                  className="py-8 sm:py-12 flex flex-col items-center justify-center text-center animate-card-reveal"
                >
                  <h2
                    className="font-display font-bold tracking-tight text-[#1E293B] leading-none select-text"
                    style={{ fontSize: 'clamp(3.25rem, 8.5vw, 5.75rem)' }}
                  >
                    <HighlightedWord
                      word={currentWord.word}
                      trickyPart={currentWord.trickyPart}
                      highlight={showTrickyPart}
                      variant="smartboard"
                    />
                  </h2>

                  {showTrickyPart && currentWord.trickyPart && (
                    <p className="mt-4 text-sm sm:text-base font-medium text-rose-800">
                      Tricky part:{' '}
                      <span className="font-mono font-semibold bg-rose-100 px-2 py-0.5 rounded-lg">
                        {currentWord.trickyPart}
                      </span>
                    </p>
                  )}

                  {/* Subtle indicator if teacher stepped back to an already-graded card */}
                  {wordMarks[currentWord.id] && (
                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      Previously marked:{' '}
                      <span
                        className={
                          wordMarks[currentWord.id] === 'known'
                            ? 'text-[#14532D]'
                            : wordMarks[currentWord.id] === 'hesitated'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                        }
                      >
                        {wordMarks[currentWord.id] === 'known'
                          ? 'Known'
                          : wordMarks[currentWord.id] === 'hesitated'
                            ? 'Hesitated / Sounded Out'
                            : 'Unknown'}
                      </span>
                    </p>
                  )}
                </div>
              ) : (
                <div className="py-14 text-center space-y-2">
                  <p className="font-display text-xl font-bold text-[#1E293B]">
                    No words in this set
                  </p>
                  <p className="text-sm text-slate-600">
                    Choose another Word List or Set of 10 above.
                  </p>
                </div>
              )}

              {/* Thin live progress strip along bottom of card */}
              <div className="pt-3 border-t border-amber-200/70 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tabular">
                <div className="flex items-center gap-3">
                  <span className="text-[#14532D] font-bold">
                    Known: {summary.known}
                  </span>
                  <span className="text-amber-800 font-semibold">
                    Hesitated: {summary.hesitated}
                  </span>
                  <span className="text-rose-700 font-semibold">
                    Unknown: {summary.unknown}
                  </span>
                </div>
                <span className="text-slate-500">
                  {activePupil
                    ? `Checking ${activePupil.name} (${activePupil.code})`
                    : ''}
                </span>
              </div>
            </section>

            {/* 3 Large Tap-Friendly Teacher Grading Buttons (Auto-Advance) */}
            <div
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              role="group"
              aria-label="Grade current word and advance to next card"
            >
              <button
                type="button"
                disabled={!currentWord}
                onClick={() => handleGradeCurrent('known')}
                className="group flex items-center justify-between sm:flex-col sm:justify-center gap-1.5 px-5 py-4 rounded-2xl bg-[#14532D] text-white border-2 border-[#14532D] shadow-[0_4px_0_#0b331b] hover:bg-[#166534] active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2"
              >
                <span className="font-display text-lg font-bold tracking-tight">
                  Known
                </span>
                <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-md bg-white/15 text-emerald-100">
                  Key 1
                </span>
              </button>

              <button
                type="button"
                disabled={!currentWord}
                onClick={() => handleGradeCurrent('hesitated')}
                className="group flex items-center justify-between sm:flex-col sm:justify-center gap-1.5 px-5 py-4 rounded-2xl bg-amber-500 text-white border-2 border-amber-500 shadow-[0_4px_0_#b45309] hover:bg-amber-600 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
              >
                <span className="font-display text-base sm:text-lg font-bold tracking-tight">
                  Hesitated / Sounded Out
                </span>
                <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-md bg-black/15 text-amber-50">
                  Key 2
                </span>
              </button>

              <button
                type="button"
                disabled={!currentWord}
                onClick={() => handleGradeCurrent('unknown')}
                className="group flex items-center justify-between sm:flex-col sm:justify-center gap-1.5 px-5 py-4 rounded-2xl bg-rose-600 text-white border-2 border-rose-600 shadow-[0_4px_0_#9f1239] hover:bg-rose-700 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
              >
                <span className="font-display text-lg font-bold tracking-tight">
                  Unknown
                </span>
                <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded-md bg-white/15 text-rose-100">
                  Key 3
                </span>
              </button>
            </div>

            {/* Secondary Undo / Previous Card & Reset Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={cardIndex === 0}
                onClick={handleUndoPrevious}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Undo / Previous Card
              </button>

              <p className="text-xs text-slate-500 hidden sm:block">
                Keys: <span className="font-mono font-semibold">1</span> Known ·{' '}
                <span className="font-mono font-semibold">2</span> Hesitated ·{' '}
                <span className="font-mono font-semibold">3</span> Unknown ·{' '}
                <span className="font-mono font-semibold">Backspace</span> Undo
              </p>

              {summary.marked > 0 && (
                <button
                  type="button"
                  onClick={resetSession}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restart Set
                </button>
              )}
            </div>
          </div>
        ) : (
          /* =============================================================== */
          /* CALM COMPLETION SUMMARY CARD                                    */
          /* =============================================================== */
          <section className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-6 sm:p-8 space-y-6 animate-card-reveal">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-amber-200/80">
              <div>
                <p className="text-xs font-bold text-[#166534]">
                  Set Complete · {checkList} (
                  {checkBand === 'All 100' ? 'All 100' : `Words ${checkBand}`})
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#1E293B]">
                  {activePupil?.name} ({activePupil?.code})
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">
                  {summary.known} of {summary.total} words known automatically (
                  {summary.knownPercent}%).
                </p>
              </div>

              {isSaved && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 text-[#14532D] border border-emerald-300 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  Saved to Profile
                </span>
              )}
            </div>

            {/* 3 Calm Summary Score Tiles */}
            <div className="grid grid-cols-3 gap-3 font-mono-tabular">
              <div className="bg-white rounded-2xl border border-emerald-200 p-4 text-center">
                <p className="text-xs font-semibold text-emerald-800">Known</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#14532D]">
                  {summary.known}
                </p>
                <p className="text-[11px] text-slate-500">
                  of {summary.total}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-amber-200 p-4 text-center">
                <p className="text-xs font-semibold text-amber-800">
                  Hesitated
                </p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-amber-600">
                  {summary.hesitated}
                </p>
                <p className="text-[11px] text-slate-500">sounded out</p>
              </div>
              <div className="bg-white rounded-2xl border border-rose-200 p-4 text-center">
                <p className="text-xs font-semibold text-rose-800">Unknown</p>
                <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-rose-600">
                  {summary.unknown}
                </p>
                <p className="text-[11px] text-slate-500">needs teaching</p>
              </div>
            </div>

            {/* Tricky Words to Practise */}
            {summary.unknownWords.length > 0 ||
            summary.hesitatedWords.length > 0 ? (
              <div className="bg-white/95 rounded-2xl border border-amber-200/80 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#1E293B]">
                    Tricky Words to Practise
                  </p>
                  {summary.trickyWordIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onSendToProjector({
                          wordIds: summary.trickyWordIds,
                          label: `${activePupil?.code ?? 'Pupil'} · Tricky Words (${summary.trickyWordIds.length})`,
                          listName: 'Custom',
                          band: 'All 100',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-950 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      <MonitorPlay className="w-3.5 h-3.5" />
                      Flash Tricky Words
                    </button>
                  )}
                </div>

                {summary.unknownWords.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-rose-700">
                      Unknown ({summary.unknownWords.length}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {summary.unknownWords.map((w) => (
                        <span
                          key={w}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {summary.hesitatedWords.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-amber-800">
                      Hesitated / Sounded Out ({summary.hesitatedWords.length}):
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {summary.hesitatedWords.map((w) => (
                        <span
                          key={w}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 text-sm font-medium text-[#14532D]">
                Every word in this set was read automatically! Ready to save and
                move on to the next set of 10.
              </div>
            )}

            {/* Primary Save & Next-Step Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleUndoPrevious}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Back to Last Card
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                {isSaved ? (
                  <button
                    type="button"
                    onClick={handleStartNextBand}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#14532D] text-white hover:bg-[#166534] shadow-xs transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {checkBand !== 'All 100' &&
                    HFW_BANDS.indexOf(checkBand) + 1 < HFW_BANDS.length
                      ? `Check Next Set (${HFW_BANDS[HFW_BANDS.indexOf(checkBand) + 1]})`
                      : 'Check Another Set'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveToProfile}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#14532D] text-white hover:bg-[#166534] shadow-[0_3px_0_#0b331b] active:translate-y-0.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2"
                  >
                    <Save className="w-4 h-4" />
                    Save HFW Check to Pupil Profile
                  </button>
                )}
              </div>
            </div>
          </section>
        )}
      </section>

      {/* Compact Pupil HFW Check History Sidebar */}
      <aside
        className={
          compactLayout
            ? 'bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3'
            : 'lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 lg:sticky lg:top-[132px]'
        }
      >
        <div className="pb-3 border-b border-slate-100 flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
              <History className="w-3.5 h-3.5" />
              <span>Pupil HFW History</span>
            </div>
            <h3 className="mt-1 font-display text-lg font-bold text-[#1E293B]">
              {activePupil
                ? `${activePupil.name} (${activePupil.code})`
                : 'Select a pupil'}
            </h3>
            {activePupil && (
              <p className="text-xs text-slate-500 mt-0.5">
                {groupMap.get(activePupil.groupId)?.name ?? 'Support Group'} ·{' '}
                {selectedPupilHistory.length}{' '}
                {selectedPupilHistory.length === 1
                  ? 'check saved'
                  : 'checks saved'}
              </p>
            )}
          </div>
        </div>

        {selectedPupilHistory.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-center space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">
              No HFW check-ins saved yet
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Flash through a 10-word set and tap{' '}
              <strong>Save HFW Check to Pupil Profile</strong> to start tracking
              progress.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-0.5">
            {selectedPupilHistory.map((entry, idx) => {
              const pct = Math.round(
                (entry.knownCount / Math.max(1, entry.totalCount)) * 100,
              );
              const prevSame = selectedPupilHistory
                .slice(idx + 1)
                .find(
                  (older) =>
                    older.listName === entry.listName &&
                    older.band === entry.band,
                );
              const delta = prevSame
                ? entry.knownCount - prevSame.knownCount
                : null;

              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E293B]">
                        {entry.listName}{' '}
                        <span className="font-normal text-slate-500">
                          ·{' '}
                          {entry.band === 'All 100'
                            ? 'All 100'
                            : `Words ${entry.band}`}
                        </span>
                      </p>
                      <p className="text-[11px] font-mono-tabular text-slate-500">
                        {entry.date}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 font-mono-tabular">
                      <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-emerald-50 text-[#14532D] border border-emerald-200">
                        {entry.knownCount}/{entry.totalCount} ({pct}%)
                      </span>
                      {delta !== null && delta !== 0 && (
                        <span
                          className={`text-[11px] font-bold ${
                            delta > 0 ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                          title={`Change since ${prevSame?.date}`}
                        >
                          {delta > 0 ? `+${delta}` : delta}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tabular text-slate-600">
                    <span>Known: {entry.knownCount}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-800">
                      Hesitated: {entry.hesitatedCount}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-rose-700">
                      Unknown: {entry.unknownCount}
                    </span>
                  </div>

                  {entry.unknownWords.length > 0 && (
                    <div className="pt-1.5 border-t border-slate-200/70 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-rose-700">
                          Unknown ({entry.unknownWords.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleFlashWordsByText(
                              entry.unknownWords,
                              `${activePupil?.code ?? 'Pupil'} · Unknown (${entry.date})`,
                            )
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                        >
                          <MonitorPlay className="w-3 h-3" />
                          Flash
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {entry.unknownWords.slice(0, 12).map((w) => (
                          <span
                            key={w}
                            className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200/80 text-[11px] font-medium text-rose-800"
                          >
                            {w}
                          </span>
                        ))}
                        {entry.unknownWords.length > 12 && (
                          <span className="text-[11px] text-slate-500 px-1">
                            +{entry.unknownWords.length - 12} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </aside>
    </div>
  );
}
