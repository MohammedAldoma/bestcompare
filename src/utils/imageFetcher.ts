const IMG_CACHE_KEY = 'bestcompare_img_cache_v3';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const OPENVERSE_COOLDOWN_MS = 1000 * 60 * 2; // 2 minutes after a 429

export interface ResolvedImage {
  url: string;
  source: 'openverse' | 'wikimedia';
}

interface CacheEntry {
  url: string;
  source: 'openverse' | 'wikimedia';
  savedAt: number;
}

const memoryCache = new Map<string, ResolvedImage>();
const inFlight = new Map<string, Promise<ResolvedImage | null>>();
let storageLoaded = false;
let openverseBlockedUntil = 0;

// Serialize Openverse hits lightly to avoid burst 429 rate-limits
let openverseChain: Promise<void> = Promise.resolve();

const PREFERRED_OPENVERSE_SOURCES = new Set([
  'flickr',
  'wikimedia',
  'stocksnap',
  'rawpixel',
]);

const TECH_OFFICE_HINTS = [
  'desk',
  'office',
  'setup',
  'workspace',
  'ergonomic',
  'headphone',
  'earbud',
  'audio',
  'laptop',
  'monitor',
  'keyboard',
  'mouse',
  'chair',
  'studio',
  'product',
  'hardware',
  'tech',
];

const JUNK_TITLE_REGEX =
  /\.(pdf|djvu|svg|tif|tiff|ogg|webm|gif)(\b|$)|(\b(cardboard|diy|homemade|home-made|box|boxes|toy|toys|cartoon|clipart|clip-art|broken|trash|garbage|ruin|ruins|warehouse|prototype|scrap|pallet|crate|letter|manuscript|document|patent|diagram|poster|map|newspaper|magazine|journal|book|grave|seal|stamp|coin|breach|signature|essays|writings|physiology|examiner|brochure|catalog|leaflet|illustration|sketch|drawing|scan|page\d*|screenshot|logo|icon|coat of arms|flag of|archive|museum|engraving|blueprint|elevation|met\s+dp|design\s+for|ia\s+[a-z0-9]+)\b)/i;

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'pro',
  'max',
  'ultra',
  'plus',
  'mini',
  'gen',
  'product',
  'photo',
  'best',
  'new',
  '2025',
  '2026',
  'electric',
  'dual',
  'motor',
  'series',
]);

export function sanitizeImageUrl(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Allow bundled local asset paths
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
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

export function isSafeImageTitle(title: string): boolean {
  const lower = String(title || '').toLowerCase().trim();
  if (!lower) return false;
  return !JUNK_TITLE_REGEX.test(lower);
}

export function buildProductImageQuery(params: {
  imageQuery?: string;
  name: string;
  brand?: string;
  category?: string;
}): string {
  const explicit = (params.imageQuery || '').trim();
  if (explicit) return explicit;
  const parts = [params.name, params.category || '', 'product photo']
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function normalizeQueryKey(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

function loadCacheFromStorage(): void {
  if (storageLoaded || typeof window === 'undefined') return;
  storageLoaded = true;
  try {
    const raw = window.localStorage.getItem(IMG_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Record<string, CacheEntry>;
    const now = Date.now();
    for (const [k, entry] of Object.entries(parsed)) {
      if (
        entry &&
        typeof entry.url === 'string' &&
        (entry.source === 'openverse' || entry.source === 'wikimedia') &&
        now - Number(entry.savedAt || 0) < CACHE_TTL_MS
      ) {
        const safe = sanitizeImageUrl(entry.url);
        if (safe) {
          memoryCache.set(k, { url: safe, source: entry.source });
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
}

function persistCacheEntry(key: string, value: ResolvedImage): void {
  memoryCache.set(key, value);
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(IMG_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, CacheEntry>) : {};
    parsed[key] = {
      url: value.url,
      source: value.source,
      savedAt: Date.now(),
    };
    window.localStorage.setItem(IMG_CACHE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore quota errors
  }
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 6500
): Promise<{ status: number; data: unknown | null }> {
  if (typeof fetch === 'undefined') return { status: 0, data: null };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return { status: res.status, data: null };
    return { status: res.status, data: await res.json() };
  } catch {
    return { status: 0, data: null };
  } finally {
    clearTimeout(timer);
  }
}

function isLikelyPhotoUrl(url: string): boolean {
  const lower = url.toLowerCase().split('?')[0];
  if (
    lower.endsWith('.pdf') ||
    lower.includes('.pdf/') ||
    lower.includes('.pdf.') ||
    lower.endsWith('.djvu') ||
    lower.includes('.djvu/') ||
    lower.endsWith('.ogg') ||
    lower.endsWith('.webm') ||
    lower.endsWith('.tif') ||
    lower.endsWith('.tiff') ||
    lower.endsWith('.svg') ||
    lower.endsWith('.gif')
  ) {
    return false;
  }
  return true;
}

function extractTokens(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !STOP_WORDS.has(tok));
}

function scoreCandidate(
  titleAndTags: string,
  tokens: string[],
  width?: number,
  height?: number,
  source?: string
): number {
  const lowerTitle = titleAndTags.toLowerCase();
  if (!isSafeImageTitle(lowerTitle)) return -1;

  // Enforce strict minimum resolution & landscape-friendly aspect ratio
  if (typeof width === 'number' && typeof height === 'number' && width > 0 && height > 0) {
    if (width < 500 || height < 280) return -1;
    const ratio = height / width;
    if (ratio > 1.35) return -1;
  }

  let matchCount = 0;
  for (const tok of tokens) {
    if (lowerTitle.includes(tok)) {
      matchCount += 1;
    }
  }
  if (matchCount === 0) return -1;

  let score = matchCount * 10;

  if (source && PREFERRED_OPENVERSE_SOURCES.has(source.toLowerCase())) {
    score += 8;
  }
  if (TECH_OFFICE_HINTS.some((hint) => lowerTitle.includes(hint))) {
    score += 4;
  }
  // Prefer landscape images suited to aspect-[16/9]
  if (typeof width === 'number' && typeof height === 'number' && width >= height) {
    score += 4;
  }
  return score;
}

function deriveCategoryFallback(query: string): string | null {
  const cleaned = query
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\b\d+(x\d+)?\b/g, ' ')
    .replace(/\b(product|photo|image|wood|office|setup|ergonomic|home|modern)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = cleaned.split(' ').filter((w) => w.length >= 3);
  if (words.length <= 2) return null;
  const tail = words.slice(-2).join(' ');
  return tail.toLowerCase() === cleaned.toLowerCase() ? null : tail;
}

async function fetchFromOpenverse(query: string): Promise<string | null> {
  if (Date.now() < openverseBlockedUntil) return null;

  let result: string | null = null;
  const task = openverseChain.then(async () => {
    if (Date.now() < openverseBlockedUntil) return;
    const cleanQ = query.trim();
    const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
      cleanQ
    )}&page_size=10&license_type=commercial`;
    const { status, data } = await fetchJsonWithTimeout(url);
    if (status === 429) {
      openverseBlockedUntil = Date.now() + OPENVERSE_COOLDOWN_MS;
      return;
    }
    const payload = data as {
      results?: Array<{
        title?: string;
        thumbnail?: string;
        url?: string;
        source?: string;
        width?: number;
        height?: number;
        tags?: Array<{ name?: string }>;
      }>;
    } | null;

    const results = Array.isArray(payload?.results) ? payload.results : [];
    const tokens = extractTokens(query);

    let bestUrl: string | null = null;
    let bestScore = -1;
    for (const item of results) {
      const candidate = sanitizeImageUrl(item?.thumbnail) || sanitizeImageUrl(item?.url);
      if (!candidate || !candidate.startsWith('https://') || !isLikelyPhotoUrl(candidate)) {
        continue;
      }
      // Enforce minimum reported width on Openverse results
      if (typeof item?.width === 'number' && item.width < 500) {
        continue;
      }
      const tagText = Array.isArray(item?.tags)
        ? item.tags.map((t) => t?.name || '').join(' ')
        : '';
      const score = scoreCandidate(
        `${item?.title || ''} ${tagText}`,
        tokens,
        item?.width,
        item?.height,
        item?.source
      );
      if (score > bestScore) {
        bestScore = score;
        bestUrl = candidate;
      }
    }
    result = bestUrl;
    await new Promise((r) => setTimeout(r, 250));
  });

  openverseChain = task.catch(() => {});
  await task;
  return result;
}

const wikiListCache = new Map<string, string[]>();

async function queryWikimediaList(searchTerm: string, tokens: string[]): Promise<string[]> {
  const cacheKey = normalizeQueryKey(searchTerm);
  const cachedList = wikiListCache.get(cacheKey);
  if (cachedList) return cachedList;

  const gsr = `filetype:bitmap ${searchTerm}`.trim();
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
    gsr
  )}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=640&format=json&origin=*`;
  const { data } = await fetchJsonWithTimeout(url);
  const payload = data as {
    query?: {
      pages?: Record<
        string,
        {
          title?: string;
          imageinfo?: Array<{
            thumburl?: string;
            url?: string;
            width?: number;
            height?: number;
            mime?: string;
          }>;
        }
      >;
    };
  } | null;

  const pages = payload?.query?.pages ? Object.values(payload.query.pages) : [];
  const scored: Array<{ url: string; score: number }> = [];

  for (const page of pages) {
    const title = page?.title || '';
    const info = page?.imageinfo?.[0];
    const mime = (info?.mime || '').toLowerCase();
    if (mime && mime !== 'image/jpeg' && mime !== 'image/png' && mime !== 'image/webp') {
      continue;
    }
    const candidate = sanitizeImageUrl(info?.thumburl) || sanitizeImageUrl(info?.url);
    if (!candidate || !candidate.startsWith('https://') || !isLikelyPhotoUrl(candidate)) {
      continue;
    }
    const score = scoreCandidate(title, tokens, info?.width, info?.height, 'wikimedia');
    if (score >= 0) {
      scored.push({ url: candidate, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const uniqueUrls = Array.from(new Set(scored.map((s) => s.url)));
  wikiListCache.set(cacheKey, uniqueUrls);
  return uniqueUrls;
}

async function fetchFromWikimedia(query: string, variantIndex = 0): Promise<string | null> {
  const tokens = extractTokens(query);
  const exactList = await queryWikimediaList(query, tokens);
  if (exactList.length > 0) {
    return exactList[variantIndex % exactList.length];
  }

  const category = deriveCategoryFallback(query);
  if (category) {
    const catList = await queryWikimediaList(category, extractTokens(category));
    if (catList.length > 0) {
      return catList[variantIndex % catList.length];
    }
  }
  return null;
}

/**
 * Fetches a real commercial-safe product photo using Openverse API first,
 * falling back to Wikimedia Commons API. Returns null if both fail or only
 * return low-quality/irrelevant candidates so the UI shows a compact branded fallback.
 */
export async function fetchRealProductImage(
  query: string,
  variantIndex = 0
): Promise<ResolvedImage | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;
  loadCacheFromStorage();

  const key = `${normalizeQueryKey(trimmed)}::${variantIndex}`;
  const cached = memoryCache.get(key);
  if (cached) return cached;

  const pending = inFlight.get(key);
  if (pending) return pending;

  const promise = (async (): Promise<ResolvedImage | null> => {
    // 1. Openverse API (strict junk filtering + trusted source preference + 429 cooldown)
    const openverseUrl = await fetchFromOpenverse(trimmed);
    if (openverseUrl) {
      const result: ResolvedImage = { url: openverseUrl, source: 'openverse' };
      persistCacheEntry(key, result);
      return result;
    }

    // 2. Fallback: Wikimedia Commons API (bitmap-only + strict filtering + diversity)
    const wikiUrl = await fetchFromWikimedia(trimmed, variantIndex);
    if (wikiUrl) {
      const result: ResolvedImage = { url: wikiUrl, source: 'wikimedia' };
      persistCacheEntry(key, result);
      return result;
    }

    return null;
  })().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);
  return promise;
}
