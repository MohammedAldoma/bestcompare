import { formatLocalizedCurrency, type CurrencyCode, type LanguageCode } from '../i18n/languages';

interface PriceDisplayProps {
  usdAmount: number;
  currency: CurrencyCode;
  lang: LanguageCode;
  articleLang?: LanguageCode;
  currencyUserSelected?: boolean;
  fallbackText?: string;
  className?: string;
}

export function PriceDisplay({
  usdAmount,
  currency,
  lang,
  articleLang,
  currencyUserSelected = false,
  fallbackText,
  className = '',
}: PriceDisplayProps) {
  // Show USD ($249) by default for English/global articles unless user explicitly selected a currency in Settings.
  const effectiveCurrency: CurrencyCode = currencyUserSelected
    ? currency
    : articleLang && articleLang !== 'ar'
      ? 'USD'
      : currency;
  const effectiveLocale: LanguageCode =
    !currencyUserSelected && articleLang && articleLang !== 'ar'
      ? 'en'
      : lang;

  const formatted =
    Number.isFinite(usdAmount) && usdAmount > 0
      ? formatLocalizedCurrency(usdAmount, effectiveCurrency, effectiveLocale)
      : fallbackText || '$99';

  return (
    <span dir="ltr" className={`inline-block font-data tabular-nums whitespace-nowrap ${className}`}>
      {formatted}
    </span>
  );
}
