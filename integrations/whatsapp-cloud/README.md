# WhatsApp Cloud API Integration (Optional / Future Phase)

This module provides an optional, zero-cost, self-hostable scaffold for Meta's official WhatsApp Cloud API.

## Principles

1. **Zero Unofficial Automation**: No Puppeteer, no Baileys, no reverse-engineered WhatsApp Web protocols.
2. **Zero External Paid Libraries**: Implemented with native `fetch` and Node.js Web Crypto / `crypto` module.
3. **Optional by Design**: The core wedding platform functions completely without WhatsApp Cloud API. In the default configuration, parents share links directly via the Android Native Share sheet.

## Meta Free Tier Information

Meta provides 1,000 free service conversations per month on WhatsApp Cloud API, which is more than sufficient for wedding RSVP acknowledgments.

## Setup Instructions (When Ready to Activate)

1. Register at [Meta for Developers](https://developers.facebook.com/).
2. Create an App of type "Business" and add "WhatsApp".
3. Obtain your Test / Production `PHONE_NUMBER_ID` and System User `ACCESS_TOKEN`.
4. Configure a webhook callback URL pointing to your self-hosted Caddy endpoint: `https://api.yourdomain.com/webhooks/whatsapp`.
5. Set `WHATSAPP_API_ENABLED=true` in your `.env`.
