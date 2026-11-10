# Testing & Quality Assurance Strategy

## 1. Testing Pyramid Overview

The testing suite guarantees reliability across the monorepo while remaining lightweight and deterministic.

```text
       ▲
      / \        End-to-End (Playwright)
     /   \       • Visual verification of card & admin
    /-----\
   /       \     API Integration (Vitest + In-Memory SQLite)
  /         \    • Health endpoint, CRUD, Token verification
 /-----------\
/             \  Unit & Contract Tests (Vitest)
---------------  • Token generation entropy, URL builders, Zod schemas
```

---

## 2. Testing Levels & Tools

### 2.1 Unit & Contract Tests

- **Framework**: Vitest (`vitest run`).
- **Scope**:
  - `packages/shared/src/index.test.ts`: Validates token randomness, format validation, privacy-preserving URL generation, and text sanitization.
  - `packages/contracts`: Validates Zod schema validation rules (min/max characters, event enum values).

### 2.2 API Integration Tests

- **Framework**: Vitest (`apps/api/src/tests/api.test.ts`).
- **Method**: Direct in-memory invocation using Hono's `app.request()` with an in-memory SQLite instance (`:memory:`).
- **Zero Mocking of Database**: Tests run against a real SQLite database instance, verifying actual SQL execution and Drizzle schema compliance.
- **Coverage**:
  - `GET /health`: Tests uptime, timestamp, and active DB connection.
  - `GET /`: Tests API metadata.
  - `GET /api/invitations/:token`: Tests valid token retrieval, 400 invalid format, and 404 not found.

### 2.3 Static Analysis & Type Checking

- **TypeScript**: Strict typechecking across all 7 projects via `pnpm typecheck`.
- **ESLint**: Standard recommended linting via `pnpm lint`.
- **Prettier**: Code style check via `pnpm format:check`.

### 2.4 Mobile Verification

- **Expo Doctor**: `cd apps/mobile && npx expo-doctor` verifies 18 distinct Expo configuration rules.
- **Metro Export Bundling**: `cd apps/mobile && npx expo export --platform android` compiles the entire React Native codebase into Hermes bytecode (`.hbc`) to guarantee zero missing modules or bundling errors.

---

## 3. Continuous Integration Pipeline

The GitHub Actions workflow in `.github/workflows/ci.yml` enforces all quality gates on every push and pull request:

1. `pnpm typecheck`
2. `pnpm lint`
3. `pnpm format:check`
4. `pnpm test`
5. `pnpm build`
