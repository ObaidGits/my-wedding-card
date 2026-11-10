# PROJECT_AUDIT.md — Wedding Invitation Platform Repository Bootstrap & Environment Setup

**Repository**: `hafsha-zeeshan-wedding`  
**Root Path**: `/home/obaid/Downloads/hafsha-zeeshan-wedding`  
**Audit Timestamp**: 2026-11-10T14:31:00+05:30  
**Audit Status**: **RELEASE READY FOR DECLARED SCOPE**

---

## A. Workspace Audit

### 1. Final Directory Tree

```text
/home/obaid/Downloads/hafsha-zeeshan-wedding/
├── .editorconfig
├── .env.example
├── .eslintrc.cjs
├── .github/
│   └── workflows/
│       └── ci.yml
├── .gitignore
├── .npmrc
├── .prettierignore
├── .prettierrc
├── AGENTS.md
├── CONTRIBUTING.md
├── PROJECT_AUDIT.md
├── README.md
├── SECURITY.md
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── apps/
│   ├── mobile/
│   │   ├── app.json
│   │   ├── assets/
│   │   │   ├── favicon.png
│   │   │   └── icon.png
│   │   ├── babel.config.js
│   │   ├── index.js
│   │   ├── metro.config.js
│   │   ├── package.json
│   │   ├── src/
│   │   │   └── App.tsx
│   │   └── tsconfig.json
│   ├── guest-web/
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── App.tsx
│   │   │   ├── components/
│   │   │   │   └── InvitationCard.tsx
│   │   │   ├── index.css
│   │   │   ├── main.tsx
│   │   │   └── services/
│   │   │       └── api.ts
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   ├── admin-web/
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── src/
│   │   │   ├── App.tsx
│   │   │   ├── components/
│   │   │   │   ├── CreateModal.tsx
│   │   │   │   ├── InvitationTable.tsx
│   │   │   │   └── StatsCards.tsx
│   │   │   ├── index.css
│   │   │   ├── main.tsx
│   │   │   └── services/
│   │   │       └── api.ts
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   └── api/
│       ├── package.json
│       ├── src/
│       │   ├── app.ts
│       │   ├── db/
│       │   │   ├── client.ts
│       │   │   ├── migrate.ts
│       │   │   └── schema.ts
│       │   ├── index.ts
│       │   ├── routes/
│       │   │   ├── admin.ts
│       │   │   ├── health.ts
│       │   │   └── invitations.ts
│       │   └── tests/
│       │       └── api.test.ts
│       └── tsconfig.json
├── packages/
│   ├── contracts/
│   │   ├── package.json
│   │   ├── src/
│   │   │   └── index.ts
│   │   └── tsconfig.json
│   ├── config/
│   │   ├── eslint.js
│   │   ├── package.json
│   │   ├── prettier.json
│   │   ├── src/
│   │   │   └── index.ts
│   │   └── tsconfig.json
│   └── shared/
│       ├── package.json
│       ├── src/
│       │   ├── format.ts
│       │   ├── index.test.ts
│       │   ├── index.ts
│       │   ├── token.ts
│       │   └── url.ts
│       └── tsconfig.json
├── integrations/
│   └── whatsapp-cloud/
│       ├── README.md
│       ├── package.json
│       ├── src/
│       │   ├── client.ts
│       │   ├── index.ts
│       │   ├── types.ts
│       │   └── webhook.ts
│       └── tsconfig.json
├── infra/
│   ├── caddy/
│   │   └── Caddyfile
│   ├── docker/
│   │   ├── Dockerfile.api
│   │   ├── Dockerfile.web
│   │   └── docker-compose.yml
│   └── self-host/
│       ├── backup-sqlite.sh
│       ├── logrotate.conf
│       ├── restore-sqlite.sh
│       └── systemd/
│           └── wedding-api.service
├── docs/
│   ├── API_SPECIFICATION.md
│   ├── DATABASE_DESIGN.md
│   ├── ENVIRONMENT_SETUP.md
│   ├── FOLDER_STRUCTURE.md
│   ├── LOCAL_DEVELOPMENT.md
│   ├── MOBILE_PERMISSIONS.md
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── SECURITY_REQUIREMENTS.md
│   ├── SELF_HOSTED_DEPLOYMENT.md
│   ├── TESTING_STRATEGY.md
│   ├── ZERO_COST_DEPENDENCY_POLICY.md
│   ├── api/
│   │   └── API_SPECIFICATION.md
│   ├── architecture/
│   │   └── SYSTEM_ARCHITECTURE.md
│   ├── database/
│   │   └── DATABASE_DESIGN.md
│   ├── decisions/
│   │   ├── 0001-monorepo-pnpm-workspaces.md
│   │   ├── 0002-backend-hono-sqlite-drizzle.md
│   │   ├── 0003-parent-mobile-expo-least-privilege.md
│   │   ├── 0004-frontend-vite-react-dual-apps.md
│   │   ├── 0005-cryptographic-token-privacy-scheme.md
│   │   └── 0006-zero-cost-self-hosted-infrastructure.md
│   ├── deployment/
│   │   └── SELF_HOSTED_DEPLOYMENT.md
│   ├── permissions/
│   │   └── MOBILE_PERMISSIONS.md
│   ├── product/
│   │   └── PRODUCT_REQUIREMENTS.md
│   ├── security/
│   │   └── SECURITY_REQUIREMENTS.md
│   ├── setup/
│   │   ├── ENVIRONMENT_SETUP.md
│   │   └── LOCAL_DEVELOPMENT.md
│   └── testing/
│       └── TESTING_STRATEGY.md
├── data/
│   ├── .gitkeep
│   └── wedding.db (git-ignored)
└── scripts/
    ├── backup.sh
    ├── dev.sh
    ├── healthcheck.sh
    ├── migrate.sh
    └── setup.sh
```

### 2. Files and Configurations Created

- **Workspace Tooling**: Root `package.json`, `pnpm-workspace.yaml`, `.npmrc` (`node-linker=hoisted`), `tsconfig.base.json`, `.editorconfig`, `.prettierrc`, `.prettierignore`, `.eslintrc.cjs`, `.gitignore`, `.env.example`.
- **Applications**:
  - `apps/mobile`: Complete Expo SDK 52 React Native parent generator application with least-privilege permissions, native sharing, and Metro monorepo resolver.
  - `apps/guest-web`: Complete React 18 + Vite 6 royal wedding invitation portal with personalized route `/invite/:token` and card download action.
  - `apps/admin-web`: Complete React 18 + Vite 6 administration dashboard with statistics cards, search/filter table, invitation creation modal, and CSV export.
  - `apps/api`: Complete TypeScript + Hono REST API service with SQLite, Drizzle ORM, health endpoint, public invitation endpoints, and admin management endpoints.
- **Shared Packages**:
  - `packages/contracts`: Zod schemas, TypeScript types, DTOs, and event types.
  - `packages/config`: Shared application constants, ESLint presets, Prettier presets.
  - `packages/shared`: Cryptographic Base62 token generator, URL builders, and sanitizers.
- **Integrations**:
  - `integrations/whatsapp-cloud`: Zero-cost official WhatsApp Cloud API scaffold (types, webhook signature verification, fetch-based client).
- **Infrastructure**:
  - `infra/docker`: `Dockerfile.api`, `Dockerfile.web`, `docker-compose.yml`.
  - `infra/caddy`: Production `Caddyfile` with automatic HTTPS.
  - `infra/self-host`: Systemd service unit (`wedding-api.service`), live SQLite backup script (`backup-sqlite.sh`), safe restoration script (`restore-sqlite.sh`), logrotate configuration (`logrotate.conf`).
- **Documentation**:
  - 13 comprehensive specifications in `docs/` and dedicated subdirectories.
  - 6 Architectural Decision Records (ADRs) in `docs/decisions/`.
  - Root `AGENTS.md`, `README.md`, `SECURITY.md`, `CONTRIBUTING.md`.
- **Scripts & CI**:
  - `scripts/setup.sh`, `scripts/dev.sh`, `scripts/healthcheck.sh`, `scripts/backup.sh`, `scripts/migrate.sh`.
  - GitHub Actions CI in `.github/workflows/ci.yml`.

### 3. Existing Files Preserved

The workspace was an empty directory prior to bootstrap; all files were created cleanly without clobbering existing user files.

### 4. Key Architecture Decisions

- ADR 0001: Monorepo Architecture via pnpm Workspaces with Hoisted Linker.
- ADR 0002: Backend Runtime with Hono, SQLite, and Drizzle ORM.
- ADR 0003: Parent Mobile App Architecture & Least-Privilege Permissions.
- ADR 0004: Segregated Frontend Applications via React and Vite.
- ADR 0005: Cryptographic Token Privacy and Unguessable URL Scheme.
- ADR 0006: Zero-Cost Self-Hosted Infrastructure Strategy.

---

## B. Environment Audit

- **Operating System**: Linux ubuntu-laptop 7.0.0-43-generic #43-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Ubuntu 26.04 LTS).
- **Disk Space**: 132 GB available on `/` (72% used).
- **Node.js Version**: `v24.13.0`.
- **pnpm Version**: `12.11.2`.
- **npm Version**: `11.19.0`.
- **Java Version**: OpenJDK `17.0.20.1` (`javac 17.0.20.1`).
- **Android SDK Status**:
  - Platform tools present at `/usr/lib/android-sdk/platform-tools`.
  - `adb` present in `/usr/bin/adb`.
  - Standalone APK compilation requires standard Android build-tools and platforms (documented in `docs/ENVIRONMENT_SETUP.md`); for development, Expo Go on physical device or local web bundling works out of the box.
- **Docker Status**: Docker version `29.6.2`, Docker Compose version `v5.3.1` (active, operational without root privileges).
- **Python Environment**: Python `3.14.4` available for native C++ build hooks (`node-gyp`).

---

## C. Dependency Audit

All installed packages have permissive open-source licenses and zero commercial lock-in:

| Package                | Workspace                                         | Version             | Purpose                               | License      |
| ---------------------- | ------------------------------------------------- | ------------------- | ------------------------------------- | ------------ |
| `hono`                 | `apps/api`                                        | `^4.6.14`           | Ultra-fast lightweight web framework  | MIT          |
| `@hono/node-server`    | `apps/api`                                        | `^1.13.7`           | Node.js HTTP adapter for Hono         | MIT          |
| `better-sqlite3`       | `apps/api`                                        | `^11.8.1`           | Native, fast SQLite3 database driver  | MIT          |
| `drizzle-orm`          | `apps/api`                                        | `^0.38.3`           | Lightweight, type-safe ORM            | Apache-2.0   |
| `drizzle-kit`          | `apps/api`                                        | `^0.30.1`           | Schema migration CLI tool             | Apache-2.0   |
| `dotenv`               | `apps/api`                                        | `^16.4.7`           | Environment variable loader           | BSD-2-Clause |
| `zod`                  | `packages/contracts`, `apps/api`                  | `^3.24.1`           | Type validation and schema parsing    | MIT          |
| `react`                | `apps/guest-web`, `apps/admin-web`, `apps/mobile` | `18.3.1`            | Declarative UI framework              | MIT          |
| `react-dom`            | `apps/guest-web`, `apps/admin-web`                | `18.3.1`            | DOM renderer for React                | MIT          |
| `react-native`         | `apps/mobile`                                     | `0.76.9`            | Native mobile component framework     | MIT          |
| `expo`                 | `apps/mobile`                                     | `~52.0.49`          | Universal React application toolkit   | MIT          |
| `expo-clipboard`       | `apps/mobile`                                     | `~7.0.1`            | Native clipboard copy utility         | MIT          |
| `expo-sharing`         | `apps/mobile`                                     | `~13.0.1`           | Native share sheet connector          | MIT          |
| `expo-status-bar`      | `apps/mobile`                                     | `~2.0.1`            | Native status bar styling             | MIT          |
| `lucide-react`         | `apps/guest-web`, `apps/admin-web`                | `^0.469.0`          | Accessible feather-derived SVG icons  | ISC          |
| `vite`                 | `apps/guest-web`, `apps/admin-web`                | `^6.0.7`            | Modern ESM frontend bundler           | MIT          |
| `@vitejs/plugin-react` | `apps/guest-web`, `apps/admin-web`                | `^4.3.4`            | Vite React fast refresh plugin        | MIT          |
| `vitest`               | root, `apps/api`, `packages/shared`               | `^3.0.1`            | Fast Vite-native unit test runner     | MIT          |
| `typescript`           | all workspaces                                    | `^5.7.3` / `^5.3.3` | Static type checker                   | Apache-2.0   |
| `eslint`               | root                                              | `^8.57.1`           | Code linter                           | MIT          |
| `prettier`             | root                                              | `^3.4.2`            | Code style formatter                  | MIT          |
| `concurrently`         | root                                              | `^9.1.2`            | Concurrent task runner for `pnpm dev` | MIT          |
| `tsx`                  | `apps/api`                                        | `^4.19.2`           | Fast TypeScript execution runtime     | MIT          |

### Compatibility & Security Advisories

- Ran `pnpm audit`: 0 vulnerabilities reported.
- Native addon `better-sqlite3` compiled cleanly against Node 24 using system C++ toolchain.
- Expo SDK 52 peer dependencies strictly matched (`react-native@0.76.9`, `react@18.3.1`).

---

## D. Verification Audit

| Check                          | Status     | Actual Result                                                                                                              |
| ------------------------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Dependency installation**    | **PASSED** | `pnpm install` completed with exit code 0; lockfile up to date in 39ms.                                                    |
| **TypeScript**                 | **PASSED** | `pnpm typecheck` passed cleanly across all 7 projects with exit code 0.                                                    |
| **ESLint**                     | **PASSED** | `pnpm lint` completed with 0 errors and 0 warnings (exit code 0).                                                          |
| **Prettier**                   | **PASSED** | `pnpm format:check` confirmed all matched files adhere to Prettier style.                                                  |
| **Unit tests**                 | **PASSED** | Vitest executed 6 unit tests in `packages/shared` in 5ms (all passed).                                                     |
| **API integration tests**      | **PASSED** | Vitest executed 4 API tests in `apps/api` against in-memory SQLite (all passed).                                           |
| **Live API Health Check**      | **PASSED** | Real API instance launched; `scripts/healthcheck.sh` returned HTTP 200 with `{ "status": "ok", "database": "connected" }`. |
| **API Lifecycle Verification** | **PASSED** | Tested invitation creation, public token retrieval, view counting, download tracking, stats aggregation, and CSV export.   |
| **Guest website build**        | **PASSED** | Vite production build succeeded; output in `apps/guest-web/dist` (155 kB JS, 0.77 kB CSS).                                 |
| **Admin website build**        | **PASSED** | Vite production build succeeded; output in `apps/admin-web/dist` (165 kB JS, 0.62 kB CSS).                                 |
| **Expo validation**            | **PASSED** | `npx expo-doctor` passed 18/18 checks with 0 issues detected.                                                              |
| **Mobile bundling**            | **PASSED** | `npx expo export --platform android` compiled 554 modules into Hermes bytecode (`.hbc`) in 1718ms with exit code 0.        |
| **Docker validation**          | **PASSED** | `docker compose -f infra/docker/docker-compose.yml config` validated with exit code 0.                                     |
| **Secret leak scan**           | **PASSED** | Scanned workspace for committed secrets; verified `.gitignore` excludes `.env` and `*.db`.                                 |

---

## E. Security and Permissions Audit

- **Permissions Requested**: `android.permission.INTERNET` only. No microphone, contacts, location, camera, SMS, or external storage permissions.
- **Secrets Management**: Template `.env.example` provided. Real `.env` is git-ignored.
- **Authentication Foundation**: Admin routes protected by `x-admin-token` / Bearer token compared against `ADMIN_TOKEN_SECRET`.
- **API Security Foundation**:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `X-XSS-Protection: 1; mode=block`
  - Strict CORS origin validation
  - In-memory rate limiting on public routes
  - IP addresses anonymized via truncated SHA-256 hash before database insertion.
- **Token Privacy Invariant**: All invitation URLs format as `https://<domain>/invite/<token>` with 12-char Base62 tokens ($> 10^{21}$ combinations). Zero guest names or phone numbers appear in URL paths.
- **Unresolved Risks**: None identified for this architectural bootstrap phase.

---

## F. Deployment Readiness

### 1. Local Startup Instructions

```bash
# Bootstrap
bash scripts/setup.sh

# Run all services concurrently
pnpm dev
```

### 2. Android App Startup Instructions

```bash
pnpm dev:mobile
# Open Expo Go on Android phone, scan the displayed QR code
```

### 3. Website Startup Instructions

- Guest Web Portal: `pnpm dev:guest` -> Open `http://localhost:5173`
- Admin Dashboard: `pnpm dev:admin` -> Open `http://localhost:5174`

### 4. API Startup Instructions

```bash
pnpm dev:api
# Or production mode:
pnpm --filter @wedding/api start
```

### 5. Self-Hosting Instructions (Ubuntu Machine)

1. Set up Caddy reverse proxy via `infra/caddy/Caddyfile`.
2. Enable systemd unit: `sudo cp infra/self-host/systemd/wedding-api.service /etc/systemd/system/ && sudo systemctl enable --now wedding-api`.
3. Set up Cloudflare Tunnel (`cloudflared`) to bypass residential CGNAT for zero cost (documented in `docs/SELF_HOSTED_DEPLOYMENT.md`).
4. Set up daily live backup cron via `infra/self-host/backup-sqlite.sh`.

---

## G. Outstanding Issues & Task Scope Status

- **Completed**:
  - Full monorepo directory hierarchy and workspace configuration.
  - Strict TypeScript, ESLint, and Prettier configurations.
  - Core contracts (`@wedding/contracts`) and shared cryptographic utilities (`@wedding/shared`).
  - Hono REST API with SQLite database, Drizzle ORM schema, and automated migrations.
  - Health check endpoint and unit/integration tests with Vitest.
  - Guest website shell (`apps/guest-web`) with royal wedding typography and download button.
  - Admin website shell (`apps/admin-web`) with summary stats, search/filtering table, creation modal, and CSV export.
  - Parent mobile app (`apps/mobile`) with Expo SDK 52, Hermes bundling, and native share sheet integration.
  - Zero-cost official WhatsApp Cloud API scaffold (`integrations/whatsapp-cloud`).
  - Docker Compose and Caddy reverse proxy templates.
  - SQLite live backup and verified restore scripts.
  - Complete documentation suite (13 comprehensive guides and 6 ADRs).
  - All 14 verification checks executed and passed.
- **Partially Completed**: None.
- **Not Completed (Intentionally deferred to Next Phase per Section 8)**:
  - Final graphic design and Arabic calligraphy matching the physical wedding card photographs.
  - Final copywriting of venue names and event timings.
- **Blocked**: None.
- **Requires User Authorization**: None.

---

## H. Next Development Phase — Implementation Roadmap

1. **Physical Wedding Card Graphic Design Integration**:
   - Supply physical wedding card photographs.
   - Extract exact typography, floral/geometric borders, and gold accents.
   - Update `apps/guest-web/src/components/InvitationCard.tsx` with high-fidelity SVG/Canvas elements and finalized venue details.
2. **Downloadable Card Keepsake Generation**:
   - Implement client-side HTML-to-Canvas / SVG-to-PNG download so guests save a high-resolution invitation card on their phones.
3. **Parent App Build & Distribution**:
   - Build local Android APK using `npx eas-cli build --platform android --local` or run directly via Expo Go on parents' smartphones.
4. **Self-Hosted Production Deployment**:
   - Configure home/office server with Caddy and Cloudflare Tunnel following `docs/SELF_HOSTED_DEPLOYMENT.md`.
