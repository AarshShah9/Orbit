#!/bin/bash

# Script to generate .env file with secure random passwords
# This helps new developers set up the project quickly with secure credentials

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env"
ENV_EXAMPLE="$PROJECT_ROOT/.env.example"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "Docker Environment Setup - Password Generator"
echo "================================================"
echo ""

# Check if .env already exists
if [ -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}Warning: .env file already exists!${NC}"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Aborted. Your existing .env file was not modified."
        exit 0
    fi
fi

# Check if .env.example exists
if [ ! -f "$ENV_EXAMPLE" ]; then
    echo -e "${RED}Error: .env.example file not found!${NC}"
    echo "Please ensure .env.example exists in the project root."
    exit 1
fi

# Function to generate a random secure password
generate_password() {
    # Generate a 32-character random password using openssl
    openssl rand -base64 32 | tr -d "=+/" | cut -c1-32
}

echo "Generating secure passwords..."
echo ""

# Generate passwords
DB_PASSWORD=$(generate_password)
DB_USER="orbit"
DB_NAME="orbit_db"

# Read existing values if user wants to customize
echo "Database Configuration"
echo "-------------------------"
read -p "Database username [${DB_USER}]: " input_user
DB_USER=${input_user:-$DB_USER}

read -p "Database name [${DB_NAME}]: " input_db
DB_NAME=${input_db:-$DB_NAME}

echo ""
read -p "Generate random password? (Y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Nn]$ ]]; then
    read -s -p "Enter database password: " DB_PASSWORD
    echo
else
    echo -e "${GREEN}✓ Generated secure random password${NC}"
fi

echo ""
echo "Creating .env file..."

# Create .env file
cat > "$ENV_FILE" << EOF
# Database Configuration

# PostgreSQL Database Credentials
POSTGRES_USER=${DB_USER}
POSTGRES_PASSWORD=${DB_PASSWORD}
POSTGRES_DB=${DB_NAME}

# Database URL for Prisma
DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/${DB_NAME}

# Application Environment
NODE_ENV=development

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SIGNING_SECRET=

# Ngrok Configuration (Required for Development Webhooks)
NGROK_AUTHTOKEN=${NGROK_AUTHTOKEN}
NGROK_URL=${NGROK_URL}

# UploadThing Configuration (For file uploads)
UPLOADTHING_TOKEN=

# Next.js Configuration (optional)
# NEXT_PUBLIC_APP_URL=http://localhost:3000

# Seed the DB
SEED_DB=false
EOF

echo -e "${GREEN}✓ .env file created successfully!${NC}"
echo ""
echo "Summary:"
echo "  Database User: ${DB_USER}"
echo "  Database Name: ${DB_NAME}"
echo "  Ngrok Domain: ${NGROK_URL}"
echo ""
echo "Next steps:"
echo "  1. Review your .env file (optional)"
echo "  2. Run: docker-compose up --build"
echo "  3. Access your app at http://localhost:3000"
echo "  4. Access Prisma Studio at http://localhost:5555"
echo ""
echo -e "${YELLOW}Remember: Never commit your .env file to git!${NC}"

