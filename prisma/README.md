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

## 2. Start the database through Docker Compose

This only starts the database. It does not start the other services (i.e. the web server and Prisma Studio).

```bash
docker compose up -d postgres
```

The `docker-compose.yml` is already wired to use the credentials in `.env` (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`) and builds `DATABASE_URL`. When the app or Prisma tools run inside Docker, they read `DATABASE_URL` from the env and connect to the Postgres service automatically. No extra connection setup required. To run the app and Prisma Studio in containers against the same DB, start everything with:

```bash
docker compose up -d
```

## 3. Apply the schema

This project uses Prisma for schema management. The Prisma schema is in [prisma/schema.prisma](prisma/schema.prisma). You can also view the raw SQL queries in [prisma/migrations](prisma/migrations).

To create the database tables, run:

```bash
npx prisma db migrate dev
```

What this does under the hood: Prisma reads `prisma/migrations/*/migration.sql` (generated from `schema.prisma`), creates the database if it does not exist yet, applies each migration in order to build the tables, and then regenerates the Prisma Client in `node_modules/.prisma/client` so the application code matches the DB schema.

## 4. Seed the database

To populate the database with initial data, run:

```bash
npx prisma db seed
```

You can view the seed script in [prisma/seed.ts](prisma/seed.ts)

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

## 5. Check out the database

You can use the prisma studio to inspect the database. It's already running in the container if you started everything with `docker compose up -d`.

```bash
npx prisma studio
```

This will open a web browser with the Prisma Studio interface (<http://localhost:5555>).
