import { FormEvent, useMemo, useState } from 'react';
import {
  CalendarDays,
  Check,
  NotebookPen,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  Group,
  LITERACY_STRANDS,
  LiteracyStrandName,
  Pupil,
  TeacherLogEntry,
  getStrandDefinition,
} from '../types/literacy';

interface TeacherLogProps {
  groups: Group[];
  pupils: Pupil[];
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
  const [selectedStrands, setSelectedStrands] = useState<LiteracyStrandName[]>([
    'Reading: Comprehension & Inference',
  ]);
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

  const toggleStrand = (strand: LiteracyStrandName) => {
    setSelectedStrands((prev) => {
      if (prev.includes(strand)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== strand);
      }
      return [...prev, strand];
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setDate(getTodayIso());
    setGroupId(groups[0]?.id ?? 'general');
    setPupilId('');
    setSelectedStrands(['Reading: Comprehension & Inference']);
    setSummary('');
    setNextSteps('');
    setFormError(null);
  };

  const startEditing = (entry: TeacherLogEntry) => {
    setEditingId(entry.id);
    setDate(entry.date);
    setGroupId(entry.groupId);
    setPupilId(entry.pupilIds[0] ?? '');
    setSelectedStrands(
      entry.strands && entry.strands.length > 0
        ? entry.strands
        : [entry.strand],
    );
    setSummary(entry.summary);
    setNextSteps(entry.nextSteps);
    setFormError(null);
    setConfirmDeleteId(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanSummary = summary.trim();
    if (!cleanSummary) {
      setFormError('Please enter a brief session observation note.');
      return;
    }

    const entry: TeacherLogEntry = {
      id: editingId ?? `log-${Date.now()}`,
      date: date || getTodayIso(),
      groupId: effectiveFormGroupId,
      pupilIds: pupilId ? [pupilId] : [],
      strand: selectedStrands[0] ?? 'Reading: Comprehension & Inference',
      strands: [...selectedStrands],
      summary: cleanSummary,
      nextSteps: nextSteps.trim(),
    };

    onSaveLog(entry);
    resetForm();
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
        return (
          entry.summary.toLowerCase().includes(q) ||
          entry.nextSteps.toLowerCase().includes(q) ||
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
          Intervention Evidence Trail · Local School Storage
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
          Teacher Log
        </h2>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Record concise dated session observations, misconceptions, and next teaching
          steps for groups or individual pupils.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Observation Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="log-date"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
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
                className="block text-xs font-semibold text-slate-700 mb-1.5"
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

          <div>
            <label
              htmlFor="log-pupil"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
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
            <span className="block text-xs font-semibold text-slate-700 mb-2">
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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

          <div>
            <label
              htmlFor="log-summary"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Session Observation Note
            </label>
            <textarea
              id="log-summary"
              rows={3}
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                setFormError(null);
              }}
              placeholder="What went well, key breakthroughs, or misconceptions noticed..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            />
          </div>

          <div>
            <label
              htmlFor="log-next-steps"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Next Steps
            </label>
            <textarea
              id="log-next-steps"
              rows={2}
              value={nextSteps}
              onChange={(e) => setNextSteps(e.target.value)}
              placeholder="Follow-up target for the next session or warm-up..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            />
          </div>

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
              </>
            )}
          </button>
        </form>

        {/* Right Column: Filterable Chronological Feed */}
        <section className="lg:col-span-7 space-y-4">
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
                placeholder="Search notes..."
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
                  ? 'Use the form on the left after a small-group session to keep a quick intervention trail.'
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
                      <div className="space-y-1">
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
                              className="px-2 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 cursor-pointer"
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

                    <p className="text-sm text-[#1E293B] leading-relaxed whitespace-pre-wrap">
                      {entry.summary}
                    </p>

                    {entry.nextSteps && (
                      <div className="pt-2.5 border-t border-slate-100 text-xs text-slate-600">
                        <span className="font-semibold text-[#166534]">
                          Next steps:{' '}
                        </span>
                        {entry.nextSteps}
                      </div>
                    )}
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
