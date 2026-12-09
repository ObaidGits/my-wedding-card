import { describe, it, expect } from 'vitest';
import {
  generateSecureToken,
  isValidToken,
  generatePairingCode,
  generateDeviceToken,
} from './token';
import { buildInvitationUrl, buildShareMessage } from './url';
import {
  formatEventTitle,
  sanitizeInput,
  formatPersonalizedGreeting,
  formatWebGreeting,
  formatGuestNameTitleCase,
} from './format';

describe('Shared Utilities', () => {
  describe('Token Generation & Validation', () => {
    it('generates random tokens of specified length', () => {
      const token1 = generateSecureToken(12);
      const token2 = generateSecureToken(12);

      expect(token1).toHaveLength(12);
      expect(token2).toHaveLength(12);
      expect(token1).not.toEqual(token2);
    });

    it('generates formatted human-friendly pairing codes', () => {
      const code1 = generatePairingCode();
      const code2 = generatePairingCode();

      expect(code1).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
      expect(code2).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
      expect(code1).not.toEqual(code2);
    });

    it('generates high-entropy device tokens prefixed with dt_', () => {
      const dt1 = generateDeviceToken();
      const dt2 = generateDeviceToken();

      expect(dt1).toMatch(/^dt_[0-9a-f]{64}$/);
      expect(dt2).toMatch(/^dt_[0-9a-f]{64}$/);
      expect(dt1).not.toEqual(dt2);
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

    it('generates warm parent share message for Baraat and Both', () => {
      const message = buildShareMessage(
        'Uncle Tariq',
        'baraat',
        'https://wedding.example/invite/AbCd1234',
      );
      expect(message).toContain('Uncle Tariq');
      expect(message).toContain('Baraat');
      expect(message).toContain('https://wedding.example/invite/AbCd1234');

      const bothMsg = buildShareMessage('', 'both', 'https://wedding.example/invite/AbCd1234');
      expect(bothMsg).toContain('Assalam-o-Alaikum Honored Guest');
      expect(bothMsg).toContain('Baraat & Walima');
    });
  });

  describe('Formatting & Sanitization', () => {
    it('formats event titles correctly', () => {
      expect(formatEventTitle('baraat')).toBe('Baraat Celebration');
      expect(formatEventTitle('walima')).toBe('Walima Reception');
      expect(formatEventTitle('both')).toBe('Baraat & Walima Celebrations');
    });

    it('sanitizes dangerous characters', () => {
      expect(sanitizeInput('<script>alert(1)</script> Uncle')).toBe('scriptalert(1)/script Uncle');
    });

    it('formats personalized greetings according to style preferences', () => {
      expect(formatPersonalizedGreeting('MD Faizan', 'formal_family')).toBe('MD Faizan & Family');
      expect(formatPersonalizedGreeting('Tariq Anwar', 'formal_family')).toBe(
        'Mr. Tariq Anwar & Family',
      );
      expect(formatPersonalizedGreeting('Tariq Anwar and Family', 'formal_family')).toBe(
        'Tariq Anwar and Family',
      );
      expect(formatPersonalizedGreeting('Tariq Anwar', 'formal_individual')).toBe(
        'Mr. Tariq Anwar',
      );
      expect(formatPersonalizedGreeting('Tariq Anwar', 'cordial')).toBe('Tariq Anwar');
      // Edge cases: female honorifics, empty string, already formatted titles
      expect(formatPersonalizedGreeting('Ms. Aisha', 'formal_individual')).toBe('Ms. Aisha');
      expect(formatPersonalizedGreeting('Mrs. Amina', 'formal_family')).toBe('Mrs. Amina & Family');
      expect(formatPersonalizedGreeting('', 'formal_family')).toBe('Honoured Guest & Family');
      expect(formatPersonalizedGreeting('   ', 'formal_individual')).toBe('Honoured Guest');
    });

    it('formats warm web greeting for guest landing screen', () => {
      expect(formatWebGreeting('MD Faizan')).toBe('Dear MD Faizan');
      expect(formatWebGreeting('Uncle Tariq')).toBe('Dear Uncle Tariq');
      expect(formatWebGreeting('Dear Farhan')).toBe('Dear Farhan');
      expect(formatWebGreeting('')).toBe('Dear Guest');
      expect(formatWebGreeting('   ')).toBe('Dear Guest');
    });

    it('normalizes voice-typed and messy guest names cleanly', () => {
      expect(formatGuestNameTitleCase('dr hamza khan')).toBe('Dr. Hamza Khan');
      expect(formatGuestNameTitleCase('uncle   tariq and family')).toBe('Uncle Tariq and Family');
      expect(formatGuestNameTitleCase('md faizan & family')).toBe('MD Faizan & Family');
      expect(formatGuestNameTitleCase('mrs. amina begum')).toBe('Mrs. Amina Begum');
      expect(formatGuestNameTitleCase('TARIQ ANWAR')).toBe('Tariq Anwar');
      expect(formatGuestNameTitleCase('   ')).toBe('');
    });
  });
});
