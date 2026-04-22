#!/bin/bash

# Quick Start Script - Local Development with Docker Compose
# This script sets up the complete application locally

set -e

echo "============================================"
echo "Kaasvee Dental Clinic - Quick Start"
echo "============================================"

# Check for Docker
if ! command -v docker &>/dev/null; then
    echo "Error: Docker is not installed"
    exit 1
fi

if ! command -v docker-compose &>/dev/null && ! docker compose version &>/dev/null; then
    echo "Error: Docker Compose is not installed"
    exit 1
fi

# Create .env file if not exists
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cat > .env << 'EOF'
# Database
DB_PASSWORD=postgres123

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Email Configuration (Optional - for appointment confirmations)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=

# Environment
NODE_ENV=development
EOF
    echo ".env file created. Please update with your email credentials for appointment confirmations."
fi

# Start services
echo ""
echo "Starting services..."
if docker compose version &>/dev/null; then
    docker compose up -d --build
else
    docker-compose up -d --build
fi

# Wait for services to be ready
echo ""
echo "Waiting for services to start..."
sleep 10

# Run database migrations
echo ""
echo "Running database migrations..."
docker exec kaasvee-backend npm run migrate || true

# Get application URL
echo ""
echo "============================================"
echo "Application Started!"
echo "============================================"
echo ""
echo "Frontend: http://localhost"
echo "Backend API: http://localhost:3000"
echo "Admin Panel: http://localhost/admin"
echo ""
echo "Default Admin Credentials:"
echo "  Username: admin"
echo "  Password: admin123"
echo ""
echo "============================================"
echo ""
echo "Useful commands:"
echo "  docker compose logs -f     # View logs"
echo "  docker compose down        # Stop services"
echo "  docker compose restart     # Restart services"
echo ""
echo "To view backend logs:"
echo "  docker exec -it kaasvee-backend npm run dev"
echo "============================================"
