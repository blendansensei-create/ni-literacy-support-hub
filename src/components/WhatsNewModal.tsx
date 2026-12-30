import { CheckCircle2, MapPin, ShieldCheck, X } from 'lucide-react';
import { APP_VERSION } from '../lib/storage';

interface WhatsNewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GUIDE_SECTIONS: Array<{
  title: string;
  items: Array<{ where: string; detail: string }>;
}> = [
  {
    title: 'Teacher Workspace Tabs',
    items: [
      {
        where: 'Planner',
        detail:
          'Set group, date, NI CCEA Focus Strands, WALT, notes, and resources. Tap "Generate Lesson Plan (AI)" to draft a 3-part outline or "Open Question Bank in Projector" to teach live.',
      },
      {
        where: 'Baseline Check-in',
        detail:
          'Review PTE SAS, Stanine, and Targeted vs. Below Potential cards. Use "Upload / Paste Baseline Data" for CSV or Excel/SIMS rows, "Add Single Pupil", or "Edit Baseline" on any card.',
      },
      {
        where: 'High-Frequency Words',
        detail:
          'Filter all 300 EA NI First/Second/Third 100 words by 10-word sets (1–10 up to 91–100) and tap "Send Set to Projector Flash".',
      },
      {
        where: 'Running Record',
        detail:
          'Read straight off the warm cream storybook card across UK Book Bands (Green–Dark Red) with 8 offline passages, "Hide Picture", "Calm Marks", live accuracy/WCPM, and optional AI passages.',
      },
      {
        where: 'Progress',
        detail:
          'Track group Average SAS, Targeted vs. Below Potential %, Running Records logged, HFW mastery out of 300, and latest Kiosk confidence in one table.',
      },
      {
        where: 'Teacher Log',
        detail:
          'Record dated session observations and next steps by group or pupil with instant strand/group filtering and Edit/Delete controls.',
      },
      {
        where: 'Term Report',
        detail:
          'View a pupil’s full evidence summary, tap "Draft Report (AI)" (with automatic name anonymisation), tweak the text, save locally, and use "Copy Report" or "Print View".',
      },
    ],
  },
  {
    title: 'Pupil-Facing Classroom Tabs & Header Tools',
    items: [
      {
        where: 'Lesson Projector',
        detail:
          'Switch between "Lesson Board & Question Bank" (WALT banner, 2m/5m/10m timer, 24-item 3-phase Spiral Bank, "Reveal Answer on Board", and "Generate More") and "HFW Flash".',
      },
      {
        where: 'Pupil Check-In Kiosk',
        detail:
          '100% offline PIN-locked tablet check-in using anonymous codes so pupils can rate confidence and practise focus words safely.',
      },
      {
        where: 'Backups & Privacy / Load Demo Data / Lock',
        detail:
          'Use "Backups & Privacy" in the top bar for AES-GCM encrypted backups, C2k/OneDrive auto-save, or changing the Hub entry passcode (default: 112233). Use "Load Demo Data" to explore 4 P4–P7 demo groups safely, or tap "Lock" anytime to lock the hub immediately.',
      },
    ],
  },
];

export function WhatsNewModal({ isOpen, onClose }: WhatsNewModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-card-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#14532D] text-white flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs font-mono-tabular text-emerald-200">
              St Kieran’s Primary School · Release v{APP_VERSION}
            </p>
            <h2
              id="whats-new-title"
              className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight"
            >
              What’s New &amp; Where to Find It
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close What's New guide"
            className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="px-6 py-5 space-y-6 overflow-y-auto flex-1">
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs sm:text-sm text-[#14532D]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#166534]" />
            <p className="leading-relaxed">
              Welcome to <strong>NI Literacy Support Hub v{APP_VERSION}</strong>. All
              pupil records stay strictly in local browser storage, and any optional AI
              calls automatically strip pupil names before leaving your device.
            </p>
          </div>

          {GUIDE_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#166534]" />
                {section.title}
              </h3>

              <ul className="space-y-2.5">
                {section.items.map((item) => (
                  <li
                    key={item.where}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#1E293B]">{item.where}:</strong>{' '}
                      {item.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-slate-500">
            Re-open anytime by clicking the <strong>v{APP_VERSION}</strong> badge in the
            top header.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#14532D] text-white hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
