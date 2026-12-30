import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  Group,
  InAppBaselineResult,
  LITERACY_STRANDS,
  LiteracyStrandName,
  MonthlyCheckinResult,
  Pupil,
  PupilTier,
  YearGroup,
  getStrandDefinition,
} from '../types/literacy';
import { BaselineTestModal } from './BaselineTestModal';
import { MonthlyCheckinModal } from './MonthlyCheckinModal';

export interface BulkBaselineImportItem {
  pupil: Omit<Pupil, 'id'>;
  targetGroupName: string;
  yearGroup: YearGroup;
}

interface BaselineCheckinProps {
  groups: Group[];
  pupils: Pupil[];
  isDemoMode: boolean;
  onAddPupil: (pupil: Omit<Pupil, 'id'>, newGroup?: Omit<Group, 'id'>) => void;
  onUpdatePupil: (pupil: Pupil, newGroup?: Omit<Group, 'id'>) => void;
  onDeletePupil: (pupilId: string) => void;
  onBulkImport: (items: BulkBaselineImportItem[]) => void;
  onSaveInAppBaseline: (
    pupilId: string,
    result: InAppBaselineResult,
    applySuggestedStrandsAndTier: boolean,
  ) => void;
  onSaveMonthlyCheckin: (pupilId: string, result: MonthlyCheckinResult) => void;
  onCheckHfwForPupil: (pupilId: string) => void;
  onLoadDemoMode: () => void;
}

const YEAR_GROUPS: YearGroup[] = ['P4', 'P5', 'P6', 'P7'];

const SAMPLE_CSV_CONTENT = [
  'Name,Year/Group,SAS,Stanine,Weak Strands',
  'Aoife Gallagher,P4 Reading Foundations,82,3,"Phonics & Fluency; Comprehension & Inference"',
  'Darragh O\'Neill,P4 Reading Foundations,79,2,"Phonics & Fluency; Grammar, Punctuation & Spelling"',
  'Eimear Maguire,P5 Fluency & Comprehension,86,3,"Comprehension & Inference; Talking & Listening"',
  'Senan Byrne,P6 Inference & Writing Boost,98,5,"Composition & Structure; Comprehension & Inference"',
  'Niamh Doherty,P7 PTE Stretch & GPS,102,5,"Grammar, Punctuation & Spelling; Composition & Structure"',
].join('\n');

/** Estimate standard GL Assessment PTE Stanine (1–9) from SAS. */
function estimateStanineFromSas(sas: number): number {
  if (sas <= 73) return 1;
  if (sas <= 81) return 2;
  if (sas <= 88) return 3;
  if (sas <= 96) return 4;
  if (sas <= 103) return 5;
  if (sas <= 111) return 6;
  if (sas <= 118) return 7;
  if (sas <= 126) return 8;
  return 9;
}

function inferTierFromScores(sas: number, stanine: number): PupilTier {
  return sas < 90 || stanine <= 3 ? 'targeted' : 'potential';
}

function clampSas(value: number): number {
  if (!Number.isFinite(value)) return 90;
  return Math.max(69, Math.min(141, Math.round(value)));
}

function clampStanine(value: number): number {
  if (!Number.isFinite(value)) return 4;
  return Math.max(1, Math.min(9, Math.round(value)));
}

/** Extract single-letter group prefix (e.g. "A" from "Pupil A1") if present. */
function extractCodeLetter(code: string): string | null {
  const match = code.trim().match(/^Pupil\s+([A-Z])(\d+)$/i);
  return match ? match[1].toUpperCase() : null;
}

/** Generate the next collision-free anonymous code for a given group or new group letter. */
function getNextAnonymousCode(
  existingPupils: Pupil[],
  groupId: string | null,
  extraUsedCodes: Set<string> = new Set(),
  preferredLetter?: string,
): string {
  const used = new Set<string>([
    ...existingPupils.map((p) => p.code.trim().toLowerCase()),
    ...Array.from(extraUsedCodes).map((c) => c.trim().toLowerCase()),
  ]);

  let letter = preferredLetter?.toUpperCase() ?? null;

  if (!letter && groupId) {
    const groupPupils = existingPupils.filter((p) => p.groupId === groupId);
    for (const p of groupPupils) {
      const found = extractCodeLetter(p.code);
      if (found) {
        letter = found;
        break;
      }
    }
  }

  if (!letter) {
    const usedLetters = new Set<string>();
    for (const p of existingPupils) {
      const found = extractCodeLetter(p.code);
      if (found) usedLetters.add(found);
    }
    for (const code of extraUsedCodes) {
      const found = extractCodeLetter(code);
      if (found) usedLetters.add(found);
    }
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < alphabet.length; i += 1) {
      if (!usedLetters.has(alphabet[i])) {
        letter = alphabet[i];
        break;
      }
    }
    if (!letter) letter = 'Z';
  }

  let index = 1;
  while (used.has(`pupil ${letter}${index}`.toLowerCase())) {
    index += 1;
  }
  return `Pupil ${letter}${index}`;
}

/** Parse one delimited line (handles quoted CSV fields or tab-separated Excel/SIMS rows). */
function splitDelimitedLine(line: string, delimiter: '\t' | ','): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((cell) => cell.trim().replace(/^"|"$/g, ''));
  }

  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/** Match user/SIMS text tokens to canonical NI CCEA LiteracyStrandName values. */
function parseWeakStrandsText(raw: string): LiteracyStrandName[] {
  if (!raw.trim()) return [];
  const tokens = raw
    .split(/[;|/]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const matched: LiteracyStrandName[] = [];
  const addUnique = (strand: LiteracyStrandName) => {
    if (!matched.includes(strand)) matched.push(strand);
  };

  for (const token of tokens) {
    const lower = token.toLowerCase();
    if (
      lower.includes('talk') ||
      lower.includes('listen') ||
      lower.includes('oral') ||
      lower.includes('t&l')
    ) {
      addUnique('Talking & Listening');
    }
    if (
      lower.includes('comp') ||
      lower.includes('infer') ||
      lower.includes('deduct')
    ) {
      addUnique('Reading: Comprehension & Inference');
    }
    if (
      lower.includes('phon') ||
      lower.includes('fluen') ||
      lower.includes('decod') ||
      lower.includes('hfw')
    ) {
      addUnique('Reading: Phonics & Fluency');
    }
    if (
      lower.includes('compos') ||
      lower.includes('struct') ||
      lower.includes('paragraph') ||
      lower.includes('planning')
    ) {
      addUnique('Writing: Composition & Structure');
    }
    if (
      lower.includes('gps') ||
      lower.includes('spag') ||
      lower.includes('gramm') ||
      lower.includes('punct') ||
      lower.includes('spell')
    ) {
      addUnique('Writing: Grammar, Punctuation & Spelling');
    }
  }

  return matched;
}

/** Parse "Year/Group" column into a YearGroup and clean target group name. */
function parseYearAndGroup(
  raw: string,
  existingGroups: Group[],
): { yearGroup: YearGroup; groupName: string; matchedGroup: Group | null } {
  const cleaned = raw.trim();
  if (!cleaned) {
    const fallback = existingGroups[0] ?? null;
    return {
      yearGroup: fallback?.yearGroup ?? 'P5',
      groupName: fallback?.name ?? 'P5 Literacy Support',
      matchedGroup: fallback,
    };
  }

  // Exact or near-exact group name match
  const exact = existingGroups.find(
    (g) => g.name.toLowerCase() === cleaned.toLowerCase(),
  );
  if (exact) {
    return {
      yearGroup: exact.yearGroup,
      groupName: exact.name,
      matchedGroup: exact,
    };
  }

  // Detect P4–P7 (or Primary 4–7 / Year 4–7)
  const yearMatch = cleaned.match(/\b(?:P|Primary\s*|Year\s*|Y)([4-7])\b/i);
  const detectedYear = (
    yearMatch ? `P${yearMatch[1]}` : 'P5'
  ) as YearGroup;

  // If the cell is just "P4" / "P5" / "P6" / "P7", match first existing group for that year if available
  const isBareYear = /^(?:P|Primary\s*|Year\s*|Y)[4-7]$/i.test(cleaned);
  if (isBareYear) {
    const sameYearGroup = existingGroups.find(
      (g) => g.yearGroup === detectedYear,
    );
    if (sameYearGroup) {
      return {
        yearGroup: sameYearGroup.yearGroup,
        groupName: sameYearGroup.name,
        matchedGroup: sameYearGroup,
      };
    }
    return {
      yearGroup: detectedYear,
      groupName: `${detectedYear} Literacy Support`,
      matchedGroup: null,
    };
  }

  // Partial match against existing group name
  const partial = existingGroups.find(
    (g) =>
      g.name.toLowerCase().includes(cleaned.toLowerCase()) ||
      cleaned.toLowerCase().includes(g.name.toLowerCase()),
  );
  if (partial) {
    return {
      yearGroup: partial.yearGroup,
      groupName: partial.name,
      matchedGroup: partial,
    };
  }

  return {
    yearGroup: detectedYear,
    groupName: cleaned,
    matchedGroup: null,
  };
}

interface ParsedBulkRow {
  rowNumber: number;
  code: string;
  name: string;
  yearGroup: YearGroup;
  targetGroupName: string;
  existingGroupId: string | null;
  isNewGroup: boolean;
  sas: number;
  stanine: number;
  tier: PupilTier;
  weakStrands: LiteracyStrandName[];
  note?: string;
}

function parseBulkBaselineInput(
  rawText: string,
  existingGroups: Group[],
  existingPupils: Pupil[],
): { rows: ParsedBulkRow[]; warnings: string[] } {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return { rows: [], warnings: [] };

  const rows: ParsedBulkRow[] = [];
  const warnings: string[] = [];
  const reservedCodes = new Set<string>();
  const newGroupLetters = new Map<string, string>();

  const usedLetters = new Set<string>();
  for (const p of existingPupils) {
    const l = extractCodeLetter(p.code);
    if (l) usedLetters.add(l);
  }

  const pickLetterForNewGroup = (groupKey: string): string => {
    const existing = newGroupLetters.get(groupKey);
    if (existing) return existing;
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < alphabet.length; i += 1) {
      if (!usedLetters.has(alphabet[i])) {
        usedLetters.add(alphabet[i]);
        newGroupLetters.set(groupKey, alphabet[i]);
        return alphabet[i];
      }
    }
    newGroupLetters.set(groupKey, 'Z');
    return 'Z';
  };

  lines.forEach((line, idx) => {
    const delimiter: '\t' | ',' = line.includes('\t') ? '\t' : ',';
    const cells = splitDelimitedLine(line, delimiter);

    // Skip header row automatically
    if (
      idx === 0 &&
      cells.length >= 2 &&
      /^(pupil\s*)?name$|^student$/i.test(cells[0])
    ) {
      return;
    }

    const name = (cells[0] ?? '').trim();
    if (!name) {
      warnings.push(`Row ${idx + 1} skipped: missing pupil name.`);
      return;
    }

    const { yearGroup, groupName, matchedGroup } = parseYearAndGroup(
      cells[1] ?? '',
      existingGroups,
    );

    const sasRaw = Number.parseInt((cells[2] ?? '').replace(/[^\d-]/g, ''), 10);
    const hasValidSas = Number.isFinite(sasRaw) && sasRaw > 0;
    const sas = hasValidSas ? clampSas(sasRaw) : 90;

    const stanineRaw = Number.parseInt(
      (cells[3] ?? '').replace(/[^\d-]/g, ''),
      10,
    );
    const hasValidStanine = Number.isFinite(stanineRaw) && stanineRaw >= 1 && stanineRaw <= 9;
    const stanine = hasValidStanine
      ? clampStanine(stanineRaw)
      : estimateStanineFromSas(sas);

    // Combine any remaining columns as weak strands (handles unquoted comma-separated strands)
    const remainingText = cells.slice(4).join('; ');
    let weakStrands = parseWeakStrandsText(remainingText);
    if (weakStrands.length === 0) {
      weakStrands =
        matchedGroup && matchedGroup.focusStrands.length > 0
          ? matchedGroup.focusStrands.slice(0, 2)
          : ['Reading: Comprehension & Inference'];
    }

    // Determine optional explicit tier hint if user wrote "targeted" or "potential"
    let tier = inferTierFromScores(sas, stanine);
    if (/\btargeted\b/i.test(remainingText)) {
      tier = 'targeted';
    } else if (/\bpotential\b|\bcapable\b/i.test(remainingText)) {
      tier = 'potential';
    }

    const groupKey = matchedGroup
      ? matchedGroup.id
      : `new::${groupName.toLowerCase()}`;
    const preferredLetter = matchedGroup
      ? undefined
      : pickLetterForNewGroup(groupKey);

    const code = getNextAnonymousCode(
      existingPupils,
      matchedGroup ? matchedGroup.id : null,
      reservedCodes,
      preferredLetter,
    );
    reservedCodes.add(code);

    rows.push({
      rowNumber: idx + 1,
      code,
      name,
      yearGroup,
      targetGroupName: groupName,
      existingGroupId: matchedGroup ? matchedGroup.id : null,
      isNewGroup: !matchedGroup,
      sas,
      stanine,
      tier,
      weakStrands,
      note: !hasValidSas ? 'Default SAS 90 applied' : undefined,
    });
  });

  return { rows, warnings };
}

export function BaselineCheckin({
  groups,
  pupils,
  isDemoMode,
  onAddPupil,
  onUpdatePupil,
  onDeletePupil,
  onBulkImport,
  onSaveInAppBaseline,
  onSaveMonthlyCheckin,
  onCheckHfwForPupil,
  onLoadDemoMode,
}: BaselineCheckinProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [editingPupil, setEditingPupil] = useState<Pupil | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [quickCheckOpen, setQuickCheckOpen] = useState(false);
  const [quickCheckPupil, setQuickCheckPupil] = useState<Pupil | null>(null);
  const [monthlyCheckinOpen, setMonthlyCheckinOpen] = useState(false);
  const [monthlyCheckinPupil, setMonthlyCheckinPupil] = useState<Pupil | null>(
    null,
  );
  const [expandedMonthlyHistory, setExpandedMonthlyHistory] = useState<
    Record<string, boolean>
  >({});

  const groupMap = useMemo(() => {
    const map = new Map<string, Group>();
    for (const g of groups) map.set(g.id, g);
    return map;
  }, [groups]);

  // Reset filter safely if workspace switches and selected group no longer exists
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
      const group = groupMap.get(pupil.groupId);
      return (
        pupil.name.toLowerCase().includes(q) ||
        pupil.code.toLowerCase().includes(q) ||
        (group?.name.toLowerCase().includes(q) ?? false) ||
        (group?.yearGroup.toLowerCase().includes(q) ?? false) ||
        pupil.weakStrands.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [groupPupils, searchQuery, groupMap]);

  // Summary stats (reflecting active group filter)
  const stats = useMemo(() => {
    const total = groupPupils.length;
    const targeted = groupPupils.filter((p) => p.tier === 'targeted').length;
    const potential = groupPupils.filter((p) => p.tier === 'potential').length;
    const sasPupils = groupPupils.filter(
      (p): p is Pupil & { sas: number } =>
        typeof p.sas === 'number' && Number.isFinite(p.sas) && p.sas > 0,
    );
    const avgSas =
      sasPupils.length > 0
        ? Math.round(
            (sasPupils.reduce((sum, p) => sum + p.sas, 0) / sasPupils.length) *
              10,
          ) / 10
        : null;
    const quickCheckCount = groupPupils.filter((p) => Boolean(p.inAppBaseline)).length;
    return {
      total,
      targeted,
      potential,
      avgSas,
      sasCount: sasPupils.length,
      quickCheckCount,
    };
  }, [groupPupils]);

  const pupilCountsByGroup = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of pupils) {
      counts.set(p.groupId, (counts.get(p.groupId) ?? 0) + 1);
    }
    return counts;
  }, [pupils]);

  const openQuickCheckFor = (pupil: Pupil | null) => {
    setQuickCheckPupil(pupil);
    setQuickCheckOpen(true);
  };

  const openMonthlyCheckinFor = (pupil: Pupil | null) => {
    setMonthlyCheckinPupil(pupil);
    setMonthlyCheckinOpen(true);
  };

  const toggleMonthlyHistory = (pupilId: string) => {
    setExpandedMonthlyHistory((prev) => ({
      ...prev,
      [pupilId]: !prev[pupilId],
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
            GL Assessment PTE · In-App Quick-Check · Monthly Tracking
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B]">
            Baseline Check-in
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Manage Standard Age Scores (SAS), stanines, intervention tiers, and priority weak
            strands across P4–P7 support groups — or run offline Baseline &amp; Monthly
            Check-ins.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={pupils.length === 0}
            onClick={() => openQuickCheckFor(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-[#FEF9E7] text-amber-950 border border-amber-300 hover:bg-amber-100/90 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <BookOpenCheck className="w-4 h-4 text-amber-700" />
            Start Baseline Quick-Check
          </button>
          <button
            type="button"
            disabled={pupils.length === 0}
            onClick={() => openMonthlyCheckinFor(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 text-[#14532D] border border-emerald-200 hover:bg-emerald-100/90 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#166534]" />
            Monthly Check-in
          </button>
          <button
            type="button"
            onClick={() => setIsBulkModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#14532D] border border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload / Paste Baseline Data
          </button>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors shadow-xs cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Add Single Pupil
          </button>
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
              const count = pupilCountsByGroup.get(group.id) ?? 0;
              const active = effectiveGroupId === group.id;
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
                placeholder="Search name, code, or strand..."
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

        {/* Summary Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 font-mono-tabular">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
            <p className="text-xs font-sans font-medium text-slate-500">Total Pupils</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
              {stats.total}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-slate-500">
              {effectiveGroupId === 'all'
                ? `Across ${groups.length} ${groups.length === 1 ? 'group' : 'groups'}`
                : groupMap.get(effectiveGroupId)?.yearGroup ?? 'Selected group'}
            </p>
          </div>

          <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 px-4 py-3">
            <p className="text-xs font-sans font-medium text-rose-800">
              Targeted Support
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-rose-900">
              {stats.targeted}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-rose-700/80">
              Typically SAS &lt; 90 · Stanine 1–3
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50/60 border border-emerald-200/70 px-4 py-3">
            <p className="text-xs font-sans font-medium text-[#14532D]">
              Below Potential
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-[#14532D]">
              {stats.potential}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-[#166534]/80">
              Capable stretch · Stanine 4–5
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3">
            <p className="text-xs font-sans font-medium text-slate-500">Average PTE SAS</p>
            <p className="mt-1 font-display text-2xl font-bold text-[#1E293B]">
              {stats.avgSas !== null ? stats.avgSas.toFixed(1) : '—'}
            </p>
            <p className="mt-0.5 text-[11px] font-sans text-slate-500">
              {stats.avgSas !== null
                ? `Mean Stanine ~${estimateStanineFromSas(Math.round(stats.avgSas))} · ${stats.sasCount} with PTE`
                : stats.quickCheckCount > 0
                  ? `${stats.quickCheckCount} Quick-Check completed`
                  : 'No PTE SAS entered yet'}
            </p>
          </div>
        </div>
      </div>

      {/* Pupil Cards Grid or Empty State */}
      {pupils.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center mx-auto">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-[#1E293B]">
            No baseline records in this workspace yet
          </h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Paste rows straight from SIMS or Excel, upload a CSV file, or add an individual
            pupil to start tracking GL Assessment PTE baselines locally on this device.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsBulkModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Upload / Paste Baseline Data
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Add Single Pupil
            </button>
            {!isDemoMode && (
              <button
                type="button"
                onClick={onLoadDemoMode}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100/80 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Load Safe Demo Mode (P4–P7)
              </button>
            )}
          </div>
        </div>
      ) : filteredPupils.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <Users className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="mt-3 font-display text-lg font-bold text-[#1E293B]">
            No matching pupils found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search filter or switching to All Groups.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedGroupId('all');
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPupils.map((pupil) => {
            const group = groupMap.get(pupil.groupId);
            const isTargeted = pupil.tier === 'targeted';
            return (
              <article
                key={pupil.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-3.5">
                  {/* Card Top: Name, Anonymous Code, Year & Tier */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-base font-bold text-[#1E293B] truncate">
                          {pupil.name}
                        </h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono-tabular font-semibold bg-slate-100 text-slate-700 border border-slate-200/80">
                          {pupil.code}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 flex items-center gap-1.5">
                        <span className="font-semibold text-[#166534]">
                          {group?.yearGroup ?? 'P5'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{group?.name ?? 'Unassigned Group'}</span>
                      </p>
                    </div>

                    <span
                      className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        isTargeted
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-emerald-50 text-[#14532D] border-emerald-200'
                      }`}
                    >
                      {isTargeted ? 'Targeted' : 'Below Potential'}
                    </span>
                  </div>

                  {/* PTE Scores Strip */}
                  <div className="grid grid-cols-2 gap-3 py-2.5 border-y border-slate-100 font-mono-tabular">
                    <div>
                      <p className="text-[11px] font-sans font-medium text-slate-500">
                        PTE SAS Score
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-[#1E293B]">
                        {typeof pupil.sas === 'number' ? pupil.sas : '—'}
                      </p>
                    </div>
                    <div className="border-l border-slate-100 pl-3">
                      <p className="text-[11px] font-sans font-medium text-slate-500">
                        Stanine
                      </p>
                      <p className="mt-0.5 text-lg font-bold text-[#1E293B]">
                        {typeof pupil.stanine === 'number' ? (
                          <>
                            {pupil.stanine}
                            <span className="text-xs font-normal text-slate-400">
                              {' '}
                              / 9
                            </span>
                          </>
                        ) : (
                          '—'
                        )}
                      </p>
                    </div>
                  </div>

                  {/* In-App Baseline Quick-Check Badge (shown whenever completed) */}
                  {pupil.inAppBaseline && (
                    <div className="rounded-xl bg-[#FFFBEB] border border-amber-200/90 px-3 py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-950 border border-amber-300/80">
                            <BookOpenCheck className="w-3 h-3 text-amber-700" />
                            In-App Baseline
                          </span>
                          <span className="text-xs font-mono-tabular font-bold text-[#1E293B]">
                            Quick-Check: {pupil.inAppBaseline.totalScore}/
                            {pupil.inAppBaseline.totalQuestions} (
                            {pupil.inAppBaseline.percentScore}%)
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-600 truncate">
                          {pupil.inAppBaseline.yearGroup} · Reading{' '}
                          {pupil.inAppBaseline.readingScore}/
                          {pupil.inAppBaseline.readingTotal} · GPS{' '}
                          {pupil.inAppBaseline.gpsScore}/
                          {pupil.inAppBaseline.gpsTotal} ·{' '}
                          {pupil.inAppBaseline.suggestedTier}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Monthly Check-ins Summary & Collapsible History */}
                  {pupil.monthlyCheckins && pupil.monthlyCheckins.length > 0 && (() => {
                    const history = pupil.monthlyCheckins;
                    const latest = history[history.length - 1];
                    const isExpanded = Boolean(expandedMonthlyHistory[pupil.id]);
                    return (
                      <div className="rounded-xl bg-slate-50 border border-slate-200/90 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => toggleMonthlyHistory(pupil.id)}
                          className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-slate-100/70 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14532D]">
                                <Calendar className="w-3 h-3 text-[#166534]" />
                                Latest Monthly ({latest.monthLabel})
                              </span>
                              <span className="text-xs font-mono-tabular font-bold text-[#1E293B]">
                                {latest.totalScore}/{latest.totalQuestions} ({latest.totalPercent}%)
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              {history.length}{' '}
                              {history.length === 1 ? 'monthly check-in' : 'monthly check-ins'}{' '}
                              recorded · {latest.setId}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 shrink-0">
                            History
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-slate-200/80 divide-y divide-slate-100 bg-white">
                            {history.map((entry) => (
                              <div
                                key={entry.id}
                                className="px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                              >
                                <div className="min-w-0">
                                  <span className="font-semibold text-[#1E293B]">
                                    {entry.monthLabel}
                                  </span>
                                  <span className="mx-1 text-slate-300">·</span>
                                  <span className="font-mono-tabular text-slate-500">
                                    {entry.setId}
                                  </span>
                                  <span className="mx-1 text-slate-300">·</span>
                                  <span className="text-slate-500 font-mono-tabular">
                                    R {entry.readingScore}/{entry.readingTotal}, GPS{' '}
                                    {entry.gpsScore}/{entry.gpsTotal}
                                  </span>
                                </div>
                                <span className="font-mono-tabular font-bold text-[#14532D] shrink-0">
                                  {entry.totalPercent}%
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Latest HFW Check Pill (shown when at least one HFW check is saved) */}
                  {pupil.hfwChecks && pupil.hfwChecks.length > 0 && (() => {
                    const latestHfw = pupil.hfwChecks[pupil.hfwChecks.length - 1];
                    const bandSuffix =
                      latestHfw.band === 'All 100' ? '' : ` (${latestHfw.band})`;
                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sky-50/70 border border-sky-200/80 px-3 py-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-bold text-sky-900">
                          <ClipboardCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                          <span>
                            HFW: {latestHfw.knownCount}/{latestHfw.totalCount}{' '}
                            <span className="font-sans font-semibold">
                              {latestHfw.listName}
                              {bandSuffix}
                            </span>
                          </span>
                        </span>
                        <span className="text-[11px] font-mono-tabular text-sky-700/80">
                          {latestHfw.date}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Weak Literacy Strands */}
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                      Priority Weak Strands
                    </p>
                    {pupil.weakStrands.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">
                        No weak strands flagged
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {pupil.weakStrands.map((strandName) => {
                          const strand = getStrandDefinition(strandName);
                          return (
                            <span
                              key={strandName}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium border ${strand.teacherSoftBg} ${strand.teacherText} ${strand.teacherBorder}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${strand.teacherDot}`}
                                aria-hidden="true"
                              />
                              <span>{strand.shortName}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer: Quick-Check, Monthly Check-in, Check HFW & Edit Baseline */}
                <div className="pt-2.5 border-t border-slate-100 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openQuickCheckFor(pupil)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-950 bg-[#FEF9E7] hover:bg-amber-100 border border-amber-300/80 transition-colors cursor-pointer"
                    >
                      <BookOpenCheck className="w-3.5 h-3.5 text-amber-700" />
                      {pupil.inAppBaseline ? 'Retake Quick-Check' : 'Take Quick-Check'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openMonthlyCheckinFor(pupil)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#14532D] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#166534]" />
                      Monthly Check-in
                    </button>
                    <button
                      type="button"
                      onClick={() => onCheckHfwForPupil(pupil.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-sky-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors cursor-pointer"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5 text-sky-700" />
                      Check HFW
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 font-mono-tabular">
                      {pupil.checkIns.length}{' '}
                      {pupil.checkIns.length === 1 ? 'kiosk check-in' : 'kiosk check-ins'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingPupil(pupil)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit Baseline
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Baseline Modal */}
      {editingPupil && (
        <PupilBaselineModal
          mode="edit"
          pupil={editingPupil}
          groups={groups}
          existingPupils={pupils}
          defaultGroupId={editingPupil.groupId}
          onClose={() => setEditingPupil(null)}
          onSave={(payload, newGroup) => {
            onUpdatePupil(
              {
                ...editingPupil,
                ...payload,
              },
              newGroup,
            );
            setEditingPupil(null);
          }}
          onDelete={() => {
            onDeletePupil(editingPupil.id);
            setEditingPupil(null);
          }}
        />
      )}

      {/* Add Single Pupil Modal */}
      {isAddModalOpen && (
        <PupilBaselineModal
          mode="add"
          groups={groups}
          existingPupils={pupils}
          defaultGroupId={
            effectiveGroupId !== 'all'
              ? effectiveGroupId
              : groups[0]?.id ?? '__new__'
          }
          onClose={() => setIsAddModalOpen(false)}
          onSave={(payload, newGroup) => {
            onAddPupil(payload, newGroup);
            setIsAddModalOpen(false);
          }}
        />
      )}

      {/* Bulk Upload / Paste Modal */}
      {isBulkModalOpen && (
        <BulkBaselineUploadModal
          groups={groups}
          existingPupils={pupils}
          onClose={() => setIsBulkModalOpen(false)}
          onConfirmImport={(items) => {
            onBulkImport(items);
            setIsBulkModalOpen(false);
          }}
        />
      )}

      {/* Offline Pupil-Friendly Interactive Literacy Baseline Quick-Check */}
      {quickCheckOpen && (
        <BaselineTestModal
          key={quickCheckPupil?.id ?? 'quick-check-picker'}
          isOpen={quickCheckOpen}
          initialPupil={quickCheckPupil}
          pupils={pupils}
          groups={groups}
          onClose={() => {
            setQuickCheckOpen(false);
            setQuickCheckPupil(null);
          }}
          onSaveBaseline={(pupilId, result, applySuggestedStrandsAndTier) => {
            onSaveInAppBaseline(pupilId, result, applySuggestedStrandsAndTier);
            setQuickCheckOpen(false);
            setQuickCheckPupil(null);
          }}
        />
      )}

      {/* Offline Rotating Monthly Literacy Check-in */}
      {monthlyCheckinOpen && (
        <MonthlyCheckinModal
          key={monthlyCheckinPupil?.id ?? 'monthly-checkin-picker'}
          isOpen={monthlyCheckinOpen}
          initialPupil={monthlyCheckinPupil}
          pupils={pupils}
          groups={groups}
          onClose={() => {
            setMonthlyCheckinOpen(false);
            setMonthlyCheckinPupil(null);
          }}
          onSaveMonthlyCheckin={(pupilId, result) => {
            onSaveMonthlyCheckin(pupilId, result);
            setMonthlyCheckinOpen(false);
            setMonthlyCheckinPupil(null);
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Single Pupil Add / Edit Baseline Modal                                    */
/* -------------------------------------------------------------------------- */

interface PupilBaselineModalProps {
  mode: 'add' | 'edit';
  pupil?: Pupil;
  groups: Group[];
  existingPupils: Pupil[];
  defaultGroupId: string;
  onClose: () => void;
  onSave: (pupil: Omit<Pupil, 'id'>, newGroup?: Omit<Group, 'id'>) => void;
  onDelete?: () => void;
}

function PupilBaselineModal({
  mode,
  pupil,
  groups,
  existingPupils,
  defaultGroupId,
  onClose,
  onSave,
  onDelete,
}: PupilBaselineModalProps) {
  const initialUseNewGroup =
    groups.length === 0 || defaultGroupId === '__new__';

  const [name, setName] = useState(pupil?.name ?? '');
  const [groupSelection, setGroupSelection] = useState<string>(
    initialUseNewGroup ? '__new__' : defaultGroupId,
  );
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupYear, setNewGroupYear] = useState<YearGroup>('P5');

  const [code, setCode] = useState(
    pupil?.code ??
      getNextAnonymousCode(
        existingPupils,
        initialUseNewGroup ? null : defaultGroupId,
      ),
  );
  const [sasInput, setSasInput] = useState<string>(
    typeof pupil?.sas === 'number' ? String(pupil.sas) : '',
  );
  const [stanine, setStanine] = useState<number | ''>(
    typeof pupil?.stanine === 'number' ? pupil.stanine : '',
  );
  const [tier, setTier] = useState<PupilTier>(pupil?.tier ?? 'targeted');
  const [weakStrands, setWeakStrands] = useState<LiteracyStrandName[]>(
    pupil?.weakStrands ?? ['Reading: Comprehension & Inference'],
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isCreatingNewGroup = groupSelection === '__new__';

  const handleGroupChange = (nextGroupId: string) => {
    setGroupSelection(nextGroupId);
    if (mode === 'add') {
      setCode(
        getNextAnonymousCode(
          existingPupils,
          nextGroupId === '__new__' ? null : nextGroupId,
        ),
      );
    }
  };

  const handleSasChange = (val: string) => {
    setSasInput(val);
    if (val.trim() === '') {
      setStanine('');
      return;
    }
    const parsed = Number.parseInt(val, 10);
    if (Number.isFinite(parsed) && parsed >= 69 && parsed <= 141) {
      const est = estimateStanineFromSas(parsed);
      setStanine(est);
      if (mode === 'add') {
        setTier(inferTierFromScores(parsed, est));
      }
    }
  };

  const toggleStrand = (strandName: LiteracyStrandName) => {
    setWeakStrands((prev) =>
      prev.includes(strandName)
        ? prev.filter((item) => item !== strandName)
        : [...prev, strandName],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim();
    const trimmedSas = sasInput.trim();
    const hasSas = trimmedSas.length > 0;
    const parsedSas = hasSas ? Number.parseInt(trimmedSas, 10) : NaN;

    if (!trimmedName) {
      setErrorMessage('Please enter the pupil’s name.');
      return;
    }
    if (!trimmedCode) {
      setErrorMessage('Please provide an anonymous code (e.g. Pupil A1).');
      return;
    }
    if (hasSas && (!Number.isFinite(parsedSas) || parsedSas < 69 || parsedSas > 141)) {
      setErrorMessage('SAS must be between 69 and 141 (or leave blank if not tested yet).');
      return;
    }
    if (isCreatingNewGroup && !newGroupName.trim()) {
      setErrorMessage('Please enter a name for the new support group.');
      return;
    }

    const newGroupPayload: Omit<Group, 'id'> | undefined = isCreatingNewGroup
      ? {
          name: newGroupName.trim(),
          yearGroup: newGroupYear,
          focusStrands:
            weakStrands.length > 0
              ? weakStrands.slice(0, 2)
              : ['Reading: Comprehension & Inference'],
        }
      : undefined;

    onSave(
      {
        code: trimmedCode,
        name: trimmedName,
        groupId: isCreatingNewGroup ? '__pending_new_group__' : groupSelection,
        sas: hasSas ? clampSas(parsedSas) : undefined,
        stanine:
          typeof stanine === 'number'
            ? clampStanine(stanine)
            : hasSas
              ? estimateStanineFromSas(clampSas(parsedSas))
              : undefined,
        tier,
        weakStrands,
        checkIns: pupil?.checkIns ?? [],
        hfwProgress: pupil?.hfwProgress ?? {},
        inAppBaseline: pupil?.inAppBaseline,
        monthlyCheckins: pupil?.monthlyCheckins,
      },
      newGroupPayload,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="baseline-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div>
            <p className="text-xs font-semibold text-[#166534]">
              {mode === 'edit' ? 'Update PTE Profile' : 'New Support Profile'}
            </p>
            <h3
              id="baseline-modal-title"
              className="font-display text-lg font-bold text-[#1E293B]"
            >
              {mode === 'edit' ? `Edit Baseline · ${pupil?.name}` : 'Add Single Pupil'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMessage && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="pupil-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Pupil Name
              </label>
              <input
                id="pupil-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder="e.g. Aoife Gallagher"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="pupil-code"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Anonymous Code
              </label>
              <input
                id="pupil-code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Pupil A1"
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              />
            </div>
          </div>

          {/* Group Selection */}
          <div className="space-y-3">
            <div>
              <label
                htmlFor="pupil-group"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Literacy Support Group
              </label>
              <select
                id="pupil-group"
                value={groupSelection}
                onChange={(e) => handleGroupChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.yearGroup} · {g.name}
                  </option>
                ))}
                <option value="__new__">+ Create a new support group...</option>
              </select>
            </div>

            {isCreatingNewGroup && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="new-group-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    New Group Name
                  </label>
                  <input
                    id="new-group-name"
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="e.g. P5 Fluency & Comprehension"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="new-group-year"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Year Group
                  </label>
                  <select
                    id="new-group-year"
                    value={newGroupYear}
                    onChange={(e) => setNewGroupYear(e.target.value as YearGroup)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
                  >
                    {YEAR_GROUPS.map((yg) => (
                      <option key={yg} value={yg}>
                        {yg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* SAS, Stanine, Tier */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="pupil-sas"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                PTE SAS (Optional)
              </label>
              <input
                id="pupil-sas"
                type="number"
                min={69}
                max={141}
                placeholder="Blank if no PTE yet"
                value={sasInput}
                onChange={(e) => handleSasChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              />
            </div>

            <div>
              <label
                htmlFor="pupil-stanine"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Stanine (Optional)
              </label>
              <select
                id="pupil-stanine"
                value={stanine}
                onChange={(e) =>
                  setStanine(e.target.value === '' ? '' : Number(e.target.value))
                }
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
              >
                <option value="">Not tested yet</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>
                    Stanine {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Support Tier
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setTier('targeted')}
                  className={`px-2 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    tier === 'targeted'
                      ? 'bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-300'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Targeted
                </button>
                <button
                  type="button"
                  onClick={() => setTier('potential')}
                  className={`px-2 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    tier === 'potential'
                      ? 'bg-emerald-50 text-[#14532D] border-emerald-300 ring-1 ring-emerald-300'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Potential
                </button>
              </div>
            </div>
          </div>

          {/* Weak Literacy Strands */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Priority Weak Literacy Strands
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {LITERACY_STRANDS.map((strand) => {
                const selected = weakStrands.includes(strand.name);
                return (
                  <button
                    key={strand.id}
                    type="button"
                    onClick={() => toggleStrand(strand.name)}
                    className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? `${strand.teacherSoftBg} ${strand.teacherText} ${strand.teacherBorder} ring-1 ring-inset ring-current/20`
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${strand.teacherDot}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{strand.shortName}</span>
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            {mode === 'edit' && onDelete ? (
              confirmingDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onDelete}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Confirm Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Pupil
                </button>
              )
            ) : (
              <span className="text-xs text-slate-500">
                Saved locally — never uploaded externally.
              </span>
            )}

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
              >
                {mode === 'edit' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Save Changes
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add Pupil
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Bulk Upload / Paste Modal (CSV File + Excel / SIMS Paste + Live Preview)  */
/* -------------------------------------------------------------------------- */

interface BulkBaselineUploadModalProps {
  groups: Group[];
  existingPupils: Pupil[];
  onClose: () => void;
  onConfirmImport: (items: BulkBaselineImportItem[]) => void;
}

function BulkBaselineUploadModal({
  groups,
  existingPupils,
  onClose,
  onConfirmImport,
}: BulkBaselineUploadModalProps) {
  const [rawInput, setRawInput] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsed = useMemo(
    () => parseBulkBaselineInput(rawInput, groups, existingPupils),
    [rawInput, groups, existingPupils],
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFileError('File is too large (max 2 MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setRawInput(content);
      setUploadedFileName(file.name);
    };
    reader.onerror = () => {
      setFileError('Could not read the selected file. Please check it is a plain CSV or text file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'st-kierans-pte-baseline-template.csv';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleLoadSamplePaste = () => {
    setUploadedFileName(null);
    setFileError(null);
    setRawInput(SAMPLE_CSV_CONTENT);
  };

  const handleConfirm = () => {
    if (parsed.rows.length === 0) return;
    const items: BulkBaselineImportItem[] = parsed.rows.map((row) => ({
      pupil: {
        code: row.code,
        name: row.name,
        groupId: row.existingGroupId ?? '__pending_group__',
        sas: row.sas,
        stanine: row.stanine,
        tier: row.tier,
        weakStrands: row.weakStrands,
        checkIns: [],
        hfwProgress: {},
      },
      targetGroupName: row.targetGroupName,
      yearGroup: row.yearGroup,
    }));
    onConfirmImport(items);
  };

  const newGroupCount = useMemo(() => {
    const names = new Set<string>();
    for (const row of parsed.rows) {
      if (row.isNewGroup) names.add(row.targetGroupName.toLowerCase());
    }
    return names.size;
  }, [parsed.rows]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-upload-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
          <div>
            <p className="text-xs font-semibold text-[#166534]">
              Bulk PTE Baseline Import · 100% Local Processing
            </p>
            <h3
              id="bulk-upload-title"
              className="font-display text-lg font-bold text-[#1E293B]"
            >
              Upload / Paste Baseline Data
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Upload CSV Bar + Sample Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-[#14532D] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Import a CSV file or paste directly from Excel / SIMS
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Columns: <span className="font-medium text-slate-700">Name, Year/Group, SAS, Stanine, Weak Strands</span>. Anonymous codes (e.g. Pupil B1) are generated automatically.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.tsv,.txt,text/csv,text/plain"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Choose CSV File
              </button>
              <button
                type="button"
                onClick={handleDownloadSampleCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Sample CSV
              </button>
            </div>
          </div>

          {fileError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{fileError}</span>
            </div>
          )}

          {/* Paste Textarea */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="bulk-baseline-textarea"
                className="text-xs font-semibold text-slate-700"
              >
                Paste Rows from Excel / SIMS (Tab or Comma Separated)
                {uploadedFileName && (
                  <span className="ml-2 font-normal text-[#166534]">
                    Loaded: {uploadedFileName}
                  </span>
                )}
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleLoadSamplePaste}
                  className="text-xs font-semibold text-[#166534] hover:underline cursor-pointer"
                >
                  Insert Example Rows
                </button>
                {rawInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setRawInput('');
                      setUploadedFileName(null);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-slate-700 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
            <textarea
              id="bulk-baseline-textarea"
              rows={5}
              value={rawInput}
              onChange={(e) => {
                setRawInput(e.target.value);
                setUploadedFileName(null);
              }}
              placeholder={
                'Name, Year/Group, SAS, Stanine, Weak Strands\nAoife Gallagher, P4 Reading Foundations, 82, 3, "Phonics & Fluency; Comprehension"\nSenan Byrne, P6 Inference & Writing Boost, 98, 5, "Composition & Structure; Inference"'
              }
              className="w-full px-3.5 py-2.5 text-xs font-mono bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-[#166534]"
            />
          </div>

          {/* Warnings if any */}
          {parsed.warnings.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
              {parsed.warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
            </div>
          )}

          {/* Live Preview Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Import Preview ({parsed.rows.length}{' '}
                {parsed.rows.length === 1 ? 'pupil' : 'pupils'} ready)
              </h4>
              {newGroupCount > 0 && (
                <span className="text-xs font-medium text-[#166534]">
                  Will also create {newGroupCount}{' '}
                  {newGroupCount === 1 ? 'new group' : 'new groups'}
                </span>
              )}
            </div>

            {parsed.rows.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center text-xs text-slate-500">
                Upload a CSV or paste rows above to inspect the preview table before importing.
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Code</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Name</th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">
                        Year / Group
                      </th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">
                        SAS
                      </th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap text-right">
                        Stanine
                      </th>
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Tier</th>
                      <th className="py-2.5 px-3 font-semibold">Weak Strands</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsed.rows.map((row) => (
                      <tr key={`${row.rowNumber}-${row.code}`} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-3 font-mono-tabular font-semibold text-slate-700 whitespace-nowrap">
                          {row.code}
                        </td>
                        <td className="py-2.5 px-3 font-medium text-slate-900 whitespace-nowrap">
                          {row.name}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                          <span className="font-semibold text-[#166534]">
                            {row.yearGroup}
                          </span>{' '}
                          · {row.targetGroupName}
                          {row.isNewGroup && (
                            <span className="ml-1.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                              New
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono-tabular font-semibold text-slate-900 text-right whitespace-nowrap">
                          {row.sas}
                        </td>
                        <td className="py-2.5 px-3 font-mono-tabular text-slate-700 text-right whitespace-nowrap">
                          {row.stanine}/9
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                              row.tier === 'targeted'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-emerald-50 text-[#14532D] border-emerald-200'
                            }`}
                          >
                            {row.tier === 'targeted' ? 'Targeted' : 'Below Potential'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap gap-1">
                            {row.weakStrands.map((strandName) => {
                              const strand = getStrandDefinition(strandName);
                              return (
                                <span
                                  key={strandName}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${strand.teacherSoftBg} ${strand.teacherText} ${strand.teacherBorder}`}
                                >
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${strand.teacherDot}`}
                                    aria-hidden="true"
                                  />
                                  {strand.shortName}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-slate-500">
            All pupil names stay strictly in this browser’s local storage.
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={parsed.rows.length === 0}
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Confirm &amp; Import {parsed.rows.length}{' '}
              {parsed.rows.length === 1 ? 'Pupil' : 'Pupils'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
