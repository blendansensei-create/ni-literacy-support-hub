import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  Copy,
  FileBarChart2,
  KeyRound,
  Loader2,
  Printer,
  Save,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { getBookBand } from '../data/bookBands';
import { callGeminiSafely } from '../lib/privacy';
import {
  Group,
  HighFrequencyWord,
  Pupil,
  RunningRecordEntry,
  TeacherLogEntry,
  TermReport as TermReportRecord,
  getStrandDefinition,
} from '../types/literacy';

interface TermReportProps {
  groups: Group[];
  pupils: Pupil[];
  hfwWords: HighFrequencyWord[];
  runningRecords: RunningRecordEntry[];
  teacherLogs: TeacherLogEntry[];
  termReports: TermReportRecord[];
  apiKey: string;
  isDemoMode: boolean;
  onOpenApiKeyModal: () => void;
  onSaveReport: (report: TermReportRecord) => void;
  onDeleteReport: (reportId: string) => void;
  onGoToBaseline: () => void;
  onLoadDemoMode: () => void;
}

const TERM_PRESETS = ['Term 1 2026/27', 'Term 2 2026/27', 'Term 3 2026/27'];

export function TermReport({
  groups,
  pupils,
  hfwWords,
  runningRecords,
  teacherLogs,
  termReports,
  apiKey,
  isDemoMode,
  onOpenApiKeyModal,
  onSaveReport,
  onDeleteReport,
  onGoToBaseline,
  onLoadDemoMode,
}: TermReportProps) {
  const [selectedPupilId, setSelectedPupilId] = useState<string>(
    pupils[0]?.id ?? '',
  );
  const [termLabel, setTermLabel] = useState<string>('Term 1 2026/27');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [draftText, setDraftText] = useState<string>('');
  const [editingReportId, setEditingReportId] = useState<string | null>(null);

  const [isDraftingAi, setIsDraftingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPrintViewOpen, setIsPrintViewOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const wordMap = useMemo(() => {
    const map = new Map<string, HighFrequencyWord>();
    for (const w of hfwWords) map.set(w.id, w);
    return map;
  }, [hfwWords]);

  const selectedPupil = useMemo(
    () => pupils.find((p) => p.id === selectedPupilId) ?? pupils[0] ?? null,
    [pupils, selectedPupilId],
  );

  const selectedGroup = selectedPupil
    ? groupMap.get(selectedPupil.groupId) ?? null
    : null;

  // Pupil's Running Record history
  const pupilRecords = useMemo(() => {
    if (!selectedPupil) return [];
    return [...runningRecords]
      .filter(
        (r) =>
          r.pupilId === selectedPupil.id ||
          (r.pupilCode &&
            r.pupilCode.toLowerCase() === selectedPupil.code.toLowerCase()),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [runningRecords, selectedPupil]);

  // Pupil's Teacher Log notes flagged for Term Report (filtered by optional date range)
  const pupilLogs = useMemo(() => {
    if (!selectedPupil) return [];
    return [...teacherLogs]
      .filter((log) => {
        if (log.includeInTermReport === false) return false;
        const matchesPupilOrGroup =
          log.pupilIds.includes(selectedPupil.id) ||
          log.groupId === selectedPupil.groupId;
        if (!matchesPupilOrGroup) return false;
        if (dateFrom && log.date < dateFrom) return false;
        if (dateTo && log.date > dateTo) return false;
        return true;
      })
      .sort((a, b) => {
        const aDirect = a.pupilIds.includes(selectedPupil.id) ? 1 : 0;
        const bDirect = b.pupilIds.includes(selectedPupil.id) ? 1 : 0;
        if (bDirect !== aDirect) return bDirect - aDirect;
        return b.date.localeCompare(a.date);
      });
  }, [teacherLogs, selectedPupil, dateFrom, dateTo]);

  // Aggregate flagged quick-comment strengths and next-step notes from Teacher Log
  const loggedCommentSummary = useMemo(() => {
    const posCounts = new Map<string, number>();
    const devCounts = new Map<string, number>();

    for (const log of pupilLogs) {
      for (const item of log.positiveComments ?? []) {
        const clean = item.trim();
        if (!clean) continue;
        posCounts.set(clean, (posCounts.get(clean) ?? 0) + 1);
      }
      for (const item of log.developmentComments ?? []) {
        const clean = item.trim();
        if (!clean) continue;
        devCounts.set(clean, (devCounts.get(clean) ?? 0) + 1);
      }
    }

    const strengths = Array.from(posCounts.entries()).map(([text, count]) => ({
      text,
      count,
    }));
    const nextSteps = Array.from(devCounts.entries()).map(([text, count]) => ({
      text,
      count,
    }));

    return {
      strengths,
      nextSteps,
      totalStrengthsCount: strengths.reduce((sum, s) => sum + s.count, 0),
      totalNextStepsCount: nextSteps.reduce((sum, n) => sum + n.count, 0),
    };
  }, [pupilLogs]);

  // Pupil's HFW summary
  const hfwSummary = useMemo(() => {
    if (!selectedPupil) {
      return { mastered: 0, recognises: 0, learning: 0, sampleMastered: [] as string[] };
    }
    const entries = Object.entries(selectedPupil.hfwProgress ?? {});
    const masteredIds = entries
      .filter(([, status]) => status === 'mastered')
      .map(([id]) => id);
    const recognises = entries.filter(([, s]) => s === 'recognises').length;
    const learning = entries.filter(([, s]) => s === 'learning').length;
    const sampleMastered = masteredIds
      .map((id) => wordMap.get(id)?.word)
      .filter((w): w is string => Boolean(w))
      .slice(0, 8);
    return {
      mastered: masteredIds.length,
      recognises,
      learning,
      sampleMastered,
    };
  }, [selectedPupil, wordMap]);

  // Saved reports relevant to this pupil
  const savedPupilReports = useMemo(() => {
    if (!selectedPupil) return [];
    return termReports
      .filter(
        (r) =>
          r.pupilId === selectedPupil.id ||
          r.pupilNotes.some((note) => note.pupilId === selectedPupil.id),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [termReports, selectedPupil]);

  // Load saved draft when pupil changes
  useEffect(() => {
    if (!selectedPupil) {
      setDraftText('');
      setEditingReportId(null);
      return;
    }
    const exactReport = termReports.find(
      (r) => r.pupilId === selectedPupil.id && r.draftText,
    );
    if (exactReport) {
      setEditingReportId(exactReport.id);
      setTermLabel(exactReport.termLabel);
      setDraftText(exactReport.draftText ?? '');
    } else {
      const legacyNote = termReports
        .flatMap((r) =>
          r.pupilNotes
            .filter((n) => n.pupilId === selectedPupil.id)
            .map((n) => ({ report: r, note: n })),
        )[0];
      setEditingReportId(null);
      if (legacyNote) {
        setDraftText(
          `${selectedPupil.name} has made encouraging progress during literacy support sessions this term. ${legacyNote.note.progressNote}`,
        );
      } else {
        setDraftText('');
      }
    }
    setAiError(null);
    setConfirmDeleteId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPupil?.id, isDemoMode]);

  useEffect(() => {
    if (!statusNotice) return;
    const timer = window.setTimeout(() => setStatusNotice(null), 3000);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleDraftWithAi = async () => {
    if (!selectedPupil) return;
    setAiError(null);
    if (!apiKey.trim()) {
      setAiError(
        'Save your local Gemini API key first to draft a parent-friendly term report.',
      );
      return;
    }

    setIsDraftingAi(true);
    try {
      const latestRec = pupilRecords[0];
      const latestBand = latestRec ? getBookBand(latestRec.bandId) : null;
      const recentNotesText =
        pupilLogs.length > 0
          ? pupilLogs
              .slice(0, 5)
              .filter((log) => log.summary.trim() || log.nextSteps.trim())
              .map(
                (log) =>
                  `- (${log.date}) ${log.summary || 'Session logged.'}${log.nextSteps ? ` Next step: ${log.nextSteps}` : ''}`,
              )
              .join('\n')
          : '- Consistent participation in small-group literacy support sessions.';

      const strengthBullets =
        loggedCommentSummary.strengths.length > 0
          ? loggedCommentSummary.strengths
              .map((s) => `- ${s.text}${s.count > 1 ? ` (noted ${s.count}x)` : ''}`)
              .join('\n')
          : null;

      const developmentBullets =
        loggedCommentSummary.nextSteps.length > 0
          ? loggedCommentSummary.nextSteps
              .map((d) => `- ${d.text}${d.count > 1 ? ` (noted ${d.count}x)` : ''}`)
              .join('\n')
          : null;

      const runningRecordLine = latestRec && latestBand
        ? `Latest Running Record: ${latestBand.name} band (${latestBand.oxfordLevel}), "${latestRec.passageTitle}", ${latestRec.accuracyPercent.toFixed(1)}% accuracy (${latestRec.readingLevel})${typeof latestRec.wcpm === 'number' ? `, ${latestRec.wcpm} WCPM` : ''}.`
        : 'No formal Running Record logged yet this term.';

      const prompt = [
        'You are a warm, experienced Northern Ireland Primary School Literacy Support teacher at St Kieran’s Primary School.',
        `Write one cohesive, parent-friendly termly literacy support report paragraph (around 110–150 words) for ${selectedPupil.name} for ${termLabel}.`,
        'Use British/NI spelling (e.g. "practise", "programme", "focus", "well done"), encouraging professional phrasing, and avoid raw clinical test numbers like SAS or Stanines in the parent prose—translate them into supportive educational language.',
        '',
        'Evidence to weave naturally into the report:',
        `- Pupil: ${selectedPupil.name} (${selectedGroup?.yearGroup ?? 'P5'}, ${selectedGroup?.name ?? 'Literacy Support'})`,
        `- Support Tier: ${selectedPupil.tier === 'targeted' ? 'Targeted Literacy Support' : 'Capable / Extending Potential'}`,
        `- Focus Literacy Strands: ${selectedPupil.weakStrands.join(', ') || 'General Literacy'}`,
        ...(selectedPupil.inAppBaseline
          ? [
              `- In-App Literacy Baseline Quick-Check (${selectedPupil.inAppBaseline.yearGroup}): ${selectedPupil.inAppBaseline.totalScore}/${selectedPupil.inAppBaseline.totalQuestions} (${selectedPupil.inAppBaseline.percentScore}% — Reading ${selectedPupil.inAppBaseline.readingScore}/${selectedPupil.inAppBaseline.readingTotal}, GPS ${selectedPupil.inAppBaseline.gpsScore}/${selectedPupil.inAppBaseline.gpsTotal}).`,
            ]
          : []),
        `- High-Frequency Words progress: ${hfwSummary.mastered} mastered, ${hfwSummary.recognises} recognised, ${hfwSummary.learning} currently learning${hfwSummary.sampleMastered.length > 0 ? ` (e.g. ${hfwSummary.sampleMastered.slice(0, 5).join(', ')})` : ''}.`,
        `- ${runningRecordLine}`,
        ...(strengthBullets
          ? ['', 'Classroom Strengths Logged in Teacher Log (weave these authentically):', strengthBullets]
          : []),
        ...(developmentBullets
          ? ['', 'Next-Step Areas Logged in Teacher Log (frame constructively as next term focus):', developmentBullets]
          : []),
        ...(recentNotesText
          ? ['', 'Additional session notes:', recentNotesText]
          : []),
        '',
        'Structure: Start with strengths and effort, highlight concrete reading/writing progress from the logged observations, and end with 1–2 practical, positive ways home and school can support next term. Return ONLY the finished report paragraph (no headings or markdown).',
      ].join('\n');

      // callGeminiSafely strictly strips every real pupil name -> anonymous code before sending,
      // then restores the real pupil name locally when the response returns!
      const generated = await callGeminiSafely(prompt, pupils, apiKey);
      setDraftText(generated.trim());
      setStatusNotice(
        'PII-safe AI draft ready — pupil name was anonymised before sending and restored locally.',
      );
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Could not generate a report draft right now.',
      );
    } finally {
      setIsDraftingAi(false);
    }
  };

  const handleBuildOfflineDraftFromLogs = () => {
    if (!selectedPupil) return;
    const posSnippets = loggedCommentSummary.strengths
      .slice(0, 3)
      .map((s) => s.text.charAt(0).toLowerCase() + s.text.slice(1));
    const devSnippets = loggedCommentSummary.nextSteps
      .slice(0, 2)
      .map((d) => d.text.charAt(0).toLowerCase() + d.text.slice(1));

    const opening = `${selectedPupil.name} has engaged positively in literacy support sessions during ${termLabel}.`;
    const strengthsPart =
      posSnippets.length > 0
        ? ` Notable strengths observed in class include that ${selectedPupil.name} ${posSnippets.join(', and ')}.`
        : '';
    const nextStepsPart =
      devSnippets.length > 0
        ? ` Next term, our shared focus will be building confidence where ${selectedPupil.name} has occasionally ${devSnippets.join(' and ')}.`
        : ` Next term, we will continue consolidating ${selectedPupil.weakStrands.join(' and ') || 'core reading and writing skills'}.`;
    const closing =
      ' Short, regular reading aloud and talking through stories at home will continue to support this steady progress.';

    setDraftText(`${opening}${strengthsPart}${nextStepsPart}${closing}`);
    setStatusNotice(
      'Inserted offline draft built from logged Teacher Log observations.',
    );
  };

  const handleSaveDraft = () => {
    if (!selectedPupil || !draftText.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const cleanTerm = termLabel.trim() || 'Term 1 2026/27';

    const report: TermReportRecord = {
      id: editingReportId ?? `tr-pupil-${selectedPupil.id}-${Date.now()}`,
      termLabel: cleanTerm,
      academicYear: cleanTerm.match(/\d{4}\/\d{2}/)?.[0] ?? '2026/27',
      groupId: selectedPupil.groupId,
      pupilId: selectedPupil.id,
      draftText: draftText.trim(),
      createdAt: today,
      overview: draftText.trim(),
      keyStrengths:
        loggedCommentSummary.strengths.length > 0
          ? loggedCommentSummary.strengths.map((s) => s.text)
          : selectedPupil.weakStrands.slice(0, 2),
      priorityTargets:
        loggedCommentSummary.nextSteps.length > 0
          ? loggedCommentSummary.nextSteps.map((d) => d.text)
          : selectedPupil.weakStrands,
      pupilNotes: [
        {
          pupilId: selectedPupil.id,
          code: selectedPupil.code,
          tier: selectedPupil.tier,
          progressNote: draftText.trim(),
        },
      ],
    };

    onSaveReport(report);
    setEditingReportId(report.id);
    setStatusNotice(`Saved ${cleanTerm} report draft locally.`);
  };

  const handleCopyReport = async () => {
    if (!draftText.trim()) return;
    try {
      await navigator.clipboard.writeText(draftText.trim());
      setCopied(true);
    } catch {
      setStatusNotice('Select the text in the box to copy manually.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#166534]">
            Parent &amp; Leadership Literacy Summaries · UK GDPR PII-Protected
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
            Term Report
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Review each pupil’s baseline, HFW progress, Running Records, and session
            notes side by side, then draft, edit, copy, or print a warm termly report.
          </p>
        </div>
      </div>

      {pupils.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center mx-auto">
            <FileBarChart2 className="w-6 h-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-[#1E293B]">
            Add pupils before drafting Term Reports
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Once pupils are entered in Baseline Check-in (or Demo Mode is loaded), their
            evidence summary appears automatically here for fast term reporting.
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
                Load Demo Data
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Top Selector Bar: Pupil + Term Label + Optional Log Date Range */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-6">
                <label
                  htmlFor="report-pupil-select"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Select Pupil
                </label>
                <select
                  id="report-pupil-select"
                  value={selectedPupil?.id ?? ''}
                  onChange={(e) => setSelectedPupilId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-semibold bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                >
                  {groups.length > 0
                    ? groups.map((grp) => {
                        const inGroup = pupils.filter((p) => p.groupId === grp.id);
                        if (inGroup.length === 0) return null;
                        return (
                          <optgroup
                            key={grp.id}
                            label={`${grp.yearGroup} · ${grp.name}`}
                          >
                            {inGroup.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.code}) —{' '}
                                {typeof p.sas === 'number'
                                  ? `SAS ${p.sas}`
                                  : p.inAppBaseline
                                    ? `Quick-Check ${p.inAppBaseline.percentScore}%`
                                    : 'No PTE yet'}
                              </option>
                            ))}
                          </optgroup>
                        );
                      })
                    : pupils.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.code})
                        </option>
                      ))}
                </select>
              </div>

              <div className="md:col-span-6 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="report-term-label"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Term Label
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {TERM_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTermLabel(preset)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                          termLabel === preset
                            ? 'bg-[#14532D] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {preset.split(' ')[0]} {preset.split(' ')[1]}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="report-term-label"
                  type="text"
                  value={termLabel}
                  onChange={(e) => setTermLabel(e.target.value)}
                  placeholder="e.g. Term 1 2026/27"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                />
              </div>
            </div>

            {/* Optional Date Range Filter for Teacher Log Evidence */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                  Teacher Log Date Range:
                </span>
                <input
                  type="date"
                  aria-label="Teacher Log from date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="px-2.5 py-1 text-xs font-mono-tabular bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25"
                />
                <span className="text-slate-400">to</span>
                <input
                  type="date"
                  aria-label="Teacher Log to date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="px-2.5 py-1 text-xs font-mono-tabular bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25"
                />
                {(dateFrom || dateTo) && (
                  <button
                    type="button"
                    onClick={() => {
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                  >
                    All dates
                  </button>
                )}
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-[#14532D] font-mono-tabular">
                {loggedCommentSummary.totalStrengthsCount} strengths logged ·{' '}
                {loggedCommentSummary.totalNextStepsCount} next-step notes logged
              </span>
            </div>
          </div>

          {selectedPupil && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (5 cols): Read-Only Pupil Evidence Summary */}
              <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1E293B]">
                      {selectedPupil.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-slate-700">
                        {selectedPupil.code}
                      </span>
                      {' · '}
                      {selectedGroup
                        ? `${selectedGroup.yearGroup} · ${selectedGroup.name}`
                        : 'Literacy Support'}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      selectedPupil.tier === 'targeted'
                        ? 'text-rose-700'
                        : 'text-[#14532D]'
                    }`}
                  >
                    {selectedPupil.tier === 'targeted'
                      ? 'Targeted Support'
                      : 'Below Potential'}
                  </span>
                </div>

                {/* PTE Baseline */}
                <div className="space-y-3 pb-4 border-b border-slate-100">
                  <div className="grid grid-cols-3 gap-3 font-mono-tabular">
                    <div>
                      <p className="text-[11px] font-sans text-slate-500">PTE SAS</p>
                      <p className="mt-0.5 text-lg font-bold text-[#1E293B]">
                        {typeof selectedPupil.sas === 'number' ? selectedPupil.sas : '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans text-slate-500">Stanine</p>
                      <p className="mt-0.5 text-lg font-bold text-[#1E293B]">
                        {typeof selectedPupil.stanine === 'number' ? (
                          <>
                            {selectedPupil.stanine}
                            <span className="text-xs font-normal text-slate-400">/9</span>
                          </>
                        ) : (
                          '—'
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-sans text-slate-500">HFW Mastered</p>
                      <p className="mt-0.5 text-lg font-bold text-[#14532D]">
                        {hfwSummary.mastered}
                        <span className="text-xs font-normal text-slate-400">/300</span>
                      </p>
                    </div>
                  </div>
                  {selectedPupil.inAppBaseline && (
                    <div className="rounded-xl bg-[#FFFBEB] border border-amber-200/90 px-3 py-2 text-xs text-slate-700">
                      <span className="font-semibold text-amber-950">
                        In-App Baseline ({selectedPupil.inAppBaseline.yearGroup}):
                      </span>{' '}
                      <span className="font-mono-tabular font-bold text-[#1E293B]">
                        {selectedPupil.inAppBaseline.totalScore}/
                        {selectedPupil.inAppBaseline.totalQuestions} (
                        {selectedPupil.inAppBaseline.percentScore}%)
                      </span>{' '}
                      · Reading {selectedPupil.inAppBaseline.readingScore}/
                      {selectedPupil.inAppBaseline.readingTotal} · GPS{' '}
                      {selectedPupil.inAppBaseline.gpsScore}/
                      {selectedPupil.inAppBaseline.gpsTotal}
                    </div>
                  )}
                </div>

                {/* Weak Strands */}
                <div className="space-y-2 pb-4 border-b border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-600">
                    Priority Focus Strands
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPupil.weakStrands.length === 0 ? (
                      <span className="text-xs text-slate-400">None flagged</span>
                    ) : (
                      selectedPupil.weakStrands.map((strandName) => {
                        const sDef = getStrandDefinition(strandName);
                        return (
                          <span
                            key={strandName}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${sDef.teacherSoftBg} ${sDef.teacherText} ${sDef.teacherBorder}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${sDef.teacherDot}`}
                              aria-hidden="true"
                            />
                            {sDef.shortName}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* HFW Progress */}
                <div className="space-y-1.5 pb-4 border-b border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-600">
                    High-Frequency Words Snapshot
                  </h4>
                  <p className="text-xs text-slate-600 font-mono-tabular">
                    {hfwSummary.mastered} mastered · {hfwSummary.recognises}{' '}
                    recognises · {hfwSummary.learning} learning
                  </p>
                  {hfwSummary.sampleMastered.length > 0 && (
                    <p className="text-xs text-slate-500">
                      Mastered examples:{' '}
                      <span className="font-medium text-slate-700">
                        {hfwSummary.sampleMastered.join(', ')}
                      </span>
                    </p>
                  )}
                </div>

                {/* Running Record History */}
                <div className="space-y-2 pb-4 border-b border-slate-100">
                  <h4 className="text-xs font-semibold text-slate-600">
                    Running Record History ({pupilRecords.length})
                  </h4>
                  {pupilRecords.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No Running Records logged for this pupil yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {pupilRecords.slice(0, 4).map((rec) => {
                        const band = getBookBand(rec.bandId);
                        return (
                          <div
                            key={rec.id}
                            className="text-xs bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200/70 space-y-0.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#1E293B] flex items-center gap-1.5">
                                <BookOpen
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: band.colourHex }}
                                />
                                {band.name} · {rec.passageTitle}
                              </span>
                              <span className="font-mono-tabular text-slate-500">
                                {rec.date}
                              </span>
                            </div>
                            <p className="font-mono-tabular text-slate-600">
                              <span className="font-semibold text-[#14532D]">
                                {rec.accuracyPercent.toFixed(1)}%
                              </span>{' '}
                              ({rec.readingLevel})
                              {typeof rec.wcpm === 'number' && ` · ${rec.wcpm} WCPM`}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Teacher Log Quick Comments Summary & Recent Notes */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold text-slate-600">
                      Teacher Log Evidence ({pupilLogs.length})
                    </h4>
                    <span className="text-[11px] font-mono-tabular text-slate-500">
                      {loggedCommentSummary.totalStrengthsCount} strengths ·{' '}
                      {loggedCommentSummary.totalNextStepsCount} next-step
                    </span>
                  </div>

                  {/* Aggregated Positive & Next-Step Chips Preview */}
                  {(loggedCommentSummary.strengths.length > 0 ||
                    loggedCommentSummary.nextSteps.length > 0) && (
                    <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3 space-y-2">
                      {loggedCommentSummary.strengths.length > 0 && (
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wide text-[#166534]">
                            Logged Strengths
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {loggedCommentSummary.strengths.map((item) => (
                              <span
                                key={item.text}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-[#14532D] border border-emerald-200"
                              >
                                <ThumbsUp className="w-2.5 h-2.5 shrink-0" />
                                {item.text}
                                {item.count > 1 && (
                                  <span className="font-mono-tabular font-bold">
                                    ×{item.count}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {loggedCommentSummary.nextSteps.length > 0 && (
                        <div className="space-y-1 pt-1">
                          <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                            Logged Next-Step Notes
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {loggedCommentSummary.nextSteps.map((item) => (
                              <span
                                key={item.text}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-950 border border-amber-200"
                              >
                                <AlertTriangle className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                                {item.text}
                                {item.count > 1 && (
                                  <span className="font-mono-tabular font-bold">
                                    ×{item.count}
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {pupilLogs.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No flagged session observations in this date range yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {pupilLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="text-xs bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-200/70 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="font-mono-tabular font-semibold">
                              {log.date}
                            </span>
                            <span>
                              {log.pupilIds.includes(selectedPupil.id)
                                ? 'Pupil note'
                                : 'Group note'}
                            </span>
                          </div>
                          {log.summary && (
                            <p className="text-slate-700 leading-relaxed">
                              {log.summary}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </aside>

              {/* Right Column (7 cols): Report Composer, AI Draft, Copy & Print View */}
              <section className="lg:col-span-7 space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-display text-base font-bold text-[#1E293B]">
                        Parent-Friendly Report Draft
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#166534] shrink-0" />
                        <span>
                          PII-safe AI: replaces {selectedPupil.name} with{' '}
                          <span className="font-mono-tabular font-semibold">
                            {selectedPupil.code}
                          </span>{' '}
                          before calling Gemini
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {(loggedCommentSummary.totalStrengthsCount > 0 ||
                        loggedCommentSummary.totalNextStepsCount > 0) && (
                        <button
                          type="button"
                          onClick={handleBuildOfflineDraftFromLogs}
                          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold bg-emerald-50 text-[#14532D] border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                        >
                          Insert Log Summary
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleDraftWithAi}
                        disabled={isDraftingAi}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-60 transition-colors shrink-0 cursor-pointer"
                      >
                        {isDraftingAi ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        {isDraftingAi ? 'Drafting Report...' : 'Draft Report (AI)'}
                      </button>
                    </div>
                  </div>

                  {aiError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2 text-xs text-rose-800 font-medium">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{aiError}</span>
                      </div>
                      {!apiKey.trim() && (
                        <button
                          type="button"
                          onClick={onOpenApiKeyModal}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 shrink-0 cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          Set API Key
                        </button>
                      )}
                    </div>
                  )}

                  {statusNotice && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#14532D]">
                      {statusNotice}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="term-report-textarea"
                      className="sr-only"
                    >
                      Editable Term Report
                    </label>
                    <textarea
                      id="term-report-textarea"
                      rows={9}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder={`Click "Draft Report (AI)" above or write ${selectedPupil.name}'s ${termLabel} literacy support report here...`}
                      className="w-full px-4 py-3.5 text-sm leading-relaxed bg-slate-50/50 border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400 font-mono-tabular">
                      <span>
                        {draftText.trim()
                          ? `${draftText.trim().split(/\s+/).length} words`
                          : '0 words'}
                      </span>
                      <span>
                        Stored locally ({isDemoMode ? 'Demo sandbox' : 'Real workspace'})
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      disabled={!draftText.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Save Draft Locally
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyReport}
                        disabled={!draftText.trim()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-[#166534]" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copy Report
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsPrintViewOpen(true)}
                        disabled={!draftText.trim()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-[#14532D] border border-emerald-200 hover:bg-emerald-100 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        Print View
                      </button>
                    </div>
                  </div>
                </div>

                {/* Saved Drafts History for Selected Pupil */}
                {savedPupilReports.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                    <h4 className="font-display text-sm font-bold text-[#1E293B]">
                      Saved Term Drafts for {selectedPupil.name}
                    </h4>
                    <div className="space-y-2">
                      {savedPupilReports.map((rep) => {
                        const textPreview =
                          rep.draftText ??
                          rep.pupilNotes.find((n) => n.pupilId === selectedPupil.id)
                            ?.progressNote ??
                          rep.overview;
                        return (
                          <div
                            key={rep.id}
                            className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex items-start justify-between gap-3"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setEditingReportId(rep.id);
                                setTermLabel(rep.termLabel);
                                setDraftText(textPreview);
                              }}
                              className="text-left flex-1 min-w-0 cursor-pointer"
                            >
                              <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="font-semibold text-[#14532D]">
                                  {rep.termLabel}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono-tabular">
                                  Saved {rep.createdAt}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-slate-700 line-clamp-2 leading-relaxed">
                                {textPreview}
                              </p>
                            </button>

                            {confirmDeleteId === rep.id ? (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteReport(rep.id);
                                    if (editingReportId === rep.id) {
                                      setEditingReportId(null);
                                    }
                                    setConfirmDeleteId(null);
                                  }}
                                  className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-xs text-slate-500 cursor-pointer"
                                >
                                  Keep
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rep.id)}
                                aria-label={`Delete ${rep.termLabel} draft`}
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}

      {/* Clean In-App Print View Modal (avoids window.open, supports clean window.print) */}
      {isPrintViewOpen && selectedPupil && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4 print:static print:bg-white print:p-0"
          role="dialog"
          aria-modal="true"
          aria-labelledby="print-report-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto print:shadow-none print:border-0 print:max-w-none print:max-h-none">
            {/* Toolbar hidden when printing */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 print:hidden">
              <h3
                id="print-report-title"
                className="font-display text-base font-bold text-[#1E293B]"
              >
                Print Preview · St Kieran’s Primary School
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Now
                </button>
                <button
                  type="button"
                  onClick={() => setIsPrintViewOpen(false)}
                  aria-label="Close print preview"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Print Sheet */}
            <div className="p-8 space-y-6 text-[#1E293B]">
              <div className="pb-4 border-b-2 border-[#14532D] flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                    St Kieran’s Primary School · Literacy Support
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
                    {termLabel} Literacy Progress Report
                  </h2>
                </div>
                <div className="text-right text-xs text-slate-600">
                  <p className="font-semibold text-[#1E293B]">
                    {selectedPupil.name}
                  </p>
                  <p>
                    {selectedGroup
                      ? `${selectedGroup.yearGroup} · ${selectedGroup.name}`
                      : 'Primary Literacy Support'}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Focus Strands (NI CCEA Language &amp; Literacy)
                </h4>
                <p className="text-sm font-medium text-slate-700">
                  {selectedPupil.weakStrands.join(' · ') ||
                    'Primary Language & Literacy'}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Teacher Summary
                </h4>
                <p className="text-sm sm:text-base leading-relaxed text-[#1E293B] whitespace-pre-wrap">
                  {draftText}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>Literacy Support Coordinator / Class Teacher</span>
                <span>NI CCEA Primary Language &amp; Literacy</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
