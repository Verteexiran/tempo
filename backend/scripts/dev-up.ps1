# PowerShell development environment setup for TEMPO API backend
# Starts PostgreSQL and Redis using Docker Compose, or guides the user

Write-Host "TEMPO API Backend Development Environment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Check if Docker Desktop is running
if (Get-Command docker -ErrorAction SilentlyContinue) {
    if (docker ps > $null 2>&1) {
        Write-Host "Docker is running. Starting PostgreSQL and Redis..." -ForegroundColor Yellow
        docker compose --profile api up -d --build
        Write-Host "Waiting for services to become healthy..." -ForegroundColor Yellow
        # Wait for PostgreSQL and Redis to be ready
        $max_wait = 60
        $elapsed = 0
        while ($elapsed -lt $max_wait) {
            $pg_status = docker inspect --format '{{.State.Health.Status}}' tempo-postgres 2>$null
            $redis_status = docker inspect --format '{{.State.Health.Status}}' tempo-redis 2>$null
            if ($pg_status -eq "healthy" -and $redis_status -eq "healthy") {
                Write-Host "PostgreSQL and Redis are healthy!" -ForegroundColor Green
                break
            }
            Start-Sleep -Seconds 2
            $elapsed += 2
        }
        if ($elapsed -ge $max_wait) {
            Write-Warn "Timeout waiting for services to become healthy. Please check status with 'docker ps'."
        }
    } else {
        Write-Warn "Docker is not running. Please start Docker Desktop and try again."
    }
} else {
    Write-Warn "Docker command not found. Please ensure Docker is installed and available in PATH."
    Write-Host "Alternatively, you can start PostgreSQL and Redis manually and configure the .env file." -ForegroundColor Gray
}

# Copy .env.example to .env if it doesn't exist
$env_path = Join-Path -Path "." -ChildPath ".env"
if (-not (Test-Path $env_path)) {
    $example_path = Join-Path -Path "." -ChildPath ".env.example"
    if (Test-Path $example_path) {
        Write-Host "Copying .env.example to .env..." -ForegroundColor Yellow
        Copy-Item -Path $example_path -Destination $env_path -Force
        Write-Host "Please edit .env with your local configuration." -ForegroundColor Yellow
    } else {
        Write-Warn ".env.example not found. Please create .env with required configuration."
    }
}

Write-Host "Development environment setup complete." -ForegroundColor Cyan
Write-Host "Run '.\\scripts\\backend-verify.ps1' to verify the codebase." -ForegroundColor Cyan