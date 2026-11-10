# Zero-Cost & Open-Source Dependency Policy

## 1. Core Mandate

The Wedding Invitation Platform must remain **100% independent of paid commercial cloud subscriptions, commercial SDKs, and per-message/per-request fees**. Every technology choice in this repository is strictly open-source, self-hostable, and free of proprietary vendor lock-in.

---

## 2. Prohibited Services vs. Approved Open-Source Stack

| Category                   | Prohibited Paid / Hosted Services                        | Approved Zero-Cost Open-Source Solution                                          |
| -------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Hosting & Compute**      | Vercel, Netlify Pro, AWS EC2 / ECS, Heroku, Railway Paid | Self-hosted Ubuntu Linux + Node.js 24 + Caddy / Docker                           |
| **Database**               | Supabase Paid, Neon, PlanetScale, AWS RDS, MongoDB Atlas | Embedded SQLite 3 with Write-Ahead Logging (WAL) via `better-sqlite3`            |
| **Authentication**         | Auth0, Clerk, Firebase Auth                              | Cryptographically secure admin tokens (`x-admin-token`) with SHA-256             |
| **Messaging & WhatsApp**   | Twilio, MessageBird, Vonage, unofficial paid scrapers    | Android Native Share Sheet (`Share.share()`) + optional Meta Cloud API free tier |
| **PDF & Image Rendering**  | CloudConvert, PDFShift, paid screenshot APIs             | Client-side Canvas rendering / Pure HTML5 & CSS Print / Open-source PDF-lib      |
| **Reverse Proxy & SSL**    | Cloudflare Paid Tiers, Paid SSL Certificates             | Caddy Server (Free automatic Let's Encrypt / ZeroSSL)                            |
| **Continuous Integration** | Paid CircleCI / TravisCI plans                           | Standard free GitHub Actions (Ubuntu runner)                                     |

---

## 3. Dependency Evaluation Criteria

Before adding any new dependency to `package.json`, an engineer or agent MUST verify:

1. **Permissive Open-Source License**: MIT, Apache-2.0, BSD-2/3-Clause, ISC. (Strictly no AGPL or commercial restrictive licenses).
2. **Zero Involuntary Telemetry**: Libraries must not send telemetry or tracking pings to commercial servers.
3. **No Hidden Costs**: No "freemium" SDKs requiring credit card registration or entering API keys for core features.
4. **Offline Capability**: The library must execute locally on the Ubuntu host or mobile device without calling proprietary external APIs.
