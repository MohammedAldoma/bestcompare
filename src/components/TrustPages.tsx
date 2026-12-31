import { useState } from 'react';
import { CheckCircle2, Mail } from 'lucide-react';
import { getUiStrings } from '../i18n/translations';
import type { ComparisonPage, Language, PageId } from '../types/comparison';
import { getEffectiveArticleLang, getTextDir, pickText } from '../types/comparison';
import { getLegalFooterNav, getPrimaryNav } from '../utils/i18n';
import { Breadcrumbs } from './Breadcrumbs';

interface TrustPageProps {
  lang: Language;
  onNavigate?: (pageId: PageId) => void;
  onContactSent?: () => void;
}

function LegalShell({
  lang,
  pageTitle,
  kicker,
  onNavigate,
  children,
}: {
  lang: Language;
  pageTitle: string;
  kicker: string;
  onNavigate?: (pageId: PageId) => void;
  children: React.ReactNode;
}) {
  const s = getUiStrings(lang);
  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      {onNavigate && (
        <Breadcrumbs
          lang={lang}
          items={[{ label: s.navHome, pageId: 'home' }, { label: pageTitle }]}
          onNavigate={onNavigate}
        />
      )}
      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <p className="text-xs font-semibold text-[#1d4ed8] dark:text-blue-400">{kicker}</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0b1b3a] dark:text-white leading-tight">
          {pageTitle}
        </h1>
      </header>
      <div className="space-y-5 text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
        {children}
      </div>
    </div>
  );
}

export function AboutView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  return (
    <LegalShell lang={lang} pageTitle={s.footerAbout} kicker={s.brand} onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'تأسس "أفضل مقارنة | BestCompare" لتقديم مقارنات عالمية سريعة وموثوقة باللغات الأساسية الـ12، بهدف مساعدة المستهلكين على تجاوز الإعلانات المضللة واختيار المنتج الأنسب لاحتياجاتهم وميزانيتهم.'
          : 'BestCompare is an independent global comparison platform built to turn overwhelming spec sheets into clear, balanced shortlists across 12 languages.'}
      </p>
      <p>
        {isAr
          ? 'نركز على الوضوح الكامل: إظهار أبرز المميزات بجانب العيوب الحقيقية، مع جداول مقارنة متجاوبة وتوصيات عملية لكل فئة سعرية.'
          : 'Every review focuses on practical value: side-by-side specifications, honest trade-offs, and clear recommendations for different budgets and use cases.'}
      </p>
    </LegalShell>
  );
}

export function MethodologyView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  const weights = [
    { label: isAr ? 'الأداء الفعلي والثبات العملي' : 'Real-World Performance & Reliability', pct: '35%' },
    { label: isAr ? 'جودة الخامات والمتانة طويلة المدى' : 'Build Quality & Long-Term Durability', pct: '25%' },
    { label: isAr ? 'القيمة مقابل السعر' : 'Value for Money', pct: '20%' },
    { label: isAr ? 'سهولة الاستخدام والدعم والضمان' : 'Ease of Use, Support & Warranty', pct: '20%' },
  ];

  return (
    <LegalShell lang={lang} pageTitle={s.footerMethodology} kicker={s.trustIndependent} onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'لا نقبل مدفوعات من الشركات المصنعة مقابل رفع ترتيب أي منتج أو إخفاء عيوبه. تعتمد جميع القوائم على معايير وأوزان معلنة وشفافة.'
          : 'Brands cannot pay for higher rankings or remove negative points. Every comparison follows the standardized evaluation weights below.'}
      </p>
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
        {weights.map((w, i) => (
          <div key={i} className="px-5 py-4 flex items-center justify-between gap-4">
            <span className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-100">
              {w.label}
            </span>
            <span className="font-data text-base font-bold text-[#0b1b3a] dark:text-blue-400">{w.pct}</span>
          </div>
        ))}
      </div>
    </LegalShell>
  );
}

export function PrivacyView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  return (
    <LegalShell lang={lang} pageTitle={s.footerPrivacy} kicker="GDPR / CCPA" onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'يحترم BestCompare خصوصيتك ويتبع مبادئ تقليل البيانات المتوافقة مع لوائح GDPR وCCPA. لا نطلب أي حساب أو بطاقة بنكية أو بيانات شخصية لتصفح المقارنات.'
          : 'BestCompare follows privacy-by-design principles aligned with GDPR and CCPA. No personal profile, payment data, or tracking cookies are required to browse comparisons.'}
      </p>
      <h2 className="text-lg font-bold text-[#0b1b3a] dark:text-white pt-2">
        {isAr ? 'البيانات المخزنة محلياً في متصفحك' : 'Local Browser Storage'}
      </h2>
      <p>
        {isAr
          ? 'تُحفظ تفضيلات اللغة والعملة والمظهر والمفضلة وإحصائيات النقرات الاختيارية محلياً في LocalStorage فقط. يمكنك تعديل موافقتك في أي وقت من صفحة الإعدادات.'
          : 'Language, currency, theme mode, bookmarks, and optional click analytics are saved strictly in your browser LocalStorage. You can opt out or reset them anytime from Settings.'}
      </p>
      <h2 className="text-lg font-bold text-[#0b1b3a] dark:text-white pt-2">
        {isAr ? 'حقوق المستخدم' : 'Your Privacy Rights'}
      </h2>
      <p>
        {isAr
          ? 'يمكنك تصدير جميع بياناتك بصيغة JSON أو حذفها كلياً عبر مسح بيانات المتصفح في أي لحظة.'
          : 'You retain full control to access, export (JSON), or delete all locally stored data at any time by clearing browser storage or updating cookie preferences.'}
      </p>
    </LegalShell>
  );
}

export function TermsView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  return (
    <LegalShell lang={lang} pageTitle={s.footerTerms} kicker={s.brand} onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'باستخدامك لموقع BestCompare، فإنك توافق على أن المحتوى مخصص لأغراض المقارنة والمعلومات العامة فقط ولا يشكّل ضماناً تجارياً مباشراً لمنتجات الأطراف الثالثة.'
          : 'By accessing BestCompare, you agree that all reviews, tables, and buying guides are provided for general informational comparison purposes and do not represent a direct seller warranty.'}
      </p>
      <p>
        {isAr
          ? 'تخضع عمليات الشراء والشحن والإرجاع للشروط الخاصة بالمتجر الخارجي الذي تختار الشراء منه.'
          : 'Purchases, shipping, taxes, warranties, and returns are governed exclusively by the terms of the third-party merchant you select.'}
      </p>
    </LegalShell>
  );
}

export function DisclosureView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  return (
    <LegalShell lang={lang} pageTitle={s.footerDisclosure} kicker={s.trustIndependent} onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'يشارك BestCompare في برامج تسويق بالعمولة موثوقة مثل Amazon Associates وNoon وAliExpress وبرامج SaaS المباشرة. عند النقر على روابط "شاهد السعر / اشترِ الآن" قد نحصل على عمولة صغيرة دون أي تكلفة إضافية عليك.'
          : 'BestCompare participates in affiliate programs including Amazon Associates, Noon, AliExpress, and direct SaaS partner programs. When you click outbound "Check Price / Buy Now" links, we may earn a small commission at zero extra cost to you.'}
      </p>
      <p>
        {isAr
          ? 'تحمل جميع روابط العمولة وسم rel="nofollow sponsored" التزاماً بمعايير الشفافية ومحركات البحث.'
          : 'All outbound affiliate links include the rel="nofollow sponsored" attribute in compliance with search engine transparency guidelines.'}
      </p>
    </LegalShell>
  );
}

export function DisclaimerView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  return (
    <LegalShell lang={lang} pageTitle={s.footerDisclaimer} kicker="Accuracy Notice" onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'الأسعار وتحويلات العملات والمواصفات المعروضة هي قيم تقريبية لعام 2026 وقد تتغير لدى المتاجر حسب العروض والمخزون والمنطقة الجغرافية.'
          : 'Displayed prices, currency conversions, ratings, and specifications are approximate 2026 estimates and may change across retailers depending on region, stock, and promotions.'}
      </p>
      <p>
        {isAr
          ? 'يرجى التحقق دائماً من السعر النهائي والمواصفات الرسمية على صفحة المتجر قبل إتمام الشراء.'
          : 'Always confirm the final checkout price, shipping terms, and official product specifications on the merchant website before purchasing.'}
      </p>
    </LegalShell>
  );
}

export function AccessibilityView({ lang, onNavigate }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  return (
    <LegalShell lang={lang} pageTitle={s.footerAccessibility} kicker="WCAG AA" onNavigate={onNavigate}>
      <p>
        {isAr
          ? 'نلتزم بجعل منصة BestCompare سهلة الوصول لجميع المستخدمين عبر التباين اللوني المتوافق مع WCAG AA، والتنقل بلوحة المفاتيح، وتنسيق RTL/LTR السليم، واحترام تفضيل تقليل الحركة.'
          : 'We strive to keep BestCompare accessible to everyone with WCAG AA color contrast, semantic HTML landmarks, keyboard focus indicators, clean RTL/LTR directionality, and reduced-motion support.'}
      </p>
      <p>
        {isAr
          ? 'إذا واجهت أي عائق في الوصول إلى أي صفحة، يرجى التواصل معنا عبر صفحة "تواصل معنا".'
          : 'If you encounter any accessibility barrier, please let us know via our Contact Us page so we can resolve it promptly.'}
      </p>
    </LegalShell>
  );
}

export function ContactView({ lang, onNavigate, onContactSent }: TrustPageProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    onContactSent?.();
  };

  return (
    <LegalShell lang={lang} pageTitle={s.footerContact} kicker="Support & Feedback" onNavigate={onNavigate}>
      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
        <Mail className="w-4 h-4 text-[#1d4ed8] dark:text-blue-400" aria-hidden="true" />
        <span dir="ltr">hello@bestcompare.site</span>
      </div>

      {sent && (
        <div role="status" className="flex items-center gap-2 text-sm text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 text-[#047857] dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{s.contactSent}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              {s.authName}
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
              {s.authEmail}
            </label>
            <input
              id="contact-email"
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
        <div>
          <label htmlFor="contact-msg" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
            {isAr ? 'رسالتك' : 'Message'}
          </label>
          <textarea
            id="contact-msg"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] hover:bg-[#1e40af] rounded-xl cursor-pointer transition-colors"
        >
          {s.contactSubmit}
        </button>
      </form>
    </LegalShell>
  );
}

interface SitemapViewProps {
  lang: Language;
  comparisons: ComparisonPage[];
  onNavigate: (pageId: PageId) => void;
  onSelectComparison: (id: string) => void;
}

export function SitemapView({
  lang,
  comparisons,
  onNavigate,
  onSelectComparison,
}: SitemapViewProps) {
  const s = getUiStrings(lang);
  const isAr = lang === 'ar';
  const primaryNav = getPrimaryNav(lang);
  const legalNav = getLegalFooterNav(lang).filter((item) => item.id !== 'sitemap');

  return (
    <LegalShell
      lang={lang}
      pageTitle={isAr ? 'خريطة الموقع' : 'Sitemap'}
      kicker={s.brand}
      onNavigate={onNavigate}
    >
      <p>
        {isAr
          ? 'دليل سريع لجميع الأقسام والمقارنات وصفحات السياسات العامة المتاحة على BestCompare.'
          : 'A directory of all public sections, published comparisons, and policy pages available on BestCompare.'}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-base font-bold text-[#0b1b3a] dark:text-white">
            {isAr ? 'الأقسام الرئيسية' : 'Main Sections'}
          </h2>
          <ul className="space-y-2 text-sm">
            {primaryNav.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-start text-[#1d4ed8] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-base font-bold text-[#0b1b3a] dark:text-white">
            {isAr ? 'الصفحات القانونية والمعلومات' : 'Legal & Information'}
          </h2>
          <ul className="space-y-2 text-sm">
            {legalNav.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-start text-[#1d4ed8] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-[#0b1b3a] dark:text-white">
          {s.allComparisons} ({comparisons.length})
        </h2>
        <ul className="space-y-2 text-sm">
          {comparisons.map((comp) => {
            const effLang = getEffectiveArticleLang(comp, lang);
            return (
              <li key={comp.id}>
                <button
                  type="button"
                  dir={getTextDir(effLang)}
                  lang={effLang}
                  onClick={() => {
                    onSelectComparison(comp.id);
                    onNavigate('comparison');
                  }}
                  className="text-start text-[#1d4ed8] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {pickText(effLang, comp.title, comp.titleEn)}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </LegalShell>
  );
}
