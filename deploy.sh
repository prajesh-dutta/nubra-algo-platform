#!/bin/bash

# Nubra Platform Deployment Script
echo "🚀 Starting Nubra Platform deployment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL 14+ first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Set up environment variables
if [ ! -f .env ]; then
    echo "⚙️ Setting up environment variables..."
    cp .env.example .env
    echo "✏️ Please edit .env file with your configuration before continuing."
    echo "Press any key to continue after editing .env..."
    read -n 1 -s
fi

# Set up database
echo "🗄️ Setting up database..."
createdb nubra_trading 2>/dev/null || echo "Database already exists"
npm run db:setup

# Build the application
echo "🔨 Building application..."
npm run build

# Start the application
echo "🎉 Starting Nubra Platform..."
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:8000"
echo "Health Check: http://localhost:8000/health"

npm run start