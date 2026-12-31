import { Globe, Monitor, Moon, Shield, Sun } from 'lucide-react';
import {
  SUPPORTED_CURRENCIES,
  SUPPORTED_LANGUAGES,
  type CurrencyCode,
  type LanguageCode,
} from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type { CookiePreferences, PageId, ThemeMode } from '../types/comparison';
import { Breadcrumbs } from './Breadcrumbs';

interface SettingsViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  theme: ThemeMode;
  cookiePrefs: CookiePreferences;
  onChangeLang: (lang: LanguageCode) => void;
  onChangeCurrency: (currency: CurrencyCode) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onUpdateCookies: (prefs: CookiePreferences) => void;
  onNavigate: (pageId: PageId) => void;
}

export function SettingsView({
  lang,
  currency,
  theme,
  cookiePrefs,
  onChangeLang,
  onChangeCurrency,
  onChangeTheme,
  onUpdateCookies,
  onNavigate,
}: SettingsViewProps) {
  const s = getUiStrings(lang);

  const themeOptions: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: s.themeLight, icon: Sun },
    { id: 'dark', label: s.themeDark, icon: Moon },
    { id: 'system', label: s.themeSystem, icon: Monitor },
  ];

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Breadcrumbs
        lang={lang}
        items={[{ label: s.navHome, pageId: 'home' }, { label: s.navSettings }]}
        onNavigate={onNavigate}
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="text-3xl font-bold text-[#0b1b3a] dark:text-white">{s.settingsTitle}</h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">{s.settingsSubtitle}</p>
      </header>

      {/* Theme Selector */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
        <h2 className="text-base font-bold text-[#0b1b3a] dark:text-white">{s.appearanceLabel}</h2>
        <div className="grid grid-cols-3 gap-3 max-w-md">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTheme(opt.id)}
                aria-pressed={active}
                className={`flex flex-col items-center gap-2 py-3.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#1d4ed8] bg-blue-50 dark:bg-blue-950/50 text-[#1d4ed8] dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Language & Currency */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-6 shadow-sm">
        <div className="space-y-2.5">
          <label htmlFor="settings-lang" className="inline-flex items-center gap-2 text-sm font-bold text-[#0b1b3a] dark:text-white">
            <Globe className="w-4 h-4 text-[#1d4ed8] dark:text-blue-400" aria-hidden="true" />
            <span>{s.languageLabel}</span>
          </label>
          <select
            id="settings-lang"
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as LanguageCode)}
            className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName} - {l.shortLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          <label htmlFor="settings-currency" className="block text-sm font-bold text-[#0b1b3a] dark:text-white">
            {s.currencyLabel}
          </label>
          <select
            id="settings-currency"
            value={currency}
            onChange={(e) => onChangeCurrency(e.target.value as CurrencyCode)}
            className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 font-data"
          >
            {SUPPORTED_CURRENCIES.map((cur) => (
              <option key={cur} value={cur}>
                {cur}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Privacy & Cookies */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
        <h2 className="inline-flex items-center gap-2 text-base font-bold text-[#0b1b3a] dark:text-white">
          <Shield className="w-4 h-4 text-[#047857] dark:text-emerald-400" aria-hidden="true" />
          <span>{s.privacyPrefsLabel}</span>
        </h2>
        <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
          <label className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800">
            <span>{lang === 'ar' ? 'التخزين الأساسي (مطلوب)' : 'Essential Local Storage (Required)'}</span>
            <input type="checkbox" checked disabled className="accent-blue-600" />
          </label>
          <label className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800 cursor-pointer">
            <span>{lang === 'ar' ? 'إحصائيات النقرات المحلية' : 'Local Affiliate Click Analytics'}</span>
            <input
              type="checkbox"
              checked={cookiePrefs.analytics}
              onChange={(e) =>
                onUpdateCookies({
                  ...cookiePrefs,
                  consented: true,
                  analytics: e.target.checked,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="w-4 h-4 accent-blue-600"
            />
          </label>
          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <span>{lang === 'ar' ? 'حفظ تفضيلات اللغة والمظهر' : 'Remember Language & Theme Preferences'}</span>
            <input
              type="checkbox"
              checked={cookiePrefs.preferences}
              onChange={(e) =>
                onUpdateCookies({
                  ...cookiePrefs,
                  consented: true,
                  preferences: e.target.checked,
                  updatedAt: new Date().toISOString(),
                })
              }
              className="w-4 h-4 accent-blue-600"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
