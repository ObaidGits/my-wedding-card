# Security Policy

## 1. Security Philosophy

The **Wedding Invitation Platform** is engineered with a strict privacy-first, least-privilege security model. Because wedding invitations contain personal names and family associations, confidentiality and protection against unauthorized enumeration or crawling are primary design invariants.

---

## 2. Security Invariants

### 1. Cryptographic Token Privacy

- **No Personal Identifiers in URLs**: Guest names, telephone numbers, or family identifiers are strictly prohibited in URL paths or query strings.
- **High Entropy**: Personalized invitation tokens are generated using cryptographically strong pseudo-random number generators (CSPRNG via Web Crypto / Node crypto) producing 12-character Base62 tokens.
- **Combinatorial Space**: With 62 possible characters and length 12:
  $$\text{Combinations} = 62^{12} \approx 3.22 \times 10^{21}$$
  This makes URL enumeration, guessing, or automated scanning practically impossible.

### 2. Mobile Permission Sanitization

- The parent mobile app is designed to avoid requesting sensitive Android runtime permissions.
- Voice typing is delegated entirely to the Android on-screen keyboard (Gboard/AOSP speech-to-text), requiring zero audio recording permissions in the application.
- The app requires **only** `android.permission.INTERNET`.

### 3. Anonymized Access Logging

- The system logs views and downloads to provide parents with engagement statistics.
- Raw IP addresses are **never stored**. The backend computes a truncated SHA-256 hash of the client IP:
  ```typescript
  crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16);
  ```
- This allows basic DDoS detection and unique view heuristics while preventing deanonymization.

### 4. Zero Secrets Committed

- `.env` and SQLite database files (`*.db`, `*.sqlite`) are git-ignored.
- Admin routes are protected by a cryptographically strong secret token (`x-admin-token`).

---

## 3. Reporting a Vulnerability

If you discover a security vulnerability or unintended information disclosure:

1. Do not open a public GitHub issue.
2. Contact the technical administrator directly or submit an encrypted patch.
3. Vulnerabilities will be addressed and patched within 24 hours.
