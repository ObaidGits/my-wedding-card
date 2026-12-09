import { EventType } from '@wedding/contracts';

/**
 * Returns formatted event title
 */
export function formatEventTitle(eventType: EventType): string {
  switch (eventType) {
    case 'baraat':
      return 'Baraat Celebration';
    case 'walima':
      return 'Walima Reception';
    case 'both':
      return 'Baraat & Walima Celebrations';
    default:
      return 'Wedding Celebration';
  }
}

/**
 * Sanitizes user input string for safe display and logging.
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Strip basic HTML tags
    .trim();
}

/**
 * Formats ISO date string to a human-readable format.
 */
export function formatFriendlyDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

/**
 * Formats personalized greeting based on style.
 */
export function formatPersonalizedGreeting(
  guestName: string,
  style: 'formal_family' | 'formal_individual' | 'cordial' = 'formal_family',
): string {
  const clean = sanitizeInput(guestName);
  if (!clean) {
    return style === 'formal_family' ? 'Honoured Guest & Family' : 'Honoured Guest';
  }

  const titlePrefixRegex = /^(Mr\.|Mrs\.|Ms\.|Miss|Dr\.|Prof\.|Janab|Md\.|Md|Syed|Syeda)/i;

  switch (style) {
    case 'formal_family': {
      if (titlePrefixRegex.test(clean)) {
        return clean.toLowerCase().includes('family') ? clean : `${clean} & Family`;
      }
      return clean.toLowerCase().includes('family') ? clean : `Mr. ${clean} & Family`;
    }
    case 'formal_individual': {
      if (titlePrefixRegex.test(clean)) {
        return clean;
      }
      return `Mr. ${clean}`;
    }
    case 'cordial':
    default:
      return clean;
  }
}

/**
 * Formats warm website greeting for guest landing screen.
 * Example: 'MD Faizan' -> 'Dear MD Faizan'
 */
export function formatWebGreeting(guestName: string): string {
  const clean = sanitizeInput(guestName);
  if (!clean) {
    return 'Dear Guest';
  }
  if (/^dear\s+/i.test(clean)) {
    return clean;
  }
  return `Dear ${clean}`;
}

const HONORIFIC_MAP: Record<string, string> = {
  mr: 'Mr.',
  'mr.': 'Mr.',
  mrs: 'Mrs.',
  'mrs.': 'Mrs.',
  ms: 'Ms.',
  'ms.': 'Ms.',
  dr: 'Dr.',
  'dr.': 'Dr.',
  prof: 'Prof.',
  'prof.': 'Prof.',
  md: 'MD',
  'md.': 'MD',
};

const LOWERCASE_CONNECTORS = new Set(['and', 'of', 'the', 'with']);

/**
 * Normalizes messy or voice-typed guest names into clean Title Case.
 * Preserves common honorifics (Mr., Mrs., Ms., Dr., Prof., MD) and hyphenated parts.
 */
export function formatGuestNameTitleCase(input: string): string {
  const clean = sanitizeInput(input).replace(/\s+/g, ' ');
  if (!clean) return '';

  return clean
    .split(' ')
    .map((word, idx) => {
      if (!word) return word;
      if (word === '&') return '&';

      const lower = word.toLowerCase();
      const honorific = HONORIFIC_MAP[lower];
      if (honorific) return honorific;

      if (idx > 0 && LOWERCASE_CONNECTORS.has(lower)) {
        return lower;
      }

      const isAllLower = word === lower;
      const isAllUpperLong = word === word.toUpperCase() && word.length > 2;

      return word
        .split('-')
        .map((part) => {
          if (!part) return part;
          if (isAllLower || isAllUpperLong) {
            return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
          }
          return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join('-');
    })
    .join(' ');
}
