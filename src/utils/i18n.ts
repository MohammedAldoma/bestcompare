import { getUiStrings } from '../i18n/translations';
import type { AffiliateNetwork, Language, PageId } from '../types/comparison';

export const NETWORK_LABELS: Record<AffiliateNetwork, { ar: string; en: string }> = {
  amazon: { ar: 'أمازون', en: 'Amazon' },
  noon: { ar: 'نون', en: 'Noon' },
  aliexpress: { ar: 'علي إكسبريس', en: 'AliExpress' },
  saas: { ar: 'مباشر / SaaS', en: 'Direct / SaaS' },
};

export function getNetworkLabel(net: AffiliateNetwork, lang: Language): string {
  return lang === 'ar' ? NETWORK_LABELS[net].ar : NETWORK_LABELS[net].en;
}

export function getPrimaryNav(lang: Language): Array<{ id: PageId; label: string }> {
  const s = getUiStrings(lang);
  return [
    { id: 'home', label: s.navHome },
    { id: 'comparison', label: s.navTop5 },
    { id: 'use-cases', label: s.navUseCases },
    { id: 'guide', label: s.navGuide },
    { id: 'settings', label: s.navSettings },
  ];
}

export function getLegalFooterNav(lang: Language): Array<{ id: PageId; label: string }> {
  const s = getUiStrings(lang);
  return [
    { id: 'about', label: s.footerAbout },
    { id: 'methodology', label: s.footerMethodology },
    { id: 'privacy', label: s.footerPrivacy },
    { id: 'terms', label: s.footerTerms },
    { id: 'disclosure', label: s.footerDisclosure },
    { id: 'disclaimer', label: s.footerDisclaimer },
    { id: 'accessibility', label: s.footerAccessibility },
    { id: 'contact', label: s.footerContact },
    { id: 'sitemap', label: lang === 'ar' ? 'خريطة الموقع' : 'Sitemap' },
  ];
}
