import type { LanguageCode } from './languages';

export interface UiStrings {
  brand: string;
  brandSub: string;
  navHome: string;
  navTop5: string;
  navUseCases: string;
  navGuide: string;
  navSettings: string;
  generateBtn: string;
  signIn: string;
  dashboard: string;
  guestMode: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  checkPrice: string;
  checkPriceShort: string;
  bestFor: string;
  pros: string;
  cons: string;
  rankLabel: string;
  productLabel: string;
  priceLabel: string;
  ratingLabel: string;
  actionLabel: string;
  reviewsSuffix: string;
  top3Heading: string;
  editorsShortlist: string;
  seeAll5: string;
  quickTableHeading: string;
  atAGlance: string;
  fullTableHeading: string;
  viewFullComparison: string;
  readBuyingGuide: string;
  exploreUseCases: string;
  faqHeading: string;
  allComparisons: string;
  activeLabel: string;
  relatedGuides: string;
  disclosureBanner: string;
  trustUpdated: string;
  trustIndependent: string;
  trustVerified: string;
  checklistHeading: string;
  tipLabel: string;
  mistakePrefix: string;
  addUseCaseBtn: string;
  manualTab: string;
  aiTab: string;
  verdictLabel: string;
  deleteLabel: string;
  cancel: string;
  save: string;
  close: string;
  copyLink: string;
  linkCopied: string;
  bookmarkAdd: string;
  bookmarkSaved: string;
  exportHtml: string;
  exportJson: string;
  exportCsv: string;
  importJson: string;
  copyJsonLd: string;
  copied: string;
  clicksLabel: string;
  totalClicks: string;
  resetClicks: string;
  noClicksYet: string;
  studioTitle: string;
  studioSubtitle: string;
  tabGenerate: string;
  tabQueue: string;
  tabAffiliates: string;
  tabSeo: string;
  genLangLabel: string;
  genPlaceholder: string;
  genButton: string;
  genLoading: string;
  presetsHeading: string;
  queueRun: string;
  queueStop: string;
  queueEmpty: string;
  queueAdd: string;
  sitemapLabel: string;
  robotsLabel: string;
  downloadLabel: string;
  // Footer & Legal
  footerExplore: string;
  footerLegal: string;
  footerAbout: string;
  footerMethodology: string;
  footerPrivacy: string;
  footerTerms: string;
  footerDisclosure: string;
  footerDisclaimer: string;
  footerAccessibility: string;
  footerContact: string;
  copyright: string;
  // Auth
  authSignInTitle: string;
  authSignUpTitle: string;
  authForgotTitle: string;
  authEmail: string;
  authPassword: string;
  authName: string;
  authContinueGuest: string;
  authForgotLink: string;
  authSignOut: string;
  // Cookies
  cookieTitle: string;
  cookieText: string;
  cookieAcceptAll: string;
  cookieEssential: string;
  cookieCustomize: string;
  cookieSavePrefs: string;
  // Settings
  settingsTitle: string;
  settingsSubtitle: string;
  appearanceLabel: string;
  languageLabel: string;
  currencyLabel: string;
  privacyPrefsLabel: string;
  // Dashboard
  dashboardTitle: string;
  savedBookmarks: string;
  generatedHistory: string;
  emptyBookmarks: string;
  emptyHistory: string;
  // Contact
  contactSubmit: string;
  contactSent: string;
}

const EN: UiStrings = {
  brand: 'BestCompare',
  brandSub: 'Independent 2026 Product Reviews',
  navHome: 'Home',
  navTop5: 'Top 5',
  navUseCases: 'Use Cases',
  navGuide: 'Buying Guide',
  navSettings: 'Settings',
  generateBtn: 'Generate',
  signIn: 'Sign In',
  dashboard: 'My Account',
  guestMode: 'Guest Mode',
  themeLight: 'Light',
  themeDark: 'Dark',
  themeSystem: 'System',
  checkPrice: 'Check Price / Buy Now',
  checkPriceShort: 'Check Price',
  bestFor: 'Best for',
  pros: 'Pros (+)',
  cons: 'Cons (-)',
  rankLabel: 'Rank',
  productLabel: 'Product',
  priceLabel: 'Approx. Price',
  ratingLabel: 'Rating',
  actionLabel: 'Action',
  reviewsSuffix: 'reviews',
  top3Heading: 'Top 3 Picks for 2026',
  editorsShortlist: "Editors' Shortlist",
  seeAll5: 'See all 5 picks',
  quickTableHeading: 'Quick Comparison Table',
  atAGlance: 'At a Glance',
  fullTableHeading: 'Full Specifications Comparison',
  viewFullComparison: 'View Full Top 5 Comparison',
  readBuyingGuide: 'Buying Guide: 5 Mistakes to Avoid',
  exploreUseCases: 'Explore VS & Use-Case Pages',
  faqHeading: 'Frequently Asked Questions',
  allComparisons: 'Published Comparisons',
  activeLabel: 'Active',
  relatedGuides: 'Related Guides in This Funnel',
  disclosureBanner: 'Independent review: We may earn a commission from qualifying links at no extra cost to you.',
  trustUpdated: 'Updated for 2026',
  trustIndependent: 'Transparent scoring',
  trustVerified: 'Structured Schema.org SEO',
  checklistHeading: 'Pre-Purchase Checklist',
  tipLabel: 'Smart Tip:',
  mistakePrefix: 'Mistake',
  addUseCaseBtn: 'Add Use-Case / VS Page',
  manualTab: 'Add Manually',
  aiTab: 'Generate with Gemini',
  verdictLabel: 'Bottom Line Verdict',
  deleteLabel: 'Delete',
  cancel: 'Cancel',
  save: 'Save',
  close: 'Close',
  copyLink: 'Copy Link',
  linkCopied: 'Link copied to clipboard',
  bookmarkAdd: 'Save',
  bookmarkSaved: 'Saved',
  exportHtml: 'Export HTML',
  exportJson: 'Export JSON',
  exportCsv: 'Export CSV',
  importJson: 'Import JSON',
  copyJsonLd: 'Copy JSON-LD',
  copied: 'Copied',
  clicksLabel: 'clicks',
  totalClicks: 'Total Clicks',
  resetClicks: 'Reset Clicks',
  noClicksYet: 'No affiliate clicks recorded yet. Click any Check Price button to track performance.',
  studioTitle: 'Generator & Admin Studio',
  studioSubtitle: 'Auto-generate comparisons with Gemini, manage batch queues, affiliate links, clicks, and SEO files.',
  tabGenerate: 'Generate',
  tabQueue: 'Queue',
  tabAffiliates: 'Affiliates',
  tabSeo: 'SEO & Export',
  genLangLabel: 'Output Language',
  genPlaceholder: 'e.g., Best Espresso Machines 2026',
  genButton: 'Auto-Generate New Comparison',
  genLoading: 'Generating with Gemini API...',
  presetsHeading: 'Trending Niche Presets',
  queueRun: 'Run Queue',
  queueStop: 'Stop Queue',
  queueEmpty: 'Queue is empty. Add keywords above or load presets.',
  queueAdd: 'Add to Queue',
  sitemapLabel: 'sitemap.xml',
  robotsLabel: 'robots.txt',
  downloadLabel: 'Download',
  footerExplore: 'Explore',
  footerLegal: 'Trust & Legal',
  footerAbout: 'About Us',
  footerMethodology: 'Editorial Methodology',
  footerPrivacy: 'Privacy Policy',
  footerTerms: 'Terms of Service',
  footerDisclosure: 'Affiliate Disclosure',
  footerDisclaimer: 'Disclaimer',
  footerAccessibility: 'Accessibility Statement',
  footerContact: 'Contact Us',
  copyright: '© 2026 BestCompare. All rights reserved.',
  authSignInTitle: 'Sign in to BestCompare',
  authSignUpTitle: 'Create your free account',
  authForgotTitle: 'Reset your password',
  authEmail: 'Email address',
  authPassword: 'Password',
  authName: 'Full name',
  authContinueGuest: 'Continue as Guest',
  authForgotLink: 'Forgot password?',
  authSignOut: 'Sign Out',
  cookieTitle: 'Your privacy choices',
  cookieText: 'We use local storage to save your language, theme, bookmarks, and optional click analytics.',
  cookieAcceptAll: 'Accept All',
  cookieEssential: 'Essential Only',
  cookieCustomize: 'Customize',
  cookieSavePrefs: 'Save Preferences',
  settingsTitle: 'Settings & Preferences',
  settingsSubtitle: 'Customize appearance, language, display currency, and cookie privacy preferences.',
  appearanceLabel: 'Appearance',
  languageLabel: 'Display Language',
  currencyLabel: 'Display Currency',
  privacyPrefsLabel: 'Privacy & Cookies',
  dashboardTitle: 'My Account Dashboard',
  savedBookmarks: 'Saved Bookmarks',
  generatedHistory: 'Generated History',
  emptyBookmarks: 'No bookmarked comparisons yet. Click Save on any comparison page.',
  emptyHistory: 'No generated comparisons in your account history yet.',
  contactSubmit: 'Send Message',
  contactSent: 'Thank you — your message has been recorded locally for preview.',
};

const AR: UiStrings = {
  ...EN,
  brand: 'أفضل مقارنة',
  brandSub: 'مراجعات مستقلة للمنتجات 2026',
  navHome: 'الرئيسية',
  navTop5: 'المقارنة الكبرى',
  navUseCases: 'حالات الاستخدام',
  navGuide: 'دليل الشراء',
  navSettings: 'الإعدادات',
  generateBtn: 'توليد مقارنة',
  signIn: 'تسجيل الدخول',
  dashboard: 'حسابي',
  guestMode: 'وضع الزائر',
  themeLight: 'فاتح',
  themeDark: 'مظلم',
  themeSystem: 'تلقائي',
  checkPrice: 'شاهد السعر / اشترِ الآن',
  checkPriceShort: 'شاهد السعر',
  bestFor: 'الأنسب لـ',
  pros: 'المميزات (+)',
  cons: 'العيوب (-)',
  rankLabel: 'الترتيب',
  productLabel: 'المنتج',
  priceLabel: 'السعر التقريبي',
  ratingLabel: 'التقييم',
  actionLabel: 'الشراء',
  reviewsSuffix: 'تقييم',
  top3Heading: 'ملخص أفضل 3 خيارات لعام 2026',
  editorsShortlist: 'اختيارات المحررين',
  seeAll5: 'عرض جميع الخيارات الخمسة',
  quickTableHeading: 'جدول المقارنة السريع',
  atAGlance: 'نظرة سريعة',
  fullTableHeading: 'جدول المواصفات والمقارنة الكاملة',
  viewFullComparison: 'تصفح المقارنة الكبرى (5 منتجات)',
  readBuyingGuide: 'دليل الشراء: 5 أخطاء تجنبها',
  exploreUseCases: 'مقارنات VS وحالات الاستخدام',
  faqHeading: 'الأسئلة الشائعة',
  allComparisons: 'المقارنات المنشورة',
  activeLabel: 'نشطة',
  relatedGuides: 'صفحات مرتبطة داخل القمع',
  disclosureBanner: 'مراجعة مستقلة: قد نحصل على عمولة صغيرة عند الشراء عبر الروابط دون أي تكلفة إضافية عليك.',
  trustUpdated: 'محدثة لعام 2026',
  trustIndependent: 'معايير تقييم شفافة',
  trustVerified: 'بيانات Schema.org منظمة',
  checklistHeading: 'قائمة الفحص قبل الشراء',
  tipLabel: 'نصيحة عملية:',
  mistakePrefix: 'الخطأ',
  addUseCaseBtn: 'إضافة حالة استخدام / VS',
  manualTab: 'إضافة يدوية',
  aiTab: 'توليد بـ Gemini',
  verdictLabel: 'الخلاصة والتوصية',
  deleteLabel: 'حذف',
  cancel: 'إلغاء',
  save: 'حفظ',
  close: 'إغلاق',
  copyLink: 'نسخ الرابط',
  linkCopied: 'تم نسخ الرابط',
  bookmarkAdd: 'حفظ',
  bookmarkSaved: 'محفوظة',
  exportHtml: 'تصدير HTML',
  exportJson: 'تصدير JSON',
  exportCsv: 'تصدير CSV',
  importJson: 'استيراد JSON',
  copyJsonLd: 'نسخ JSON-LD',
  copied: 'تم النسخ',
  clicksLabel: 'نقرة',
  totalClicks: 'إجمالي النقرات',
  resetClicks: 'تصفير العداد',
  noClicksYet: 'لم تُسجل نقرات بعد. اضغط على زر شاهد السعر في أي منتج ليبدأ التتبع.',
  studioTitle: 'استوديو التوليد والإدارة',
  studioSubtitle: 'ولّد مقارنات تلقائياً عبر Gemini، وأدر الطابور وروابط العمولة وملفات SEO.',
  tabGenerate: 'توليد ذكي',
  tabQueue: 'الطابور',
  tabAffiliates: 'العمولة',
  tabSeo: 'SEO والتصدير',
  genLangLabel: 'لغة التوليد',
  genPlaceholder: 'مثال: أفضل ساعات ذكية للرياضيين 2026',
  genButton: 'توليد مقارنة جديدة تلقائياً',
  genLoading: 'جارٍ التوليد عبر Gemini API...',
  presetsHeading: 'مجالات جاهزة ومقترحة',
  queueRun: 'تشغيل الطابور',
  queueStop: 'إيقاف الطابور',
  queueEmpty: 'طابور التوليد فارغ. أضف كلمات مفتاحية أو اختر مقترحات جاهزة.',
  queueAdd: 'إضافة للطابور',
  downloadLabel: 'تنزيل',
  footerExplore: 'أقسام الموقع',
  footerLegal: 'الثقة والسياسات',
  footerAbout: 'من نحن',
  footerMethodology: 'منهجية التقييم',
  footerPrivacy: 'سياسة الخصوصية',
  footerTerms: 'شروط الاستخدام',
  footerDisclosure: 'إفصاح العمولة',
  footerDisclaimer: 'إخلاء المسؤولية',
  footerAccessibility: 'إمكانية الوصول',
  footerContact: 'تواصل معنا',
  copyright: '© 2026 أفضل مقارنة | BestCompare. جميع الحقوق محفوظة.',
  authSignInTitle: 'تسجيل الدخول إلى حسابك',
  authSignUpTitle: 'إنشاء حساب مجاني جديد',
  authForgotTitle: 'استعادة كلمة المرور',
  authEmail: 'البريد الإلكتروني',
  authPassword: 'كلمة المرور',
  authName: 'الاسم الكامل',
  authContinueGuest: 'متابعة كزائر',
  authForgotLink: 'نسيت كلمة المرور؟',
  authSignOut: 'تسجيل الخروج',
  cookieTitle: 'خيارات الخصوصية وملفات تعريف الارتباط',
  cookieText: 'نستخدم التخزين المحلي لحفظ لغتك ومظهرك والمفضلة وإحصائيات النقرات الاختيارية.',
  cookieAcceptAll: 'قبول الكل',
  cookieEssential: 'الضروري فقط',
  cookieCustomize: 'تخصيص',
  cookieSavePrefs: 'حفظ التفضيلات',
  settingsTitle: 'الإعدادات والتفضيلات',
  settingsSubtitle: 'خصّص المظهر واللغة والعملة وإعدادات الخصوصية وملفات تعريف الارتباط.',
  appearanceLabel: 'المظهر',
  languageLabel: 'لغة العرض',
  currencyLabel: 'عملة العرض',
  privacyPrefsLabel: 'الخصوصية وملفات تعريف الارتباط',
  dashboardTitle: 'لوحة حسابي',
  savedBookmarks: 'المقارنات المفضلة',
  generatedHistory: 'سجل التوليد',
  emptyBookmarks: 'لا توجد مقارنات محفوظة بعد. اضغط على زر حفظ في أي مقارنة.',
  emptyHistory: 'لا توجد مقارنات مولّدة في سجل حسابك بعد.',
  contactSubmit: 'إرسال الرسالة',
  contactSent: 'شكراً لك — تم تسجيل رسالتك محلياً بنجاح.',
};

const ES: UiStrings = {
  ...EN,
  navHome: 'Inicio',
  navTop5: 'Top 5',
  navUseCases: 'Casos de uso',
  navGuide: 'Guía',
  navSettings: 'Ajustes',
  generateBtn: 'Generar',
  signIn: 'Iniciar sesión',
  dashboard: 'Mi cuenta',
  guestMode: 'Modo invitado',
  themeLight: 'Claro',
  themeDark: 'Oscuro',
  themeSystem: 'Sistema',
  checkPrice: 'Ver precio / Comprar',
  checkPriceShort: 'Ver precio',
  bestFor: 'Ideal para',
  pros: 'Ventajas (+)',
  cons: 'Desventajas (-)',
  priceLabel: 'Precio aprox.',
  ratingLabel: 'Valoración',
  top3Heading: 'Las 3 mejores opciones de 2026',
  editorsShortlist: 'Selección editorial',
  seeAll5: 'Ver las 5 opciones',
  quickTableHeading: 'Tabla comparativa rápida',
  fullTableHeading: 'Comparativa completa de especificaciones',
  viewFullComparison: 'Ver comparativa completa (Top 5)',
  readBuyingGuide: 'Guía de compra: 5 errores que evitar',
  exploreUseCases: 'Explorar comparativas VS',
  faqHeading: 'Preguntas frecuentes',
  disclosureBanner: 'Reseña independiente: Podemos ganar una comisión sin coste adicional para ti.',
  trustUpdated: 'Actualizado en 2026',
  footerExplore: 'Explorar',
  footerLegal: 'Confianza y legal',
  footerAbout: 'Sobre nosotros',
  footerMethodology: 'Metodología',
  footerPrivacy: 'Privacidad',
  footerTerms: 'Términos',
  footerDisclosure: 'Divulgación de afiliados',
  footerDisclaimer: 'Aviso legal',
  footerAccessibility: 'Accesibilidad',
  footerContact: 'Contacto',
  cookieTitle: 'Tus preferencias de privacidad',
  cookieAcceptAll: 'Aceptar todo',
  cookieEssential: 'Solo esenciales',
  cookieCustomize: 'Personalizar',
  settingsTitle: 'Ajustes y preferencias',
  appearanceLabel: 'Apariencia',
  languageLabel: 'Idioma',
  currencyLabel: 'Moneda',
  dashboardTitle: 'Mi panel de cuenta',
  savedBookmarks: 'Guardados',
  generatedHistory: 'Historial generado',
  authSignOut: 'Cerrar sesión',
};

const FR: UiStrings = {
  ...EN,
  navHome: 'Accueil',
  navTop5: 'Top 5',
  navUseCases: 'Cas d’usage',
  navGuide: 'Guide',
  navSettings: 'Paramètres',
  generateBtn: 'Générer',
  signIn: 'Connexion',
  dashboard: 'Mon compte',
  guestMode: 'Mode invité',
  themeLight: 'Clair',
  themeDark: 'Sombre',
  themeSystem: 'Système',
  checkPrice: 'Voir le prix / Acheter',
  checkPriceShort: 'Voir le prix',
  bestFor: 'Idéal pour',
  pros: 'Avantages (+)',
  cons: 'Inconvénients (-)',
  priceLabel: 'Prix approx.',
  ratingLabel: 'Note',
  top3Heading: 'Top 3 des meilleurs choix 2026',
  quickTableHeading: 'Tableau comparatif rapide',
  fullTableHeading: 'Comparatif complet des caractéristiques',
  viewFullComparison: 'Voir le Top 5 complet',
  faqHeading: 'Questions fréquentes',
  disclosureBanner: 'Avis indépendant : nous pouvons percevoir une commission sans frais supplémentaires.',
  footerExplore: 'Explorer',
  footerLegal: 'Confiance et légal',
  footerAbout: 'À propos',
  footerMethodology: 'Méthodologie',
  footerPrivacy: 'Confidentialité',
  footerTerms: 'Conditions',
  footerDisclosure: 'Affiliation',
  footerDisclaimer: 'Avertissement',
  footerAccessibility: 'Accessibilité',
  footerContact: 'Contact',
  cookieAcceptAll: 'Tout accepter',
  cookieEssential: 'Essentiels seuls',
  cookieCustomize: 'Personnaliser',
  settingsTitle: 'Paramètres et préférences',
  appearanceLabel: 'Apparence',
  languageLabel: 'Langue',
  currencyLabel: 'Devise',
  authSignOut: 'Déconnexion',
};

const DE: UiStrings = {
  ...EN,
  navHome: 'Start',
  navTop5: 'Top 5',
  navUseCases: 'Vergleiche',
  navGuide: 'Kaufberatung',
  navSettings: 'Einstellungen',
  generateBtn: 'Erstellen',
  signIn: 'Anmelden',
  dashboard: 'Mein Konto',
  themeLight: 'Hell',
  themeDark: 'Dunkel',
  themeSystem: 'System',
  checkPrice: 'Preis prüfen / Kaufen',
  checkPriceShort: 'Preis prüfen',
  bestFor: 'Ideal für',
  pros: 'Vorteile (+)',
  cons: 'Nachteile (-)',
  priceLabel: 'Ca.-Preis',
  ratingLabel: 'Bewertung',
  top3Heading: 'Top 3 Empfehlungen 2026',
  quickTableHeading: 'Schnellvergleich',
  faqHeading: 'Häufige Fragen',
  disclosureBanner: 'Unabhängiger Test: Wir erhalten ggf. eine Provision ohne Mehrkosten für Sie.',
  footerAbout: 'Über uns',
  footerMethodology: 'Testmethodik',
  footerPrivacy: 'Datenschutz',
  footerTerms: 'Nutzungsbedingungen',
  footerDisclosure: 'Affiliate-Hinweis',
  footerDisclaimer: 'Haftungsausschluss',
  footerAccessibility: 'Barrierefreiheit',
  footerContact: 'Kontakt',
  cookieAcceptAll: 'Alle akzeptieren',
  cookieEssential: 'Nur notwendige',
  settingsTitle: 'Einstellungen',
  appearanceLabel: 'Erscheinungsbild',
  languageLabel: 'Sprache',
  currencyLabel: 'Währung',
  authSignOut: 'Abmelden',
};

const PT: UiStrings = {
  ...EN,
  navHome: 'Início',
  navTop5: 'Top 5',
  navUseCases: 'Casos de uso',
  navGuide: 'Guia',
  navSettings: 'Configurações',
  generateBtn: 'Gerar',
  signIn: 'Entrar',
  dashboard: 'Minha conta',
  themeLight: 'Claro',
  themeDark: 'Escuro',
  themeSystem: 'Sistema',
  checkPrice: 'Ver preço / Comprar',
  checkPriceShort: 'Ver preço',
  bestFor: 'Ideal para',
  pros: 'Prós (+)',
  cons: 'Contras (-)',
  priceLabel: 'Preço aprox.',
  top3Heading: 'Top 3 escolhas de 2026',
  quickTableHeading: 'Comparativo rápido',
  faqHeading: 'Perguntas frequentes',
  footerAbout: 'Sobre nós',
  footerMethodology: 'Metodologia',
  footerPrivacy: 'Privacidade',
  footerTerms: 'Termos',
  footerDisclosure: 'Divulgação de afiliados',
  footerDisclaimer: 'Aviso legal',
  footerAccessibility: 'Acessibilidade',
  footerContact: 'Contato',
  cookieAcceptAll: 'Aceitar todos',
  cookieEssential: 'Apenas essenciais',
  settingsTitle: 'Configurações',
  appearanceLabel: 'Aparência',
  languageLabel: 'Idioma',
  currencyLabel: 'Moeda',
  authSignOut: 'Sair',
};

const RU: UiStrings = {
  ...EN,
  navHome: 'Главная',
  navTop5: 'Топ-5',
  navUseCases: 'Сравнения',
  navGuide: 'Гид',
  navSettings: 'Настройки',
  generateBtn: 'Создать',
  signIn: 'Войти',
  dashboard: 'Аккаунт',
  themeLight: 'Светлая',
  themeDark: 'Тёмная',
  themeSystem: 'Системная',
  checkPrice: 'Узнать цену / Купить',
  checkPriceShort: 'Цена',
  bestFor: 'Лучше для',
  pros: 'Плюсы (+)',
  cons: 'Минусы (-)',
  priceLabel: 'Прим. цена',
  ratingLabel: 'Рейтинг',
  top3Heading: 'Топ-3 выбора 2026',
  quickTableHeading: 'Быстрое сравнение',
  faqHeading: 'Частые вопросы',
  footerAbout: 'О нас',
  footerMethodology: 'Методология',
  footerPrivacy: 'Конфиденциальность',
  footerTerms: 'Условия',
  footerDisclosure: 'Партнёрское раскрытие',
  footerDisclaimer: 'Отказ от ответственности',
  footerAccessibility: 'Доступность',
  footerContact: 'Контакты',
  cookieAcceptAll: 'Принять все',
  cookieEssential: 'Только нужные',
  settingsTitle: 'Настройки',
  appearanceLabel: 'Тема',
  languageLabel: 'Язык',
  currencyLabel: 'Валюта',
  authSignOut: 'Выйти',
};

const ZH: UiStrings = {
  ...EN,
  navHome: '首页',
  navTop5: 'Top 5',
  navUseCases: '场景对比',
  navGuide: '选购指南',
  navSettings: '设置',
  generateBtn: '生成对比',
  signIn: '登录',
  dashboard: '我的账户',
  guestMode: '访客模式',
  themeLight: '浅色',
  themeDark: '深色',
  themeSystem: '跟随系统',
  checkPrice: '查看价格 / 立即购买',
  checkPriceShort: '查看价格',
  bestFor: '最适合',
  pros: '优点 (+)',
  cons: '缺点 (-)',
  priceLabel: '参考价格',
  ratingLabel: '评分',
  top3Heading: '2026 年度三大首选',
  quickTableHeading: '快速对比表',
  faqHeading: '常见问题',
  footerAbout: '关于我们',
  footerMethodology: '评测方法',
  footerPrivacy: '隐私政策',
  footerTerms: '服务条款',
  footerDisclosure: '联盟佣金披露',
  footerDisclaimer: '免责声明',
  footerAccessibility: '无障碍声明',
  footerContact: '联系我们',
  cookieAcceptAll: '全部接受',
  cookieEssential: '仅必要项',
  settingsTitle: '系统设置',
  appearanceLabel: '外观主题',
  languageLabel: '显示语言',
  currencyLabel: '显示货币',
  authSignOut: '退出登录',
};

const JA: UiStrings = {
  ...EN,
  navHome: 'ホーム',
  navTop5: 'Top 5',
  navUseCases: '用途別比較',
  navGuide: '選び方',
  navSettings: '設定',
  generateBtn: '記事生成',
  signIn: 'ログイン',
  dashboard: 'マイページ',
  themeLight: 'ライト',
  themeDark: 'ダーク',
  themeSystem: 'システム',
  checkPrice: '価格を確認 / 購入',
  checkPriceShort: '価格確認',
  bestFor: 'おすすめ対象',
  pros: 'メリット (+)',
  cons: 'デメリット (-)',
  priceLabel: '参考価格',
  ratingLabel: '評価',
  top3Heading: '2026年おすすめTop 3',
  quickTableHeading: 'クイック比較表',
  faqHeading: 'よくある質問',
  footerAbout: '運営者情報',
  footerMethodology: '評価基準',
  footerPrivacy: 'プライバシー',
  footerTerms: '利用規約',
  footerDisclosure: '広告開示',
  footerDisclaimer: '免責事項',
  footerAccessibility: 'アクセシビリティ',
  footerContact: 'お問い合わせ',
  cookieAcceptAll: 'すべて許可',
  cookieEssential: '必須のみ',
  settingsTitle: '設定',
  appearanceLabel: 'テーマ',
  languageLabel: '言語',
  currencyLabel: '通貨',
  authSignOut: 'ログアウト',
};

const HI: UiStrings = {
  ...EN,
  navHome: 'होम',
  navTop5: 'टॉप 5',
  navUseCases: 'उपयोग तुलना',
  navGuide: 'गाइड',
  navSettings: 'सेटिंग्स',
  generateBtn: 'जेनरेट करें',
  signIn: 'साइन इन',
  dashboard: 'मेरा खाता',
  themeLight: 'लाइट',
  themeDark: 'डार्क',
  themeSystem: 'सिस्टम',
  checkPrice: 'कीमत देखें / खरीदें',
  checkPriceShort: 'कीमत देखें',
  bestFor: 'सर्वोत्तम',
  pros: 'फ़ायदे (+)',
  cons: 'कमियाँ (-)',
  priceLabel: 'अनुमानित कीमत',
  ratingLabel: 'रेटिंग',
  top3Heading: '2026 के शीर्ष 3 विकल्प',
  quickTableHeading: 'त्वरित तुलना तालिका',
  faqHeading: 'सामान्य प्रश्न',
  footerAbout: 'हमारे बारे में',
  footerMethodology: 'मूल्यांकन पद्धति',
  footerPrivacy: 'गोपनीयता नीति',
  footerTerms: 'सेवा की शर्तें',
  footerDisclosure: 'एफिलिएट प्रकटीकरण',
  footerDisclaimer: 'अस्वीकरण',
  footerAccessibility: 'सुलभता',
  footerContact: 'संपर्क करें',
  cookieAcceptAll: 'सभी स्वीकारें',
  cookieEssential: 'केवल आवश्यक',
  settingsTitle: 'सेटिंग्स',
  appearanceLabel: 'थीम',
  languageLabel: 'भाषा',
  currencyLabel: 'मुद्रा',
  authSignOut: 'साइन आउट',
};

const IT: UiStrings = {
  ...EN,
  navHome: 'Home',
  navTop5: 'Top 5',
  navUseCases: 'Casi d’uso',
  navGuide: 'Guida',
  navSettings: 'Impostazioni',
  generateBtn: 'Genera',
  signIn: 'Accedi',
  dashboard: 'Account',
  themeLight: 'Chiaro',
  themeDark: 'Scuro',
  themeSystem: 'Sistema',
  checkPrice: 'Vedi prezzo / Acquista',
  checkPriceShort: 'Vedi prezzo',
  bestFor: 'Ideale per',
  pros: 'Pro (+)',
  cons: 'Contro (-)',
  priceLabel: 'Prezzo approx.',
  ratingLabel: 'Valutazione',
  top3Heading: 'Top 3 scelte del 2026',
  quickTableHeading: 'Confronto rapido',
  faqHeading: 'Domande frequenti',
  footerAbout: 'Chi siamo',
  footerMethodology: 'Metodologia',
  footerPrivacy: 'Privacy',
  footerTerms: 'Termini',
  footerDisclosure: 'Affiliazioni',
  footerDisclaimer: 'Disclaimer',
  footerAccessibility: 'Accessibilità',
  footerContact: 'Contatti',
  cookieAcceptAll: 'Accetta tutto',
  cookieEssential: 'Solo essenziali',
  settingsTitle: 'Impostazioni',
  appearanceLabel: 'Aspetto',
  languageLabel: 'Lingua',
  currencyLabel: 'Valuta',
  authSignOut: 'Esci',
};

const TR: UiStrings = {
  ...EN,
  navHome: 'Ana Sayfa',
  navTop5: 'İlk 5',
  navUseCases: 'Karşılaştırmalar',
  navGuide: 'Rehber',
  navSettings: 'Ayarlar',
  generateBtn: 'Oluştur',
  signIn: 'Giriş Yap',
  dashboard: 'Hesabım',
  themeLight: 'Açık',
  themeDark: 'Koyu',
  themeSystem: 'Sistem',
  checkPrice: 'Fiyatı Gör / Satın Al',
  checkPriceShort: 'Fiyatı Gör',
  bestFor: 'En uygun',
  pros: 'Artılar (+)',
  cons: 'Eksiler (-)',
  priceLabel: 'Yaklaşık Fiyat',
  ratingLabel: 'Puan',
  top3Heading: '2026 İçin En İyi 3 Seçim',
  quickTableHeading: 'Hızlı Karşılaştırma Tablosu',
  faqHeading: 'Sıkça Sorulan Sorular',
  footerAbout: 'Hakkımızda',
  footerMethodology: 'Değerlendirme Metodolojisi',
  footerPrivacy: 'Gizlilik Politikası',
  footerTerms: 'Kullanım Koşulları',
  footerDisclosure: 'Satış Ortaklığı Bildirimi',
  footerDisclaimer: 'Sorumluluk Reddi',
  footerAccessibility: 'Erişilebilirlik',
  footerContact: 'İletişim',
  cookieAcceptAll: 'Tümünü Kabul Et',
  cookieEssential: 'Sadece Gerekli',
  settingsTitle: 'Ayarlar',
  appearanceLabel: 'Görünüm',
  languageLabel: 'Dil',
  currencyLabel: 'Para Birimi',
  authSignOut: 'Çıkış Yap',
};

const DICTIONARY: Record<LanguageCode, UiStrings> = {
  en: EN,
  ar: AR,
  es: ES,
  fr: FR,
  de: DE,
  pt: PT,
  ru: RU,
  zh: ZH,
  ja: JA,
  hi: HI,
  it: IT,
  tr: TR,
};

export function getUiStrings(lang: LanguageCode): UiStrings {
  return DICTIONARY[lang] || EN;
}
