import type { CurrencyCode, LanguageCode } from '../i18n/languages';
import type { AuthSession, LocalUserProfile, ThemeMode } from '../types/comparison';

const USERS_KEY = 'bestcompare_users_v1';

/**
 * Clean AuthAdapter interface so local storage auth can later be swapped
 * for Firebase Auth or Supabase Auth without rewriting UI components.
 */
export interface AuthAdapter {
  register(input: {
    name: string;
    email: string;
    password: string;
    language: LanguageCode;
    currency: CurrencyCode;
    theme: ThemeMode;
  }): Promise<{ ok: boolean; error?: string; session?: AuthSession; user?: LocalUserProfile }>;
  signIn(input: {
    email: string;
    password: string;
  }): Promise<{ ok: boolean; error?: string; session?: AuthSession; user?: LocalUserProfile }>;
  requestPasswordReset(email: string): Promise<{ ok: boolean; message: string }>;
}

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function randomSaltHex(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bufferToHex(bytes.buffer);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const payload = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return bufferToHex(digest);
  }
  // Fallback non-subtle environments (e.g., older test sandboxes)
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash * 31 + payload.charCodeAt(i)) >>> 0;
  }
  return `fb-${hash.toString(16)}`;
}

export function loadLocalUsers(): LocalUserProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalUsers(users: LocalUserProfile[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota issues
  }
}

export function getLocalUserById(userId: string): LocalUserProfile | null {
  return loadLocalUsers().find((u) => u.id === userId) || null;
}

export function updateLocalUser(
  userId: string,
  updater: (user: LocalUserProfile) => LocalUserProfile
): LocalUserProfile | null {
  const users = loadLocalUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  const updated = updater(users[idx]);
  users[idx] = updated;
  saveLocalUsers(users);
  return updated;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export const localAuthAdapter: AuthAdapter = {
  async register({ name, email, password, language, currency, theme }) {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName || cleanName.length < 2) {
      return { ok: false, error: 'Please enter your name (at least 2 characters).' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const users = loadLocalUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const salt = randomSaltHex();
    const passwordHash = await hashPassword(password, salt);
    const now = new Date().toISOString();
    const user: LocalUserProfile = {
      id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      email: cleanEmail,
      passwordHash,
      salt,
      createdAt: now,
      bookmarks: [],
      generatedHistory: [],
      preferredLanguage: language,
      preferredCurrency: currency,
      preferredTheme: theme,
    };
    saveLocalUsers([...users, user]);
    const session: AuthSession = {
      userId: user.id,
      name: user.name,
      email: user.email,
      signedInAt: now,
    };
    return { ok: true, session, user };
  },

  async signIn({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail) || !password) {
      return { ok: false, error: 'Enter both a valid email and password.' };
    }
    const users = loadLocalUsers();
    const found = users.find((u) => u.email === cleanEmail);
    if (!found) {
      return { ok: false, error: 'No local account matches that email.' };
    }
    const candidateHash = await hashPassword(password, found.salt);
    if (candidateHash !== found.passwordHash) {
      return { ok: false, error: 'Incorrect password.' };
    }
    const session: AuthSession = {
      userId: found.id,
      name: found.name,
      email: found.email,
      signedInAt: new Date().toISOString(),
    };
    return { ok: true, session, user: found };
  },

  async requestPasswordReset(email) {
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    return {
      ok: true,
      message: 'Local preview mode: connect Firebase or Supabase Auth to send live reset emails.',
    };
  },
};
