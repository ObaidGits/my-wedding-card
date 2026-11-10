# ADR 0005: Cryptographic Token Privacy and Unguessable URL Scheme

## Status

Accepted

## Context

Wedding invitations are personalized with respected guest names (e.g., elders, family branches). If invitations used sequential IDs (`/invite/1`, `/invite/2`) or embedded guest names in URL parameters (`/invite?name=Uncle+Tariq`), unauthorized parties could crawl the entire guest list or tamper with names.

## Decision

1. All public invitation URLs strictly follow the pattern:
   `https://<domain>/invite/<token>`
2. Tokens are 12-character Base62 strings generated using cryptographically secure random number generators (CSPRNG via Web Crypto / Node crypto).
3. Guest names and phone numbers are NEVER present in URL paths or query parameters.

## Consequences

- **Positive**:
  - Over $3.22 \times 10^{21}$ possible token combinations ($> 71\text{ bits}$ of entropy), rendering automated link scanning impossible.
  - Complete privacy protection for guest identities.
  - Clean, elegant, non-leaking links when shared across WhatsApp and SMS.
- **Negative / Tradeoffs**:
  - Tokens cannot be memorized or typed manually by guests; they must be tapped from digital links.
