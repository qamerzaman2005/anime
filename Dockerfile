# ─── Stage 1: Dependencies ───
FROM oven/bun:1-alpine AS deps
WORKDIR /app

# PostgreSQL client needed at runtime for schema push
RUN apk add --no-cache postgresql-client

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production=false

# ─── Stage 2: Build ───
FROM oven/bun:1-alpine AS builder
WORKDIR /app

RUN apk add --no-cache postgresql-client

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /usr/lib/libpq* /usr/lib/
COPY --from=deps /usr/bin/psql /usr/bin/

COPY . .

# Generate Prisma client
RUN bunx prisma generate

# Build Next.js standalone output
RUN bun run build

# ─── Stage 3: Production ───
FROM oven/bun:1-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Install PostgreSQL client for Prisma schema push at runtime
RUN apk add --no-cache postgresql-client libpq

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

# Copy standalone output
COPY --from=builder /app/.next/standalone ./

# Copy static assets & public folder
COPY --from=builder /app/.next/static    .next/static
COPY --from=builder /app/public          ./public

# Copy Prisma schema for runtime migrations
COPY --from=builder /app/prisma          ./prisma
COPY --from=builder --chown=appuser:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=appuser:nodejs /app/node_modules/@prisma ./node_modules/@prisma

# Copy seed script and its deps for first-time setup
COPY --from=builder /app/prisma/seed.ts  ./prisma/seed.ts
COPY --from=builder --chown=appuser:nodejs /app/node_modules/bcryptjs ./node_modules/bcryptjs
COPY --from=builder --chown=appuser:nodejs /app/node_modules/@types ./node_modules/@types

# Copy entrypoint script
COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh && \
    chown appuser:nodejs /app/docker-entrypoint.sh

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["bun", "server.js"]