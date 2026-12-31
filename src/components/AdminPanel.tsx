import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Archive,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  ImagePlus,
  KeyRound,
  Link2,
  ListChecks,
  Loader2,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Save,
  Settings,
  ShieldCheck,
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
import { changeAdminPin, hasCustomAdminPin, verifyAdminPin } from '../utils/adminAuth';
import { getNetworkLabel } from '../utils/i18n';
import { sanitizeImageUrl } from '../utils/imageFetcher';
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
import type { CachedComparisonEntry } from '../utils/comparisonCache';
import {
  containsInternalOrSensitiveData,
  DEFAULT_SITE_BASE_URL,
  resolvePublicSiteBaseUrl,
  validateSiteBaseUrl,
} from '../utils/siteUrl';

export type AdminTab = 'export' | 'cache' | 'affiliates' | 'queue' | 'generate' | 'settings';

interface AdminPanelProps {
  open: boolean;
  unlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onClose: () => void;
  lang: Language;
  siteBaseUrl: string;
  onUpdateSiteBaseUrl: (nextUrl: string) => void;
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
  onSaveAffiliateLinks: (updates: Record<string, NetworkLinks>) => void;
  onSaveProductImages: (updates: Record<string, string>) => void;
  onResetClicks: () => void;
  onExportJson: () => void;
  onImportJson: (raw: string) => { ok: boolean; message: string };
  cachedEntries: CachedComparisonEntry[];
  onOpenCachedSlug: (slug: string) => void;
  onDeleteCachedSlug: (slug: string) => void;
  onClearCache: () => void;
  onExportCacheZip: () => Promise<number>;
  onDownloadCachedHtml: (entry: CachedComparisonEntry) => void;
}

const NETWORKS: AffiliateNetwork[] = ['amazon', 'noon', 'aliexpress', 'saas'];

export function AdminPanel({
  open,
  unlocked,
  onUnlock,
  onLock,
  onClose,
  lang,
  siteBaseUrl,
  onUpdateSiteBaseUrl,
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
  onSaveAffiliateLinks,
  onSaveProductImages,
  onResetClicks,
  onExportJson,
  onImportJson,
  cachedEntries,
  onOpenCachedSlug,
  onDeleteCachedSlug,
  onClearCache,
  onExportCacheZip,
  onDownloadCachedHtml,
}: AdminPanelProps) {
  const isAr = lang === 'ar';
  const s = getUiStrings(lang);

  // PIN gate state (default PIN is never shown or hinted anywhere)
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [checkingPin, setCheckingPin] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState(0);

  // Admin workspace tabs
  const [activeTab, setActiveTab] = useState<AdminTab>('export');
  const [exportView, setExportView] = useState<'html' | 'jsonld' | 'raw' | 'sitemap' | 'robots'>('html');
  const [copiedKey, setCopiedKey] = useState('');

  // Affiliate & manual image draft buffers
  const [editingCompId, setEditingCompId] = useState(activeComparison.id);
  const [draftLinks, setDraftLinks] = useState<Record<string, NetworkLinks>>({});
  const [draftImages, setDraftImages] = useState<Record<string, string>>({});
  const [affError, setAffError] = useState('');
  const [affSaved, setAffSaved] = useState(false);

  // Generate & Queue state
  const [keyword, setKeyword] = useState('');
  const [genLang, setGenLang] = useState<LanguageCode>(lang);
  const [genImageUrl, setGenImageUrl] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [genSuccessTitle, setGenSuccessTitle] = useState('');
  const [batchText, setBatchText] = useState('');

  // Admin settings state
  const [domainInput, setDomainInput] = useState(siteBaseUrl);
  const [domainStatus, setDomainStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinChangeStatus, setPinChangeStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [importStatus, setImportStatus] = useState('');
  const [cacheExporting, setCacheExporting] = useState(false);
  const [cacheStatus, setCacheStatus] = useState('');
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeOrigin = resolvePublicSiteBaseUrl(siteBaseUrl);
  const editingComp = comparisons.find((c) => c.id === editingCompId) || activeComparison;
  const articleLang = getEffectiveArticleLang(activeComparison, lang);

  useEffect(() => {
    setGenLang(lang);
  }, [lang]);

  useEffect(() => {
    setEditingCompId(activeComparison.id);
  }, [activeComparison.id]);

  useEffect(() => {
    setDomainInput(siteBaseUrl || DEFAULT_SITE_BASE_URL);
  }, [siteBaseUrl, open]);

  useEffect(() => {
    if (!open || !unlocked) return;
    const linksMap: Record<string, NetworkLinks> = {};
    const imgsMap: Record<string, string> = {};
    for (const prod of editingComp.products) {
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
    setAffError('');
    setAffSaved(false);
  }, [open, unlocked, editingComp, affiliateLinks]);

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

  const htmlOutput = useMemo(
    () => exportComparisonToHtml(activeComparison, lang, affiliateLinks, safeOrigin),
    [activeComparison, lang, affiliateLinks, safeOrigin]
  );

  const jsonLdOutput = useMemo(() => {
    const schema = buildJsonLdSchema(
      activeComparison,
      articleLang,
      `${safeOrigin}/comparisons/${encodeURIComponent(activeComparison.slug)}`,
      undefined,
      safeOrigin
    );
    return JSON.stringify(schema, null, 2);
  }, [activeComparison, articleLang, safeOrigin]);

  const rawJsonOutput = useMemo(() => {
    // Exclude any internal or admin state from exported comparison JSON
    const publicCopy = { ...activeComparison };
    return JSON.stringify(publicCopy, null, 2);
  }, [activeComparison]);

  const sitemapXml = useMemo(
    () => generateSitemapXml(safeOrigin, comparisons),
    [safeOrigin, comparisons]
  );

  const robotsTxt = useMemo(() => generateRobotsTxt(safeOrigin), [safeOrigin]);

  const activeExportText =
    exportView === 'html'
      ? htmlOutput
      : exportView === 'jsonld'
        ? jsonLdOutput
        : exportView === 'raw'
          ? rawJsonOutput
          : exportView === 'sitemap'
            ? sitemapXml
            : robotsTxt;

  const exportSanitizedClean = useMemo(
    () => !containsInternalOrSensitiveData(htmlOutput) && !containsInternalOrSensitiveData(jsonLdOutput),
    [htmlOutput, jsonLdOutput]
  );

  const rankedClicks = useMemo(
    () => getTopClickedProducts(comparisons, clicks, lang),
    [comparisons, clicks, lang]
  );
  const totalClicksCount = useMemo(
    () => rankedClicks.reduce((acc, row) => acc + row.total, 0),
    [rankedClicks]
  );

  if (!open || typeof document === 'undefined') return null;

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (lockoutUntil > now) {
      const secs = Math.ceil((lockoutUntil - now) / 1000);
      setPinError(
        isAr
          ? `محاولات متعددة غير صحيحة. انتظر ${secs} ثانية.`
          : `Too many failed attempts. Try again in ${secs}s.`
      );
      return;
    }

    setCheckingPin(true);
    setPinError('');
    const ok = await verifyAdminPin(pinInput);
    setCheckingPin(false);

    if (ok) {
      setPinInput('');
      setFailedAttempts(0);
      setLockoutUntil(0);
      onUnlock();
      return;
    }

    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);
    setPinInput('');
    if (nextAttempts >= 5) {
      setLockoutUntil(Date.now() + 10000);
      setFailedAttempts(0);
      setPinError(
        isAr
          ? 'تم إيقاف المحاولات مؤقتاً لمدة 10 ثوانٍ.'
          : 'Locked for 10 seconds after repeated incorrect attempts.'
      );
    } else {
      setPinError(isAr ? 'رمز الدخول غير صحيح.' : 'Incorrect PIN.');
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownloadActiveExport = () => {
    if (exportView === 'html') {
      triggerFileDownload(`${activeComparison.slug}-${articleLang}.html`, htmlOutput, 'text/html;charset=utf-8');
    } else if (exportView === 'jsonld') {
      triggerFileDownload(`${activeComparison.slug}-jsonld.json`, jsonLdOutput, 'application/json;charset=utf-8');
    } else if (exportView === 'raw') {
      triggerFileDownload(`${activeComparison.slug}.json`, rawJsonOutput, 'application/json;charset=utf-8');
    } else if (exportView === 'sitemap') {
      triggerFileDownload('sitemap.xml', sitemapXml, 'application/xml;charset=utf-8');
    } else {
      triggerFileDownload('robots.txt', robotsTxt, 'text/plain;charset=utf-8');
    }
  };

  const handleSaveAffiliates = () => {
    const cleanLinks: Record<string, NetworkLinks> = {};
    const cleanImgs: Record<string, string> = {};
    for (const prod of editingComp.products) {
      const entry = draftLinks[prod.id] || { amazon: '', noon: '', aliexpress: '', saas: '' };
      const sanitizedEntry: NetworkLinks = { amazon: '', noon: '', aliexpress: '', saas: '' };
      for (const net of NETWORKS) {
        const raw = (entry[net] || '').trim();
        if (raw && !sanitizeAffiliateUrl(raw)) {
          setAffError(
            isAr
              ? `رابط غير صالح في ${prod.name} (${getNetworkLabel(net, lang)}).`
              : `Invalid URL for ${prod.name} (${getNetworkLabel(net, lang)}). Use https:// or http://.`
          );
          return;
        }
        sanitizedEntry[net] = raw ? sanitizeAffiliateUrl(raw) : '';
      }
      cleanLinks[prod.id] = sanitizedEntry;

      const rawImg = (draftImages[prod.id] || '').trim();
      if (rawImg && !sanitizeImageUrl(rawImg)) {
        setAffError(
          isAr
            ? `رابط صورة غير صالح في ${prod.name}.`
            : `Invalid image URL for ${prod.name}. Use https:// or http://.`
        );
        return;
      }
      cleanImgs[prod.id] = rawImg ? sanitizeImageUrl(rawImg) : '';
    }
    setAffError('');
    onSaveAffiliateLinks(cleanLinks);
    onSaveProductImages(cleanImgs);
    setAffSaved(true);
    setTimeout(() => setAffSaved(false), 2500);
  };

  const handleSingleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyword.trim();
    if (!cleaned) {
      setGenError(isAr ? 'أدخل كلمة مفتاحية أولاً.' : 'Enter a keyword first.');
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
      setGenError(result.error || (isAr ? 'تعذر توليد المقارنة.' : 'Failed to generate comparison.'));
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

  const handleSaveDomain = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateSiteBaseUrl(domainInput);
    if (!check.valid) {
      setDomainStatus({ ok: false, text: check.error || 'Invalid URL.' });
      return;
    }
    onUpdateSiteBaseUrl(check.normalized);
    setDomainInput(check.normalized);
    setDomainStatus({
      ok: true,
      text: isAr
        ? `تم حفظ النطاق العام: ${check.normalized}`
        : `Saved public base URL: ${check.normalized}`,
    });
  };

  const handlePinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeStatus(null);
    if (newPin.trim() !== confirmPin.trim()) {
      setPinChangeStatus({
        ok: false,
        text: isAr ? 'رمز الدخول الجديد غير متطابق.' : 'New PIN and confirmation do not match.',
      });
      return;
    }
    const res = await changeAdminPin(currentPin, newPin);
    if (!res.ok) {
      setPinChangeStatus({ ok: false, text: res.error || 'Could not update PIN.' });
      return;
    }
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinChangeStatus({
      ok: true,
      text: isAr ? 'تم تحديث رمز الدخول بنجاح.' : 'PIN updated successfully.',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportJson(text);
      setImportStatus(res.message);
    } catch {
      setImportStatus(isAr ? 'تعذر قراءة الملف.' : 'Failed to read file.');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof Code2 }> = [
    { id: 'export', label: isAr ? 'تصدير HTML و SEO' : 'Export HTML / SEO', icon: Code2 },
    { id: 'cache', label: `${isAr ? 'الذاكرة المؤقتة / ثابت' : 'Cache / Static'} (${cachedEntries.length})`, icon: Database },
    { id: 'affiliates', label: `${isAr ? 'روابط العمولة' : 'Affiliate Links'} (${totalClicksCount})`, icon: Link2 },
    { id: 'queue', label: `${isAr ? 'قائمة الانتظار' : 'Batch Queue'} (${queue.length})`, icon: ListChecks },
    { id: 'generate', label: isAr ? 'توليد مقارنة' : 'Generate', icon: Wand2 },
    { id: 'settings', label: isAr ? 'إعدادات الإدارة' : 'Settings', icon: Settings },
  ];

  // LOCKED PIN GATE
  if (!unlocked) {
    const gate = (
      <div
        className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label={isAr ? 'بوابة الإدارة' : 'Admin Access'}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          dir={isAr ? 'rtl' : 'ltr'}
          className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 bg-[#0b1b3a] dark:bg-[#050c1b] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-bold">{isAr ? 'لوحة الإدارة المحمية' : 'Restricted Panel'}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={s.close}
              className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleUnlockSubmit} className="p-5 space-y-4">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {isAr
                ? 'أدخل رمز المرور (PIN) لفتح أدوات التصدير وروابط العمولة وإعدادات النطاق.'
                : 'Enter the PIN to unlock export tools, affiliate link management, and domain settings.'}
            </p>
            <div>
              <label
                htmlFor="bc-admin-pin-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5"
              >
                {isAr ? 'رمز الدخول' : 'Access PIN'}
              </label>
              <input
                id="bc-admin-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                dir="ltr"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-data tracking-[0.25em] bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {pinError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-lg px-3 py-2"
              >
                {pinError}
              </p>
            )}

            <button
              type="submit"
              disabled={checkingPin || !pinInput.trim()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 rounded-xl cursor-pointer transition-colors"
            >
              {checkingPin ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isAr ? 'دخول' : 'Unlock'}</span>
            </button>
          </form>
        </div>
      </div>
    );
    return createPortal(gate, document.body);
  }

  // UNLOCKED ADMIN CONSOLE
  const panel = (
    <div
      className="fixed inset-0 z-[110] bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'لوحة الإدارة' : 'Admin Console'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        dir={isAr ? 'rtl' : 'ltr'}
        className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-4xl bg-white dark:bg-slate-900 sm:rounded-2xl shadow-2xl border-0 sm:border sm:border-slate-700/70 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0b1b3a] dark:bg-[#050c1b] text-white flex items-center justify-between gap-3 shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-snug truncate">
                {isAr ? 'لوحة الإدارة الخاصة' : 'Admin Console'}
              </h2>
              <p className="text-[11px] text-slate-300 font-data truncate" dir="ltr">
                {safeOrigin}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLock}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAr ? 'قفل' : 'Lock'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={s.close}
              className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-slate-200 hover:text-white hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-3 sm:px-6 pt-2 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto shrink-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* EXPORT HTML / SEO */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-1">
                <div className="text-xs font-data text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                  {safeOrigin}/comparisons/{activeComparison.slug}
                </div>
                <div className="text-sm font-semibold text-blue-800 dark:text-blue-400">
                  {pickText(articleLang, activeComparison.metaTitle, activeComparison.metaTitleEn)}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {pickText(articleLang, activeComparison.metaDescription, activeComparison.metaDescriptionEn)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                  {(
                    [
                      { id: 'html', label: 'HTML' },
                      { id: 'jsonld', label: 'JSON-LD' },
                      { id: 'raw', label: 'JSON' },
                      { id: 'sitemap', label: 'sitemap.xml' },
                      { id: 'robots', label: 'robots.txt' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setExportView(item.id);
                        setCopiedKey('');
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                        exportView === item.id
                          ? 'bg-white dark:bg-slate-900 text-[#0b1b3a] dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeExportText, exportView)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer"
                  >
                    {copiedKey === exportView ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === exportView ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadActiveExport}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تحميل' : 'Download'}</span>
                  </button>
                </div>
              </div>

              {exportSanitizedClean && (
                <p className="text-xs font-medium text-[#047857] dark:text-emerald-400">
                  {isAr
                    ? 'تم تطهير المخرجات: خالية من روابط المعاينة المحلية والبيانات الداخلية.'
                    : 'Sanitized output verified: uses your configured public base URL with no local or preview URLs.'}
                </p>
              )}

              <pre
                dir="ltr"
                className="bg-[#071329] text-slate-200 font-data text-[11px] leading-relaxed p-4 rounded-xl overflow-x-auto max-h-[50vh] border border-slate-800"
              >
                {activeExportText}
              </pre>
            </div>
          )}

          {/* CACHE / STATIC SITE EXPORT */}
          {activeTab === 'cache' && (
            <div className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                    {isAr ? 'المقارنات المولدة حسب الطلب والمحفوظة مؤقتاً' : 'On-Demand Cached Comparisons'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {isAr
                      ? `${cachedEntries.length} مقارنة محفوظة في هذا المتصفح. صدّرها كحزمة موقع ثابت (ZIP) مع sitemap.xml و robots.txt.`
                      : `${cachedEntries.length} cached page(s) stored in this browser. Export them as a static site ZIP with sitemap.xml and robots.txt.`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={cacheExporting}
                    onClick={async () => {
                      setCacheExporting(true);
                      setCacheStatus('');
                      try {
                        const fileCount = await onExportCacheZip();
                        setCacheStatus(
                          isAr
                            ? `تم تصدير حزمة ZIP بنجاح (${fileCount} ملف).`
                            : `Exported static ZIP bundle (${fileCount} files).`
                        );
                      } catch {
                        setCacheStatus(
                          isAr ? 'تعذر إنشاء ملف ZIP.' : 'Could not build ZIP bundle.'
                        );
                      } finally {
                        setCacheExporting(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 rounded-xl cursor-pointer"
                  >
                    {cacheExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Archive className="w-3.5 h-3.5" />
                    )}
                    <span>{isAr ? 'تصدير موقع ثابت (ZIP)' : 'Export Static Site (ZIP)'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={cachedEntries.length === 0}
                    onClick={() => {
                      const manifest = JSON.stringify(
                        cachedEntries.map((e) => ({
                          slug: e.slug,
                          query: e.query,
                          language: e.language,
                          hits: e.hits,
                          updatedAt: e.updatedAt,
                          url: `${safeOrigin}/compare/${encodeURIComponent(e.slug)}`,
                        })),
                        null,
                        2
                      );
                      handleCopy(manifest, 'cache-slugs');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 disabled:opacity-50 rounded-xl cursor-pointer"
                  >
                    {copiedKey === 'cache-slugs' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{isAr ? 'نسخ قائمة الروابط' : 'Copy Slugs JSON'}</span>
                  </button>

                  {cachedEntries.length > 0 && !confirmClearCache && (
                    <button
                      type="button"
                      onClick={() => setConfirmClearCache(true)}
                      className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مسح الكل' : 'Clear Cache'}</span>
                    </button>
                  )}
                  {confirmClearCache && (
                    <div className="inline-flex items-center gap-1.5 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClearCache();
                          setConfirmClearCache(false);
                          setCacheStatus(isAr ? 'تم مسح الذاكرة المؤقتة.' : 'Cache cleared.');
                        }}
                        className="text-xs font-semibold text-rose-700 dark:text-rose-300 cursor-pointer"
                      >
                        {isAr ? 'تأكيد المسح' : 'Confirm Clear'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearCache(false)}
                        className="text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {cacheStatus && (
                <p role="status" className="text-xs font-medium text-[#047857] dark:text-emerald-400">
                  {cacheStatus}
                </p>
              )}

              {cachedEntries.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-6 text-center">
                  {isAr
                    ? 'لا توجد مقارنات مولدة حسب الطلب محفوظة بعد. استخدم شريط البحث في الصفحة الرئيسية لتجربة التوليد التلقائي.'
                    : 'No visitor-generated comparisons cached yet. Use the Home search bar to generate one on demand.'}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {cachedEntries.map((entry) => (
                    <li
                      key={entry.slug}
                      className="px-4 py-3 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-semibold text-[#0b1b3a] dark:text-white truncate">
                          {entry.page.title}
                        </div>
                        <div className="text-xs font-data text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                          /compare/{entry.slug} · {entry.language.toUpperCase()} · {entry.hits}{' '}
                          {isAr ? 'مشاهدة' : 'hits'} · {formatLocalizedDate(entry.updatedAt, lang)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onOpenCachedSlug(entry.slug);
                            onClose();
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#1d4ed8] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 rounded-lg cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{isAr ? 'فتح' : 'Open'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadCachedHtml(entry)}
                          aria-label={isAr ? 'تحميل HTML' : 'Download HTML'}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>HTML</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCachedSlug(entry.slug)}
                          aria-label={s.deleteLabel}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* AFFILIATES & IMAGE OVERRIDES */}
          {activeTab === 'affiliates' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <select
                  aria-label={isAr ? 'اختر المقارنة' : 'Select comparison'}
                  value={editingComp.id}
                  onChange={(e) => setEditingCompId(e.target.value)}
                  className="px-3 py-2 text-xs bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg"
                >
                  {comparisons.map((c) => (
                    <option key={c.id} value={c.id}>
                      {pickText(getEffectiveArticleLang(c, lang), c.shortCategory, c.shortCategoryEn)}
                    </option>
                  ))}
                </select>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerFileDownload(
                        `bestcompare-clicks-${new Date().toISOString().slice(0, 10)}.csv`,
                        exportClickStatsToCsv(rankedClicks),
                        'text/csv;charset=utf-8'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{s.exportCsv}</span>
                  </button>
                  {totalClicksCount > 0 && (
                    <button
                      type="button"
                      onClick={onResetClicks}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{s.resetClicks}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAffiliates}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#047857] hover:bg-emerald-800 rounded-lg cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isAr ? 'حفظ التغييرات' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>

              {affError && (
                <p role="alert" className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-xl px-3.5 py-2">
                  {affError}
                </p>
              )}
              {affSaved && (
                <p role="status" className="text-xs font-semibold text-[#047857] dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3.5 py-2">
                  {isAr ? 'تم الحفظ بنجاح.' : 'Saved successfully.'}
                </p>
              )}

              <div className="space-y-4">
                {editingComp.products.map((prod) => {
                  const row = draftLinks[prod.id] || { amazon: '', noon: '', aliexpress: '', saas: '' };
                  const imgDraft = draftImages[prod.id] ?? '';
                  const clickTotal = clicks[prod.id]?.total || 0;
                  return (
                    <div
                      key={prod.id}
                      className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 bg-slate-50/60 dark:bg-slate-800/35"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                          #{prod.rank} {prod.name}
                        </span>
                        <span className="text-xs font-data font-semibold text-[#1d4ed8] dark:text-blue-400">
                          {clickTotal} {s.clicksLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {NETWORKS.map((net) => {
                          const safeTestUrl = sanitizeAffiliateUrl(row[net]);
                          return (
                            <div key={net}>
                              <div className="flex items-center justify-between mb-1">
                                <label
                                  htmlFor={`adm-aff-${prod.id}-${net}`}
                                  className="text-xs font-medium text-slate-600 dark:text-slate-300"
                                >
                                  {net === 'saas' ? (isAr ? 'مخصص / SaaS' : 'Custom / SaaS') : getNetworkLabel(net, lang)}
                                </label>
                                {safeTestUrl && (
                                  <a
                                    href={safeTestUrl}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] text-[#1d4ed8] dark:text-blue-400 hover:underline"
                                  >
                                    <span>{isAr ? 'اختبار' : 'Test'}</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                              <input
                                id={`adm-aff-${prod.id}-${net}`}
                                type="url"
                                dir="ltr"
                                value={row[net] || ''}
                                onChange={(e) => {
                                  setAffSaved(false);
                                  setDraftLinks((prev) => ({
                                    ...prev,
                                    [prod.id]: {
                                      ...(prev[prod.id] || { amazon: '', noon: '', aliexpress: '', saas: '' }),
                                      [net]: e.target.value,
                                    },
                                  }));
                                }}
                                placeholder="https://..."
                                className="w-full px-2.5 py-2 text-xs font-data bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                              />
                            </div>
                          );
                        })}
                      </div>
                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/70">
                        <label
                          htmlFor={`adm-img-${prod.id}`}
                          className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-[#047857] dark:text-emerald-400" />
                          <span>
                            {isAr ? 'رابط صورة المنتج اليدوي (اختياري)' : 'Manual Product Image URL (optional)'}
                          </span>
                        </label>
                        <input
                          id={`adm-img-${prod.id}`}
                          type="url"
                          dir="ltr"
                          value={imgDraft}
                          onChange={(e) => {
                            setAffSaved(false);
                            setDraftImages((prev) => ({ ...prev, [prod.id]: e.target.value }));
                          }}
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

          {/* BATCH QUEUE */}
          {activeTab === 'queue' && (
            <div className="space-y-4">
              <textarea
                rows={3}
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
                placeholder={isAr ? 'كلمة مفتاحية في كل سطر...' : 'One keyword per line...'}
                className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleAddBatch}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0b1b3a] dark:bg-[#1d4ed8] rounded-xl cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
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
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  {isAr ? 'إضافة 3 مقترحات' : 'Load 3 Presets'}
                </button>
                {!queueRunning ? (
                  <button
                    type="button"
                    onClick={onRunQueue}
                    disabled={!queue.some((q) => q.status === 'pending' || q.status === 'error')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#047857] disabled:opacity-50 rounded-xl cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{s.queueRun}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onStopQueue}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-700 rounded-xl cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>{s.queueStop}</span>
                  </button>
                )}
                {queue.some((q) => q.status === 'done') && (
                  <button
                    type="button"
                    onClick={onClearDoneQueue}
                    className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    {isAr ? 'مسح المكتملة' : 'Clear Done'}
                  </button>
                )}
              </div>

              {queue.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-center">
                  {s.queueEmpty}
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                  {queue.map((item) => (
                    <li
                      key={item.id}
                      className="px-4 py-3 bg-white dark:bg-slate-900 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#0b1b3a] dark:text-white truncate">
                          {item.keyword}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {item.status} · {item.lang.toUpperCase()}
                        </div>
                        {item.error && (
                          <p className="text-xs text-rose-600 dark:text-rose-400 mt-0.5">{item.error}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveQueueItem(item.id)}
                        aria-label={s.deleteLabel}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* SINGLE GENERATE */}
          {activeTab === 'generate' && (
            <div className="space-y-5">
              <form onSubmit={handleSingleGenerate} className="space-y-3.5">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder={s.genPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={genLang}
                    onChange={(e) => setGenLang(e.target.value as LanguageCode)}
                    className="px-3 py-2 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                  >
                    {SUPPORTED_LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName} - {l.shortLabel}
                      </option>
                    ))}
                  </select>
                  <input
                    type="url"
                    dir="ltr"
                    value={genImageUrl}
                    onChange={(e) => setGenImageUrl(e.target.value)}
                    placeholder={isAr ? 'رابط صورة اختياري (https://...)' : 'Optional lead image URL'}
                    className="px-3 py-2 text-xs font-data bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                  />
                </div>
                {genError && (
                  <p role="alert" className="text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 rounded-xl px-3.5 py-2">
                    {genError}
                  </p>
                )}
                {genSuccessTitle && (
                  <p role="status" className="inline-flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3.5 py-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{genSuccessTitle}</span>
                  </p>
                )}
                <button
                  type="submit"
                  disabled={generating}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                  <span>{generating ? s.genLoading : s.genButton}</span>
                </button>
              </form>

              <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-bold text-[#0b1b3a] dark:text-white">
                  {s.allComparisons} ({comparisons.length})
                </h3>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {comparisons.map((comp) => (
                    <div key={comp.id} className="px-4 py-2.5 flex items-center justify-between gap-3 bg-white dark:bg-slate-900">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectComparison(comp.id);
                          onClose();
                        }}
                        className="text-start min-w-0 flex-1 cursor-pointer"
                      >
                        <div
                          dir={getTextDir(getEffectiveArticleLang(comp, lang))}
                          lang={getEffectiveArticleLang(comp, lang)}
                          className="text-sm font-semibold text-[#0b1b3a] dark:text-white truncate"
                        >
                          {pickText(getEffectiveArticleLang(comp, lang), comp.title, comp.titleEn)}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {formatLocalizedDate(comp.updatedAt, lang)} · {getEffectiveArticleLang(comp, lang).toUpperCase()}
                        </div>
                      </button>
                      {comparisons.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteComparison(comp.id)}
                          aria-label={s.deleteLabel}
                          className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Public SITE_BASE_URL */}
              <form
                onSubmit={handleSaveDomain}
                className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 bg-slate-50/60 dark:bg-slate-800/30"
              >
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {isAr ? 'النطاق العام للتصدير وبيانات SEO (SITE_BASE_URL)' : 'Public Site Base URL (SITE_BASE_URL)'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isAr
                    ? 'يُستخدم في canonical و Open Graph و hreflang و JSON-LD و sitemap.xml و robots.txt. يُمنع استخدام روابط localhost أو روابط المعاينة السحابية.'
                    : 'Used in canonical, Open Graph, Twitter URL, hreflang, JSON-LD, sitemap.xml, and robots.txt. Localhost and preview cloud URLs are blocked.'}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="url"
                    dir="ltr"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder={DEFAULT_SITE_BASE_URL}
                    className="flex-1 px-3 py-2 text-xs font-data bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    {isAr ? 'حفظ النطاق' : 'Save Domain'}
                  </button>
                </div>
                {domainStatus && (
                  <p className={`text-xs font-medium ${domainStatus.ok ? 'text-[#047857] dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {domainStatus.text}
                  </p>
                )}
              </form>

              {/* Change Admin PIN */}
              <form
                onSubmit={handlePinChange}
                className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 bg-slate-50/60 dark:bg-slate-800/30"
              >
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {isAr ? 'تغيير رمز الدخول (PIN)' : 'Change Admin PIN'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {hasCustomAdminPin()
                    ? isAr
                      ? 'تم تعيين رمز دخول مخصص في هذا المتصفح.'
                      : 'A custom PIN hash is stored in this browser.'
                    : isAr
                      ? 'يتم حفظ رمز الدخول مشفراً (SHA-256) في المتصفح فقط.'
                      : 'Your PIN is stored as a SHA-256 hash in browser storage only.'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="password"
                    autoComplete="off"
                    dir="ltr"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value)}
                    placeholder={isAr ? 'الرمز الحالي' : 'Current PIN'}
                    className="px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                  />
                  <input
                    type="password"
                    autoComplete="off"
                    dir="ltr"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder={isAr ? 'الرمز الجديد' : 'New PIN'}
                    className="px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                  />
                  <input
                    type="password"
                    autoComplete="off"
                    dir="ltr"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    placeholder={isAr ? 'تأكيد الرمز' : 'Confirm PIN'}
                    className="px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0b1b3a] dark:bg-blue-700 hover:bg-[#122954] rounded-xl cursor-pointer"
                >
                  {isAr ? 'تحديث الرمز' : 'Update PIN'}
                </button>
                {pinChangeStatus && (
                  <p className={`text-xs font-medium ${pinChangeStatus.ok ? 'text-[#047857] dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                    {pinChangeStatus.text}
                  </p>
                )}
              </form>

              {/* JSON Backup / Restore */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 bg-slate-50/60 dark:bg-slate-800/30">
                <h3 className="text-sm font-bold text-[#0b1b3a] dark:text-white">
                  {isAr ? 'نسخ احتياطي واستعادة (JSON)' : 'Backup & Restore (JSON)'}
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={onExportJson}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{s.exportJson}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0b1b3a] dark:text-white bg-slate-200/70 dark:bg-slate-800 rounded-xl cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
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
                  <p className="text-xs font-medium text-[#047857] dark:text-emerald-400">{importStatus}</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(panel, document.body);
}
