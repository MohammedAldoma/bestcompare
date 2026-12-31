import { useState } from 'react';
import { Check, ExternalLink, ImagePlus, Minus } from 'lucide-react';
import type { CurrencyCode, LanguageCode } from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ComparisonColumn,
  NetworkLinks,
  Product,
} from '../types/comparison';
import { getTextDir, pickList, pickText } from '../types/comparison';
import { getNetworkLabel } from '../utils/i18n';
import { sanitizeImageUrl } from '../utils/imageFetcher';
import { resolveProductAffiliateUrl, sanitizeAffiliateUrl } from '../utils/seo';
import { PriceDisplay } from './PriceDisplay';
import { ProductVisual } from './ProductVisual';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
  category?: string;
  columns: ComparisonColumn[];
  lang: LanguageCode;
  articleLang?: LanguageCode;
  currency: CurrencyCode;
  currencyUserSelected?: boolean;
  affiliateLinks: Record<string, NetworkLinks>;
  clickCount: number;
  onAffiliateClick: (product: Product, network: AffiliateNetwork) => void;
  onUpdateProductImage?: (productId: string, imageUrl: string) => void;
}

export function ProductCard({
  product,
  category = '',
  columns,
  lang,
  articleLang,
  currency,
  currencyUserSelected = false,
  affiliateLinks,
  clickCount,
  onAffiliateClick,
  onUpdateProductImage,
}: ProductCardProps) {
  const effectiveLang = articleLang || lang;
  const articleDir = getTextDir(effectiveLang);
  const s = getUiStrings(effectiveLang);

  const [editingImg, setEditingImg] = useState(false);
  const [imgInput, setImgInput] = useState(product.manualImageUrl || '');
  const [imgErr, setImgErr] = useState('');

  const award = pickText(effectiveLang, product.awardLabel, product.awardLabelEn);
  const bestFor = pickText(effectiveLang, product.bestFor, product.bestForEn);
  const review = pickText(effectiveLang, product.shortReview, product.shortReviewEn);
  const pros = pickList(effectiveLang, product.pros, product.prosEn);
  const cons = pickList(effectiveLang, product.cons, product.consEn);

  const primary = resolveProductAffiliateUrl(product, affiliateLinks);
  const storeLinks = affiliateLinks[product.id];
  const secondaryNetworks: AffiliateNetwork[] = (['amazon', 'noon', 'aliexpress', 'saas'] as AffiliateNetwork[]).filter(
    (net) => net !== primary.network && storeLinks && Boolean(sanitizeAffiliateUrl(storeLinks[net]))
  );

  const handleSaveImg = () => {
    const trimmed = imgInput.trim();
    if (trimmed && !sanitizeImageUrl(trimmed)) {
      setImgErr(effectiveLang === 'ar' ? 'استخدم رابط https:// أو http:// صالح.' : 'Enter a valid https:// or http:// URL.');
      return;
    }
    setImgErr('');
    onUpdateProductImage?.(product.id, trimmed ? sanitizeImageUrl(trimmed) : '');
    setEditingImg(false);
  };

  return (
    <article
      id={`product-${product.rank}`}
      dir={articleDir}
      lang={effectiveLang}
      className="group text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden transition-shadow hover:shadow-md shadow-sm"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start">
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="p-3 sm:p-4 bg-slate-50/70 dark:bg-slate-900/60 space-y-2.5">
            <ProductVisual
              src={product.imageUrl}
              manualOverrideUrl={product.manualImageUrl}
              imageQuery={product.imageQuery}
              category={category}
              articleLang={effectiveLang}
              alt={product.name}
              rank={product.rank}
              brand={product.brand}
              name={product.name}
              aspectClass="aspect-[16/9] max-h-64 md:max-h-72"
            />

            {onUpdateProductImage && (
              <div className="flex flex-col gap-2">
                {!editingImg ? (
                  <button
                    type="button"
                    onClick={() => {
                      setImgInput(product.manualImageUrl || '');
                      setImgErr('');
                      setEditingImg(true);
                    }}
                    className="self-start inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#1d4ed8] dark:hover:text-blue-400 cursor-pointer transition-colors"
                  >
                    <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{effectiveLang === 'ar' ? 'تعديل رابط الصورة' : 'Set Image URL'}</span>
                  </button>
                ) : (
                  <div className="space-y-1.5">
                    <input
                      type="url"
                      dir="ltr"
                      value={imgInput}
                      onChange={(e) => setImgInput(e.target.value)}
                      placeholder="https://example.com/product.jpg"
                      className="w-full px-2.5 py-1.5 text-xs font-data bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {imgErr && <p className="text-[11px] text-rose-600 dark:text-rose-400">{imgErr}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSaveImg}
                        className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-md cursor-pointer"
                      >
                        {effectiveLang === 'ar' ? 'حفظ' : 'Save'}
                      </button>
                      {product.manualImageUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setImgInput('');
                            onUpdateProductImage(product.id, '');
                            setEditingImg(false);
                          }}
                          className="px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                        >
                          {effectiveLang === 'ar' ? 'إزالة' : 'Reset'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingImg(false)}
                        className="px-2 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 cursor-pointer"
                      >
                        {effectiveLang === 'ar' ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <dl className="hidden lg:grid grid-cols-2 gap-x-4 gap-y-3.5 p-5 text-xs bg-slate-50/70 dark:bg-slate-900/50 border-t border-slate-200/80 dark:border-slate-800">
            {columns.map((col) => {
              const spec = product.specs.find((sp) => sp.key === col.key);
              return (
                <div key={col.key} className="min-w-0">
                  <dt className="text-slate-500 dark:text-slate-400 truncate">
                    {pickText(effectiveLang, col.label, col.labelEn)}
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
                    {spec ? pickText(effectiveLang, spec.value, spec.valueEn) : '—'}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div className="lg:col-span-8 p-5 sm:p-7 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-data font-semibold text-slate-500 dark:text-slate-400">
                  #{String(product.rank).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="font-semibold text-[#047857] dark:text-emerald-400">{award}</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                <span className="text-slate-600 dark:text-slate-300 font-medium">{product.brand}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#0b1b3a] dark:text-white">
                {product.name}
              </h3>
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount}
                reviewsLabel={s.reviewsSuffix}
                lang={effectiveLang}
                size="md"
              />
            </div>

            <div className="sm:text-end shrink-0">
              <div className="text-xs text-slate-500 dark:text-slate-400">{s.priceLabel}</div>
              <div className="text-xl font-bold text-[#0b1b3a] dark:text-white mt-0.5">
                <PriceDisplay
                  usdAmount={product.priceNumeric}
                  currency={currency}
                  lang={effectiveLang}
                  articleLang={effectiveLang}
                  currencyUserSelected={currencyUserSelected}
                />
              </div>
              {clickCount > 0 && (
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {clickCount} {s.clicksLabel}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-700 dark:text-slate-200">
              <span className="font-semibold text-[#0b1b3a] dark:text-white">{s.bestFor}: </span>
              {bestFor}
            </p>
            <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-prose">
              {review}
            </p>
          </div>

          <dl className="grid lg:hidden grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
            {columns.map((col) => {
              const spec = product.specs.find((sp) => sp.key === col.key);
              return (
                <div key={col.key}>
                  <dt className="text-slate-500 dark:text-slate-400">
                    {pickText(effectiveLang, col.label, col.labelEn)}
                  </dt>
                  <dd className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {spec ? pickText(effectiveLang, spec.value, spec.valueEn) : '—'}
                  </dd>
                </div>
              );
            })}
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900/70 rounded-xl p-4">
              <h4 className="text-xs font-bold text-[#047857] dark:text-emerald-400 mb-2.5">{s.pros}</h4>
              <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                {pros.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-snug">
                    <Check className="w-4 h-4 text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-900/70 rounded-xl p-4">
              <h4 className="text-xs font-bold text-rose-800 dark:text-rose-400 mb-2.5">{s.cons}</h4>
              <ul className="space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                {cons.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-snug">
                    <Minus className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <a
              href={primary.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              onClick={() => onAffiliateClick(product, primary.network)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl transition-colors whitespace-nowrap"
            >
              <span>{s.checkPrice}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>

            {secondaryNetworks.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <span className="text-slate-500 dark:text-slate-400">
                  {effectiveLang === 'ar' ? 'متاجر أخرى:' : 'Also at:'}
                </span>
                {secondaryNetworks.slice(0, 3).map((net) => {
                  const safe = sanitizeAffiliateUrl(storeLinks[net]);
                  return (
                    <a
                      key={net}
                      href={safe}
                      target="_blank"
                      rel="nofollow sponsored noopener noreferrer"
                      onClick={() => onAffiliateClick(product, net)}
                      className="font-medium text-slate-700 dark:text-slate-200 hover:text-[#1d4ed8] dark:hover:text-blue-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-600 transition-colors"
                    >
                      {getNetworkLabel(net, effectiveLang)}
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
