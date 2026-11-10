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
