import {
  BookOpen,
  BookOpenCheck,
  ChevronDown,
  ClipboardCheck,
  FlaskConical,
  Home,
  KeyRound,
  Layers,
  Lock,
  MonitorPlay,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { APP_VERSION, WorkspaceMode } from '../lib/storage';
import { Group, Pupil, TabId } from '../types/literacy';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  groups: Group[];
  pupils: Pupil[];
  selectedGroupId: string;
  selectedPupilId: string;
  onSelectGroupId: (groupId: string) => void;
  onSelectPupilId: (pupilId: string) => void;
  workspaceMode: WorkspaceMode;
  onToggleDemoMode: () => void;
  onExitDemoMode: () => void;
  onOpenWhatsNew: () => void;
  onOpenApiKey: () => void;
  onOpenBackupsPrivacy: () => void;
  onLockApp: () => void;
  hasApiKey: boolean;
  hasLinkedBackupFile: boolean;
  projectorDeckCount: number;
}

const PRIMARY_TABS: Array<{
  id: TabId;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  {
    id: 'projector',
    label: 'Lesson Projector',
    shortLabel: 'Projector',
    icon: MonitorPlay,
  },
  {
    id: 'baseline',
    label: 'Baseline & Checks',
    shortLabel: 'Baseline',
    icon: ClipboardCheck,
  },
  {
    id: 'hfw',
    label: 'HFW Flash & Check',
    shortLabel: 'HFW Check',
    icon: Layers,
  },
  {
    id: 'running-record',
    label: 'Running Record',
    shortLabel: 'Running Rec.',
    icon: BookOpenCheck,
  },
];

const SECONDARY_TABS: Array<{ id: TabId; label: string }> = [
  { id: 'planner', label: 'Planner' },
  { id: 'progress', label: 'Progress' },
  { id: 'teacher-log', label: 'Teacher Log' },
  { id: 'term-report', label: 'Term Report' },
  { id: 'kiosk', label: 'Pupil Kiosk' },
];

export function Header({
  activeTab,
  onSelectTab,
  groups,
  pupils,
  selectedGroupId,
  selectedPupilId,
  onSelectGroupId,
  onSelectPupilId,
  workspaceMode,
  onToggleDemoMode,
  onExitDemoMode,
  onOpenWhatsNew,
  onOpenApiKey,
  onOpenBackupsPrivacy,
  onLockApp,
  hasApiKey,
  hasLinkedBackupFile,
  projectorDeckCount,
}: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  const isPupilView = activeTab === 'projector' || activeTab === 'kiosk';
  const isDemo = workspaceMode === 'demo';

  // Close settings dropdown on outside click or Escape
  useEffect(() => {
    if (!settingsOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [settingsOpen]);

  const activeGroup =
    groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;
  const activePupil =
    pupils.find((p) => p.id === selectedPupilId) ?? pupils[0] ?? null;

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-slate-200/90">
      {/* Isolated Demo Mode Sandbox Banner */}
      {isDemo && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 text-amber-950"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
              <FlaskConical className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Demo Mode Active — Safe to Share</span>
              <span className="hidden md:inline text-amber-800/80 font-normal">
                · Sample groups stored separately from real school records.
              </span>
            </div>
            <button
              type="button"
              onClick={onExitDemoMode}
              className="px-2.5 py-1 text-xs font-semibold rounded-md bg-white text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Exit Demo
            </button>
          </div>
        </div>
      )}

      {/* Minimal Top Dark Green Brand & Quick-Switcher Header */}
      <header
        className={
          isPupilView
            ? 'bg-[#FFFBEB]/95 border-b border-amber-200/80 text-[#1E293B]'
            : 'bg-[#14532D] text-white'
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          {/* Zone 1: Clean Brand Wordmark */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-lg"
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                isPupilView
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white/15 text-white border border-white/20'
              }`}
              aria-hidden="true"
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <span
              className={`font-display text-base sm:text-lg font-bold tracking-tight whitespace-nowrap truncate ${
                isPupilView
                  ? 'text-[#1E293B] group-hover:text-[#14532D]'
                  : 'text-white'
              }`}
            >
              NI Literacy Support Hub
            </span>
          </button>

          {/* Zone 2: Active Group / Pupil Quick-Switcher */}
          {pupils.length > 0 && (
            <div className="hidden md:flex items-center gap-2 min-w-0">
              {groups.length > 0 && (
                <select
                  aria-label="Quick-switch active group"
                  value={activeGroup?.id ?? ''}
                  onChange={(e) => onSelectGroupId(e.target.value)}
                  className={`max-w-[200px] px-2.5 py-1.5 text-xs font-semibold rounded-lg border truncate cursor-pointer focus:outline-none focus:ring-2 ${
                    isPupilView
                      ? 'bg-white text-slate-800 border-amber-300 focus:ring-emerald-600/30'
                      : 'bg-white/12 text-white border-white/20 hover:bg-white/18 focus:ring-white/40 [&>option]:text-slate-900'
                  }`}
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.yearGroup})
                    </option>
                  ))}
                </select>
              )}

              <select
                aria-label="Quick-switch active pupil"
                value={activePupil?.id ?? ''}
                onChange={(e) => onSelectPupilId(e.target.value)}
                className={`max-w-[210px] px-2.5 py-1.5 text-xs font-semibold rounded-lg border truncate cursor-pointer focus:outline-none focus:ring-2 ${
                  isPupilView
                    ? 'bg-white text-[#14532D] border-amber-300 focus:ring-emerald-600/30'
                    : 'bg-white/12 text-white border-white/20 hover:bg-white/18 focus:ring-white/40 [&>option]:text-slate-900'
                }`}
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

          {/* Zone 3: Single Settings Gear Dropdown */}
          <div className="relative shrink-0" ref={settingsRef}>
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isPupilView
                  ? 'bg-white text-slate-800 border-amber-300 hover:bg-amber-50 focus-visible:ring-emerald-600'
                  : 'bg-white/12 text-white border-white/20 hover:bg-white/22 focus-visible:ring-white'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Settings</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  settingsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {settingsOpen && (
              <div
                role="menu"
                aria-label="Workspace settings and admin actions"
                className="absolute right-0 mt-2 w-64 rounded-xl bg-white text-slate-800 border border-slate-200 shadow-xl py-1.5 z-50 animate-card-reveal"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenBackupsPrivacy();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0" />
                    <span>Backups &amp; Privacy</span>
                  </span>
                  {hasLinkedBackupFile && (
                    <span className="text-[11px] font-medium text-emerald-700">
                      Linked
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenApiKey();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <KeyRound className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>{hasApiKey ? 'API Key Saved' : 'API Key'}</span>
                  </span>
                  {hasApiKey && (
                    <span className="text-[11px] font-medium text-emerald-700">
                      Ready
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onToggleDemoMode();
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                    isDemo
                      ? 'bg-amber-50/80 text-amber-950 hover:bg-amber-100/70'
                      : 'text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FlaskConical className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>{isDemo ? 'Exit Demo Mode' : 'Load Demo Data'}</span>
                  </span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenWhatsNew();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-slate-50 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>What&apos;s New</span>
                  </span>
                  <span className="text-[11px] font-mono-tabular text-slate-400">
                    v{APP_VERSION}
                  </span>
                </button>

                <div className="my-1.5 border-t border-slate-100" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setSettingsOpen(false);
                    onLockApp();
                  }}
                  className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-rose-700 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Lock</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 2-Tier Priority Navigation Strip */}
      <nav
        aria-label="Primary and secondary workspace navigation"
        className="bg-slate-50/95 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-col xl:flex-row xl:items-center justify-between gap-2">
          {/* Tier 1: Prominent Daily Action Buttons */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Daily classroom actions"
          >
            {PRIMARY_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isProjector = tab.id === 'projector';

              let activeClass =
                'bg-[#14532D] text-white border-[#14532D] shadow-xs';
              let inactiveClass =
                'bg-white text-slate-800 border-slate-200/90 hover:border-[#166534]/50 hover:text-[#14532D]';

              if (isProjector) {
                activeClass =
                  'bg-[#FFFBEB] text-[#1E293B] border-amber-400 shadow-[0_2px_0_#f59e0b]';
                inactiveClass =
                  'bg-amber-50/75 text-amber-950 border-amber-200/90 hover:bg-[#FFFBEB] hover:border-amber-300';
              }

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-bold rounded-xl border transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                    isActive ? activeClass : inactiveClass
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isProjector && !isActive ? 'text-amber-700' : ''
                    }`}
                  />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  {isProjector && projectorDeckCount > 0 && (
                    <span className="text-[11px] font-mono-tabular opacity-80">
                      ({projectorDeckCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Tier 2: Calmer Secondary Links */}
          <div
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar xl:pl-4 xl:border-l xl:border-slate-200"
            role="tablist"
            aria-label="Planning and review tools"
          >
            {SECONDARY_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                    isActive
                      ? 'text-[#14532D] font-semibold bg-emerald-50 border border-emerald-200/80'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
