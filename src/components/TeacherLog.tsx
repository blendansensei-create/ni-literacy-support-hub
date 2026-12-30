import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Check,
  FileBarChart2,
  NotebookPen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import { getLessonQuickComments } from '../data/lessonComments';
import {
  Group,
  LITERACY_STRANDS,
  LessonPlan,
  LiteracyStrandName,
  Pupil,
  TeacherLogEntry,
  getStrandDefinition,
} from '../types/literacy';

interface TeacherLogProps {
  groups: Group[];
  pupils: Pupil[];
  lessonPlans: LessonPlan[];
  teacherLogs: TeacherLogEntry[];
  isDemoMode: boolean;
  onSaveLog: (entry: TeacherLogEntry) => void;
  onDeleteLog: (id: string) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function TeacherLog({
  groups,
  pupils,
  lessonPlans,
  teacherLogs,
  isDemoMode,
  onSaveLog,
  onDeleteLog,
}: TeacherLogProps) {
  // Editor form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(getTodayIso());
  const [groupId, setGroupId] = useState<string>(groups[0]?.id ?? 'general');
  const [pupilId, setPupilId] = useState<string>('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');
  const [selectedStrands, setSelectedStrands] = useState<LiteracyStrandName[]>(
    () =>
      groups[0]?.focusStrands.length
        ? [groups[0].focusStrands[0]]
        : ['Reading: Comprehension & Inference'],
  );
  const [positiveComments, setPositiveComments] = useState<string[]>([]);
  const [developmentComments, setDevelopmentComments] = useState<string[]>([]);
  const [includeInTermReport, setIncludeInTermReport] = useState<boolean>(true);
  const [chipRefreshSeed, setChipRefreshSeed] = useState<number>(0);

  // Quick custom comment input
  const [customCommentText, setCustomCommentText] = useState('');
  const [customCommentType, setCustomCommentType] = useState<
    'positive' | 'development'
  >('positive');

  const [summary, setSummary] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Feed filter state
  const [filterGroupId, setFilterGroupId] = useState<string>('all');
  const [filterStrand, setFilterStrand] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const pupilMap = useMemo(() => {
    const map = new Map<string, Pupil>();
    for (const p of pupils) map.set(p.id, p);
    return map;
  }, [pupils]);

  const effectiveFormGroupId =
    groups.length > 0 && groupMap.has(groupId)
      ? groupId
      : groups[0]?.id ?? 'general';

  const groupPupils = useMemo(() => {
    if (effectiveFormGroupId === 'general') return pupils;
    return pupils.filter((p) => p.groupId === effectiveFormGroupId);
  }, [pupils, effectiveFormGroupId]);

  // Saved lessons for the active group (newest first)
  const groupLessons = useMemo(() => {
    return [...lessonPlans]
      .filter((lp) =>
        effectiveFormGroupId === 'general'
          ? true
          : lp.groupId === effectiveFormGroupId,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [lessonPlans, effectiveFormGroupId]);

  // Automatically pick a matching lesson for the selected group/date when not editing
  useEffect(() => {
    if (editingId) return;
    const exactDateMatch = groupLessons.find((lp) => lp.date === date);
    const chosen = exactDateMatch ?? groupLessons[0] ?? null;
    if (chosen) {
      setSelectedLessonId(chosen.id);
      const lessonStrands =
        chosen.focusStrands && chosen.focusStrands.length > 0
          ? chosen.focusStrands
          : [chosen.primaryStrand];
      setSelectedStrands(lessonStrands);
    } else {
      setSelectedLessonId('');
      const grp = groupMap.get(effectiveFormGroupId);
      if (grp && grp.focusStrands.length > 0) {
        setSelectedStrands([grp.focusStrands[0]]);
      }
    }
    setChipRefreshSeed(0);
    // Intentionally sync on group or date change when creating a new log
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveFormGroupId, date, isDemoMode]);

  const activeLessonPlan = useMemo(
    () => groupLessons.find((lp) => lp.id === selectedLessonId) ?? null,
    [groupLessons, selectedLessonId],
  );

  // Lesson & strand-specific clickable quick comment chips (100% offline)
  const suggestedChips = useMemo(
    () =>
      getLessonQuickComments(
        selectedStrands,
        activeLessonPlan,
        chipRefreshSeed,
      ),
    [selectedStrands, activeLessonPlan, chipRefreshSeed],
  );

  // Combine suggested chips with any already-selected custom or previously toggled chips
  const displayPositiveChips = useMemo(() => {
    const combined = [...suggestedChips.positive];
    for (const item of positiveComments) {
      if (!combined.includes(item)) combined.push(item);
    }
    return combined;
  }, [suggestedChips.positive, positiveComments]);

  const displayDevelopmentChips = useMemo(() => {
    const combined = [...suggestedChips.development];
    for (const item of developmentComments) {
      if (!combined.includes(item)) combined.push(item);
    }
    return combined;
  }, [suggestedChips.development, developmentComments]);

  const toggleStrand = (strand: LiteracyStrandName) => {
    setSelectedStrands((prev) => {
      if (prev.includes(strand)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== strand);
      }
      return [...prev, strand];
    });
  };

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    const chosen = groupLessons.find((lp) => lp.id === lessonId);
    if (chosen) {
      const lessonStrands =
        chosen.focusStrands && chosen.focusStrands.length > 0
          ? chosen.focusStrands
          : [chosen.primaryStrand];
      setSelectedStrands(lessonStrands);
    }
    setChipRefreshSeed(0);
  };

  const togglePositiveChip = (text: string) => {
    setFormError(null);
    setPositiveComments((prev) =>
      prev.includes(text) ? prev.filter((item) => item !== text) : [...prev, text],
    );
  };

  const toggleDevelopmentChip = (text: string) => {
    setFormError(null);
    setDevelopmentComments((prev) =>
      prev.includes(text) ? prev.filter((item) => item !== text) : [...prev, text],
    );
  };

  const handleAddCustomComment = () => {
    const cleaned = customCommentText.trim();
    if (!cleaned) return;
    setFormError(null);
    if (customCommentType === 'positive') {
      setPositiveComments((prev) =>
        prev.includes(cleaned) ? prev : [...prev, cleaned],
      );
    } else {
      setDevelopmentComments((prev) =>
        prev.includes(cleaned) ? prev : [...prev, cleaned],
      );
    }
    setCustomCommentText('');
  };

  const resetForm = () => {
    setEditingId(null);
    setDate(getTodayIso());
    setGroupId(groups[0]?.id ?? 'general');
    setPupilId('');
    setPositiveComments([]);
    setDevelopmentComments([]);
    setIncludeInTermReport(true);
    setCustomCommentText('');
    setChipRefreshSeed(0);
    setSummary('');
    setNextSteps('');
    setFormError(null);
  };

  const startEditing = (entry: TeacherLogEntry) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setGroupId(entry.groupId);
    setPupilId(entry.pupilIds[0] ?? '');
    setSelectedLessonId(entry.lessonPlanId ?? '');
    setSelectedStrands(
      entry.strands && entry.strands.length > 0
        ? entry.strands
        : [entry.strand],
    );
    setPositiveComments(entry.positiveComments ?? []);
    setDevelopmentComments(entry.developmentComments ?? []);
    setIncludeInTermReport(entry.includeInTermReport !== false);
    setCustomCommentText('');
    setSummary(entry.summary);
    setNextSteps(entry.nextSteps);
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanSummary = summary.trim();
    const hasChips =
      positiveComments.length > 0 || developmentComments.length > 0;

    if (!cleanSummary && !hasChips) {
      setFormError(
        'Tap at least one quick comment chip or enter a brief session observation note.',
      );
      return;
    }

    const entry: TeacherLogEntry = {
      id: editingId ?? `log-${Date.now()}`,
      date: date || getTodayIso(),
      groupId: effectiveFormGroupId,
      pupilIds: pupilId ? [pupilId] : [],
      strand: selectedStrands[0] ?? 'Reading: Comprehension & Inference',
      strands: [...selectedStrands],
      lessonPlanId: activeLessonPlan?.id,
      lessonTitle: activeLessonPlan?.title,
      positiveComments: [...positiveComments],
      developmentComments: [...developmentComments],
      includeInTermReport,
      summary: cleanSummary,
      nextSteps: nextSteps.trim(),
    };

    onSaveLog(entry);
    resetForm();
  };

  const handleToggleIncludeInReport = (entry: TeacherLogEntry) => {
    const currentlyIncluded = entry.includeInTermReport !== false;
    onSaveLog({
      ...entry,
      includeInTermReport: !currentlyIncluded,
    });
  };

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...teacherLogs]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((entry) => {
        if (filterGroupId !== 'all' && entry.groupId !== filterGroupId) {
          return false;
        }
        const entryStrands =
          entry.strands && entry.strands.length > 0
            ? entry.strands
            : [entry.strand];
        if (
          filterStrand !== 'all' &&
          !entryStrands.includes(filterStrand as LiteracyStrandName)
        ) {
          return false;
        }
        if (!q) return true;
        const grpName = groupMap.get(entry.groupId)?.name.toLowerCase() ?? '';
        const pupilNames = entry.pupilIds
          .map((id) => {
            const p = pupilMap.get(id);
            return p ? `${p.name} ${p.code}`.toLowerCase() : '';
          })
          .join(' ');
        const posText = (entry.positiveComments ?? []).join(' ').toLowerCase();
        const devText = (entry.developmentComments ?? []).join(' ').toLowerCase();
        return (
          entry.summary.toLowerCase().includes(q) ||
          entry.nextSteps.toLowerCase().includes(q) ||
          (entry.lessonTitle?.toLowerCase().includes(q) ?? false) ||
          posText.includes(q) ||
          devText.includes(q) ||
          grpName.includes(q) ||
          pupilNames.includes(q) ||
          entryStrands.some((s) => s.toLowerCase().includes(q))
        );
      });
  }, [teacherLogs, filterGroupId, filterStrand, searchQuery, groupMap, pupilMap]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold text-[#166534]">
          Intervention Evidence Trail · Feeds Term Reports &amp; AI Planner
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
          Teacher Log
        </h2>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Tap lesson-specific strengths and next-step chips after each session.
          Selected comments automatically inform Term Reports and guide the next
          AI lesson plan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Observation Form with Lesson-Specific Quick Comment Chips */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                {editingId ? 'Edit Observation' : 'Log Session Observation'}
              </h3>
              <p className="text-xs text-slate-500">
                Saved to {isDemoMode ? 'Demo sandbox' : 'Real workspace'}
              </p>
            </div>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              {formError}
            </div>
          )}

          {/* Row 1: Date + Group */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="log-date"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Date
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="log-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono-tabular bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="log-group"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Group
              </label>
              <select
                id="log-group"
                value={effectiveFormGroupId}
                onChange={(e) => {
                  setGroupId(e.target.value);
                  setPupilId('');
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              >
                {groups.length === 0 ? (
                  <option value="general">General Literacy Support</option>
                ) : (
                  groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.yearGroup} · {g.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Row 2: Pupil + Optional Linked Lesson */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="log-pupil"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Pupil (Optional)
              </label>
              <select
                id="log-pupil"
                value={pupilId}
                onChange={(e) => setPupilId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              >
                <option value="">Whole group observation</option>
                {groupPupils.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="log-lesson"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Lesson Taught (Tailors Chips)
              </label>
              <select
                id="log-lesson"
                value={selectedLessonId}
                onChange={(e) => handleSelectLesson(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              >
                <option value="">Strand-based chips only</option>
                {groupLessons.map((lp) => (
                  <option key={lp.id} value={lp.id}>
                    {lp.date} · {lp.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Focus Strands */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Focus Strands
            </span>
            <div className="flex flex-wrap gap-1.5">
              {LITERACY_STRANDS.map((strand) => {
                const active = selectedStrands.includes(strand.name);
                return (
                  <button
                    key={strand.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleStrand(strand.name)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? `${strand.teacherSoftBg} ${strand.teacherText} ${strand.teacherBorder} ring-1 ring-inset ring-current/20`
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${strand.teacherDot}`}
                      aria-hidden="true"
                    />
                    {strand.shortName}
                    {active && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* =============================================================== */}
          {/* LESSON-SPECIFIC CLICKABLE QUICK COMMENTS                        */}
          {/* =============================================================== */}
          <div className="rounded-2xl bg-slate-50/80 border border-slate-200/90 p-3.5 sm:p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1E293B]">
                  Quick Lesson Comments
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {activeLessonPlan
                    ? `Matched to: ${activeLessonPlan.title}`
                    : `Matched to: ${selectedStrands
                        .map((s) => getStrandDefinition(s).shortName)
                        .join(' + ')}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChipRefreshSeed((prev) => prev + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 hover:border-emerald-300 hover:text-[#14532D] transition-colors shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Refresh Lesson Chips
              </button>
            </div>

            {/* Positive / Strengths Chips */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#14532D]">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  Positive / Strengths
                </span>
                {positiveComments.length > 0 && (
                  <span className="text-[11px] font-mono-tabular font-semibold text-[#166534]">
                    {positiveComments.length} selected
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {displayPositiveChips.map((chip) => {
                  const selected = positiveComments.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => togglePositiveChip(chip)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-left border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#14532D] text-white border-[#14532D] shadow-2xs'
                          : 'bg-emerald-50/70 text-emerald-950 border-emerald-200 hover:bg-emerald-100/80'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 shrink-0" />}
                      <span>{chip}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Next-Step / Areas to Work On Chips */}
            <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Next Steps / Areas to Work On
                </span>
                {developmentComments.length > 0 && (
                  <span className="text-[11px] font-mono-tabular font-semibold text-rose-700">
                    {developmentComments.length} selected
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {displayDevelopmentChips.map((chip) => {
                  const selected = developmentComments.includes(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleDevelopmentChip(chip)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-left border transition-all cursor-pointer ${
                        selected
                          ? 'bg-rose-700 text-white border-rose-700 shadow-2xs'
                          : 'bg-amber-50/80 text-amber-950 border-amber-200 hover:bg-amber-100/80'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 shrink-0" />}
                      <span>{chip}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compact Add Custom Comment Box */}
            <div className="pt-2.5 border-t border-slate-200/70 space-y-1.5">
              <span className="block text-[11px] font-semibold text-slate-600">
                Add Custom One-Off Comment
              </span>
              <div className="flex flex-col sm:flex-row gap-1.5">
                <div className="inline-flex p-0.5 rounded-lg bg-white border border-slate-200 shrink-0 self-start">
                  <button
                    type="button"
                    onClick={() => setCustomCommentType('positive')}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      customCommentType === 'positive'
                        ? 'bg-emerald-100 text-[#14532D]'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Strength
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomCommentType('development')}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      customCommentType === 'development'
                        ? 'bg-amber-100 text-amber-950'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Next Step
                  </button>
                </div>

                <div className="flex flex-1 gap-1.5 min-w-0">
                  <input
                    type="text"
                    value={customCommentText}
                    onChange={(e) => setCustomCommentText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomComment();
                      }
                    }}
                    placeholder={
                      customCommentType === 'positive'
                        ? 'Type custom strength chip...'
                        : 'Type custom next-step chip...'
                    }
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomComment}
                    disabled={!customCommentText.trim()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Optional Free-Text Session Observation Note */}
          <div>
            <label
              htmlFor="log-summary"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Session Observation Note{' '}
              <span className="font-normal text-slate-400">
                (optional if quick chips are selected)
              </span>
            </label>
            <textarea
              id="log-summary"
              rows={2}
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                setFormError(null);
              }}
              placeholder="Add any extra context, book title, or breakthroughs noticed..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            />
          </div>

          <div>
            <label
              htmlFor="log-next-steps"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Additional Follow-Up Note{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="log-next-steps"
              rows={2}
              value={nextSteps}
              onChange={(e) => setNextSteps(e.target.value)}
              placeholder="Follow-up target for the next session or warm-up..."
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            />
          </div>

          {/* Include in Term Report Toggle */}
          <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 cursor-pointer">
            <div className="flex items-center gap-2 min-w-0">
              <FileBarChart2 className="w-4 h-4 text-[#166534] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1E293B]">
                  Include in Term Report
                </p>
                <p className="text-[11px] text-slate-500">
                  Pulls these strength &amp; next-step chips into the pupil’s Term
                  Report draft
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={includeInTermReport}
              onChange={(e) => setIncludeInTermReport(e.target.checked)}
              className="w-4 h-4 rounded accent-[#14532D] cursor-pointer shrink-0"
            />
          </label>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
          >
            {editingId ? (
              <>
                <Check className="w-4 h-4" />
                Update Observation
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Save Observation
                {positiveComments.length + developmentComments.length > 0 && (
                  <span className="text-xs font-mono-tabular bg-white/20 px-2 py-0.5 rounded-md">
                    {positiveComments.length + developmentComments.length} chips
                  </span>
                )}
              </>
            )}
          </button>
        </form>

        {/* Right Column: Filterable Chronological Feed */}
        <section className="lg:col-span-6 space-y-4">
          {/* Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              aria-label="Filter observations by group"
              value={filterGroupId}
              onChange={(e) => setFilterGroupId(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            >
              <option value="all">All Groups ({teacherLogs.length})</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.yearGroup} · {g.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter observations by strand"
              value={filterStrand}
              onChange={(e) => setFilterStrand(e.target.value)}
              className="px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            >
              <option value="all">All Literacy Strands</option>
              {LITERACY_STRANDS.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.shortName}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes or chips..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Chronological Observations List */}
          {filteredLogs.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
              <NotebookPen className="w-8 h-8 text-slate-300 mx-auto" />
              <h3 className="font-display text-base font-bold text-[#1E293B]">
                {teacherLogs.length === 0
                  ? 'No teacher observations logged yet'
                  : 'No matching observations found'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {teacherLogs.length === 0
                  ? 'Tap quick comments on the left after a small-group session to keep a fast intervention trail.'
                  : 'Try clearing one of your group, strand, or search filters.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((entry) => {
                const grp = groupMap.get(entry.groupId);
                const taggedPupils = entry.pupilIds
                  .map((id) => pupilMap.get(id))
                  .filter((p): p is Pupil => Boolean(p));
                const entryStrands =
                  entry.strands && entry.strands.length > 0
                    ? entry.strands
                    : [entry.strand];
                const posList = entry.positiveComments ?? [];
                const devList = entry.developmentComments ?? [];
                const isIncluded = entry.includeInTermReport !== false;

                return (
                  <article
                    key={entry.id}
                    className={`bg-white border rounded-2xl p-5 space-y-3 transition-colors ${
                      editingId === entry.id
                        ? 'border-emerald-400 ring-1 ring-emerald-300/60'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono-tabular font-semibold text-slate-700">
                            {entry.date}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#14532D]">
                            {grp
                              ? `${grp.yearGroup} · ${grp.name}`
                              : 'General Support'}
                          </span>
                          {taggedPupils.length > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-slate-700">
                                {taggedPupils
                                  .map((p) => `${p.name} (${p.code})`)
                                  .join(', ')}
                              </span>
                            </>
                          )}
                        </div>

                        {entry.lessonTitle && (
                          <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                            <BookOpen className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{entry.lessonTitle}</span>
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {entryStrands.map((strandName) => {
                            const sDef = getStrandDefinition(strandName);
                            return (
                              <span
                                key={strandName}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${sDef.teacherSoftBg} ${sDef.teacherText} ${sDef.teacherBorder}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${sDef.teacherDot}`}
                                  aria-hidden="true"
                                />
                                {sDef.shortName}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditing(entry)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#14532D] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        {confirmDeleteId === entry.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteLog(entry.id);
                                if (editingId === entry.id) resetForm();
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 cursor-pointer"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            aria-label="Delete observation"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Selected Positive & Development Comment Chips */}
                    {(posList.length > 0 || devList.length > 0) && (
                      <div className="space-y-2 pt-1">
                        {posList.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {posList.map((comment) => (
                              <span
                                key={comment}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#14532D] border border-emerald-200"
                              >
                                <ThumbsUp className="w-3 h-3 shrink-0" />
                                {comment}
                              </span>
                            ))}
                          </div>
                        )}
                        {devList.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {devList.map((comment) => (
                              <span
                                key={comment}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-950 border border-amber-200"
                              >
                                <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                                {comment}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {entry.summary && (
                      <p className="text-sm text-[#1E293B] leading-relaxed whitespace-pre-wrap">
                        {entry.summary}
                      </p>
                    )}

                    {entry.nextSteps && (
                      <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                        <span className="font-semibold text-[#166534]">
                          Next steps:{' '}
                        </span>
                        {entry.nextSteps}
                      </div>
                    )}

                    {/* Term Report Inclusion Toggle Footer */}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isIncluded}
                        onClick={() => handleToggleIncludeInReport(entry)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isIncluded
                            ? 'bg-emerald-50 text-[#14532D] border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <FileBarChart2 className="w-3.5 h-3.5" />
                        <span>
                          Include in Term Report: {isIncluded ? 'ON' : 'OFF'}
                        </span>
                      </button>

                      {devList.length > 0 && (
                        <span className="text-[11px] text-slate-400">
                          Feeds AI Planner
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
