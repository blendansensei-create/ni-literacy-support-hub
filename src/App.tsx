import { useEffect, useState } from 'react';
import { ApiKeyModal } from './components/ApiKeyModal';
import { AppLockScreen } from './components/AppLockScreen';
import { BackupsPrivacyModal } from './components/BackupsPrivacyModal';
import {
  BaselineCheckin,
  BulkBaselineImportItem,
} from './components/BaselineCheckin';
import { Header } from './components/Header';
import {
  HfwTab,
  HfwTabMode,
  ProjectorDeckPayload,
} from './components/HfwTab';
import { HomeLaunchpad } from './components/HomeLaunchpad';
import {
  LessonProjector,
  ProjectorViewMode,
} from './components/LessonProjector';
import { Planner } from './components/Planner';
import { Progress } from './components/Progress';
import { PupilKiosk } from './components/PupilKiosk';
import { RunningRecord } from './components/RunningRecord';
import { TeacherLog } from './components/TeacherLog';
import { TermReport } from './components/TermReport';
import { WhatsNewModal } from './components/WhatsNewModal';
import { resolveHfwBand } from './data/hfwWords';
import {
  BackupFileHandle,
  buildBackupFilename,
  selectBackupFile,
  writeBackupToFile,
} from './lib/backup';
import {
  APP_VERSION,
  WorkspaceMode,
  clearStoredApiKey,
  getLastSeenVersion,
  getStoredApiKey,
  getStoredAppPin,
  getStoredKioskPin,
  isAppSessionUnlocked,
  isUsingDefaultKioskPin,
  loadWorkspaceData,
  normalizeHubData,
  saveSeenVersion,
  saveStoredApiKey,
  saveStoredAppPin,
  saveStoredKioskPin,
  saveWorkspaceData,
  setAppSessionUnlocked,
} from './lib/storage';
import {
  Group,
  HfwBand,
  HfwCheckRecord,
  HfwMasteryStatus,
  HfwWordMark,
  HighFrequencyWord,
  InAppBaselineResult,
  LessonPlan,
  LiteracyHubData,
  MonthlyCheckinResult,
  Pupil,
  PupilCheckIn,
  QuestionItem,
  RunningRecordEntry,
  TabId,
  TeacherLogEntry,
  TermReport as TermReportRecord,
  WordListName,
} from './types/literacy';

function getInitialFirstTenIds(words: HighFrequencyWord[]): string[] {
  const firstTen = words
    .filter((w) => w.listName === 'First 100' && resolveHfwBand(w, 0) === '1–10')
    .map((w) => w.id);
  return firstTen.length > 0 ? firstTen : words.slice(0, 10).map((w) => w.id);
}

export default function App() {
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('real');
  const [activeTab, setActiveTab] = useState<TabId>('home');

  const [hubData, setHubData] = useState<LiteracyHubData>(() =>
    loadWorkspaceData('real'),
  );

  // Projector HFW Flash deck state (defaults to First 100 • Words 1–10)
  const [projectorDeckIds, setProjectorDeckIds] = useState<string[]>(() =>
    getInitialFirstTenIds(loadWorkspaceData('real').hfwWords),
  );
  const [projectorDeckLabel, setProjectorDeckLabel] = useState(
    'First 100 • Words 1–10',
  );
  const [projectorListName, setProjectorListName] = useState<
    WordListName | 'All' | 'Custom'
  >('First 100');
  const [projectorBand, setProjectorBand] = useState<HfwBand | 'All 100'>('1–10');
  const [projectorStartWordId, setProjectorStartWordId] = useState<string | null>(
    null,
  );
  const [projectorViewMode, setProjectorViewMode] =
    useState<ProjectorViewMode>('lesson-board');
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    () => loadWorkspaceData('real').groups[0]?.id ?? '',
  );
  const [selectedPupilId, setSelectedPupilId] = useState<string>(
    () => loadWorkspaceData('real').pupils[0]?.id ?? '',
  );
  const [activeProjectorPlanId, setActiveProjectorPlanId] = useState<
    string | null
  >(null);

  // HFW Check-in deep-link state (when jumping from Home, Baseline, or Progress)
  const [hfwMode, setHfwMode] = useState<HfwTabMode>('flash');
  const [hfwCheckPupilId, setHfwCheckPupilId] = useState<string | null>(null);
  const [hfwNavNonce, setHfwNavNonce] = useState(0);

  // Modals, local API key, Hub Entry Passcode, and Kiosk PIN lock
  const [appPin, setAppPin] = useState<string>(() => getStoredAppPin());
  const [isAppUnlocked, setIsAppUnlocked] = useState<boolean>(() =>
    isAppSessionUnlocked(),
  );
  const [apiKey, setApiKey] = useState<string>(() => getStoredApiKey());
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [isBackupsModalOpen, setIsBackupsModalOpen] = useState(false);
  const [isWhatsNewOpen, setIsWhatsNewOpen] = useState(false);
  const [kioskPin, setKioskPin] = useState<string>(() => getStoredKioskPin());
  const [isKioskLocked, setIsKioskLocked] = useState(false);

  // File System Access API auto-save state
  const [linkedFileHandle, setLinkedFileHandle] =
    useState<BackupFileHandle | null>(null);
  const [lastAutoSaveAt, setLastAutoSaveAt] = useState<string | null>(null);
  const [autoSaveError, setAutoSaveError] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-open "What's New" once per version bump via localStorage key st_kierans_literacy_version
  useEffect(() => {
    const lastSeen = getLastSeenVersion();
    if (lastSeen !== APP_VERSION) {
      setIsWhatsNewOpen(true);
    }
  }, []);

  const handleCloseWhatsNew = () => {
    saveSeenVersion(APP_VERSION);
    setIsWhatsNewOpen(false);
  };

  // Persist workspace data cleanly to its isolated localStorage key
  useEffect(() => {
    saveWorkspaceData(workspaceMode, hubData);
  }, [workspaceMode, hubData]);

  // Automatic local file backup whenever hubData changes and a file is linked
  useEffect(() => {
    if (!linkedFileHandle) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        await writeBackupToFile(linkedFileHandle, hubData, workspaceMode);
        if (!cancelled) {
          setLastAutoSaveAt(
            new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
          );
          setAutoSaveError(null);
        }
      } catch {
        if (!cancelled) {
          setAutoSaveError(
            'Automatic write paused — click "Save Now" or re-link your backup file.',
          );
        }
      }
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hubData, workspaceMode, linkedFileHandle]);

  // Auto-dismiss quiet feedback toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const resetDeckToFirstTen = (words: HighFrequencyWord[]) => {
    setProjectorDeckIds(getInitialFirstTenIds(words));
    setProjectorDeckLabel('First 100 • Words 1–10');
    setProjectorListName('First 100');
    setProjectorBand('1–10');
    setProjectorStartWordId(null);
  };

  const switchMode = (nextMode: WorkspaceMode) => {
    if (nextMode === workspaceMode) return;
    const loaded = loadWorkspaceData(nextMode);
    setWorkspaceMode(nextMode);
    setHubData(loaded);
    setSelectedGroupId(loaded.groups[0]?.id ?? '');
    setSelectedPupilId(loaded.pupils[0]?.id ?? '');
    setActiveProjectorPlanId(loaded.lessonPlans[0]?.id ?? null);
    resetDeckToFirstTen(loaded.hfwWords);
    setToastMessage(
      nextMode === 'demo'
        ? 'Demo Mode loaded — real school records are safely hidden.'
        : 'Returned to your real school workspace.',
    );
  };

  const handleSelectGroupId = (nextGroupId: string) => {
    setSelectedGroupId(nextGroupId);
    const matchingPupils = hubData.pupils.filter((p) => p.groupId === nextGroupId);
    if (
      matchingPupils.length > 0 &&
      !matchingPupils.some((p) => p.id === selectedPupilId)
    ) {
      setSelectedPupilId(matchingPupils[0].id);
    }
  };

  const handleSelectPupilId = (nextPupilId: string) => {
    setSelectedPupilId(nextPupilId);
    const found = hubData.pupils.find((p) => p.id === nextPupilId);
    if (found && found.groupId && hubData.groups.some((g) => g.id === found.groupId)) {
      setSelectedGroupId(found.groupId);
    }
  };

  const handleToggleDemoMode = () => {
    switchMode(workspaceMode === 'demo' ? 'real' : 'demo');
  };

  const handleAddWord = (wordInput: Omit<HighFrequencyWord, 'id'>) => {
    const newEntry: HighFrequencyWord = {
      ...wordInput,
      id: `hfw-custom-${Date.now()}`,
      band: wordInput.band ?? '1–10',
    };
    setHubData((prev) => ({
      ...prev,
      hfwWords: [newEntry, ...prev.hfwWords],
    }));

    const matchesActiveProjector =
      projectorListName === 'All' ||
      (projectorListName === newEntry.listName &&
        (projectorBand === 'All 100' || projectorBand === newEntry.band));

    if (matchesActiveProjector) {
      setProjectorDeckIds((prev) => [newEntry.id, ...prev]);
    }
    setToastMessage(
      `Added "${newEntry.word}" to ${newEntry.listName} (${newEntry.band}).`,
    );
  };

  const handleDeleteWord = (id: string) => {
    const target = hubData.hfwWords.find((w) => w.id === id);
    setHubData((prev) => ({
      ...prev,
      hfwWords: prev.hfwWords.filter((w) => w.id !== id),
    }));
    setProjectorDeckIds((prev) => prev.filter((wordId) => wordId !== id));
    if (target) {
      setToastMessage(`Removed custom word "${target.word}".`);
    }
  };

  const handleSendToProjector = (payload: ProjectorDeckPayload) => {
    if (payload.wordIds.length === 0) return;
    setProjectorDeckIds(payload.wordIds);
    setProjectorDeckLabel(payload.label);
    setProjectorListName(payload.listName);
    setProjectorBand(payload.band);
    setProjectorStartWordId(payload.startWordId ?? null);
    setProjectorViewMode('hfw-flash');
    setActiveTab('projector');
    setToastMessage(
      `Loaded ${payload.label} (${payload.wordIds.length} ${
        payload.wordIds.length === 1 ? 'word' : 'words'
      }) into HFW Flash.`,
    );
  };

  const handleSelectDeckSource = (payload: ProjectorDeckPayload) => {
    setProjectorDeckIds(payload.wordIds);
    setProjectorDeckLabel(payload.label);
    setProjectorListName(payload.listName);
    setProjectorBand(payload.band);
    setProjectorStartWordId(null);
  };

  const handleSaveApiKey = (key: string) => {
    saveStoredApiKey(key);
    setApiKey(key);
    setToastMessage(
      key ? 'Gemini API key saved locally in this browser.' : 'API key cleared.',
    );
  };

  const handleClearApiKey = () => {
    clearStoredApiKey();
    setApiKey('');
    setToastMessage('Gemini API key cleared from this browser.');
  };

  const handleImportWorkspace = (
    importedData: LiteracyHubData,
    sourceLabel: string,
  ) => {
    const normalized = normalizeHubData(importedData);
    setHubData(normalized);
    resetDeckToFirstTen(normalized.hfwWords);
    setToastMessage(`Imported ${sourceLabel} into ${workspaceMode} workspace.`);
  };

  const handleLinkBackupFile = async () => {
    const handle = await selectBackupFile(
      buildBackupFilename(workspaceMode, false),
    );
    if (!handle) return;
    await writeBackupToFile(handle, hubData, workspaceMode);
    setLinkedFileHandle(handle);
    setLastAutoSaveAt(
      new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );
    setAutoSaveError(null);
    setToastMessage(`Auto-save linked to ${handle.name}.`);
  };

  const handleSaveNowToLinkedFile = async () => {
    if (!linkedFileHandle) return;
    await writeBackupToFile(linkedFileHandle, hubData, workspaceMode);
    setLastAutoSaveAt(
      new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }),
    );
    setAutoSaveError(null);
  };

  const handleUnlinkBackupFile = () => {
    setLinkedFileHandle(null);
    setLastAutoSaveAt(null);
    setAutoSaveError(null);
    setToastMessage('Unlinked auto-save backup file.');
  };

  const handleUpdateKioskPin = (newPin: string): boolean => {
    const saved = saveStoredKioskPin(newPin);
    if (saved) {
      setKioskPin(newPin);
      setToastMessage('Teacher Kiosk PIN updated.');
    }
    return saved;
  };

  const handleLockKiosk = (pinAttempt: string): boolean => {
    if (pinAttempt !== kioskPin) return false;
    setIsKioskLocked(true);
    setActiveTab('kiosk');
    return true;
  };

  const handleUnlockKiosk = (pinAttempt: string): boolean => {
    if (pinAttempt !== kioskPin) return false;
    setIsKioskLocked(false);
    setToastMessage('Teacher Workspace unlocked.');
    return true;
  };

  const handleSaveKioskCheckIn = (
    pupilId: string,
    checkInInput: Omit<PupilCheckIn, 'id'>,
  ) => {
    const newEntry: PupilCheckIn = {
      ...checkInInput,
      id: `ci-${Date.now()}`,
    };

    setHubData((prev) => ({
      ...prev,
      pupils: prev.pupils.map((pupil) => {
        if (pupil.id !== pupilId) return pupil;
        const nextHfwProgress = { ...(pupil.hfwProgress ?? {}) };
        if (
          checkInInput.practisedWordId &&
          !nextHfwProgress[checkInInput.practisedWordId]
        ) {
          nextHfwProgress[checkInInput.practisedWordId] = 'learning';
        }
        return {
          ...pupil,
          checkIns: [newEntry, ...pupil.checkIns],
          hfwProgress: nextHfwProgress,
        };
      }),
    }));
  };

  const handleSaveRunningRecord = (entryInput: Omit<RunningRecordEntry, 'id'>) => {
    const newRecord: RunningRecordEntry = {
      ...entryInput,
      id: `rr-${Date.now()}`,
    };
    setHubData((prev) => ({
      ...prev,
      runningRecords: [newRecord, ...(prev.runningRecords ?? [])],
    }));
    setToastMessage(
      `Saved Running Record (${newRecord.accuracyPercent.toFixed(1)}% · ${newRecord.readingLevel}).`,
    );
  };

  const handleDeleteRunningRecord = (id: string) => {
    setHubData((prev) => ({
      ...prev,
      runningRecords: (prev.runningRecords ?? []).filter((r) => r.id !== id),
    }));
    setToastMessage('Deleted saved Running Record.');
  };

  const handleAddPupil = (
    pupilInput: Omit<Pupil, 'id'>,
    newGroup?: Omit<Group, 'id'>,
  ) => {
    const timestamp = Date.now();
    const createdGroup: Group | null = newGroup
      ? { ...newGroup, id: `grp-${timestamp}` }
      : null;

    const newPupil: Pupil = {
      ...pupilInput,
      id: `pup-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
      groupId: createdGroup ? createdGroup.id : pupilInput.groupId,
    };

    setHubData((prev) => ({
      ...prev,
      groups: createdGroup ? [...prev.groups, createdGroup] : prev.groups,
      pupils: [...prev.pupils, newPupil],
    }));
    setToastMessage(`Added ${newPupil.name} (${newPupil.code}).`);
  };

  const handleUpdatePupil = (
    updatedPupil: Pupil,
    newGroup?: Omit<Group, 'id'>,
  ) => {
    const createdGroup: Group | null = newGroup
      ? { ...newGroup, id: `grp-${Date.now()}` }
      : null;

    const finalPupil: Pupil = {
      ...updatedPupil,
      groupId: createdGroup ? createdGroup.id : updatedPupil.groupId,
    };

    setHubData((prev) => ({
      ...prev,
      groups: createdGroup ? [...prev.groups, createdGroup] : prev.groups,
      pupils: prev.pupils.map((p) => (p.id === finalPupil.id ? finalPupil : p)),
    }));
    setToastMessage(`Updated baseline for ${finalPupil.name}.`);
  };

  const handleDeletePupil = (pupilId: string) => {
    const target = hubData.pupils.find((p) => p.id === pupilId);
    setHubData((prev) => ({
      ...prev,
      pupils: prev.pupils.filter((p) => p.id !== pupilId),
    }));
    if (target) {
      setToastMessage(`Removed ${target.name} from baseline records.`);
    }
  };

  const handleBulkImportBaselines = (items: BulkBaselineImportItem[]) => {
    if (items.length === 0) return;

    setHubData((prev) => {
      const nextGroups = [...prev.groups];
      const newPupils: Pupil[] = [];
      const baseTime = Date.now();

      items.forEach((item, index) => {
        let resolvedGroupId = item.pupil.groupId;

        if (
          !resolvedGroupId ||
          resolvedGroupId === '__pending_group__' ||
          !nextGroups.some((g) => g.id === resolvedGroupId)
        ) {
          const existingMatch = nextGroups.find(
            (g) =>
              g.name.toLowerCase() === item.targetGroupName.toLowerCase(),
          );
          if (existingMatch) {
            resolvedGroupId = existingMatch.id;
          } else {
            const newGroup: Group = {
              id: `grp-${baseTime}-${index}`,
              name: item.targetGroupName,
              yearGroup: item.yearGroup,
              focusStrands:
                item.pupil.weakStrands.length > 0
                  ? item.pupil.weakStrands.slice(0, 2)
                  : ['Reading: Comprehension & Inference'],
            };
            nextGroups.push(newGroup);
            resolvedGroupId = newGroup.id;
          }
        }

        newPupils.push({
          ...item.pupil,
          id: `pup-${baseTime}-${index}-${Math.random().toString(36).slice(2, 5)}`,
          groupId: resolvedGroupId,
        });
      });

      return {
        ...prev,
        groups: nextGroups,
        pupils: [...prev.pupils, ...newPupils],
      };
    });

    setToastMessage(
      `Imported ${items.length} ${items.length === 1 ? 'pupil baseline' : 'pupil baselines'}.`,
    );
  };

  const handleSaveInAppBaseline = (
    pupilId: string,
    result: InAppBaselineResult,
    applySuggestedStrandsAndTier: boolean,
  ) => {
    const targetPupil = hubData.pupils.find((p) => p.id === pupilId);
    setHubData((prev) => ({
      ...prev,
      pupils: prev.pupils.map((pupil) => {
        if (pupil.id !== pupilId) return pupil;
        const nextWeakStrands =
          applySuggestedStrandsAndTier && result.suggestedWeakStrands.length > 0
            ? Array.from(
                new Set([
                  ...pupil.weakStrands,
                  ...result.suggestedWeakStrands,
                ]),
              )
            : pupil.weakStrands;
        const nextTier = applySuggestedStrandsAndTier
          ? result.suggestedTier === 'Targeted Support'
            ? 'targeted'
            : 'potential'
          : pupil.tier;

        return {
          ...pupil,
          // Preserve existing PTE SAS & Stanine untouched
          inAppBaseline: result,
          weakStrands: nextWeakStrands,
          tier: nextTier,
        };
      }),
    }));

    setToastMessage(
      `Saved In-App Baseline for ${targetPupil?.name ?? 'pupil'} (${result.totalScore}/${result.totalQuestions} · ${result.percentScore}%).`,
    );
  };

  const handleSaveMonthlyCheckin = (
    pupilId: string,
    result: MonthlyCheckinResult,
  ) => {
    const targetPupil = hubData.pupils.find((p) => p.id === pupilId);
    setHubData((prev) => ({
      ...prev,
      pupils: prev.pupils.map((pupil) => {
        if (pupil.id !== pupilId) return pupil;
        return {
          ...pupil,
          // Append chronologically so previous months & baselines are never overwritten
          monthlyCheckins: [...(pupil.monthlyCheckins ?? []), result],
        };
      }),
    }));

    setToastMessage(
      `Saved ${result.monthLabel} Check-in for ${targetPupil?.name ?? 'pupil'} (${result.totalScore}/${result.totalQuestions} · ${result.totalPercent}%).`,
    );
  };

  const handleSaveHfwCheck = (
    pupilId: string,
    check: HfwCheckRecord,
    wordMarks: Record<string, HfwWordMark>,
  ) => {
    const targetPupil = hubData.pupils.find((p) => p.id === pupilId);
    const markToMastery = (mark: HfwWordMark): HfwMasteryStatus => {
      if (mark === 'known') return 'mastered';
      if (mark === 'hesitated') return 'recognises';
      return 'learning';
    };

    setHubData((prev) => ({
      ...prev,
      pupils: prev.pupils.map((pupil) => {
        if (pupil.id !== pupilId) return pupil;
        const nextProgress: Record<string, HfwMasteryStatus> = {
          ...(pupil.hfwProgress ?? {}),
        };
        for (const [wordId, mark] of Object.entries(wordMarks)) {
          nextProgress[wordId] = markToMastery(mark);
        }
        return {
          ...pupil,
          hfwProgress: nextProgress,
          hfwChecks: [...(pupil.hfwChecks ?? []), check],
        };
      }),
    }));

    const bandText = check.band === 'All 100' ? '' : ` (${check.band})`;
    setToastMessage(
      `Saved HFW Check for ${targetPupil?.name ?? 'pupil'} (${check.knownCount}/${check.totalCount} known · ${check.listName}${bandText}).`,
    );
  };

  const handleJumpToHfwCheck = (pupilId?: string) => {
    setHfwMode('check');
    if (pupilId) {
      handleSelectPupilId(pupilId);
      setHfwCheckPupilId(pupilId);
    } else if (selectedPupilId) {
      setHfwCheckPupilId(selectedPupilId);
    }
    setHfwNavNonce((n) => n + 1);
    setActiveTab('hfw');
  };

  const handleSaveLessonPlan = (plan: LessonPlan) => {
    setHubData((prev) => {
      const exists = prev.lessonPlans.some((p) => p.id === plan.id);
      return {
        ...prev,
        lessonPlans: exists
          ? prev.lessonPlans.map((p) => (p.id === plan.id ? plan : p))
          : [plan, ...prev.lessonPlans],
      };
    });
  };

  const handleDeleteLessonPlan = (planId: string) => {
    setHubData((prev) => ({
      ...prev,
      lessonPlans: prev.lessonPlans.filter((p) => p.id !== planId),
    }));
    if (activeProjectorPlanId === planId) {
      setActiveProjectorPlanId(null);
    }
    setToastMessage('Deleted saved lesson plan.');
  };

  const handleOpenPlanInProjector = (plan: LessonPlan) => {
    if (hubData.groups.some((g) => g.id === plan.groupId)) {
      setSelectedGroupId(plan.groupId);
    }
    setActiveProjectorPlanId(plan.id);
    setProjectorViewMode('lesson-board');
    setProjectorStartWordId(null);
    setActiveTab('projector');
    setToastMessage(`Projected "${plan.title}" onto the smartboard.`);
  };

  const handleAppendQuestionsToPlan = (
    targetPlan: LessonPlan,
    newQuestions: QuestionItem[],
  ) => {
    if (newQuestions.length === 0) return;
    setHubData((prev) => {
      const existing = prev.lessonPlans.find((p) => p.id === targetPlan.id);
      if (existing) {
        const updated: LessonPlan = {
          ...existing,
          questions: [...newQuestions, ...existing.questions],
        };
        return {
          ...prev,
          lessonPlans: prev.lessonPlans.map((p) =>
            p.id === updated.id ? updated : p,
          ),
        };
      }
      const created: LessonPlan = {
        ...targetPlan,
        questions: [...newQuestions, ...targetPlan.questions],
      };
      return {
        ...prev,
        lessonPlans: [created, ...prev.lessonPlans],
      };
    });
    setActiveProjectorPlanId(targetPlan.id);
  };

  const handleSaveTeacherLog = (entry: TeacherLogEntry) => {
    setHubData((prev) => {
      const exists = prev.teacherLogs.some((item) => item.id === entry.id);
      return {
        ...prev,
        teacherLogs: exists
          ? prev.teacherLogs.map((item) => (item.id === entry.id ? entry : item))
          : [entry, ...prev.teacherLogs],
      };
    });
    setToastMessage('Teacher observation saved locally.');
  };

  const handleDeleteTeacherLog = (id: string) => {
    setHubData((prev) => ({
      ...prev,
      teacherLogs: prev.teacherLogs.filter((item) => item.id !== id),
    }));
    setToastMessage('Deleted teacher observation.');
  };

  const handleSaveTermReport = (report: TermReportRecord) => {
    setHubData((prev) => {
      const exists = prev.termReports.some((item) => item.id === report.id);
      return {
        ...prev,
        termReports: exists
          ? prev.termReports.map((item) => (item.id === report.id ? report : item))
          : [report, ...prev.termReports],
      };
    });
  };

  const handleDeleteTermReport = (reportId: string) => {
    setHubData((prev) => ({
      ...prev,
      termReports: prev.termReports.filter((item) => item.id !== reportId),
    }));
    setToastMessage('Deleted saved term report draft.');
  };

  const handleVerifyAppPasscode = (attempt: string): boolean => {
    if (attempt.trim() !== appPin) return false;
    setAppSessionUnlocked(true);
    setIsAppUnlocked(true);
    return true;
  };

  const handleLockApp = () => {
    setAppSessionUnlocked(false);
    setIsAppUnlocked(false);
    setIsKioskLocked(false);
  };

  const handleUpdateAppPin = (newPin: string): boolean => {
    const saved = saveStoredAppPin(newPin);
    if (saved) {
      setAppPin(newPin.trim());
      setToastMessage('Hub Entry Passcode updated.');
    }
    return saved;
  };

  const isPupilView = activeTab === 'projector' || activeTab === 'kiosk';

  // Gate entry to the hub behind the calm St Kieran's passcode lock screen until unlocked
  if (!isAppUnlocked) {
    return <AppLockScreen onVerifyPasscode={handleVerifyAppPasscode} />;
  }

  // When PIN-locked Kiosk Mode is active, render ONLY the offline Pupil Kiosk
  if (isKioskLocked) {
    return (
      <PupilKiosk
        pupils={hubData.pupils}
        hfwWords={hubData.hfwWords}
        isLocked
        expectedPin={kioskPin}
        isDefaultPin={isUsingDefaultKioskPin()}
        isDemoMode={workspaceMode === 'demo'}
        onLockRequest={handleLockKiosk}
        onUnlockRequest={handleUnlockKiosk}
        onSaveCheckIn={handleSaveKioskCheckIn}
        onLoadDemoMode={() => switchMode('demo')}
        onOpenPrivacySettings={() => setIsBackupsModalOpen(true)}
      />
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col ${
        isPupilView ? 'bg-[#FEF9E7]' : 'bg-[#F8FAFC]'
      }`}
    >
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'projector') setProjectorStartWordId(null);
          setActiveTab(tab);
        }}
        workspaceMode={workspaceMode}
        groups={hubData.groups}
        pupils={hubData.pupils}
        selectedGroupId={selectedGroupId}
        selectedPupilId={selectedPupilId}
        onSelectGroupId={handleSelectGroupId}
        onSelectPupilId={handleSelectPupilId}
        onToggleDemoMode={handleToggleDemoMode}
        onExitDemoMode={() => switchMode('real')}
        onOpenWhatsNew={() => setIsWhatsNewOpen(true)}
        onOpenApiKey={() => setIsApiKeyModalOpen(true)}
        onOpenBackupsPrivacy={() => setIsBackupsModalOpen(true)}
        onLockApp={handleLockApp}
        hasApiKey={Boolean(apiKey)}
        hasLinkedBackupFile={Boolean(linkedFileHandle)}
        projectorDeckCount={projectorDeckIds.length}
      />

      <main className="flex-1">
        {activeTab === 'home' ? (
          <HomeLaunchpad
            groups={hubData.groups}
            pupils={hubData.pupils}
            runningRecords={hubData.runningRecords ?? []}
            activeGroupId={selectedGroupId}
            activePupilId={selectedPupilId}
            isDemoMode={workspaceMode === 'demo'}
            onSelectGroupId={handleSelectGroupId}
            onSelectPupilId={handleSelectPupilId}
            onStartLessonProjector={() => {
              setProjectorViewMode('lesson-board');
              setActiveTab('projector');
            }}
            onOpenBaselineChecks={() => setActiveTab('baseline')}
            onStartHfwFlashCheck={(pupilId) => handleJumpToHfwCheck(pupilId)}
            onOpenRunningRecord={() => setActiveTab('running-record')}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onLoadDemoMode={() => switchMode('demo')}
          />
        ) : activeTab === 'planner' ? (
          <Planner
            groups={hubData.groups}
            pupils={hubData.pupils}
            lessonPlans={hubData.lessonPlans}
            teacherLogs={hubData.teacherLogs}
            selectedGroupId={selectedGroupId}
            onSelectGroupId={handleSelectGroupId}
            apiKey={apiKey}
            isDemoMode={workspaceMode === 'demo'}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onSavePlan={handleSaveLessonPlan}
            onDeletePlan={handleDeleteLessonPlan}
            onOpenInProjector={handleOpenPlanInProjector}
            onGoToBaseline={() => setActiveTab('baseline')}
            onLoadDemoMode={() => switchMode('demo')}
          />
        ) : activeTab === 'baseline' ? (
          <BaselineCheckin
            groups={hubData.groups}
            pupils={hubData.pupils}
            isDemoMode={workspaceMode === 'demo'}
            onAddPupil={handleAddPupil}
            onUpdatePupil={handleUpdatePupil}
            onDeletePupil={handleDeletePupil}
            onBulkImport={handleBulkImportBaselines}
            onSaveInAppBaseline={handleSaveInAppBaseline}
            onSaveMonthlyCheckin={handleSaveMonthlyCheckin}
            onCheckHfwForPupil={handleJumpToHfwCheck}
            onLoadDemoMode={() => switchMode('demo')}
          />
        ) : activeTab === 'hfw' ? (
          <HfwTab
            words={hubData.hfwWords}
            groups={hubData.groups}
            pupils={hubData.pupils}
            selectedPupilId={selectedPupilId}
            onSelectPupilId={handleSelectPupilId}
            isDemoMode={workspaceMode === 'demo'}
            initialMode={hfwMode}
            preselectedPupilId={hfwCheckPupilId}
            navNonce={hfwNavNonce}
            projectorDeckIds={projectorDeckIds}
            onAddWord={handleAddWord}
            onDeleteWord={handleDeleteWord}
            onSendToProjector={handleSendToProjector}
            onSaveHfwCheck={handleSaveHfwCheck}
            onGoToBaseline={() => setActiveTab('baseline')}
            onLoadDemoMode={() => switchMode('demo')}
          />
        ) : activeTab === 'running-record' ? (
          <RunningRecord
            pupils={hubData.pupils}
            runningRecords={hubData.runningRecords ?? []}
            apiKey={apiKey}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onSaveRecord={handleSaveRunningRecord}
            onDeleteRecord={handleDeleteRunningRecord}
          />
        ) : activeTab === 'projector' ? (
          <LessonProjector
            groups={hubData.groups}
            lessonPlans={hubData.lessonPlans}
            selectedGroupId={selectedGroupId}
            onSelectGroupId={handleSelectGroupId}
            activePlanId={activeProjectorPlanId}
            onSelectPlanId={setActiveProjectorPlanId}
            initialMode={projectorViewMode}
            apiKey={apiKey}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onAppendQuestionsToPlan={handleAppendQuestionsToPlan}
            onGoToPlanner={() => setActiveTab('planner')}
            allWords={hubData.hfwWords}
            projectorDeckIds={projectorDeckIds}
            projectorDeckLabel={projectorDeckLabel}
            projectorListName={projectorListName}
            projectorBand={projectorBand}
            initialWordId={projectorStartWordId}
            onSelectDeckSource={handleSelectDeckSource}
            onGoToHfwTab={() => setActiveTab('hfw')}
            pupils={hubData.pupils}
            selectedPupilId={selectedPupilId}
            onSelectPupilId={handleSelectPupilId}
            isDemoMode={workspaceMode === 'demo'}
            onSaveHfwCheck={handleSaveHfwCheck}
            onGoToBaseline={() => setActiveTab('baseline')}
            onLoadDemoMode={() => switchMode('demo')}
          />
        ) : activeTab === 'kiosk' ? (
          <PupilKiosk
            pupils={hubData.pupils}
            hfwWords={hubData.hfwWords}
            isLocked={false}
            expectedPin={kioskPin}
            isDefaultPin={isUsingDefaultKioskPin()}
            isDemoMode={workspaceMode === 'demo'}
            onLockRequest={handleLockKiosk}
            onUnlockRequest={handleUnlockKiosk}
            onSaveCheckIn={handleSaveKioskCheckIn}
            onLoadDemoMode={() => switchMode('demo')}
            onOpenPrivacySettings={() => setIsBackupsModalOpen(true)}
          />
        ) : activeTab === 'progress' ? (
          <Progress
            groups={hubData.groups}
            pupils={hubData.pupils}
            runningRecords={hubData.runningRecords ?? []}
            isDemoMode={workspaceMode === 'demo'}
            onGoToBaseline={() => setActiveTab('baseline')}
            onCheckHfwForPupil={handleJumpToHfwCheck}
            onLoadDemoMode={() => switchMode('demo')}
          />
        ) : activeTab === 'teacher-log' ? (
          <TeacherLog
            groups={hubData.groups}
            pupils={hubData.pupils}
            lessonPlans={hubData.lessonPlans}
            teacherLogs={hubData.teacherLogs}
            isDemoMode={workspaceMode === 'demo'}
            onSaveLog={handleSaveTeacherLog}
            onDeleteLog={handleDeleteTeacherLog}
          />
        ) : (
          <TermReport
            groups={hubData.groups}
            pupils={hubData.pupils}
            hfwWords={hubData.hfwWords}
            runningRecords={hubData.runningRecords ?? []}
            teacherLogs={hubData.teacherLogs}
            termReports={hubData.termReports}
            apiKey={apiKey}
            isDemoMode={workspaceMode === 'demo'}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
            onSaveReport={handleSaveTermReport}
            onDeleteReport={handleDeleteTermReport}
            onGoToBaseline={() => setActiveTab('baseline')}
            onLoadDemoMode={() => switchMode('demo')}
          />
        )}
      </main>

      {/* Modals */}
      <WhatsNewModal
        isOpen={isWhatsNewOpen}
        onClose={handleCloseWhatsNew}
      />
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        currentApiKey={apiKey}
        onClose={() => setIsApiKeyModalOpen(false)}
        onSave={handleSaveApiKey}
        onClear={handleClearApiKey}
      />
      <BackupsPrivacyModal
        isOpen={isBackupsModalOpen}
        onClose={() => setIsBackupsModalOpen(false)}
        workspaceMode={workspaceMode}
        hubData={hubData}
        onImportWorkspace={handleImportWorkspace}
        linkedFileHandle={linkedFileHandle}
        lastAutoSaveAt={lastAutoSaveAt}
        autoSaveError={autoSaveError}
        onLinkBackupFile={handleLinkBackupFile}
        onSaveNowToLinkedFile={handleSaveNowToLinkedFile}
        onUnlinkBackupFile={handleUnlinkBackupFile}
        currentAppPin={appPin}
        onUpdateAppPin={handleUpdateAppPin}
        currentKioskPin={kioskPin}
        onUpdateKioskPin={handleUpdateKioskPin}
      />

      {/* Quiet Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg border border-slate-700 animate-card-reveal"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
