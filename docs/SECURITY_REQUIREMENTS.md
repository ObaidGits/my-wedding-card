# Security Requirements & Threat Modeling

## 1. Threat Modeling & Defenses

| Threat Category                | Potential Attack Vector                           | System Defense                                                                              |
| ------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Enumeration / Scraping**     | Crawlers brute-forcing URLs to scrape guest names | High-entropy 12-char Base62 tokens ($> 10^{21}$ space). No sequential IDs in public routes. |
| **Data Poisoning**             | Malicious inputs in guest name fields             | Strict Zod validation on API perimeter (`max 100` chars, trim, HTML tag stripping).         |
| **SQL Injection**              | Injecting SQL syntax into search/token parameters | 100% parameterized SQL via Drizzle ORM and `better-sqlite3`. Zero raw string concatenation. |
| **Denial of Service (DoS)**    | Automated bot hammering invitation endpoints      | In-memory token bucket rate limiting on `/api/*` + Caddy connection throttling.             |
| **Cross-Site Scripting (XSS)** | Embedding `<script>` in guest name rendering      | React JSX auto-escaping + `sanitizeInput()` utility removing angle brackets.                |
| **Clickjacking / Framing**     | Embedding wedding pages in malicious iframes      | `X-Frame-Options: DENY` sent on all HTTP responses.                                         |
| **MIME Sniffing**              | Browser executing uploaded scripts as HTML        | `X-Content-Type-Options: nosniff` header enforced globally.                                 |

---

## 2. Cryptographic Entropy Analysis

Personalized invitation tokens must resist brute-force exploration.

- **Alphabet**: Base62 (`0-9`, `A-Z`, `a-z`) $= 62$ distinct characters.
- **Length**: $N = 12$ characters.
- **Combinatorial Space**:
  $$S = 62^{12} = 3,226,266,762,397,899,821,056 \approx 3.22 \times 10^{21}$$
- **Entropy in Bits**:
  $$E = 12 \times \log_2(62) \approx 71.45\text{ bits}$$

At an aggressive crawling rate of 10,000 requests per second, finding a single valid invitation out of 500 issued wedding invitations would take:
$$T \approx \frac{3.22 \times 10^{21}}{500 \times 10,000\text{ req/sec}} \approx 6.45 \times 10^{14}\text{ seconds} \approx 20.4\text{ million years}$$

Thus, URL enumeration is computationally impossible within the event horizon.

---

## 3. CORS & Network Perimeter Security

### Allowed Origins

In production, CORS is restricted to declared origins via the `CORS_ORIGIN` environment variable:

```env
CORS_ORIGIN=https://wedding.yourdomain.com,https://admin.yourdomain.com
```

### Rate Limiting Defaults

- Public invitation route: 100 requests per minute per IP hash.
- Exceeding the quota yields `HTTP 429 Too Many Requests`.

---

## 4. Admin Authentication Architecture

Admin endpoints require authentication via:

1. Header `x-admin-token: <secret>` OR
2. Header `Authorization: Bearer <secret>`

The backend verifies the incoming token against `ADMIN_TOKEN_SECRET` using constant-time string comparison to prevent timing attacks.

---

## 5. Mobile Device Authorization & Pairing Security

- **Strict Secret Separation**: Parent mobile devices never know, store, or receive `ADMIN_TOKEN_SECRET`.
- **Ephemeral Pairing Exchange**: Mobile pairing uses a single-use 8-character code (`XXXX-XXXX`, drawn from a 32-character unambiguous alphabet) that expires in 15 minutes.
- **Cryptographic Device Credentials**: Upon valid redemption (`POST /api/auth/pair`), the server issues a 256-bit random device token prefixed with `dt_` (`crypto.randomBytes(32).toString('hex')`).
- **Hashed Database Storage**: The server stores only the SHA-256 hash of the device token (`device_token_hash`) in the `devices` table, ensuring device credentials cannot be recovered even if the database snapshot is compromised.
- **Hardware-Backed Keystore**: The mobile app stores the token in the hardware-backed Android Keystore / iOS Keychain via `expo-secure-store`.
- **Instant Revocability**: Administrators can revoke any individual device immediately from the Admin Dashboard, which sets `status = 'revoked'`. Subsequent requests with that token are rejected with `401 DEVICE_REVOKED`.
