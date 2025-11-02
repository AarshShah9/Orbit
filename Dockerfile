# Dockerfile
FROM node:20-alpine
WORKDIR /app

# Tools Prisma needs for Alpine
RUN apk add --no-cache libc6-compat openssl bash postgresql-client

COPY prisma ./prisma
COPY package.json package-lock.json* ./
RUN npm ci

# Default command. Compose will override with a small bootstrap script
CMD ["npm", "run", "dev"]