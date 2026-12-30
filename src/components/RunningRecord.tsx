import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Image,
  ImageOff,
  KeyRound,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { BOOK_BANDS, BookBand, BookBandId, getBookBand } from '../data/bookBands';
import {
  BOOK_COVER_SVG_STYLES,
  ComprehensionQuestion,
  ComprehensionQuestionType,
  READING_PASSAGES,
  ReadingPassage,
  countPassageWords,
} from '../data/readingPassages';
import { callGeminiSafely } from '../lib/privacy';
import { Pupil, RunningRecordEntry } from '../types/literacy';
import { PassageIllustration } from './PassageIllustration';

interface RunningRecordProps {
  pupils: Pupil[];
  runningRecords: RunningRecordEntry[];
  apiKey: string;
  onOpenApiKeyModal: () => void;
  onSaveRecord: (entry: Omit<RunningRecordEntry, 'id'>) => void;
  onDeleteRecord: (id: string) => void;
}

type WordMark = 'correct' | 'error' | 'sc';
type RecordMode = 'tap-to-mark' | 'quick-entry';

function BookCoverBadge({
  band,
  title,
  isAiGenerated,
}: {
  band: BookBand;
  title: string;
  isAiGenerated?: boolean;
}) {
  const style = BOOK_COVER_SVG_STYLES[band.id];
  return (
    <div
      className="shrink-0 w-[104px] min-h-[112px] rounded-xl overflow-hidden flex shadow-xs select-none"
      style={{
        backgroundColor: style.coverFill,
        border: `2px solid ${style.borderStroke}`,
      }}
      aria-hidden="true"
    >
      {/* Coloured book spine */}
      <div
        className="w-2.5 shrink-0"
        style={{ backgroundColor: style.spineFill }}
      />
      {/* Book front cover */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        {/* Top Book Band ribbon */}
        <div
          className="px-1.5 py-1 text-center text-[9px] font-bold tracking-wide uppercase text-white leading-none"
          style={{ backgroundColor: style.ribbonFill }}
        >
          {band.name}
        </div>

        {/* Cleanly wrapped full passage title — never clipped */}
        <div className="px-2 py-1.5 flex-1 flex items-center justify-center text-center">
          <p
            className="font-storybook text-[11px] font-bold leading-snug break-words"
            style={{ color: style.inkFill }}
          >
            {title}
          </p>
        </div>

        {/* Bottom Oxford Level stamp */}
        <div
          className="px-1.5 py-1 text-center text-[9px] font-mono-tabular font-semibold border-t"
          style={{
            color: style.inkFill,
            backgroundColor: style.accentFill,
            borderColor: style.borderStroke,
          }}
        >
          {isAiGenerated ? `AI · ${band.oxfordLevel.replace('Level ', 'L')}` : band.oxfordLevel}
        </div>
      </div>
    </div>
  );
}

function calculateReadingVerdict(accuracy: number): {
  level: 'Independent' | 'Instructional' | 'Hard';
  label: string;
  toneClass: string;
} {
  if (accuracy >= 95) {
    return {
      level: 'Independent',
      label: 'Easy / Independent (≥95%)',
      toneClass: 'text-emerald-800 bg-emerald-50 border-emerald-200',
    };
  }
  if (accuracy >= 90) {
    return {
      level: 'Instructional',
      label: 'Instructional (90–94%)',
      toneClass: 'text-amber-900 bg-amber-50 border-amber-200',
    };
  }
  return {
    level: 'Hard',
    label: 'Hard / Frustration (<90%)',
    toneClass: 'text-rose-800 bg-rose-50 border-rose-200',
  };
}

function formatRatio(numerator: number, denominator: number): string {
  if (numerator <= 0 || denominator <= 0) return '—';
  const ratio = Math.max(1, Math.round(denominator / numerator));
  return `1 : ${ratio}`;
}

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function parseGeneratedPassageJson(
  rawText: string,
  band: BookBand,
): ReadingPassage {
  const trimmed = rawText.trim();
  const fencedMatch = /```(?:json)?\s*([\s\S]*?)\s*```/i.exec(trimmed);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  const jsonSlice =
    firstBrace >= 0 && lastBrace > firstBrace
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonSlice);
  } catch {
    throw new Error(
      'AI returned an unexpected format. Please tap "Generate New Passage (AI)" again.',
    );
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('AI response could not be read as a passage.');
  }

  const obj = parsed as {
    title?: unknown;
    text?: unknown;
    comprehensionQuestions?: unknown;
  };

  const title =
    typeof obj.title === 'string' && obj.title.trim().length > 0
      ? obj.title.trim().slice(0, 90)
      : `${band.name} Band Reading Passage`;

  const text =
    typeof obj.text === 'string' ? obj.text.replace(/\s+/g, ' ').trim() : '';

  if (countPassageWords(text) < 25) {
    throw new Error('Generated passage was too short. Please try generating again.');
  }

  const allowedTypes: ComprehensionQuestionType[] = [
    'Literal',
    'Inference',
    'Vocabulary',
  ];

  const rawQuestions = Array.isArray(obj.comprehensionQuestions)
    ? obj.comprehensionQuestions
    : [];

  const questions: ComprehensionQuestion[] = allowedTypes.map((expectedType, idx) => {
    const match =
      rawQuestions.find(
        (q) =>
          q &&
          typeof q === 'object' &&
          typeof (q as { type?: unknown }).type === 'string' &&
          (q as { type: string }).type.toLowerCase() === expectedType.toLowerCase(),
      ) ?? rawQuestions[idx];

    const qObj =
      match && typeof match === 'object'
        ? (match as { question?: unknown; sampleAnswer?: unknown })
        : {};

    return {
      type: expectedType,
      question:
        typeof qObj.question === 'string' && qObj.question.trim()
          ? qObj.question.trim()
          : `Ask a ${expectedType.toLowerCase()} question about "${title}".`,
      sampleAnswer:
        typeof qObj.sampleAnswer === 'string' && qObj.sampleAnswer.trim()
          ? qObj.sampleAnswer.trim()
          : 'Accept clear answers supported by clues from the text.',
    };
  });

  return {
    id: `passage-ai-${Date.now()}`,
    title,
    bandId: band.id,
    wordCount: countPassageWords(text),
    text,
    comprehensionQuestions: questions,
    isAiGenerated: true,
  };
}

export function RunningRecord({
  pupils,
  runningRecords,
  apiKey,
  onOpenApiKeyModal,
  onSaveRecord,
  onDeleteRecord,
}: RunningRecordProps) {
  const [mode, setMode] = useState<RecordMode>('tap-to-mark');
  const [selectedBandId, setSelectedBandId] = useState<BookBandId>('green');
  const [generatedPassages, setGeneratedPassages] = useState<ReadingPassage[]>([]);
  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    READING_PASSAGES[0].id,
  );

  // Tap-to-Mark state
  const [wordMarks, setWordMarks] = useState<Record<number, WordMark>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showPicture, setShowPicture] = useState(true);
  const [calmMarks, setCalmMarks] = useState(true);

  // Comprehension panel state
  const [showComprehension, setShowComprehension] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [secureQuestions, setSecureQuestions] = useState<Record<number, boolean>>({});

  // AI Generator state (strictly NO pupil PII)
  const [topicInput, setTopicInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Saving & Quick Entry state
  const [selectedPupilId, setSelectedPupilId] = useState<string>('');
  const [teacherNote, setTeacherNote] = useState('');
  const [quickBookTitle, setQuickBookTitle] = useState('');
  const [quickTotalWords, setQuickTotalWords] = useState('100');
  const [quickErrors, setQuickErrors] = useState('4');
  const [quickSelfCorrections, setQuickSelfCorrections] = useState('2');
  const [quickSeconds, setQuickSeconds] = useState('60');

  const allPassages = useMemo(
    () => [...generatedPassages, ...READING_PASSAGES],
    [generatedPassages],
  );

  const selectedBand = useMemo(
    () => getBookBand(selectedBandId),
    [selectedBandId],
  );

  const activePassage = useMemo(
    () =>
      allPassages.find((p) => p.id === selectedPassageId) ??
      allPassages.find((p) => p.bandId === selectedBandId) ??
      READING_PASSAGES[0],
    [allPassages, selectedPassageId, selectedBandId],
  );

  const activePassageBand = useMemo(
    () => getBookBand(activePassage.bandId),
    [activePassage.bandId],
  );

  const passageTokens = useMemo(
    () => activePassage.text.trim().split(/\s+/).filter(Boolean),
    [activePassage.text],
  );

  // Reading stopwatch tick
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  const resetLiveSession = () => {
    setWordMarks({});
    setElapsedSeconds(0);
    setIsTimerRunning(false);
    setRevealedAnswers({});
    setSecureQuestions({});
  };

  const handleSelectBand = (bandId: BookBandId) => {
    setSelectedBandId(bandId);
    setGenerationError(null);
    const matchingPassage = allPassages.find((p) => p.bandId === bandId);
    if (matchingPassage) {
      setSelectedPassageId(matchingPassage.id);
      resetLiveSession();
    }
  };

  const handleSelectPassage = (passageId: string) => {
    const found = allPassages.find((p) => p.id === passageId);
    if (!found) return;
    setSelectedPassageId(found.id);
    setSelectedBandId(found.bandId);
    resetLiveSession();
  };

  const handleCycleWordMark = (index: number) => {
    setWordMarks((prev) => {
      const current = prev[index] ?? 'correct';
      const next: WordMark =
        current === 'correct'
          ? 'error'
          : current === 'error'
            ? 'sc'
            : 'correct';
      if (next === 'correct') {
        const copy = { ...prev };
        delete copy[index];
        return copy;
      }
      return { ...prev, [index]: next };
    });
  };

  // Live Tap-to-Mark statistics
  const liveStats = useMemo(() => {
    const total = passageTokens.length;
    let errors = 0;
    let sc = 0;
    for (const mark of Object.values(wordMarks)) {
      if (mark === 'error') errors += 1;
      if (mark === 'sc') sc += 1;
    }
    const wordsCorrect = Math.max(0, total - errors);
    const accuracy =
      total > 0 ? Math.round((wordsCorrect / total) * 1000) / 10 : 100;
    const wcpm =
      elapsedSeconds >= 5
        ? Math.round((wordsCorrect / elapsedSeconds) * 60)
        : undefined;
    const verdict = calculateReadingVerdict(accuracy);
    const compScore = Object.values(secureQuestions).filter(Boolean).length;
    return {
      total,
      errors,
      sc,
      wordsCorrect,
      accuracy,
      wcpm,
      verdict,
      compScore,
    };
  }, [passageTokens.length, wordMarks, elapsedSeconds, secureQuestions]);

  // Quick Entry statistics
  const quickStats = useMemo(() => {
    const total = Math.max(1, Number.parseInt(quickTotalWords, 10) || 0);
    const errors = Math.min(
      total,
      Math.max(0, Number.parseInt(quickErrors, 10) || 0),
    );
    const sc = Math.max(0, Number.parseInt(quickSelfCorrections, 10) || 0);
    const secs = Math.max(0, Number.parseInt(quickSeconds, 10) || 0);
    const correct = Math.max(0, total - errors);
    const accuracy = Math.round((correct / total) * 1000) / 10;
    const wcpm = secs >= 5 ? Math.round((correct / secs) * 60) : undefined;
    const verdict = calculateReadingVerdict(accuracy);
    return { total, errors, sc, accuracy, wcpm, verdict };
  }, [quickTotalWords, quickErrors, quickSelfCorrections, quickSeconds]);

  const handleGenerateAiPassage = async () => {
    setGenerationError(null);
    if (!apiKey.trim()) {
      setGenerationError(
        'No Gemini API key saved yet. Open API Key settings in the top bar to enable AI passage generation.',
      );
      return;
    }

    const sanitizedTopic = topicInput.trim().slice(0, 60);
    const topicLine = sanitizedTopic
      ? `Topic theme: "${sanitizedTopic}" (make it child-friendly, engaging, and suitable for Northern Ireland primary pupils).`
      : 'Topic theme: Choose a fresh, engaging, child-friendly primary school theme (such as nature, sport, friendship, local adventure, or space).';

    // Strictly zero pupil names or PII included in this prompt
    const prompt = [
      'You are a UK primary literacy specialist creating an original, copyright-free Running Record reading passage.',
      `Target UK Book Band: ${selectedBand.name} (Oxford ${selectedBand.oxfordLevel}).`,
      `Target length: ${selectedBand.wordCountGuide}.`,
      `Required text features: ${selectedBand.textFeatures}`,
      topicLine,
      'Use UK/British English spelling (e.g. colour, favourite, travelled).',
      'Return ONLY valid JSON with this exact structure and no extra commentary:',
      '{',
      '  "title": "Short engaging title",',
      '  "text": "Single clean paragraph of prose matching the exact word count guide.",',
      '  "comprehensionQuestions": [',
      '    { "type": "Literal", "question": "...", "sampleAnswer": "..." },',
      '    { "type": "Inference", "question": "...", "sampleAnswer": "..." },',
      '    { "type": "Vocabulary", "question": "...", "sampleAnswer": "..." }',
      '  ]',
      '}',
    ].join('\n');

    setIsGenerating(true);
    try {
      // Pass empty pupils array so zero pupil PII can ever enter the request
      const rawResponse = await callGeminiSafely(prompt, [], apiKey);
      const created = parseGeneratedPassageJson(rawResponse, selectedBand);
      setGeneratedPassages((prev) => [created, ...prev]);
      setSelectedPassageId(created.id);
      setMode('tap-to-mark');
      resetLiveSession();
      setShowComprehension(false);
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : 'Could not generate a passage right now. Please try again.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveLiveRecord = () => {
    const linkedPupil = pupils.find((p) => p.id === selectedPupilId);
    onSaveRecord({
      date: new Date().toISOString().slice(0, 10),
      pupilId: linkedPupil?.id,
      pupilCode: linkedPupil?.code,
      bandId: activePassage.bandId,
      passageTitle: activePassage.title,
      totalWords: liveStats.total,
      errors: liveStats.errors,
      selfCorrections: liveStats.sc,
      accuracyPercent: liveStats.accuracy,
      readingLevel: liveStats.verdict.level,
      wcpm: liveStats.wcpm,
      comprehensionScore: showComprehension ? liveStats.compScore : undefined,
      notes: teacherNote.trim() || undefined,
    });
    setTeacherNote('');
  };

  const handleSaveQuickRecord = (event: FormEvent) => {
    event.preventDefault();
    const linkedPupil = pupils.find((p) => p.id === selectedPupilId);
    onSaveRecord({
      date: new Date().toISOString().slice(0, 10),
      pupilId: linkedPupil?.id,
      pupilCode: linkedPupil?.code,
      bandId: selectedBandId,
      passageTitle:
        quickBookTitle.trim() || `${selectedBand.name} Band Scheme Book`,
      totalWords: quickStats.total,
      errors: quickStats.errors,
      selfCorrections: quickStats.sc,
      accuracyPercent: quickStats.accuracy,
      readingLevel: quickStats.verdict.level,
      wcpm: quickStats.wcpm,
      notes: teacherNote.trim() || undefined,
    });
    setQuickBookTitle('');
    setTeacherNote('');
  };

  const hasOfflinePassageForBand = READING_PASSAGES.some(
    (p) => p.bandId === selectedBandId,
  );
  const hasAnyPassageForBand = allPassages.some(
    (p) => p.bandId === selectedBandId,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#166534]">
            Teacher Workspace · Reading: Phonics &amp; Fluency
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Running Record
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Assess reading accuracy, self-corrections, fluency, and comprehension against UK Book Bands and Oxford Levels using offline levelled passages or on-demand AI passages.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg shrink-0 self-start md:self-auto"
          role="group"
          aria-label="Running Record mode"
        >
          <button
            type="button"
            onClick={() => setMode('tap-to-mark')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'tap-to-mark'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Live Tap-to-Mark
          </button>
          <button
            type="button"
            onClick={() => setMode('quick-entry')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'quick-entry'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Quick Entry (Own Book)
          </button>
        </div>
      </div>

      {/* UK Book Band Level Selector (Colour-coded Pills) */}
      <section
        aria-label="Book Band Level selector"
        className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">
            Book Band Level (UK / Oxford Reading Levels)
          </h3>
          <span className="text-xs text-slate-500 font-mono-tabular">
            Selected: {selectedBand.name} · {selectedBand.oxfordLevel} ({selectedBand.wordCountGuide})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {BOOK_BANDS.map((band) => {
            const isSelected = selectedBandId === band.id;
            return (
              <button
                key={band.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectBand(band.id)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                  isSelected
                    ? `${band.badgeBg} ${band.badgeText} ring-2 ring-offset-1 ring-slate-800 shadow-xs`
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: band.colourHex }}
                  aria-hidden="true"
                />
                <span>{band.name}</span>
                <span className="font-mono-tabular opacity-75">
                  {band.oxfordLevel.replace('Level ', 'L')}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Band Teacher Hint */}
        <div className="pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
          <p className="leading-relaxed">
            <strong className="text-slate-800">
              {selectedBand.name} ({selectedBand.oxfordLevel}):
            </strong>{' '}
            {selectedBand.textFeatures}
          </p>
          <span className="text-slate-500 whitespace-nowrap shrink-0 font-mono-tabular">
            Guide: {selectedBand.wordCountGuide}
          </span>
        </div>
      </section>

      {mode === 'tap-to-mark' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Main Stage: Passage Selector, AI Generator, Tap-to-Mark Text & Comprehension */}
          <div className="lg:col-span-8 space-y-5">
            {/* Passage Picker + Optional AI Passage Generator */}
            <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                {/* Choose Levelled Passage Dropdown */}
                <div className="md:col-span-6">
                  <label
                    htmlFor="levelled-passage-select"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Choose Levelled Passage
                  </label>
                  <select
                    id="levelled-passage-select"
                    value={activePassage.id}
                    onChange={(e) => handleSelectPassage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                  >
                    {generatedPassages.length > 0 && (
                      <optgroup label="AI Generated Passages (This Session)">
                        {generatedPassages.map((p) => {
                          const b = getBookBand(p.bandId);
                          return (
                            <option key={p.id} value={p.id}>
                              [{b.name} · {b.oxfordLevel}] {p.title} ({p.wordCount}w)
                            </option>
                          );
                        })}
                      </optgroup>
                    )}
                    {BOOK_BANDS.map((band) => {
                      const bandPassages = READING_PASSAGES.filter(
                        (p) => p.bandId === band.id,
                      );
                      if (bandPassages.length === 0) return null;
                      return (
                        <optgroup
                          key={band.id}
                          label={`${band.name} — ${band.oxfordLevel}`}
                        >
                          {bandPassages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} ({p.wordCount} words)
                            </option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                </div>

                {/* Optional Topic Input + AI Generate Button */}
                <div className="md:col-span-6 space-y-1.5">
                  <label
                    htmlFor="ai-passage-topic"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Optional Topic for AI Passage{' '}
                    <span className="font-normal text-slate-400">
                      (no pupil PII sent)
                    </span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="ai-passage-topic"
                      type="text"
                      maxLength={60}
                      value={topicInput}
                      onChange={(e) => setTopicInput(e.target.value)}
                      placeholder="e.g. football, animals, space"
                      className="flex-1 min-w-0 px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleGenerateAiPassage}
                      disabled={isGenerating}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-55 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
                    >
                      {isGenerating ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isGenerating
                          ? 'Generating...'
                          : 'Generate New Passage (AI)'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {!hasAnyPassageForBand && (
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2">
                  The offline starter library includes 8 passages (Green through Lime plus Grey). For{' '}
                  <strong>
                    {selectedBand.name} ({selectedBand.oxfordLevel})
                  </strong>
                  , click <strong>Generate New Passage (AI)</strong> above or switch to{' '}
                  <strong>Quick Entry (Own Book)</strong>.
                </p>
              )}

              {!hasOfflinePassageForBand && hasAnyPassageForBand && (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2">
                  Showing your AI-generated passage matched to {selectedBand.name} ({selectedBand.oxfordLevel}).
                </p>
              )}

              {generationError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5"
                >
                  <span>{generationError}</span>
                  {!apiKey.trim() && (
                    <button
                      type="button"
                      onClick={onOpenApiKeyModal}
                      className="inline-flex items-center gap-1 px-2.5 py-1 font-semibold rounded-md bg-white text-slate-800 border border-rose-300 hover:bg-rose-100 cursor-pointer shrink-0"
                    >
                      <KeyRound className="w-3 h-3" />
                      Set API Key
                    </button>
                  )}
                </div>
              )}
            </section>

            {/* Warm Storybook Passage Card (#FFFBEB) + Live Tap-to-Mark */}
            <section className="bg-[#FFFBEB] border-2 border-amber-200/85 rounded-3xl shadow-[0_10px_28px_rgba(30,41,59,0.06)] p-6 sm:p-8 space-y-6">
              {/* Compact Teacher Control Strip: Timer, Hide/Show Picture, Calm Marks, Reset */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-amber-200/70">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-200/90 text-sm font-mono-tabular font-semibold text-[#1E293B]">
                    <Clock className="w-4 h-4 text-amber-700/70" />
                    <span>{formatClock(elapsedSeconds)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsTimerRunning((prev) => !prev)}
                    aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isTimerRunning
                        ? 'bg-amber-200 text-amber-950 border border-amber-300 hover:bg-amber-300/80'
                        : 'bg-[#14532D] text-white hover:bg-[#166534]'
                    }`}
                  >
                    {isTimerRunning ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Start Timer
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetLiveSession}
                    title="Reset all word marks and timer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-amber-200/90 text-slate-600 hover:bg-amber-50 hover:text-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>

                {/* Child-friendly 1:1 reading toggles */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={showPicture}
                    onClick={() => setShowPicture((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-amber-200/90 text-[#1E293B] hover:bg-amber-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534]"
                  >
                    {showPicture ? (
                      <>
                        <ImageOff className="w-3.5 h-3.5 text-slate-500" />
                        Hide Picture
                      </>
                    ) : (
                      <>
                        <Image className="w-3.5 h-3.5 text-[#14532D]" />
                        Show Picture
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    aria-pressed={calmMarks}
                    onClick={() => setCalmMarks((prev) => !prev)}
                    title={
                      calmMarks
                        ? 'Calm Marks ON: gentle underlines while child reads. Click to view full E / SC review highlights.'
                        : 'Review Marks ON: full Error (E) and Self-Correct (SC) highlights shown.'
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                      calmMarks
                        ? 'bg-emerald-50 text-[#14532D] border-emerald-300 hover:bg-emerald-100'
                        : 'bg-white text-slate-700 border-amber-200/90 hover:bg-amber-50'
                    }`}
                  >
                    {calmMarks ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Calm Marks: On
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Review Marks
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Storybook Header: Non-Clipped Book Cover Badge + Title + Optional Offline Illustration */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-amber-200/70">
                <div className="flex items-center gap-4 min-w-0">
                  <BookCoverBadge
                    band={activePassageBand}
                    title={activePassage.title}
                    isAiGenerated={activePassage.isAiGenerated}
                  />
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span
                        className="font-bold"
                        style={{ color: activePassageBand.colourHex }}
                      >
                        {activePassageBand.name} Band
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Oxford {activePassageBand.oxfordLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {passageTokens.length} words
                      </span>
                      {activePassage.isAiGenerated && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#166534] font-medium">
                            <ShieldCheck className="w-3 h-3" />
                            AI Generated (No PII)
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="font-storybook text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] leading-snug">
                      {activePassage.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {calmMarks
                        ? 'Calm Marks active — subtle underlines keep 1:1 reading relaxed. Toggle off to review full E / SC marks.'
                        : 'Review Marks active — tap any word to cycle Error (E) → Self-Corrected (SC) → Clear.'}
                    </p>
                  </div>
                </div>

                {/* Friendly Offline Pastel SVG Scene Illustration */}
                {showPicture && (
                  <div className="w-full md:w-[196px] h-[122px] shrink-0 rounded-2xl overflow-hidden border border-amber-200/90 bg-white/80 shadow-xs animate-card-reveal">
                    <PassageIllustration
                      passageId={activePassage.id}
                      band={activePassageBand}
                      title={activePassage.title}
                    />
                  </div>
                )}
              </div>

              {/* Warm Cream Storybook Reading Canvas (Generous Eye-Tracking Spacing) */}
              <div
                className="font-storybook text-[21px] sm:text-[23px] leading-[2.45] tracking-[0.01em] text-[#1E293B] select-none flex flex-wrap gap-x-2.5 gap-y-2.5 py-3 px-1 sm:px-3"
                role="group"
                aria-label="Tap words to mark reading errors or self-corrections"
              >
                {passageTokens.map((token, index) => {
                  const mark = wordMarks[index] ?? 'correct';

                  const markStyle = calmMarks
                    ? mark === 'error'
                      ? 'bg-transparent text-[#1E293B] border-transparent underline decoration-slate-400/85 decoration-dotted decoration-2 underline-offset-[7px]'
                      : mark === 'sc'
                        ? 'bg-transparent text-[#1E293B] border-transparent underline decoration-amber-500/75 decoration-dashed decoration-2 underline-offset-[7px]'
                        : 'bg-transparent text-[#1E293B] border-transparent hover:bg-amber-100/60'
                    : mark === 'error'
                      ? 'bg-rose-100/90 text-rose-900 border-rose-300 underline decoration-rose-500 decoration-2 underline-offset-4'
                      : mark === 'sc'
                        ? 'bg-amber-100 text-amber-950 border-amber-300 underline decoration-amber-500 decoration-dotted decoration-2 underline-offset-4'
                        : 'bg-transparent text-[#1E293B] border-transparent hover:bg-amber-100/60';

                  return (
                    <button
                      key={`${activePassage.id}-${index}`}
                      type="button"
                      onClick={() => handleCycleWordMark(index)}
                      aria-label={`${token}${
                        mark === 'error'
                          ? ' — marked as Error'
                          : mark === 'sc'
                            ? ' — marked as Self-Corrected'
                            : ''
                      }`}
                      className={`relative px-1.5 py-0.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${markStyle}`}
                    >
                      <span>{token}</span>
                      {calmMarks ? (
                        <>
                          {mark === 'error' && (
                            <span
                              className="inline-block ml-0.5 align-super w-1.5 h-1.5 rounded-full bg-slate-400/80"
                              aria-hidden="true"
                            />
                          )}
                          {mark === 'sc' && (
                            <span
                              className="inline-block ml-0.5 align-super w-1.5 h-1.5 rounded-full bg-amber-400/90"
                              aria-hidden="true"
                            />
                          )}
                        </>
                      ) : (
                        <>
                          {mark === 'error' && (
                            <span className="ml-1 align-super text-[11px] font-mono font-bold text-rose-700">
                              E
                            </span>
                          )}
                          {mark === 'sc' && (
                            <span className="ml-1 align-super text-[11px] font-mono font-bold text-amber-800">
                              SC
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Collapsible Comprehension Questions Panel */}
              <div className="pt-4 border-t border-amber-200/70">
                <button
                  type="button"
                  aria-expanded={showComprehension}
                  onClick={() => setShowComprehension((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/90 border border-amber-200/90 hover:bg-white hover:border-amber-300 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <BookOpen className="w-4 h-4 text-[#14532D] shrink-0" />
                    <span className="text-sm font-semibold text-[#1E293B]">
                      {showComprehension
                        ? 'Hide Comprehension Questions'
                        : 'Show Comprehension Questions'}
                    </span>
                    <span className="text-xs text-slate-500 font-mono-tabular">
                      ({activePassage.comprehensionQuestions.length} questions ·{' '}
                      {liveStats.compScore}/{activePassage.comprehensionQuestions.length} secure)
                    </span>
                  </div>
                  {showComprehension ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>

                {showComprehension && (
                  <div className="mt-4 space-y-3 animate-card-reveal">
                    {activePassage.comprehensionQuestions.map((q, idx) => {
                      const isAnswerShown = Boolean(revealedAnswers[idx]);
                      const isSecure = Boolean(secureQuestions[idx]);
                      const typeTextStyle =
                        q.type === 'Literal'
                          ? 'text-sky-800'
                          : q.type === 'Inference'
                            ? 'text-emerald-800'
                            : 'text-indigo-800';

                      return (
                        <div
                          key={`${activePassage.id}-q-${idx}`}
                          className={`p-4 rounded-xl border transition-colors ${
                            isSecure
                              ? 'bg-emerald-50/75 border-emerald-200'
                              : 'bg-white/90 border-amber-200/80'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1">
                              <p className={`text-xs font-semibold ${typeTextStyle}`}>
                                {idx + 1}. {q.type}
                              </p>
                              <p className="text-sm font-medium text-[#1E293B] leading-relaxed">
                                {q.question}
                              </p>
                            </div>

                            <button
                              type="button"
                              aria-pressed={isSecure}
                              onClick={() =>
                                setSecureQuestions((prev) => ({
                                  ...prev,
                                  [idx]: !prev[idx],
                                }))
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors shrink-0 cursor-pointer ${
                                isSecure
                                  ? 'bg-[#14532D] text-white border-[#14532D]'
                                  : 'bg-white text-slate-600 border-slate-300 hover:border-[#166534]'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                              {isSecure ? 'Secure' : 'Tick Secure'}
                            </button>
                          </div>

                          <div className="mt-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedAnswers((prev) => ({
                                  ...prev,
                                  [idx]: !prev[idx],
                                }))
                              }
                              className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
                            >
                              {isAnswerShown
                                ? 'Hide sample answer'
                                : 'Show sample answer'}
                            </button>

                            {isAnswerShown && (
                              <p className="mt-1.5 text-xs text-slate-700 bg-[#FFFBEB] border border-amber-200 rounded-lg px-3 py-2 leading-relaxed">
                                <span className="font-semibold text-[#1E293B]">
                                  Sample answer:{' '}
                                </span>
                                {q.sampleAnswer}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Sidebar: Live Metrics + Save Assessment */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[140px]">
            <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Live Analysis
                </h3>
                <span className="text-xs font-mono-tabular text-slate-500">
                  {liveStats.total} words
                </span>
              </div>

              {/* Accuracy Verdict */}
              <div
                className={`p-4 rounded-xl border ${liveStats.verdict.toneClass}`}
              >
                <p className="text-xs font-medium opacity-85">Accuracy Rate</p>
                <p className="mt-0.5 font-display text-3xl font-bold font-mono-tabular">
                  {liveStats.accuracy.toFixed(1)}%
                </p>
                <p className="mt-1 text-xs font-semibold">
                  {liveStats.verdict.label}
                </p>
              </div>

              {/* Tabular Metrics Grid */}
              <div className="grid grid-cols-2 gap-3 text-sm font-mono-tabular">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <p className="text-xs font-sans text-slate-500">Errors (E)</p>
                  <p className="mt-0.5 text-lg font-bold text-rose-700">
                    {liveStats.errors}
                  </p>
                  <p className="text-[11px] font-sans text-slate-500">
                    Ratio {formatRatio(liveStats.errors, liveStats.total)}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                  <p className="text-xs font-sans text-slate-500">
                    Self-Corr. (SC)
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-amber-700">
                    {liveStats.sc}
                  </p>
                  <p className="text-[11px] font-sans text-slate-500">
                    Ratio{' '}
                    {formatRatio(liveStats.sc, liveStats.errors + liveStats.sc)}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 col-span-2 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-sans text-slate-500">
                      Reading Fluency (WCPM)
                    </p>
                    <p className="text-[11px] font-sans text-slate-400">
                      {elapsedSeconds >= 5
                        ? `Calculated over ${formatClock(elapsedSeconds)}`
                        : 'Start timer for 5s+ to measure'}
                    </p>
                  </div>
                  <p className="text-xl font-bold text-slate-900">
                    {liveStats.wcpm ?? '—'}
                  </p>
                </div>
              </div>

              {/* Save to Pupil Record */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div>
                  <label
                    htmlFor="rr-pupil-select"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Assign to Pupil{' '}
                    <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <select
                    id="rr-pupil-select"
                    value={selectedPupilId}
                    onChange={(e) => setSelectedPupilId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534]"
                  >
                    <option value="">Quick Check (Unassigned)</option>
                    {pupils.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rr-note-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Observation Note{' '}
                    <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    id="rr-note-input"
                    rows={2}
                    value={teacherNote}
                    onChange={(e) => setTeacherNote(e.target.value)}
                    placeholder="e.g. Good phrasing at commas; paused on vowel digraphs."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveLiveRecord}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  Save Running Record
                </button>
              </div>
            </section>
          </aside>
        </div>
      ) : (
        /* Quick Entry (Own Physical Reading Scheme Book) Mode */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveQuickRecord}
            className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div className="pb-3 border-b border-slate-100">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Quick Entry — Physical Reading Book
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Log counts from an Oxford Reading Tree, Collins Big Cat, or classroom scheme book matched to{' '}
                <strong>
                  {selectedBand.name} ({selectedBand.oxfordLevel})
                </strong>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="quick-book-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Book / Extract Title
                </label>
                <input
                  id="quick-book-title"
                  type="text"
                  value={quickBookTitle}
                  onChange={(e) => setQuickBookTitle(e.target.value)}
                  placeholder={`e.g. ${selectedBand.name} Band Reader`}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-pupil-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Pupil
                </label>
                <select
                  id="quick-pupil-select"
                  value={selectedPupilId}
                  onChange={(e) => setSelectedPupilId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534]"
                >
                  <option value="">Quick Check (Unassigned)</option>
                  {pupils.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label
                  htmlFor="quick-total-words"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Total Words
                </label>
                <input
                  id="quick-total-words"
                  type="number"
                  min={1}
                  max={2000}
                  value={quickTotalWords}
                  onChange={(e) => setQuickTotalWords(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-errors"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Errors
                </label>
                <input
                  id="quick-errors"
                  type="number"
                  min={0}
                  max={2000}
                  value={quickErrors}
                  onChange={(e) => setQuickErrors(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-sc"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Self-Corrections
                </label>
                <input
                  id="quick-sc"
                  type="number"
                  min={0}
                  max={500}
                  value={quickSelfCorrections}
                  onChange={(e) => setQuickSelfCorrections(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="quick-seconds"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Seconds (opt.)
                </label>
                <input
                  id="quick-seconds"
                  type="number"
                  min={0}
                  max={3600}
                  value={quickSeconds}
                  onChange={(e) => setQuickSeconds(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-note"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Observation Note (optional)
              </label>
              <textarea
                id="quick-note"
                rows={2}
                value={teacherNote}
                onChange={(e) => setTeacherNote(e.target.value)}
                placeholder="Notes on expression, decoding strategies, or comprehension."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-[#166534] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Running Record
            </button>
          </form>

          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
              Calculated Summary
            </h3>
            <div className={`p-4 rounded-xl border ${quickStats.verdict.toneClass}`}>
              <p className="text-xs font-medium opacity-85">Accuracy Rate</p>
              <p className="mt-0.5 font-display text-3xl font-bold font-mono-tabular">
                {quickStats.accuracy.toFixed(1)}%
              </p>
              <p className="mt-1 text-xs font-semibold">
                {quickStats.verdict.label}
              </p>
            </div>
            <div className="space-y-2 text-xs text-slate-600 font-mono-tabular">
              <div className="flex justify-between">
                <span className="font-sans">Error Ratio</span>
                <span className="font-semibold text-slate-900">
                  {formatRatio(quickStats.errors, quickStats.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">Self-Correction Ratio</span>
                <span className="font-semibold text-slate-900">
                  {formatRatio(quickStats.sc, quickStats.errors + quickStats.sc)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans">Estimated WCPM</span>
                <span className="font-semibold text-slate-900">
                  {quickStats.wcpm ?? '—'}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Recent Saved Running Records Log */}
      {runningRecords.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-slate-900">
              Saved Running Records ({runningRecords.length})
            </h3>
            <span className="text-xs text-slate-500">
              Stored locally in this workspace
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs">
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Pupil</th>
                  <th className="py-2 pr-4 font-semibold">Book Band</th>
                  <th className="py-2 pr-4 font-semibold">Passage</th>
                  <th className="py-2 pr-4 font-semibold text-right">Accuracy</th>
                  <th className="py-2 pr-4 font-semibold text-right">E / SC</th>
                  <th className="py-2 pr-4 font-semibold text-right">WCPM</th>
                  <th className="py-2 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-tabular">
                {runningRecords.map((rec) => {
                  const band = getBookBand(rec.bandId);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-4 text-slate-600 whitespace-nowrap">
                        {rec.date}
                      </td>
                      <td className="py-2.5 pr-4 font-sans text-slate-900 font-medium whitespace-nowrap">
                        {rec.pupilCode ?? 'Unassigned'}
                      </td>
                      <td className="py-2.5 pr-4 font-sans whitespace-nowrap">
                        <span
                          className="font-semibold"
                          style={{ color: band.colourHex }}
                        >
                          {band.name}
                        </span>
                        <span className="text-slate-400">
                          {' '}· {band.oxfordLevel.replace('Level ', 'L')}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 font-sans text-slate-700 max-w-[220px] truncate">
                        {rec.passageTitle}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-semibold text-slate-900 whitespace-nowrap">
                        {rec.accuracyPercent.toFixed(1)}% ·{' '}
                        <span className="font-sans font-normal text-slate-500">
                          {rec.readingLevel}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-right text-slate-700 whitespace-nowrap">
                        {rec.errors} / {rec.selfCorrections}
                      </td>
                      <td className="py-2.5 pr-4 text-right text-slate-700 whitespace-nowrap">
                        {rec.wcpm ?? '—'}
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(rec.id)}
                          aria-label={`Delete running record for ${rec.passageTitle}`}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
