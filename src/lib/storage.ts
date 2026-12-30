import {
  createDemoSandboxData,
  createEmptyRealData,
} from '../data/demoData';
import { STARTER_HFW_WORDS, resolveHfwBand } from '../data/hfwWords';
import {
  HighFrequencyWord,
  LiteracyHubData,
  WORD_LISTS,
  WordListName,
} from '../types/literacy';

export const STORAGE_KEYS = {
  REAL_DATA: 'st_kierans_literacy_real_v1',
  DEMO_DATA: 'st_kierans_literacy_demo_v1',
  API_KEY: 'st_kierans_literacy_api_key',
  VERSION: 'st_kierans_literacy_version',
  KIOSK_PIN: 'st_kierans_literacy_kiosk_pin',
  APP_PIN: 'st_kierans_literacy_app_pin',
} as const;

export const SESSION_KEYS = {
  UNLOCKED: 'st_kierans_literacy_unlocked',
} as const;

export const APP_VERSION = '1.0.0';
export const TARGET_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_KIOSK_PIN = '1234';
export const DEFAULT_APP_PIN = '112233';

export type WorkspaceMode = 'real' | 'demo';

function safeGetItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

function safeRemoveItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors gracefully
  }
}

export function isValidHubData(value: unknown): value is LiteracyHubData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<LiteracyHubData>;
  return (
    Array.isArray(candidate.groups) &&
    Array.isArray(candidate.pupils) &&
    Array.isArray(candidate.hfwWords) &&
    Array.isArray(candidate.lessonPlans) &&
    Array.isArray(candidate.teacherLogs) &&
    Array.isArray(candidate.termReports)
  );
}

function mapLegacyListName(listName: string): WordListName {
  if ((WORD_LISTS as string[]).includes(listName)) {
    return listName as WordListName;
  }
  if (listName === 'Next 200') return 'Second 100';
  return 'Third 100';
}

export function normalizeHubData(data: LiteracyHubData): LiteracyHubData {
  const starterIds = new Set(STARTER_HFW_WORDS.map((w) => w.id));
  const hasAllStarters =
    data.hfwWords.length >= STARTER_HFW_WORDS.length &&
    STARTER_HFW_WORDS.every((starter) =>
      data.hfwWords.some(
        (existing) =>
          existing.id === starter.id &&
          (WORD_LISTS as string[]).includes(existing.listName),
      ),
    );

  if (hasAllStarters) {
    // Ensure every word carries a resolved 10-word band
    let needsBandPatch = false;
    const listCounters: Record<WordListName, number> = {
      'First 100': 0,
      'Second 100': 0,
      'Third 100': 0,
    };
    const updatedWords = data.hfwWords.map((word) => {
      const normalizedList = mapLegacyListName(word.listName);
      const indexInList = listCounters[normalizedList];
      listCounters[normalizedList] += 1;
      const band = resolveHfwBand(word, indexInList);
      if (word.band !== band || word.listName !== normalizedList) {
        needsBandPatch = true;
        return { ...word, listName: normalizedList, band };
      }
      return word;
    });
    return needsBandPatch ? { ...data, hfwWords: updatedWords } : data;
  }

  // Upgrade legacy 30-word bank to the full 300-word bank while keeping custom words
  const customWords: HighFrequencyWord[] = data.hfwWords
    .filter((w) => w.isCustom && !starterIds.has(w.id))
    .map((w, idx) => {
      const normalizedList = mapLegacyListName(w.listName);
      return {
        ...w,
        listName: normalizedList,
        band: resolveHfwBand(w, idx),
      };
    });

  return {
    ...data,
    hfwWords: [
      ...customWords,
      ...STARTER_HFW_WORDS.map((item) => ({ ...item })),
    ],
  };
}

export function loadWorkspaceData(mode: WorkspaceMode): LiteracyHubData {
  const key = mode === 'demo' ? STORAGE_KEYS.DEMO_DATA : STORAGE_KEYS.REAL_DATA;
  const raw = safeGetItem(key);

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (isValidHubData(parsed)) {
        // If an older demo sandbox seed (2 groups / 3 pupils) is cached, refresh it cleanly
        if (
          mode === 'demo' &&
          parsed.groups.length < 4 &&
          parsed.groups.some((g) => g.id === 'grp-p5-lough')
        ) {
          const upgradedDemo = createDemoSandboxData();
          saveWorkspaceData('demo', upgradedDemo);
          return upgradedDemo;
        }
        const normalized = normalizeHubData(parsed);
        if (normalized !== parsed) {
          saveWorkspaceData(mode, normalized);
        }
        return normalized;
      }
    } catch {
      // Fall back to clean seed below
    }
  }

  const seeded = mode === 'demo' ? createDemoSandboxData() : createEmptyRealData();
  saveWorkspaceData(mode, seeded);
  return seeded;
}

export function saveWorkspaceData(mode: WorkspaceMode, data: LiteracyHubData): void {
  const key = mode === 'demo' ? STORAGE_KEYS.DEMO_DATA : STORAGE_KEYS.REAL_DATA;
  safeSetItem(key, JSON.stringify(data));
}

export function resetDemoSandboxData(): LiteracyHubData {
  const freshDemo = createDemoSandboxData();
  saveWorkspaceData('demo', freshDemo);
  return freshDemo;
}

export function getStoredApiKey(): string {
  return safeGetItem(STORAGE_KEYS.API_KEY) ?? '';
}

export function saveStoredApiKey(apiKey: string): void {
  const trimmed = apiKey.trim();
  if (!trimmed) {
    safeRemoveItem(STORAGE_KEYS.API_KEY);
    return;
  }
  safeSetItem(STORAGE_KEYS.API_KEY, trimmed);
}

export function clearStoredApiKey(): void {
  safeRemoveItem(STORAGE_KEYS.API_KEY);
}

export function getLastSeenVersion(): string | null {
  return safeGetItem(STORAGE_KEYS.VERSION);
}

export function saveSeenVersion(version: string = APP_VERSION): void {
  safeSetItem(STORAGE_KEYS.VERSION, version);
}

export function getStoredKioskPin(): string {
  const saved = safeGetItem(STORAGE_KEYS.KIOSK_PIN);
  if (saved && /^\d{4,8}$/.test(saved)) {
    return saved;
  }
  return DEFAULT_KIOSK_PIN;
}

export function isUsingDefaultKioskPin(): boolean {
  const saved = safeGetItem(STORAGE_KEYS.KIOSK_PIN);
  return !saved || saved === DEFAULT_KIOSK_PIN;
}

export function saveStoredKioskPin(pin: string): boolean {
  const cleaned = pin.trim();
  if (!/^\d{4,8}$/.test(cleaned)) {
    return false;
  }
  safeSetItem(STORAGE_KEYS.KIOSK_PIN, cleaned);
  return true;
}

export function getStoredAppPin(): string {
  const saved = safeGetItem(STORAGE_KEYS.APP_PIN);
  if (saved && saved.trim().length >= 4) {
    return saved.trim();
  }
  return DEFAULT_APP_PIN;
}

export function saveStoredAppPin(pin: string): boolean {
  const cleaned = pin.trim();
  if (cleaned.length < 4 || cleaned.length > 20) {
    return false;
  }
  safeSetItem(STORAGE_KEYS.APP_PIN, cleaned);
  return true;
}

export function isAppSessionUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEYS.UNLOCKED) === 'true';
  } catch {
    return false;
  }
}

export function setAppSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(SESSION_KEYS.UNLOCKED, 'true');
    } else {
      window.sessionStorage.removeItem(SESSION_KEYS.UNLOCKED);
    }
  } catch {
    // Ignore sessionStorage errors gracefully
  }
}
