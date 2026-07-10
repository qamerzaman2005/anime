#!/bin/sh
set -e

DB_PATH="${DATABASE_URL#file:}"
DB_DIR="$(dirname "$DB_PATH")"

# ── Ensure data directory exists ──
mkdir -p "$DB_DIR"

# ── First-run: push schema & seed ──
if [ ! -f "$DB_PATH" ]; then
  echo "[entrypoint] No database found. Running prisma db push..."
  bunx prisma db push --skip-generate
  echo "[entrypoint] Seeding database with sample data..."
  bun run prisma/seed.ts
  echo "[entrypoint] Database ready."
else
  echo "[entrypoint] Database exists. Running prisma db push (schema sync)..."
  bunx prisma db push --skip-generate --accept-data-loss 2>/dev/null || \
  bunx prisma db push --skip-generate
  echo "[entrypoint] Database synced."
fi

# ── Execute the main command (bun server.js) ──
exec "$@"