import type { CurrencyCode, LanguageCode } from '../i18n/languages';

export type Language = LanguageCode;

export type ThemeMode = 'light' | 'dark' | 'system';

export type PageId =
  | 'home'
  | 'comparison'
  | 'use-cases'
  | 'guide'
  | 'settings'
  | 'dashboard'
  | 'about'
  | 'methodology'
  | 'privacy'
  | 'terms'
  | 'disclosure'
  | 'disclaimer'
  | 'accessibility'
  | 'contact'
  | 'sitemap';

export type AffiliateNetwork = 'amazon' | 'noon' | 'aliexpress' | 'saas';

export interface NetworkLinks {
  amazon: string;
  noon: string;
  aliexpress: string;
  saas: string;
}

export interface ComparisonColumn {
  key: string;
  label: string;
  labelEn?: string;
}

export interface ProductSpec {
  key: string;
  value: string;
  valueEn?: string;
}

export interface Product {
  id: string;
  rank: number;
  name: string;
  brand: string;
  awardLabel: string;
  awardLabelEn?: string;
  priceDisplay: string;
  priceDisplayEn?: string;
  priceNumeric: number;
  currency: string;
  rating: number;
  reviewCount: number;
  bestFor: string;
  bestForEn?: string;
  shortReview: string;
  shortReviewEn?: string;
  pros: string[];
  prosEn?: string[];
  cons: string[];
  consEn?: string[];
  specs: ProductSpec[];
  imageUrl?: string;
  manualImageUrl?: string;
  imageQuery?: string;
  affiliatePlaceholder: string;
  defaultNetwork?: AffiliateNetwork;
}

export interface FaqItem {
  question: string;
  questionEn?: string;
  answer: string;
  answerEn?: string;
}

export interface BuyingMistake {
  title: string;
  titleEn?: string;
  detail: string;
  detailEn?: string;
  tip: string;
  tipEn?: string;
}

export interface BuyingGuide {
  title: string;
  titleEn?: string;
  intro: string;
  introEn?: string;
  mistakes: BuyingMistake[];
  checklist: string[];
  checklistEn?: string[];
}

export type UseCaseType = 'budget' | 'vs' | 'scenario';

export interface UseCasePage {
  id: string;
  type: UseCaseType;
  title: string;
  titleEn?: string;
  summary: string;
  summaryEn?: string;
  verdict: string;
  verdictEn?: string;
  recommendedRank: number;
  vsSecondRank: number;
  bullets: string[];
  bulletsEn?: string[];
  createdAt: string;
}

export interface ComparisonPage {
  id: string;
  slug: string;
  keyword: string;
  language: Language;
  articleLang?: Language;
  isSeed?: boolean;
  title: string;
  titleEn?: string;
  shortCategory: string;
  shortCategoryEn?: string;
  metaTitle: string;
  metaTitleEn?: string;
  metaDescription: string;
  metaDescriptionEn?: string;
  heroSummary: string;
  heroSummaryEn?: string;
  badgeLabel: string;
  badgeLabelEn?: string;
  heroImageUrl?: string;
  conclusion?: string;
  conclusionEn?: string;
  generatedOnDemand?: boolean;
  cachedAt?: string;
  sourceQuery?: string;
  updatedAt: string;
  comparisonColumns: ComparisonColumn[];
  products: Product[];
  faqs: FaqItem[];
  buyingGuide: BuyingGuide;
  useCases: UseCasePage[];
}

export interface ClickRecord {
  total: number;
  byNetwork: Record<AffiliateNetwork, number>;
  lastClickedAt: string;
}

export type QueueStatus = 'pending' | 'generating' | 'done' | 'error';

export interface QueueItem {
  id: string;
  keyword: string;
  lang: Language;
  status: QueueStatus;
  error?: string;
  generatedPageId?: string;
}

export interface CookiePreferences {
  consented: boolean;
  essential: true;
  analytics: boolean;
  preferences: boolean;
  updatedAt: string;
}

export interface LocalUserProfile {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  bookmarks: string[];
  generatedHistory: string[];
  preferredLanguage: LanguageCode;
  preferredCurrency: CurrencyCode;
  preferredTheme: ThemeMode;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  signedInAt: string;
}

export interface StoreState {
  version: number;
  comparisons: ComparisonPage[];
  activeComparisonId: string;
  affiliateLinks: Record<string, NetworkLinks>;
  clicks: Record<string, ClickRecord>;
  queue: QueueItem[];
  language: LanguageCode;
  currency: CurrencyCode;
  currencyUserSelected?: boolean;
  theme: ThemeMode;
  cookiePrefs: CookiePreferences;
  bookmarks: string[];
  session: AuthSession | null;
  siteBaseUrl?: string;
}

export function getTextDir(lang: string): 'rtl' | 'ltr' {
  return lang === 'ar' || lang === 'he' ? 'rtl' : 'ltr';
}

export function getEffectiveArticleLang(page: ComparisonPage, uiLang: Language): Language {
  // Seed comparison contains both Arabic and English copy so it adapts to UI language
  if (page.isSeed) {
    return uiLang === 'ar' ? 'ar' : 'en';
  }
  return page.articleLang || page.language || 'en';
}

export function pickText(lang: Language, ar?: string, en?: string): string {
  // For seed content carrying both ar and en fields: use ar for Arabic, en for English & other global UI languages
  if (lang === 'ar') {
    return ar || en || '';
  }
  return en || ar || '';
}

export function pickList(lang: Language, ar?: string[], en?: string[]): string[] {
  if (lang === 'ar') {
    return Array.isArray(ar) && ar.length > 0 ? ar : Array.isArray(en) ? en : [];
  }
  return Array.isArray(en) && en.length > 0 ? en : Array.isArray(ar) ? ar : [];
}
