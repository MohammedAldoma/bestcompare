export type LanguageCode =
  | 'en'
  | 'ar'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'hi'
  | 'it'
  | 'tr';

export type CurrencyCode =
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'SAR'
  | 'EGP'
  | 'AED'
  | 'BRL'
  | 'RUB'
  | 'CNY'
  | 'JPY'
  | 'INR'
  | 'TRY';

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  intlLocale: string;
  ogLocale: string;
  defaultCurrency: CurrencyCode;
  shortLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', intlLocale: 'en-US', ogLocale: 'en_US', defaultCurrency: 'USD', shortLabel: 'EN' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', intlLocale: 'ar-SA', ogLocale: 'ar_SA', defaultCurrency: 'SAR', shortLabel: 'AR' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', intlLocale: 'es-ES', ogLocale: 'es_ES', defaultCurrency: 'EUR', shortLabel: 'ES' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', intlLocale: 'fr-FR', ogLocale: 'fr_FR', defaultCurrency: 'EUR', shortLabel: 'FR' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', intlLocale: 'de-DE', ogLocale: 'de_DE', defaultCurrency: 'EUR', shortLabel: 'DE' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr', intlLocale: 'pt-BR', ogLocale: 'pt_BR', defaultCurrency: 'BRL', shortLabel: 'PT' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr', intlLocale: 'ru-RU', ogLocale: 'ru_RU', defaultCurrency: 'RUB', shortLabel: 'RU' },
  { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr', intlLocale: 'zh-CN', ogLocale: 'zh_CN', defaultCurrency: 'CNY', shortLabel: 'ZH' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr', intlLocale: 'ja-JP', ogLocale: 'ja_JP', defaultCurrency: 'JPY', shortLabel: 'JA' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', intlLocale: 'hi-IN', ogLocale: 'hi_IN', defaultCurrency: 'INR', shortLabel: 'HI' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', dir: 'ltr', intlLocale: 'it-IT', ogLocale: 'it_IT', defaultCurrency: 'EUR', shortLabel: 'IT' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', dir: 'ltr', intlLocale: 'tr-TR', ogLocale: 'tr_TR', defaultCurrency: 'TRY', shortLabel: 'TR' },
];

export const LANGUAGE_MAP: Record<LanguageCode, LanguageMeta> = SUPPORTED_LANGUAGES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<LanguageCode, LanguageMeta>
);

export const CURRENCY_RATES_FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  SAR: 3.75,
  EGP: 49.5,
  AED: 3.67,
  BRL: 5.75,
  RUB: 96,
  CNY: 7.25,
  JPY: 152,
  INR: 84.5,
  TRY: 35.2,
};

export const SUPPORTED_CURRENCIES: CurrencyCode[] = [
  'USD',
  'EUR',
  'GBP',
  'SAR',
  'EGP',
  'AED',
  'BRL',
  'RUB',
  'CNY',
  'JPY',
  'INR',
  'TRY',
];

export function isLanguageCode(val: unknown): val is LanguageCode {
  return typeof val === 'string' && val in LANGUAGE_MAP;
}

export function isCurrencyCode(val: unknown): val is CurrencyCode {
  return typeof val === 'string' && val in CURRENCY_RATES_FROM_USD;
}

export function getLanguageMeta(code: LanguageCode): LanguageMeta {
  return LANGUAGE_MAP[code] || LANGUAGE_MAP.en;
}

export function formatLocalizedCurrency(
  usdAmount: number,
  currency: CurrencyCode,
  lang: LanguageCode
): string {
  const rate = CURRENCY_RATES_FROM_USD[currency] || 1;
  const converted = Math.round(usdAmount * rate);
  const locale = getLanguageMeta(lang).intlLocale;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(converted);
  } catch {
    return `${currency} ${converted}`;
  }
}

export function formatLocalizedNumber(value: number, lang: LanguageCode): string {
  const locale = getLanguageMeta(lang).intlLocale;
  try {
    return new Intl.NumberFormat(locale).format(value);
  } catch {
    return String(value);
  }
}

export function formatLocalizedDate(isoDate: string, lang: LanguageCode): string {
  const locale = getLanguageMeta(lang).intlLocale;
  try {
    const dt = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate);
    if (Number.isNaN(dt.getTime())) return isoDate;
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(dt);
  } catch {
    return isoDate;
  }
}
