import {
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  KeyRound,
  Lock,
  Sparkles,
  Unlock,
  WifiOff,
  X,
} from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import {
  HighFrequencyWord,
  KioskConfidenceLabel,
  LITERACY_STRANDS,
  LiteracyStrandName,
  Pupil,
  PupilCheckIn,
} from '../types/literacy';
import { HighlightedWord } from './HighlightedWord';
import { SmartboardDoodles } from './SmartboardDoodles';

interface PupilKioskProps {
  pupils: Pupil[];
  hfwWords: HighFrequencyWord[];
  isLocked: boolean;
  expectedPin: string;
  isDefaultPin: boolean;
  isDemoMode: boolean;
  onUnlockRequest: (pin: string) => boolean;
  onLockRequest: (pin: string) => boolean;
  onSaveCheckIn: (pupilId: string, checkIn: Omit<PupilCheckIn, 'id'>) => void;
  onLoadDemoMode: () => void;
  onOpenPrivacySettings: () => void;
}

const CONFIDENCE_CHOICES: Array<{
  label: KioskConfidenceLabel;
  emoji: string;
  value: 2 | 3 | 5;
  helper: string;
  buttonStyle: string;
  activeStyle: string;
}> = [
  {
    label: 'Still Learning',
    emoji: '🌱',
    value: 2,
    helper: 'I want a little more practice',
    buttonStyle:
      'bg-amber-50 text-[#1E293B] border-2 border-amber-300 shadow-[0_4px_0_#d97706] hover:bg-amber-100',
    activeStyle:
      'bg-amber-400 text-[#1E293B] border-2 border-amber-600 ring-4 ring-amber-200 shadow-[0_2px_0_#b45309]',
  },
  {
    label: 'Getting There',
    emoji: '🌤️',
    value: 3,
    helper: 'I am starting to feel steady',
    buttonStyle:
      'bg-sky-50 text-[#1E293B] border-2 border-sky-300 shadow-[0_4px_0_#0284c7] hover:bg-sky-100',
    activeStyle:
      'bg-sky-500 text-white border-2 border-sky-700 ring-4 ring-sky-200 shadow-[0_2px_0_#0369a1]',
  },
  {
    label: 'Feeling Confident',
    emoji: '⭐',
    value: 5,
    helper: 'I can do this on my own!',
    buttonStyle:
      'bg-emerald-50 text-[#1E293B] border-2 border-emerald-300 shadow-[0_4px_0_#059669] hover:bg-emerald-100',
    activeStyle:
      'bg-emerald-600 text-white border-2 border-emerald-800 ring-4 ring-emerald-200 shadow-[0_2px_0_#065f46]',
  },
];

const TILE_ACCENTS = [
  'bg-indigo-50 border-indigo-200 hover:border-indigo-400 text-indigo-900',
  'bg-emerald-50 border-emerald-200 hover:border-emerald-400 text-emerald-900',
  'bg-sky-50 border-sky-200 hover:border-sky-400 text-sky-900',
  'bg-amber-50 border-amber-200 hover:border-amber-400 text-amber-900',
  'bg-rose-50 border-rose-200 hover:border-rose-400 text-rose-900',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'P';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PupilKiosk({
  pupils,
  hfwWords,
  isLocked,
  expectedPin,
  isDefaultPin,
  isDemoMode,
  onUnlockRequest,
  onLockRequest,
  onSaveCheckIn,
  onLoadDemoMode,
  onOpenPrivacySettings,
}: PupilKioskProps) {
  // Teacher PIN gate inputs
  const [launchPin, setLaunchPin] = useState('');
  const [launchPinError, setLaunchPinError] = useState('');

  const [showExitModal, setShowExitModal] = useState(false);
  const [exitPin, setExitPin] = useState('');
  const [exitPinError, setExitPinError] = useState('');

  // Pupil check-in flow state (zero scores or other pupils' data exposed)
  const [selectedPupilId, setSelectedPupilId] = useState<string | null>(null);
  const [selectedStrand, setSelectedStrand] = useState<LiteracyStrandName>(
    'Reading: Phonics & Fluency',
  );
  const [selectedConfidence, setSelectedConfidence] = useState<
    (typeof CONFIDENCE_CHOICES)[number] | null
  >(null);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [wordFilter, setWordFilter] = useState('');
  const [completedPupilName, setCompletedPupilName] = useState<string | null>(null);

  const selectedPupil = useMemo(
    () => pupils.find((p) => p.id === selectedPupilId) ?? null,
    [pupils, selectedPupilId],
  );

  const visibleWords = useMemo(() => {
    const q = wordFilter.trim().toLowerCase();
    const list = q
      ? hfwWords.filter((w) => w.word.toLowerCase().includes(q))
      : hfwWords;
    return list.slice(0, 18);
  }, [hfwWords, wordFilter]);

  const handleLaunchKiosk = (event: FormEvent) => {
    event.preventDefault();
    if (pupils.length === 0) {
      setLaunchPinError(
        'Add pupils first (or load Demo Mode) before starting Pupil Kiosk.',
      );
      return;
    }
    const ok = onLockRequest(launchPin.trim());
    if (ok) {
      setLaunchPin('');
      setLaunchPinError('');
      setSelectedPupilId(null);
      setCompletedPupilName(null);
    } else {
      setLaunchPinError('Incorrect Teacher PIN. Please try again.');
    }
  };

  const handleExitKiosk = (event: FormEvent) => {
    event.preventDefault();
    const ok = onUnlockRequest(exitPin.trim());
    if (ok) {
      setExitPin('');
      setExitPinError('');
      setShowExitModal(false);
      setSelectedPupilId(null);
      setCompletedPupilName(null);
    } else {
      setExitPinError('Incorrect Teacher PIN.');
    }
  };

  const handlePickPupil = (pupil: Pupil) => {
    setSelectedPupilId(pupil.id);
    setSelectedStrand(pupil.weakStrands[0] ?? 'Reading: Phonics & Fluency');
    setSelectedConfidence(null);
    setSelectedWordId(null);
    setWordFilter('');
    setCompletedPupilName(null);
  };

  const handleSubmitCheckIn = () => {
    if (!selectedPupil || !selectedConfidence) return;
    const chosenWord = selectedWordId
      ? hfwWords.find((w) => w.id === selectedWordId)
      : undefined;

    onSaveCheckIn(selectedPupil.id, {
      date: new Date().toISOString().slice(0, 10),
      strand: selectedStrand,
      confidence: selectedConfidence.value,
      confidenceLabel: selectedConfidence.label,
      practisedWordId: chosenWord?.id,
      practisedWord: chosenWord?.word,
      note: chosenWord
        ? `Kiosk check-in (${selectedConfidence.label}) · Practised "${chosenWord.word}"`
        : `Kiosk check-in (${selectedConfidence.label})`,
    });

    setCompletedPupilName(selectedPupil.name || selectedPupil.code);
    setSelectedPupilId(null);
    setSelectedConfidence(null);
    setSelectedWordId(null);
    setWordFilter('');
  };

  // =========================================================================
  // PRE-LAUNCH TEACHER GATE (not yet locked in Kiosk Mode)
  // =========================================================================
  if (!isLocked) {
    return (
      <div className="smartboard-backdrop min-h-[calc(100vh-128px)] relative py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <SmartboardDoodles />

        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-7 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold shadow-[0_2px_6px_rgba(5,150,105,0.12)]">
                <WifiOff className="w-3.5 h-3.5" />
                100% Offline · Zero AI Calls
              </span>
              <span className="text-xs font-medium text-slate-500">
                Teacher PIN Gate
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B]">
                Pupil Check-In Kiosk
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Lock this screen before handing the tablet or smartboard to pupils. All teacher tabs, settings, and other pupils' scores stay hidden until you unlock with your Teacher PIN.
              </p>
            </div>

            {pupils.length === 0 ? (
              <div className="rounded-2xl bg-white/90 border border-amber-200 p-5 space-y-4">
                <p className="text-sm font-semibold text-[#1E293B]">
                  No pupils in your real workspace yet
                </p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  To preview how pupils use the offline check-in kiosk right now, switch to the isolated Demo Mode sandbox (3 sample pupils included).
                </p>
                <button
                  type="button"
                  onClick={onLoadDemoMode}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  <FlaskConical className="w-4 h-4" />
                  Load Demo Data to Try Kiosk
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleLaunchKiosk}
                className="rounded-2xl bg-white/90 border border-amber-200 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    Ready for{' '}
                    <strong className="text-[#1E293B] font-mono-tabular">
                      {pupils.length} {pupils.length === 1 ? 'pupil' : 'pupils'}
                    </strong>{' '}
                    ({isDemoMode ? 'Demo Sandbox' : 'Real Workspace'})
                  </span>
                  <button
                    type="button"
                    onClick={onOpenPrivacySettings}
                    className="font-semibold text-[#14532D] hover:underline cursor-pointer"
                  >
                    Change PIN
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="kiosk-launch-pin"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Enter Teacher PIN to Lock &amp; Start Kiosk
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="kiosk-launch-pin"
                        type="password"
                        inputMode="numeric"
                        maxLength={8}
                        value={launchPin}
                        onChange={(e) => {
                          setLaunchPin(e.target.value.replace(/\D/g, ''));
                          if (launchPinError) setLaunchPinError('');
                        }}
                        placeholder={
                          isDefaultPin
                            ? `Default PIN: ${expectedPin}`
                            : 'Enter Teacher PIN'
                        }
                        className="w-full pl-10 pr-4 py-2.5 text-base font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-[#14532D] text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Lock className="w-4 h-4" />
                      Enter Kiosk Mode
                    </button>
                  </div>
                  {isDefaultPin && (
                    <p className="mt-2 text-xs text-slate-500">
                      Default Teacher PIN is{' '}
                      <span className="font-mono font-semibold text-slate-700">
                        1234
                      </span>{' '}
                      — you can customise it anytime in Backups &amp; Privacy.
                    </p>
                  )}
                  {launchPinError && (
                    <p
                      role="alert"
                      className="mt-2 text-xs font-semibold text-rose-700"
                    >
                      {launchPinError}
                    </p>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LOCKED OFFLINE PUPIL KIOSK VIEW (Teacher tabs & scores completely hidden)
  // =========================================================================
  return (
    <div className="smartboard-backdrop min-h-screen relative flex flex-col">
      <SmartboardDoodles />

      {/* Minimal Pupil-Safe Top Strip */}
      <header className="relative z-10 bg-[#FFFBEB]/95 border-b border-amber-200/80 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#14532D] text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-[#1E293B] truncate">
                St Kieran's Literacy Check-In
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <WifiOff className="w-3 h-3 text-emerald-700 shrink-0" />
                <span>Offline Kiosk · Private Check-In</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setExitPin('');
              setExitPinError('');
              setShowExitModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-white text-[#1E293B] border border-amber-300 hover:bg-amber-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Unlock className="w-3.5 h-3.5 text-[#14532D]" />
            Exit Kiosk
          </button>
        </div>
      </header>

      {/* Main Pupil Stage */}
      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        {completedPupilName ? (
          /* Step 3: Warm Encouragement Confirmation */
          <div className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-8 sm:p-12 text-center space-y-6 max-w-2xl mx-auto w-full animate-card-reveal">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
                Brilliant work, {completedPupilName}!
              </h2>
              <p className="text-base sm:text-lg text-slate-600">
                Your literacy check-in has been saved safely for your teacher.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCompletedPupilName(null)}
                className="px-7 py-3.5 text-base font-bold rounded-2xl bg-[#1E293B] text-white shadow-[0_4px_0_#0f172a] hover:bg-slate-800 active:translate-y-0.5 transition-all cursor-pointer"
              >
                Next Pupil
              </button>
            </div>
          </div>
        ) : !selectedPupil ? (
          /* Step 1: Friendly Name / Code Selection Grid (Zero scores visible) */
          <section className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-6 sm:p-10 space-y-6 animate-card-reveal">
            <div className="text-center space-y-2">
              <span className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold shadow-[0_2px_6px_rgba(217,119,6,0.12)]">
                Step 1 of 2
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
                Tap your name to check in
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Tell your teacher how you feel about your reading and writing today.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
              {pupils.map((pupil, index) => {
                const tileStyle = TILE_ACCENTS[index % TILE_ACCENTS.length];
                const displayName = pupil.name.trim() || pupil.code;
                return (
                  <button
                    key={pupil.id}
                    type="button"
                    onClick={() => handlePickPupil(pupil)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all hover:-translate-y-0.5 shadow-[0_4px_12px_rgba(30,41,59,0.06)] flex items-center gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E293B] ${tileStyle}`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/90 border border-current/15 flex items-center justify-center font-display text-lg font-bold shrink-0">
                      {getInitials(displayName)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-xl font-bold text-[#1E293B] truncate">
                        {displayName}
                      </p>
                      <p className="text-xs font-semibold opacity-80 truncate">
                        {pupil.code}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          /* Step 2: Confidence Rating + Focus Strand + Optional Practised HFW */
          <section className="bg-[#FFFBEB] border-2 border-amber-200/90 rounded-[28px] shadow-[0_14px_34px_rgba(30,41,59,0.08)] p-6 sm:p-10 space-y-7 animate-card-reveal">
            {/* Greeting & Back Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/70">
              <button
                type="button"
                onClick={() => setSelectedPupilId(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold rounded-xl bg-white text-[#1E293B] border border-amber-200 hover:bg-amber-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Not me
              </button>

              <span className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold shadow-[0_2px_6px_rgba(217,119,6,0.12)]">
                Step 2 of 2 · {selectedPupil.code}
              </span>
            </div>

            <div className="text-center space-y-1.5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1E293B]">
                Hi {selectedPupil.name.trim() || selectedPupil.code}!
              </h2>
              <p className="text-base sm:text-lg text-slate-600">
                How are you feeling about your literacy focus today?
              </p>
            </div>

            {/* 5 Colour-Coded Literacy Strand Buttons */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-600 text-center">
                What did we work on today?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {LITERACY_STRANDS.map((strand) => {
                  const isActive = selectedStrand === strand.name;
                  return (
                    <button
                      key={strand.id}
                      type="button"
                      onClick={() => setSelectedStrand(strand.name)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-bold text-center transition-all cursor-pointer ${
                        isActive
                          ? strand.smartboardButtonActive
                          : `${strand.smartboardButton} opacity-80 hover:opacity-100`
                      }`}
                    >
                      {strand.shortName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Big Confidence Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {CONFIDENCE_CHOICES.map((choice) => {
                const isSelected = selectedConfidence?.label === choice.label;
                return (
                  <button
                    key={choice.label}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedConfidence(choice)}
                    className={`p-5 sm:p-6 rounded-2xl text-center transition-all cursor-pointer flex flex-col items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E293B] ${
                      isSelected ? choice.activeStyle : choice.buttonStyle
                    }`}
                  >
                    <span className="text-4xl" aria-hidden="true">
                      {choice.emoji}
                    </span>
                    <span className="font-display text-xl font-bold">
                      {choice.label}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        isSelected && choice.value !== 2
                          ? 'text-white/90'
                          : 'text-slate-600'
                      }`}
                    >
                      {choice.helper}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Optional Practised High-Frequency Word Picker */}
            <div className="pt-2 border-t border-amber-200/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#1E293B]">
                  Did you practise a tricky word today?{' '}
                  <span className="font-normal text-slate-500">(optional)</span>
                </p>
                <div className="flex items-center gap-2">
                  {selectedWordId && (
                    <button
                      type="button"
                      onClick={() => setSelectedWordId(null)}
                      className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                    >
                      Clear word
                    </button>
                  )}
                  <input
                    type="search"
                    value={wordFilter}
                    onChange={(e) => setWordFilter(e.target.value)}
                    placeholder="Find a word..."
                    aria-label="Find a high-frequency word"
                    className="px-3 py-1.5 text-xs bg-white border border-amber-200 rounded-lg text-[#1E293B] w-36 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {visibleWords.map((word) => {
                  const isPicked = selectedWordId === word.id;
                  return (
                    <button
                      key={word.id}
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() =>
                        setSelectedWordId((prev) =>
                          prev === word.id ? null : word.id,
                        )
                      }
                      className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                        isPicked
                          ? 'bg-[#1E293B] text-white shadow-[0_3px_0_#0f172a]'
                          : 'bg-white text-[#1E293B] border border-amber-200 hover:border-amber-400'
                      }`}
                    >
                      {isPicked ? (
                        word.word
                      ) : (
                        <HighlightedWord
                          word={word.word}
                          trickyPart={word.trickyPart}
                          highlight
                          variant="teacher"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                disabled={!selectedConfidence}
                onClick={handleSubmitCheckIn}
                className="px-8 py-4 text-lg font-bold rounded-2xl bg-[#14532D] text-white shadow-[0_4px_0_#052e16] hover:bg-[#166534] active:translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                Save My Check-In
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Teacher PIN Exit Modal */}
      {showExitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-kiosk-title"
          onClick={() => setShowExitModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-card-reveal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2
                id="exit-kiosk-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Teacher Unlock
              </h2>
              <button
                type="button"
                onClick={() => setShowExitModal(false)}
                aria-label="Cancel exit"
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExitKiosk} className="p-5 space-y-4">
              <p className="text-xs text-slate-600">
                Enter the Teacher PIN to return to the Teacher Workspace.
              </p>

              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                autoFocus
                value={exitPin}
                onChange={(e) => {
                  setExitPin(e.target.value.replace(/\D/g, ''));
                  if (exitPinError) setExitPinError('');
                }}
                placeholder="Teacher PIN"
                aria-label="Teacher PIN to exit kiosk"
                className="w-full px-3.5 py-2.5 text-base font-mono-tabular bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
              />

              {exitPinError && (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  {exitPinError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowExitModal(false)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] cursor-pointer"
                >
                  Unlock Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
