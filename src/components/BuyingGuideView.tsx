import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckSquare, Square } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { ComparisonPage, Language, PageId } from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickList, pickText } from '../types/comparison';
import { Breadcrumbs } from './Breadcrumbs';

interface BuyingGuideViewProps {
  lang: Language;
  page: ComparisonPage;
  onNavigate: (pageId: PageId) => void;
}

export function BuyingGuideView({ lang, page, onNavigate }: BuyingGuideViewProps) {
  const s = getUiStrings(lang);
  const articleLang = getEffectiveArticleLang(page, lang);
  const articleDir = getTextDir(articleLang);
  const aUi = getUiStrings(articleLang);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const guide = page.buyingGuide;
  const checklist = pickList(articleLang, guide.checklist, guide.checklistEn);
  const shortCat = pickText(articleLang, page.shortCategory, page.shortCategoryEn);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const toggleItem = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      <Breadcrumbs
        lang={lang}
        items={[
          { label: s.navHome, pageId: 'home' },
          { label: s.navGuide },
        ]}
        onNavigate={onNavigate}
      />

      <header dir={articleDir} lang={articleLang} className="space-y-4 border-b border-slate-200 dark:border-slate-800 pb-6 text-start">
        <div className="text-xs font-semibold text-[#047857] dark:text-emerald-400">
          {shortCat} · {aUi.trustUpdated}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0b1b3a] dark:text-white leading-tight">
          {pickText(articleLang, guide.title, guide.titleEn)}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-prose">
          {pickText(articleLang, guide.intro, guide.introEn)}
        </p>
      </header>

      {/* 5 Mistakes Editorial List */}
      <section dir={articleDir} lang={articleLang} className="space-y-6 text-start">
        {guide.mistakes.map((mistake, idx) => (
          <article
            key={idx}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-sm"
          >
            <div className="font-data text-xs font-semibold text-rose-700 dark:text-rose-400">
              {aUi.mistakePrefix} {String(idx + 1).padStart(2, '0')}
            </div>
            <h2 className="text-xl font-bold text-[#0b1b3a] dark:text-white">
              {pickText(articleLang, mistake.title, mistake.titleEn)}
            </h2>
            <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-prose">
              {pickText(articleLang, mistake.detail, mistake.detailEn)}
            </p>
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-emerald-100">
              <strong className="text-[#047857] dark:text-emerald-400">{aUi.tipLabel} </strong>
              {pickText(articleLang, mistake.tip, mistake.tipEn)}
            </div>
          </article>
        ))}
      </section>

      {/* Interactive Pre-Purchase Checklist */}
      {checklist.length > 0 && (
        <section dir={articleDir} lang={articleLang} className="text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-[#0b1b3a] dark:text-white">{aUi.checklistHeading}</h2>
          <ul className="space-y-3">
            {checklist.map((item, idx) => {
              const checked = Boolean(checkedItems[idx]);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-pressed={checked}
                    className="w-full flex items-start gap-3 text-start text-sm sm:text-base text-slate-700 dark:text-slate-200 hover:text-[#0b1b3a] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare
                        className="w-5 h-5 text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    ) : (
                      <Square
                        className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                    )}
                    <span className={checked ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Funnel CTA back to Top 5 */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {lang === 'ar'
            ? 'جاهز لاختيار الأنسب لك من قائمتنا المحدثة؟'
            : 'Ready to pick your winner from our updated shortlist?'}
        </p>
        <button
          type="button"
          onClick={() => onNavigate('comparison')}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{s.viewFullComparison}</span>
          <ArrowIcon className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
