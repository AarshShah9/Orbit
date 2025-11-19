# SENG 513 – Database Schema & Seeding

Group: 40
Tech stack: PostgreSQL + Prisma

## Prerequisites

- Node.js (LTS)
- PostgreSQL running locally
- npm

## 1. Clone and install dependencies

```bash
git clone https://csgit.ucalgary.ca/aarsh.shah/seng513-202510-group-40.git
cd seng513-202510-group-40
npm i
```

## 2. Set up environment variables

```bash
cp .env.example .env
```

Update the values in `.env` to match your local database configuration.

For local development purposes, you can use the following for `DATABASE_URL`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/seng513?schema=public"
```

## 3. Start the database through Docker

This only starts the database. It does not the other services (e.g. the web server).

```bash
docker compose up -d postgres
```

## 4. Apply the schema

This project uses Prisma for schema management. The Prisma schema is in [prisma/schema.prisma](prisma/schema.prisma). You can also view the raw SQL queries in [prisma/migrations](prisma/migrations).

To create the database tables, run:

```bash
npx prisma db migrate dev
```

What this does under the hood: Prisma reads `prisma/migrations/*/migration.sql` (generated from `schema.prisma`), creates the database if it does not exist yet, applies each migration in order to build the tables, and then regenerates the Prisma Client in `node_modules/.prisma/client` so the application code matches the DB schema.

## 5. Seed the database

To populate the database with initial data, run:

```bash
npx prisma db seed
```

You can view the seed script in [prisma/seed.ts](prisma/seed.ts). Or you can view the raw SQL version in [prisma/seed.sql](prisma/seed.sql).

This will:

- Truncate the followers, profiles, interests, users, subcategories, and links tables
- Reset their identity sequences
- Insert:
  - 4 subcategories
  - 12 interests
  - 4 links
  - 3 users (aarav, lina, orbit_demo)
  - 3 profiles
  - 3 follower relationships

## 6. Check out the database

You can use the prisma studio to inspect the database:

```bash
npx prisma studio
```

This will open a web browser with the Prisma Studio interface (<http://localhost:5555>).
