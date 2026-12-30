import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  Highlighter,
  Layers,
  MonitorPlay,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  HFW_BANDS,
  resolveHfwBand,
  splitTrickyPart,
} from '../data/hfwWords';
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
import { HfwFlashCheckPanel } from './HfwFlashCheckPanel';
import { HighlightedWord } from './HighlightedWord';

export type HfwTabMode = 'flash' | 'check' | 'bank';

export interface ProjectorDeckPayload {
  wordIds: string[];
  label: string;
  listName: WordListName | 'All' | 'Custom';
  band: HfwBand | 'All 100';
  startWordId?: string;
}

interface HfwTabProps {
  words: HighFrequencyWord[];
  groups: Group[];
  pupils: Pupil[];
  selectedPupilId: string;
  onSelectPupilId: (pupilId: string) => void;
  isDemoMode: boolean;
  initialMode?: HfwTabMode;
  preselectedPupilId?: string | null;
  navNonce?: number;
  projectorDeckIds: string[];
  onAddWord: (word: Omit<HighFrequencyWord, 'id'>) => void;
  onDeleteWord: (id: string) => void;
  onSendToProjector: (payload: ProjectorDeckPayload) => void;
  onSaveHfwCheck: (
    pupilId: string,
    check: HfwCheckRecord,
    wordMarks: Record<string, HfwWordMark>,
  ) => void;
  onGoToBaseline: () => void;
  onLoadDemoMode: () => void;
}

type ListFilter = 'All' | WordListName;
type BandFilter = 'All 100' | HfwBand;

export function HfwTab({
  words,
  groups,
  pupils,
  selectedPupilId,
  onSelectPupilId,
  isDemoMode,
  initialMode = 'flash',
  preselectedPupilId = null,
  navNonce = 0,
  projectorDeckIds,
  onAddWord,
  onDeleteWord,
  onSendToProjector,
  onSaveHfwCheck,
  onGoToBaseline,
  onLoadDemoMode,
}: HfwTabProps) {
  const [tabMode, setTabMode] = useState<HfwTabMode>(initialMode);

  // Practice Flash (Whole Class) state
  const [flashList, setFlashList] = useState<WordListName>('First 100');
  const [flashBand, setFlashBand] = useState<BandFilter>('1–10');
  const [flashDeckOrder, setFlashDeckOrder] = useState<string[] | null>(null);
  const [flashIndex, setFlashIndex] = useState(0);
  const [flashHighlightTricky, setFlashHighlightTricky] = useState(true);
  const [flashShowSentence, setFlashShowSentence] = useState(false);

  // Word Bank state
  const [listFilter, setListFilter] = useState<ListFilter>('First 100');
  const [bandFilter, setBandFilter] = useState<BandFilter>('1–10');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Custom word form state
  const [newWord, setNewWord] = useState('');
  const [newListName, setNewListName] = useState<WordListName>('First 100');
  const [newBand, setNewBand] = useState<HfwBand>('1–10');
  const [newTrickyPart, setNewTrickyPart] = useState('');
  const [newExampleSentence, setNewExampleSentence] = useState('');
  const [formError, setFormError] = useState('');

  // Respond whenever another tab deep-links into Practice Flash or Pupil HFW Check
  useEffect(() => {
    if (navNonce === 0) return;
    setTabMode(initialMode);
    if (preselectedPupilId && pupils.some((p) => p.id === preselectedPupilId)) {
      onSelectPupilId(preselectedPupilId);
    }
  }, [navNonce, initialMode, preselectedPupilId, pupils, onSelectPupilId]);

  // Resolve every word's 10-word band cleanly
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

  // --- Practice Flash (Whole Class) deck ---
  const baseFlashWords = useMemo(() => {
    return wordsWithBands.filter((item) => {
      if (item.listName !== flashList) return false;
      if (flashBand !== 'All 100' && item.resolvedBand !== flashBand) {
        return false;
      }
      return true;
    });
  }, [wordsWithBands, flashList, flashBand]);

  const flashDeckWords = useMemo(() => {
    if (!flashDeckOrder) return baseFlashWords;
    const byId = new Map(baseFlashWords.map((w) => [w.id, w]));
    const ordered = flashDeckOrder
      .map((id) => byId.get(id))
      .filter((w): w is (typeof baseFlashWords)[number] => Boolean(w));
    return ordered.length > 0 ? ordered : baseFlashWords;
  }, [baseFlashWords, flashDeckOrder]);

  const safeFlashIndex =
    flashDeckWords.length > 0 ? flashIndex % flashDeckWords.length : 0;
  const activeFlashWord = flashDeckWords[safeFlashIndex] ?? null;

  const handleFlashPrev = useCallback(() => {
    if (flashDeckWords.length <= 1) return;
    setFlashIndex((prev) =>
      prev <= 0 ? flashDeckWords.length - 1 : prev - 1,
    );
  }, [flashDeckWords.length]);

  const handleFlashNext = useCallback(() => {
    if (flashDeckWords.length <= 1) return;
    setFlashIndex((prev) => (prev + 1) % flashDeckWords.length);
  }, [flashDeckWords.length]);

  const handleFlashShuffle = () => {
    if (flashDeckWords.length <= 1) return;
    const ids = flashDeckWords.map((w) => w.id);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setFlashDeckOrder(ids);
    setFlashIndex(0);
  };

  // Arrow key navigation while in Practice Flash mode
  useEffect(() => {
    if (tabMode !== 'flash') return;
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
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleFlashNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleFlashPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tabMode, handleFlashNext, handleFlashPrev]);

  // --- Word Bank derivations ---
  const listCounts = useMemo(() => {
    const counts: Record<ListFilter, number> = {
      All: wordsWithBands.length,
      'First 100': 0,
      'Second 100': 0,
      'Third 100': 0,
    };
    for (const item of wordsWithBands) {
      counts[item.listName] += 1;
    }
    return counts;
  }, [wordsWithBands]);

  const bandCountsForActiveList = useMemo(() => {
    const counts: Record<BandFilter, number> = {
      'All 100': 0,
      '1–10': 0,
      '11–20': 0,
      '21–30': 0,
      '31–40': 0,
      '41–50': 0,
      '51–60': 0,
      '61–70': 0,
      '71–80': 0,
      '81–90': 0,
      '91–100': 0,
    };
    if (listFilter === 'All') return counts;
    for (const item of wordsWithBands) {
      if (item.listName !== listFilter) continue;
      counts['All 100'] += 1;
      counts[item.resolvedBand] += 1;
    }
    return counts;
  }, [wordsWithBands, listFilter]);

  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wordsWithBands.filter((item) => {
      if (listFilter !== 'All' && item.listName !== listFilter) return false;
      if (
        listFilter !== 'All' &&
        bandFilter !== 'All 100' &&
        item.resolvedBand !== bandFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        (item.exampleSentence?.toLowerCase().includes(q) ?? false) ||
        (item.trickyPart?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [wordsWithBands, listFilter, bandFilter, searchQuery]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const projectorSet = useMemo(() => new Set(projectorDeckIds), [projectorDeckIds]);

  const handleSelectList = (nextList: ListFilter) => {
    setListFilter(nextList);
    if (nextList === 'All') {
      setBandFilter('All 100');
    } else {
      setNewListName(nextList);
    }
  };

  const handleSelectBand = (nextBand: BandFilter) => {
    setBandFilter(nextBand);
    if (nextBand !== 'All 100') {
      setNewBand(nextBand);
    }
  };

  const toggleSelectWord = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const buildCurrentDeckMeta = () => {
    if (listFilter === 'All') {
      return {
        label: `All HFW Words (${filteredWords.length})`,
        listName: 'All' as const,
        band: 'All 100' as const,
      };
    }
    if (bandFilter === 'All 100') {
      return {
        label: `${listFilter} • All 100`,
        listName: listFilter,
        band: 'All 100' as const,
      };
    }
    return {
      label: `${listFilter} • Words ${bandFilter}`,
      listName: listFilter,
      band: bandFilter,
    };
  };

  const handleSendSetToProjector = () => {
    if (selectedIds.length > 0) {
      const validIds = words
        .filter((w) => selectedSet.has(w.id))
        .map((w) => w.id);
      if (validIds.length > 0) {
        onSendToProjector({
          wordIds: validIds,
          label: `${validIds.length} Selected Words`,
          listName: 'Custom',
          band: 'All 100',
        });
        return;
      }
    }

    const idsToSend = filteredWords.map((w) => w.id);
    if (idsToSend.length === 0) return;

    const meta = buildCurrentDeckMeta();
    onSendToProjector({
      wordIds: idsToSend,
      ...meta,
    });
  };

  const handleAddSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleanedWord = newWord.trim();
    if (!cleanedWord) {
      setFormError('Please enter a word to add.');
      return;
    }
    const duplicate = words.some(
      (item) => item.word.toLowerCase() === cleanedWord.toLowerCase(),
    );
    if (duplicate) {
      setFormError(`"${cleanedWord}" is already in your word bank.`);
      return;
    }
    const cleanedTricky = newTrickyPart.trim();
    if (
      cleanedTricky &&
      !splitTrickyPart(cleanedWord, cleanedTricky).hasMatch
    ) {
      setFormError(
        `Tricky part "${cleanedTricky}" must appear inside "${cleanedWord}".`,
      );
      return;
    }

    onAddWord({
      word: cleanedWord,
      listName: newListName,
      band: newBand,
      trickyPart: cleanedTricky || undefined,
      exampleSentence: newExampleSentence.trim() || undefined,
      isCustom: true,
    });

    setNewWord('');
    setNewTrickyPart('');
    setNewExampleSentence('');
    setFormError('');
  };

  const trickyPreview = newWord.trim()
    ? splitTrickyPart(newWord.trim(), newTrickyPart.trim())
    : null;

  const customWordCount = words.filter((w) => w.isCustom).length;

  const sendButtonLabel = useMemo(() => {
    if (selectedIds.length > 0) {
      return `Send Selected to Projector (${selectedIds.length})`;
    }
    if (listFilter !== 'All' && bandFilter !== 'All 100') {
      return `Send Set (${bandFilter}) to Projector`;
    }
    return 'Send Set to Projector';
  }, [selectedIds.length, listFilter, bandFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Title & Clean Mode Switch */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#166534]">
            Reading: Phonics &amp; Fluency · UK Primary 300 Words
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              HFW Flash &amp; Check
            </h2>

            {/* Primary Mode Switch: Practice Flash (Whole Class) | Pupil HFW Check */}
            <div
              className="inline-flex items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300/70"
              role="group"
              aria-label="Switch High-Frequency Words mode"
            >
              <button
                type="button"
                onClick={() => setTabMode('flash')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  tabMode === 'flash'
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Practice Flash (Whole Class)
              </button>
              <button
                type="button"
                onClick={() => setTabMode('check')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  tabMode === 'check'
                    ? 'bg-[#14532D] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#14532D]'
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                Pupil HFW Check
              </button>
            </div>

            {/* Secondary Word Bank access (keeps all 300-word editing & custom word features intact) */}
            <button
              type="button"
              onClick={() => setTabMode('bank')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                tabMode === 'bank'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-300 hover:text-[#14532D] hover:border-emerald-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Word Bank ({words.length})
            </button>
          </div>

          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            {tabMode === 'flash'
              ? 'Flash sets of 10 words on warm cream cards for whole-class or group choral reading, with tricky grapheme highlights.'
              : tabMode === 'check'
                ? 'Flash words one at a time for an individual pupil, tap Known / Hesitated / Unknown to auto-advance, and save straight to their profile.'
                : 'Search the full 300-word bank, add custom class spelling targets, or pick a custom deck for the smartboard.'}
          </p>
        </div>

        {tabMode === 'flash' && flashDeckWords.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onSendToProjector({
                wordIds: flashDeckWords.map((w) => w.id),
                label:
                  flashBand === 'All 100'
                    ? `${flashList} • All 100`
                    : `${flashList} • Words ${flashBand}`,
                listName: flashList,
                band: flashBand,
                startWordId: activeFlashWord?.id,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#14532D] text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer"
          >
            <MonitorPlay className="w-4 h-4 shrink-0" />
            Open Full Smartboard
          </button>
        )}

        {tabMode === 'bank' && (
          <div className="flex items-center gap-2 shrink-0">
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear ({selectedIds.length})
              </button>
            )}
            <button
              type="button"
              onClick={handleSendSetToProjector}
              disabled={filteredWords.length === 0 && selectedIds.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2"
            >
              <MonitorPlay className="w-4 h-4 shrink-0" />
              <span>{sendButtonLabel}</span>
            </button>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* MODE 1: PRACTICE FLASH (WHOLE CLASS — WARM CREAM FLASHCARD UI)      */}
      {/* =================================================================== */}
      {tabMode === 'flash' ? (
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Compact List & Set of 10 Selector Bar */}
          <div className="bg-white/95 border border-amber-200/90 rounded-2xl p-3.5 sm:p-4 shadow-[0_6px_18px_rgba(30,41,59,0.05)] space-y-2.5">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Choose 100-word list"
            >
              <span className="text-xs font-bold text-slate-500 mr-1">
                Word List:
              </span>
              {WORD_LISTS.map((list) => {
                const isActive = flashList === list;
                return (
                  <button
                    key={list}
                    type="button"
                    onClick={() => {
                      setFlashList(list);
                      setFlashDeckOrder(null);
                      setFlashIndex(0);
                    }}
                    aria-pressed={isActive}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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

            <div
              className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-amber-100"
              role="group"
              aria-label="Choose set of 10 words"
            >
              <span className="text-xs font-bold text-slate-500 mr-1">
                Set of 10:
              </span>
              {(['All 100', ...HFW_BANDS] as BandFilter[]).map((band) => {
                const isActive = flashBand === band;
                return (
                  <button
                    key={band}
                    type="button"
                    onClick={() => {
                      setFlashBand(band);
                      setFlashDeckOrder(null);
                      setFlashIndex(0);
                    }}
                    aria-pressed={isActive}
                    className={`px-3 py-1 text-xs font-bold rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${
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

          {/* Warm Cream (#FFFBEB) Flash Card */}
          <section
            aria-live="polite"
            className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-6 sm:p-10 min-h-[390px] flex flex-col justify-between"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
              <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white border border-amber-200/90 shadow-[0_2px_8px_rgba(217,119,6,0.12)] text-xs sm:text-sm font-bold text-[#1E293B] font-mono-tabular">
                {flashDeckWords.length > 0
                  ? `Card ${safeFlashIndex + 1} of ${flashDeckWords.length}`
                  : 'No words'}
              </div>

              {activeFlashWord && (
                <span className="text-xs font-medium text-slate-500">
                  {activeFlashWord.listName} · Words {activeFlashWord.resolvedBand}
                </span>
              )}
            </div>

            {activeFlashWord ? (
              <div
                key={activeFlashWord.id}
                className="py-10 sm:py-12 flex flex-col items-center justify-center text-center animate-card-reveal"
              >
                <h3
                  className="font-display font-bold tracking-tight text-[#1E293B] leading-none select-text"
                  style={{ fontSize: 'clamp(3.25rem, 8.5vw, 5.75rem)' }}
                >
                  <HighlightedWord
                    word={activeFlashWord.word}
                    trickyPart={activeFlashWord.trickyPart}
                    highlight={flashHighlightTricky}
                    variant="smartboard"
                  />
                </h3>

                {flashHighlightTricky && activeFlashWord.trickyPart && (
                  <p className="mt-4 text-sm sm:text-base font-medium text-rose-800">
                    Tricky part:{' '}
                    <span className="font-mono font-semibold bg-rose-100 px-2 py-0.5 rounded-lg">
                      {activeFlashWord.trickyPart}
                    </span>
                  </p>
                )}

                {flashShowSentence && (
                  <div className="mt-5 max-w-xl px-5 py-3.5 rounded-2xl bg-white/90 border border-amber-200 shadow-xs animate-card-reveal">
                    <p className="text-base sm:text-xl font-medium text-[#1E293B] leading-snug">
                      {activeFlashWord.exampleSentence ??
                        `Can you use "${activeFlashWord.word}" in your own clear sentence?`}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-14 text-center space-y-2">
                <p className="font-display text-xl font-bold text-[#1E293B]">
                  No words in this set
                </p>
                <p className="text-sm text-slate-600">
                  Pick another Word List or Set of 10 above.
                </p>
              </div>
            )}

            {/* Bottom Practice Controls */}
            <div className="pt-5 border-t border-amber-200/70 space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  aria-pressed={flashHighlightTricky}
                  onClick={() => setFlashHighlightTricky((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                    flashHighlightTricky
                      ? 'bg-rose-600 text-white border-rose-700 shadow-[0_2px_0_#9f1239]'
                      : 'bg-white text-[#1E293B] border-amber-200 hover:bg-amber-50'
                  }`}
                >
                  <Highlighter className="w-4 h-4" />
                  {flashHighlightTricky
                    ? 'Hide Tricky Part'
                    : 'Show Tricky Part'}
                </button>

                <button
                  type="button"
                  aria-pressed={flashShowSentence}
                  onClick={() => setFlashShowSentence((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                    flashShowSentence
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-[0_2px_0_#065f46]'
                      : 'bg-white text-[#1E293B] border-amber-200 hover:bg-amber-50'
                  }`}
                >
                  {flashShowSentence ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                  Example Sentence
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleFlashPrev}
                  disabled={flashDeckWords.length <= 1}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-bold rounded-2xl bg-white text-[#1E293B] border-2 border-slate-200 shadow-[0_3px_0_#cbd5e1] hover:bg-slate-50 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-w-[126px] justify-center"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={handleFlashShuffle}
                  disabled={flashDeckWords.length <= 1}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-bold rounded-2xl bg-amber-400 text-[#1E293B] shadow-[0_3px_0_#b45309] hover:bg-amber-300 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  Shuffle
                </button>

                <button
                  type="button"
                  onClick={handleFlashNext}
                  disabled={flashDeckWords.length <= 1}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-bold rounded-2xl bg-[#1E293B] text-white shadow-[0_3px_0_#0f172a] hover:bg-slate-800 active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer min-w-[126px] justify-center"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </section>
        </div>
      ) : tabMode === 'check' ? (
        /* =================================================================== */
        /* MODE 2: PUPIL HFW CHECK (FLASHCARD AUTO-ADVANCE ASSESSMENT)         */
        /* =================================================================== */
        <HfwFlashCheckPanel
          words={words}
          groups={groups}
          pupils={pupils}
          selectedPupilId={selectedPupilId}
          onSelectPupilId={onSelectPupilId}
          isDemoMode={isDemoMode}
          onSaveHfwCheck={onSaveHfwCheck}
          onSendToProjector={onSendToProjector}
          onGoToBaseline={onGoToBaseline}
          onLoadDemoMode={onLoadDemoMode}
        />
      ) : (
        /* =================================================================== */
        /* MODE 3: 300-WORD BANK & CUSTOM WORD MANAGER (FULLY PRESERVED)       */
        /* =================================================================== */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
            <span>{words.length} total words</span>
            <span aria-hidden="true">·</span>
            <span>{listCounts['First 100']} First 100</span>
            <span aria-hidden="true">·</span>
            <span>{listCounts['Second 100']} Second 100</span>
            <span aria-hidden="true">·</span>
            <span>{listCounts['Third 100']} Third 100</span>
            {customWordCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#166534] font-medium">
                  {customWordCount} custom
                </span>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Zone: Filters, 10-Word Band Pills & Word List */}
            <section className="lg:col-span-8 space-y-4">
              {/* Row 1: Main 100-word List Filters + Search */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div
                  className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto no-scrollbar max-w-full"
                  role="group"
                  aria-label="Filter by 100-word list"
                >
                  {(['All', ...WORD_LISTS] as ListFilter[]).map((list) => {
                    const isActive = listFilter === list;
                    return (
                      <button
                        key={list}
                        type="button"
                        onClick={() => handleSelectList(list)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                          isActive
                            ? 'bg-white text-[#14532D] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {list === 'All' ? `All (${listCounts.All})` : list}
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-56 shrink-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search words..."
                    aria-label="Search high-frequency words"
                    className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534]"
                  />
                </div>
              </div>

              {/* Row 2: Compact Rounded 10-Word Band Pill Buttons */}
              {listFilter !== 'All' && (
                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-600">
                      Sets of 10 in{' '}
                      <span className="text-slate-900">{listFilter}</span>
                    </p>
                    <span className="text-xs text-slate-500 font-mono-tabular">
                      Showing {filteredWords.length}{' '}
                      {filteredWords.length === 1 ? 'word' : 'words'}
                    </span>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    role="group"
                    aria-label={`10-word sets in ${listFilter}`}
                  >
                    {(['All 100', ...HFW_BANDS] as BandFilter[]).map((band) => {
                      const isActive = bandFilter === band;
                      const count = bandCountsForActiveList[band];
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => handleSelectBand(band)}
                          aria-pressed={isActive}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                            isActive
                              ? 'bg-[#14532D] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#14532D]'
                          }`}
                        >
                          {band}
                          {band !== 'All 100' && count !== 10 && (
                            <span className="ml-1 opacity-75 font-mono-tabular">
                              ({count})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Word Cards Grid */}
              {filteredWords.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                  <p className="font-display text-base font-semibold text-slate-800">
                    No matching words found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try another 10-word band, switch lists, clear your search, or
                    add a custom word on the right.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setListFilter('First 100');
                      setBandFilter('All 100');
                      setSearchQuery('');
                    }}
                    className="mt-4 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {filteredWords.map((item) => {
                    const isSelected = selectedSet.has(item.id);
                    const isInDeck = projectorSet.has(item.id);
                    return (
                      <article
                        key={item.id}
                        className={`bg-white rounded-xl p-4 border transition-colors flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'border-[#166534] ring-1 ring-[#166534]/30 bg-emerald-50/25'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <button
                                type="button"
                                onClick={() => toggleSelectWord(item.id)}
                                aria-label={`${isSelected ? 'Deselect' : 'Select'} "${item.word}" for projector deck`}
                                aria-pressed={isSelected}
                                className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                                  isSelected
                                    ? 'bg-[#14532D] text-white border border-[#14532D]'
                                    : 'bg-white border border-slate-300 hover:border-[#166534]'
                                }`}
                              >
                                {isSelected && (
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                )}
                              </button>

                              <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900 truncate">
                                <HighlightedWord
                                  word={item.word}
                                  trickyPart={item.trickyPart}
                                  highlight
                                  variant="teacher"
                                />
                              </h3>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const meta = buildCurrentDeckMeta();
                                  onSendToProjector({
                                    wordIds: filteredWords.map((w) => w.id),
                                    ...meta,
                                    startWordId: item.id,
                                  });
                                }}
                                title={`Project "${item.word}" in HFW Flash`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#14532D] hover:bg-emerald-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <MonitorPlay className="w-3.5 h-3.5" />
                                Flash
                              </button>
                              {item.isCustom && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedIds((prev) =>
                                      prev.filter((id) => id !== item.id),
                                    );
                                    onDeleteWord(item.id);
                                  }}
                                  aria-label={`Delete custom word "${item.word}"`}
                                  className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="mt-1.5 pl-7.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span>{item.listName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              Words {item.resolvedBand}
                            </span>
                            {item.trickyPart && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  Tricky:{' '}
                                  <span className="font-mono font-medium text-rose-700">
                                    {item.trickyPart}
                                  </span>
                                </span>
                              </>
                            )}
                            {item.isCustom && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#166534] font-medium">
                                  Custom
                                </span>
                              </>
                            )}
                            {isInDeck && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-700 font-medium">
                                  On Projector
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {item.exampleSentence && (
                          <p className="pl-7.5 text-sm text-slate-600 leading-relaxed">
                            {item.exampleSentence}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Right Zone: Add Custom Word Form */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 lg:sticky lg:top-[132px]">
              <div className="pb-4 border-b border-slate-100">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Add Custom Word
                </h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Add spelling targets from this week's guided reading text or
                  class topic. Assign it to any 100-word list and 10-word set.
                </p>
              </div>

              <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="hfw-word-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Word <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="hfw-word-input"
                    type="text"
                    value={newWord}
                    onChange={(e) => {
                      setNewWord(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="e.g. Wednesday"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="hfw-list-select"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Word List
                    </label>
                    <select
                      id="hfw-list-select"
                      value={newListName}
                      onChange={(e) =>
                        setNewListName(e.target.value as WordListName)
                      }
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                    >
                      {WORD_LISTS.map((list) => (
                        <option key={list} value={list}>
                          {list}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="hfw-band-select"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Set of 10
                    </label>
                    <select
                      id="hfw-band-select"
                      value={newBand}
                      onChange={(e) => setNewBand(e.target.value as HfwBand)}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                    >
                      {HFW_BANDS.map((band) => (
                        <option key={band} value={band}>
                          Words {band}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="hfw-tricky-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tricky Part{' '}
                    <span className="text-slate-400 font-normal">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="hfw-tricky-input"
                    type="text"
                    value={newTrickyPart}
                    onChange={(e) => {
                      setNewTrickyPart(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="e.g. dn"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                  />
                  {trickyPreview && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Preview:{' '}
                      <span className="font-display text-sm font-semibold text-slate-900">
                        <HighlightedWord
                          word={newWord.trim()}
                          trickyPart={newTrickyPart.trim()}
                          highlight
                          variant="teacher"
                        />
                      </span>
                      {newTrickyPart.trim() && !trickyPreview.hasMatch && (
                        <span className="ml-1.5 text-amber-700">
                          (substring not found)
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="hfw-sentence-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Example Sentence{' '}
                    <span className="text-slate-400 font-normal">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="hfw-sentence-input"
                    rows={3}
                    value={newExampleSentence}
                    onChange={(e) => setNewExampleSentence(e.target.value)}
                    placeholder="Short, child-friendly sentence showing the word in context."
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
                  >
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Word to Bank
                </button>
              </form>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
