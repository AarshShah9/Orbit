# SENG 513 – Database Schema & Seeding

Group: 40
Tech stack: PostgreSQL + Prisma
Please note that the main README.md in the root of directory already outlines the steps you need to run the application and will automatically run the seeding and migrations, this file here is to mention more specifics about how the database set up works. Also note that the Prisma ORM handles creation of SQL so the migration.sql files are a reflection of that. The schema.prisma is the current state of the schema, tables, relationships, etc. And the seed.mjs is the current state of the seeding, which also gets auto generated into SQL.

## Prerequisites

- Node.js (LTS): https://nodejs.org/en/download
- Docker Desktop: https://www.docker.com/products/docker-desktop/

## 1. Clone and install dependencies

```bash
git clone https://csgit.ucalgary.ca/aarsh.shah/seng513-202510-group-40.git
cd seng513-202510-group-40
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

The `docker-compose.yml` is already wired to use the credentials in `.env` (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`) and builds `DATABASE_URL`. When the app or Prisma tools run inside Docker, they read `DATABASE_URL` from the env and connect to the Postgres service automatically. No extra connection setup required. The main README.md already mentions how to set this up.

## 3. Apply the schema (done already with `docker compose up`)

This project uses Prisma for schema management. The Prisma schema is in [prisma/schema.prisma](prisma/schema.prisma). You can also view the raw SQL queries in [prisma/migrations](prisma/migrations).

To create the database tables, run:

```bash
docker compose exec app npx prisma migrate dev
```

What this does under the hood: Prisma reads `prisma/migrations/*/migration.sql` (generated from `schema.prisma`), creates the database if it does not exist yet, applies each migration in order to build the tables, and then regenerates the Prisma Client in `node_modules/.prisma/client` so the application code matches the DB schema.

## 4. ER Diagram

The following diagram illustrates the PostgreSQL schema used in this project.

![ER Diagram](./assets/ER_Diagram.png)

## 5. Indexing Optimization

The schema includes indexes on foreign key columns to optimize JOIN operations and lookups:

```prisma
@@index([subcategoryId], name: "interests_subcategory_id_idx")
@@index([followerId], name: "followers_follower_id_idx")
@@index([followeeId], name: "followers_followee_id_idx")
```

These improve performance for querying interests by subcategory and follower/following relationships.

## 6. Seed the database

To populate the database with initial data, run:

```bash
docker compose exec app node prisma/seed.mjs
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

## 7. Sync Prisma Schema to TS Types

When we add a new migration or make updates to the prisma schema we should also run `npx prisma generate` to sync the TS types in prisma. This is automatically done on `docker compose up` but if we were make changes to the schema while the system is already running we have to destroy the docker container using `docker compose down` and recreate it (`docker compose up --build`) to make sure types are synced.

## 8. Check out the database

You can use the prisma studio to inspect the database. It's already running in the container if you started everything with `docker compose up -d`. Thus the following command is not needed to run but is mentioned here as an explanation.

```bash
docker compose exec app npx prisma studio
```

This will open a web browser with the Prisma Studio interface (<http://localhost:5555>).
