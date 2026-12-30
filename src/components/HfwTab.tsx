import {
  BookOpen,
  Check,
  CheckCheck,
  ClipboardCheck,
  History,
  MonitorPlay,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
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
import { HighlightedWord } from './HighlightedWord';

export type HfwTabMode = 'bank' | 'check';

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
  isDemoMode,
  initialMode = 'bank',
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
  const [listFilter, setListFilter] = useState<ListFilter>('First 100');
  const [bandFilter, setBandFilter] = useState<BandFilter>('1–10');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pupil HFW Check mode state
  const [checkGroupFilter, setCheckGroupFilter] = useState<string>('all');
  const [checkPupilId, setCheckPupilId] = useState<string>(
    () => preselectedPupilId ?? pupils[0]?.id ?? '',
  );
  const [checkList, setCheckList] = useState<WordListName>('First 100');
  const [checkBand, setCheckBand] = useState<BandFilter>('1–10');
  const [wordMarks, setWordMarks] = useState<Record<string, HfwWordMark>>({});

  // Custom word form state
  const [newWord, setNewWord] = useState('');
  const [newListName, setNewListName] = useState<WordListName>('First 100');
  const [newBand, setNewBand] = useState<HfwBand>('1–10');
  const [newTrickyPart, setNewTrickyPart] = useState('');
  const [newExampleSentence, setNewExampleSentence] = useState('');
  const [formError, setFormError] = useState('');

  // Respond whenever another tab deep-links into Pupil HFW Check for a specific pupil
  useEffect(() => {
    if (navNonce === 0) return;
    setTabMode(initialMode);
    if (preselectedPupilId && pupils.some((p) => p.id === preselectedPupilId)) {
      setCheckGroupFilter('all');
      setCheckPupilId(preselectedPupilId);
      setWordMarks({});
    }
  }, [navNonce, initialMode, preselectedPupilId, pupils]);

  // Ensure every word has a cleanly resolved band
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
      return `Send Selected to Projector Flash (${selectedIds.length})`;
    }
    if (listFilter !== 'All' && bandFilter !== 'All 100') {
      return `Send Set (${bandFilter}) to Projector Flash`;
    }
    return 'Send Set to Projector Flash';
  }, [selectedIds.length, listFilter, bandFilter]);

  // --- Pupil HFW Check Mode derivations ---
  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const effectiveCheckGroupFilter =
    checkGroupFilter === 'all' || groups.some((g) => g.id === checkGroupFilter)
      ? checkGroupFilter
      : 'all';

  const checkPupilOptions = useMemo(() => {
    if (effectiveCheckGroupFilter === 'all') return pupils;
    return pupils.filter((p) => p.groupId === effectiveCheckGroupFilter);
  }, [pupils, effectiveCheckGroupFilter]);

  const activeCheckPupil = useMemo(() => {
    if (checkPupilOptions.length === 0) return null;
    return (
      checkPupilOptions.find((p) => p.id === checkPupilId) ??
      checkPupilOptions[0]
    );
  }, [checkPupilOptions, checkPupilId]);

  const checkWords = useMemo(() => {
    return wordsWithBands.filter((item) => {
      if (item.listName !== checkList) return false;
      if (checkBand !== 'All 100' && item.resolvedBand !== checkBand) {
        return false;
      }
      return true;
    });
  }, [wordsWithBands, checkList, checkBand]);

  const checkSummary = useMemo(() => {
    let known = 0;
    let hesitated = 0;
    let unknown = 0;
    const unknownWords: string[] = [];
    const hesitatedWords: string[] = [];
    const unknownWordIds: string[] = [];

    for (const item of checkWords) {
      const mark = wordMarks[item.id];
      if (mark === 'known') {
        known += 1;
      } else if (mark === 'hesitated') {
        hesitated += 1;
        hesitatedWords.push(item.word);
      } else if (mark === 'unknown') {
        unknown += 1;
        unknownWords.push(item.word);
        unknownWordIds.push(item.id);
      }
    }

    return {
      known,
      hesitated,
      unknown,
      marked: known + hesitated + unknown,
      total: checkWords.length,
      unknownWords,
      hesitatedWords,
      unknownWordIds,
    };
  }, [checkWords, wordMarks]);

  const selectedPupilHistory = useMemo(() => {
    const raw = activeCheckPupil?.hfwChecks ?? [];
    return [...raw].reverse();
  }, [activeCheckPupil]);

  const handleToggleWordMark = (wordId: string, mark: HfwWordMark) => {
    setWordMarks((prev) => {
      if (prev[wordId] === mark) {
        const next = { ...prev };
        delete next[wordId];
        return next;
      }
      return { ...prev, [wordId]: mark };
    });
  };

  const handleMarkAllKnown = () => {
    const next: Record<string, HfwWordMark> = {};
    for (const item of checkWords) {
      next[item.id] = 'known';
    }
    setWordMarks(next);
  };

  const handleSaveCheckin = () => {
    if (!activeCheckPupil || checkSummary.marked === 0 || checkWords.length === 0) {
      return;
    }

    const marksForCurrentSet: Record<string, HfwWordMark> = {};
    for (const item of checkWords) {
      const mark = wordMarks[item.id];
      if (mark) {
        marksForCurrentSet[item.id] = mark;
      }
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const record: HfwCheckRecord = {
      id: `hfwc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: todayIso,
      listName: checkList,
      band: checkBand,
      knownCount: checkSummary.known,
      hesitatedCount: checkSummary.hesitated,
      unknownCount: checkSummary.unknown,
      totalCount: checkWords.length,
      unknownWords: checkSummary.unknownWords,
      hesitatedWords: checkSummary.hesitatedWords,
    };

    onSaveHfwCheck(activeCheckPupil.id, record, marksForCurrentSet);
    setWordMarks({});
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Title, Mode Toggle Pill & Primary Action */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#166534]">
            Teacher Workspace · Reading: Phonics &amp; Fluency
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              High-Frequency Words
            </h2>

            {/* Mode Toggle Pill */}
            <div
              className="inline-flex items-center p-1 bg-slate-200/80 rounded-xl border border-slate-300/70"
              role="group"
              aria-label="Switch High-Frequency Words mode"
            >
              <button
                type="button"
                onClick={() => setTabMode('bank')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  tabMode === 'bank'
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Word Bank &amp; Projector
              </button>
              <button
                type="button"
                onClick={() => setTabMode('check')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  tabMode === 'check'
                    ? 'bg-[#14532D] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#14532D]'
                }`}
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                Pupil HFW Check
              </button>
            </div>
          </div>

          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            {tabMode === 'bank'
              ? 'Practise the UK primary 300 words in focused sets of 10, highlight tricky grapheme parts, add custom class words, and send any 10-word set straight to the smartboard.'
              : 'Record a quick per-pupil HFW baseline or follow-up check-in across the First, Second, or Third 100 words and track progress over time.'}
          </p>

          {tabMode === 'bank' && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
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
          )}
        </div>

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
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2"
            >
              <MonitorPlay className="w-4 h-4 shrink-0" />
              <span>{sendButtonLabel}</span>
            </button>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* MODE 2: PUPIL HFW CHECK / ASSESSMENT MODE                           */}
      {/* =================================================================== */}
      {tabMode === 'check' ? (
        pupils.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center mx-auto">
              <UserCheck className="w-6 h-6" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold text-[#1E293B]">
              No pupils in this workspace yet
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Add pupils in Baseline Check-in or switch to Demo Mode to run per-pupil
              High-Frequency Word assessments and save check-in history.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onGoToBaseline}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Open Baseline Check-in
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
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Zone (8 cols): Pupil & Set Pickers + Word Checklist + Sticky Tally Bar */}
            <section className="lg:col-span-8 space-y-4">
              {/* Pupil, Group, List & Band Selector Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Group Filter */}
                  <div>
                    <label
                      htmlFor="hfw-check-group-select"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Filter by Group
                    </label>
                    <select
                      id="hfw-check-group-select"
                      value={effectiveCheckGroupFilter}
                      onChange={(e) => {
                        setCheckGroupFilter(e.target.value);
                        setWordMarks({});
                      }}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                    >
                      <option value="all">All Groups ({pupils.length} pupils)</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.yearGroup})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pupil Selector */}
                  <div>
                    <label
                      htmlFor="hfw-check-pupil-select"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Pupil Being Checked
                    </label>
                    <select
                      id="hfw-check-pupil-select"
                      value={activeCheckPupil?.id ?? ''}
                      onChange={(e) => {
                        setCheckPupilId(e.target.value);
                        setWordMarks({});
                      }}
                      className="w-full px-3 py-2 text-sm font-semibold bg-slate-50 border border-slate-300 rounded-lg text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                    >
                      {checkPupilOptions.map((p) => {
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
                </div>

                {/* Word List Pills */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div
                    className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
                    role="group"
                    aria-label="Choose 100-word list to assess"
                  >
                    {WORD_LISTS.map((list) => {
                      const active = checkList === list;
                      return (
                        <button
                          key={list}
                          type="button"
                          onClick={() => {
                            if (checkList === list) return;
                            setCheckList(list);
                            setWordMarks({});
                          }}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#14532D] text-white shadow-xs'
                              : 'text-slate-700 hover:bg-white'
                          }`}
                        >
                          {list}
                        </button>
                      );
                    })}
                  </div>

                  {/* Quick-mark helpers */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleMarkAllKnown}
                      disabled={checkWords.length === 0}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-[#14532D] border border-emerald-200 hover:bg-emerald-100/80 disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark All Known
                    </button>
                    {checkSummary.marked > 0 && (
                      <button
                        type="button"
                        onClick={() => setWordMarks({})}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-600 border border-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                {/* Band Pills (All 100 or 10-word set) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-600">
                      Choose Band ({checkList})
                    </span>
                    <span className="font-mono-tabular text-slate-500">
                      {checkWords.length} words in check
                    </span>
                  </div>
                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    role="group"
                    aria-label="Choose HFW band to assess"
                  >
                    {(['All 100', ...HFW_BANDS] as BandFilter[]).map((band) => {
                      const active = checkBand === band;
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => {
                            if (checkBand === band) return;
                            setCheckBand(band);
                            setWordMarks({});
                          }}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#14532D] text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#14532D]'
                          }`}
                        >
                          {band}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Tap-Friendly Word Checklist */}
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="px-4 sm:px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#1E293B]">
                      {checkList} · {checkBand === 'All 100' ? 'All 100 Words' : `Words ${checkBand}`}
                    </h3>
                    {activeCheckPupil && (
                      <span className="text-xs font-medium text-slate-500">
                        ({activeCheckPupil.name})
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Tap each word: Known · Hesitated / Sounded Out · Unknown
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {checkWords.map((item, idx) => {
                    const mark = wordMarks[item.id];
                    const rowTint =
                      mark === 'known'
                        ? 'bg-emerald-50/35'
                        : mark === 'hesitated'
                          ? 'bg-amber-50/40'
                          : mark === 'unknown'
                            ? 'bg-rose-50/45'
                            : 'bg-white';

                    return (
                      <div
                        key={item.id}
                        className={`px-4 sm:px-5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${rowTint}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-7 text-xs font-mono-tabular font-semibold text-slate-400 shrink-0">
                            {idx + 1}.
                          </span>
                          <span className="font-display text-lg sm:text-xl font-bold text-[#1E293B] tracking-tight">
                            <HighlightedWord
                              word={item.word}
                              trickyPart={item.trickyPart}
                              highlight
                              variant="teacher"
                            />
                          </span>
                          {checkBand === 'All 100' && (
                            <span className="text-[11px] font-mono-tabular text-slate-400">
                              ({item.resolvedBand})
                            </span>
                          )}
                        </div>

                        {/* 3 Tap-Friendly Status Buttons */}
                        <div
                          className="grid grid-cols-3 gap-1.5 sm:w-auto shrink-0"
                          role="radiogroup"
                          aria-label={`Mark "${item.word}"`}
                        >
                          <button
                            type="button"
                            role="radio"
                            aria-checked={mark === 'known'}
                            onClick={() => handleToggleWordMark(item.id, 'known')}
                            className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                              mark === 'known'
                                ? 'bg-[#14532D] text-white border-[#14532D] shadow-xs'
                                : 'bg-white text-emerald-800 border-emerald-200 hover:bg-emerald-50'
                            }`}
                          >
                            Known
                          </button>

                          <button
                            type="button"
                            role="radio"
                            aria-checked={mark === 'hesitated'}
                            title="Hesitated / Sounded Out"
                            onClick={() => handleToggleWordMark(item.id, 'hesitated')}
                            className={`px-2.5 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                              mark === 'hesitated'
                                ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                                : 'bg-white text-amber-800 border-amber-200 hover:bg-amber-50'
                            }`}
                          >
                            Hesitated
                          </button>

                          <button
                            type="button"
                            role="radio"
                            aria-checked={mark === 'unknown'}
                            onClick={() => handleToggleWordMark(item.id, 'unknown')}
                            className={`px-3 py-2 rounded-lg text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                              mark === 'unknown'
                                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                            }`}
                          >
                            Unknown
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sticky Live Tally & Save Footer Bar */}
              <div className="sticky bottom-3 z-20 bg-white/95 backdrop-blur-sm border-2 border-slate-200 rounded-2xl p-4 shadow-lg space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs">
                    <span className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-[#14532D] font-extrabold border border-emerald-200">
                      Known: {checkSummary.known}/{checkSummary.total}
                    </span>
                    <span className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-900 font-bold border border-amber-200">
                      Hesitated: {checkSummary.hesitated}
                    </span>
                    <span className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-800 font-bold border border-rose-200">
                      Unknown: {checkSummary.unknown}
                    </span>
                    <span className="text-slate-500 font-semibold">
                      Marked: {checkSummary.marked}/{checkSummary.total}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {checkSummary.unknownWordIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onSendToProjector({
                            wordIds: checkSummary.unknownWordIds,
                            label: `${activeCheckPupil?.code ?? 'Pupil'} · Unknown HFW (${checkSummary.unknownWordIds.length})`,
                            listName: 'Custom',
                            band: 'All 100',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-50 text-amber-950 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
                      >
                        <MonitorPlay className="w-3.5 h-3.5" />
                        Flash Unknown
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!activeCheckPupil || checkSummary.marked === 0}
                      onClick={handleSaveCheckin}
                      className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-bold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-45 disabled:cursor-not-allowed shadow-xs transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Save HFW Check-in
                    </button>
                  </div>
                </div>

                {checkSummary.unknownWords.length > 0 && (
                  <p className="text-xs text-rose-700 truncate">
                    <span className="font-semibold">Unknown words:</span>{' '}
                    {checkSummary.unknownWords.join(', ')}
                  </p>
                )}
              </div>
            </section>

            {/* Right Zone (4 cols): Compact Pupil HFW History Panel */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 lg:sticky lg:top-[140px]">
              <div className="pb-3.5 border-b border-slate-100 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                    <History className="w-3.5 h-3.5" />
                    <span>HFW Check History</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#1E293B]">
                    {activeCheckPupil
                      ? `${activeCheckPupil.name} (${activeCheckPupil.code})`
                      : 'Select a pupil'}
                  </h3>
                  {activeCheckPupil && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      {groupMap.get(activeCheckPupil.groupId)?.name ?? 'Support Group'} ·{' '}
                      {selectedPupilHistory.length}{' '}
                      {selectedPupilHistory.length === 1 ? 'check saved' : 'checks saved'}
                    </p>
                  )}
                </div>
              </div>

              {selectedPupilHistory.length === 0 ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-center space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700">
                    No HFW check-ins recorded yet
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Mark words as Known, Hesitated, or Unknown on the left and tap{' '}
                    <strong>Save HFW Check-in</strong> to start tracking progress.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[540px] overflow-y-auto pr-0.5">
                  {selectedPupilHistory.map((entry, idx) => {
                    const pct = Math.round(
                      (entry.knownCount / Math.max(1, entry.totalCount)) * 100,
                    );
                    // Compare against previous check on the same list & band if available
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
                                · {entry.band === 'All 100' ? 'All 100' : `Words ${entry.band}`}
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
                                    `${activeCheckPupil?.code ?? 'Pupil'} · Unknown (${entry.date})`,
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                              >
                                <MonitorPlay className="w-3 h-3" />
                                Flash
                              </button>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {entry.unknownWords.slice(0, 14).map((w) => (
                                <span
                                  key={w}
                                  className="px-1.5 py-0.5 rounded bg-rose-50 border border-rose-200/80 text-[11px] font-medium text-rose-800"
                                >
                                  {w}
                                </span>
                              ))}
                              {entry.unknownWords.length > 14 && (
                                <span className="text-[11px] text-slate-500 px-1">
                                  +{entry.unknownWords.length - 14} more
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
        )
      ) : (
      /* =================================================================== */
      /* MODE 1: EXISTING WORD BANK & PROJECTOR (UNTOUCHED WORKFLOW)         */
      /* =================================================================== */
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

          {/* Row 2: Compact Rounded 10-Word Band Pill Buttons (when a 100-word list is selected) */}
          {listFilter !== 'All' && (
            <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-600">
                  Sets of 10 in <span className="text-slate-900">{listFilter}</span>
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
                Try another 10-word band, switch lists, clear your search, or add a custom word on the right.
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
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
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
                            <span className="text-[#166534] font-medium">Custom</span>
                          </>
                        )}
                        {isInDeck && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-medium">On Projector</span>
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
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 lg:sticky lg:top-[140px]">
          <div className="pb-4 border-b border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Add Custom Word
            </h3>
            <p className="mt-1 text-xs text-slate-500 leading-relaxed">
              Add spelling targets from this week's guided reading text or class topic. Assign it to any 100-word list and 10-word set.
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
                  onChange={(e) => setNewListName(e.target.value as WordListName)}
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
                <span className="text-slate-400 font-normal">(optional)</span>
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
                <span className="text-slate-400 font-normal">(optional)</span>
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
      )}
    </div>
  );
}
