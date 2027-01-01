export const ADMIN_PIN_STORAGE_KEY = "bestcompare_admin_pin_hash_v1";

// SHA-256 digest of the salted default PIN; plaintext is never stored or displayed.
const DEFAULT_PIN_HASH =
  "06203eec6b4486da1a952308d8ee34c7cbcd19b3bbdbadc2d7bd4b029dcf621d";

const PIN_SALT_PREFIX = "bestcompare-pin:";

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = "";
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, "0");
  }
  return out;
}

export async function hashAdminPin(pin: string): Promise<string> {
  const encoded = new TextEncoder().encode(`${PIN_SALT_PREFIX}${pin.trim()}`);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
  return toHex(digest);
}

function getStoredPinHash(): string {
  if (typeof window === "undefined" || !window.localStorage) {
    return DEFAULT_PIN_HASH;
  }
  try {
    const stored = window.localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    if (stored && /^[a-f0-9]{64}$/i.test(stored.trim())) {
      return stored.trim().toLowerCase();
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_PIN_HASH;
}

export function hasCustomAdminPin(): boolean {
  if (typeof window === "undefined" || !window.localStorage) {
    return false;
  }
  try {
    const stored = window.localStorage.getItem(ADMIN_PIN_STORAGE_KEY);
    return Boolean(
      stored &&
      /^[a-f0-9]{64}$/i.test(stored.trim()) &&
      stored.trim().toLowerCase() !== DEFAULT_PIN_HASH,
    );
  } catch {
    return false;
  }
}

export async function verifyAdminPin(input: string): Promise<boolean> {
  const cleaned = input.trim();
  if (!cleaned || cleaned.length < 4 || cleaned.length > 32) {
    return false;
  }
  const candidateHash = await hashAdminPin(cleaned);
  const expectedHash = getStoredPinHash();
  if (candidateHash.length !== expectedHash.length) {
    return false;
  }
  // Constant-time string comparison
  let diff = 0;
  for (let i = 0; i < candidateHash.length; i += 1) {
    diff |= candidateHash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}

export async function changeAdminPin(
  currentPin: string,
  newPin: string,
): Promise<{ ok: boolean; error?: string }> {
  const validCurrent = await verifyAdminPin(currentPin);
  if (!validCurrent) {
    return { ok: false, error: "Current PIN is incorrect." };
  }
  const next = newPin.trim();
  if (!/^[a-zA-Z0-9]{4,16}$/.test(next)) {
    return { ok: false, error: "New PIN must be 4 to 16 letters or digits." };
  }
  const nextHash = await hashAdminPin(next);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(ADMIN_PIN_STORAGE_KEY, nextHash);
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Could not save the new PIN in browser storage.",
    };
  }
}

export function resetAdminPinToDefault(): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(ADMIN_PIN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
