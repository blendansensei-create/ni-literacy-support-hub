import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  Calendar,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Layers,
  MonitorPlay,
  NotebookPen,
  Sparkles,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import { getBookBand } from '../data/bookBands';
import {
  Group,
  Pupil,
  RunningRecordEntry,
  TabId,
  getStrandDefinition,
} from '../types/literacy';

interface HomeLaunchpadProps {
  groups: Group[];
  pupils: Pupil[];
  runningRecords: RunningRecordEntry[];
  activeGroupId: string;
  activePupilId: string;
  isDemoMode: boolean;
  onSelectGroupId: (groupId: string) => void;
  onSelectPupilId: (pupilId: string) => void;
  onStartLessonProjector: () => void;
  onOpenBaselineChecks: () => void;
  onStartHfwFlashCheck: (pupilId?: string) => void;
  onOpenRunningRecord: () => void;
  onNavigateTab: (tab: TabId) => void;
  onLoadDemoMode: () => void;
}

export function HomeLaunchpad({
  groups,
  pupils,
  runningRecords,
  activeGroupId,
  activePupilId,
  isDemoMode,
  onSelectGroupId,
  onSelectPupilId,
  onStartLessonProjector,
  onOpenBaselineChecks,
  onStartHfwFlashCheck,
  onOpenRunningRecord,
  onNavigateTab,
  onLoadDemoMode,
}: HomeLaunchpadProps) {
  const activeGroup =
    groups.find((g) => g.id === activeGroupId) ?? groups[0] ?? null;

  const groupPupils = activeGroup
    ? pupils.filter((p) => p.groupId === activeGroup.id)
    : pupils;

  const activePupil =
    pupils.find((p) => p.id === activePupilId) ??
    groupPupils[0] ??
    pupils[0] ??
    null;

  const activePupilGroup = activePupil
    ? groups.find((g) => g.id === activePupil.groupId) ?? activeGroup
    : activeGroup;

  // Derive selected pupil's current status details
  const latestMonthly =
    activePupil?.monthlyCheckins && activePupil.monthlyCheckins.length > 0
      ? activePupil.monthlyCheckins[activePupil.monthlyCheckins.length - 1]
      : null;

  const latestHfwCheck =
    activePupil?.hfwChecks && activePupil.hfwChecks.length > 0
      ? activePupil.hfwChecks[activePupil.hfwChecks.length - 1]
      : null;

  const hfwMasteredCount = activePupil
    ? Object.values(activePupil.hfwProgress ?? {}).filter((v) => v === 'mastered')
        .length
    : 0;

  const latestRunningRecord = activePupil
    ? [...runningRecords]
        .filter((r) => r.pupilId === activePupil.id)
        .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
    : null;

  const latestBand = latestRunningRecord
    ? getBookBand(latestRunningRecord.bandId)
    : null;

  const actionCards = [
    {
      id: 'projector',
      title: 'Start Lesson Projector',
      description: activeGroup
        ? `Open the smartboard lesson & spiral question bank for ${activeGroup.name}.`
        : 'Open the bright smartboard view with spiral questions, timer, and word flash.',
      cta: 'Open Projector',
      icon: MonitorPlay,
      accentBg: 'bg-amber-50 border-amber-200/90 text-amber-900',
      iconBg: 'bg-amber-100 text-amber-800 border-amber-200',
      onClick: onStartLessonProjector,
    },
    {
      id: 'baseline',
      title: 'Run Pupil Check / Baseline',
      description: activePupil
        ? `Launch an offline Quick-Check, Monthly Check-in, or review PTE scores for ${activePupil.name}.`
        : 'Record GL Assessment PTE baselines or run offline Reading & GPS Quick-Checks.',
      cta: 'Open Checks',
      icon: ClipboardCheck,
      accentBg: 'bg-emerald-50/70 border-emerald-200/90 text-[#14532D]',
      iconBg: 'bg-emerald-100 text-[#14532D] border-emerald-200',
      onClick: onOpenBaselineChecks,
    },
    {
      id: 'hfw',
      title: 'HFW Flash Check',
      description: activePupil
        ? `Run a 10-card cream flashcard HFW check for ${activePupil.name} with 1-tap grading.`
        : 'Practise whole-class HFW flashcards or record a 1-to-1 pupil HFW check.',
      cta: 'Start HFW Check',
      icon: Layers,
      accentBg: 'bg-[#FFFBEB] border-amber-200/90 text-[#1E293B]',
      iconBg: 'bg-sky-100 text-sky-800 border-sky-200',
      onClick: () => onStartHfwFlashCheck(activePupil?.id),
    },
    {
      id: 'running-record',
      title: 'Running Record',
      description: activePupil
        ? `Conduct a live tap-to-mark UK Book Band reading check for ${activePupil.name}.`
        : 'Tap errors and self-corrections live to calculate accuracy % and WCPM.',
      cta: 'Start Record',
      icon: BookOpenCheck,
      accentBg: 'bg-slate-50 border-slate-200 text-[#1E293B]',
      iconBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      onClick: onOpenRunningRecord,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Calm Classroom Welcome & Context Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-[#166534]">
            St Kieran&apos;s Primary School · Daily Classroom Launchpad
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Ready for today&apos;s literacy session
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Jump straight into your smartboard projector, quick checks, flashcard HFW assessment, or live running record.
          </p>
        </div>

        {/* Inline Quick Context Switcher for Mobile / Easy Reach */}
        {pupils.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Active support group"
              value={activeGroup?.id ?? ''}
              onChange={(e) => onSelectGroupId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#166534]"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.yearGroup})
                </option>
              ))}
            </select>

            <select
              aria-label="Active focus pupil"
              value={activePupil?.id ?? ''}
              onChange={(e) => onSelectPupilId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-white border border-slate-300 rounded-lg text-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#166534]"
            >
              {pupils.map((p) => {
                const grp = groups.find((g) => g.id === p.groupId);
                return (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code}){grp ? ` · ${grp.yearGroup}` : ''}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>

      {/* 4 Big, Easy-to-Hit Daily Action Cards */}
      <section aria-label="Daily classroom actions">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {actionCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                className="group text-left bg-white border border-slate-200 hover:border-[#166534] rounded-2xl p-6 transition-all duration-150 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2 cursor-pointer flex flex-col justify-between gap-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${card.iconBg}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-bold text-slate-900 group-hover:text-[#14532D] transition-colors">
                        {card.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#14532D]">
                    {card.cta}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#14532D] transition-transform duration-150 group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Pupil's Current Status Section */}
      {activePupil ? (
        <section
          aria-label="Selected pupil current status"
          className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Selected Pupil Snapshot
              </p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {activePupil.name}
                </h3>
                <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                  {activePupil.code}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs font-semibold text-[#166534]">
                  {activePupilGroup?.yearGroup ?? 'P5'} ·{' '}
                  {activePupilGroup?.name ?? 'Support Group'}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`text-xs font-semibold ${
                    activePupil.tier === 'targeted'
                      ? 'text-rose-700'
                      : 'text-[#14532D]'
                  }`}
                >
                  {activePupil.tier === 'targeted'
                    ? 'Targeted Support'
                    : 'Capable / Below Potential'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigateTab('progress')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                Progress
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('teacher-log')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
              >
                <NotebookPen className="w-3.5 h-3.5" />
                Teacher Log
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('term-report')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                Term Report
              </button>
            </div>
          </div>

          {/* Selected Pupil Current Status Pills */}
          <div className="flex flex-wrap items-center gap-2.5 font-mono-tabular text-xs">
            {/* PTE Baseline */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800">
              <span className="font-sans font-medium text-slate-500">PTE:</span>
              <span className="font-bold">
                {typeof activePupil.sas === 'number'
                  ? `SAS ${activePupil.sas}${typeof activePupil.stanine === 'number' ? ` · St ${activePupil.stanine}` : ''}`
                  : 'Not entered'}
              </span>
            </div>

            {/* In-App Baseline Quick-Check */}
            {activePupil.inAppBaseline && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFBEB] border border-amber-200 text-amber-950">
                <BookOpen className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="font-sans font-medium">Quick-Check:</span>
                <span className="font-bold">
                  {activePupil.inAppBaseline.totalScore}/
                  {activePupil.inAppBaseline.totalQuestions} (
                  {activePupil.inAppBaseline.percentScore}%)
                </span>
              </div>
            )}

            {/* Latest Monthly Check-in */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-[#14532D]">
              <Calendar className="w-3.5 h-3.5 text-[#166534] shrink-0" />
              <span className="font-sans font-medium">Monthly:</span>
              <span className="font-bold">
                {latestMonthly
                  ? `${latestMonthly.monthLabel} · ${latestMonthly.totalPercent}%`
                  : 'None yet'}
              </span>
            </div>

            {/* Latest HFW Check / Mastery */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900">
              <Layers className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="font-sans font-medium">HFW:</span>
              <span className="font-bold">
                {latestHfwCheck
                  ? `${latestHfwCheck.knownCount}/${latestHfwCheck.totalCount} ${latestHfwCheck.listName}${latestHfwCheck.band === 'All 100' ? '' : ` (${latestHfwCheck.band})`}`
                  : `${hfwMasteredCount}/300 mastered`}
              </span>
            </div>

            {/* Latest Running Record */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50/80 border border-indigo-200 text-indigo-900">
              <BookOpenCheck className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
              <span className="font-sans font-medium">Running Rec:</span>
              <span className="font-bold">
                {latestRunningRecord && latestBand
                  ? `${latestBand.name} · ${latestRunningRecord.accuracyPercent.toFixed(1)}%`
                  : 'None yet'}
              </span>
            </div>
          </div>

          {/* Priority Weak Strands Line */}
          {activePupil.weakStrands.length > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-slate-500">Focus Strands:</span>
              {activePupil.weakStrands.map((strandName) => {
                const def = getStrandDefinition(strandName);
                return (
                  <span
                    key={strandName}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold border ${def.teacherSoftBg} ${def.teacherText} ${def.teacherBorder}`}
                  >
                    {def.shortName}
                  </span>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        /* Empty Workspace Onboarding Card */
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-lg font-bold text-slate-900">
              No pupils added in this workspace yet
            </h3>
            <p className="text-sm text-slate-600 max-w-xl">
              Add your first group in Baseline &amp; Checks or explore realistic P4–P7 sample data safely in Demo Mode.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenBaselineChecks}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Add Pupils
            </button>
            {!isDemoMode && (
              <button
                type="button"
                onClick={onLoadDemoMode}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-50 text-amber-950 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <FlaskConical className="w-4 h-4" />
                Load Demo Data
              </button>
            )}
          </div>
        </section>
      )}

      {/* Calm Secondary Tools Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('planner')}
            className="hover:text-[#14532D] font-medium transition-colors cursor-pointer"
          >
            Lesson Planner
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigateTab('progress')}
            className="hover:text-[#14532D] font-medium transition-colors cursor-pointer"
          >
            Progress Overview
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigateTab('teacher-log')}
            className="hover:text-[#14532D] font-medium transition-colors cursor-pointer"
          >
            Teacher Log
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigateTab('term-report')}
            className="hover:text-[#14532D] font-medium transition-colors cursor-pointer"
          >
            Term Reports
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigateTab('kiosk')}
          className="inline-flex items-center gap-1.5 font-semibold text-amber-800 hover:text-amber-950 transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Open Pupil Check-In Kiosk
        </button>
      </div>
    </div>
  );
}
