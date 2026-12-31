import { Bookmark, Clock, LogOut, Settings, User } from 'lucide-react';
import { getLanguageMeta } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type { AuthSession, ComparisonPage, Language, PageId } from '../types/comparison';
import { pickText } from '../types/comparison';
import { Breadcrumbs } from './Breadcrumbs';

interface DashboardViewProps {
  lang: Language;
  session: AuthSession | null;
  comparisons: ComparisonPage[];
  bookmarks: string[];
  generatedHistoryIds: string[];
  onNavigate: (pageId: PageId) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onSelectComparison: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export function DashboardView({
  lang,
  session,
  comparisons,
  bookmarks,
  generatedHistoryIds,
  onNavigate,
  onOpenAuth,
  onSignOut,
  onSelectComparison,
  onToggleBookmark,
}: DashboardViewProps) {
  const s = getUiStrings(lang);
  const bookmarkedPages = comparisons.filter((c) => bookmarks.includes(c.id));
  const historyPages = comparisons.filter((c) => generatedHistoryIds.includes(c.id) || !c.isSeed);
  const langMeta = getLanguageMeta(lang);

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Breadcrumbs
        lang={lang}
        items={[{ label: s.navHome, pageId: 'home' }, { label: s.dashboardTitle }]}
        onNavigate={onNavigate}
      />

      {!session ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center text-[#1d4ed8] dark:text-blue-400">
            <User className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[#0b1b3a] dark:text-white">{s.guestMode}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            {lang === 'ar'
              ? 'يمكنك استخدام الموقع بالكامل كزائر. سجّل الدخول بحساب محلي مجاني لربط المفضلة وسجل المقارنات والتفضيلات بحسابك.'
              : 'You can use BestCompare fully as a guest. Create an optional local account to sync bookmarks, generated history, and display preferences.'}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer"
            >
              {s.signIn}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer"
            >
              {s.navSettings}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Profile Banner */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#0b1b3a] dark:bg-blue-700 text-white font-bold text-lg flex items-center justify-center shrink-0">
                {session.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#0b1b3a] dark:text-white">{session.name}</h1>
                <p className="text-xs text-slate-500 dark:text-slate-400" dir="ltr">
                  {session.email} · {langMeta.nativeName}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{s.navSettings}</span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{s.authSignOut}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Saved Bookmarks */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0b1b3a] dark:text-white inline-flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#1d4ed8] dark:text-blue-400" aria-hidden="true" />
                <span>{s.savedBookmarks} ({bookmarkedPages.length})</span>
              </h2>
              {bookmarkedPages.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-4">{s.emptyBookmarks}</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {bookmarkedPages.map((comp) => (
                    <li key={comp.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectComparison(comp.id);
                          onNavigate('comparison');
                        }}
                        className="text-start text-sm font-semibold text-[#0b1b3a] dark:text-slate-100 hover:text-[#1d4ed8] dark:hover:text-blue-400 truncate cursor-pointer"
                      >
                        {pickText(lang, comp.title, comp.titleEn)}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(comp.id)}
                        className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
                      >
                        {s.deleteLabel}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Generated History */}
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0b1b3a] dark:text-white inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#047857] dark:text-emerald-400" aria-hidden="true" />
                <span>{s.generatedHistory} ({historyPages.length})</span>
              </h2>
              {historyPages.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 py-4">{s.emptyHistory}</p>
              ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {historyPages.map((comp) => (
                    <li key={comp.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectComparison(comp.id);
                          onNavigate('comparison');
                        }}
                        className="text-start min-w-0 cursor-pointer"
                      >
                        <div className="text-sm font-semibold text-[#0b1b3a] dark:text-slate-100 hover:text-[#1d4ed8] dark:hover:text-blue-400 truncate">
                          {pickText(lang, comp.title, comp.titleEn)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-data mt-0.5">
                          {comp.updatedAt} · {comp.language.toUpperCase()}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
