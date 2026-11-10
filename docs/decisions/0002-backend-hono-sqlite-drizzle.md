# ADR 0002: Backend Runtime with Hono, SQLite, and Drizzle ORM

## Status

Accepted

## Context

The backend API requires fast startup, low memory usage, zero external database hosting fees, and high concurrency for guests opening invitations simultaneously. Traditional choices (Express + MongoDB or NestJS + PostgreSQL) consume significant memory and require maintaining external database servers.

## Decision

We chose **Hono on Node.js** (`@hono/node-server`), backed by an embedded **SQLite 3** database managed via `better-sqlite3` and **Drizzle ORM** in Write-Ahead Logging (WAL) mode.

## Consequences

- **Positive**:
  - Memory consumption is $< 45\text{ MB}$ under typical load.
  - In-process SQLite execution yields sub-millisecond query latency ($< 0.5\text{ ms}$) without network overhead.
  - WAL mode allows concurrent readers to access invitations while parents create new invitations without locking.
  - Type-safe schema migrations via Drizzle ORM.
  - Zero external database hosting fees.
- **Negative / Tradeoffs**:
  - SQLite is single-node. Scaling horizontally across multiple machines requires replication, which is unnecessary for wedding invitation scale (~500–2,000 guests).
