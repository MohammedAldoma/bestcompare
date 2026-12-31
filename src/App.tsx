import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { BuyingGuideView } from './components/BuyingGuideView';
import { ComparisonView } from './components/ComparisonView';
import { CookieBanner } from './components/CookieBanner';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { OnDemandView } from './components/OnDemandView';
import type { OutputLangOption } from './components/SearchPromptBar';
import { SettingsView } from './components/SettingsView';
import { StudioDrawer, type StudioTab } from './components/StudioDrawer';
import { Toast, type ToastMessage } from './components/Toast';
import {
  AboutView,
  AccessibilityView,
  ContactView,
  DisclaimerView,
  DisclosureView,
  MethodologyView,
  PrivacyView,
  SitemapView,
  TermsView,
} from './components/TrustPages';
import { UseCasesView } from './components/UseCasesView';
import {
  isCurrencyCode,
  isLanguageCode,
  type CurrencyCode,
  type LanguageCode,
} from './i18n/languages';
import { getUiStrings } from './i18n/translations';
import type {
  AffiliateNetwork,
  AuthSession,
  ComparisonPage,
  CookiePreferences,
  LocalUserProfile,
  NetworkLinks,
  PageId,
  Product,
  QueueItem,
  StoreState,
  ThemeMode,
  UseCasePage,
} from './types/comparison';
import { pickText } from './types/comparison';
import { getLocalUserById, updateLocalUser } from './utils/auth';
import {
  buildComparePath,
  deleteCachedComparison,
  detectQueryLanguage,
  downloadCachedSiteAsZip,
  downloadSingleCachedHtml,
  listCachedEntries,
  loadComparisonsCache,
  normalizeComparisonSlug,
  readCompareSlugFromLocation,
  recordCacheHit,
  saveComparisonsCache,
  upsertCachedComparison,
  type ComparisonsCacheMap,
} from './utils/comparisonCache';
import { sanitizeImageUrl } from './utils/imageFetcher';
import { humanizeSlugToQuery, requestOnDemandComparison } from './utils/onDemandGenerator';
import {
  buildJsonLdSchema,
  extractAffiliateLinksFromGenerated,
  incrementClickRecord,
  normalizeGeneratedComparison,
  triggerFileDownload,
  updateDocumentMeta,
  type BreadcrumbItem,
} from './utils/seo';
import { resolvePublicSiteBaseUrl } from './utils/siteUrl';
import {
  applyThemeToDocument,
  isThemeMode,
  loadStoreState,
  saveStoreState,
} from './utils/storage';

export default function App() {
  const [store, setStore] = useState<StoreState>(() => loadStoreState());
  const [activePage, setActivePage] = useState<PageId>('home');
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('generate');
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  // Kept strictly in memory so closing/reloading always re-locks the admin panel
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [queueRunning, setQueueRunning] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [comparisonsCache, setComparisonsCache] = useState<ComparisonsCacheMap>(() =>
    loadComparisonsCache()
  );
  const [onDemandState, setOnDemandState] = useState<{
    active: boolean;
    slug: string;
    query: string;
    language: LanguageCode;
    loading: boolean;
    error: string;
  }>({
    active: false,
    slug: '',
    query: '',
    language: 'en',
    loading: false,
    error: '',
  });

  const stopQueueRef = useRef(false);
  const storeRef = useRef(store);
  storeRef.current = store;
  const cacheRef = useRef(comparisonsCache);
  cacheRef.current = comparisonsCache;
  const activeRequestIdRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  const lang = store.language;
  const s = useMemo(() => getUiStrings(lang), [lang]);
  const cachedEntries = useMemo(() => listCachedEntries(comparisonsCache), [comparisonsCache]);

  const activeComparison = useMemo(
    () =>
      store.comparisons.find((c) => c.id === store.activeComparisonId) ||
      store.comparisons[0],
    [store.comparisons, store.activeComparisonId]
  );

  const signedInUser = useMemo(
    () => (store.session ? getLocalUserById(store.session.userId) : null),
    [store.session, store.comparisons, store.bookmarks]
  );

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: String(Date.now()), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    saveStoreState(store);
  }, [store]);

  // Persist on-demand generated comparisons cache
  useEffect(() => {
    saveComparisonsCache(comparisonsCache);
  }, [comparisonsCache]);

  // Apply light / dark / system theme immediately and track OS changes in system mode
  useEffect(() => {
    applyThemeToDocument(store.theme);
    if (store.theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeToDocument('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [store.theme]);

  // Hidden admin panel triggers: #admin hash, ?admin=1 query param, or Ctrl+Shift+A
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const checkUrlTrigger = () => {
      const hash = window.location.hash.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      if (hash === '#admin' || params.get('admin') === '1') {
        setAdminPanelOpen(true);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminPanelOpen(true);
      }
    };
    checkUrlTrigger();
    window.addEventListener('hashchange', checkUrlTrigger);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('hashchange', checkUrlTrigger);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const publicSiteBaseUrl = useMemo(
    () => resolvePublicSiteBaseUrl(store.siteBaseUrl),
    [store.siteBaseUrl]
  );

  // Dynamic RTL/LTR, 12 hreflang tags, og:locale, Meta tags, and 5-type JSON-LD Schema injection
  useEffect(() => {
    const origin = publicSiteBaseUrl;
    const isCompareRoute = activePage === 'comparison' && Boolean(activeComparison.generatedOnDemand);
    const pageSlug =
      activePage === 'home'
        ? activeComparison.slug
        : isCompareRoute
          ? `compare/${activeComparison.slug}`
          : `${activePage}/${activeComparison.slug}`;
    const pageUrl = `${origin}/${pageSlug}`;
    const shortCat = pickText(lang, activeComparison.shortCategory, activeComparison.shortCategoryEn);

    const pageTitleMap: Record<PageId, string> = {
      home: pickText(lang, activeComparison.metaTitle, activeComparison.metaTitleEn),
      comparison: pickText(lang, activeComparison.metaTitle, activeComparison.metaTitleEn),
      'use-cases': `${s.navUseCases} — ${shortCat} | ${s.brand}`,
      guide: `${pickText(lang, activeComparison.buyingGuide.title, activeComparison.buyingGuide.titleEn)} | ${s.brand}`,
      settings: `${s.settingsTitle} | ${s.brand}`,
      dashboard: `${s.dashboardTitle} | ${s.brand}`,
      about: `${s.footerAbout} | ${s.brand}`,
      methodology: `${s.footerMethodology} | ${s.brand}`,
      privacy: `${s.footerPrivacy} | ${s.brand}`,
      terms: `${s.footerTerms} | ${s.brand}`,
      disclosure: `${s.footerDisclosure} | ${s.brand}`,
      disclaimer: `${s.footerDisclaimer} | ${s.brand}`,
      accessibility: `${s.footerAccessibility} | ${s.brand}`,
      contact: `${s.footerContact} | ${s.brand}`,
      sitemap: `${lang === 'ar' ? 'خريطة الموقع' : 'Sitemap'} | ${s.brand}`,
    };

    const metaTitle = pageTitleMap[activePage] || s.brand;
    const metaDescription =
      pickText(lang, activeComparison.metaDescription, activeComparison.metaDescriptionEn) ||
      pickText(lang, activeComparison.heroSummary, activeComparison.heroSummaryEn);

    const breadcrumbs: BreadcrumbItem[] = [{ name: s.navHome, url: origin }];
    if (activePage === 'comparison') {
      breadcrumbs.push({ name: s.navTop5, url: `${origin}/comparisons` });
      breadcrumbs.push({ name: shortCat, url: pageUrl });
    } else if (activePage !== 'home') {
      breadcrumbs.push({ name: metaTitle.split(' | ')[0], url: pageUrl });
    }

    const schema = buildJsonLdSchema(activeComparison, lang, pageUrl, breadcrumbs, origin);

    updateDocumentMeta({
      title: metaTitle,
      description: metaDescription,
      lang,
      pageSlug,
      schema,
      siteBaseUrl: origin,
    });
  }, [activeComparison, activePage, lang, s, publicSiteBaseUrl]);

  const handleNavigate = useCallback((pageId: PageId) => {
    setOnDemandState((prev) => ({ ...prev, active: false, loading: false, error: '' }));
    setActivePage(pageId);
    if (typeof window !== 'undefined') {
      if (readCompareSlugFromLocation(window.location.pathname, window.location.hash)) {
        try {
          window.history.pushState(null, '', `/${window.location.search}`);
        } catch {
          window.location.hash = '';
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleChangeLanguage = useCallback((newLang: LanguageCode) => {
    setStore((prev) => {
      if (prev.session) {
        updateLocalUser(prev.session.userId, (u) => ({
          ...u,
          preferredLanguage: newLang,
        }));
      }
      return {
        ...prev,
        language: newLang,
      };
    });
  }, []);

  const handleChangeCurrency = useCallback((newCur: CurrencyCode) => {
    setStore((prev) => {
      if (prev.session) {
        updateLocalUser(prev.session.userId, (u) => ({
          ...u,
          preferredCurrency: newCur,
        }));
      }
      return { ...prev, currency: newCur, currencyUserSelected: true };
    });
  }, []);

  const handleChangeTheme = useCallback((newTheme: ThemeMode) => {
    setStore((prev) => {
      if (prev.session) {
        updateLocalUser(prev.session.userId, (u) => ({
          ...u,
          preferredTheme: newTheme,
        }));
      }
      return { ...prev, theme: newTheme };
    });
  }, []);

  const handleCycleTheme = useCallback(() => {
    setStore((prev) => {
      const next: ThemeMode =
        prev.theme === 'light' ? 'dark' : prev.theme === 'dark' ? 'system' : 'light';
      if (prev.session) {
        updateLocalUser(prev.session.userId, (u) => ({
          ...u,
          preferredTheme: next,
        }));
      }
      return { ...prev, theme: next };
    });
  }, []);

  const handleUpdateCookies = useCallback(
    (prefs: CookiePreferences) => {
      setStore((prev) => ({ ...prev, cookiePrefs: prefs }));
      showToast(lang === 'ar' ? 'تم حفظ تفضيلات الخصوصية' : 'Privacy preferences saved', 'info');
    },
    [lang, showToast]
  );

  const handleAuthenticated = useCallback(
    (session: AuthSession, user: LocalUserProfile) => {
      setStore((prev) => {
        const mergedBookmarks = Array.from(new Set([...prev.bookmarks, ...(user.bookmarks || [])]));
        updateLocalUser(user.id, (u) => ({ ...u, bookmarks: mergedBookmarks }));
        return {
          ...prev,
          session,
          bookmarks: mergedBookmarks,
          language: isLanguageCode(user.preferredLanguage) ? user.preferredLanguage : prev.language,
          currency: isCurrencyCode(user.preferredCurrency) ? user.preferredCurrency : prev.currency,
          theme: isThemeMode(user.preferredTheme) ? user.preferredTheme : prev.theme,
        };
      });
      showToast(`${s.dashboard}: ${session.name}`, 'success');
    },
    [s.dashboard, showToast]
  );

  const handleSignOut = useCallback(() => {
    setStore((prev) => ({ ...prev, session: null }));
    setActivePage('home');
    showToast(s.authSignOut, 'info');
  }, [s.authSignOut, showToast]);

  const handleToggleBookmark = useCallback(
    (id: string) => {
      setStore((prev) => {
        const exists = prev.bookmarks.includes(id);
        const nextBookmarks = exists
          ? prev.bookmarks.filter((b) => b !== id)
          : [id, ...prev.bookmarks];
        if (prev.session) {
          updateLocalUser(prev.session.userId, (u) => ({
            ...u,
            bookmarks: nextBookmarks,
          }));
        }
        showToast(exists ? s.bookmarkAdd : s.bookmarkSaved, 'info');
        return { ...prev, bookmarks: nextBookmarks };
      });
    },
    [s.bookmarkAdd, s.bookmarkSaved, showToast]
  );

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast(s.linkCopied, 'success');
    } catch {
      showToast(s.linkCopied, 'info');
    }
  }, [s.linkCopied, showToast]);

  const handleOpenStudio = useCallback((tab: StudioTab = 'generate') => {
    setStudioTab(tab);
    setStudioOpen(true);
  }, []);

  const handleUpdateSiteBaseUrl = useCallback((nextUrl: string) => {
    const safe = resolvePublicSiteBaseUrl(nextUrl);
    setStore((prev) => ({ ...prev, siteBaseUrl: safe }));
  }, []);

  const handleSelectComparison = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, activeComparisonId: id }));
  }, []);

  const handleDeleteComparison = useCallback((id: string) => {
    setStore((prev) => {
      if (prev.comparisons.length <= 1) return prev;
      const nextList = prev.comparisons.filter((c) => c.id !== id);
      const nextActive = prev.activeComparisonId === id ? nextList[0].id : prev.activeComparisonId;
      return {
        ...prev,
        comparisons: nextList,
        activeComparisonId: nextActive,
        bookmarks: prev.bookmarks.filter((b) => b !== id),
      };
    });
  }, []);

  const handleAffiliateClick = useCallback((product: Product, network: AffiliateNetwork) => {
    setStore((prev) => {
      if (prev.cookiePrefs.analytics === false) return prev;
      return {
        ...prev,
        clicks: incrementClickRecord(prev.clicks, product.id, network),
      };
    });
  }, []);

  const handleUpdateAffiliateLink = useCallback(
    (productId: string, network: AffiliateNetwork, url: string) => {
      setStore((prev) => {
        const existing = prev.affiliateLinks[productId] || {
          amazon: '',
          noon: '',
          aliexpress: '',
          saas: '',
        };
        return {
          ...prev,
          affiliateLinks: {
            ...prev.affiliateLinks,
            [productId]: {
              ...existing,
              [network]: url,
            },
          },
        };
      });
    },
    []
  );

  const handleSaveAffiliateLinks = useCallback(
    (updates: Record<string, NetworkLinks>) => {
      setStore((prev) => ({
        ...prev,
        affiliateLinks: {
          ...prev.affiliateLinks,
          ...updates,
        },
      }));
      showToast(lang === 'ar' ? 'تم حفظ روابط العمولة' : 'Affiliate links saved', 'success');
    },
    [lang, showToast]
  );

  const handleUpdateProductImage = useCallback(
    (productId: string, rawUrl: string) => {
      const safe = rawUrl.trim() ? sanitizeImageUrl(rawUrl) : '';
      setStore((prev) => ({
        ...prev,
        comparisons: prev.comparisons.map((comp) => ({
          ...comp,
          products: comp.products.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  manualImageUrl: safe || undefined,
                }
              : p
          ),
        })),
      }));
      showToast(
        lang === 'ar'
          ? safe
            ? 'تم تحديث صورة المنتج'
            : 'تمت إعادة ضبط صورة المنتج'
          : safe
            ? 'Product image updated'
            : 'Product image reset',
        'success'
      );
    },
    [lang, showToast]
  );

  const handleSaveProductImages = useCallback((updates: Record<string, string>) => {
    setStore((prev) => ({
      ...prev,
      comparisons: prev.comparisons.map((comp) => ({
        ...comp,
        products: comp.products.map((p) =>
          Object.prototype.hasOwnProperty.call(updates, p.id)
            ? {
                ...p,
                manualImageUrl: updates[p.id] ? sanitizeImageUrl(updates[p.id]) || undefined : undefined,
              }
            : p
        ),
      })),
    }));
  }, []);

  const handleResetClicks = useCallback(() => {
    setStore((prev) => ({ ...prev, clicks: {} }));
    showToast(s.resetClicks, 'info');
  }, [s.resetClicks, showToast]);

  const handleAddUseCase = useCallback((useCase: UseCasePage) => {
    setStore((prev) => ({
      ...prev,
      comparisons: prev.comparisons.map((comp) =>
        comp.id === prev.activeComparisonId
          ? { ...comp, useCases: [useCase, ...comp.useCases] }
          : comp
      ),
    }));
  }, []);

  const handleDeleteUseCase = useCallback((useCaseId: string) => {
    setStore((prev) => ({
      ...prev,
      comparisons: prev.comparisons.map((comp) =>
        comp.id === prev.activeComparisonId
          ? { ...comp, useCases: comp.useCases.filter((u) => u.id !== useCaseId) }
          : comp
      ),
    }));
  }, []);

  const pushCompareRoute = useCallback((slug: string) => {
    if (typeof window === 'undefined') return;
    const nextPath = buildComparePath(slug);
    if (window.location.pathname === nextPath) return;
    try {
      window.history.pushState(null, '', nextPath);
    } catch {
      window.location.hash = `#${nextPath}`;
    }
  }, []);

  const activateComparisonPage = useCallback((page: ComparisonPage, extraLinks?: Record<string, NetworkLinks>) => {
    setStore((prev) => {
      const existsIdx = prev.comparisons.findIndex(
        (c) => c.id === page.id || (page.generatedOnDemand && c.slug === page.slug)
      );
      const nextComparisons =
        existsIdx >= 0
          ? prev.comparisons.map((c, idx) => (idx === existsIdx ? page : c))
          : [page, ...prev.comparisons];
      return {
        ...prev,
        comparisons: nextComparisons,
        activeComparisonId: page.id,
        affiliateLinks: extraLinks ? { ...prev.affiliateLinks, ...extraLinks } : prev.affiliateLinks,
      };
    });
    setActivePage('comparison');
  }, []);

  const runOnDemandLookupOrGenerate = useCallback(
    async (
      rawQuery: string,
      explicitLang?: OutputLangOption,
      options?: { pushUrl?: boolean; forceRegenerate?: boolean }
    ) => {
      const cleanedQuery = rawQuery.trim();
      if (cleanedQuery.length < 2) return;
      const resolvedLang: LanguageCode =
        explicitLang && explicitLang !== 'auto' && isLanguageCode(explicitLang)
          ? explicitLang
          : detectQueryLanguage(cleanedQuery, storeRef.current.language);
      const slug = normalizeComparisonSlug(cleanedQuery);

      if (options?.pushUrl !== false) {
        pushCompareRoute(slug);
      }

      // Serve instantly from comparisons_cache if present (no AI call)
      if (!options?.forceRegenerate) {
        const cached = cacheRef.current[slug];
        if (cached) {
          setComparisonsCache((prev) => recordCacheHit(prev, slug));
          setOnDemandState({
            active: false,
            slug,
            query: cached.query,
            language: cached.language,
            loading: false,
            error: '',
          });
          activateComparisonPage(cached.page);
          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }
      }

      const reqId = ++activeRequestIdRef.current;
      setOnDemandState({
        active: true,
        slug,
        query: cleanedQuery,
        language: resolvedLang,
        loading: true,
        error: '',
      });
      setActivePage('comparison');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      const result = await requestOnDemandComparison({
        query: cleanedQuery,
        language: resolvedLang,
      });

      if (reqId !== activeRequestIdRef.current) return;

      if (!result.ok) {
        setOnDemandState({
          active: true,
          slug,
          query: cleanedQuery,
          language: resolvedLang,
          loading: false,
          error: result.error,
        });
        return;
      }

      const normalized = normalizeGeneratedComparison(result.data, cleanedQuery, resolvedLang);
      normalized.slug = slug;
      normalized.generatedOnDemand = true;
      normalized.sourceQuery = cleanedQuery;
      normalized.cachedAt = new Date().toISOString();
      const extractedLinks = extractAffiliateLinksFromGenerated(result.data, normalized);

      setComparisonsCache((prev) =>
        upsertCachedComparison(prev, {
          slug,
          query: cleanedQuery,
          language: resolvedLang,
          page: normalized,
        })
      );
      setOnDemandState({
        active: false,
        slug,
        query: cleanedQuery,
        language: resolvedLang,
        loading: false,
        error: '',
      });
      activateComparisonPage(normalized, extractedLinks);
      showToast(normalized.title, 'success');
    },
    [activateComparisonPage, pushCompareRoute, showToast]
  );

  // Sync initial /compare/<slug> URL & browser back/forward navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleCompareLocation = () => {
      const slug = readCompareSlugFromLocation(window.location.pathname, window.location.hash);
      if (!slug) return;
      const cached = cacheRef.current[slug];
      if (cached) {
        setComparisonsCache((prev) => recordCacheHit(prev, slug));
        setOnDemandState({
          active: false,
          slug,
          query: cached.query,
          language: cached.language,
          loading: false,
          error: '',
        });
        activateComparisonPage(cached.page);
        return;
      }
      const existing = storeRef.current.comparisons.find((c) => c.slug === slug);
      if (existing) {
        setOnDemandState({
          active: false,
          slug,
          query: existing.keyword,
          language: existing.articleLang || existing.language || storeRef.current.language,
          loading: false,
          error: '',
        });
        activateComparisonPage(existing);
        return;
      }
      const queryFromSlug = humanizeSlugToQuery(slug);
      void runOnDemandLookupOrGenerate(queryFromSlug, 'auto', { pushUrl: false });
    };

    handleCompareLocation();
    window.addEventListener('popstate', handleCompareLocation);
    window.addEventListener('hashchange', handleCompareLocation);
    return () => {
      window.removeEventListener('popstate', handleCompareLocation);
      window.removeEventListener('hashchange', handleCompareLocation);
    };
  }, [activateComparisonPage, runOnDemandLookupOrGenerate]);

  const handleOpenCachedSlug = useCallback(
    (slug: string) => {
      const cached = cacheRef.current[slug];
      if (!cached) return;
      pushCompareRoute(slug);
      setComparisonsCache((prev) => recordCacheHit(prev, slug));
      setOnDemandState({
        active: false,
        slug,
        query: cached.query,
        language: cached.language,
        loading: false,
        error: '',
      });
      activateComparisonPage(cached.page);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activateComparisonPage, pushCompareRoute]
  );

  const handleDeleteCachedSlug = useCallback((slug: string) => {
    setComparisonsCache((prev) => deleteCachedComparison(prev, slug));
  }, []);

  const handleClearCache = useCallback(() => {
    setComparisonsCache({});
  }, []);

  const handleExportCacheZip = useCallback(async () => {
    return downloadCachedSiteAsZip(
      cacheRef.current,
      storeRef.current.comparisons,
      storeRef.current.affiliateLinks,
      storeRef.current.siteBaseUrl
    );
  }, []);

  const handleDownloadCachedHtml = useCallback((entry: (typeof cachedEntries)[number]) => {
    downloadSingleCachedHtml(entry, storeRef.current.affiliateLinks, storeRef.current.siteBaseUrl);
  }, []);

  const handleGenerateSingle = useCallback(
    async (
      keyword: string,
      targetLang?: LanguageCode,
      manualLeadImageUrl?: string
    ): Promise<{ ok: boolean; error?: string; page?: ComparisonPage }> => {
      const useLang: LanguageCode =
        targetLang && isLanguageCode(targetLang) ? targetLang : storeRef.current.language;
      const result = await requestOnDemandComparison({
        query: keyword,
        language: useLang,
      });
      if (!result.ok) {
        return { ok: false, error: result.error };
      }
      const slug = normalizeComparisonSlug(keyword);
      const normalized = normalizeGeneratedComparison(result.data, keyword, useLang);
      normalized.slug = slug;
      normalized.generatedOnDemand = true;
      normalized.sourceQuery = keyword;
      normalized.cachedAt = new Date().toISOString();
      const safeLeadImg = sanitizeImageUrl(manualLeadImageUrl || '');
      if (safeLeadImg && normalized.products.length > 0) {
        normalized.products[0] = {
          ...normalized.products[0],
          manualImageUrl: safeLeadImg,
        };
        normalized.heroImageUrl = safeLeadImg;
      }
      const nextLinks = extractAffiliateLinksFromGenerated(result.data, normalized);
      setComparisonsCache((prev) =>
        upsertCachedComparison(prev, {
          slug,
          query: keyword,
          language: useLang,
          page: normalized,
        })
      );
      setStore((prev) => {
        if (prev.session) {
          updateLocalUser(prev.session.userId, (u) => ({
            ...u,
            generatedHistory: [normalized.id, ...(u.generatedHistory || [])],
          }));
        }
        return {
          ...prev,
          comparisons: [normalized, ...prev.comparisons.filter((c) => c.slug !== slug)],
          activeComparisonId: normalized.id,
          affiliateLinks: { ...prev.affiliateLinks, ...nextLinks },
        };
      });
      setOnDemandState({ active: false, slug, query: keyword, language: useLang, loading: false, error: '' });
      setActivePage('comparison');
      pushCompareRoute(slug);
      showToast(normalized.title, 'success');
      return { ok: true, page: normalized };
    },
    [pushCompareRoute, showToast]
  );

  const handleAddQueueItems = useCallback((keywords: string[], targetLang?: LanguageCode) => {
    const useLang =
      targetLang && isLanguageCode(targetLang) ? targetLang : storeRef.current.language;
    const newItems: QueueItem[] = keywords.map((kw, idx) => ({
      id: `q-${Date.now().toString(36)}-${idx}`,
      keyword: kw,
      lang: useLang,
      status: 'pending',
    }));
    setStore((prev) => ({
      ...prev,
      queue: [...prev.queue, ...newItems],
    }));
  }, []);

  const handleRemoveQueueItem = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      queue: prev.queue.filter((q) => q.id !== id),
    }));
  }, []);

  const handleClearDoneQueue = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      queue: prev.queue.filter((q) => q.status !== 'done'),
    }));
  }, []);

  const handleStopQueue = useCallback(() => {
    stopQueueRef.current = true;
    setQueueRunning(false);
  }, []);

  const handleRunQueue = useCallback(async () => {
    if (queueRunning) return;
    stopQueueRef.current = false;
    setQueueRunning(true);

    const targets = storeRef.current.queue.filter(
      (item) => item.status === 'pending' || item.status === 'error'
    );

    for (const item of targets) {
      if (stopQueueRef.current) break;

      setStore((prev) => ({
        ...prev,
        queue: prev.queue.map((q) =>
          q.id === item.id ? { ...q, status: 'generating', error: undefined } : q
        ),
      }));

      const result = await handleGenerateSingle(item.keyword, item.lang);

      setStore((prev) => ({
        ...prev,
        queue: prev.queue.map((q) =>
          q.id === item.id
            ? {
                ...q,
                status: result.ok ? 'done' : 'error',
                error: result.error,
                generatedPageId: result.page?.id,
              }
            : q
        ),
      }));
    }

    setQueueRunning(false);
  }, [queueRunning, handleGenerateSingle]);

  const handleExportJson = useCallback(() => {
    const payload = JSON.stringify(storeRef.current, null, 2);
    triggerFileDownload(
      `bestcompare-backup-${new Date().toISOString().slice(0, 10)}.json`,
      payload,
      'application/json;charset=utf-8'
    );
  }, []);

  const handleImportJson = useCallback(
    (raw: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(raw) as Partial<StoreState>;
        if (!parsed || !Array.isArray(parsed.comparisons) || parsed.comparisons.length === 0) {
          return {
            ok: false,
            message:
              storeRef.current.language === 'ar'
                ? 'ملف JSON غير صالح أو لا يحتوي على مقارنات.'
                : 'Invalid JSON file or missing comparisons array.',
          };
        }
        setStore((prev) => ({
          version: 2,
          comparisons: parsed.comparisons as ComparisonPage[],
          activeComparisonId:
            parsed.activeComparisonId || (parsed.comparisons as ComparisonPage[])[0].id,
          affiliateLinks:
            parsed.affiliateLinks && typeof parsed.affiliateLinks === 'object'
              ? parsed.affiliateLinks
              : prev.affiliateLinks,
          clicks: parsed.clicks && typeof parsed.clicks === 'object' ? parsed.clicks : prev.clicks,
          queue: Array.isArray(parsed.queue) ? parsed.queue : prev.queue,
          language: isLanguageCode(parsed.language) ? parsed.language : prev.language,
          currency: isCurrencyCode(parsed.currency) ? parsed.currency : prev.currency,
          currencyUserSelected:
            typeof parsed.currencyUserSelected === 'boolean'
              ? parsed.currencyUserSelected
              : prev.currencyUserSelected,
          theme: isThemeMode(parsed.theme) ? parsed.theme : prev.theme,
          cookiePrefs:
            parsed.cookiePrefs && typeof parsed.cookiePrefs === 'object'
              ? {
                  consented: Boolean(parsed.cookiePrefs.consented),
                  essential: true,
                  analytics: parsed.cookiePrefs.analytics !== false,
                  preferences: parsed.cookiePrefs.preferences !== false,
                  updatedAt: String(parsed.cookiePrefs.updatedAt || ''),
                }
              : prev.cookiePrefs,
          bookmarks: Array.isArray(parsed.bookmarks)
            ? parsed.bookmarks.map(String)
            : prev.bookmarks,
          session: prev.session,
          siteBaseUrl: resolvePublicSiteBaseUrl(
            typeof parsed.siteBaseUrl === 'string' ? parsed.siteBaseUrl : prev.siteBaseUrl
          ),
        }));
        return {
          ok: true,
          message:
            storeRef.current.language === 'ar'
              ? `تم استيراد ${parsed.comparisons.length} مقارنة بنجاح.`
              : `Imported ${parsed.comparisons.length} comparison(s) successfully.`,
        };
      } catch {
        return {
          ok: false,
          message:
            storeRef.current.language === 'ar'
              ? 'تعذر تحليل ملف JSON.'
              : 'Could not parse JSON file.',
        };
      }
    },
    []
  );

  const isCurrentBookmarked = store.bookmarks.includes(activeComparison.id);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#071120] text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        lang={lang}
        theme={store.theme}
        session={store.session}
        activePage={activePage}
        onDemandLoading={onDemandState.loading}
        onSubmitQuery={(q, outLang) => void runOnDemandLookupOrGenerate(q, outLang)}
        onNavigate={handleNavigate}
        onChangeLanguage={handleChangeLanguage}
        onCycleTheme={handleCycleTheme}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenStudio={() => handleOpenStudio('generate')}
      />

      <main className="flex-1">
        {onDemandState.active && (onDemandState.loading || onDemandState.error) ? (
          <OnDemandView
            uiLang={lang}
            articleLang={onDemandState.language}
            query={onDemandState.query}
            loading={onDemandState.loading}
            error={onDemandState.error}
            onRetry={() =>
              void runOnDemandLookupOrGenerate(onDemandState.query, onDemandState.language, {
                forceRegenerate: true,
              })
            }
            onBackHome={() => handleNavigate('home')}
          />
        ) : (
          <>
        {activePage === 'home' && (
          <HomeView
            lang={lang}
            currency={store.currency}
            currencyUserSelected={Boolean(store.currencyUserSelected)}
            page={activeComparison}
            comparisons={store.comparisons}
            affiliateLinks={store.affiliateLinks}
            isBookmarked={isCurrentBookmarked}
            onDemandLoading={onDemandState.loading}
            onSubmitQuery={(q, outLang) => void runOnDemandLookupOrGenerate(q, outLang)}
            onToggleBookmark={handleToggleBookmark}
            onNavigate={handleNavigate}
            onSelectComparison={handleSelectComparison}
            onAffiliateClick={handleAffiliateClick}
            onOpenStudio={() => handleOpenStudio('generate')}
          />
        )}

        {activePage === 'comparison' && (
          <ComparisonView
            lang={lang}
            currency={store.currency}
            currencyUserSelected={Boolean(store.currencyUserSelected)}
            page={activeComparison}
            comparisons={store.comparisons}
            affiliateLinks={store.affiliateLinks}
            clicks={store.clicks}
            isBookmarked={isCurrentBookmarked}
            onToggleBookmark={handleToggleBookmark}
            onCopyLink={handleCopyLink}
            onSelectComparison={handleSelectComparison}
            onNavigate={handleNavigate}
            onAffiliateClick={handleAffiliateClick}
            onUpdateProductImage={handleUpdateProductImage}
            isAdminUnlocked={adminUnlocked}
          />
        )}

        {activePage === 'use-cases' && (
          <UseCasesView
            lang={lang}
            page={activeComparison}
            affiliateLinks={store.affiliateLinks}
            onNavigate={handleNavigate}
            onAffiliateClick={handleAffiliateClick}
            onAddUseCase={handleAddUseCase}
            onDeleteUseCase={handleDeleteUseCase}
          />
        )}

        {activePage === 'guide' && (
          <BuyingGuideView lang={lang} page={activeComparison} onNavigate={handleNavigate} />
        )}

        {activePage === 'settings' && (
          <SettingsView
            lang={lang}
            currency={store.currency}
            theme={store.theme}
            cookiePrefs={store.cookiePrefs}
            onChangeLang={handleChangeLanguage}
            onChangeCurrency={handleChangeCurrency}
            onChangeTheme={handleChangeTheme}
            onUpdateCookies={handleUpdateCookies}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'dashboard' && (
          <DashboardView
            lang={lang}
            session={store.session}
            comparisons={store.comparisons}
            bookmarks={store.bookmarks}
            generatedHistoryIds={signedInUser?.generatedHistory || []}
            onNavigate={handleNavigate}
            onOpenAuth={() => setAuthOpen(true)}
            onSignOut={handleSignOut}
            onSelectComparison={handleSelectComparison}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {activePage === 'about' && <AboutView lang={lang} onNavigate={handleNavigate} />}

        {activePage === 'methodology' && (
          <MethodologyView lang={lang} onNavigate={handleNavigate} />
        )}

        {activePage === 'privacy' && <PrivacyView lang={lang} onNavigate={handleNavigate} />}

        {activePage === 'terms' && <TermsView lang={lang} onNavigate={handleNavigate} />}

        {activePage === 'disclosure' && (
          <DisclosureView lang={lang} onNavigate={handleNavigate} />
        )}

        {activePage === 'disclaimer' && (
          <DisclaimerView lang={lang} onNavigate={handleNavigate} />
        )}

        {activePage === 'accessibility' && (
          <AccessibilityView lang={lang} onNavigate={handleNavigate} />
        )}

        {activePage === 'contact' && (
          <ContactView
            lang={lang}
            onNavigate={handleNavigate}
            onContactSent={() => showToast(s.contactSent, 'success')}
          />
        )}

        {activePage === 'sitemap' && (
          <SitemapView
            lang={lang}
            comparisons={store.comparisons}
            onNavigate={handleNavigate}
            onSelectComparison={handleSelectComparison}
          />
        )}
          </>
        )}
      </main>

      <Footer
        lang={lang}
        comparisons={store.comparisons}
        activeComparisonId={activeComparison.id}
        onNavigate={handleNavigate}
        onSelectComparison={handleSelectComparison}
        onRequestAdmin={() => setAdminPanelOpen(true)}
      />

      <AdminPanel
        open={adminPanelOpen}
        unlocked={adminUnlocked}
        onUnlock={() => setAdminUnlocked(true)}
        onLock={() => setAdminUnlocked(false)}
        onClose={() => {
          setAdminPanelOpen(false);
          if (typeof window !== 'undefined' && window.location.hash.toLowerCase() === '#admin') {
            window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
          }
        }}
        lang={lang}
        siteBaseUrl={publicSiteBaseUrl}
        onUpdateSiteBaseUrl={handleUpdateSiteBaseUrl}
        comparisons={store.comparisons}
        activeComparison={activeComparison}
        affiliateLinks={store.affiliateLinks}
        clicks={store.clicks}
        queue={store.queue}
        queueRunning={queueRunning}
        onSelectComparison={handleSelectComparison}
        onDeleteComparison={handleDeleteComparison}
        onGenerateSingle={handleGenerateSingle}
        onAddQueueItems={handleAddQueueItems}
        onRemoveQueueItem={handleRemoveQueueItem}
        onClearDoneQueue={handleClearDoneQueue}
        onRunQueue={handleRunQueue}
        onStopQueue={handleStopQueue}
        onSaveAffiliateLinks={handleSaveAffiliateLinks}
        onSaveProductImages={handleSaveProductImages}
        onResetClicks={handleResetClicks}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        cachedEntries={cachedEntries}
        onOpenCachedSlug={handleOpenCachedSlug}
        onDeleteCachedSlug={handleDeleteCachedSlug}
        onClearCache={handleClearCache}
        onExportCacheZip={handleExportCacheZip}
        onDownloadCachedHtml={handleDownloadCachedHtml}
      />

      <StudioDrawer
        open={studioOpen}
        activeTab={studioTab}
        onTabChange={setStudioTab}
        onClose={() => setStudioOpen(false)}
        lang={lang}
        comparisons={store.comparisons}
        activeComparison={activeComparison}
        affiliateLinks={store.affiliateLinks}
        clicks={store.clicks}
        queue={store.queue}
        queueRunning={queueRunning}
        onSelectComparison={handleSelectComparison}
        onDeleteComparison={handleDeleteComparison}
        onGenerateSingle={handleGenerateSingle}
        onAddQueueItems={handleAddQueueItems}
        onRemoveQueueItem={handleRemoveQueueItem}
        onClearDoneQueue={handleClearDoneQueue}
        onRunQueue={handleRunQueue}
        onStopQueue={handleStopQueue}
        onUpdateAffiliateLink={handleUpdateAffiliateLink}
        onResetClicks={handleResetClicks}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        isAdminUnlocked={adminUnlocked}
        siteBaseUrl={publicSiteBaseUrl}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        lang={lang}
        currency={store.currency}
        theme={store.theme}
        onAuthenticated={handleAuthenticated}
      />

      <CookieBanner lang={lang} prefs={store.cookiePrefs} onUpdate={handleUpdateCookies} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
