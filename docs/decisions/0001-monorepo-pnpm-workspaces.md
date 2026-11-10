# ADR 0001: Monorepo Architecture via pnpm Workspaces with Hoisted Linker

## Status

Accepted

## Context

The platform consists of four distinct applications (`apps/mobile`, `apps/guest-web`, `apps/admin-web`, `apps/api`) and three shared packages (`packages/contracts`, `packages/config`, `packages/shared`). We needed a package manager that provides strict workspace dependency isolation, shared types, and fast installation without duplicating disk storage.

React Native's Metro bundler has historically experienced module resolution failures when resolving packages through pnpm's symlinked virtual store (`node_modules/.pnpm`).

## Decision

We adopted **pnpm workspaces** configured with `node-linker=hoisted` in `.npmrc`.

## Consequences

- **Positive**:
  - Code contracts, types, and schemas are defined once in `@wedding/contracts` and instantly consumed across web, mobile, and backend.
  - Metro bundler resolves packages seamlessly from the hoisted root `node_modules` without complex symlink plugins.
  - Disk space is minimized using pnpm's content-addressable store.
- **Negative / Tradeoffs**:
  - `pnpm` v12 requires explicit declaration of build scripts (`onlyBuiltDependencies` or `pnpm approve-builds`) for packages with native C++ bindings like `better-sqlite3`.
