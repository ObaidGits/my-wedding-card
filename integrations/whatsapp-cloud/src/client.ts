import { WhatsAppConfig, WhatsAppTextMessagePayload } from './types';

export class WhatsAppCloudClient {
  private baseUrl: string;

  constructor(private config: WhatsAppConfig) {
    const version = config.apiVersion || 'v21.0';
    this.baseUrl = `https://graph.facebook.com/${version}/${config.phoneNumberId}`;
  }

  async sendTextMessage(to: string, message: string, previewUrl = true): Promise<unknown> {
    const payload: WhatsAppTextMessagePayload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to.replace(/[^0-9]/g, ''),
      type: 'text',
      text: {
        body: message,
        preview_url: previewUrl,
      },
    };

    const res = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(`WhatsApp API error: ${JSON.stringify(data)}`);
    }
    return data;
  }
}
