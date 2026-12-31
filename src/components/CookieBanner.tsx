import { useState } from 'react';
import { Shield } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { CookiePreferences, Language } from '../types/comparison';

interface CookieBannerProps {
  lang: Language;
  prefs: CookiePreferences;
  onUpdate: (next: CookiePreferences) => void;
}

export function CookieBanner({ lang, prefs, onUpdate }: CookieBannerProps) {
  const s = getUiStrings(lang);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(prefs.analytics);
  const [preferences, setPreferences] = useState(prefs.preferences);

  if (prefs.consented) return null;

  const commit = (a: boolean, p: boolean) => {
    onUpdate({
      consented: true,
      essential: true,
      analytics: a,
      preferences: p,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <aside
      aria-label={s.cookieTitle}
      className="fixed bottom-0 inset-x-0 z-40 px-3 pb-3 sm:px-6 sm:pb-4 pointer-events-none"
    >
      <div className="max-w-[960px] mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-4 sm:p-5 pointer-events-auto space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Shield className="w-4 h-4 text-[#1d4ed8] dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#0b1b3a] dark:text-white">{s.cookieTitle}</div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                {s.cookieText}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCustomizing((v) => !v)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {s.cookieCustomize}
            </button>
            <button
              type="button"
              onClick={() => commit(false, false)}
              className="px-3 py-1.5 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {s.cookieEssential}
            </button>
            <button
              type="button"
              onClick={() => commit(true, true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {s.cookieAcceptAll}
            </button>
          </div>
        </div>

        {customizing && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 text-slate-700 dark:text-slate-200">
              <label className="inline-flex items-center gap-1.5 opacity-75">
                <input type="checkbox" checked disabled className="rounded" />
                <span>{lang === 'ar' ? 'ضروري (دائم)' : 'Essential (Required)'}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>{lang === 'ar' ? 'إحصائيات النقرات' : 'Click Analytics'}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preferences}
                  onChange={(e) => setPreferences(e.target.checked)}
                  className="rounded accent-blue-600"
                />
                <span>{lang === 'ar' ? 'تفضيلات اللغة والمظهر' : 'Language & Theme'}</span>
              </label>
            </div>
            <button
              type="button"
              onClick={() => commit(analytics, preferences)}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg cursor-pointer self-start sm:self-auto"
            >
              {s.cookieSavePrefs}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
