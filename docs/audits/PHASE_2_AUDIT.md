# Phase 2 Architecture Validation & Stabilization Audit Report

**Date**: 2026-11-10  
**Project**: Hafsha & Zeeshan Wedding Invitation Platform  
**Status**: RELEASE READY FOR DECLARED SCOPE  
**Author**: Principal Software Architect & Senior Full-Stack Engineer

---

## 1. Executive Summary

Phase 2 focused on rigorous architectural validation, mobile credential hardening, offline workflow synchronization, analytics bot filtering, and self-hosted backup resilience. All potential security liabilities and runtime failure modes identified during the initial architectural review have been corrected and verified with automated test suites, typechecks, linting, and bytecode bundling.

---

## 2. Findings and Severity Analysis

| ID         | Issue Description                                                                                                                                              | Severity     | Status       | Resolution                                                                                                                                                                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **SEC-01** | **Master Admin Secret in Mobile Client**: Initial design risked exposing `ADMIN_TOKEN_SECRET` in the Android APK.                                              | **Critical** | **Resolved** | Implemented a 1-time ephemeral pairing code exchange (`POST /api/auth/pair`). Phones receive revocable device credentials (`dt_...`) stored in hardware-backed Android Keystore / iOS Keychain via `expo-secure-store`. Master admin secret is strictly isolated to `admin-web`. |
| **ARC-02** | **Premature Public Token Emit**: Generating tokens client-side without backend confirmation caused broken 404 links if guests opened them before sync.         | **High**     | **Resolved** | Built an offline outbox workflow (`apps/mobile/src/services/outbox.ts`). Public shareable URLs and WhatsApp share buttons remain locked until the API confirms DB persistence. Clear offline retry states provided.                                                              |
| **ANA-03** | **Crawler Bot View Inflation**: WhatsApp, Facebook, and Twitter link-preview crawlers inflated view counts before humans ever opened invitations.              | **Medium**   | **Resolved** | Integrated `isBotCrawler(userAgent)` perimeter filter. Link crawlers are recorded as `bot_crawl` activities for auditability, but **strictly do not increment `viewCount`** and do not advance status to `viewed`.                                                               |
| **DAT-04** | **Duplicate Invitation Collisions**: Accidental double-taps or duplicate submissions for the same guest created duplicate records.                             | **Medium**   | **Resolved** | Added normalized compound index `idx_invitations_guest_event` on `(guest_name, event_type)`. API rejects duplicates with `HTTP 409 Conflict` and returns existing invitation metadata unless `allowDuplicate: true` is explicitly provided.                                      |
| **OPS-05** | **External CLI Dependency in Backups**: Backup and restore scripts depended on system `sqlite3` CLI, which is absent on minimal VPS or container environments. | **Medium**   | **Resolved** | Created native Node/TypeScript scripts (`backup-sqlite.ts`, `restore-sqlite.ts`) using `better-sqlite3`'s native `.backup()` API, verifying `PRAGMA integrity_check` directly and compressing with `zlib`.                                                                       |
| **DEV-06** | **Database Client Singleton Test Pollution**: Tests polluted `wedding.db` because `getDatabase()` did not rebind Drizzle when switching to `:memory:`.         | **Medium**   | **Resolved** | Refactored `apps/api/src/db/client.ts` using a Proxied Drizzle client and clean reset mechanism. All tests execute in isolated `:memory:` databases.                                                                                                                             |

---

## 3. Files Created and Modified

### Packages & Core Shared

- [`packages/contracts/src/index.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/packages/contracts/src/index.ts): Added `DeviceView`, `PairingCodeView`, `PairDeviceResponse`, updated `InvitationStatus` (`share_opened`), `ActivityType` (`share_sheet_opened`, `bot_crawl`), and mobile DTO schemas.
- [`packages/shared/src/token.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/packages/shared/src/token.ts): Added `generatePairingCode()` (32-character unambiguous alphabet) and `generateDeviceToken()`.
- [`packages/shared/src/index.test.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/packages/shared/src/index.test.ts): Unit tests for pairing code generation, device token format, and entropy verification (8/8 tests passing).

### Backend API (`apps/api`)

- [`apps/api/src/db/schema.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/db/schema.ts): Added `devices` and `pairingCodes` tables. Added `deviceId` foreign key to `invitations`. Added `idx_invitations_guest_event`.
- [`apps/api/src/db/client.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/db/client.ts): Added Proxy-based Drizzle client, connection caching, and `:memory:` test isolation.
- [`apps/api/src/db/migrate.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/db/migrate.ts): Idempotent schema migrations supporting additive columns and indexes.
- [`apps/api/src/middleware/device-auth.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/middleware/device-auth.ts): SHA-256 token verification, `active` status check, and device context injection.
- [`apps/api/src/routes/auth.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/routes/auth.ts): Device pairing exchange (`POST /api/auth/pair`) and status verification (`GET /api/auth/verify`).
- [`apps/api/src/routes/mobile.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/routes/mobile.ts): Authenticated mobile routes with duplicate prevention and share-sheet activity logging.
- [`apps/api/src/routes/admin.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/routes/admin.ts): Added device pairing code generation (`POST /api/admin/devices/pairing-code`), device listing, and revocation (`POST /api/admin/devices/:id/revoke`).
- [`apps/api/src/routes/invitations.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/routes/invitations.ts): Crawler bot detection filtering WhatsApp/Facebook link preview user agents from view counts.
- [`apps/api/src/tests/api.test.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/api/src/tests/api.test.ts): Comprehensive integration suite covering pairing, mobile creation, duplicate rejection, share tracking, bot filtering, and device revocation (15/15 passing).

### Parent Mobile Application (`apps/mobile`)

- [`apps/mobile/package.json`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/mobile/package.json): Added `expo-secure-store` and `expo-crypto`.
- [`apps/mobile/src/services/storage.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/mobile/src/services/storage.ts): Hardware-backed Keystore management for revocable device tokens.
- [`apps/mobile/src/services/api.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/mobile/src/services/api.ts): Mobile API client communicating via `x-device-token`.
- [`apps/mobile/src/services/outbox.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/mobile/src/services/outbox.ts): Outbox queue guaranteeing that share URLs cannot be dispatched until synced with server.
- [`apps/mobile/src/App.tsx`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/mobile/src/App.tsx): Dual-mode interface supporting one-time device pairing and offline-resilient invitation generation with native share sheet trigger.

### Admin Dashboard (`apps/admin-web`)

- [`apps/admin-web/src/services/api.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/admin-web/src/services/api.ts): Added `createPairingCode`, `fetchDevices`, and `revokeDevice`.
- [`apps/admin-web/src/components/DeviceManagerModal.tsx`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/admin-web/src/components/DeviceManagerModal.tsx): Modal to generate 8-character pairing codes with countdown, list paired devices, and revoke access.
- [`apps/admin-web/src/components/InvitationTable.tsx`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/admin-web/src/components/InvitationTable.tsx): Updated status badges to display `Share Opened`, `Created`, `Viewed`, and `Downloaded`.
- [`apps/admin-web/src/App.tsx`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/apps/admin-web/src/App.tsx): Wired Device Management modal into top action bar.

### Infrastructure & Operations (`infra/` & `scripts/`)

- [`infra/self-host/backup-sqlite.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/infra/self-host/backup-sqlite.ts): Native TypeScript backup runner using SQLite's online backup API, integrity check, gzip compression, and 14-day retention.
- [`infra/self-host/restore-sqlite.ts`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/infra/self-host/restore-sqlite.ts): Native TypeScript restore runner with pre-restore safety snapshots and decompression verification.
- [`infra/self-host/backup-sqlite.sh`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/infra/self-host/backup-sqlite.sh): Updated shell wrapper with automatic fallback.
- [`infra/self-host/restore-sqlite.sh`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/infra/self-host/restore-sqlite.sh): Updated shell wrapper with absolute path resolution.
- [`package.json`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/package.json): Added `pnpm db:backup` and `pnpm db:restore` commands.

### Canonical Documentation (`docs/`)

- [`docs/API_SPECIFICATION.md`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/docs/API_SPECIFICATION.md): Documented `/api/auth/*`, `/api/mobile/*`, `/api/admin/devices/*`, and bot crawler invariants.
- [`docs/MOBILE_PERMISSIONS.md`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/docs/MOBILE_PERMISSIONS.md): Documented hardware-backed Android Keystore storage and zero-privilege policy.
- [`docs/SECURITY_REQUIREMENTS.md`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/docs/SECURITY_REQUIREMENTS.md): Documented device token hashing and pairing exchange.
- [`docs/LOCAL_DEVELOPMENT.md`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/docs/LOCAL_DEVELOPMENT.md): Added device pairing steps and backup CLI usage.
- [`AGENTS.md`](file:///home/obaid/Downloads/hafsha-zeeshan-wedding/AGENTS.md): Documented Phase 2 security invariants (secret separation, outbox queue, crawler filtering).

---

## 4. Verification Evidence & Quality Gates

All checks executed with exit codes verified directly from runtime outputs:

| Verification Gate            | Command                                           | Exit Code | Result   | Evidence / Details                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------- | --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TypeScript Typecheck**     | `pnpm typecheck`                                  | `0`       | **PASS** | 7/7 packages clean (`@wedding/contracts`, `@wedding/shared`, `@wedding/api`, `@wedding/mobile`, `@wedding/guest-web`, `@wedding/admin-web`, `@wedding/whatsapp-cloud`). |
| **Linting**                  | `pnpm lint`                                       | `0`       | **PASS** | 0 errors, 0 warnings across all TypeScript and TSX files.                                                                                                               |
| **Code Formatting**          | `pnpm format:check`                               | `0`       | **PASS** | All matched files strictly conform to Prettier configuration.                                                                                                           |
| **Unit & Integration Tests** | `pnpm test`                                       | `0`       | **PASS** | 23/23 tests passing (8 in `packages/shared`, 15 in `apps/api`).                                                                                                         |
| **Production Web Builds**    | `pnpm build`                                      | `0`       | **PASS** | `apps/guest-web` (155 kB) and `apps/admin-web` (174 kB) built successfully.                                                                                             |
| **Expo Environment Doctor**  | `npx expo-doctor`                                 | `0`       | **PASS** | 18/18 checks passed in `apps/mobile`. Zero dependency or configuration mismatches.                                                                                      |
| **Hermes Android Bundling**  | `npx expo export --platform android`              | `0`       | **PASS** | Compiled `index-7a1a897dbc29e1d8c93da34abb19e1a8.hbc` (1.59 MB) Hermes bytecode bundle.                                                                                 |
| **Native DB Backup**         | `pnpm db:backup`                                  | `0`       | **PASS** | Created live snapshot `wedding_backup_*.db.gz`, verified `PRAGMA integrity_check = ok`.                                                                                 |
| **Native DB Restore**        | `bash infra/self-host/restore-sqlite.sh <backup>` | `0`       | **PASS** | Decompressed, verified integrity, created pre-restore safety copy, applied cleanly.                                                                                     |

---

## 5. Remaining Blockers & Next Phase Recommendations

### Blockers

- **Physical Wedding Card Typography & Visual Synchronization**: Pending physical card photographs to extract the exact Arabic calligraphy, Urdu verses, event timings, and venue GPS coordinates into `InvitationCard.tsx`.

### Phase 3 Recommendations

1. **Interactive Invitation Experience**:
   - Implement smooth folding/unfolding envelope animations using Framer Motion.
   - Add countdown timer to Baraat (2026) and Walima dates.
   - Embed Google Maps venue navigation links with one-tap direction intents.
2. **Keepsake Card Export**:
   - Integrate clientside canvas/SVG card generator allowing guests to download high-resolution PNG or PDF keepsake cards.
3. **Android Physical Release Packaging**:
   - Configure local Android Gradle build (`eas build --platform android --local` or `cd android && ./gradlew assembleRelease`) for standalone distribution to parents.
