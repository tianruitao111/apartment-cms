#!/bin/bash

# Production Build Script for Apartment Manager Backend

set -e  # Exit on any error

echo "🏗️  Starting production build..."

# Check if we're in production mode
if [ "$NODE_ENV" != "production" ]; then
    echo "⚠️  Setting NODE_ENV to production..."
    export NODE_ENV=production
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/
rm -rf production.db

# Install production dependencies
echo "📦 Installing production dependencies..."
npm ci --only=production

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run prisma:generate

# Run database migrations
echo "🗃️  Running database migrations..."
DATABASE_URL="file:./production.db" npm run prisma:migrate

# Seed production database (optional - comment out if not needed)
echo "🌱 Seeding production database..."
DATABASE_URL="file:./production.db" npm run prisma:seed

# Create production directories
echo "📁 Creating production directories..."
mkdir -p logs
mkdir -p uploads

# Set proper permissions
echo "🔒 Setting permissions..."
chmod 755 logs
chmod 755 uploads

# Create production configuration
echo "⚙️  Creating production configuration..."
cp .env.production .env

# Build the application
echo "🏗️  Building TypeScript application..."
npm run build

# Run production tests (optional)
if [ "$SKIP_TESTS" != "true" ]; then
    echo "🧪 Running production tests..."
    npm test -- --passWithNoTests
fi

echo "✅ Production build completed successfully!"
echo ""
echo "📋 Next steps:"
echo "  1. Update the .env.production file with your actual configuration"
echo "  2. Deploy the dist/ directory to your server"
echo "  3. Set up a process manager (PM2, systemd, etc.)"
echo "  4. Configure reverse proxy (nginx, Apache, etc.)"
echo "  5. Set up SSL certificates"
echo ""
echo "🚀 To start the production server:"
echo "   NODE_ENV=production npm start"