#!/bin/sh
set -e

echo "[entrypoint] Waiting for PostgreSQL to be ready..."

# Wait for the database to accept connections (max 60s)
MAX_RETRIES=30
RETRY=0
until bunx prisma db execute --stdin <<<"SELECT 1" > /dev/null 2>&1; do
  RETRY=$((RETRY + 1))
  if [ "$RETRY" -ge "$MAX_RETRIES" ]; then
    echo "[entrypoint] ERROR: PostgreSQL not ready after ${MAX_RETRIES} attempts. Aborting."
    exit 1
  fi
  echo "[entrypoint] Waiting... ($RETRY/$MAX_RETRIES)"
  sleep 2
done

echo "[entrypoint] PostgreSQL is ready."

# Check if any tables exist
TABLE_COUNT=$(bunx prisma db execute --stdin <<<"SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';" 2>/dev/null | tail -2 | head -1 | tr -d ' ')

if [ "$TABLE_COUNT" = "0" ] || [ -z "$TABLE_COUNT" ]; then
  echo "[entrypoint] Empty database detected. Running prisma db push..."
  bunx prisma db push --skip-generate --accept-data-loss
  echo "[entrypoint] Seeding database with sample data..."
  bun run prisma/seed.ts
  echo "[entrypoint] Database seeded successfully."
else
  echo "[entrypoint] Tables exist ($TABLE_COUNT). Syncing schema..."
  bunx prisma db push --skip-generate --accept-data-loss 2>/dev/null || \
  bunx prisma db push --skip-generate
  echo "[entrypoint] Schema synced."
fi

# ── Execute the main command (bun server.js) ──
echo "[entrypoint] Starting AniVerse..."
exec "$@"