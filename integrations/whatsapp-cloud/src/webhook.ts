import crypto from 'crypto';

/**
 * Validates incoming Meta webhook subscription challenge.
 */
export function verifyWebhookChallenge(
  mode: string | undefined,
  token: string | undefined,
  challenge: string | undefined,
  expectedVerifyToken: string,
): { valid: boolean; challenge?: string } {
  if (mode === 'subscribe' && token === expectedVerifyToken && challenge) {
    return { valid: true, challenge };
  }
  return { valid: false };
}

/**
 * Validates Meta's X-Hub-Signature-256 header using SHA-256 HMAC.
 */
export function verifySignature(
  rawBody: string,
  signatureHeader: string | undefined,
  appSecret: string,
): boolean {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expectedSignature = crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

  const incomingHash = signatureHeader.substring(7);
  return crypto.timingSafeEqual(
    Buffer.from(incomingHash, 'hex'),
    Buffer.from(expectedSignature, 'hex'),
  );
}
