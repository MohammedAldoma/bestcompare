import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, ChevronDown, Database, Link2 } from 'lucide-react';
import { formatLocalizedDate, type CurrencyCode, type LanguageCode } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ClickRecord,
  ComparisonPage,
  NetworkLinks,
  PageId,
  Product,
} from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickText } from '../types/comparison';
import { Breadcrumbs } from './Breadcrumbs';
import { ComparisonTable } from './ComparisonTable';
import { ProductCard } from './ProductCard';

interface ComparisonViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  currencyUserSelected?: boolean;
  page: ComparisonPage;
  comparisons: ComparisonPage[];
  affiliateLinks: Record<string, NetworkLinks>;
  clicks: Record<string, ClickRecord>;
  isBookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onCopyLink: () => void;
  onSelectComparison: (id: string) => void;
  onNavigate: (pageId: PageId) => void;
  onAffiliateClick: (product: Product, network: AffiliateNetwork) => void;
  onUpdateProductImage: (productId: string, imageUrl: string) => void;
  isAdminUnlocked?: boolean;
}

export function ComparisonView({
  lang,
  currency,
  currencyUserSelected = false,
  page,
  comparisons,
  affiliateLinks,
  clicks,
  isBookmarked,
  onToggleBookmark,
  onCopyLink,
  onSelectComparison,
  onNavigate,
  onAffiliateClick,
  onUpdateProductImage,
  isAdminUnlocked = false,
}: ComparisonViewProps) {
  const s = getUiStrings(lang);
  const articleLang = getEffectiveArticleLang(page, lang);
  const articleDir = getTextDir(articleLang);
  const aUi = getUiStrings(articleLang);
  const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const title = pickText(articleLang, page.title, page.titleEn);
  const summary = pickText(articleLang, page.heroSummary, page.heroSummaryEn);
  const badge = pickText(articleLang, page.badgeLabel, page.badgeLabelEn);
  const shortCat = pickText(articleLang, page.shortCategory, page.shortCategoryEn);

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-10 space-y-12">
      <Breadcrumbs
        lang={lang}
        items={[
          { label: s.navHome, pageId: 'home' },
          { label: s.navTop5, pageId: 'comparison' },
          { label: shortCat },
        ]}
        onNavigate={onNavigate}
      />

      {comparisons.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 me-2">
            {s.allComparisons}:
          </span>
          {comparisons.map((comp) => (
            <button
              key={comp.id}
              type="button"
              dir={getTextDir(getEffectiveArticleLang(comp, lang))}
              lang={getEffectiveArticleLang(comp, lang)}
              onClick={() => onSelectComparison(comp.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                comp.id === page.id
                  ? 'bg-[#0b1b3a] dark:bg-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
              }`}
            >
              {pickText(getEffectiveArticleLang(comp, lang), comp.shortCategory, comp.shortCategoryEn)}
            </button>
          ))}
        </div>
      )}

      <div dir={articleDir} lang={articleLang} className="space-y-12 text-start">
        <header className="space-y-4 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-[#047857] dark:text-emerald-400">{badge}</span>
            <span aria-hidden="true">·</span>
            <span>{formatLocalizedDate(page.updatedAt, articleLang)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {page.products.length} {articleLang === 'ar' ? 'منتجات' : 'products'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0b1b3a] dark:text-white leading-tight">
            {title}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {summary}
          </p>
          {page.generatedOnDemand && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 text-xs font-medium text-[#047857] dark:text-emerald-300">
              <Database className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'تم التوليد حسب الطلب • محفوظ مؤقتاً للتصفح السريع'
                  : 'Generated on demand • Cached for fast viewing'}
              </span>
            </div>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400">{aUi.disclosureBanner}</p>
        </header>

        <nav
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          aria-label="Quick jump to products"
          className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-200 dark:border-slate-800"
        >
          {page.products.map((p) => (
            <a
              key={p.id}
              href={`#product-${p.rank}`}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:text-[#1d4ed8] dark:hover:text-blue-400 rounded-lg transition-colors whitespace-nowrap"
            >
              #{p.rank} {p.brand}
            </a>
          ))}

          <div className="ms-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(page.id)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                isBookmarked
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-[#047857] dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isBookmarked ? s.bookmarkSaved : s.bookmarkAdd}</span>
            </button>
            <button
              type="button"
              onClick={onCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{s.copyLink}</span>
            </button>
          </div>
        </nav>

        <section className="space-y-6">
          {page.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={shortCat}
              columns={page.comparisonColumns}
              lang={lang}
              articleLang={articleLang}
              currency={currency}
              currencyUserSelected={currencyUserSelected}
              affiliateLinks={affiliateLinks}
              clickCount={clicks[product.id]?.total || 0}
              onAffiliateClick={onAffiliateClick}
              onUpdateProductImage={isAdminUnlocked ? onUpdateProductImage : undefined}
            />
          ))}
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl font-bold text-[#0b1b3a] dark:text-white">{aUi.fullTableHeading}</h2>
          <ComparisonTable
            products={page.products}
            columns={page.comparisonColumns}
            lang={lang}
            articleLang={articleLang}
            currency={currency}
            currencyUserSelected={currencyUserSelected}
            affiliateLinks={affiliateLinks}
            onAffiliateClick={onAffiliateClick}
          />
        </section>

        {page.faqs.length > 0 && (
          <section className="max-w-3xl space-y-5">
            <h2 className="text-2xl font-bold text-[#0b1b3a] dark:text-white">{aUi.faqHeading}</h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
              {page.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                    >
                      <span className="font-semibold text-sm sm:text-base text-[#0b1b3a] dark:text-white">
                        {pickText(articleLang, faq.question, faq.questionEn)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                        {pickText(articleLang, faq.answer, faq.answerEn)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
        {pickText(articleLang, page.conclusion || '', page.conclusionEn) && (
          <section className="max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-2.5 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-bold text-[#0b1b3a] dark:text-white">
              {articleLang === 'ar' ? 'الخلاصة والتوصية النهائية' : 'Final Verdict & Conclusion'}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
              {pickText(articleLang, page.conclusion || '', page.conclusionEn)}
            </p>
          </section>
        )}
      </div>

      <section className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#0b1b3a] dark:text-white">{s.exploreUseCases}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{s.readBuyingGuide}</p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('use-cases')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0b1b3a] dark:bg-blue-700 hover:bg-[#122954] dark:hover:bg-blue-600 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{s.navUseCases}</span>
            <ArrowIcon className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{s.navGuide}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
