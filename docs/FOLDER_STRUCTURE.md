# Monorepo Folder Structure & Responsibilities

```text
.
├── apps/
│   ├── mobile/                  # Parent Android & iOS Mobile Application
│   │   ├── assets/              # App icon, splash screen, and static mobile assets
│   │   ├── src/
│   │   │   └── App.tsx          # Main high-contrast, large-button mobile UI
│   │   ├── app.json             # Expo application config & least-privilege permissions
│   │   ├── metro.config.js      # Monorepo Metro bundler resolver configuration
│   │   ├── babel.config.js      # Babel compiler presets
│   │   └── package.json         # @wedding/mobile workspace manifest
│   │
│   ├── guest-web/               # Public Guest Invitation Web Portal
│   │   ├── src/
│   │   │   ├── components/      # Royal invitation card and download action
│   │   │   ├── services/        # Fetch invitation by token and download API client
│   │   │   ├── App.tsx          # Dynamic route handler for /invite/:token
│   │   │   ├── main.tsx         # React DOM mount point
│   │   │   └── index.css        # Regal styling tokens, fonts, and animations
│   │   ├── index.html           # HTML template with Cormorant Garamond Google font
│   │   ├── vite.config.ts       # Vite bundler and dev server proxy config
│   │   └── package.json         # @wedding/guest-web workspace manifest
│   │
│   ├── admin-web/               # Family Administrator Analytics & Management Portal
│   │   ├── src/
│   │   │   ├── components/      # StatsCards, InvitationTable, CreateModal
│   │   │   ├── services/        # Admin API client with x-admin-token handling
│   │   │   ├── App.tsx          # Main dashboard view with search and filters
│   │   │   └── main.tsx         # React DOM mount point
│   │   ├── index.html           # HTML template
│   │   ├── vite.config.ts       # Vite bundler config
│   │   └── package.json         # @wedding/admin-web workspace manifest
│   │
│   └── api/                     # Backend REST API Service
│       ├── src/
│       │   ├── db/              # Database client, Drizzle schema, and migrations
│       │   │   ├── client.ts    # SQLite initialization and WAL mode setup
│       │   │   ├── schema.ts    # Drizzle schema (invitations, activities)
│       │   │   └── migrate.ts   # Repeatable database migration runner
│       │   ├── routes/          # REST route handlers
│       │   │   ├── health.ts    # /health uptime and DB connectivity check
│       │   │   ├── invitations.ts # Public invitation retrieval and download tracking
│       │   │   └── admin.ts     # Admin list, create, stats, export, and delete
│       │   ├── tests/           # API integration tests (health, errors, routing)
│       │   ├── app.ts           # Hono app with CORS, security headers, logger
│       │   └── index.ts         # Server entrypoint with @hono/node-server
│       └── package.json         # @wedding/api workspace manifest
│
├── packages/
│   ├── contracts/               # Shared TypeScript Types & Zod Schemas
│   │   ├── src/
│   │   │   └── index.ts         # EventType, Invitation, PublicView, Zod schemas
│   │   └── package.json         # @wedding/contracts workspace manifest
│   │
│   ├── config/                  # Shared Configuration Presets
│   │   ├── src/
│   │   │   └── index.ts         # Global app constants (couple names, defaults)
│   │   ├── eslint.js            # Shared ESLint configuration
│   │   └── prettier.json        # Shared Prettier formatting rules
│   │
│   └── shared/                  # Reusable Utility Functions
│       ├── src/
│       │   ├── token.ts         # Cryptographic Base62 token generator & validator
│       │   ├── url.ts           # Privacy-preserving URL builder and share messages
│       │   ├── format.ts        # Event names, text sanitization, date formatting
│       │   └── index.test.ts    # Vitest unit test suite
│       └── package.json         # @wedding/shared workspace manifest
│
├── integrations/
│   └── whatsapp-cloud/          # Optional Official WhatsApp Cloud API Scaffold
│       ├── src/
│       │   ├── types.ts         # Meta Webhook & Messages API types
│       │   ├── webhook.ts       # Signature verification & challenge response
│       │   └── client.ts        # Zero-dependency fetch-based client
│       └── README.md            # Setup instructions for optional WhatsApp bot
│
├── infra/
│   ├── docker/                  # Containerization
│   │   ├── Dockerfile.api       # Multi-stage production build for Node.js API
│   │   ├── Dockerfile.web       # Multi-stage Nginx static build for web apps
│   │   └── docker-compose.yml   # Docker Compose stack with persistent volume
│   │
│   ├── caddy/                   # Reverse Proxy Configuration
│   │   └── Caddyfile            # Automatic Let's Encrypt HTTPS, gzip, headers
│   │
│   └── self-host/               # Linux Bare-Metal Self-Hosting
│       ├── systemd/             # wedding-api.service systemd unit file
│       ├── backup-sqlite.sh     # Safe live SQLite backup script with rotation
│       ├── restore-sqlite.sh    # Verified database restore script
│       └── logrotate.conf       # System log rotation configuration
│
├── docs/                        # Complete Canonical Documentation
│   ├── product/                 # Product requirements & user stories
│   ├── architecture/            # System architecture & component design
│   ├── database/                # SQLite design, schema, and query optimizations
│   ├── api/                     # REST API specification
│   ├── permissions/             # Mobile permissions audit and rationale
│   ├── security/                # Threat model and cryptographic policy
│   ├── deployment/              # Self-hosted Ubuntu deployment manual
│   ├── testing/                 # Quality assurance & testing strategy
│   ├── setup/                   # Local environment & prerequisites guide
│   └── decisions/               # Architectural Decision Records (ADRs)
│
├── scripts/                     # Developer Automation Scripts
│   ├── setup.sh                 # Initial monorepo bootstrap script
│   ├── dev.sh                   # Launch dev servers
│   ├── healthcheck.sh           # Test running API health
│   ├── backup.sh                # Trigger live SQLite backup
│   └── migrate.sh               # Run database migrations
│
├── data/                        # Local SQLite Database Files (Git-Ignored)
│   └── .gitkeep
│
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI pipeline
│
├── AGENTS.md                    # Root Agent Guidelines & Instructions
├── README.md                    # Project Overview & Architecture Guide
├── SECURITY.md                  # Security, Privacy & Vulnerability Policy
├── CONTRIBUTING.md              # Contribution Guidelines & Commit Standards
├── .env.example                 # Documented environment variable template
├── .gitignore                   # Version control exclusions
├── .editorconfig                # Universal indentation and charset rules
├── .prettierrc                  # Prettier config link
├── .prettierignore              # Prettier exclusions
├── .eslintrc.cjs                # Root ESLint configuration
├── pnpm-workspace.yaml          # Monorepo workspace configuration
├── pnpm-lock.yaml               # Deterministic dependency lockfile
├── tsconfig.base.json           # Base TypeScript strict configuration
└── PROJECT_AUDIT.md             # Mandatory Setup Verification Audit Report
```
