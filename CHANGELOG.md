# Changelog — NI Literacy Support Hub

All notable updates to the **NI Literacy Support Hub** for St Kieran’s Primary School are documented here in plain English.

## v1.0.0 — Complete Primary Literacy Support Release

### Teacher Workspace (St Kieran’s Green & Slate)
- **Planner**: Plan focused small-group sessions by Group, Date, colour-coded NI CCEA Focus Strands, WALT / Learning Objective, Teacher Notes, and Resources. Includes **Generate Lesson Plan (AI)** (sending only year group, strands, and WALT—never pupil details) and one-click **Open Question Bank in Projector**.
- **Baseline Check-in**: Manage GL Assessment PTE baselines (SAS, Stanine 1–9, Targeted vs. Below Potential tiers, and weak literacy strands) with group filter pills, live summary cards, individual **Edit Baseline**, **Add Single Pupil**, and **Upload / Paste Baseline Data** (CSV upload or direct Excel/SIMS paste with live preview and automatic anonymous codes).
- **High-Frequency Words**: Full EA NI First 100, Second 100, and Third 100 word bank (300 starter words plus custom words), tricky-part highlighting, **sets of 10** sub-grouping (`1–10` through `91–100`), and **Send Set to Projector Flash**.
- **Running Record**: Live tap-to-mark 1:1 reading assessment on a calm cream storybook card with 11 UK Book Bands / Oxford Levels (Green Level 5 to Dark Red Level 17–20), 8 offline levelled passages with custom illustrations, **Hide Picture** and **Calm Marks** toggles, automatic Accuracy %, Self-Correction Ratio, WCPM, and optional zero-PII AI passage generation.
- **Progress**: Group filter pills, summary KPI cards (Average SAS, % Targeted vs. Below Potential, Running Records logged, HFW words mastered), and a complete pupil tracking table uniting PTE scores, HFW counts, latest Running Record bands, and Kiosk confidence.
- **Teacher Log**: Fast dated session observation logging (Group, optional Pupil, Focus Strands, Note, and Next Steps) with a filterable chronological feed and inline Edit/Delete.
- **Term Report**: Side-by-side pupil evidence summary (PTE baseline, HFW progress, Running Records, and recent Teacher Log notes) with PII-safe **Draft Report (AI)**, local draft saving, **Copy Report**, and **Print View**.

### Pupil-Facing Classroom Views (Warm Cream Smartboard)
- **Lesson Projector**: Switch between **Lesson Board & Question Bank** (WALT banner, 3-phase pills, 2m/5m/10m countdown timer, colour-coded strand buttons, hidden-by-default **Reveal Answer on Board** & **Show Hint**, 24-item Spiral Question Bank, and AI **Generate More**) and **HFW Flash** (live list & 10-word set switching).
- **Pupil Check-In Kiosk**: 100% offline, PIN-locked tablet check-in screen where pupils tap their anonymous code, pick a literacy strand, rate confidence, and practise a focus word without ever accessing teacher tools.

### UK GDPR Privacy, Backups & Demo Mode
- **Entry Passcode Lock Screen**: Calm St Kieran’s entry screen protects the hub on shared laptops (default passcode: `112233`, configurable inside **Backups & Privacy**). Unlocking persists for the current browser session, locks automatically when the browser closes, and can be triggered immediately using the **Lock** button in the top header.
- **PII Anonymisation Shield**: Automatically strips real pupil names into anonymous codes (e.g. `Pupil A1`) before any optional Gemini (`gemini-3.5-flash-lite`) call and restores names strictly locally.
- **Backups & Privacy**: Plain JSON and AES-GCM passphrase-encrypted backup export/import plus File System Access API local auto-save (for OneDrive – C2k folders).
- **Load Demo Data**: Isolated 4-group P4–P7 safe-to-share sandbox stored separately from real school records, with a persistent **Demo Mode Active — Safe to Share** banner and one-click **Exit Demo**.
