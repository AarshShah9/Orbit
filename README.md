# Orbit - T3 Stack Application

## IMPORTANT - STEPS FOR TA
1. Clone the repo
   ```bash
   git clone https://csgit.ucalgary.ca/aarsh.shah/seng513-202510-group-40.git
   cd seng513-202510-group-40
   ```
1. Create a new `.env` file in the root of the repository and copy and .env variables we have provided to you via D2L
2. Make sure you have docker installed, with the docker daemon running and run `docker compose up --build`. (This may take a few mins)
3. Navigate to http://localhost:3000 for the homepage then click the Sign In button.
4. Log in to the system using one of the following credentials (for each user type):

   **Admin Account**
   - **Email:** `admin@orbit.dev`
   - **Password:** `AdTestMin123!`

   **Moderator Account**
   - **Email:** `mod@orbit.dev`
   - **Password:** `ModeratorTest123!`

   **Regular User Account**
   - **Email:** `sarah@demo.orbit.dev`
   - **Password:** `DemoPassword123!`

   After entering your credentials, you will be prompted for a backup code. Use either of these codes (valid for both accounts). If one code does not work, try the other:
   - `123456`
   - `111111`
      
   > To know more about each role in orbit, refer to [ROLES.md](./ROLES.md)
5. Have Fun! 

Notes:
- Once you are done feel free to take the containers down and deleting the volumes by running `docker compose down -v`
- For more information about the database system see `prisma/README.md` although it is really not neccasry to run any of those commands as `docker compose up` already handles everything automatically.

## Note Everything After this Line is for Real Development:
This is a [T3 Stack](https://create.t3.gg/) project bootstrapped with `create-t3-app`.

## Quick Start with Docker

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

### Clerk Authentication & Webhook Setup

This application uses [Clerk](https://clerk.com) for authentication with **webhooks** for automatic user synchronization. When a user signs up in Clerk, a webhook automatically creates their record in your database.

#### Step 1: Get Clerk API Keys

1. **Create a Clerk account** at [https://clerk.com](https://clerk.com)
2. **Create a new application** in the Clerk Dashboard
3. **Get your API keys** from the **API Keys** page:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Public key (starts with `pk_`)
   - `CLERK_SECRET_KEY` - Secret key (starts with `sk_`)

#### Step 2: Set Up ngrok (One-Time Setup)

ngrok is automatically included in Docker and will expose your local server to the internet for Clerk webhooks.

1. **Create a free ngrok account:**
   - Visit [https://dashboard.ngrok.com/signup](https://dashboard.ngrok.com/signup)

2. **Get your authtoken:**
   - Visit [https://dashboard.ngrok.com/get-started/your-authtoken](https://dashboard.ngrok.com/get-started/your-authtoken)
   - Copy your authtoken

3. **Create a static domain** (free with account):
   - Visit [https://dashboard.ngrok.com/domains](https://dashboard.ngrok.com/domains)
   - Click "Create Domain" or "New Domain"
   - You'll get a domain like: `my-orbit-app.ngrok-free.app`
   - Copy your static domain

4. **Add to `.env` file:**
   ```bash
   NGROK_AUTHTOKEN=your_authtoken_here
   NGROK_URL=your-domain.ngrok-free.app
   ```

#### Step 3: Configure Clerk Webhook

1. **Go to Clerk Dashboard** → Your App → **Webhooks**
2. **Click "Add Endpoint"**
3. **Enter your webhook URL** using your ngrok domain from `.env`:
   ```
   https://YOUR-NGROK-DOMAIN/api/webhooks/clerk
   ```
   Example: `https://my-orbit-app.ngrok-free.app/api/webhooks/clerk`

4. **Subscribe to these events:**
   - `user.created`
   - `user.updated`
   - `user.deleted`

6. **Copy the Signing Secret:**
   - After creating the endpoint, click on it
   - Copy the **Signing Secret** (starts with `whsec_`)

#### Step 4: Add Webhook Secret to Environment

Add the signing secret to your `.env` file:

```bash
# Existing Clerk keys
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Add this new key
CLERK_WEBHOOK_SIGNING_SECRET=whsec_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### UploadThing Setup (Image Uploads)

This application uses [UploadThing](https://uploadthing.com) for image uploads.

1. **Create an account** at [https://uploadthing.com](https://uploadthing.com)
2. **Create a new app** in the UploadThing Dashboard
3. **Get your API key** from the **API Keys** page
4. **Add to `.env` file:**
   ```bash
   UPLOADTHING_TOKEN=your_token_here
   ```

📖 **Docs**: [https://docs.uploadthing.com](https://docs.uploadthing.com)

### Password Strategy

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

## Docker Commands Reference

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
docker compose exec app node prisma/seed.mjs
```

## Tech Stack

- [Next.js](https://nextjs.org) - React framework
- [Clerk](https://clerk.com) - Authentication & user management
- [Prisma](https://prisma.io) - Database ORM
- [PostgreSQL](https://www.postgresql.org/) - Database
- [tRPC](https://trpc.io) - End-to-end typesafe APIs
- [Tailwind CSS](https://tailwindcss.com) - Styling

## Troubleshooting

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
