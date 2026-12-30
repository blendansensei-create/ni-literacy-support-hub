import { Eye, EyeOff, KeyRound, ShieldCheck, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { STORAGE_KEYS, TARGET_GEMINI_MODEL } from '../lib/storage';

interface ApiKeyModalProps {
  isOpen: boolean;
  currentApiKey: string;
  onClose: () => void;
  onSave: (key: string) => void;
  onClear: () => void;
}

export function ApiKeyModal({
  isOpen,
  currentApiKey,
  onClose,
  onSave,
  onClear,
}: ApiKeyModalProps) {
  const [draftKey, setDraftKey] = useState(currentApiKey);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftKey(currentApiKey);
      setShowKey(false);
    }
  }, [isOpen, currentApiKey]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSave(draftKey.trim());
    onClose();
  };

  const handleClear = () => {
    setDraftKey('');
    onClear();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-card-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#14532D] border border-emerald-200 flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="api-key-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Gemini API Key Settings
              </h2>
              <p className="text-xs text-slate-500">
                Target model: <span className="font-mono-tabular">{TARGET_GEMINI_MODEL}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close API key settings"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Teacher Gemini API Key
            </label>
            <div className="relative">
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder="Paste your Gemini API key..."
                autoComplete="off"
                spellCheck={false}
                className="w-full pr-11 pl-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#166534] focus:border-[#166534]"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
            <p>
              Saved only in this browser under{' '}
              <code className="font-mono text-[11px] text-slate-800">
                {STORAGE_KEYS.API_KEY}
              </code>
              . Never included in demo exports or shared reports.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-between gap-3">
            {currentApiKey ? (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Key
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#14532D] text-white hover:bg-[#166534] transition-colors cursor-pointer"
              >
                Save Key
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
