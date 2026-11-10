# ADR 0004: Segregated Frontend Applications via React and Vite

## Status

Accepted

## Context

The platform has two distinct web interfaces:

1. `guest-web`: Public, mobile-optimized, highly styled, lightweight guest invitation reader.
2. `admin-web`: Private, desktop/tablet-friendly, analytical dashboard with tables and CSV export.

Combining them into a single monolithic bundle would increase payload size for guests on mobile data and expose administration route logic in public client bundles.

## Decision

Create two distinct frontend applications in `apps/guest-web` and `apps/admin-web`, both powered by **React 18** and **Vite 6**, sharing types and constants via `@wedding/contracts` and `@wedding/shared`.

## Consequences

- **Positive**:
  - `guest-web` bundle is tiny ($< 50\text{ KB}$ gzipped JS), loading instantly on mobile devices.
  - Administrative code, tables, and management logic are completely isolated from public guests.
  - Independent build pipelines and separate deployment artifacts.
- **Negative / Tradeoffs**:
  - Two Vite configuration files and separate development ports (`5173` and `5174`).
