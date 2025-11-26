# Multi-stage Dockerfile for both development and production

# Stage 1: Base - Common dependencies for both environments
FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies required by Prisma on Alpine
RUN apk add --no-cache libc6-compat openssl bash

# Copy package files and prisma schema
COPY package.json package-lock.json* ./
COPY prisma ./prisma

# Install dependencies
RUN npm ci

# Stage 2: Development - For local development with hot reload
FROM base AS development

# Install PostgreSQL client and wget for health checks in development
RUN apk add --no-cache postgresql-client wget

# In development, source code is mounted via volume for hot reload
CMD ["npm", "run", "dev"]

# Stage 3: Builder - Build the Next.js application for production
FROM base AS builder

# Copy the rest of the source code
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js application
# Skip env validation during build (env vars only available at runtime)
ENV NEXT_TELEMETRY_DISABLED=1
ENV SKIP_ENV_VALIDATION=1
RUN npm run build && \
    echo "=== Checking for standalone output ===" && \
    ls -la .next/ && \
    ls -la .next/standalone/ 2>/dev/null || echo "WARNING: standalone folder not found!"

# Stage 4: Production - Optimized runtime image
FROM node:20-alpine AS production
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install only runtime dependencies
RUN apk add --no-cache libc6-compat openssl bash

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy built Next.js application from standalone output
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# Verify server.js was copied
RUN ls -la /app/ | grep server.js || (echo "ERROR: server.js not found after copy!" && exit 1)

COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Copy Prisma files for migrations
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@prisma ./node_modules/@prisma

# Switch to non-root user
USER nextjs

EXPOSE 3000

# Run the standalone server
CMD ["node", ".next/standalone/server.js"]
