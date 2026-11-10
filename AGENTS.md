# AGENTS.md — Development Agent Operating Guidelines & Architecture Manual

## 1. Project Overview & Architecture

This repository contains the self-hosted, zero-cost **Wedding Invitation Platform** for **Hafsha & Zeeshan**.
It enables parents to generate unique, personalized wedding invitation links for guests (Baraat or Walima) and share them seamlessly via Android's native share sheet (including WhatsApp). Guests receive an elegant animated web invitation where they can view personalized event details and download their keepsake invitation card.

### Core Architecture

- **Monorepo Manager**: `pnpm` workspaces with hoisted linker (`node-linker=hoisted` in `.npmrc` for optimal React Native / Metro compatibility).
- **Backend API (`apps/api`)**: High-performance TypeScript + Hono on Node.js with `@hono/node-server`.
- **Database (`data/wedding.db`)**: Self-hosted SQLite database managed via Drizzle ORM and `better-sqlite3` in Write-Ahead Logging (WAL) mode.
- **Parent Mobile App (`apps/mobile`)**: React Native with Expo and TypeScript. Minimalistic, high-contrast, parent-friendly UI with zero invasive permissions.
- **Guest Web Portal (`apps/guest-web`)**: React + Vite + TypeScript. Public personalized routes (`/invite/:token`), responsive royal Islamic wedding aesthetic.
- **Admin Dashboard (`apps/admin-web`)**: React + Vite + TypeScript. Guest list management, live view & download analytics, token status, and CSV export.
- **Shared Contracts (`packages/contracts`)**: Single source of truth for DTOs, Zod schemas, event types, and API response envelopes.
- **Shared Utilities (`packages/shared`)**: Collision-resistant cryptographic token generation, URL construction, and sanitizers.
- **Integrations (`integrations/whatsapp-cloud`)**: Zero-cost, optional official Meta WhatsApp Cloud API scaffold (disabled by default; uses pure `fetch`).
- **Infrastructure (`infra/`)**: Docker Compose, Caddy reverse proxy with automatic HTTPS, systemd unit files, and automated SQLite backup scripts.

---

## 2. Folder Responsibilities

```text
.
├── apps/
│   ├── mobile/         # Parent Android/iOS app (React Native + Expo)
│   ├── guest-web/      # Public personalized guest web portal (React + Vite)
│   ├── admin-web/      # Admin analytics and management dashboard (React + Vite)
│   └── api/            # Hono Node.js REST API service with SQLite
├── packages/
│   ├── contracts/      # TypeScript interfaces, Zod schemas, DTOs
│   ├── config/         # Shared ESLint, Prettier, and TypeScript configs
│   └── shared/         # Reusable utilities (token generation, URLs, formatters)
├── integrations/
│   └── whatsapp-cloud/ # Optional official WhatsApp Cloud API scaffold
├── infra/
│   ├── docker/         # Dockerfiles and docker-compose.yml
│   ├── caddy/          # Caddyfile reverse proxy with auto HTTPS
│   └── self-host/      # Systemd services, backup and restore scripts
├── docs/               # In-depth architectural, security, and setup documentation
├── scripts/            # Local developer automation scripts
└── tests/              # End-to-end integration test suites
```

---

## 3. Engineering Conventions & Code Quality

- **Language & Runtime**: Strict TypeScript (`tsconfig.base.json`) across all packages. Never use `any` when explicit types can be modeled.
- **Zero Speculative Engineering**: Do not introduce unrequested abstractions, extra libraries, or layers of indirection. Keep implementations direct and simple (Ponytail principle).
- **Formatting**: Prettier with 2 spaces, single quotes, trailing commas (`pnpm format`).
- **Linting**: ESLint with TypeScript recommended rules (`pnpm lint`).
- **Pure Functions**: Isolate business logic and token manipulation in `packages/shared`.

---

## 4. Privacy & Security Invariants (MANDATORY)

1. **Token Privacy Invariant**: NEVER place guest names, phone numbers, or private details in URL query parameters or paths. All URLs MUST use the format: `https://<domain>/invite/<cryptographic-token>`.
2. **Cryptographic Entropy**: Invitation tokens MUST be generated using cryptographically secure random bytes (Base62 with minimum 12 characters ≈ $3.22 \times 10^{21}$ combinations). Never use sequential numbers or predictable timestamps.
3. **Mobile Permissions Policy**: The parent mobile app MUST NOT request sensitive Android permissions:
   - NO `android.permission.RECORD_AUDIO` (voice typing uses the native Android keyboard/Gboard speech-to-text directly).
   - NO `android.permission.READ_CONTACTS`.
   - NO `android.permission.ACCESS_FINE_LOCATION` or `ACCESS_COARSE_LOCATION`.
   - NO `android.permission.READ_SMS` or `SEND_SMS`.
   - NO background service permissions.
   - ONLY `android.permission.INTERNET` is authorized.
4. **Anonymized Analytics**: Never record raw guest IP addresses. The API records a truncated SHA-256 hash of IP addresses (`ipHash`) for bot prevention while preserving guest privacy.
5. **Admin Route Protection**: Admin endpoints (`/api/admin/*`) require secret token verification (`x-admin-token` header or `ADMIN_TOKEN_SECRET`).
6. **Zero-Cost Constraint**: NEVER install paid services, paid cloud databases, or commercial messaging SDKs.
7. **Mobile Secret Isolation**: NEVER embed `ADMIN_TOKEN_SECRET` in the mobile app. Authorize parent devices exclusively using one-time ephemeral pairing codes (`POST /api/auth/pair`) that issue revocable device credentials stored in the hardware-backed Android Keystore / iOS Keychain (`expo-secure-store`).
8. **Offline Outbox Invariant**: Never emit a public shareable invitation URL or open WhatsApp sharing until the backend API confirms database persistence and returns the unique cryptographic token.
9. **Crawler Bot Filtering**: Link preview crawlers (WhatsApp, Facebook `facebookexternalhit`, Twitterbot, etc.) must NEVER increment guest view counters or change status to `viewed`.
10. **Native Sharing Integrity**: Native share sheet invocation indicates intent to share (`share_opened`), NEVER delivery confirmation or message read status.

---

## 5. Dependency Management Rules

- Install dependencies ONLY through `pnpm` in the relevant workspace:
  ```bash
  pnpm --filter <workspace-name> add <package>
  pnpm --filter <workspace-name> add -D <package>
  ```
- Use `workspace:*` for inter-monorepo dependencies.
- Never install global packages or modify system Python packages.
- Always check that added dependencies have permissive open-source licenses (MIT, Apache-2.0, BSD, ISC).

---

## 6. Testing & Verification Requirements

- **Unit & Contract Testing**: Vitest in `packages/shared`, `packages/contracts`, and `apps/api`.
- **Health Checks**: Always verify `GET /health` returns HTTP 200 and `{ status: "ok", database: "connected" }`.
- **Web Build Checks**: Verify both `apps/guest-web` and `apps/admin-web` compile and build without warnings via `pnpm build`.
- **Mobile Bundling**: Verify Expo app bundles cleanly via `pnpm --filter @wedding/mobile typecheck` and `npx expo-doctor`.

---

## 7. Instructions for Future Development Agents

When assigned tasks on this codebase:

1. **Physical Wedding Card Sync**: When photos of the physical wedding card are provided, update `apps/guest-web/src/components/InvitationCard.tsx` with the exact fonts, exact Arabic motifs, venue addresses, and timings.
2. **Database Migrations**: Always edit `apps/api/src/db/schema.ts` first, then run `pnpm db:migrate`.
3. **Pre-commit Verification**: Before marking any task complete, run:
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm build
   ```
4. **Preserve Documentation**: Update corresponding files in `docs/` whenever modifying API endpoints, schemas, or deployment procedures.
