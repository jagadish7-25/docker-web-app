# Quick Start Script - Local Development with Docker Compose
# This script sets up the complete application locally on Windows

$ErrorActionPreference = 'Stop'

Write-Host "============================================"
Write-Host "Kaasvee Dental Clinic - Quick Start"
Write-Host "============================================"

# Check for Docker
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Docker is not installed"
    exit 1
}

if (!(Get-Command docker-compose -ErrorAction SilentlyContinue) -and !(docker compose version 2>$null)) {
    Write-Host "Error: Docker Compose is not installed"
    exit 1
}

# Check if Docker daemon is running
try {
    docker ps 2>$null | Out-Null
} catch {
    Write-Host "Error: Docker daemon is not running. Please start Docker Desktop and try again."
    exit 1
}

# Create .env file if not exists
if (!(Test-Path .env)) {
    Write-Host "Creating .env file..."
    $envContent = @"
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
"@
    $envContent | Out-File -FilePath .env -Encoding UTF8
    Write-Host ".env file created. Please update with your email credentials for appointment confirmations."
}

# Start services
Write-Host ""
Write-Host "Starting services..."
if (docker compose version 2>$null) {
    docker compose up -d --build
} else {
    docker-compose up -d --build
}

# Wait for services to be ready
Write-Host ""
Write-Host "Waiting for services to start..."
Start-Sleep 10

# Run database migrations
Write-Host ""
Write-Host "Running database migrations..."
docker exec kaasvee-backend npm run migrate

# Get application URL
Write-Host ""
Write-Host "============================================"
Write-Host "Application Started!"
Write-Host "============================================"
Write-Host ""
Write-Host "Frontend: http://localhost"
Write-Host "Backend API: http://localhost:3000"
Write-Host "Admin Panel: http://localhost/admin"
Write-Host ""
Write-Host "Default Admin Credentials:"
Write-Host "  Username: admin"
Write-Host "  Password: admin123"
Write-Host ""
Write-Host "============================================"
Write-Host ""
Write-Host "Useful commands:"
Write-Host "  docker compose logs -f     # View logs"
Write-Host "  docker compose down        # Stop services"
Write-Host "  docker compose restart     # Restart services"
Write-Host ""
Write-Host "To view backend logs:"
Write-Host "  docker exec -it kaasvee-backend npm run dev"
Write-Host "============================================"
