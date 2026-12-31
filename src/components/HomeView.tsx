import { ArrowLeft, ArrowRight, Bookmark, BookOpen, ExternalLink, Layers, ShieldCheck } from 'lucide-react';
import type { CurrencyCode, LanguageCode } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ComparisonPage,
  NetworkLinks,
  PageId,
  Product,
} from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickText } from '../types/comparison';
import { resolveProductAffiliateUrl } from '../utils/seo';
import { ComparisonTable } from './ComparisonTable';
import { PriceDisplay } from './PriceDisplay';
import { ProductVisual } from './ProductVisual';
import { RatingStars } from './RatingStars';
import { SearchPromptBar, type OutputLangOption } from './SearchPromptBar';

interface HomeViewProps {
  lang: LanguageCode;
  currency: CurrencyCode;
  currencyUserSelected?: boolean;
  page: ComparisonPage;
  comparisons: ComparisonPage[];
  affiliateLinks: Record<string, NetworkLinks>;
  isBookmarked: boolean;
  onDemandLoading?: boolean;
  onSubmitQuery: (query: string, outputLang: OutputLangOption) => void;
  onToggleBookmark: (id: string) => void;
  onNavigate: (pageId: PageId) => void;
  onSelectComparison: (id: string) => void;
  onAffiliateClick: (product: Product, network: AffiliateNetwork) => void;
  onOpenStudio: () => void;
}

export function HomeView({
  lang,
  currency,
  currencyUserSelected = false,
  page,
  comparisons,
  affiliateLinks,
  isBookmarked,
  onDemandLoading = false,
  onSubmitQuery,
  onToggleBookmark,
  onNavigate,
  onSelectComparison,
  onAffiliateClick,
  onOpenStudio,
}: HomeViewProps) {
  const s = getUiStrings(lang);
  const articleLang = getEffectiveArticleLang(page, lang);
  const articleDir = getTextDir(articleLang);
  const aUi = getUiStrings(articleLang);
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const top3 = page.products.slice(0, 3);
  const title = pickText(articleLang, page.title, page.titleEn);
  const heroSummary = pickText(articleLang, page.heroSummary, page.heroSummaryEn);
  const badgeLabel = pickText(articleLang, page.badgeLabel, page.badgeLabelEn);
  const shortCat = pickText(articleLang, page.shortCategory, page.shortCategoryEn);

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Hero Section */}
      <section className="bg-[#0b1b3a] dark:bg-[#050c1b] text-white border-b border-slate-800/60">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center gap-6">
            <div dir={articleDir} lang={articleLang} className="space-y-5 text-start">
              <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 font-medium">
                <span>{badgeLabel}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="text-slate-300">{shortCat}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="text-slate-300">{aUi.trustIndependent}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.2] tracking-tight text-white">
                {title}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-300 max-w-2xl">
                {heroSummary}
              </p>
            </div>

            <div className="pt-1">
              <SearchPromptBar
                variant="hero"
                uiLang={lang}
                loading={onDemandLoading}
                onSubmitQuery={onSubmitQuery}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('comparison')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#2563eb] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{s.viewFullComparison}</span>
                <ArrowIcon className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-100 border border-slate-600 hover:border-slate-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{s.generateBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleBookmark(page.id)}
                aria-pressed={isBookmarked}
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
                  isBookmarked
                    ? 'border-emerald-400 text-emerald-300 bg-emerald-950/40'
                    : 'border-slate-700 text-slate-300 hover:text-white hover:border-slate-500'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-emerald-300' : ''}`} aria-hidden="true" />
                <span>{isBookmarked ? s.bookmarkSaved : s.bookmarkAdd}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-slate-700/70 text-xs text-slate-300">
              <span>{s.trustUpdated}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{s.trustVerified}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                {page.products.length} {lang === 'ar' ? 'منتجات' : 'products'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center">
            <div className="w-full rounded-2xl overflow-hidden bg-slate-800 border border-slate-700/60">
              {page.heroImageUrl ? (
                <img
                  src={page.heroImageUrl}
                  alt={shortCat}
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/9] max-h-64 md:max-h-72 object-cover object-center rounded-xl"
                />
              ) : (
                <ProductVisual
                  src={top3[0]?.imageUrl}
                  manualOverrideUrl={top3[0]?.manualImageUrl}
                  imageQuery={top3[0]?.imageQuery}
                  category={shortCat}
                  articleLang={articleLang}
                  alt={top3[0]?.name || shortCat}
                  rank={1}
                  brand={top3[0]?.brand || 'BestCompare'}
                  name={top3[0]?.name || shortCat}
                  aspectClass="aspect-[16/9] max-h-64 md:max-h-72"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Published Comparisons Switcher */}
      {comparisons.length > 1 && (
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 -mt-8">
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 me-2">
              {s.allComparisons}:
            </span>
            {comparisons.map((comp) => {
              const active = comp.id === page.id;
              return (
                  <button
                    key={comp.id}
                    type="button"
                    dir={getTextDir(getEffectiveArticleLang(comp, lang))}
                    lang={getEffectiveArticleLang(comp, lang)}
                    onClick={() => onSelectComparison(comp.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0b1b3a] dark:bg-blue-700 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {pickText(getEffectiveArticleLang(comp, lang), comp.shortCategory, comp.shortCategoryEn)}
                  </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Top 3 Picks Summary */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#047857] dark:text-emerald-400 mb-1.5">
              {s.editorsShortlist}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0b1b3a] dark:text-white">
              {s.top3Heading}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('comparison')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1d4ed8] dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>{s.seeAll5}</span>
            <ArrowIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {top3.map((product) => {
            const { url, network } = resolveProductAffiliateUrl(product, affiliateLinks);
            const award = pickText(articleLang, product.awardLabel, product.awardLabelEn);
            const bestFor = pickText(articleLang, product.bestFor, product.bestForEn);
            return (
              <article
                key={product.id}
                dir={articleDir}
                lang={articleLang}
                className="group text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md shadow-sm"
              >
                <div className="p-3 sm:p-3.5 pb-0">
                  <ProductVisual
                    src={product.imageUrl}
                    manualOverrideUrl={product.manualImageUrl}
                    imageQuery={product.imageQuery}
                    category={shortCat}
                    articleLang={articleLang}
                    alt={product.name}
                    rank={product.rank}
                    brand={product.brand}
                    name={product.name}
                    aspectClass="aspect-[16/9] max-h-64 md:max-h-72"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-data font-semibold text-slate-500 dark:text-slate-400">
                        #{String(product.rank).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-semibold text-[#047857] dark:text-emerald-400">{award}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0b1b3a] dark:text-white leading-snug">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between gap-2">
                      <RatingStars rating={product.rating} lang={articleLang} />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        <PriceDisplay
                          usdAmount={product.priceNumeric}
                          currency={currency}
                          lang={articleLang}
                          articleLang={articleLang}
                          currencyUserSelected={currencyUserSelected}
                        />
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {bestFor}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <a
                      href={url}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      onClick={() => onAffiliateClick(product, network)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl transition-colors"
                    >
                      <span>{aUi.checkPrice}</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onNavigate('comparison')}
                      className="w-full py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#0b1b3a] dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {aUi.pros} / {aUi.cons}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Quick Comparison Table */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <p className="text-xs font-semibold text-[#1d4ed8] dark:text-blue-400 mb-1.5">
            {s.atAGlance}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0b1b3a] dark:text-white">
            {s.quickTableHeading}
          </h2>
        </div>

        <ComparisonTable
          products={page.products}
          columns={page.comparisonColumns}
          lang={lang}
          articleLang={articleLang}
          currency={currency}
          currencyUserSelected={currencyUserSelected}
          affiliateLinks={affiliateLinks}
          onAffiliateClick={onAffiliateClick}
          compact
        />
      </section>

      {/* Internal Funnel Routing Cards */}
      <section className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0b1b3a] dark:text-white mb-6">
          {s.relatedGuides}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('use-cases')}
            className="text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 rounded-2xl p-6 transition-colors flex flex-col gap-3 cursor-pointer shadow-sm"
          >
            <Layers className="w-5 h-5 text-[#1d4ed8] dark:text-blue-400" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0b1b3a] dark:text-white">{s.exploreUseCases}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {page.useCases.length} focused guides covering budget picks, A vs B battles, and daily scenarios.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className="text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 rounded-2xl p-6 transition-colors flex flex-col gap-3 cursor-pointer shadow-sm"
          >
            <BookOpen className="w-5 h-5 text-[#047857] dark:text-emerald-400" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0b1b3a] dark:text-white">{s.readBuyingGuide}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {pickText(lang, page.buyingGuide.title, page.buyingGuide.titleEn)}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('methodology')}
            className="text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 rounded-2xl p-6 transition-colors flex flex-col gap-3 cursor-pointer shadow-sm"
          >
            <ShieldCheck className="w-5 h-5 text-[#0b1b3a] dark:text-slate-200" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#0b1b3a] dark:text-white">{s.footerMethodology}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {s.trustIndependent} · {s.footerDisclosure}
            </p>
          </button>
        </div>
      </section>
    </div>
  );
}
