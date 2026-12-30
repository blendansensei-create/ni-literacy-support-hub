import {
  Check,
  MonitorPlay,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  HFW_BANDS,
  resolveHfwBand,
  splitTrickyPart,
} from '../data/hfwWords';
import {
  HfwBand,
  HighFrequencyWord,
  WORD_LISTS,
  WordListName,
} from '../types/literacy';
import { HighlightedWord } from './HighlightedWord';

export interface ProjectorDeckPayload {
  wordIds: string[];
  label: string;
  listName: WordListName | 'All' | 'Custom';
  band: HfwBand | 'All 100';
  startWordId?: string;
}

interface HfwTabProps {
  words: HighFrequencyWord[];
  projectorDeckIds: string[];
  onAddWord: (word: Omit<HighFrequencyWord, 'id'>) => void;
  onDeleteWord: (id: string) => void;
  onSendToProjector: (payload: ProjectorDeckPayload) => void;
}

type ListFilter = 'All' | WordListName;
type BandFilter = 'All 100' | HfwBand;

export function HfwTab({
  words,
  projectorDeckIds,
  onAddWord,
  onDeleteWord,
  onSendToProjector,
}: HfwTabProps) {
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Title & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#166534]">
            Teacher Workspace · Reading: Phonics &amp; Fluency
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            High-Frequency Words
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Practise the UK primary 300 words in focused sets of 10, highlight tricky grapheme parts, add custom class words, and send any 10-word set straight to the smartboard.
          </p>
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
        </div>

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
      </div>

      {/* Main Content Grid: Word Bank (Left) + Add Custom Word Form (Right) */}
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
    </div>
  );
}
