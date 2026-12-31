import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  Layers,
  MonitorPlay,
  NotebookPen,
  TrendingUp,
} from 'lucide-react';
import { TabId } from '../types/literacy';

interface HomeLaunchpadProps {
  onStartLessonProjector: () => void;
  onOpenBaselineChecks: () => void;
  onStartHfwFlashCheck: () => void;
  onOpenRunningRecord: () => void;
  onNavigateTab: (tab: TabId) => void;
}

export function HomeLaunchpad({
  onStartLessonProjector,
  onOpenBaselineChecks,
  onStartHfwFlashCheck,
  onOpenRunningRecord,
  onNavigateTab,
}: HomeLaunchpadProps) {
  const actionCards = [
    {
      id: 'projector',
      title: 'Start Lesson Projector',
      description: 'Open the smartboard lesson & spiral question bank.',
      cta: 'Open Projector',
      icon: MonitorPlay,
      iconBg: 'bg-amber-100 text-amber-800 border-amber-200',
      onClick: onStartLessonProjector,
    },
    {
      id: 'baseline',
      title: 'Run Pupil Check / Baseline',
      description:
        'Launch an offline Quick-Check, Monthly Check-in, or review baselines.',
      cta: 'Open Checks',
      icon: ClipboardCheck,
      iconBg: 'bg-emerald-100 text-[#14532D] border-emerald-200',
      onClick: onOpenBaselineChecks,
    },
    {
      id: 'hfw',
      title: 'HFW Flash Check',
      description:
        'Run a 10-card cream flashcard HFW check with 1-tap grading.',
      cta: 'Start HFW Check',
      icon: Layers,
      iconBg: 'bg-sky-100 text-sky-800 border-sky-200',
      onClick: onStartHfwFlashCheck,
    },
    {
      id: 'running-record',
      title: 'Running Record',
      description: 'Conduct a live tap-to-mark UK Book Band reading check.',
      cta: 'Start Record',
      icon: BookOpenCheck,
      iconBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      onClick: onOpenRunningRecord,
    },
  ];

  const secondaryLinks: Array<{
    id: TabId;
    label: string;
    description: string;
    icon: typeof TrendingUp;
  }> = [
    {
      id: 'progress',
      label: 'Progress',
      description: 'Review longitudinal reading, HFW, and check-in trends.',
      icon: TrendingUp,
    },
    {
      id: 'teacher-log',
      label: 'Teacher Log',
      description: 'Record dated session observations and quick comments.',
      icon: NotebookPen,
    },
    {
      id: 'term-report',
      label: 'Term Report',
      description: 'Draft and print parent-friendly termly literacy summaries.',
      icon: FileText,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Smartboard-Safe Classroom Welcome Row (Zero Pupil Data) */}
      <div className="pb-5 border-b border-slate-200">
        <p className="text-xs font-medium text-[#166534]">
          St Kieran&apos;s Primary School · Daily Classroom Launchpad
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Ready for today&apos;s literacy session
        </h2>
        <p className="mt-1 text-sm text-slate-600 max-w-2xl">
          Choose a daily classroom tool below. Select groups or pupils inside
          each workspace when needed.
        </p>
      </div>

      {/* 4 Primary Daily Action Cards (Neutral, Smartboard-Safe Wording) */}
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

      {/* 3 Clean Generic Secondary Quick-Links (Zero Pupil Data) */}
      <section aria-label="Additional workspace tools">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {secondaryLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateTab(item.id)}
                className="group text-left bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 rounded-xl p-4 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-emerald-50 group-hover:text-[#14532D] flex items-center justify-center shrink-0 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-[#14532D] transition-colors">
                      {item.label}
                    </h3>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#14532D] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
