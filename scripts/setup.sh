#!/usr/bin/env bash
set -euo pipefail

echo "=========================================================="
echo "Hafsha & Zeeshan Wedding Platform - Repository Setup"
echo "=========================================================="

# Check Node version
NODE_VERSION=$(node -v | tr -d 'v')
echo "Detected Node.js: v${NODE_VERSION}"

# Check pnpm
if ! command -v pnpm &> /dev/null; then
  echo "pnpm is not installed. Installing pnpm..."
  npm install -g pnpm@12.11.2
fi
echo "Detected pnpm: $(pnpm -v)"

# Prepare environment file if not existing
if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
fi

# Install dependencies across all workspaces
echo "Installing monorepo dependencies with pnpm..."
pnpm install

# Run database migration
echo "Running database migrations..."
pnpm db:migrate

echo "Setup completed successfully! Run 'pnpm dev' to start development."
