import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown, Globe, Loader2, Search, TrendingUp } from 'lucide-react';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../i18n/languages';
import { TRENDING_QUERIES } from '../utils/comparisonCache';

export type OutputLangOption = 'auto' | LanguageCode;

interface SearchPromptBarProps {
  variant: 'hero' | 'navbar';
  uiLang: LanguageCode;
  loading?: boolean;
  initialQuery?: string;
  onSubmitQuery: (query: string, outputLang: OutputLangOption) => void;
  onAfterSubmit?: () => void;
}

export function SearchPromptBar({
  variant,
  uiLang,
  loading = false,
  initialQuery = '',
  onSubmitQuery,
  onAfterSubmit,
}: SearchPromptBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [outputLang, setOutputLang] = useState<OutputLangOption>('auto');
  const isAr = uiLang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const placeholder = isAr
    ? 'قارن أي منتج (مثال: مكنسة روبوت 2026، iPhone ضد Samsung)'
    : 'Compare anything (e.g., Robot Vacuum 2026, iPhone vs Samsung)';

  const compactPlaceholder = isAr
    ? 'ابحث وقارن...'
    : 'Search products...';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2 || loading) return;
    onSubmitQuery(trimmed, outputLang);
    if (variant === 'navbar') {
      setQuery('');
    }
    onAfterSubmit?.();
  };

  if (variant === 'navbar') {
    return (
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label={isAr ? 'ابحث وقارن أي منتج' : 'Search and compare any product'}
        className="flex items-center gap-1.5 w-full"
      >
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={compactPlaceholder}
            className="w-full ps-8 pe-3 py-1.5 text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-[#1d4ed8] dark:focus:border-blue-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={loading || query.trim().length < 2}
          aria-label={isAr ? 'مقارنة' : 'Compare'}
          className="inline-flex items-center justify-center h-8 px-2.5 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:bg-[#1d4ed8]/65 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer shrink-0"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowIcon className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </form>
    );
  }

  return (
    <div className="space-y-3.5 w-full">
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label={isAr ? 'محرك المقارنة الفوري' : 'On-demand comparison search'}
        className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 rounded-2xl p-2 shadow-xl shadow-slate-950/25 flex flex-col sm:flex-row sm:items-center gap-2"
      >
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4.5 h-4.5 text-slate-400 pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full ps-10 pe-3 py-3 text-sm text-slate-900 dark:text-white bg-transparent placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800 shrink-0">
          <div className="relative inline-flex items-center flex-1 sm:flex-initial">
            <Globe
              className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 pointer-events-none absolute start-2.5"
              aria-hidden="true"
            />
            <select
              aria-label={isAr ? 'لغة المقال الناتج' : 'Article output language'}
              value={outputLang}
              onChange={(e) => setOutputLang(e.target.value as OutputLangOption)}
              className="w-full sm:w-auto appearance-none bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-xl ps-7 pe-7 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="auto">{isAr ? 'تلقائي' : 'Auto-detect'}</option>
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute end-2.5"
              aria-hidden="true"
            />
          </div>

          <button
            type="submit"
            disabled={loading || query.trim().length < 2}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:bg-[#1d4ed8]/65 disabled:cursor-not-allowed rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowIcon className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{isAr ? 'قارن الآن' : 'Compare'}</span>
          </button>
        </div>
      </form>

      {/* Popular / Trending query chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 me-0.5">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
          <span>{isAr ? 'الأكثر بحثاً:' : 'Trending:'}</span>
        </span>
        {TRENDING_QUERIES.map((chip) => {
          const label = isAr ? chip.queryAr : chip.queryEn;
          const chipLang = isAr ? chip.langAr : chip.langEn;
          return (
            <button
              key={chip.queryEn}
              type="button"
              disabled={loading}
              onClick={() => {
                setQuery(label);
                onSubmitQuery(label, chipLang);
              }}
              className="px-3 py-1.5 text-xs font-medium text-slate-100 bg-white/10 hover:bg-white/20 border border-white/15 hover:border-white/35 rounded-full transition-colors cursor-pointer disabled:opacity-50 max-w-full truncate"
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
