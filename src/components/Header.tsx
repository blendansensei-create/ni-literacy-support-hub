import {
  BookOpen,
  FlaskConical,
  KeyRound,
  Lock,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { APP_VERSION, WorkspaceMode } from '../lib/storage';
import { HUB_TABS, TabId } from '../types/literacy';

interface HeaderProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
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

export function Header({
  activeTab,
  onSelectTab,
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
  const teacherTabs = HUB_TABS.filter((tab) => tab.audience === 'teacher');
  const pupilTabs = HUB_TABS.filter((tab) => tab.audience === 'pupil');
  const isPupilView = activeTab === 'projector' || activeTab === 'kiosk';
  const isDemo = workspaceMode === 'demo';

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-slate-200/90">
      {/* Isolated Demo Mode Sandbox Banner */}
      {isDemo && (
        <div
          role="status"
          className="bg-amber-50 border-b border-amber-200 text-amber-950"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FlaskConical className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Demo Mode Active — Safe to Share</span>
              <span className="hidden sm:inline text-amber-800/80 font-normal">
                · Sample groups and pupils stored separately from real school records.
              </span>
            </div>
            <button
              type="button"
              onClick={onExitDemoMode}
              className="px-3 py-1 text-xs font-semibold rounded-md bg-white text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              Exit Demo
            </button>
          </div>
        </div>
      )}

      {/* Primary Brand & Action Header */}
      <header
        className={
          isPupilView
            ? 'bg-[#FFFBEB]/85 backdrop-blur-xs border-b border-amber-200/70'
            : 'bg-[#14532D] text-white'
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Brand Title + Subtitle + Version Badge */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPupilView
                  ? 'bg-[#14532D] text-white shadow-xs'
                  : 'bg-white/15 text-white border border-white/20'
              }`}
              aria-hidden="true"
            >
              <BookOpen className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1
                  className={`font-display text-lg sm:text-xl font-bold tracking-tight leading-tight whitespace-nowrap ${
                    isPupilView ? 'text-[#1E293B]' : 'text-white'
                  }`}
                >
                  NI Literacy Support Hub
                </h1>
                <button
                  type="button"
                  onClick={onOpenWhatsNew}
                  aria-label={`View release notes for version ${APP_VERSION}`}
                  className={`px-2 py-0.5 text-xs font-mono-tabular font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                    isPupilView
                      ? 'bg-emerald-100 text-[#14532D] hover:bg-emerald-200 focus-visible:ring-emerald-600'
                      : 'bg-white/15 text-emerald-50 hover:bg-white/25 border border-white/20 focus-visible:ring-white'
                  }`}
                >
                  v{APP_VERSION}
                </button>
              </div>
              <p
                className={`text-xs sm:text-[13px] truncate ${
                  isPupilView ? 'text-slate-600' : 'text-emerald-100/90'
                }`}
              >
                St Kieran's Primary School
                <span className="hidden md:inline" aria-hidden="true">
                  {' '}· NI CCEA Language &amp; Literacy · GL Assessment PTE
                </span>
              </p>
            </div>
          </div>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenBackupsPrivacy}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isPupilView
                  ? 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50 focus-visible:ring-emerald-600'
                  : 'bg-white/10 text-white border border-white/20 hover:bg-white/20 focus-visible:ring-white'
              }`}
              title={
                hasLinkedBackupFile
                  ? 'Backups & Privacy (Auto-save file linked)'
                  : 'Open Backups & Privacy settings'
              }
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Backups &amp; Privacy</span>
              <span className="md:hidden">Backups</span>
            </button>

            <button
              type="button"
              onClick={onOpenApiKey}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isPupilView
                  ? 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50 focus-visible:ring-emerald-600'
                  : 'bg-white/10 text-white border border-white/20 hover:bg-white/20 focus-visible:ring-white'
              }`}
              title="Configure local Gemini API key"
            >
              <KeyRound className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">
                {hasApiKey ? 'API Key Saved' : 'API Key'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleDemoMode}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isDemo
                  ? 'bg-amber-400 text-amber-950 hover:bg-amber-300 focus-visible:ring-amber-600'
                  : isPupilView
                    ? 'bg-[#14532D] text-white hover:bg-[#166534] focus-visible:ring-emerald-600'
                    : 'bg-white text-[#14532D] hover:bg-emerald-50 focus-visible:ring-white'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5 shrink-0" />
              <span>{isDemo ? 'Exit Demo' : 'Load Demo Data'}</span>
            </button>

            <button
              type="button"
              onClick={onLockApp}
              aria-label="Lock NI Literacy Support Hub"
              title="Lock Hub immediately"
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                isPupilView
                  ? 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-50 focus-visible:ring-emerald-600'
                  : 'bg-white/10 text-white border border-white/20 hover:bg-white/20 focus-visible:ring-white'
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      {/* Dual-Audience Tab Strip */}
      <nav
        aria-label="Primary workspace navigation"
        className="bg-slate-50/95 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar py-2">
          {/* Teacher Workspace Tabs */}
          <div className="flex items-center gap-1 shrink-0" role="tablist" aria-label="Teacher Workspace">
            <span className="hidden xl:inline-block pr-2 text-xs font-semibold text-slate-400 whitespace-nowrap select-none">
              Teacher
            </span>
            {teacherTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className={`px-3 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] ${
                    isActive
                      ? 'bg-[#14532D] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="hidden lg:inline">{tab.label}</span>
                  <span className="lg:hidden">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Subtle Hairline Divider */}
          <div className="h-6 w-px bg-slate-200 shrink-0" aria-hidden="true" />

          {/* Pupil-Facing Smartboard Tabs */}
          <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Pupil Views">
            <span className="hidden xl:inline-block pr-1 text-xs font-semibold text-amber-700/80 whitespace-nowrap select-none">
              Pupils
            </span>
            {pupilTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const isProjector = tab.id === 'projector';
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isActive
                      ? 'bg-[#FFFBEB] text-[#1E293B] border border-amber-300 shadow-[0_2px_0_#f59e0b]'
                      : 'bg-amber-50/70 text-amber-900 border border-amber-200/80 hover:bg-[#FFFBEB] hover:border-amber-300'
                  }`}
                >
                  {isProjector ? (
                    <MonitorPlay className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  )}
                  <span className="hidden lg:inline">{tab.label}</span>
                  <span className="lg:hidden">{tab.shortLabel}</span>
                  {isProjector && projectorDeckCount > 0 && (
                    <span className="ml-0.5 text-[11px] font-mono-tabular text-amber-800/90">
                      ({projectorDeckCount})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
