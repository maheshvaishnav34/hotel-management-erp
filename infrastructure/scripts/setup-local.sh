#!/usr/bin/env sh
set -e

echo "Starting local infrastructure (PostgreSQL + Redis)..."
docker compose up -d

echo "Generating Prisma client..."
pnpm db:generate

echo "Setup complete."
