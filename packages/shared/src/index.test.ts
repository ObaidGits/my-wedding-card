import { describe, it, expect } from 'vitest';
import { generateSecureToken, isValidToken } from './token';
import { buildInvitationUrl, buildShareMessage } from './url';
import { formatEventTitle, sanitizeInput } from './format';

describe('Shared Utilities', () => {
  describe('Token Generation & Validation', () => {
    it('generates random tokens of specified length', () => {
      const token1 = generateSecureToken(12);
      const token2 = generateSecureToken(12);

      expect(token1).toHaveLength(12);
      expect(token2).toHaveLength(12);
      expect(token1).not.toEqual(token2);
    });

    it('validates tokens correctly', () => {
      const valid = generateSecureToken(16);
      expect(isValidToken(valid)).toBe(true);

      expect(isValidToken('')).toBe(false);
      expect(isValidToken('too-short')).toBe(false); // contains hyphen
      expect(isValidToken('12345')).toBe(false); // less than 8 chars
      expect(isValidToken(null)).toBe(false);
    });
  });

  describe('URL & Sharing Construction', () => {
    it('constructs privacy-preserving invitation URL without guest name', () => {
      const url = buildInvitationUrl('https://hafsha-zeeshan.wedding/', 'AbCd1234EfGh');
      expect(url).toBe('https://hafsha-zeeshan.wedding/invite/AbCd1234EfGh');
      expect(url).not.toContain('Hafsha');
      expect(url).not.toContain('Guest');
    });

    it('generates warm parent share message for Baraat', () => {
      const message = buildShareMessage(
        'Uncle Tariq',
        'baraat',
        'https://wedding.example/invite/AbCd1234',
      );
      expect(message).toContain('Uncle Tariq');
      expect(message).toContain('Baraat');
      expect(message).toContain('https://wedding.example/invite/AbCd1234');
    });
  });

  describe('Formatting & Sanitization', () => {
    it('formats event titles correctly', () => {
      expect(formatEventTitle('baraat')).toBe('Baraat Celebration');
      expect(formatEventTitle('walima')).toBe('Walima Reception');
    });

    it('sanitizes dangerous characters', () => {
      expect(sanitizeInput('<script>alert(1)</script> Uncle')).toBe('scriptalert(1)/script Uncle');
    });
  });
});
