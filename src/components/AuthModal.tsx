import { useState } from 'react';
import { Loader2, Lock, X } from 'lucide-react';
import type { CurrencyCode, LanguageCode } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type { AuthSession, LocalUserProfile, ThemeMode } from '../types/comparison';
import { localAuthAdapter } from '../utils/auth';

type AuthView = 'signin' | 'signup' | 'forgot';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  lang: LanguageCode;
  currency: CurrencyCode;
  theme: ThemeMode;
  onAuthenticated: (session: AuthSession, user: LocalUserProfile) => void;
}

export function AuthModal({
  open,
  onClose,
  lang,
  currency,
  theme,
  onAuthenticated,
}: AuthModalProps) {
  const s = getUiStrings(lang);
  const [view, setView] = useState<AuthView>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  if (!open) return null;

  const resetMessages = () => {
    setErrorMsg('');
    setInfoMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      if (view === 'signin') {
        const res = await localAuthAdapter.signIn({ email, password });
        if (!res.ok || !res.session || !res.user) {
          setErrorMsg(res.error || 'Could not sign in.');
          return;
        }
        onAuthenticated(res.session, res.user);
        onClose();
      } else if (view === 'signup') {
        const res = await localAuthAdapter.register({
          name,
          email,
          password,
          language: lang,
          currency,
          theme,
        });
        if (!res.ok || !res.session || !res.user) {
          setErrorMsg(res.error || 'Could not create account.');
          return;
        }
        onAuthenticated(res.session, res.user);
        onClose();
      } else {
        const res = await localAuthAdapter.requestPasswordReset(email);
        if (res.ok) {
          setInfoMsg(res.message);
        } else {
          setErrorMsg(res.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={s.signIn}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-5 bg-[#0b1b3a] text-white flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.guestMode} · Optional Account</span>
            </div>
            <h2 className="text-lg font-bold">
              {view === 'signin' ? s.authSignInTitle : view === 'signup' ? s.authSignUpTitle : s.authForgotTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="text-slate-300 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {view !== 'forgot' && (
            <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setView('signin');
                  resetMessages();
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  view === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {s.signIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('signup');
                  resetMessages();
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  view === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'ar' ? 'حساب جديد' : 'Create Account'}
              </button>
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-lg px-3.5 py-2.5">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div role="status" className="text-xs text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3.5 py-2.5">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {view === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  {s.authName}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                {s.authEmail}
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                dir="ltr"
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {view !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {s.authPassword}
                  </label>
                  {view === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setView('forgot');
                        resetMessages();
                      }}
                      className="text-xs text-[#1d4ed8] dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      {s.authForgotLink}
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  dir="ltr"
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {view === 'signin'
                  ? s.signIn
                  : view === 'signup'
                    ? lang === 'ar' ? 'إنشاء حساب' : 'Create Account'
                    : lang === 'ar' ? 'إرسال رابط الاستعادة' : 'Send Reset Link'}
              </span>
            </button>
          </form>

          {view === 'forgot' && (
            <button
              type="button"
              onClick={() => {
                setView('signin');
                resetMessages();
              }}
              className="w-full text-center text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
            >
              {lang === 'ar' ? 'العودة إلى تسجيل الدخول' : 'Back to Sign In'}
            </button>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-col gap-2 text-center">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              {s.authContinueGuest}
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {lang === 'ar'
                ? 'حسابات محلية مشفرة داخل المتصفح، مع بنية جاهزة للربط بـ Firebase أو Supabase.'
                : 'Local browser-hashed accounts (ready to swap for Firebase or Supabase Auth).'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
