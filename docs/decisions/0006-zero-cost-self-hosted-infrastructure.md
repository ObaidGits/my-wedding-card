# ADR 0006: Zero-Cost Self-Hosted Infrastructure Strategy

## Status

Accepted

## Context

Deploying even a small wedding invitation application on commercial cloud platforms (Vercel + Supabase + AWS) often introduces unexpected billing, credit card expirations, usage tier throttles, and privacy concerns regarding personal data stored in third-party clouds.

## Decision

1. Target an existing Ubuntu Linux machine for self-hosting.
2. Use **Caddy Server** for automatic reverse proxying and free TLS/SSL certificates via Let's Encrypt / ZeroSSL.
3. Use **Cloudflare Tunnels (`cloudflared`)** as a zero-cost, secure bridge to expose the home/office server to the public internet without port-forwarding or public static IP requirements (bypassing ISP CGNAT).
4. Automate daily live SQLite backups via cron and `better-sqlite3` online backup snapshots.

## Consequences

- **Positive**:
  - Exactly \$0.00 infrastructure cost throughout the entire lifecycle of the wedding celebration.
  - Complete control and ownership of guest data on personal hardware.
  - Bypasses residential CGNAT restrictions without purchasing static IP add-ons from ISPs.
- **Negative / Tradeoffs**:
  - Server availability depends on home/office power and internet reliability (mitigated by UPS and mobile hotspot fallback if necessary).
