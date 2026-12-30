import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { APP_VERSION } from '../lib/storage';

interface AppLockScreenProps {
  onVerifyPasscode: (attempt: string) => boolean;
}

export function AppLockScreen({ onVerifyPasscode }: AppLockScreenProps) {
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const ok = onVerifyPasscode(passcode);
    if (!ok) {
      setErrorMessage('Incorrect passcode. Please try again.');
      setPasscode('');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden animate-card-reveal">
        {/* St Kieran's Green Crest Header */}
        <div className="bg-[#14532D] px-7 py-8 text-white text-center space-y-3">
          <div className="w-13 h-13 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-emerald-200">
              St Kieran&apos;s Primary School
            </p>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              NI Literacy Support Hub
            </h1>
            <p className="text-xs text-emerald-100/85">
              NI CCEA Primary Language &amp; Literacy · GL Assessment PTE
            </p>
          </div>
        </div>

        {/* Passcode Form */}
        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          <div className="space-y-1 text-center">
            <h2 className="font-display text-base font-bold text-[#1E293B]">
              Teacher Entry Passcode
            </h2>
            <p className="text-xs text-slate-500">
              Enter your passcode to unlock the workspace for this browser session.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="hub-entry-passcode"
              className="block text-xs font-semibold text-slate-700"
            >
              Passcode / PIN
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="hub-entry-passcode"
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Enter passcode"
                autoComplete="current-password"
                autoFocus
                className={`w-full pl-10 pr-11 py-3 text-base font-mono-tabular tracking-widest bg-slate-50 border rounded-xl text-[#1E293B] placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  errorMessage
                    ? 'border-rose-300 focus:ring-rose-500/25 focus:border-rose-500'
                    : 'border-slate-300 focus:ring-emerald-600/25 focus:border-[#166534]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPasscode((prev) => !prev)}
                aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                {showPasscode ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={passcode.trim().length === 0}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-[#14532D] text-white hover:bg-[#166534] disabled:opacity-45 disabled:cursor-not-allowed transition-colors shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#166534] focus-visible:ring-offset-2"
          >
            <Lock className="w-4 h-4" />
            Unlock Hub
          </button>

          <div className="pt-4 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
            <span>
              Stays unlocked while this tab stays open and locks automatically when you
              close the browser. Change your passcode anytime inside{' '}
              <strong className="text-slate-700">Backups &amp; Privacy</strong>.
            </span>
          </div>
        </form>
      </div>

      <p className="mt-5 text-xs text-slate-400 font-mono-tabular">
        NI Literacy Support Hub · v{APP_VERSION}
      </p>
    </div>
  );
}
