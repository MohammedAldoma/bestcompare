import { INITIAL_AFFILIATE_LINKS, SEED_COMPARISON, SEED_COMPARISON_ID } from '../data/seedData';
import { isCurrencyCode, isLanguageCode } from '../i18n/languages';
import type { CookiePreferences, StoreState, ThemeMode } from '../types/comparison';
import { DEFAULT_SITE_BASE_URL, resolvePublicSiteBaseUrl } from './siteUrl';

const STORAGE_KEY = 'bestcompare_state_v1';

export const DEFAULT_COOKIE_PREFS: CookiePreferences = {
  consented: false,
  essential: true,
  analytics: true,
  preferences: true,
  updatedAt: '',
};

export function isThemeMode(val: unknown): val is ThemeMode {
  return val === 'light' || val === 'dark' || val === 'system';
}

export function getDefaultState(): StoreState {
  return {
    version: 2,
    comparisons: [SEED_COMPARISON],
    activeComparisonId: SEED_COMPARISON_ID,
    affiliateLinks: { ...INITIAL_AFFILIATE_LINKS },
    clicks: {},
    queue: [],
    language: 'en',
    currency: 'USD',
    currencyUserSelected: false,
    theme: 'system',
    cookiePrefs: { ...DEFAULT_COOKIE_PREFS },
    bookmarks: [],
    session: null,
    siteBaseUrl: DEFAULT_SITE_BASE_URL,
  };
}

export function loadStoreState(): StoreState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    if (!parsed || !Array.isArray(parsed.comparisons) || parsed.comparisons.length === 0) {
      return getDefaultState();
    }
    const activeExists = parsed.comparisons.some((c) => c.id === parsed.activeComparisonId);
    const cookiePrefs: CookiePreferences =
      parsed.cookiePrefs && typeof parsed.cookiePrefs === 'object'
        ? {
            consented: Boolean(parsed.cookiePrefs.consented),
            essential: true,
            analytics: parsed.cookiePrefs.analytics !== false,
            preferences: parsed.cookiePrefs.preferences !== false,
            updatedAt: String(parsed.cookiePrefs.updatedAt || ''),
          }
        : { ...DEFAULT_COOKIE_PREFS };

    return {
      version: 2,
      comparisons: parsed.comparisons,
      activeComparisonId: activeExists ? (parsed.activeComparisonId as string) : parsed.comparisons[0].id,
      affiliateLinks:
        parsed.affiliateLinks && typeof parsed.affiliateLinks === 'object'
          ? { ...INITIAL_AFFILIATE_LINKS, ...parsed.affiliateLinks }
          : { ...INITIAL_AFFILIATE_LINKS },
      clicks: parsed.clicks && typeof parsed.clicks === 'object' ? parsed.clicks : {},
      queue: Array.isArray(parsed.queue) ? parsed.queue : [],
      language: isLanguageCode(parsed.language) ? parsed.language : 'en',
      currency: isCurrencyCode(parsed.currency) ? parsed.currency : 'USD',
      currencyUserSelected: Boolean(parsed.currencyUserSelected),
      theme: isThemeMode(parsed.theme) ? parsed.theme : 'system',
      cookiePrefs,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.map(String) : [],
      session:
        parsed.session && typeof parsed.session === 'object' && parsed.session.userId
          ? parsed.session
          : null,
      siteBaseUrl: resolvePublicSiteBaseUrl(
        typeof parsed.siteBaseUrl === 'string' ? parsed.siteBaseUrl : undefined
      ),
    };
  } catch {
    return getDefaultState();
  }
}

export function saveStoreState(state: StoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully ignore storage quota errors
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', isDark);
}
