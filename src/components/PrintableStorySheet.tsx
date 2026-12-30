import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ClipboardCheck, Printer, X } from 'lucide-react';

export interface PrintableQuestionItem {
  id: string;
  part: 'reading' | 'gps';
  prompt: string;
  options: [string, string, string, string];
  miniPassage?: string;
}

interface PrintableStorySheetProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  passageTitle: string;
  passage: string;
  usesMiniPassages?: boolean;
  questions: PrintableQuestionItem[];
  onClose: () => void;
  onSwitchToTeacherMark?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function splitParagraphs(text: string): string[] {
  const parts = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text.trim()];
}

export function PrintableStorySheet({
  isOpen,
  title,
  subtitle,
  passageTitle,
  passage,
  usesMiniPassages = false,
  questions,
  onClose,
  onSwitchToTeacherMark,
}: PrintableStorySheetProps) {
  const [includeQuestions, setIncludeQuestions] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    document.body.classList.add('printing-story-sheet');
    return () => {
      document.body.classList.remove('printing-story-sheet');
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const readingQuestions = questions.filter((q) => q.part === 'reading');
  const gpsQuestions = questions.filter((q) => q.part === 'gps');
  const mainParagraphs = splitParagraphs(passage);

  return createPortal(
    <div
      className="printable-story-portal fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 print:static print:inset-auto print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="printable-story-sheet-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden print:shadow-none print:border-0 print:rounded-none print:max-w-none print:max-h-none print:overflow-visible">
        {/* Toolbar — hidden when printing */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0 print:hidden">
          <div className="min-w-0">
            <h3
              id="printable-story-sheet-title"
              className="font-display text-sm sm:text-base font-bold text-[#1E293B] truncate"
            >
              Print Pupil Sheet · {title}
            </h3>
            <p className="text-xs text-slate-500">
              Clean pupil copy (no answer keys shown)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Story Only vs Story + Questions toggle */}
            <div className="inline-flex rounded-xl bg-slate-200/75 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setIncludeQuestions(true)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  includeQuestions
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Story + Questions
              </button>
              <button
                type="button"
                onClick={() => setIncludeQuestions(false)}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  !includeQuestions
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Story Only
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Now
            </button>

            {onSwitchToTeacherMark && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToTeacherMark();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-[#14532D] border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                Mark on Screen
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-[#1E293B] font-storybook print:overflow-visible print:p-4">
          {/* School & Pupil Info Header */}
          <div className="border-b-2 border-slate-800 pb-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-sans font-bold uppercase tracking-wider text-slate-600">
                St Kieran&apos;s Primary School · Literacy Support
              </p>
              <h1 className="mt-0.5 font-display text-xl font-bold text-slate-900">
                {title}
              </h1>
              <p className="text-xs font-sans text-slate-600">{subtitle}</p>
            </div>
            <div className="text-xs font-sans space-y-1.5 min-w-[200px]">
              <p className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Name:</span>
                <span className="flex-1 border-b border-slate-400 h-4" />
              </p>
              <p className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Date:</span>
                <span className="flex-1 border-b border-slate-400 h-4" />
              </p>
            </div>
          </div>

          {/* Main Reading Story (when not mini-passages) */}
          {!usesMiniPassages && (
            <section className="rounded-xl border border-slate-300 p-5 space-y-3 bg-white">
              <h2 className="font-display text-lg font-bold text-slate-900 border-b border-slate-200 pb-1.5">
                {passageTitle}
              </h2>
              <div className="space-y-3 text-base leading-[1.8] text-slate-900">
                {mainParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {/* Foundation Mini-Stories when Story Only is chosen */}
          {usesMiniPassages && !includeQuestions && (
            <section className="space-y-4">
              <h2 className="font-display text-base font-bold text-slate-900">
                {passageTitle}
              </h2>
              {readingQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-300 p-4 space-y-1.5 break-inside-avoid"
                >
                  <p className="text-xs font-sans font-bold uppercase tracking-wider text-slate-500">
                    Short Story {idx + 1}
                  </p>
                  <p className="text-base leading-[1.8] text-slate-900">
                    {q.miniPassage ?? passage}
                  </p>
                </div>
              ))}
            </section>
          )}

          {/* Questions Section (optional via Story + Questions toggle) */}
          {includeQuestions && (
            <>
              {/* Part 1: Reading Questions */}
              <section className="space-y-3">
                <h2 className="font-display text-base font-bold text-slate-900 border-b border-slate-200 pb-1">
                  Part 1 · Reading Questions (Circle A, B, C, or D)
                </h2>
                <div className="space-y-3.5">
                  {readingQuestions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 p-3.5 space-y-2 break-inside-avoid"
                    >
                      {usesMiniPassages && q.miniPassage && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-[15px] leading-[1.7] text-slate-900">
                          {q.miniPassage}
                        </div>
                      )}
                      <p className="text-[15px] font-bold text-slate-900 whitespace-pre-line">
                        {idx + 1}. {q.prompt}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-2">
                        {q.options.map((opt, optIdx) => (
                          <div
                            key={optIdx}
                            className="flex items-center gap-2 text-sm text-slate-800"
                          >
                            <span className="w-6 h-6 rounded-full border border-slate-500 flex items-center justify-center text-xs font-bold shrink-0">
                              {OPTION_LETTERS[optIdx]}
                            </span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Part 2: GPS Questions */}
              {gpsQuestions.length > 0 && (
                <section className="space-y-3 pt-2">
                  <h2 className="font-display text-base font-bold text-slate-900 border-b border-slate-200 pb-1">
                    Part 2 · Grammar, Punctuation &amp; Spelling (Circle A, B, C, or D)
                  </h2>
                  <div className="space-y-3">
                    {gpsQuestions.map((q, idx) => {
                      const qNum = readingQuestions.length + idx + 1;
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl border border-slate-200 p-3.5 space-y-2 break-inside-avoid"
                        >
                          <p className="text-[15px] font-bold text-slate-900 whitespace-pre-line">
                            {qNum}. {q.prompt}
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-2">
                            {q.options.map((opt, optIdx) => (
                              <div
                                key={optIdx}
                                className="flex items-center gap-2 text-sm text-slate-800"
                              >
                                <span className="w-6 h-6 rounded-full border border-slate-500 flex items-center justify-center text-xs font-bold shrink-0">
                                  {OPTION_LETTERS[optIdx]}
                                </span>
                                <span>{opt}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
