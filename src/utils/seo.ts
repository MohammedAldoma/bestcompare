import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../i18n/languages';
import type {
  AffiliateNetwork,
  ClickRecord,
  ComparisonPage,
  Language,
  NetworkLinks,
  Product,
  UseCasePage,
  UseCaseType,
} from '../types/comparison';
import { pickList, pickText } from '../types/comparison';
import {
  DEFAULT_SITE_BASE_URL,
  isInternalOrPreviewHost,
  resolvePublicSiteBaseUrl,
} from './siteUrl';

export function sanitizeAffiliateUrl(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function escapeHtml(value: unknown): string {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  // Neutralize spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function slugify(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
  return cleaned || `comparison-${Date.now()}`;
}

export function resolveProductAffiliateUrl(
  product: Product,
  affiliateLinks: Record<string, NetworkLinks>,
  preferredNetwork?: AffiliateNetwork
): { url: string; network: AffiliateNetwork } {
  const entry = affiliateLinks[product.id];
  const order: AffiliateNetwork[] = preferredNetwork
    ? [preferredNetwork, 'amazon', 'noon', 'aliexpress', 'saas']
    : [product.defaultNetwork || 'amazon', 'amazon', 'noon', 'aliexpress', 'saas'];

  if (entry) {
    for (const net of order) {
      const safe = sanitizeAffiliateUrl(entry[net]);
      if (safe) return { url: safe, network: net };
    }
  }
  const fallback = sanitizeAffiliateUrl(product.affiliatePlaceholder);
  return { url: fallback || 'https://www.amazon.com', network: product.defaultNetwork || 'amazon' };
}

export function incrementClickRecord(
  clicks: Record<string, ClickRecord>,
  productId: string,
  network: AffiliateNetwork,
  nowIso: string = new Date().toISOString()
): Record<string, ClickRecord> {
  const existing = clicks[productId] ?? {
    total: 0,
    byNetwork: { amazon: 0, noon: 0, aliexpress: 0, saas: 0 },
    lastClickedAt: nowIso,
  };
  return {
    ...clicks,
    [productId]: {
      total: existing.total + 1,
      byNetwork: {
        ...existing.byNetwork,
        [network]: (existing.byNetwork[network] || 0) + 1,
      },
      lastClickedAt: nowIso,
    },
  };
}

export interface RankedClickStat {
  productId: string;
  productName: string;
  comparisonTitle: string;
  total: number;
  byNetwork: Record<AffiliateNetwork, number>;
  lastClickedAt: string;
}

export function getTopClickedProducts(
  comparisons: ComparisonPage[],
  clicks: Record<string, ClickRecord>,
  lang: Language
): RankedClickStat[] {
  const stats: RankedClickStat[] = [];
  for (const page of comparisons) {
    const pageTitle = pickText(lang, page.title, page.titleEn);
    for (const prod of page.products) {
      const record = clicks[prod.id];
      if (record && record.total > 0) {
        stats.push({
          productId: prod.id,
          productName: prod.name,
          comparisonTitle: pageTitle,
          total: record.total,
          byNetwork: record.byNetwork,
          lastClickedAt: record.lastClickedAt,
        });
      }
    }
  }
  return stats.sort((a, b) => b.total - a.total);
}

export function exportClickStatsToCsv(stats: RankedClickStat[]): string {
  const header = ['product_id', 'product_name', 'comparison', 'total_clicks', 'amazon', 'noon', 'aliexpress', 'saas', 'last_clicked_at'];
  const rows = stats.map((row) =>
    [
      row.productId,
      row.productName,
      row.comparisonTitle,
      row.total,
      row.byNetwork.amazon || 0,
      row.byNetwork.noon || 0,
      row.byNetwork.aliexpress || 0,
      row.byNetwork.saas || 0,
      row.lastClickedAt,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [header.join(','), ...rows].join('\n');
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

function sanitizePublicPageUrl(rawUrl: string, fallbackOrigin: string): string {
  const cleanOrigin = resolvePublicSiteBaseUrl(fallbackOrigin);
  try {
    const parsed = new URL(rawUrl);
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      !isInternalOrPreviewHost(parsed.hostname)
    ) {
      return `${parsed.protocol}//${parsed.host}${parsed.pathname}${parsed.hash}`.replace(/\/$/, '');
    }
  } catch {
    // Fall back to cleanOrigin
  }
  return cleanOrigin;
}

export function buildJsonLdSchema(
  page: ComparisonPage,
  lang: Language,
  pageUrl: string,
  breadcrumbs?: BreadcrumbItem[],
  siteBaseUrl?: string
): Record<string, unknown> {
  const origin = resolvePublicSiteBaseUrl(siteBaseUrl || pageUrl);
  const safePageUrl = sanitizePublicPageUrl(pageUrl, origin);
  const title = pickText(lang, page.metaTitle, page.metaTitleEn) || pickText(lang, page.title, page.titleEn);
  const description =
    pickText(lang, page.metaDescription, page.metaDescriptionEn) ||
    pickText(lang, page.heroSummary, page.heroSummaryEn);

  const itemListElements = page.products.map((product) => {
    const safeOfferUrl = sanitizeAffiliateUrl(product.affiliatePlaceholder);
    let finalOfferUrl = safePageUrl;
    if (safeOfferUrl) {
      try {
        if (!isInternalOrPreviewHost(new URL(safeOfferUrl).hostname)) {
          finalOfferUrl = safeOfferUrl;
        }
      } catch {
        finalOfferUrl = safePageUrl;
      }
    }
    const rawImage = sanitizeAffiliateUrl(product.manualImageUrl || product.imageUrl || '');
    let safeImage = '';
    if (rawImage) {
      try {
        if (!isInternalOrPreviewHost(new URL(rawImage).hostname)) {
          safeImage = rawImage;
        }
      } catch {
        safeImage = '';
      }
    }

    return {
      '@type': 'ListItem',
      position: product.rank,
      item: {
        '@type': 'Product',
        name: product.name,
        brand: {
          '@type': 'Brand',
          name: product.brand,
        },
        description: pickText(lang, product.shortReview, product.shortReviewEn),
        ...(safeImage ? { image: safeImage } : {}),
        offers: {
          '@type': 'Offer',
          price: product.priceNumeric,
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: finalOfferUrl,
        },
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating,
          reviewCount: Math.max(1, product.reviewCount),
          bestRating: 5,
          worstRating: 1,
        },
        review: {
          '@type': 'Review',
          author: {
            '@type': 'Organization',
            name: 'BestCompare',
          },
          datePublished: page.updatedAt,
          reviewBody: pickText(lang, product.shortReview, product.shortReviewEn),
          reviewRating: {
            '@type': 'Rating',
            ratingValue: product.rating,
            bestRating: 5,
            worstRating: 1,
          },
        },
      },
    };
  });

  const faqEntities = page.faqs.map((faq) => ({
    '@type': 'Question',
    name: pickText(lang, faq.question, faq.questionEn),
    acceptedAnswer: {
      '@type': 'Answer',
      text: pickText(lang, faq.answer, faq.answerEn),
    },
  }));

  const trail: BreadcrumbItem[] =
    breadcrumbs && breadcrumbs.length > 0
      ? breadcrumbs.map((item) => ({
          name: item.name,
          url: sanitizePublicPageUrl(item.url, origin),
        }))
      : [
          { name: 'Home', url: origin },
          { name: pickText(lang, page.shortCategory, page.shortCategoryEn), url: safePageUrl },
        ];

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        name: 'BestCompare',
        url: origin,
        inLanguage: SUPPORTED_LANGUAGES.map((l) => l.code),
      },
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'BestCompare',
        url: origin,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${safePageUrl}#breadcrumb`,
        itemListElement: trail.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: item.url,
        })),
      },
      {
        '@type': 'ItemList',
        '@id': `${safePageUrl}#itemlist`,
        name: title,
        description,
        url: safePageUrl,
        numberOfItems: page.products.length,
        itemListElement: itemListElements,
      },
      {
        '@type': 'FAQPage',
        '@id': `${safePageUrl}#faq`,
        mainEntity: faqEntities,
      },
    ],
  };
}

export function generateSitemapXml(baseUrl: string, comparisons: ComparisonPage[]): string {
  const origin = resolvePublicSiteBaseUrl(baseUrl);
  const today = new Date().toISOString().slice(0, 10);
  const staticPaths = ['/', '/about', '/methodology', '/privacy', '/terms', '/disclosure', '/disclaimer', '/accessibility', '/contact', '/sitemap'];

  const urlNodes: string[] = [];

  for (const p of staticPaths) {
    const loc = `${origin}${p}`;
    const alternates = SUPPORTED_LANGUAGES.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${escapeHtml(loc)}?lang=${l.code}" />`
    ).join('\n');
    urlNodes.push(`  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${p === '/' ? '1.0' : '0.5'}</priority>\n${alternates}\n  </url>`);
  }

  for (const comp of comparisons) {
    const pathSegment = comp.generatedOnDemand ? 'compare' : 'comparisons';
    const loc = `${origin}/${pathSegment}/${encodeURIComponent(comp.slug)}`;
    const alternates = SUPPORTED_LANGUAGES.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${escapeHtml(loc)}?lang=${l.code}" />`
    ).join('\n');
    urlNodes.push(`  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${escapeHtml(comp.updatedAt || today)}</lastmod>\n    <priority>0.9</priority>\n${alternates}\n  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlNodes.join('\n')}\n</urlset>`;
}

export function generateRobotsTxt(baseUrl: string): string {
  const origin = resolvePublicSiteBaseUrl(baseUrl);
  return `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
}

export function updateDocumentMeta(params: {
  title: string;
  description: string;
  lang: Language;
  pageSlug: string;
  schema: Record<string, unknown>;
  siteBaseUrl?: string;
}): void {
  if (typeof document === 'undefined') return;
  const meta = getLanguageMeta(params.lang);
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;
  document.title = params.title;

  const setMeta = (selector: string, attr: string, value: string) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };

  setMeta('meta[name="description"]', 'content', params.description);
  setMeta('meta[property="og:title"]', 'content', params.title);
  setMeta('meta[property="og:description"]', 'content', params.description);
  setMeta('meta[name="twitter:title"]', 'content', params.title);
  setMeta('meta[name="twitter:description"]', 'content', params.description);

  let ogLocale = document.querySelector('meta[property="og:locale"]');
  if (!ogLocale) {
    ogLocale = document.createElement('meta');
    ogLocale.setAttribute('property', 'og:locale');
    document.head.appendChild(ogLocale);
  }
  ogLocale.setAttribute('content', meta.ogLocale);

  // Sync dynamic hreflang links across all 12 languages + x-default using sanitized public domain
  document.querySelectorAll('link[data-bc-hreflang="true"]').forEach((node) => node.remove());
  const origin = resolvePublicSiteBaseUrl(params.siteBaseUrl);
  const cleanSlug = params.pageSlug.replace(/^\/+/, '');
  for (const langInfo of SUPPORTED_LANGUAGES) {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = langInfo.code;
    link.href = `${origin}/${encodeURIComponent(cleanSlug).replace(/%2F/g, '/')}?lang=${langInfo.code}`;
    link.setAttribute('data-bc-hreflang', 'true');
    document.head.appendChild(link);
  }
  const xDefault = document.createElement('link');
  xDefault.rel = 'alternate';
  xDefault.hreflang = 'x-default';
  xDefault.href = `${origin}/${encodeURIComponent(cleanSlug).replace(/%2F/g, '/')}`;
  xDefault.setAttribute('data-bc-hreflang', 'true');
  document.head.appendChild(xDefault);

  const scriptEl = document.getElementById('bc-jsonld');
  if (scriptEl) {
    scriptEl.textContent = JSON.stringify(params.schema);
  }
}

export function exportComparisonToHtml(
  page: ComparisonPage,
  lang: Language,
  affiliateLinks: Record<string, NetworkLinks>,
  baseOrigin: string = DEFAULT_SITE_BASE_URL
): string {
  const effectiveLang: Language = page.isSeed
    ? lang === 'ar'
      ? 'ar'
      : 'en'
    : page.articleLang || page.language || lang;
  const meta = getLanguageMeta(effectiveLang);
  const dir = meta.dir;
  const origin = resolvePublicSiteBaseUrl(baseOrigin);
  const pageUrl = `${origin}/${page.generatedOnDemand ? 'compare' : 'comparisons'}/${encodeURIComponent(page.slug)}`;
  const title = pickText(effectiveLang, page.title, page.titleEn);
  const metaTitle = pickText(effectiveLang, page.metaTitle, page.metaTitleEn) || title;
  const metaDesc = pickText(effectiveLang, page.metaDescription, page.metaDescriptionEn);
  const heroSummary = pickText(effectiveLang, page.heroSummary, page.heroSummaryEn);
  const conclusionText = pickText(effectiveLang, page.conclusion || '', page.conclusionEn);
  const conclusionTitle = effectiveLang === 'ar' ? 'الخلاصة والتوصية النهائية' : 'Final Verdict & Conclusion';
  const ctaLabel = effectiveLang === 'ar' ? 'شاهد السعر / اشترِ الآن' : 'Check Price / Buy Now';
  const prosLabel = effectiveLang === 'ar' ? 'المميزات' : 'Pros';
  const consLabel = effectiveLang === 'ar' ? 'العيوب' : 'Cons';
  const bestForLabel = effectiveLang === 'ar' ? 'الأنسب لـ:' : 'Best for:';
  const faqTitle = effectiveLang === 'ar' ? 'الأسئلة الشائعة' : 'Frequently Asked Questions';
  const imgFallbackText =
    effectiveLang === 'ar' ? 'معاينة الصورة غير متاحة' : 'Image preview unavailable';

  const schema = buildJsonLdSchema(
    page,
    effectiveLang,
    pageUrl,
    [
      { name: effectiveLang === 'ar' ? 'الرئيسية' : 'Home', url: origin },
      {
        name: pickText(effectiveLang, page.shortCategory, page.shortCategoryEn) || title,
        url: pageUrl,
      },
    ],
    origin
  );
  const safeSchemaJson = JSON.stringify(schema, null, 2).replace(/</g, '\\u003c');

  const hreflangLinks = [
    ...SUPPORTED_LANGUAGES.map(
      (l) => `  <link rel="alternate" hreflang="${l.code}" href="${escapeHtml(pageUrl)}?lang=${l.code}" />`
    ),
    `  <link rel="alternate" hreflang="x-default" href="${escapeHtml(pageUrl)}" />`,
  ].join('\n');

  const productCards = page.products
    .map((prod) => {
      const { url } = resolveProductAffiliateUrl(prod, affiliateLinks);
      const award = pickText(effectiveLang, prod.awardLabel, prod.awardLabelEn);
      const price =
        effectiveLang === 'ar'
          ? pickText(effectiveLang, prod.priceDisplay, prod.priceDisplayEn)
          : `$${prod.priceNumeric}`;
      const bestFor = pickText(effectiveLang, prod.bestFor, prod.bestForEn);
      const review = pickText(effectiveLang, prod.shortReview, prod.shortReviewEn);
      const imgUrl = sanitizeAffiliateUrl(prod.manualImageUrl || prod.imageUrl || '');
      const pros = pickList(effectiveLang, prod.pros, prod.prosEn)
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join('');
      const cons = pickList(effectiveLang, prod.cons, prod.consEn)
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join('');

      const mediaHtml = imgUrl
        ? `<div class="media"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(prod.name)}" loading="lazy" /></div>`
        : `<div class="media fallback"><strong>${escapeHtml(prod.brand)}</strong><span>${escapeHtml(prod.name)}</span><small>${escapeHtml(imgFallbackText)}</small></div>`;

      return `
      <article class="card">
        ${mediaHtml}
        <div class="card-body">
          <div class="card-head">
            <span class="rank">#${escapeHtml(prod.rank)} · ${escapeHtml(award)}</span>
            <h2>${escapeHtml(prod.name)}</h2>
            <p class="meta">${escapeHtml(prod.brand)} · ${escapeHtml(price)} · ${escapeHtml(prod.rating)}/5</p>
          </div>
          <p class="best-for"><strong>${escapeHtml(bestForLabel)}</strong> ${escapeHtml(bestFor)}</p>
          <p>${escapeHtml(review)}</p>
          <div class="grid">
            <div class="pros"><h3>${escapeHtml(prosLabel)}</h3><ul>${pros}</ul></div>
            <div class="cons"><h3>${escapeHtml(consLabel)}</h3><ul>${cons}</ul></div>
          </div>
          <a class="cta" href="${escapeHtml(url)}" target="_blank" rel="nofollow sponsored noopener noreferrer">${escapeHtml(ctaLabel)}</a>
        </div>
      </article>`;
    })
    .join('\n');

  const faqItems = page.faqs
    .map(
      (f) => `
      <div class="faq">
        <h3>${escapeHtml(pickText(effectiveLang, f.question, f.questionEn))}</h3>
        <p>${escapeHtml(pickText(effectiveLang, f.answer, f.answerEn))}</p>
      </div>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="${effectiveLang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}" />
  <link rel="canonical" href="${escapeHtml(pageUrl)}" />
  <meta property="og:title" content="${escapeHtml(metaTitle)}" />
  <meta property="og:description" content="${escapeHtml(metaDesc)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${escapeHtml(pageUrl)}" />
  <meta property="og:locale" content="${escapeHtml(meta.ogLocale)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${escapeHtml(pageUrl)}" />
  <meta name="twitter:title" content="${escapeHtml(metaTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}" />
${hreflangLinks}
  <script type="application/ld+json">${safeSchemaJson}</script>
  <style>
    *{box-sizing:border-box}
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f8fafc;color:#0f172a;margin:0;line-height:1.7}
    .wrap{max-width:960px;margin:0 auto;padding:28px 18px}
    header{background:#0b1b3a;color:#fff;padding:32px 24px;border-radius:16px;margin-bottom:24px}
    header h1{margin:0 0 10px;font-size:28px;line-height:1.25}
    header p{margin:0;color:#cbd5e1}
    .card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;margin-bottom:20px}
    .media{width:100%;aspect-ratio:16/9;max-height:288px;overflow:hidden;background:#f1f5f9}
    .media img{width:100%;height:100%;object-fit:cover;display:block}
    .media.fallback{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:20px;color:#475569;text-align:center;background:linear-gradient(135deg,#f1f5f9,#e2e8f0)}
    .media.fallback strong{font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:#1d4ed8}
    .media.fallback span{font-size:16px;font-weight:700;color:#0b1b3a}
    .media.fallback small{font-size:12px;color:#64748b}
    .card-body{padding:22px}
    .rank{font-size:13px;color:#047857;font-weight:600}
    .meta{color:#475569;font-size:14px;margin:4px 0 12px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:16px 0}
    @media(max-width:640px){.grid{grid-template-columns:1fr}.card-body{padding:16px}}
    .pros{background:#ecfdf5;border:1px solid #a7f3d0;padding:14px;border-radius:10px}
    .cons{background:#fef2f2;border:1px solid #fecaca;padding:14px;border-radius:10px}
    .pros h3,.cons h3{margin:0 0 8px;font-size:14px}
    .pros ul,.cons ul{margin:0;padding-inline-start:18px;font-size:14px}
    .cta{display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;padding:11px 20px;border-radius:10px;font-weight:600;margin-top:8px}
    .faq{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:16px 20px;margin-bottom:12px}
    .faq h3{margin:0 0 6px;font-size:16px}
    .faq p{margin:0;color:#334155;font-size:14px}
    footer{margin-top:32px;font-size:12px;color:#64748b;text-align:center}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(heroSummary)}</p>
    </header>
    <main>
      ${productCards}
      ${conclusionText ? `<section class="faq"><h2>${escapeHtml(conclusionTitle)}</h2><p>${escapeHtml(conclusionText)}</p></section>` : ''}
      <section>
        <h2>${escapeHtml(faqTitle)}</h2>
        ${faqItems}
      </section>
    </main>
    <footer>
      BestCompare — Independent product reviews. We may earn a small affiliate commission on qualifying purchases at no extra cost to you.
    </footer>
  </div>
</body>
</html>`;
}

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeUseCaseType(raw: unknown): UseCaseType {
  if (raw === 'budget' || raw === 'vs' || raw === 'scenario') return raw;
  return 'scenario';
}

export function extractAffiliateLinksFromGenerated(
  raw: Record<string, unknown>,
  page: ComparisonPage
): Record<string, NetworkLinks> {
  const rawProducts = Array.isArray(raw.products) ? raw.products : [];
  const linksMap: Record<string, NetworkLinks> = {};
  page.products.forEach((product, idx) => {
    const rawProd = (rawProducts[idx] ?? {}) as Record<string, unknown>;
    const rawLinks = (rawProd.affiliateLinks ?? {}) as Record<string, unknown>;
    const safeAmazon =
      sanitizeAffiliateUrl(String(rawLinks.amazon || '')) ||
      sanitizeAffiliateUrl(product.affiliatePlaceholder) ||
      `https://www.amazon.com/s?k=${encodeURIComponent(product.name)}`;
    const safeNoon =
      sanitizeAffiliateUrl(String(rawLinks.noon || '')) ||
      `https://www.noon.com/saudi-ar/search/?q=${encodeURIComponent(product.name)}`;
    const safeAli =
      sanitizeAffiliateUrl(String(rawLinks.aliexpress || '')) ||
      `https://www.aliexpress.com/wholesale?SearchText=${encodeURIComponent(product.name)}`;
    const safeCustom = sanitizeAffiliateUrl(String(rawLinks.custom || rawLinks.saas || ''));
    linksMap[product.id] = {
      amazon: safeAmazon,
      noon: safeNoon,
      aliexpress: safeAli,
      saas: safeCustom,
    };
  });
  return linksMap;
}

export function normalizeGeneratedComparison(
  raw: Record<string, unknown>,
  keyword: string,
  lang: Language
): ComparisonPage {
  const id = `gen-${slugify(keyword)}-${Date.now().toString(36)}`;
  const today = new Date().toISOString().slice(0, 10);

  const rawProducts = Array.isArray(raw.products) ? raw.products : [];
  const rawCols = Array.isArray(raw.comparisonColumns) ? raw.comparisonColumns : [];
  let comparisonColumns = rawCols.slice(0, 4).map((c, idx) => {
    const obj = (c ?? {}) as Record<string, unknown>;
    return {
      key: String(obj.key || `spec_${idx + 1}`).replace(/[^\w-]/g, '_'),
      label: String(obj.label || `Spec ${idx + 1}`),
    };
  });

  // If Gemini returned object-shaped specs without comparisonColumns, infer columns cleanly
  if (comparisonColumns.length === 0 && rawProducts.length > 0) {
    const firstProd = (rawProducts[0] ?? {}) as Record<string, unknown>;
    if (firstProd.specs && typeof firstProd.specs === 'object' && !Array.isArray(firstProd.specs)) {
      comparisonColumns = Object.keys(firstProd.specs as Record<string, unknown>)
        .slice(0, 4)
        .map((k) => ({
          key: k.replace(/[^\w-]/g, '_'),
          label: k
            .replace(/([A-Z])/g, ' $1')
            .replace(/[_-]+/g, ' ')
            .replace(/^\w/, (ch) => ch.toUpperCase())
            .trim(),
        }));
    }
  }

  while (comparisonColumns.length < 4) {
    comparisonColumns.push({
      key: `spec_${comparisonColumns.length + 1}`,
      label: lang === 'ar' ? `معيار ${comparisonColumns.length + 1}` : `Spec ${comparisonColumns.length + 1}`,
    });
  }

  const products: Product[] = rawProducts.slice(0, 5).map((p, idx) => {
    const obj = (p ?? {}) as Record<string, unknown>;
    const name = String(obj.name || `Product #${idx + 1}`);
    const pid = `${id}-p${idx + 1}`;
    const rawSpecsField = obj.specs;
    const specMap = new Map<string, string>();
    const rawSpecsArr = Array.isArray(rawSpecsField) ? rawSpecsField : [];

    if (Array.isArray(rawSpecsField)) {
      for (const s of rawSpecsField) {
        const so = (s ?? {}) as Record<string, unknown>;
        if (so.key) specMap.set(String(so.key), String(so.value ?? '—'));
      }
    } else if (rawSpecsField && typeof rawSpecsField === 'object') {
      for (const [k, v] of Object.entries(rawSpecsField as Record<string, unknown>)) {
        specMap.set(k.replace(/[^\w-]/g, '_'), String(v ?? '—'));
      }
    }

    const specs = comparisonColumns.map((col, sIdx) => ({
      key: col.key,
      value:
        specMap.get(col.key) ||
        String(((rawSpecsArr[sIdx] as Record<string, unknown> | undefined)?.value) ?? '—'),
    }));

    const rawLinks = (obj.affiliateLinks ?? {}) as Record<string, unknown>;
    const safeLink =
      sanitizeAffiliateUrl(String(obj.affiliatePlaceholder || '')) ||
      sanitizeAffiliateUrl(String(rawLinks.amazon || ''));
    const rawImg = sanitizeAffiliateUrl(String(obj.imageUrl || ''));
    const imageQuery = String(obj.imageQuery || `${name} ${String(obj.brand || '')}`).trim();
    const numericPrice = clampNumber(obj.priceNumeric ?? obj.priceUSD, 1, 50000, 99);
    const priceDisplay = String(obj.priceDisplay || `$${numericPrice}`);

    return {
      id: pid,
      rank: idx + 1,
      name,
      brand: String(obj.brand || name.split(' ')[0] || 'Brand'),
      awardLabel: String(obj.awardLabel || obj.badge || (idx === 0 ? 'Best Overall' : 'Recommended')),
      priceDisplay,
      priceNumeric: numericPrice,
      currency: 'USD',
      rating: Number(clampNumber(obj.rating, 3.5, 5.0, 4.5).toFixed(1)),
      reviewCount: Math.round(clampNumber(obj.reviewCount, 10, 500000, 420)),
      bestFor: String(obj.bestFor || ''),
      shortReview: String(obj.shortReview || obj.summary || ''),
      pros: Array.isArray(obj.pros) ? obj.pros.map(String).filter(Boolean).slice(0, 5) : [],
      cons: Array.isArray(obj.cons) ? obj.cons.map(String).filter(Boolean).slice(0, 4) : [],
      specs,
      imageQuery,
      ...(rawImg ? { imageUrl: rawImg } : {}),
      affiliatePlaceholder: safeLink || `https://www.amazon.com/s?k=${encodeURIComponent(name)}`,
      defaultNetwork: 'amazon',
    };
  });

  const rawGuide = (raw.buyingGuide ?? {}) as Record<string, unknown>;
  const rawMistakes = Array.isArray(rawGuide.mistakes) ? rawGuide.mistakes : [];
  const rawUseCases = Array.isArray(raw.useCases) ? raw.useCases : [];
  const rawFaqs = Array.isArray(raw.faqs) ? raw.faqs : [];
  const introText = String(raw.heroSummary || raw.intro || '');
  const conclusionText = String(raw.conclusion || '').trim();
  const categoryText = String(raw.shortCategory || raw.category || keyword);
  const rawSlug = String(raw.slug || '').trim();

  const useCases: UseCasePage[] = rawUseCases.slice(0, 4).map((u, idx) => {
    const uo = (u ?? {}) as Record<string, unknown>;
    return {
      id: `${id}-uc-${idx + 1}`,
      type: normalizeUseCaseType(uo.type),
      title: String(uo.title || ''),
      summary: String(uo.summary || ''),
      verdict: String(uo.verdict || ''),
      recommendedRank: Math.round(clampNumber(uo.recommendedRank, 1, Math.max(1, products.length), 1)),
      vsSecondRank: Math.round(clampNumber(uo.vsSecondRank, 0, Math.max(1, products.length), 0)),
      bullets: Array.isArray(uo.bullets) ? uo.bullets.map(String).filter(Boolean).slice(0, 4) : [],
      createdAt: today,
    };
  });

  return {
    id,
    slug: slugify(rawSlug || String(raw.title || keyword)),
    keyword,
    language: lang,
    articleLang: lang,
    title: String(raw.title || keyword),
    shortCategory: categoryText,
    metaTitle: String(raw.metaTitle || raw.title || keyword),
    metaDescription: String(raw.metaDescription || introText),
    heroSummary: introText,
    ...(conclusionText ? { conclusion: conclusionText } : {}),
    badgeLabel: String(raw.badgeLabel || 'Updated for 2026'),
    updatedAt: today,
    comparisonColumns,
    products,
    faqs: rawFaqs.slice(0, 6).map((f) => {
      const fo = (f ?? {}) as Record<string, unknown>;
      return {
        question: String(fo.question || ''),
        answer: String(fo.answer || ''),
      };
    }),
    buyingGuide: {
      title: String(rawGuide.title || `How to Choose ${keyword}`),
      intro: String(rawGuide.intro || ''),
      mistakes: rawMistakes.slice(0, 5).map((m) => {
        const mo = (m ?? {}) as Record<string, unknown>;
        return {
          title: String(mo.title || ''),
          detail: String(mo.detail || ''),
          tip: String(mo.tip || ''),
        };
      }),
      checklist: Array.isArray(rawGuide.checklist) ? rawGuide.checklist.map(String).filter(Boolean).slice(0, 5) : [],
    },
    useCases,
  };
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
