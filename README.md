# Wedding Invitation Platform — Hafsha & Zeeshan

A production-grade, privacy-first, zero-cost, self-hosted monorepo platform designed to generate, manage, and distribute elegant personalized wedding invitations for the wedding ceremony of **Hafsha & Zeeshan**.

---

## 💍 Product Overview

The platform consists of three primary interfaces backed by a lightweight, self-hosted API:

1. **Parent Mobile Application (`apps/mobile`)**
   - Built with React Native, Expo, and TypeScript.
   - Ultra-simplified interface designed specifically for non-technical parents.
   - Input guest name (with native voice typing on Android/iOS keyboard).
   - Select event: **Baraat** or **Walima**.
   - Generates a unique personalized link and opens the native Android Share sheet (WhatsApp, SMS, etc.).
   - Strictly least-privilege: zero invasive permissions (no contacts, location, mic, or storage access).

2. **Guest Invitation Website (`apps/guest-web`)**
   - Built with React, Vite, and TypeScript.
   - Elegant, mobile-first responsive design inspired by royal Islamic wedding aesthetics.
   - Accessible via personalized privacy-preserving tokens (`/invite/:token`).
   - Displays personalized greeting, event details, venue placeholders, and downloadable keepsake invitation card.

3. **Private Admin Dashboard (`apps/admin-web`)**
   - Built with React, Vite, and TypeScript.
   - Manage guest lists, view invitation creation history, track Baraat/Walima seat quotas.
   - Real-time tracking of unique guest link views and card downloads.
   - Search, event filtering, and single-click CSV export.

4. **Backend REST API (`apps/api`)**
   - Built with Hono on Node.js.
   - Self-hosted SQLite database in Write-Ahead Logging (WAL) mode with Drizzle ORM.
   - Cryptographically random 12-character Base62 token generation ($> 3.2 \times 10^{21}$ combinations).
   - Strict input validation with Zod, rate limiting, and CORS enforcement.
   - Zero paid cloud dependencies.

---

## 🏛 Architecture Diagram

```mermaid
flowchart TD
    subgraph Mobile ["📱 Parent Mobile App (Expo / React Native)"]
        Parent["Parent enters Guest Name & selects Baraat/Walima"]
        ShareSheet["Native Share Sheet (WhatsApp, Messages)"]
        Parent --> ShareSheet
    end

    subgraph GuestPortal ["🌐 Guest Web App (React / Vite)"]
        GuestView["Personalized Invitation (/invite/:token)"]
        Download["Download Keepsake Card"]
        GuestView --> Download
    end

    subgraph AdminPortal ["📊 Admin Dashboard (React / Vite)"]
        AdminUI["Guest Management, Stats, CSV Export"]
    end

    subgraph Backend ["⚡ Self-Hosted Backend (Ubuntu Machine)"]
        Caddy["Caddy Reverse Proxy (Auto HTTPS)"]
        HonoAPI["Hono REST API (Port 3001)"]
        SQLite[("SQLite Database (WAL Mode)")]

        Caddy --> HonoAPI
        HonoAPI --> SQLite
    end

    ShareSheet -.->|Sends link to guest| GuestView
    GuestView <-->|Fetch by token & record view/download| HonoAPI
    AdminUI <-->|Manage invitations & read analytics| HonoAPI
    Mobile <-->|Create invitation token| HonoAPI
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites

- **Node.js**: v20+ (v24 LTS recommended)
- **pnpm**: v10+ (v12 installed)
- **Git**
- Optional: Docker & Docker Compose

### 1. Initial Setup

```bash
# Clone the repository
git clone <repo-url> hafsha-zeeshan-wedding
cd hafsha-zeeshan-wedding

# Copy environment variables
cp .env.example .env

# Install dependencies and initialize database
bash scripts/setup.sh
```

### 2. Start Development Services

```bash
# Run all web and API services concurrently
pnpm dev

# Or run individual workspaces:
pnpm dev:api      # Hono API on http://localhost:3001
pnpm dev:guest    # Guest Web on http://localhost:5173
pnpm dev:admin    # Admin Web on http://localhost:5174
pnpm dev:mobile   # Expo Mobile App bundler
```

---

## 🔒 Security & Privacy Invariants

- **Token Privacy**: Guest names are **never** embedded into URL paths. URLs use cryptographically random, unguessable tokens (`/invite/xY8z1Qp9W2rL`).
- **Anonymized Analytics**: Guest IP addresses are hashed using SHA-256 before logging to protect guest privacy.
- **Minimal Permissions**: The mobile app requests only `android.permission.INTERNET`. No microphone, contacts, location, or storage permissions are requested.
- **Zero Cost**: Independent of proprietary paid cloud APIs, Firebase paid plans, or paid WhatsApp wrappers.

---

## 📁 Repository Structure

See [`docs/FOLDER_STRUCTURE.md`](./docs/FOLDER_STRUCTURE.md) for complete details.

---

## 🧪 Quality Assurance & Testing

```bash
# Run all unit and integration tests (Vitest)
pnpm test

# Run TypeScript typechecks across all packages
pnpm typecheck

# Run ESLint across monorepo
pnpm lint

# Verify code formatting
pnpm format:check

# Run Expo doctor
pnpm doctor
```

---

## 📜 Documentation

- [`AGENTS.md`](./AGENTS.md): Development Agent Operating Guidelines
- [`docs/PRODUCT_REQUIREMENTS.md`](./docs/PRODUCT_REQUIREMENTS.md): Functional and non-functional requirements
- [`docs/SYSTEM_ARCHITECTURE.md`](./docs/SYSTEM_ARCHITECTURE.md): Deep-dive system architecture
- [`docs/DATABASE_DESIGN.md`](./docs/DATABASE_DESIGN.md): SQLite schema, indexes, and queries
- [`docs/API_SPECIFICATION.md`](./docs/API_SPECIFICATION.md): OpenAPI REST API specification
- [`docs/MOBILE_PERMISSIONS.md`](./docs/MOBILE_PERMISSIONS.md): Mobile permissions rationale
- [`docs/SECURITY_REQUIREMENTS.md`](./docs/SECURITY_REQUIREMENTS.md): Threat model and defenses
- [`docs/SELF_HOSTED_DEPLOYMENT.md`](./docs/SELF_HOSTED_DEPLOYMENT.md): Ubuntu, Caddy, and Docker guides
- [`docs/ZERO_COST_DEPENDENCY_POLICY.md`](./docs/ZERO_COST_DEPENDENCY_POLICY.md): Policy on zero-cost dependencies
- [`docs/decisions/`](./docs/decisions/): Architectural Decision Records (ADRs)
- [`PROJECT_AUDIT.md`](./PROJECT_AUDIT.md): Comprehensive environment and bootstrap verification audit
