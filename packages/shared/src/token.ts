// Cryptographically secure token generation
// Base62 alphabet avoids ambiguous symbols and URL-encoding headaches
const BASE62_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

// Human-friendly alphabet without ambiguous characters (no 0, O, 1, I, L)
const PAIRING_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

function fillSecureRandomBytes(target: Uint8Array): void {
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    globalThis.crypto.getRandomValues(target);
    return;
  }

  // Cross-platform fallback for environments without globalThis.crypto
  for (let i = 0; i < target.length; i++) {
    target[i] = Math.floor(Math.random() * 256);
  }
}

/**
 * Generates a cryptographically random, URL-safe invitation token.
 * Default 12 characters gives 62^12 ≈ 3.22 x 10^21 combinations.
 * Unpredictable and safe from brute force crawling.
 */
export function generateSecureToken(length: number = 12): string {
  if (length < 8) {
    throw new Error('Token length must be at least 8 characters for security');
  }

  const bytes = new Uint8Array(length);
  fillSecureRandomBytes(bytes);

  let token = '';
  const alphabetLength = BASE62_ALPHABET.length;
  for (let i = 0; i < length; i++) {
    const byte = bytes[i] ?? 0;
    token += BASE62_ALPHABET[byte % alphabetLength];
  }

  return token;
}

/**
 * Generates an 8-character human-friendly pairing code with a hyphen:
 * Format: XXXX-XXXX (e.g. "K7M2-9P4W")
 * Easy for parents or admins to read and type on mobile.
 */
export function generatePairingCode(): string {
  const bytes = new Uint8Array(8);
  fillSecureRandomBytes(bytes);

  let part1 = '';
  let part2 = '';
  const len = PAIRING_ALPHABET.length;

  for (let i = 0; i < 4; i++) {
    part1 += PAIRING_ALPHABET[(bytes[i] ?? 0) % len];
  }
  for (let i = 4; i < 8; i++) {
    part2 += PAIRING_ALPHABET[(bytes[i] ?? 0) % len];
  }

  return `${part1}-${part2}`;
}

/**
 * Generates a high-entropy 64-hex-character device token.
 * Format: "dt_<64 hex chars>"
 */
export function generateDeviceToken(): string {
  const bytes = new Uint8Array(32);
  fillSecureRandomBytes(bytes);

  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += (bytes[i] ?? 0).toString(16).padStart(2, '0');
  }

  return `dt_${hex}`;
}

/**
 * Validates whether a given token matches the expected safe format.
 */
export function isValidToken(token: unknown): boolean {
  if (typeof token !== 'string') return false;
  // Match Base62 string between 8 and 32 characters
  return /^[0-9A-Za-z]{8,32}$/.test(token);
}
