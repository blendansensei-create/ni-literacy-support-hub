import { useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { getBookBand } from '../data/bookBands';
import {
  Group,
  Pupil,
  RunningRecordEntry,
  getStrandDefinition,
} from '../types/literacy';

interface ProgressProps {
  groups: Group[];
  pupils: Pupil[];
  runningRecords: RunningRecordEntry[];
  isDemoMode: boolean;
  onGoToBaseline: () => void;
  onLoadDemoMode: () => void;
}

function getHfwCounts(pupil: Pupil): {
  mastered: number;
  recognises: number;
  learning: number;
} {
  const values = Object.values(pupil.hfwProgress ?? {});
  return {
    mastered: values.filter((v) => v === 'mastered').length,
    recognises: values.filter((v) => v === 'recognises').length,
    learning: values.filter((v) => v === 'learning').length,
  };
}

function getConfidenceSummary(pupil: Pupil): {
  label: string;
  date: string;
  tone: 'emerald' | 'amber' | 'rose';
} | null {
  if (!pupil.checkIns || pupil.checkIns.length === 0) return null;
  const sorted = [...pupil.checkIns].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const latest = sorted[0];
  const label =
    latest.confidenceLabel ??
    (latest.confidence >= 4
      ? 'Feeling Confident'
      : latest.confidence >= 3
        ? 'Getting There'
        : 'Still Learning');
  const tone =
    label === 'Feeling Confident'
      ? 'emerald'
      : label === 'Getting There'
        ? 'amber'
        : 'rose';
  return { label, date: latest.date, tone };
}

export function Progress({
  groups,
  pupils,
  runningRecords,
  isDemoMode,
  onGoToBaseline,
  onLoadDemoMode,
}: ProgressProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  const effectiveGroupId =
    selectedGroupId === 'all' || groupMap.has(selectedGroupId)
      ? selectedGroupId
      : 'all';

  const groupPupils = useMemo(() => {
    if (effectiveGroupId === 'all') return pupils;
    return pupils.filter((p) => p.groupId === effectiveGroupId);
  }, [pupils, effectiveGroupId]);

  const filteredPupils = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groupPupils;
    return groupPupils.filter((pupil) => {
      const grp = groupMap.get(pupil.groupId);
      return (
        pupil.name.toLowerCase().includes(q) ||
        pupil.code.toLowerCase().includes(q) ||
        (grp?.name.toLowerCase().includes(q) ?? false) ||
        pupil.weakStrands.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [groupPupils, searchQuery, groupMap]);

  // Latest Running Record per pupil
  const latestRecordByPupilId = useMemo(() => {
    const map = new Map<string, RunningRecordEntry>();
    const sorted = [...runningRecords].sort((a, b) =>
      b.date.localeCompare(a.date),
    );
    for (const rec of sorted) {
      if (rec.pupilId && !map.has(rec.pupilId)) {
        map.set(rec.pupilId, rec);
      }
    }
    return map;
  }, [runningRecords]);

  // Pupil counts per group for filter buttons
  const pupilCountByGroup = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of pupils) {
      counts.set(p.groupId, (counts.get(p.groupId) ?? 0) + 1);
    }
    return counts;
  }, [pupils]);

  // Live summary metrics for the selected group
  const summary = useMemo(() => {
    const total = groupPupils.length;
    const avgSas =
      total > 0
        ? Math.round(
            (groupPupils.reduce((acc, p) => acc + p.sas, 0) / total) * 10,
          ) / 10
        : null;
    const targetedCount = groupPupils.filter(
      (p) => p.tier === 'targeted',
    ).length;
    const potentialCount = total - targetedCount;
    const targetedPct = total > 0 ? Math.round((targetedCount / total) * 100) : 0;
    const potentialPct = total > 0 ? 100 - targetedPct : 0;

    const pupilIdSet = new Set(groupPupils.map((p) => p.id));
    const groupRunningRecordsCount =
      effectiveGroupId === 'all'
        ? runningRecords.length
        : runningRecords.filter((r) => r.pupilId && pupilIdSet.has(r.pupilId))
            .length;

    const totalHfwMastered = groupPupils.reduce(
      (sum, p) => sum + getHfwCounts(p).mastered,
      0,
    );

    return {
      total,
      avgSas,
      targetedCount,
      potentialCount,
      targetedPct,
      potentialPct,
      groupRunningRecordsCount,
      totalHfwMastered,
    };
  }, [groupPupils, runningRecords, effectiveGroupId]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#166534]">
            Intervention Impact Overview · GL Assessment PTE &amp; NI CCEA
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
            Progress Tracker
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Monitor PTE baselines, High-Frequency Word mastery, latest Running Record
            bands, and pupil check-in confidence in one clear view.
          </p>
        </div>
      </div>

      {/* Group Filter Pills + Search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedGroupId('all')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                effectiveGroupId === 'all'
                  ? 'bg-[#14532D] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
              }`}
            >
              <span>All Groups</span>
              <span
                className={`font-mono-tabular ${
                  effectiveGroupId === 'all' ? 'text-emerald-200' : 'text-slate-500'
                }`}
              >
                ({pupils.length})
              </span>
            </button>

            {groups.map((group) => {
              const active = effectiveGroupId === group.id;
              const count = pupilCountByGroup.get(group.id) ?? 0;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                  }`}
                >
                  <span>{group.name}</span>
                  <span
                    className={`font-mono-tabular ${
                      active ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {pupils.length > 0 && (
            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter pupil or strand..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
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
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 font-mono-tabular">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3.5">
            <p className="text-xs font-sans font-medium text-slate-500">
              Average SAS
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
              {summary.avgSas !== null ? summary.avgSas.toFixed(1) : '—'}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-slate-500">
              Across {summary.total} {summary.total === 1 ? 'pupil' : 'pupils'}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3.5">
            <p className="text-xs font-sans font-medium text-slate-500">
              Targeted vs. Below Potential
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
              {summary.total > 0
                ? `${summary.targetedPct}% / ${summary.potentialPct}%`
                : '—'}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-slate-500">
              {summary.targetedCount} targeted · {summary.potentialCount} potential
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/50 border border-emerald-200/70 px-4 py-3.5">
            <p className="text-xs font-sans font-medium text-[#14532D]">
              Running Records Logged
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#14532D]">
              {summary.groupRunningRecordsCount}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-[#166534]/80">
              UK Book Band checks recorded
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3.5">
            <p className="text-xs font-sans font-medium text-slate-500">
              HFW Words Mastered
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
              {summary.totalHfwMastered}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-slate-500">
              {summary.total > 0
                ? `Avg ${(summary.totalHfwMastered / summary.total).toFixed(1)} per pupil`
                : 'EA NI 300-word bank'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Tracking Table or Empty State */}
      {pupils.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center mx-auto">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-[#1E293B]">
            No pupil progress data yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Add pupils in Baseline Check-in or explore Demo Mode to see longitudinal HFW
            mastery, Running Record accuracy, and Kiosk confidence tracking.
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
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
            <h3 className="font-display text-base font-bold text-[#1E293B]">
              Pupil Progress Matrix
            </h3>
            <span className="text-xs text-slate-500 font-mono-tabular">
              Showing {filteredPupils.length} of {groupPupils.length}{' '}
              {groupPupils.length === 1 ? 'pupil' : 'pupils'}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Pupil &amp; Code</th>
                  <th className="py-3 px-3 whitespace-nowrap text-right">PTE SAS</th>
                  <th className="py-3 px-3 whitespace-nowrap text-right">Stanine</th>
                  <th className="py-3 px-4 whitespace-nowrap">Weak Strands</th>
                  <th className="py-3 px-4 whitespace-nowrap">HFW Mastery</th>
                  <th className="py-3 px-4 whitespace-nowrap">Latest Running Record</th>
                  <th className="py-3 px-4 whitespace-nowrap">Recent Kiosk Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPupils.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 px-4 text-center text-sm text-slate-500"
                    >
                      No pupils match your current search filter.
                    </td>
                  </tr>
                ) : (
                  filteredPupils.map((pupil) => {
                    const group = groupMap.get(pupil.groupId);
                    const hfw = getHfwCounts(pupil);
                    const hfwPct = Math.min(100, Math.round((hfw.mastered / 300) * 100));
                    const latestRec = latestRecordByPupilId.get(pupil.id);
                    const latestBand = latestRec
                      ? getBookBand(latestRec.bandId)
                      : null;
                    const confidence = getConfidenceSummary(pupil);

                    return (
                      <tr
                        key={pupil.id}
                        className="hover:bg-slate-50/70 transition-colors align-top"
                      >
                        {/* Name & Code */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-semibold text-[#1E293B]">
                            {pupil.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                            <span className="font-mono-tabular font-medium text-slate-700">
                              {pupil.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{group?.yearGroup ?? 'P5'}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                pupil.tier === 'targeted'
                                  ? 'text-rose-700 font-medium'
                                  : 'text-[#166534] font-medium'
                              }
                            >
                              {pupil.tier === 'targeted'
                                ? 'Targeted'
                                : 'Below Potential'}
                            </span>
                          </div>
                        </td>

                        {/* SAS */}
                        <td className="py-3.5 px-3 text-right font-mono-tabular font-bold text-[#1E293B] whitespace-nowrap">
                          {pupil.sas}
                        </td>

                        {/* Stanine */}
                        <td className="py-3.5 px-3 text-right font-mono-tabular text-slate-700 whitespace-nowrap">
                          {pupil.stanine}
                          <span className="text-slate-400 text-xs">/9</span>
                        </td>

                        {/* Weak Strands */}
                        <td className="py-3.5 px-4 min-w-[200px]">
                          {pupil.weakStrands.length === 0 ? (
                            <span className="text-xs text-slate-400">—</span>
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {pupil.weakStrands.map((strandName) => {
                                const def = getStrandDefinition(strandName);
                                return (
                                  <span
                                    key={strandName}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${def.teacherSoftBg} ${def.teacherText} ${def.teacherBorder}`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${def.teacherDot}`}
                                      aria-hidden="true"
                                    />
                                    {def.shortName}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </td>

                        {/* HFW Mastery */}
                        <td className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">
                          <div className="font-mono-tabular text-xs font-bold text-[#1E293B]">
                            {hfw.mastered}{' '}
                            <span className="font-normal text-slate-500">/ 300</span>
                          </div>
                          <div className="mt-1.5 w-28 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#166534] rounded-full"
                              style={{ width: `${Math.max(hfwPct, hfw.mastered > 0 ? 4 : 0)}%` }}
                            />
                          </div>
                          <div className="mt-1 text-[11px] text-slate-500 font-mono-tabular">
                            {hfw.recognises} rec · {hfw.learning} learning
                          </div>
                        </td>

                        {/* Latest Running Record */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {latestRec && latestBand ? (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E293B]">
                                <BookOpen
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: latestBand.colourHex }}
                                />
                                <span>{latestBand.name}</span>
                                <span className="text-slate-400 font-normal">
                                  ({latestBand.oxfordLevel})
                                </span>
                              </div>
                              <div className="text-xs font-mono-tabular text-slate-600">
                                <span className="font-semibold text-[#14532D]">
                                  {latestRec.accuracyPercent.toFixed(1)}%
                                </span>
                                {typeof latestRec.wcpm === 'number' && (
                                  <>
                                    <span className="mx-1 text-slate-300">·</span>
                                    <span>{latestRec.wcpm} WCPM</span>
                                  </>
                                )}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No record yet
                            </span>
                          )}
                        </td>

                        {/* Recent Kiosk Check-in */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {confidence ? (
                            <div>
                              <span
                                className={`text-xs font-semibold ${
                                  confidence.tone === 'emerald'
                                    ? 'text-emerald-700'
                                    : confidence.tone === 'amber'
                                      ? 'text-amber-700'
                                      : 'text-rose-700'
                                }`}
                              >
                                {confidence.label}
                              </span>
                              <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                                {confidence.date}
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No check-in yet
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
