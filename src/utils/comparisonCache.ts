import JSZip from 'jszip';
import type { LanguageCode } from '../i18n/languages';
import type { ComparisonPage, NetworkLinks } from '../types/comparison';
import {
  exportComparisonToHtml,
  generateRobotsTxt,
  generateSitemapXml,
  triggerFileDownload,
} from './seo';
import { resolvePublicSiteBaseUrl } from './siteUrl';

export const COMPARISONS_CACHE_KEY = 'comparisons_cache';
export const MAX_CACHED_COMPARISONS = 50;

export interface CachedComparisonEntry {
  slug: string;
  query: string;
  language: LanguageCode;
  createdAt: string;
  updatedAt: string;
  hits: number;
  page: ComparisonPage;
}

export type ComparisonsCacheMap = Record<string, CachedComparisonEntry>;

export const TRENDING_QUERIES: Array<{
  queryEn: string;
  queryAr: string;
  langEn: LanguageCode;
  langAr: LanguageCode;
}> = [
  {
    queryEn: 'Best Standing Desks 2026',
    queryAr: 'أفضل مكاتب الوقوف 2026',
    langEn: 'en',
    langAr: 'ar',
  },
  {
    queryEn: 'Wireless Earbuds under $100',
    queryAr: 'أفضل سماعات لاسلكية أقل من 100 دولار',
    langEn: 'en',
    langAr: 'ar',
  },
  {
    queryEn: 'Best Robot Vacuum 2026',
    queryAr: 'أفضل مكنسة روبوت 2026',
    langEn: 'en',
    langAr: 'ar',
  },
  {
    queryEn: 'iPhone 16 Pro vs Samsung S25 Ultra',
    queryAr: 'مقارنة iPhone 16 Pro ضد Samsung S25 Ultra',
    langEn: 'en',
    langAr: 'ar',
  },
  {
    queryEn: 'Best AI Tools for Students',
    queryAr: 'أفضل أدوات الذكاء الاصطناعي للطلاب',
    langEn: 'en',
    langAr: 'ar',
  },
  {
    queryEn: 'Best Budget Mic for Podcasting',
    queryAr: 'أفضل مايكروفون اقتصادي للبودكاست',
    langEn: 'en',
    langAr: 'ar',
  },
];

/**
 * Generates a clean, URL-safe, deterministic slug from any language query.
 * Preserves Unicode letters/digits (e.g., Arabic/CJK/Cyrillic) so distinct non-ASCII queries never collide.
 */
export function normalizeComparisonSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .normalize('NFKC')
    .replace(/['"`’“”!?.,:;()[\]{}\/\\@#$%^&*+=|~<>]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
  return cleaned || 'comparison';
}

/**
 * Lightweight client-side script & language detector for visitor search queries.
 */
export function detectQueryLanguage(query: string, fallback: LanguageCode = 'en'): LanguageCode {
  const text = query.trim();
  if (!text) return fallback;

  if (/[\u0600-\u06FF\u0750-\u077F]/.test(text)) return 'ar';
  if (/[\u0400-\u04FF]/.test(text)) return 'ru';
  if (/[\u3040-\u30FF]/.test(text)) return 'ja';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';

  const lower = ` ${text.toLowerCase()} `;
  if (/\b(mejores|mejor|auriculares|calidad|barato|comparativa|para|con)\b/.test(lower)) return 'es';
  if (/\b(meilleur|meilleurs|comparatif|casque|pas cher|pour|avec|sans)\b/.test(lower)) return 'fr';
  if (/\b(beste|bester|besten|vergleich|günstig|kopfhörer|für|mit)\b/.test(lower)) return 'de';
  if (/\b(melhor|melhores|comparação|fones|barato|custo|benefício)\b/.test(lower)) return 'pt';
  if (/\b(migliore|migliori|confronto|cuffie|economico|per)\b/.test(lower)) return 'it';
  if (/\b(en iyi|karşılaştırma|kulaklık|uygun|fiyat|için)\b/.test(lower)) return 'tr';
  if (/\b(best|vs|versus|under|budget|top|review|cheap|guide|standing|vacuum|earbuds|laptop|phone|mic|tools)\b/.test(lower)) {
    return 'en';
  }

  return fallback;
}

export function buildComparePath(slug: string): string {
  const clean = normalizeComparisonSlug(slug);
  return `/compare/${encodeURIComponent(clean)}`;
}

export function readCompareSlugFromLocation(pathname: string, hash: string): string | null {
  const pathMatch = pathname.match(/^\/compare\/([^/?#]+)\/?$/i);
  if (pathMatch && pathMatch[1]) {
    try {
      return normalizeComparisonSlug(decodeURIComponent(pathMatch[1]));
    } catch {
      return normalizeComparisonSlug(pathMatch[1]);
    }
  }
  const hashMatch = hash.match(/^#\/?compare\/([^/?#]+)\/?$/i);
  if (hashMatch && hashMatch[1]) {
    try {
      return normalizeComparisonSlug(decodeURIComponent(hashMatch[1]));
    } catch {
      return normalizeComparisonSlug(hashMatch[1]);
    }
  }
  return null;
}

export function loadComparisonsCache(): ComparisonsCacheMap {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(COMPARISONS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: ComparisonsCacheMap = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (
        val &&
        typeof val === 'object' &&
        (val as CachedComparisonEntry).page &&
        Array.isArray((val as CachedComparisonEntry).page.products)
      ) {
        const entry = val as CachedComparisonEntry;
        out[key] = {
          slug: entry.slug || key,
          query: String(entry.query || entry.page.keyword || key),
          language: entry.language || entry.page.articleLang || 'en',
          createdAt: String(entry.createdAt || entry.page.updatedAt || new Date().toISOString()),
          updatedAt: String(entry.updatedAt || entry.createdAt || new Date().toISOString()),
          hits: Math.max(1, Number(entry.hits) || 1),
          page: {
            ...entry.page,
            generatedOnDemand: true,
            cachedAt: entry.updatedAt || entry.createdAt || entry.page.cachedAt,
            sourceQuery: entry.query || entry.page.sourceQuery || entry.page.keyword,
          },
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function saveComparisonsCache(cache: ComparisonsCacheMap): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    // Enforce LRU-ish cap so LocalStorage never overflows
    const entries = Object.values(cache).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    const trimmed: ComparisonsCacheMap = {};
    for (const entry of entries.slice(0, MAX_CACHED_COMPARISONS)) {
      trimmed[entry.slug] = entry;
    }
    window.localStorage.setItem(COMPARISONS_CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function upsertCachedComparison(
  cache: ComparisonsCacheMap,
  params: { slug: string; query: string; language: LanguageCode; page: ComparisonPage },
  nowIso: string = new Date().toISOString()
): ComparisonsCacheMap {
  const key = normalizeComparisonSlug(params.slug);
  const existing = cache[key];
  const enrichedPage: ComparisonPage = {
    ...params.page,
    slug: key,
    keyword: params.query,
    sourceQuery: params.query,
    generatedOnDemand: true,
    cachedAt: nowIso,
    articleLang: params.page.articleLang || params.language,
    language: params.page.language || params.language,
  };
  return {
    ...cache,
    [key]: {
      slug: key,
      query: params.query,
      language: params.language,
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso,
      hits: existing ? existing.hits + 1 : 1,
      page: enrichedPage,
    },
  };
}

export function recordCacheHit(
  cache: ComparisonsCacheMap,
  slug: string,
  nowIso: string = new Date().toISOString()
): ComparisonsCacheMap {
  const key = normalizeComparisonSlug(slug);
  const existing = cache[key];
  if (!existing) return cache;
  return {
    ...cache,
    [key]: {
      ...existing,
      hits: existing.hits + 1,
      updatedAt: nowIso,
    },
  };
}

export function deleteCachedComparison(
  cache: ComparisonsCacheMap,
  slug: string
): ComparisonsCacheMap {
  const key = normalizeComparisonSlug(slug);
  const next = { ...cache };
  delete next[key];
  return next;
}

export function listCachedEntries(cache: ComparisonsCacheMap): CachedComparisonEntry[] {
  return Object.values(cache).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function buildStaticCacheFiles(
  cache: ComparisonsCacheMap,
  allComparisons: ComparisonPage[],
  affiliateLinks: Record<string, NetworkLinks>,
  baseUrl?: string
): {
  files: Array<{ path: string; content: string }>;
  sitemapXml: string;
  robotsTxt: string;
  manifestJson: string;
} {
  const origin = resolvePublicSiteBaseUrl(baseUrl);
  const entries = listCachedEntries(cache);
  const mergedForSitemap = [
    ...allComparisons.filter((c) => !entries.some((e) => e.slug === c.slug)),
    ...entries.map((e) => e.page),
  ];

  const sitemapXml = generateSitemapXml(origin, mergedForSitemap);
  const robotsTxt = generateRobotsTxt(origin);
  const files: Array<{ path: string; content: string }> = [
    { path: 'sitemap.xml', content: sitemapXml },
    { path: 'robots.txt', content: robotsTxt },
  ];

  for (const entry of entries) {
    const html = exportComparisonToHtml(
      entry.page,
      entry.language,
      affiliateLinks,
      origin
    );
    files.push({ path: `compare/${entry.slug}/index.html`, content: html });
  }

  const manifestJson = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      siteBaseUrl: origin,
      totalCached: entries.length,
      entries: entries.map((e) => ({
        slug: e.slug,
        url: `${origin}/compare/${encodeURIComponent(e.slug)}`,
        query: e.query,
        language: e.language,
        title: e.page.title,
        hits: e.hits,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
      })),
    },
    null,
    2
  );
  files.push({ path: 'cached-queries.json', content: manifestJson });

  return { files, sitemapXml, robotsTxt, manifestJson };
}

export async function downloadCachedSiteAsZip(
  cache: ComparisonsCacheMap,
  allComparisons: ComparisonPage[],
  affiliateLinks: Record<string, NetworkLinks>,
  baseUrl?: string
): Promise<number> {
  const { files } = buildStaticCacheFiles(cache, allComparisons, affiliateLinks, baseUrl);
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.path, file.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bestcompare-static-cache-${new Date().toISOString().slice(0, 10)}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 500);
  return files.length;
}

export function downloadSingleCachedHtml(
  entry: CachedComparisonEntry,
  affiliateLinks: Record<string, NetworkLinks>,
  baseUrl?: string
): void {
  const origin = resolvePublicSiteBaseUrl(baseUrl);
  const html = exportComparisonToHtml(entry.page, entry.language, affiliateLinks, origin);
  triggerFileDownload(`${entry.slug}-${entry.language}.html`, html, 'text/html;charset=utf-8');
}
