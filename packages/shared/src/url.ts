import { EventType } from '@wedding/contracts';

/**
 * Builds the canonical public invitation URL for a guest.
 * CRITICAL PRIVACY INVARIANT: Never include guest names in the URL path.
 * URLs rely solely on cryptographically random, unguessable tokens.
 */
export function buildInvitationUrl(baseUrl: string, token: string): string {
  if (!baseUrl) {
    throw new Error('baseUrl is required to construct invitation URL');
  }
  const cleanBase = baseUrl.replace(/\/+$/, '');
  return `${cleanBase}/invite/${encodeURIComponent(token)}`;
}

/**
 * Formats a respectful, personalized WhatsApp / Native Share message
 * for parents to share directly with the guest.
 */
export function buildShareMessage(
  guestName: string,
  eventType: EventType,
  invitationUrl: string,
): string {
  const eventName = eventType === 'baraat' ? 'Baraat' : 'Walima';
  return (
    `Assalam-o-Alaikum ${guestName.trim()},\n\n` +
    `You are cordially invited to celebrate the auspicious wedding ceremony of Hafsha & Zeeshan (${eventName}).\n\n` +
    `Please view your personalized digital invitation here:\n${invitationUrl}\n\n` +
    `We look forward to welcoming you and celebrating this joyous occasion together!`
  );
}
