import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Loader2,
  NotebookPen,
  Plus,
  Presentation,
  Save,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { parseAiLessonPlanDraft } from '../data/questionBank';
import { callGeminiSafely } from '../lib/privacy';
import {
  Group,
  LITERACY_STRANDS,
  LessonPlan,
  LiteracyStrandName,
  Pupil,
  TeacherLogEntry,
  YearGroup,
  getStrandDefinition,
} from '../types/literacy';

interface PlannerProps {
  groups: Group[];
  pupils: Pupil[];
  lessonPlans: LessonPlan[];
  teacherLogs: TeacherLogEntry[];
  selectedGroupId: string;
  onSelectGroupId: (groupId: string) => void;
  apiKey: string;
  isDemoMode: boolean;
  onOpenApiKeyModal: () => void;
  onSavePlan: (plan: LessonPlan) => void;
  onDeletePlan: (planId: string) => void;
  onOpenInProjector: (plan: LessonPlan) => void;
  onGoToBaseline: () => void;
  onLoadDemoMode: () => void;
}

const YEAR_GROUPS: YearGroup[] = ['P4', 'P5', 'P6', 'P7'];

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function Planner({
  groups,
  pupils,
  lessonPlans,
  teacherLogs,
  selectedGroupId,
  onSelectGroupId,
  apiKey,
  isDemoMode,
  onOpenApiKeyModal,
  onSavePlan,
  onDeletePlan,
  onOpenInProjector,
  onGoToBaseline,
  onLoadDemoMode,
}: PlannerProps) {
  const activeGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null,
    [groups, selectedGroupId],
  );

  const effectiveGroupId = activeGroup?.id ?? 'general-group';

  const groupPlans = useMemo(
    () =>
      lessonPlans
        .filter((plan) =>
          activeGroup ? plan.groupId === activeGroup.id : true,
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [lessonPlans, activeGroup],
  );

  // Pull most recent 4 Teacher Log sessions for the active group (or its pupils)
  // to feed developmentComments / next-step areas directly into the AI Planner
  const recentLogContext = useMemo(() => {
    const groupPupilIds = new Set(
      activeGroup
        ? pupils
            .filter((p) => p.groupId === activeGroup.id)
            .map((p) => p.id)
        : pupils.map((p) => p.id),
    );

    const matchingLogs = [...teacherLogs]
      .filter((log) => {
        if (!activeGroup) return true;
        if (log.groupId === activeGroup.id) return true;
        return log.pupilIds.some((pid) => groupPupilIds.has(pid));
      })
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4);

    const seen = new Set<string>();
    const notesList: Array<{ text: string; date: string }> = [];

    for (const log of matchingLogs) {
      for (const dev of log.developmentComments ?? []) {
        const clean = dev.trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        notesList.push({ text: clean, date: log.date });
      }
      if (
        (log.developmentComments?.length ?? 0) === 0 &&
        log.nextSteps.trim()
      ) {
        const clean = log.nextSteps.trim();
        const key = clean.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          notesList.push({ text: clean, date: log.date });
        }
      }
    }

    return {
      sessionsChecked: matchingLogs.length,
      notes: notesList.slice(0, 6),
    };
  }, [teacherLogs, activeGroup, pupils]);

  const [showLogFeedPreview, setShowLogFeedPreview] = useState(false);

  // Active plan being edited
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [yearGroup, setYearGroup] = useState<YearGroup>(
    activeGroup?.yearGroup ?? 'P5',
  );
  const [date, setDate] = useState<string>(getTodayIsoDate());
  const [focusStrands, setFocusStrands] = useState<LiteracyStrandName[]>(
    activeGroup?.focusStrands.length
      ? activeGroup.focusStrands
      : ['Reading: Comprehension & Inference'],
  );
  const [objective, setObjective] = useState('');
  const [notes, setNotes] = useState('');
  const [resources, setResources] = useState('');
  const [phaseOutlines, setPhaseOutlines] = useState<{
    warmUp: string;
    coreFocus: string;
    stretchReasoning: string;
  }>({
    warmUp: '',
    coreFocus: '',
    stretchReasoning: '',
  });
  const [showOutlineFields, setShowOutlineFields] = useState(false);

  // AI generation & UI feedback state
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadPlanIntoEditor = (plan: LessonPlan) => {
    setEditingPlanId(plan.id);
    setTitle(plan.title);
    setYearGroup(plan.yearGroup);
    setDate(plan.date || getTodayIsoDate());
    setFocusStrands(
      plan.focusStrands && plan.focusStrands.length > 0
        ? plan.focusStrands
        : [plan.primaryStrand],
    );
    setObjective(plan.objective);
    setNotes(plan.notes ?? '');
    setResources(plan.resources ?? '');
    const hasOutlines = Boolean(
      plan.phaseOutlines?.warmUp ||
        plan.phaseOutlines?.coreFocus ||
        plan.phaseOutlines?.stretchReasoning,
    );
    setPhaseOutlines({
      warmUp: plan.phaseOutlines?.warmUp ?? '',
      coreFocus: plan.phaseOutlines?.coreFocus ?? '',
      stretchReasoning: plan.phaseOutlines?.stretchReasoning ?? '',
    });
    setShowOutlineFields(hasOutlines);
    setAiError(null);
    setConfirmDeleteId(null);
  };

  const startFreshPlanForGroup = (group: Group | null) => {
    setEditingPlanId(null);
    setTitle('');
    setYearGroup(group?.yearGroup ?? 'P5');
    setDate(getTodayIsoDate());
    setFocusStrands(
      group?.focusStrands.length
        ? [...group.focusStrands]
        : ['Reading: Comprehension & Inference'],
    );
    setObjective('');
    setNotes('');
    setResources('');
    setPhaseOutlines({ warmUp: '', coreFocus: '', stretchReasoning: '' });
    setShowOutlineFields(false);
    setAiError(null);
    setConfirmDeleteId(null);
  };

  // Sync editor when active group changes (loads latest saved plan for that group or fresh form)
  useEffect(() => {
    const matching = lessonPlans
      .filter((plan) => (activeGroup ? plan.groupId === activeGroup.id : true))
      .sort((a, b) => b.date.localeCompare(a.date));

    if (matching.length > 0) {
      loadPlanIntoEditor(matching[0]);
    } else {
      startFreshPlanForGroup(activeGroup);
    }
    // Intentionally sync on group change or workspace switch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroup?.id, isDemoMode]);

  useEffect(() => {
    if (!savedNotice) return;
    const timer = window.setTimeout(() => setSavedNotice(null), 2600);
    return () => window.clearTimeout(timer);
  }, [savedNotice]);

  const toggleFocusStrand = (strand: LiteracyStrandName) => {
    setFocusStrands((prev) => {
      if (prev.includes(strand)) {
        // Keep at least one strand selected
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== strand);
      }
      return [...prev, strand];
    });
  };

  const buildCurrentPlanObject = (): LessonPlan => {
    const existingPlan = editingPlanId
      ? lessonPlans.find((p) => p.id === editingPlanId)
      : null;
    const primaryStrand =
      focusStrands[0] ?? 'Reading: Comprehension & Inference';
    const cleanObjective =
      objective.trim() ||
      `Develop confidence in ${getStrandDefinition(primaryStrand).shortName} (${yearGroup}).`;
    const cleanTitle =
      title.trim() ||
      `${activeGroup?.name ?? `${yearGroup} Literacy`} · ${
        getStrandDefinition(primaryStrand).shortName
      }`;

    const hasOutlines =
      phaseOutlines.warmUp.trim().length > 0 ||
      phaseOutlines.coreFocus.trim().length > 0 ||
      phaseOutlines.stretchReasoning.trim().length > 0;

    return {
      id: existingPlan?.id ?? `lp-${Date.now()}`,
      title: cleanTitle,
      groupId: effectiveGroupId,
      yearGroup: activeGroup?.yearGroup ?? yearGroup,
      date: date || getTodayIsoDate(),
      primaryStrand,
      focusStrands: [...focusStrands],
      objective: cleanObjective,
      successCriteria: existingPlan?.successCriteria ?? [],
      questions: existingPlan?.questions ?? [],
      hfwWordIds: existingPlan?.hfwWordIds ?? [],
      notes: notes.trim() || undefined,
      resources: resources.trim() || undefined,
      phaseOutlines: hasOutlines
        ? {
            warmUp: phaseOutlines.warmUp.trim(),
            coreFocus: phaseOutlines.coreFocus.trim(),
            stretchReasoning: phaseOutlines.stretchReasoning.trim(),
          }
        : undefined,
    };
  };

  const handleSaveSubmit = (e: FormEvent) => {
    e.preventDefault();
    const planToSave = buildCurrentPlanObject();
    setEditingPlanId(planToSave.id);
    if (!title.trim()) setTitle(planToSave.title);
    if (!objective.trim()) setObjective(planToSave.objective);
    onSavePlan(planToSave);
    setSavedNotice('Lesson plan saved locally.');
  };

  const handleOpenProjectorClick = () => {
    const planToProject = buildCurrentPlanObject();
    setEditingPlanId(planToProject.id);
    onSavePlan(planToProject);
    onOpenInProjector(planToProject);
  };

  const handleGenerateAiPlan = async () => {
    setAiError(null);
    if (!apiKey.trim()) {
      setAiError(
        'Save your local Gemini API key first to draft a 3-part lesson plan.',
      );
      return;
    }

    setIsGeneratingAi(true);
    try {
      const effectiveYear = activeGroup?.yearGroup ?? yearGroup;
      const strandsList = focusStrands.join(', ');
      const currentWalt = objective.trim() || 'Not specified yet — propose a crisp child-friendly WALT.';

      // Strictly zero pupil PII: only year group, focus strands, WALT, and anonymised development notes
      const recentDevBullets =
        recentLogContext.notes.length > 0
          ? [
              '',
              'Recent Teacher Log areas to work on from the last few sessions (actively target these in the Warm-Up, Core Focus, or Stretch):',
              ...recentLogContext.notes.map((n) => `- ${n.text}`),
            ]
          : [];

      const prompt = [
        'You are an experienced Northern Ireland Primary Literacy Support teacher (NI CCEA Language & Literacy, GL Assessment PTE).',
        'Draft a practical, concise 30-minute small-group intervention lesson plan using ONLY these non-personal parameters:',
        `- Year Group: ${effectiveYear}`,
        `- Focus Strands: ${strandsList}`,
        `- WALT / Learning Objective: ${currentWalt}`,
        ...recentDevBullets,
        '',
        'Return ONLY valid JSON with these exact keys (no markdown commentary outside the JSON):',
        '{',
        '  "title": "Short session title (max 8 words)",',
        '  "objective": "Clear child-friendly WALT statement",',
        '  "warmUp": "Warm-Up Retrieval (5 mins): 2–3 concise sentences",',
        '  "coreFocus": "Core Lesson Focus (15 mins): 2–3 concise sentences with teacher modelling & guided task",',
        '  "stretchReasoning": "Stretch & Reasoning (10 mins): 2–3 concise sentences with reasoning or plenary check",',
        '  "resources": "Short comma-separated classroom resources list",',
        '  "teacherNotes": "One brief differentiation or pacing tip"',
        '}',
      ].join('\n');

      // Pass pupils into callGeminiSafely so any incidental name in a custom log note is strictly stripped before sending
      const rawResponse = await callGeminiSafely(prompt, pupils, apiKey);
      const draft = parseAiLessonPlanDraft(rawResponse);

      if (draft.title && !title.trim()) setTitle(draft.title);
      if (draft.objective && !objective.trim()) setObjective(draft.objective);
      if (draft.resources) setResources(draft.resources);
      if (draft.teacherNotes) {
        setNotes((prev) =>
          prev.trim() ? `${prev.trim()}\n${draft.teacherNotes}` : draft.teacherNotes ?? '',
        );
      }
      setPhaseOutlines({
        warmUp: draft.warmUp,
        coreFocus: draft.coreFocus,
        stretchReasoning: draft.stretchReasoning,
      });
      setShowOutlineFields(true);
      setSavedNotice('AI 3-part lesson draft ready — review and save.');
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Could not generate a lesson plan right now.',
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#166534]">
            NI CCEA Primary Language &amp; Literacy · 3-Phase Session Planner
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
            Lesson Planner
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Set your group focus, WALT, and practical prep notes here — then launch the
            full Spiral Question Bank straight onto the smartboard projector.
          </p>

          {/* Subtle pill showing recent Teacher Log development notes feeding into AI Planner */}
          {recentLogContext.notes.length > 0 && (
            <div className="mt-2.5 inline-flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={() => setShowLogFeedPreview((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-950 border border-amber-200 hover:bg-amber-100/80 transition-colors cursor-pointer"
              >
                <NotebookPen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>
                  Feeding in {recentLogContext.notes.length} recent Teacher Log{' '}
                  {recentLogContext.notes.length === 1 ? 'note' : 'notes'}
                </span>
                {showLogFeedPreview ? (
                  <ChevronUp className="w-3.5 h-3.5 text-amber-700" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-amber-700" />
                )}
              </button>

              {showLogFeedPreview && (
                <div className="rounded-xl bg-amber-50/70 border border-amber-200/90 p-3 max-w-xl space-y-1.5">
                  <p className="text-[11px] font-semibold text-amber-950">
                    Areas to work on from recent Teacher Log sessions (sent anonymised when generating AI plans):
                  </p>
                  <ul className="space-y-1">
                    {recentLogContext.notes.map((item) => (
                      <li
                        key={`${item.date}-${item.text}`}
                        className="flex items-start gap-1.5 text-xs text-slate-700"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span>
                          {item.text}{' '}
                          <span className="font-mono-tabular text-[11px] text-slate-400">
                            ({item.date})
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleGenerateAiPlan}
            disabled={isGeneratingAi}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#14532D] border border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isGeneratingAi ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isGeneratingAi ? 'Drafting Plan...' : 'Generate Lesson Plan (AI)'}
          </button>

          <button
            type="button"
            onClick={handleOpenProjectorClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors shadow-xs cursor-pointer"
          >
            <Presentation className="w-4 h-4" />
            Open Question Bank in Projector
          </button>
        </div>
      </div>

      {/* Optional Empty-Groups Helper Banner */}
      {groups.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#1E293B]">
                No support groups added yet in this workspace
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                You can still draft and project a P4–P7 lesson right away below, or set up
                groups in Baseline Check-in.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoToBaseline}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Go to Baseline Check-in
            </button>
            {!isDemoMode && (
              <button
                type="button"
                onClick={onLoadDemoMode}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                Try Demo Mode (P4–P7)
              </button>
            )}
          </div>
        </div>
      )}

      {/* AI Error / Missing Key Banner */}
      {aiError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-rose-800 text-xs sm:text-sm font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
          {!apiKey.trim() && (
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-rose-800 border border-rose-300 hover:bg-rose-100 transition-colors shrink-0 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Set API Key
            </button>
          )}
        </div>
      )}

      {/* Main 2-Column Teacher Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Column: Clean Uncluttered Lesson Plan Editor */}
        <form
          onSubmit={handleSaveSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
        >
          {/* Row 1: Group Selector + Date */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            {groups.length > 0 ? (
              <div className="sm:col-span-7">
                <label
                  htmlFor="planner-group"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Support Group
                </label>
                <select
                  id="planner-group"
                  value={activeGroup?.id ?? ''}
                  onChange={(e) => onSelectGroupId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-medium bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.yearGroup} · {g.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="sm:col-span-7">
                <label
                  htmlFor="planner-year"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Year Group
                </label>
                <select
                  id="planner-year"
                  value={yearGroup}
                  onChange={(e) => setYearGroup(e.target.value as YearGroup)}
                  className="w-full px-3.5 py-2.5 text-sm font-medium bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                >
                  {YEAR_GROUPS.map((yg) => (
                    <option key={yg} value={yg}>
                      {yg} Literacy Support
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-5">
              <label
                htmlFor="planner-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Lesson Date
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="planner-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                />
              </div>
            </div>
          </div>

          {/* Session Title */}
          <div>
            <label
              htmlFor="planner-title"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Session Title
            </label>
            <input
              id="planner-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Inference Clues & ough Vowel Patterns"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            />
          </div>

          {/* Focus Strands (Colour-coded interactive buttons for 5 CCEA Literacy strands) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-700">
                Focus Literacy Strands (NI CCEA)
              </span>
              <span className="text-[11px] text-slate-500">
                Select one or more strands for this session
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {LITERACY_STRANDS.map((strand) => {
                const selected = focusStrands.includes(strand.name);
                return (
                  <button
                    key={strand.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleFocusStrand(strand.name)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? `${strand.teacherSoftBg} ${strand.teacherText} ${strand.teacherBorder} ring-1 ring-inset ring-current/25 shadow-2xs`
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${strand.teacherDot}`}
                      aria-hidden="true"
                    />
                    <span>{strand.shortName}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* WALT / Learning Objective */}
          <div>
            <label
              htmlFor="planner-walt"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              WALT / Learning Objective
            </label>
            <textarea
              id="planner-walt"
              rows={2}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="We Are Learning To use character action clues to explain feelings and justify answers with text evidence."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534] leading-relaxed"
            />
          </div>

          {/* Optional 3-Part Lesson Plan Outline (populated by AI or toggled open by teacher) */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                3-Part Session Outline (Optional)
              </span>
              <button
                type="button"
                onClick={() => setShowOutlineFields((prev) => !prev)}
                className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
              >
                {showOutlineFields ? 'Hide outline fields' : 'Add / edit 3-part outline'}
              </button>
            </div>

            {showOutlineFields && (
              <div className="grid grid-cols-1 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="outline-warmup"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    1. Warm-Up Retrieval
                  </label>
                  <textarea
                    id="outline-warmup"
                    rows={2}
                    value={phaseOutlines.warmUp}
                    onChange={(e) =>
                      setPhaseOutlines((prev) => ({
                        ...prev,
                        warmUp: e.target.value,
                      }))
                    }
                    placeholder="5-minute HFW flash, phonics recap, or oral vocabulary starter..."
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="outline-core"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    2. Core Lesson Focus
                  </label>
                  <textarea
                    id="outline-core"
                    rows={2}
                    value={phaseOutlines.coreFocus}
                    onChange={(e) =>
                      setPhaseOutlines((prev) => ({
                        ...prev,
                        coreFocus: e.target.value,
                      }))
                    }
                    placeholder="Teacher modelling, shared text practice, and guided partner task..."
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="outline-stretch"
                    className="block text-[11px] font-semibold text-slate-600 mb-1"
                  >
                    3. Stretch &amp; Reasoning
                  </label>
                  <textarea
                    id="outline-stretch"
                    rows={2}
                    value={phaseOutlines.stretchReasoning}
                    onChange={(e) =>
                      setPhaseOutlines((prev) => ({
                        ...prev,
                        stretchReasoning: e.target.value,
                      }))
                    }
                    placeholder="Independent reasoning challenge, editing check, or plenary reflection..."
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Teacher Notes & Resources */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="planner-notes"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Teacher Notes
              </label>
              <textarea
                id="planner-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Pacing reminders, scaffolding prompts, or key misconceptions to watch for..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              />
            </div>

            <div>
              <label
                htmlFor="planner-resources"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Resources Needed
              </label>
              <textarea
                id="planner-resources"
                rows={3}
                value={resources}
                onChange={(e) => setResources(e.target.value)}
                placeholder="Mini whiteboards, highlighters, Green band books, HFW flashcards..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              />
            </div>
          </div>

          {/* Form Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              {savedNotice ? (
                <span className="font-semibold text-[#166534]">{savedNotice}</span>
              ) : (
                <span>
                  Saved locally ({isDemoMode ? 'Demo sandbox' : 'Real workspace'}) · AI
                  prompts never include pupil names.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save Plan
              </button>
              <button
                type="button"
                onClick={handleOpenProjectorClick}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
              >
                <Presentation className="w-4 h-4" />
                Open Question Bank in Projector
              </button>
            </div>
          </div>
        </form>

        {/* Right Column: Saved Plans for Selected Group + Quick Projector Launch */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-display text-base font-bold text-[#1E293B]">
                  Saved Plans
                </h3>
                <p className="text-xs text-slate-500">
                  {activeGroup
                    ? `${activeGroup.yearGroup} · ${activeGroup.name}`
                    : 'All saved plans'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => startFreshPlanForGroup(activeGroup)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-[#14532D] border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Plan
              </button>
            </div>

            {groupPlans.length === 0 ? (
              <div className="py-6 text-center space-y-1.5">
                <BookOpen className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="text-xs font-medium text-slate-600">
                  No saved plans for this group yet
                </p>
                <p className="text-[11px] text-slate-400">
                  Fill in the WALT or click Generate Lesson Plan (AI) to create your first
                  plan.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {groupPlans.map((plan) => {
                  const isActive = editingPlanId === plan.id;
                  const strandDef = getStrandDefinition(plan.primaryStrand);
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-xl border p-3.5 transition-colors ${
                        isActive
                          ? 'bg-emerald-50/50 border-emerald-300'
                          : 'bg-slate-50/60 border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => loadPlanIntoEditor(plan)}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span className="font-mono-tabular">{plan.date}</span>
                          <span className={`font-semibold ${strandDef.teacherText}`}>
                            {strandDef.shortName}
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#1E293B] line-clamp-1">
                          {plan.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                          {plan.objective}
                        </p>
                      </button>

                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            loadPlanIntoEditor(plan);
                            onOpenInProjector(plan);
                          }}
                          className="text-xs font-semibold text-[#14532D] hover:underline cursor-pointer"
                        >
                          Project on Smartboard
                        </button>

                        {confirmDeleteId === plan.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeletePlan(plan.id);
                                if (editingPlanId === plan.id) {
                                  startFreshPlanForGroup(activeGroup);
                                }
                                setConfirmDeleteId(null);
                              }}
                              className="text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="text-[11px] text-slate-500 hover:text-slate-700 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(plan.id)}
                            aria-label={`Delete ${plan.title}`}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quiet Smartboard Handoff Summary */}
          <div className="bg-emerald-950 text-emerald-50 rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold text-emerald-300">
              Ready for Teaching
            </p>
            <h3 className="font-display text-lg font-bold leading-snug">
              24-Item Spiral Question Bank Ready
            </h3>
            <p className="text-xs text-emerald-100/85 leading-relaxed">
              The Lesson Projector automatically pairs this group’s WALT with Warm-Up
              Retrieval, Core Lesson Focus, and Stretch &amp; Reasoning activities, a
              classroom timer, and one-tap answer reveals.
            </p>
            <button
              type="button"
              onClick={handleOpenProjectorClick}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#14532D] hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              <Presentation className="w-4 h-4" />
              Open Question Bank in Projector
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
