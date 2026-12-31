import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Link2,
  ListChecks,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { PRESET_NICHES } from '../data/seedData';
import {
  formatLocalizedDate,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
} from '../i18n/languages';
import { getUiStrings } from '../i18n/translations';
import type {
  AffiliateNetwork,
  ClickRecord,
  ComparisonPage,
  Language,
  NetworkLinks,
  QueueItem,
} from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickText } from '../types/comparison';
import { getNetworkLabel } from '../utils/i18n';
import {
  buildJsonLdSchema,
  exportClickStatsToCsv,
  exportComparisonToHtml,
  generateRobotsTxt,
  generateSitemapXml,
  getTopClickedProducts,
  sanitizeAffiliateUrl,
  triggerFileDownload,
} from '../utils/seo';
import { resolvePublicSiteBaseUrl } from '../utils/siteUrl';

export type StudioTab = 'generate' | 'queue' | 'affiliates' | 'seo';

interface StudioDrawerProps {
  open: boolean;
  activeTab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  onClose: () => void;
  lang: Language;
  comparisons: ComparisonPage[];
  activeComparison: ComparisonPage;
  affiliateLinks: Record<string, NetworkLinks>;
  clicks: Record<string, ClickRecord>;
  queue: QueueItem[];
  queueRunning: boolean;
  onSelectComparison: (id: string) => void;
  onDeleteComparison: (id: string) => void;
  onGenerateSingle: (
    keyword: string,
    targetLang?: LanguageCode,
    manualLeadImageUrl?: string
  ) => Promise<{ ok: boolean; error?: string; page?: ComparisonPage }>;
  onAddQueueItems: (keywords: string[], targetLang?: LanguageCode) => void;
  onRemoveQueueItem: (id: string) => void;
  onClearDoneQueue: () => void;
  onRunQueue: () => void;
  onStopQueue: () => void;
  onUpdateAffiliateLink: (productId: string, network: AffiliateNetwork, url: string) => void;
  onResetClicks: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => { ok: boolean; message: string };
  isAdminUnlocked?: boolean;
  siteBaseUrl?: string;
}

export function StudioDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  lang,
  comparisons,
  activeComparison,
  affiliateLinks,
  clicks,
  queue,
  queueRunning,
  onSelectComparison,
  onDeleteComparison,
  onGenerateSingle,
  onAddQueueItems,
  onRemoveQueueItem,
  onClearDoneQueue,
  onRunQueue,
  onStopQueue,
  onUpdateAffiliateLink,
  onResetClicks,
  onExportJson,
  onImportJson,
  isAdminUnlocked = false,
  siteBaseUrl,
}: StudioDrawerProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';

  const [keyword, setKeyword] = useState('');
  const [genLang, setGenLang] = useState<LanguageCode>(lang);
  const [genImageUrl, setGenImageUrl] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [genSuccessTitle, setGenSuccessTitle] = useState('');

  const [batchText, setBatchText] = useState('');
  const [editingCompId, setEditingCompId] = useState(activeComparison.id);
  const [linkWarning, setLinkWarning] = useState('');
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [importStatus, setImportStatus] = useState('');
  const [seoPreviewMode, setSeoPreviewMode] = useState<'jsonld' | 'sitemap' | 'robots'>('jsonld');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setGenLang(lang);
  }, [lang]);

  useEffect(() => {
    setEditingCompId(activeComparison.id);
  }, [activeComparison.id]);

  const origin = resolvePublicSiteBaseUrl(siteBaseUrl);

  const rankedClicks = useMemo(
    () => getTopClickedProducts(comparisons, clicks, lang),
    [comparisons, clicks, lang]
  );
  const totalClicksCount = useMemo(
    () => rankedClicks.reduce((acc, row) => acc + row.total, 0),
    [rankedClicks]
  );

  const jsonLdSchema = useMemo(
    () =>
      buildJsonLdSchema(
        activeComparison,
        lang,
        `${origin}/#${activeComparison.slug}`
      ),
    [activeComparison, lang, origin]
  );

  const sitemapXml = useMemo(
    () => generateSitemapXml(origin, comparisons),
    [origin, comparisons]
  );

  const robotsTxt = useMemo(() => generateRobotsTxt(origin), [origin]);

  const editingComp = comparisons.find((c) => c.id === editingCompId) || activeComparison;

  if (!open) return null;

  const handleSingleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyword.trim();
    if (!cleaned) {
      setGenError(
        isAr ? 'يرجى كتابة مجال أو كلمة مفتاحية أولاً.' : 'Please enter a niche keyword first.'
      );
      return;
    }
    setGenerating(true);
    setGenError('');
    setGenSuccessTitle('');
    const result = await onGenerateSingle(cleaned, genLang, genImageUrl.trim());
    setGenerating(false);
    if (result.ok && result.page) {
      setGenSuccessTitle(result.page.title);
      setKeyword('');
      setGenImageUrl('');
    } else {
      setGenError(
        result.error ||
          (isAr ? 'تعذر توليد المقارنة حالياً.' : 'Failed to generate comparison.')
      );
    }
  };

  const handleAddBatch = () => {
    const items = batchText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length >= 2);
    if (items.length === 0) return;
    onAddQueueItems(items, genLang);
    setBatchText('');
  };

  const handleLinkChange = (productId: string, network: AffiliateNetwork, value: string) => {
    if (value.trim() && !sanitizeAffiliateUrl(value)) {
      setLinkWarning(
        isAr
          ? 'تأكد من أن الرابط يبدأ بـ https:// أو http:// فقط لحماية الزوار.'
          : 'Affiliate URLs must start with https:// or http://.'
      );
    } else {
      setLinkWarning('');
    }
    onUpdateAffiliateLink(productId, network, value);
  };

  const handleCopyActiveSeo = async () => {
    const text =
      seoPreviewMode === 'jsonld'
        ? JSON.stringify(jsonLdSchema, null, 2)
        : seoPreviewMode === 'sitemap'
          ? sitemapXml
          : robotsTxt;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSchema(true);
      setTimeout(() => setCopiedSchema(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownloadHtml = () => {
    const html = exportComparisonToHtml(activeComparison, lang, affiliateLinks, origin);
    triggerFileDownload(`${activeComparison.slug}-${lang}.html`, html, 'text/html;charset=utf-8');
  };

  const handleDownloadCsv = () => {
    const csv = exportClickStatsToCsv(rankedClicks);
    triggerFileDownload(
      `bestcompare-clicks-${new Date().toISOString().slice(0, 10)}.csv`,
      csv,
      'text/csv;charset=utf-8'
    );
  };

  const handleDownloadClicksJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        totalClicks: totalClicksCount,
        stats: rankedClicks,
      },
      null,
      2
    );
    triggerFileDownload(
      `bestcompare-clicks-${new Date().toISOString().slice(0, 10)}.json`,
      payload,
      'application/json;charset=utf-8'
    );
  };

  const handleDownloadSitemap = () => {
    triggerFileDownload('sitemap.xml', sitemapXml, 'application/xml;charset=utf-8');
  };

  const handleDownloadRobots = () => {
    triggerFileDownload('robots.txt', robotsTxt, 'text/plain;charset=utf-8');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportJson(text);
      setImportStatus(res.message);
    } catch {
      setImportStatus(isAr ? 'تعذر قراءة الملف المختار.' : 'Failed to read selected file.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const tabs: Array<{ id: StudioTab; label: string; icon: typeof Wand2 }> = isAdminUnlocked
    ? [
        { id: 'generate', label: s.tabGenerate, icon: Wand2 },
        { id: 'queue', label: `${s.tabQueue} (${queue.length})`, icon: ListChecks },
        { id: 'affiliates', label: `${s.tabAffiliates} (${totalClicksCount})`, icon: Link2 },
        { id: 'seo', label: s.tabSeo, icon: Code2 },
      ]
    : [{ id: 'generate', label: s.tabGenerate, icon: Wand2 }];

  const effectiveTab: StudioTab = isAdminUnlocked ? activeTab : 'generate';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={s.studioTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl border-s border-slate-200 dark:border-slate-800">
        {/* Drawer Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#0b1b3a] dark:bg-[#050c1b] text-white flex items-start justify-between gap-4 shrink-0 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold">{s.studioTitle}</h2>
            <p className="text-xs text-slate-300 mt-1">{s.studioSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.close}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Strip (only shown when unlocked admin has multiple tabs) */}
        {isAdminUnlocked && (
          <div className="px-4 sm:px-6 pt-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center gap-1 overflow-x-auto shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = effectiveTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#1d4ed8] dark:border-blue-400 text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-900 rounded-t-lg'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-[#0b1b3a] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: GENERATE */}
          {effectiveTab === 'generate' && (
            <div className="space-y-6">
              <form onSubmit={handleSingleGenerate} className="space-y-4">
                <div>
                  <label
                    htmlFor="bc-gen-keyword"
                    className="block text-sm font-semibold text-[#0b1b3a] dark:text-white mb-1.5"
                  >
                    {isAr
                      ? 'أدخل مجال أو كلمة مفتاحية لتوليد صفحة مقارنة كاملة'
                      : 'Enter a niche or keyword to generate a full top-5 comparison'}
                  </label>
                  <input
                    id="bc-gen-keyword"
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={s.genPlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bc-gen-lang"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {s.genLangLabel}
                  </label>
                  <select
                    id="bc-gen-lang"
                    value={genLang}
                    onChange={(e) => setGenLang(e.target.value as LanguageCode)}
                    className="w-full sm:w-72 px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} - {l.shortLabel} ({l.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bc-gen-img-url"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    {isAr
                      ? 'رابط صورة رئيسية اختياري (Set Image URL)'
                      : 'Optional Lead Product Image URL (Set Image URL)'}
                  </label>
                  <input
                    id="bc-gen-img-url"
                    type="url"
                    dir="ltr"
                    value={genImageUrl}
                    onChange={(e) => setGenImageUrl(e.target.value)}
                    placeholder="https://example.com/product-photo.jpg"
                    className="w-full px-3.5 py-2 text-xs font-data bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                {genError && (
                  <div
                    role="alert"
                    className="text-sm text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl px-4 py-3"
                  >
                    {genError}
                  </div>
                )}

                {genSuccessTitle && (
                  <div
                    role="status"
                    className="flex items-start gap-2.5 text-sm text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#047857] dark:text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <strong>
                        {isAr ? 'تم إنشاء ونشر الصفحة بنجاح: ' : 'Comparison published: '}
                      </strong>
                      <span>{genSuccessTitle}</span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>{s.genLoading}</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" aria-hidden="true" />
                      <span>{s.genButton}</span>
                    </>
                  )}
                </button>
              </form>

              {/* Skeleton Loading Preview while Generating */}
              {generating && (
                <div
                  aria-busy="true"
                  aria-label={s.genLoading}
                  className="border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4 bg-slate-50 dark:bg-slate-800/40"
                >
                  <div className="h-4 w-32 rounded bc-skeleton" />
                  <div className="h-6 w-3/4 rounded bc-skeleton" />
                  <div className="space-y-2">
                    <div className="h-3 w-full rounded bc-skeleton" />
                    <div className="h-3 w-5/6 rounded bc-skeleton" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="h-20 rounded-xl bc-skeleton" />
                    <div className="h-20 rounded-xl bc-skeleton" />
                  </div>
                </div>
              )}

              {/* Preset Niches */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {s.presetsHeading}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PRESET_NICHES.map((niche, idx) => {
                    const label = isAr ? niche.ar : niche.en;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setKeyword(label)}
                        className="text-start px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-[#1d4ed8] dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 rounded-xl transition-colors cursor-pointer"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Saved Comparisons List */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {s.allComparisons} ({comparisons.length})
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {comparisons.map((comp) => {
                    const isActive = comp.id === activeComparison.id;
                    return (
                      <div
                        key={comp.id}
                        className="px-4 py-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-900"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectComparison(comp.id);
                            onClose();
                          }}
                          className="text-start min-w-0 flex-1 cursor-pointer group"
                        >
                          <div
                            dir={getTextDir(getEffectiveArticleLang(comp, lang))}
                            lang={getEffectiveArticleLang(comp, lang)}
                            className="text-sm font-semibold text-[#0b1b3a] dark:text-white group-hover:text-[#1d4ed8] dark:group-hover:text-blue-400 truncate text-start"
                          >
                            {pickText(getEffectiveArticleLang(comp, lang), comp.title, comp.titleEn)}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {comp.products.length} {isAr ? 'منتجات' : 'products'} ·{' '}
                            {formatLocalizedDate(comp.updatedAt, lang)} ·{' '}
                            {getEffectiveArticleLang(comp, lang).toUpperCase()}
                            {isActive ? ` · ${s.activeLabel}` : ''}
                          </div>
                        </button>
                        {isAdminUnlocked && comparisons.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteComparison(comp.id)}
                            aria-label={`${s.deleteLabel} ${comp.title}`}
                            className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: QUEUE */}
          {effectiveTab === 'queue' && isAdminUnlocked && (
            <div className="space-y-5">
              <div className="space-y-3">
                <label
                  htmlFor="bc-queue-batch"
                  className="block text-sm font-semibold text-[#0b1b3a] dark:text-white"
                >
                  {isAr ? 'أضف كلمات مفتاحية (كلمة في كل سطر)' : 'Add Keywords (one per line)'}
                </label>
                <textarea
                  id="bc-queue-batch"
                  rows={3}
                  value={batchText}
                  onChange={(e) => setBatchText(e.target.value)}
                  placeholder={
                    isAr
                      ? 'أفضل أجهزة تنقية الهواء 2026\nأفضل شواحن لاسلكية للسيارة 2026'
                      : 'Best Air Purifiers 2026\nBest Car Wireless Chargers 2026'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAddBatch}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0b1b3a] dark:bg-[#1d4ed8] hover:bg-[#122954] dark:hover:bg-[#1e40af] rounded-xl cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{s.queueAdd}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAddQueueItems(
                        PRESET_NICHES.slice(0, 3).map((p) => (isAr ? p.ar : p.en)),
                        genLang
                      )
                    }
                    className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                  >
                    {isAr ? 'تعبئة 3 مقترحات جاهزة' : 'Load 3 Preset Niches'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                {!queueRunning ? (
                  <button
                    type="button"
                    onClick={onRunQueue}
                    disabled={!queue.some((q) => q.status === 'pending' || q.status === 'error')}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#047857] hover:bg-emerald-800 disabled:opacity-50 rounded-xl cursor-pointer"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>{s.queueRun}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onStopQueue}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-xl cursor-pointer"
                  >
                    <Square className="w-4 h-4" aria-hidden="true" />
                    <span>{s.queueStop}</span>
                  </button>
                )}

                {queue.some((q) => q.status === 'done') && (
                  <button
                    type="button"
                    onClick={onClearDoneQueue}
                    className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#0b1b3a] dark:hover:text-white cursor-pointer"
                  >
                    {isAr ? 'مسح المكتملة' : 'Clear Done'}
                  </button>
                )}
              </div>

              {queue.length === 0 ? (
                <div className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center">
                  {s.queueEmpty}
                </div>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {queue.map((item) => {
                    const statusLabel =
                      item.status === 'pending'
                        ? isAr
                          ? 'بالانتظار'
                          : 'Pending'
                        : item.status === 'generating'
                          ? isAr
                            ? 'جارٍ التوليد...'
                            : 'Generating...'
                          : item.status === 'done'
                            ? isAr
                              ? 'مكتمل'
                              : 'Done'
                            : isAr
                              ? 'خطأ'
                              : 'Error';

                    const statusColor =
                      item.status === 'done'
                        ? 'text-[#047857] dark:text-emerald-400'
                        : item.status === 'error'
                          ? 'text-rose-700 dark:text-rose-400'
                          : item.status === 'generating'
                            ? 'text-[#1d4ed8] dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400';

                    return (
                      <li
                        key={item.id}
                        className="px-4 py-3 bg-white dark:bg-slate-900 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#0b1b3a] dark:text-white truncate">
                            {item.keyword}
                          </div>
                          <div
                            className={`text-xs font-medium mt-0.5 flex items-center gap-1.5 ${statusColor}`}
                          >
                            {item.status === 'generating' && (
                              <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                            )}
                            <span>
                              {statusLabel} · {item.lang.toUpperCase()}
                            </span>
                          </div>
                          {item.error && (
                            <p className="text-xs text-rose-700 dark:text-rose-400 mt-1">
                              {item.error}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveQueueItem(item.id)}
                          aria-label={`${s.deleteLabel} ${item.keyword}`}
                          className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* TAB 3: AFFILIATES & CLICKS */}
          {effectiveTab === 'affiliates' && isAdminUnlocked && (
            <div className="space-y-6">
              {/* Click Counter Summary */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                    {s.totalClicks}: {totalClicksCount}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{s.exportCsv}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadClicksJson}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>JSON</span>
                    </button>
                    {totalClicksCount > 0 && (
                      <button
                        type="button"
                        onClick={onResetClicks}
                        className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{s.resetClicks}</span>
                      </button>
                    )}
                  </div>
                </div>

                {rankedClicks.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                    {s.noClicksYet}
                  </p>
                ) : (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800">
                    {rankedClicks.map((row) => (
                      <div
                        key={row.productId}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#0b1b3a] dark:text-white truncate">
                            {row.productName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {(['amazon', 'noon', 'aliexpress', 'saas'] as AffiliateNetwork[])
                              .filter((n) => row.byNetwork[n] > 0)
                              .map((n) => `${getNetworkLabel(n, lang)}: ${row.byNetwork[n]}`)
                              .join(' · ')}
                          </div>
                        </div>
                        <span className="font-data text-sm font-bold text-[#1d4ed8] dark:text-blue-400 shrink-0">
                          {row.total} {s.clicksLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Affiliate Link Editor */}
              <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                    {isAr ? 'تعديل روابط العمولة لكل منتج' : 'Edit Affiliate Links per Product'}
                  </h3>
                  <select
                    aria-label={isAr ? 'اختر المقارنة' : 'Select comparison'}
                    value={editingComp.id}
                    onChange={(e) => setEditingCompId(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg"
                  >
                    {comparisons.map((c) => (
                      <option key={c.id} value={c.id}>
                        {pickText(lang, c.shortCategory, c.shortCategoryEn)}
                      </option>
                    ))}
                  </select>
                </div>

                {linkWarning && (
                  <p
                    role="alert"
                    className="text-xs text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded-xl px-3 py-2"
                  >
                    {linkWarning}
                  </p>
                )}

                <div className="space-y-4">
                  {editingComp.products.map((prod) => {
                    const entry = affiliateLinks[prod.id] || {
                      amazon: prod.affiliatePlaceholder || '',
                      noon: '',
                      aliexpress: '',
                      saas: '',
                    };
                    return (
                      <div
                        key={prod.id}
                        className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
                      >
                        <div className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                          #{prod.rank} {prod.name}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {(['amazon', 'noon', 'aliexpress', 'saas'] as AffiliateNetwork[]).map(
                            (net) => (
                              <div key={net}>
                                <label
                                  htmlFor={`aff-${prod.id}-${net}`}
                                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                                >
                                  {getNetworkLabel(net, lang)}
                                </label>
                                <input
                                  id={`aff-${prod.id}-${net}`}
                                  type="url"
                                  value={entry[net] || ''}
                                  onChange={(e) => handleLinkChange(prod.id, net, e.target.value)}
                                  placeholder="https://..."
                                  dir="ltr"
                                  className="w-full px-2.5 py-1.5 text-xs font-data bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                                />
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: SEO & EXPORT */}
          {effectiveTab === 'seo' && isAdminUnlocked && (
            <div className="space-y-6">
              {/* Google SERP Preview */}
              <section className="space-y-2">
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {isAr ? 'معاينة نتيجة البحث (Meta Preview)' : 'Search Snippet Preview'}
                </h3>
                <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-data truncate" dir="ltr">
                    {origin}/{activeComparison.slug}
                  </div>
                  <div className="text-base font-semibold text-blue-800 dark:text-blue-400 leading-snug">
                    {pickText(lang, activeComparison.metaTitle, activeComparison.metaTitleEn)}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pickText(
                      lang,
                      activeComparison.metaDescription,
                      activeComparison.metaDescriptionEn
                    )}
                  </p>
                </div>
              </section>

              {/* Export & Backup Actions */}
              <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {isAr ? 'تصدير الموقع والنسخ الاحتياطي' : 'Export Site & Backup'}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{s.exportHtml}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onExportJson}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{s.exportJson}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0b1b3a] dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>{s.importJson}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>
                {importStatus && (
                  <p className="text-xs font-medium text-[#047857] dark:text-emerald-400">
                    {importStatus}
                  </p>
                )}
              </section>

              {/* Sitemap & Robots.txt Downloads */}
              <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {s.sitemapLabel} &amp; {s.robotsLabel}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadSitemap}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {s.downloadLabel} {s.sitemapLabel}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadRobots}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {s.downloadLabel} {s.robotsLabel}
                    </span>
                  </button>
                </div>
              </section>

              {/* Inspector: JSON-LD / sitemap.xml / robots.txt */}
              <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    {(
                      [
                        { id: 'jsonld', label: 'JSON-LD' },
                        { id: 'sitemap', label: s.sitemapLabel },
                        { id: 'robots', label: s.robotsLabel },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setSeoPreviewMode(m.id);
                          setCopiedSchema(false);
                        }}
                        className={`px-3 py-1 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                          seoPreviewMode === m.id
                            ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:text-[#0b1b3a] dark:hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyActiveSeo}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1b3a] dark:text-white border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copiedSchema ? s.copied : s.copyJsonLd}</span>
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="bg-[#071329] text-slate-200 font-data text-[11px] leading-relaxed p-4 rounded-xl overflow-x-auto max-h-72 border border-slate-800"
                >
                  {seoPreviewMode === 'jsonld'
                    ? JSON.stringify(jsonLdSchema, null, 2)
                    : seoPreviewMode === 'sitemap'
                      ? sitemapXml
                      : robotsTxt}
                </pre>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isAr
                      ? 'يتم حقن مخطط @graph مع 12 وسم hreflang تلقائياً داخل رأس الصفحة الحالية.'
                      : '5-type @graph JSON-LD schema and 12 hreflang alternate links are dynamically synced into <head>.'}
                  </span>
                </p>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
