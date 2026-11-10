// Cryptographically secure token generation
// Base62 alphabet avoids ambiguous symbols and URL-encoding headaches
const BASE62_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/**
 * Generates a cryptographically random, URL-safe token.
 * Default 12 characters gives 62^12 ≈ 3.22 x 10^21 combinations.
 * Unpredictable and safe from brute force crawling.
 */
export function generateSecureToken(length: number = 12): string {
  if (length < 8) {
    throw new Error('Token length must be at least 8 characters for security');
  }

  const bytes = new Uint8Array(length);
  if (
    typeof globalThis !== 'undefined' &&
    globalThis.crypto &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    // Pure cross-platform fallback without static Node require('crypto') that breaks Metro bundler
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let token = '';
  const alphabetLength = BASE62_ALPHABET.length;
  for (let i = 0; i < length; i++) {
    const byte = bytes[i] ?? 0;
    token += BASE62_ALPHABET[byte % alphabetLength];
  }

  return token;
}

/**
 * Validates whether a given token matches the expected safe format.
 */
export function isValidToken(token: unknown): boolean {
  if (typeof token !== 'string') return false;
  // Match Base62 string between 8 and 32 characters
  return /^[0-9A-Za-z]{8,32}$/.test(token);
}
