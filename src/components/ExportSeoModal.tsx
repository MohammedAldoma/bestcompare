import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileJson,
  ImagePlus,
  Link2,
  Save,
  X,
} from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ClickRecord,
  ComparisonPage,
  Language,
  NetworkLinks,
} from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickText } from '../types/comparison';
import { getNetworkLabel } from '../utils/i18n';
import { sanitizeImageUrl } from '../utils/imageFetcher';
import {
  buildJsonLdSchema,
  exportClickStatsToCsv,
  exportComparisonToHtml,
  getTopClickedProducts,
  sanitizeAffiliateUrl,
  triggerFileDownload,
} from '../utils/seo';
import { resolvePublicSiteBaseUrl } from '../utils/siteUrl';

export type ExportSeoTab = 'html' | 'json' | 'affiliates';

interface ExportSeoModalProps {
  open: boolean;
  initialTab: ExportSeoTab;
  onClose: () => void;
  lang: Language;
  comparisons: ComparisonPage[];
  activeComparison: ComparisonPage;
  affiliateLinks: Record<string, NetworkLinks>;
  clicks: Record<string, ClickRecord>;
  onSaveAffiliateLinks: (updates: Record<string, NetworkLinks>) => void;
  onSaveProductImages: (updates: Record<string, string>) => void;
  siteBaseUrl?: string;
}

const NETWORKS: AffiliateNetwork[] = ['amazon', 'noon', 'aliexpress', 'saas'];

export function ExportSeoModal({
  open,
  initialTab,
  onClose,
  lang,
  comparisons,
  activeComparison,
  affiliateLinks,
  clicks,
  onSaveAffiliateLinks,
  onSaveProductImages,
  siteBaseUrl,
}: ExportSeoModalProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  const [activeTab, setActiveTab] = useState<ExportSeoTab>(initialTab);
  const [jsonView, setJsonView] = useState<'jsonld' | 'raw'>('jsonld');
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState(false);
  const [urlError, setUrlError] = useState('');

  // Editable draft buffers inside Tab 3 so users can edit multiple fields and hit Save
  const [draftLinks, setDraftLinks] = useState<Record<string, NetworkLinks>>({});
  const [draftImages, setDraftImages] = useState<Record<string, string>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    const linksMap: Record<string, NetworkLinks> = {};
    const imgsMap: Record<string, string> = {};
    for (const prod of activeComparison.products) {
      const existing = affiliateLinks[prod.id];
      linksMap[prod.id] = {
        amazon: existing?.amazon ?? prod.affiliatePlaceholder ?? '',
        noon: existing?.noon ?? '',
        aliexpress: existing?.aliexpress ?? '',
        saas: existing?.saas ?? '',
      };
      imgsMap[prod.id] = prod.manualImageUrl || '';
    }
    setDraftLinks(linksMap);
    setDraftImages(imgsMap);
    setSavedNotice(false);
    setUrlError('');
    setCopiedKey('');
  }, [open, activeComparison, affiliateLinks]);

  // Escape key & scroll lock
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const origin = resolvePublicSiteBaseUrl(siteBaseUrl);

  const articleLang = getEffectiveArticleLang(activeComparison, lang);
  const articleDir = getTextDir(articleLang);

  const htmlOutput = useMemo(
    () => exportComparisonToHtml(activeComparison, lang, affiliateLinks, origin),
    [activeComparison, lang, affiliateLinks, origin]
  );

  const jsonLdOutput = useMemo(() => {
    const schema = buildJsonLdSchema(
      activeComparison,
      articleLang,
      `${origin}/comparisons/${encodeURIComponent(activeComparison.slug)}`
    );
    return JSON.stringify(schema, null, 2);
  }, [activeComparison, articleLang, origin]);

  const rawJsonOutput = useMemo(
    () => JSON.stringify(activeComparison, null, 2),
    [activeComparison]
  );

  const rankedClicks = useMemo(
    () => getTopClickedProducts(comparisons, clicks, lang),
    [comparisons, clicks, lang]
  );

  if (!open || typeof document === 'undefined') return null;

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Clipboard blocked in some contexts
    }
  };

  const handleDownloadHtml = () => {
    triggerFileDownload(
      `${activeComparison.slug}-${articleLang}.html`,
      htmlOutput,
      'text/html;charset=utf-8'
    );
  };

  const handleDownloadJson = () => {
    const payload = jsonView === 'jsonld' ? jsonLdOutput : rawJsonOutput;
    const suffix = jsonView === 'jsonld' ? 'jsonld' : 'data';
    triggerFileDownload(
      `${activeComparison.slug}-${suffix}.json`,
      payload,
      'application/json;charset=utf-8'
    );
  };

  const handleDownloadCsv = () => {
    const csv = exportClickStatsToCsv(rankedClicks);
    triggerFileDownload(
      `bestcompare-affiliate-clicks-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
  };

  const handleDraftLinkChange = (productId: string, net: AffiliateNetwork, value: string) => {
    setSavedNotice(false);
    setDraftLinks((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || { amazon: '', noon: '', aliexpress: '', saas: '' }),
        [net]: value,
      },
    }));
  };

  const handleDraftImageChange = (productId: string, value: string) => {
    setSavedNotice(false);
    setDraftImages((prev) => ({ ...prev, [productId]: value }));
  };

  const handleSaveAll = () => {
    const cleanLinks: Record<string, NetworkLinks> = {};
    const cleanImgs: Record<string, string> = {};

    for (const prod of activeComparison.products) {
      const entry = draftLinks[prod.id] || { amazon: '', noon: '', aliexpress: '', saas: '' };
      const sanitizedEntry: NetworkLinks = { amazon: '', noon: '', aliexpress: '', saas: '' };
      for (const net of NETWORKS) {
        const raw = (entry[net] || '').trim();
        if (raw && !sanitizeAffiliateUrl(raw)) {
          setUrlError(
            isAr
              ? `رابط غير صالح في ${prod.name} (${getNetworkLabel(net, lang)}). استخدم https:// أو http:// فقط.`
              : `Invalid URL for ${prod.name} (${getNetworkLabel(net, lang)}). Use https:// or http:// only.`
          );
          return;
        }
        sanitizedEntry[net] = raw ? sanitizeAffiliateUrl(raw) : '';
      }
      cleanLinks[prod.id] = sanitizedEntry;

      const rawImg = (draftImages[prod.id] || '').trim();
      if (rawImg && !sanitizeImageUrl(rawImg)) {
        setUrlError(
          isAr
            ? `رابط صورة غير صالح في ${prod.name}. استخدم https:// أو http:// فقط.`
            : `Invalid image URL for ${prod.name}. Use https:// or http:// only.`
        );
        return;
      }
      cleanImgs[prod.id] = rawImg ? sanitizeImageUrl(rawImg) : '';
    }

    setUrlError('');
    onSaveAffiliateLinks(cleanLinks);
    onSaveProductImages(cleanImgs);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const tabs: Array<{ id: ExportSeoTab; label: string; icon: typeof Code2 }> = [
    { id: 'html', label: isAr ? 'HTML كامل' : 'Full HTML', icon: Code2 },
    { id: 'json', label: 'JSON / JSON-LD', icon: FileJson },
    { id: 'affiliates', label: isAr ? 'روابط العمولة' : 'Affiliate Links', icon: Link2 },
  ];

  const modalTitle = isAr
    ? 'تصدير HTML وبيانات SEO وإدارة روابط العمولة'
    : 'Export HTML, SEO & Affiliate Links';

  const modal = (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-3xl bg-white dark:bg-slate-900 sm:rounded-2xl shadow-2xl border-0 sm:border sm:border-slate-700/70 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 bg-[#0b1b3a] dark:bg-[#050c1b] text-white flex items-start justify-between gap-3 shrink-0 border-b border-slate-800">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold leading-snug break-words">
              {modalTitle}
            </h2>
            <p
              dir={articleDir}
              lang={articleLang}
              className="text-xs text-slate-300 mt-1 truncate"
            >
              {pickText(articleLang, activeComparison.title, activeComparison.titleEn)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="w-10 h-10 inline-flex items-center justify-center rounded-xl text-slate-200 hover:text-white hover:bg-white/15 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-3 sm:px-6 pt-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#1d4ed8] dark:border-blue-400 text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-900 rounded-t-lg'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0b1b3a] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* TAB 1: FULL HTML */}
          {activeTab === 'html' && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'ملف HTML مستقل بالكامل يتضمن CSS مدمج، اتجاه ولغة المقال الصحيحة، صور المنتجات، وسوم Meta وOpen Graph، و12 وسم hreflang ومخطط JSON-LD كامل.'
                  : 'Self-contained HTML document with inline CSS, matching article lang/dir, product photos/fallbacks, Meta & Open Graph tags, 12 hreflang alternates, and full JSON-LD schema.'}
              </p>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy(htmlOutput, 'html')}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer transition-colors"
                >
                  {copiedKey === 'html' ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {copiedKey === 'html'
                      ? isAr
                        ? 'تم النسخ'
                        : 'Copied'
                      : isAr
                        ? 'نسخ HTML'
                        : 'Copy HTML'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[#0b1b3a] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{isAr ? 'تحميل .html' : 'Download .html'}</span>
                </button>
              </div>

              <pre
                dir="ltr"
                className="bg-[#071329] text-slate-200 font-data text-[11px] leading-relaxed p-4 rounded-xl overflow-x-auto max-h-[52vh] border border-slate-800"
              >
                {htmlOutput}
              </pre>
            </div>
          )}

          {/* TAB 2: JSON / JSON-LD */}
          {activeTab === 'json' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setJsonView('jsonld')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                      jsonView === 'jsonld'
                        ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    JSON-LD Schema
                  </button>
                  <button
                    type="button"
                    onClick={() => setJsonView('raw')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                      jsonView === 'raw'
                        ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {isAr ? 'بيانات JSON' : 'Raw JSON'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(jsonView === 'jsonld' ? jsonLdOutput : rawJsonOutput, 'json')
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer transition-colors"
                  >
                    {copiedKey === 'json' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copiedKey === 'json'
                        ? isAr
                          ? 'تم النسخ'
                          : 'Copied'
                        : isAr
                          ? 'نسخ'
                          : 'Copy'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تحميل .json' : 'Download .json'}</span>
                  </button>
                </div>
              </div>

              <pre
                dir="ltr"
                className="bg-[#071329] text-slate-200 font-data text-[11px] leading-relaxed p-4 rounded-xl overflow-x-auto max-h-[55vh] border border-slate-800"
              >
                {jsonView === 'jsonld' ? jsonLdOutput : rawJsonOutput}
              </pre>
            </div>
          )}

          {/* TAB 3: AFFILIATE LINKS & IMAGE URL OVERRIDES */}
          {activeTab === 'affiliates' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {isAr
                    ? 'عدّل روابط العمولة أو رابط الصورة اليدوي لكل منتج ثم اضغط حفظ.'
                    : 'Edit affiliate links or paste a manual product image URL per product, then save.'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAll}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg cursor-pointer transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isAr ? 'حفظ التغييرات' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {urlError && (
                <div
                  role="alert"
                  className="text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl px-3.5 py-2.5"
                >
                  {urlError}
                </div>
              )}

              {savedNotice && (
                <div
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3.5 py-2"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isAr ? 'تم الحفظ في المتصفح بنجاح.' : 'Saved to LocalStorage successfully.'}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {activeComparison.products.map((prod) => {
                  const row = draftLinks[prod.id] || {
                    amazon: '',
                    noon: '',
                    aliexpress: '',
                    saas: '',
                  };
                  const clickTotal = clicks[prod.id]?.total || 0;
                  const imgDraft = draftImages[prod.id] ?? '';

                  return (
                    <div
                      key={prod.id}
                      className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 bg-slate-50/60 dark:bg-slate-800/35"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-xs font-data font-semibold text-slate-500 dark:text-slate-400 me-2">
                            #{prod.rank}
                          </span>
                          <span className="text-sm font-bold text-[#0b1b3a] dark:text-white break-words">
                            {prod.name}
                          </span>
                        </div>
                        <span className="text-xs font-semibold font-data text-[#1d4ed8] dark:text-blue-400 shrink-0">
                          {clickTotal} {isAr ? 'نقرة' : 'clicks'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {NETWORKS.map((net) => {
                          const safeTestUrl = sanitizeAffiliateUrl(row[net]);
                          return (
                            <div key={net} className="min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <label
                                  htmlFor={`modal-aff-${prod.id}-${net}`}
                                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                  {net === 'saas'
                                    ? isAr
                                      ? 'رابط مخصص / SaaS'
                                      : 'Custom / SaaS'
                                    : getNetworkLabel(net, lang)}
                                </label>
                                {safeTestUrl && (
                                  <a
                                    href={safeTestUrl}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1d4ed8] dark:text-blue-400 hover:underline shrink-0"
                                  >
                                    <span>{isAr ? 'فتح' : 'Test'}</span>
                                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                              <input
                                id={`modal-aff-${prod.id}-${net}`}
                                type="url"
                                dir="ltr"
                                value={row[net] || ''}
                                onChange={(e) => handleDraftLinkChange(prod.id, net, e.target.value)}
                                placeholder="https://..."
                                className="w-full px-2.5 py-2 text-xs font-data bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* Manual Product Image URL Override */}
                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
                        <label
                          htmlFor={`modal-img-${prod.id}`}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" aria-hidden="true" />
                          <span>
                            {isAr
                              ? 'رابط صورة المنتج اليدوي (اختياري — يتجاوز البحث التلقائي)'
                              : 'Manual Product Image URL (optional — overrides auto fetch)'}
                          </span>
                        </label>
                        <input
                          id={`modal-img-${prod.id}`}
                          type="url"
                          dir="ltr"
                          value={imgDraft}
                          onChange={(e) => handleDraftImageChange(prod.id, e.target.value)}
                          placeholder="https://example.com/product-photo.jpg"
                          className="w-full px-2.5 py-2 text-xs font-data bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
