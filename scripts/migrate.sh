#!/usr/bin/env bash
set -euo pipefail

pnpm --filter @wedding/api db:migrate
