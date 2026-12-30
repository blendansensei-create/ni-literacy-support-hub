export type LiteracyStrandId =
  | 'talking-listening'
  | 'reading-comprehension'
  | 'reading-phonics'
  | 'writing-composition'
  | 'writing-gps';

export type LiteracyStrandName =
  | 'Talking & Listening'
  | 'Reading: Comprehension & Inference'
  | 'Reading: Phonics & Fluency'
  | 'Writing: Composition & Structure'
  | 'Writing: Grammar, Punctuation & Spelling';

export type YearGroup = 'P4' | 'P5' | 'P6' | 'P7';

export type WordListName = 'First 100' | 'Second 100' | 'Third 100';

export type HfwBand =
  | '1–10'
  | '11–20'
  | '21–30'
  | '31–40'
  | '41–50'
  | '51–60'
  | '61–70'
  | '71–80'
  | '81–90'
  | '91–100';

export type HfwMasteryStatus = 'learning' | 'recognises' | 'mastered';

export type LessonPhase =
  | 'Warm-Up Retrieval'
  | 'Core Lesson Focus'
  | 'Stretch & Reasoning';

export type PupilTier = 'targeted' | 'potential';

export type TabId =
  | 'home'
  | 'planner'
  | 'baseline'
  | 'hfw'
  | 'running-record'
  | 'progress'
  | 'teacher-log'
  | 'term-report'
  | 'projector'
  | 'kiosk';

export interface StrandDefinition {
  id: LiteracyStrandId;
  name: LiteracyStrandName;
  shortName: string;
  colorName: 'indigo' | 'emerald' | 'sky' | 'amber' | 'rose';
  teacherText: string;
  teacherDot: string;
  teacherSoftBg: string;
  teacherBorder: string;
  smartboardButton: string;
  smartboardButtonActive: string;
  smartboardText: string;
  smartboardSoft: string;
}

export const LITERACY_STRANDS: StrandDefinition[] = [
  {
    id: 'talking-listening',
    name: 'Talking & Listening',
    shortName: 'Talking & Listening',
    colorName: 'indigo',
    teacherText: 'text-indigo-700',
    teacherDot: 'bg-indigo-600',
    teacherSoftBg: 'bg-indigo-50',
    teacherBorder: 'border-indigo-200',
    smartboardButton:
      'bg-indigo-600 hover:bg-indigo-700 text-white shadow-[0_3px_0_#3730a3]',
    smartboardButtonActive:
      'bg-indigo-700 text-white ring-2 ring-indigo-300 shadow-[0_2px_0_#312e81]',
    smartboardText: 'text-indigo-800',
    smartboardSoft: 'bg-indigo-50 border-indigo-200',
  },
  {
    id: 'reading-comprehension',
    name: 'Reading: Comprehension & Inference',
    shortName: 'Comprehension & Inference',
    colorName: 'emerald',
    teacherText: 'text-emerald-700',
    teacherDot: 'bg-emerald-600',
    teacherSoftBg: 'bg-emerald-50',
    teacherBorder: 'border-emerald-200',
    smartboardButton:
      'bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_3px_0_#065f46]',
    smartboardButtonActive:
      'bg-emerald-700 text-white ring-2 ring-emerald-300 shadow-[0_2px_0_#064e3b]',
    smartboardText: 'text-emerald-800',
    smartboardSoft: 'bg-emerald-50 border-emerald-200',
  },
  {
    id: 'reading-phonics',
    name: 'Reading: Phonics & Fluency',
    shortName: 'Phonics & Fluency',
    colorName: 'sky',
    teacherText: 'text-sky-700',
    teacherDot: 'bg-sky-600',
    teacherSoftBg: 'bg-sky-50',
    teacherBorder: 'border-sky-200',
    smartboardButton:
      'bg-sky-600 hover:bg-sky-700 text-white shadow-[0_3px_0_#075985]',
    smartboardButtonActive:
      'bg-sky-700 text-white ring-2 ring-sky-300 shadow-[0_2px_0_#0c4a6e]',
    smartboardText: 'text-sky-800',
    smartboardSoft: 'bg-sky-50 border-sky-200',
  },
  {
    id: 'writing-composition',
    name: 'Writing: Composition & Structure',
    shortName: 'Composition & Structure',
    colorName: 'amber',
    teacherText: 'text-amber-700',
    teacherDot: 'bg-amber-500',
    teacherSoftBg: 'bg-amber-50',
    teacherBorder: 'border-amber-200',
    smartboardButton:
      'bg-amber-500 hover:bg-amber-600 text-slate-900 shadow-[0_3px_0_#b45309]',
    smartboardButtonActive:
      'bg-amber-600 text-white ring-2 ring-amber-300 shadow-[0_2px_0_#92400e]',
    smartboardText: 'text-amber-900',
    smartboardSoft: 'bg-amber-50 border-amber-200',
  },
  {
    id: 'writing-gps',
    name: 'Writing: Grammar, Punctuation & Spelling',
    shortName: 'Grammar, Punct. & Spelling',
    colorName: 'rose',
    teacherText: 'text-rose-700',
    teacherDot: 'bg-rose-600',
    teacherSoftBg: 'bg-rose-50',
    teacherBorder: 'border-rose-200',
    smartboardButton:
      'bg-rose-600 hover:bg-rose-700 text-white shadow-[0_3px_0_#9f1239]',
    smartboardButtonActive:
      'bg-rose-700 text-white ring-2 ring-rose-300 shadow-[0_2px_0_#881337]',
    smartboardText: 'text-rose-800',
    smartboardSoft: 'bg-rose-50 border-rose-200',
  },
];

export const LESSON_PHASES: LessonPhase[] = [
  'Warm-Up Retrieval',
  'Core Lesson Focus',
  'Stretch & Reasoning',
];

export const WORD_LISTS: WordListName[] = [
  'First 100',
  'Second 100',
  'Third 100',
];

export interface Group {
  id: string;
  name: string;
  yearGroup: YearGroup;
  focusStrands: LiteracyStrandName[];
}

export type KioskConfidenceLabel =
  | 'Still Learning'
  | 'Getting There'
  | 'Feeling Confident';

export interface PupilCheckIn {
  id: string;
  date: string;
  strand: LiteracyStrandName;
  confidence: 1 | 2 | 3 | 4 | 5;
  confidenceLabel?: KioskConfidenceLabel;
  practisedWordId?: string;
  practisedWord?: string;
  score?: number;
  note?: string;
}

export type QuickCheckSuggestedTier =
  | 'Targeted Support'
  | 'Capable / Below Potential'
  | 'On Track';

export type BaselineLevel = 'Foundation' | YearGroup;

export interface InAppBaselineResult {
  date: string;
  yearGroup: BaselineLevel;
  readingScore: number;
  readingTotal: number;
  gpsScore: number;
  gpsTotal: number;
  totalScore: number;
  totalQuestions: number;
  percentScore: number;
  suggestedWeakStrands: LiteracyStrandName[];
  suggestedTier: QuickCheckSuggestedTier;
}

export type MonthlyCheckinSetKey = 'A' | 'B' | 'C';

export interface MonthlyCheckinResult {
  id: string;
  date: string;
  monthLabel: string;
  yearGroup: YearGroup;
  setId: string;
  setKey: MonthlyCheckinSetKey;
  readingScore: number;
  readingTotal: number;
  gpsScore: number;
  gpsTotal: number;
  totalScore: number;
  totalQuestions: number;
  totalPercent: number;
  flaggedStrands: LiteracyStrandName[];
}

export type HfwWordMark = 'known' | 'hesitated' | 'unknown';

export interface HfwCheckRecord {
  id: string;
  date: string;
  listName: WordListName;
  band: HfwBand | 'All 100';
  knownCount: number;
  hesitatedCount: number;
  unknownCount: number;
  totalCount: number;
  unknownWords: string[];
  hesitatedWords?: string[];
}

export interface Pupil {
  id: string;
  code: string;
  name: string;
  groupId: string;
  sas?: number;
  stanine?: number;
  weakStrands: LiteracyStrandName[];
  checkIns: PupilCheckIn[];
  tier: PupilTier;
  hfwProgress?: Record<string, HfwMasteryStatus>;
  hfwChecks?: HfwCheckRecord[];
  inAppBaseline?: InAppBaselineResult;
  monthlyCheckins?: MonthlyCheckinResult[];
}

export interface HighFrequencyWord {
  id: string;
  word: string;
  listName: WordListName;
  band?: string;
  trickyPart?: string;
  exampleSentence?: string;
  isCustom?: boolean;
}

export interface QuestionItem {
  id: string;
  phase: LessonPhase;
  strand: LiteracyStrandName;
  prompt: string;
  answer: string;
  hint?: string;
}

export interface LessonPlan {
  id: string;
  title: string;
  groupId: string;
  yearGroup: YearGroup;
  date: string;
  primaryStrand: LiteracyStrandName;
  focusStrands?: LiteracyStrandName[];
  objective: string;
  successCriteria: string[];
  questions: QuestionItem[];
  hfwWordIds: string[];
  notes?: string;
  resources?: string;
  phaseOutlines?: {
    warmUp: string;
    coreFocus: string;
    stretchReasoning: string;
  };
}

export interface TeacherLogEntry {
  id: string;
  date: string;
  groupId: string;
  pupilIds: string[];
  strand: LiteracyStrandName;
  strands?: LiteracyStrandName[];
  lessonPlanId?: string;
  lessonTitle?: string;
  positiveComments?: string[];
  developmentComments?: string[];
  includeInTermReport?: boolean;
  summary: string;
  nextSteps: string;
}

export interface TermReport {
  id: string;
  termLabel: string;
  academicYear: string;
  groupId: string;
  pupilId?: string;
  draftText?: string;
  createdAt: string;
  overview: string;
  keyStrengths: string[];
  priorityTargets: string[];
  pupilNotes: Array<{
    pupilId: string;
    code: string;
    tier: PupilTier;
    progressNote: string;
  }>;
}

export interface RunningRecordEntry {
  id: string;
  date: string;
  pupilId?: string;
  pupilCode?: string;
  bandId: string;
  passageTitle: string;
  totalWords: number;
  errors: number;
  selfCorrections: number;
  accuracyPercent: number;
  readingLevel: 'Independent' | 'Instructional' | 'Hard';
  wcpm?: number;
  comprehensionScore?: number;
  notes?: string;
}

export interface LiteracyHubData {
  groups: Group[];
  pupils: Pupil[];
  hfwWords: HighFrequencyWord[];
  lessonPlans: LessonPlan[];
  teacherLogs: TeacherLogEntry[];
  termReports: TermReport[];
  runningRecords?: RunningRecordEntry[];
}

export interface TabDefinition {
  id: TabId;
  label: string;
  shortLabel: string;
  audience: 'teacher' | 'pupil';
  description: string;
}

export const HUB_TABS: TabDefinition[] = [
  {
    id: 'home',
    label: 'Home',
    shortLabel: 'Home',
    audience: 'teacher',
    description: 'Daily classroom launchpad for quick access to projector, checks, HFW flash, and running records.',
  },
  {
    id: 'planner',
    label: 'Planner',
    shortLabel: 'Planner',
    audience: 'teacher',
    description: 'Plan structured 3-phase literacy sessions aligned to NI CCEA strands.',
  },
  {
    id: 'baseline',
    label: 'Baseline Check-in',
    shortLabel: 'Baseline',
    audience: 'teacher',
    description: 'Capture GL Assessment PTE baseline scores, SAS, stanines, and target tiers.',
  },
  {
    id: 'hfw',
    label: 'High-Frequency Words',
    shortLabel: 'HFW Bank',
    audience: 'teacher',
    description: 'Browse, filter, add custom words, highlight tricky parts, and send decks to the projector.',
  },
  {
    id: 'running-record',
    label: 'Running Record',
    shortLabel: 'Running Rec.',
    audience: 'teacher',
    description: 'Conduct live tap-to-mark reading checks matched to UK Book Bands and Oxford Levels.',
  },
  {
    id: 'progress',
    label: 'Progress',
    shortLabel: 'Progress',
    audience: 'teacher',
    description: 'Track longitudinal pupil confidence and HFW mastery across intervention cycles.',
  },
  {
    id: 'teacher-log',
    label: 'Teacher Log',
    shortLabel: 'Teacher Log',
    audience: 'teacher',
    description: 'Record concise session reflections, misconceptions, and next teaching steps.',
  },
  {
    id: 'term-report',
    label: 'Term Report',
    shortLabel: 'Term Report',
    audience: 'teacher',
    description: 'Compile termly literacy impact summaries for leadership and parent meetings.',
  },
  {
    id: 'projector',
    label: 'Lesson Projector',
    shortLabel: 'Projector',
    audience: 'pupil',
    description: 'Classroom smartboard display for HFW Flash cards and 3-phase lesson prompts.',
  },
  {
    id: 'kiosk',
    label: 'Pupil Check-In Kiosk',
    shortLabel: 'Check-In Kiosk',
    audience: 'pupil',
    description: 'Simple tablet-friendly pupil check-in view for quick literacy confidence ratings.',
  },
];

export function getStrandDefinition(strandName: LiteracyStrandName): StrandDefinition {
  return (
    LITERACY_STRANDS.find((strand) => strand.name === strandName) ?? LITERACY_STRANDS[0]
  );
}
