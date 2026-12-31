export const DEFAULT_SITE_BASE_URL = 'https://bestcompare.example.com';

const INTERNAL_HOST_EXACT = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  '[::1]',
]);

const INTERNAL_HOST_SUFFIXES = [
  '.run.app',
  '.internal',
  '.local',
  '.googleusercontent.com',
  '.webcontainer.io',
  '.localhost',
];

const INTERNAL_HOST_PREFIXES = ['ais-dev-', 'ais-pre-'];

export function isInternalOrPreviewHost(hostname: string): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return true;
  if (INTERNAL_HOST_EXACT.has(host)) return true;
  if (INTERNAL_HOST_PREFIXES.some((prefix) => host.startsWith(prefix))) return true;
  if (INTERNAL_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) return true;
  if (host.includes('.aistudio.')) return true;
  if (/^10\.\d+\.\d+\.\d+$/.test(host)) return true;
  if (/^192\.168\.\d+\.\d+$/.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\.\d+\.\d+$/.test(host)) return true;
  return false;
}

export interface SiteBaseUrlValidation {
  valid: boolean;
  normalized: string;
  error?: string;
}

export function validateSiteBaseUrl(raw: string): SiteBaseUrlValidation {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalized: DEFAULT_SITE_BASE_URL };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalized: DEFAULT_SITE_BASE_URL,
      error: 'Enter a valid https:// domain URL.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      normalized: DEFAULT_SITE_BASE_URL,
      error: 'Only https:// or http:// public URLs are allowed.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      valid: false,
      normalized: DEFAULT_SITE_BASE_URL,
      error: 'Credentials are not allowed in the public domain URL.',
    };
  }

  if (isInternalOrPreviewHost(parsed.hostname)) {
    return {
      valid: false,
      normalized: DEFAULT_SITE_BASE_URL,
      error: 'Local, preview, or internal cloud URLs cannot be used as the public site URL.',
    };
  }

  // Strip query, hash, and trailing slashes; preserve optional subpath cleanly
  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  const normalized = `${parsed.protocol}//${parsed.host}${cleanPath}`;
  return { valid: true, normalized };
}

export function resolvePublicSiteBaseUrl(configured?: string): string {
  if (!configured || !configured.trim()) {
    return DEFAULT_SITE_BASE_URL;
  }
  const result = validateSiteBaseUrl(configured);
  return result.valid ? result.normalized : DEFAULT_SITE_BASE_URL;
}

const SENSITIVE_PATTERNS: RegExp[] = [
  /\bhttps?:\/\/localhost(?::\d+)?/i,
  /\bhttps?:\/\/127\.0\.0\.1(?::\d+)?/i,
  /\bhttps?:\/\/0\.0\.0\.0(?::\d+)?/i,
  /ais-dev-[a-z0-9-]*\.run\.app/i,
  /ais-pre-[a-z0-9-]*\.run\.app/i,
  /\.run\.app\b/i,
  /\bGEMINI_API_KEY\b/,
  /\bAIza[0-9A-Za-z_-]{20,}\b/,
  /bestcompare_admin_pin_hash_v1/i,
  /\badminPin\b/i,
];

export function containsInternalOrSensitiveData(output: string): boolean {
  return SENSITIVE_PATTERNS.some((pattern) => pattern.test(output));
}
