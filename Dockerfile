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

# Install PostgreSQL client for debugging in development
RUN apk add --no-cache postgresql-client

# In development, source code is mounted via volume for hot reload
CMD ["npm", "run", "dev"]

# Stage 3: Builder - Build the Next.js application for production
FROM base AS builder

# Copy all source files
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build Next.js application
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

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

# Copy necessary files from builder
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

# Copy built Next.js application
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy Prisma Client
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Switch to non-root user
USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
