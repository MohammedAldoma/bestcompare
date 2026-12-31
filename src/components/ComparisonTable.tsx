import { ExternalLink, MoveHorizontal } from 'lucide-react';
import type { CurrencyCode, LanguageCode } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ComparisonColumn,
  NetworkLinks,
  Product,
} from '../types/comparison';
import { getTextDir, pickText } from '../types/comparison';
import { resolveProductAffiliateUrl } from '../utils/seo';
import { PriceDisplay } from './PriceDisplay';
import { RatingStars } from './RatingStars';

interface ComparisonTableProps {
  products: Product[];
  columns: ComparisonColumn[];
  lang: LanguageCode;
  articleLang?: LanguageCode;
  currency: CurrencyCode;
  currencyUserSelected?: boolean;
  affiliateLinks: Record<string, NetworkLinks>;
  onAffiliateClick: (product: Product, network: AffiliateNetwork) => void;
  compact?: boolean;
}

export function ComparisonTable({
  products,
  columns,
  lang,
  articleLang,
  currency,
  currencyUserSelected = false,
  affiliateLinks,
  onAffiliateClick,
  compact = false,
}: ComparisonTableProps) {
  const effectiveLang = articleLang || lang;
  const articleDir = getTextDir(effectiveLang);
  const s = getUiStrings(effectiveLang);
  const visibleCols = compact ? columns.slice(0, 3) : columns;

  return (
    <div dir={articleDir} lang={effectiveLang} className="text-start space-y-2">
      {/* Subtle horizontal scroll hint for narrower viewports */}
      <div className="hidden md:flex lg:hidden items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <MoveHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>
          {effectiveLang === 'ar'
            ? 'مرّر الجدول أفقياً لمشاهدة جميع الأعمدة'
            : 'Scroll horizontally to compare all columns'}
        </span>
      </div>

      {/* Desktop / Tablet scrollable table — always respects articleLang direction */}
      <div className="hidden md:block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="bc-scroll-x">
          <table className="w-full min-w-[680px] text-start border-collapse">
            <thead>
              <tr className="bg-[#0b1b3a] dark:bg-slate-950 text-white text-xs font-semibold">
                <th className="py-3.5 px-4 text-start whitespace-nowrap">{s.productLabel}</th>
                <th className="py-3.5 px-3 text-start whitespace-nowrap">{s.ratingLabel}</th>
                <th className="py-3.5 px-3 text-start whitespace-nowrap">{s.priceLabel}</th>
                {visibleCols.map((col) => (
                  <th key={col.key} className="py-3.5 px-3 text-start whitespace-nowrap">
                    {pickText(effectiveLang, col.label, col.labelEn)}
                  </th>
                ))}
                <th className="py-3.5 px-4 text-start whitespace-nowrap">{s.actionLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {products.map((product) => {
                const { url, network } = resolveProductAffiliateUrl(product, affiliateLinks);
                const award = pickText(effectiveLang, product.awardLabel, product.awardLabelEn);
                return (
                  <tr
                    key={product.id}
                    className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                      product.rank === 1
                        ? 'bg-blue-50/40 dark:bg-blue-950/25'
                        : 'bg-white dark:bg-slate-900'
                    }`}
                  >
                    <td className="py-4 px-4 align-middle min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <span className="font-data text-xs font-semibold text-slate-500 dark:text-slate-400 w-5 shrink-0">
                          {String(product.rank).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#047857] dark:text-emerald-400 mb-0.5 truncate">
                            {award}
                          </div>
                          <div className="font-semibold text-[#0b1b3a] dark:text-white truncate">
                            {product.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-3 align-middle whitespace-nowrap">
                      <RatingStars rating={product.rating} lang={effectiveLang} />
                    </td>
                    <td className="py-4 px-3 align-middle font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      <PriceDisplay
                        usdAmount={product.priceNumeric}
                        currency={currency}
                        lang={effectiveLang}
                        articleLang={effectiveLang}
                        currencyUserSelected={currencyUserSelected}
                      />
                    </td>
                    {visibleCols.map((col) => {
                      const spec = product.specs.find((sp) => sp.key === col.key);
                      const val = spec ? pickText(effectiveLang, spec.value, spec.valueEn) : '—';
                      return (
                        <td
                          key={col.key}
                          className="py-4 px-3 align-middle text-slate-700 dark:text-slate-300 whitespace-nowrap"
                        >
                          {val}
                        </td>
                      );
                    })}
                    <td className="py-4 px-4 align-middle whitespace-nowrap">
                      <a
                        href={url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        onClick={() => onAffiliateClick(product, network)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>{s.checkPriceShort}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile stacked card reflow */}
      <div className="md:hidden space-y-3">
        {products.map((product) => {
          const { url, network } = resolveProductAffiliateUrl(product, affiliateLinks);
          const award = pickText(effectiveLang, product.awardLabel, product.awardLabelEn);
          return (
            <article
              key={product.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#047857] dark:text-emerald-400">
                    #{product.rank} · {award}
                  </div>
                  <h3 className="text-base font-bold text-[#0b1b3a] dark:text-white mt-0.5">
                    {product.name}
                  </h3>
                </div>
                <div className="text-end shrink-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    <PriceDisplay
                      usdAmount={product.priceNumeric}
                      currency={currency}
                      lang={effectiveLang}
                      articleLang={effectiveLang}
                      currencyUserSelected={currencyUserSelected}
                    />
                  </div>
                  <RatingStars rating={product.rating} lang={effectiveLang} />
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                {visibleCols.map((col) => {
                  const spec = product.specs.find((sp) => sp.key === col.key);
                  return (
                    <div key={col.key}>
                      <dt className="text-slate-500 dark:text-slate-400">
                        {pickText(effectiveLang, col.label, col.labelEn)}
                      </dt>
                      <dd className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                        {spec ? pickText(effectiveLang, spec.value, spec.valueEn) : '—'}
                      </dd>
                    </div>
                  );
                })}
              </dl>

              <a
                href={url}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                onClick={() => onAffiliateClick(product, network)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl transition-colors"
              >
                <span>{s.checkPrice}</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
