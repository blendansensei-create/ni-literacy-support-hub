import {
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FolderSync,
  KeyRound,
  Lock,
  Save,
  ShieldCheck,
  Unlink,
  Upload,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  BackupFileHandle,
  exportEncryptedBackup,
  exportPlainJsonBackup,
  importEncryptedBackupText,
  isFileSystemAccessSupported,
  parsePlainJsonBackup,
} from '../lib/backup';
import {
  DEFAULT_APP_PIN,
  DEFAULT_KIOSK_PIN,
  TARGET_GEMINI_MODEL,
  WorkspaceMode,
} from '../lib/storage';
import { LiteracyHubData } from '../types/literacy';

interface BackupsPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  workspaceMode: WorkspaceMode;
  hubData: LiteracyHubData;
  onImportWorkspace: (data: LiteracyHubData, sourceLabel: string) => void;
  linkedFileHandle: BackupFileHandle | null;
  lastAutoSaveAt: string | null;
  autoSaveError: string | null;
  onLinkBackupFile: () => Promise<void>;
  onSaveNowToLinkedFile: () => Promise<void>;
  onUnlinkBackupFile: () => void;
  currentAppPin: string;
  onUpdateAppPin: (newPin: string) => boolean;
  currentKioskPin: string;
  onUpdateKioskPin: (newPin: string) => boolean;
}

export function BackupsPrivacyModal({
  isOpen,
  onClose,
  workspaceMode,
  hubData,
  onImportWorkspace,
  linkedFileHandle,
  lastAutoSaveAt,
  autoSaveError,
  onLinkBackupFile,
  onSaveNowToLinkedFile,
  onUnlinkBackupFile,
  currentAppPin,
  onUpdateAppPin,
  currentKioskPin,
  onUpdateKioskPin,
}: BackupsPrivacyModalProps) {
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Hub Entry Passcode update state
  const [appPinDraft, setAppPinDraft] = useState('');
  const [appPinFeedback, setAppPinFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Kiosk PIN update state
  const [pinDraft, setPinDraft] = useState('');
  const [pinFeedback, setPinFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const plainFileInputRef = useRef<HTMLInputElement>(null);
  const encryptedFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFeedback(null);
      setAppPinFeedback(null);
      setPinFeedback(null);
      setPassphrase('');
      setShowPassphrase(false);
      setAppPinDraft('');
      setPinDraft('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const fsSupported = isFileSystemAccessSupported();

  const handlePlainExport = () => {
    try {
      exportPlainJsonBackup(hubData, workspaceMode);
      setFeedback({
        type: 'success',
        message: `Downloaded plain JSON backup for ${
          workspaceMode === 'demo' ? 'Demo Mode' : 'Real Workspace'
        }.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Export failed.',
      });
    }
  };

  const handlePlainImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusyAction('plain-import');
    setFeedback(null);
    try {
      const text = await file.text();
      const imported = parsePlainJsonBackup(text);
      onImportWorkspace(imported, 'Plain JSON backup');
      setFeedback({
        type: 'success',
        message: `Restored ${imported.pupils.length} pupils, ${imported.groups.length} groups, and ${imported.hfwWords.length} HFW words.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Import failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleEncryptedExport = async () => {
    setBusyAction('encrypted-export');
    setFeedback(null);
    try {
      await exportEncryptedBackup(hubData, passphrase, workspaceMode);
      setFeedback({
        type: 'success',
        message:
          'Encrypted AES-GCM backup downloaded. Keep your passphrase safe — it cannot be recovered if lost.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Encrypted export failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleEncryptedImportChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setBusyAction('encrypted-import');
    setFeedback(null);
    try {
      const text = await file.text();
      const imported = await importEncryptedBackupText(text, passphrase);
      onImportWorkspace(imported, 'Encrypted AES-GCM backup');
      setFeedback({
        type: 'success',
        message: `Decrypted and restored ${imported.pupils.length} pupils, ${imported.groups.length} groups, and ${imported.hfwWords.length} HFW words.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Encrypted import failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleLinkFile = async () => {
    setBusyAction('link-file');
    setFeedback(null);
    try {
      await onLinkBackupFile();
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Could not link backup file.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveLinkedNow = async () => {
    setBusyAction('save-linked');
    setFeedback(null);
    try {
      await onSaveNowToLinkedFile();
      setFeedback({
        type: 'success',
        message: 'Saved current workspace to your linked backup file.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Could not write to linked file.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAppPinSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = appPinDraft.trim();
    if (cleaned.length < 4 || cleaned.length > 20) {
      setAppPinFeedback({
        type: 'error',
        message: 'Entry passcode must be 4 to 20 characters.',
      });
      return;
    }
    const ok = onUpdateAppPin(cleaned);
    if (ok) {
      setAppPinDraft('');
      setAppPinFeedback({
        type: 'success',
        message: 'Hub Entry Passcode updated in this browser.',
      });
    } else {
      setAppPinFeedback({
        type: 'error',
        message: 'Could not save passcode. Please use 4 to 20 characters.',
      });
    }
  };

  const handlePinSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = pinDraft.trim();
    if (!/^\d{4,8}$/.test(cleaned)) {
      setPinFeedback({
        type: 'error',
        message: 'PIN must be 4 to 8 digits (numbers only).',
      });
      return;
    }
    const ok = onUpdateKioskPin(cleaned);
    if (ok) {
      setPinDraft('');
      setPinFeedback({
        type: 'success',
        message: 'Teacher Kiosk PIN updated in this browser.',
      });
    } else {
      setPinFeedback({
        type: 'error',
        message: 'Could not save PIN. Please use 4 to 8 digits.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="backups-privacy-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-card-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 bg-[#14532D] text-white flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-emerald-100">
                UK GDPR Safeguards ·{' '}
                {workspaceMode === 'demo' ? 'Demo Sandbox' : 'Real School Workspace'}
              </p>
              <h2
                id="backups-privacy-title"
                className="mt-0.5 font-display text-xl font-bold tracking-tight"
              >
                Backups &amp; Privacy
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Backups and Privacy"
            className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-6">
          {/* Active status feedback */}
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`px-4 py-3 rounded-xl text-sm flex items-start gap-2.5 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{feedback.message}</span>
            </div>
          )}

          {/* Section 1: Plain JSON Export / Import */}
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Plain JSON Export &amp; Import
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Quick unencrypted JSON snapshot of your current workspace (
                <span className="font-mono-tabular">
                  {hubData.groups.length} groups · {hubData.pupils.length} pupils ·{' '}
                  {hubData.hfwWords.length} HFW words
                </span>
                ). Best stored only on school-managed C2k/OneDrive folders.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handlePlainExport}
                disabled={busyAction !== null}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export Plain JSON
              </button>

              <button
                type="button"
                onClick={() => plainFileInputRef.current?.click()}
                disabled={busyAction !== null}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-800 border border-slate-300 hover:bg-slate-200/70 disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import Plain JSON
              </button>

              <input
                ref={plainFileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handlePlainImportChange}
                className="hidden"
              />
            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Section 2: AES-GCM Encrypted Backup */}
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Encrypted Backup (AES-GCM Passphrase)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Protects pupil data before moving between devices using browser-native Web Crypto (PBKDF2-SHA256 + AES-256-GCM with random salt and IV).
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="backup-passphrase-input"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Backup Passphrase
                </label>
                <div className="relative max-w-md">
                  <input
                    id="backup-passphrase-input"
                    type={showPassphrase ? 'text' : 'password'}
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Enter a strong passphrase (min. 4 characters)"
                    autoComplete="new-password"
                    className="w-full pl-3.5 pr-10 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassphrase((prev) => !prev)}
                    aria-label={showPassphrase ? 'Hide passphrase' : 'Show passphrase'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassphrase ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleEncryptedExport}
                  disabled={busyAction !== null || passphrase.trim().length < 4}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {busyAction === 'encrypted-export'
                    ? 'Encrypting...'
                    : 'Export Encrypted Backup'}
                </button>

                <button
                  type="button"
                  onClick={() => encryptedFileInputRef.current?.click()}
                  disabled={busyAction !== null || passphrase.trim().length === 0}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 text-slate-800 border border-slate-300 hover:bg-slate-200/70 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {busyAction === 'encrypted-import'
                    ? 'Decrypting...'
                    : 'Import Encrypted Backup'}
                </button>

                <input
                  ref={encryptedFileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleEncryptedImportChange}
                  className="hidden"
                />
              </div>
            </div>
          </section>

          <hr className="border-slate-200" />

          {/* Section 3: File System Access API Auto-Save */}
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Auto-Save Backup File (OneDrive — C2k)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Link a local JSON file inside your school OneDrive folder so changes save automatically while this tab stays open.
              </p>
            </div>

            {!fsSupported ? (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 leading-relaxed">
                This browser does not support direct local file linking (available in desktop Chrome and Edge). Use one-click Plain JSON or Encrypted Export above to save into OneDrive — C2k.
              </p>
            ) : (
              <div className="space-y-2.5">
                {linkedFileHandle ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs">
                    <div className="space-y-0.5">
                      <p className="font-semibold text-emerald-950">
                        Linked file: <span className="font-mono">{linkedFileHandle.name}</span>
                      </p>
                      <p className="text-emerald-800/90 tabular-nums">
                        {lastAutoSaveAt
                          ? `Last auto-saved at ${lastAutoSaveAt}`
                          : 'Ready to save changes automatically'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveLinkedNow}
                        disabled={busyAction !== null}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold rounded-md bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Now
                      </button>
                      <button
                        type="button"
                        onClick={onUnlinkBackupFile}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold rounded-md text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Unlink className="w-3.5 h-3.5" />
                        Unlink
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleLinkFile}
                    disabled={busyAction !== null}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-50 text-[#14532D] border border-emerald-300 hover:bg-emerald-100 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <FolderSync className="w-3.5 h-3.5" />
                    {busyAction === 'link-file'
                      ? 'Opening file picker...'
                      : 'Link Auto-Save Backup File'}
                  </button>
                )}

                {autoSaveError && (
                  <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {autoSaveError}
                  </p>
                )}
              </div>
            )}
          </section>

          <hr className="border-slate-200" />

          {/* Section 4: Hub Entry Passcode */}
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Hub Entry Passcode
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Protects entry to the NI Literacy Support Hub on shared school laptops.
                Closing the browser locks the hub automatically. Current status:{' '}
                <span className="font-medium text-slate-800">
                  {currentAppPin === DEFAULT_APP_PIN
                    ? `Default passcode (${DEFAULT_APP_PIN})`
                    : 'Custom passcode saved locally'}
                </span>
                .
              </p>
            </div>

            <form
              onSubmit={handleAppPinSubmit}
              className="flex flex-wrap items-center gap-2.5"
            >
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  maxLength={20}
                  value={appPinDraft}
                  onChange={(e) => {
                    setAppPinDraft(e.target.value);
                    if (appPinFeedback) setAppPinFeedback(null);
                  }}
                  placeholder="New passcode (4+ chars)"
                  aria-label="New Hub Entry Passcode"
                  className="pl-8 pr-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 w-52 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={appPinDraft.trim().length < 4}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Update Passcode
              </button>
            </form>

            {appPinFeedback && (
              <p
                className={`text-xs font-medium ${
                  appPinFeedback.type === 'success'
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {appPinFeedback.message}
              </p>
            )}
          </section>

          <hr className="border-slate-200" />

          {/* Section 5: Teacher Kiosk PIN */}
          <section className="space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Pupil Check-In Kiosk Teacher PIN
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Required to lock and exit the offline Pupil Check-In Kiosk so pupils cannot view teacher tabs or other pupils' data. Current status:{' '}
                <span className="font-medium text-slate-800">
                  {currentKioskPin === DEFAULT_KIOSK_PIN
                    ? `Default PIN (${DEFAULT_KIOSK_PIN})`
                    : 'Custom PIN saved locally'}
                </span>
                .
              </p>
            </div>

            <form
              onSubmit={handlePinSubmit}
              className="flex flex-wrap items-center gap-2.5"
            >
              <div className="relative">
                <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={pinDraft}
                  onChange={(e) => {
                    setPinDraft(e.target.value.replace(/\D/g, ''));
                    if (pinFeedback) setPinFeedback(null);
                  }}
                  placeholder="New 4–8 digit PIN"
                  aria-label="New Teacher Kiosk PIN"
                  className="pl-8 pr-3 py-2 text-sm font-mono-tabular bg-slate-50 border border-slate-300 rounded-lg text-slate-900 w-48 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534] focus:bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={pinDraft.length < 4}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Update PIN
              </button>
            </form>

            {pinFeedback && (
              <p
                className={`text-xs font-medium ${
                  pinFeedback.type === 'success'
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {pinFeedback.message}
              </p>
            )}
          </section>

          <hr className="border-slate-200" />

          {/* Section 5: PII Anonymisation Shield Overview */}
          <section className="text-xs text-slate-600 space-y-1.5 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="font-semibold text-slate-800">
              UK GDPR PII Anonymisation Shield Active
            </p>
            <p className="leading-relaxed">
              Before any AI request is sent to{' '}
              <span className="font-mono text-slate-800">{TARGET_GEMINI_MODEL}</span>,
              real pupil names and unambiguous first names are automatically replaced with
              anonymous codes (such as <span className="font-mono">Pupil A1</span>), then
              mapped back locally when the response returns. The Pupil Check-In Kiosk runs
              100% offline with zero AI API calls.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
