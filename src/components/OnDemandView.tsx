import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import type { LanguageCode } from '../i18n/languages';
import { getTextDir } from '../types/comparison';

interface OnDemandViewProps {
  uiLang: LanguageCode;
  articleLang: LanguageCode;
  query: string;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onBackHome: () => void;
}

export function OnDemandView({
  uiLang,
  articleLang,
  query,
  loading,
  error,
  onRetry,
  onBackHome,
}: OnDemandViewProps) {
  const isAr = uiLang === 'ar';
  const BackArrow = isAr ? ArrowRight : ArrowLeft;
  const [stepIdx, setStepIdx] = useState(0);

  const steps = isAr
    ? [
        'تحليل المنتجات المتاحة في السوق...',
        'مقارنة المواصفات والأسعار والأداء...',
        'تجميع المميزات والعيوب والأسئلة الشائعة...',
        'تجهيز جدول المقارنة الكامل...',
      ]
    : [
        'Analyzing products...',
        'Comparing specs & pricing...',
        'Generating pros, cons & FAQs...',
        'Finalizing your comparison page...',
      ];

  useEffect(() => {
    if (!loading) {
      setStepIdx(0);
      return;
    }
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 2600);
    return () => window.clearInterval(id);
  }, [loading, steps.length]);

  if (!loading && error) {
    return (
      <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-16">
        <div
          role="alert"
          className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/70 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5 text-center"
        >
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold text-[#0b1b3a] dark:text-white">
              {isAr ? 'تعذر إنشاء المقارنة' : 'Could not build comparison'}
            </h1>
            <p
              dir={getTextDir(articleLang)}
              className="text-sm font-medium text-slate-500 dark:text-slate-400 break-words"
            >
              “{query}”
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
              {error}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <BackArrow className="w-4 h-4" aria-hidden="true" />
              <span>{isAr ? 'العودة للرئيسية' : 'Back to Home'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = Math.min(95, 22 + stepIdx * 24);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-10" aria-busy="true">
      {/* Engaging multi-step progress card */}
      <section className="bg-[#0b1b3a] dark:bg-[#050c1b] text-white rounded-2xl p-6 sm:p-8 border border-slate-800/80 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold text-emerald-300">
              {isAr ? 'جاري إعداد مقارنة مخصصة حسب الطلب' : 'Building your custom comparison on demand'}
            </p>
            <h1
              dir={getTextDir(articleLang)}
              className="text-xl sm:text-3xl font-bold leading-snug break-words"
            >
              {query}
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-100 shrink-0">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-300" aria-hidden="true" />
            <span>{steps[stepIdx]}</span>
          </div>
        </div>

        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#1d4ed8] to-emerald-400 transition-all duration-700 ease-out rounded-full"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          {steps.map((label, idx) => {
            const done = idx < stepIdx;
            const current = idx === stepIdx;
            return (
              <div
                key={label}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-colors ${
                  done
                    ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-700/50'
                    : current
                      ? 'bg-blue-950/60 text-white border border-blue-500/60 font-semibold'
                      : 'bg-white/5 text-slate-400 border border-white/5'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                ) : current ? (
                  <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin text-blue-300" aria-hidden="true" />
                ) : (
                  <span className="w-3.5 h-3.5 rounded-full border border-slate-600 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top 3 skeleton cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4 animate-pulse"
          >
            <div className="aspect-[16/9] w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-10 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </section>

      {/* Full comparison table skeleton */}
      <section
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 animate-pulse"
        aria-hidden="true"
      >
        <div className="h-6 w-52 rounded bg-slate-200 dark:bg-slate-800 mb-4" />
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="grid grid-cols-5 gap-3 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </section>
    </div>
  );
}
