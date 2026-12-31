import { useState } from 'react';
import { ChevronDown, Globe, Menu, Monitor, Moon, Search, Sun, User, X } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type { AuthSession, PageId, ThemeMode } from '../types/comparison';
import { getPrimaryNav } from '../utils/i18n';
import { SearchPromptBar, type OutputLangOption } from './SearchPromptBar';

interface HeaderProps {
  lang: LanguageCode;
  theme: ThemeMode;
  session: AuthSession | null;
  activePage: PageId;
  onDemandLoading?: boolean;
  onSubmitQuery: (query: string, outputLang: OutputLangOption) => void;
  onNavigate: (page: PageId) => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onCycleTheme: () => void;
  onOpenAuth: () => void;
  onOpenStudio: () => void;
}

export function Header({
  lang,
  theme,
  session,
  activePage,
  onDemandLoading = false,
  onSubmitQuery,
  onNavigate,
  onChangeLanguage,
  onCycleTheme,
  onOpenAuth,
  onOpenStudio,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const s = getUiStrings(lang);
  const navItems = getPrimaryNav(lang);

  const handleNav = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const themeAria =
    theme === 'dark'
      ? `Theme: ${s.themeDark}`
      : theme === 'light'
        ? `Theme: ${s.themeLight}`
        : `Theme: ${s.themeSystem}`;

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-lg font-bold tracking-tight text-[#0b1b3a] dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          {s.brand}
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-6"
        >
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'text-[#0b1b3a] dark:text-white border-[#1d4ed8] dark:border-blue-400'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0b1b3a] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Compact inline search on wide desktop screens */}
        <div className="hidden xl:block w-52 2xl:w-60 shrink-0">
          <SearchPromptBar
            variant="navbar"
            uiLang={lang}
            loading={onDemandLoading}
            onSubmitQuery={onSubmitQuery}
          />
        </div>

        {/* Zone 3: Search toggle (mobile/tablet), Language dropdown, Theme toggle, Account, Primary Generate CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileMenuOpen(false);
            }}
            aria-label={lang === 'ar' ? 'بحث ومقارنة' : 'Search and compare'}
            aria-expanded={mobileSearchOpen}
            className="xl:hidden inline-flex items-center justify-center w-9 h-9 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            {mobileSearchOpen ? <X className="w-4 h-4" aria-hidden="true" /> : <Search className="w-4 h-4" aria-hidden="true" />}
          </button>
          <div className="relative inline-flex items-center">
            <Globe
              className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 pointer-events-none absolute start-2.5"
              aria-hidden="true"
            />
            <select
              aria-label={s.languageLabel}
              value={lang}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="appearance-none bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 text-slate-800 dark:text-slate-100 text-xs font-semibold rounded-lg ps-7 pe-6 py-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} - {l.shortLabel}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute end-2"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={onCycleTheme}
            aria-label={themeAria}
            title={themeAria}
            className="inline-flex items-center justify-center w-9 h-9 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <ThemeIcon className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => (session ? handleNav('dashboard') : onOpenAuth())}
            aria-label={session ? s.dashboard : s.signIn}
            title={session ? session.name : s.signIn}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">{session ? s.dashboard : s.signIn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0b1b3a] dark:bg-[#1d4ed8] hover:bg-[#122954] dark:hover:bg-[#1e40af] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {s.generateBtn}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable compact search bar for mobile / tablet */}
      {mobileSearchOpen && (
        <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-2.5">
            <SearchPromptBar
              variant="navbar"
              uiLang={lang}
              loading={onDemandLoading}
              onSubmitQuery={onSubmitQuery}
              onAfterSubmit={() => setMobileSearchOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="max-w-[1240px] mx-auto px-4 py-3 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-slate-100 dark:bg-slate-800 text-[#0b1b3a] dark:text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (session) handleNav('dashboard');
                  else onOpenAuth();
                }}
                className="flex-1 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-700 cursor-pointer"
              >
                {session ? s.dashboard : s.signIn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenStudio();
                }}
                className="flex-1 px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#0b1b3a] dark:bg-[#1d4ed8] cursor-pointer"
              >
                {s.generateBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
