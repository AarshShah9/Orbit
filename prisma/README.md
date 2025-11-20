# SENG 513 – Database Schema & Seeding

Group: 40
Tech stack: PostgreSQL + Prisma

## Prerequisites

- Node.js (LTS)
- Docker
- Docker Compose

## 1. Clone and install dependencies

```bash
git clone https://csgit.ucalgary.ca/aarsh.shah/seng513-202510-group-40.git
cd seng513-202510-group-40
npm i
```

## 2. Start the database through Docker Compose

This only starts the database. It does not start the other services (i.e. the web server and Prisma Studio). Use this if you explicitly want only Postgres running:

```bash
docker compose up -d postgres
```

For normal development you should start everything together instead:

```bash
docker compose up -d
```

The `docker-compose.yml` is already wired to use the credentials in `.env` (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`) and builds `DATABASE_URL`. When the app or Prisma tools run inside Docker, they read `DATABASE_URL` from the env and connect to the Postgres service automatically. No extra connection setup required.

## 3. Apply the schema (done already with `docker compose up`)

This project uses Prisma for schema management. The Prisma schema is in [prisma/schema.prisma](prisma/schema.prisma). You can also view the raw SQL queries in [prisma/migrations](prisma/migrations).

To create the database tables, run:

```bash
docker compose exec app npx prisma migrate dev
```

What this does under the hood: Prisma reads `prisma/migrations/*/migration.sql` (generated from `schema.prisma`), creates the database if it does not exist yet, applies each migration in order to build the tables, and then regenerates the Prisma Client in `node_modules/.prisma/client` so the application code matches the DB schema.

## 4. Seed the database

To populate the database with initial data, run:

```bash
docker compose exec app npx prisma db seed
```

You can view the seed script in [prisma/seed.mjs](prisma/seed.mjs)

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
docker compose exec app npx prisma studio
```

This will open a web browser with the Prisma Studio interface (<http://localhost:5555>).
