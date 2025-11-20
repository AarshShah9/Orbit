# Orbit - T3 Stack Application

This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## 🚀 Quick Start with Docker

The fastest way to get started is using Docker. This will set up the entire application including the database in isolated containers.

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) (version 20.10 or higher)
- [Docker Compose](https://docs.docker.com/compose/install/) (version 2.0 or higher)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://csgit.ucalgary.ca/aarsh.shah/seng513-202510-group-40.git
   cd seng513-202510-group-40
   ```

2. **Configure environment variables**
   **Option A: Using the automated script (Recommended)**
   ```bash
   ./scripts/generate-env.sh
   ```
   This script will guide you through setting up secure passwords and create a `.env` file automatically.

   **Option B: Manual setup**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and replace `changeme_use_secure_password` with a strong password.

3. **Start the application**
   ```bash
   docker compose up --build
   ```
   
   First-time setup will take 5-10 minutes to download images and build the application.
   The database schema will be automatically initialized on first startup.

4. **Access the application**
   - **Application**: http://localhost:3000
   - **Prisma Studio**: http://localhost:5555

### 🔐 Password Strategy

We use a `.env` file approach for managing secrets:

- **`.env.example`** - Template file (committed to git) with placeholder values
- **`.env`** - Your local secrets file (NOT committed to git, in `.gitignore`)
- **Security**: Never commit `.env` files with real passwords to the repository

**Generating Secure Passwords:**
- Use the provided `./scripts/generate-env.sh` script (recommended)
- Or use a password manager to generate random passwords
- Minimum recommended length: 24 characters

**For Team Members:**
Each developer maintains their own `.env` file locally. The `.env.example` serves as documentation for what variables are needed.

## 🐳 Docker Commands Reference

### Development vs Production

**Development (hot reload, Prisma Studio):**
```bash
docker compose up
```

**Production (optimized build, no hot reload):**
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up
```

### Basic Operations

```bash
# Start in background (detached mode)
docker compose up -d

# Stop all services
docker compose down

# Stop and remove all data (fresh start)
docker compose down -v

# Rebuild and start (after dependency changes)
docker compose up --build

# View logs
docker compose logs -f

# View logs for specific service
docker compose logs -f app
```

### Database Operations

```bash
# Database is automatically initialized on startup via prisma migrate dev
# To manually re-sync schema (if you change prisma/schema.prisma you will have to reset the container)
docker compose down -v
docker compose up --build

# Seed the dev database (run inside the app container so it can reach postgres)
docker compose exec app npx prisma db seed
```

## 📚 Tech Stack

- [Next.js](https://nextjs.org) - React framework
- [Prisma](https://prisma.io) - Database ORM
- [PostgreSQL](https://www.postgresql.org/) - Database
- [tRPC](https://trpc.io) - End-to-end typesafe APIs
- [Tailwind CSS](https://tailwindcss.com) - Styling

## 🔧 Troubleshooting

### Database initialization issues
The database schema is automatically migrated on container startup. If you see errors:
```bash
# Restart the app container
docker compose restart app

# Or manually rerun the dev migrations from inside the container
docker compose exec app npx prisma migrate dev
```

### Hot-reload not working
The Docker setup mounts your source code as volumes, but Next.js may not detect changes inside containers. If needed, restart the app service:
```bash
docker compose restart app
```

### Port already in use
If ports 3000, 5432, or 8080 are already in use, stop the conflicting services or modify the ports in `docker-compose.yml`.

### Clear everything and start fresh
```bash
docker compose down -v
docker compose up --build
# Database will be automatically initialized
```

## Learn More

To learn more about the [T3 Stack](https://create.t3.gg/), take a look at the following resources:

- [Documentation](https://create.t3.gg/)
- [Learn the T3 Stack](https://create.t3.gg/en/faq#what-learning-resources-are-currently-available) — Check out these awesome tutorials

You can check out the [create-t3-app GitHub repository](https://github.com/t3-oss/create-t3-app) — your feedback and contributions are welcome!

## How do I deploy this?

Follow our deployment guides for [Vercel](https://create.t3.gg/en/deployment/vercel), [Netlify](https://create.t3.gg/en/deployment/netlify) and [Docker](https://create.t3.gg/en/deployment/docker) for more information.
