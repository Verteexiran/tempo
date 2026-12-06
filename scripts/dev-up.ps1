Set-Location (Split-Path $PSScriptRoot -Parent)
$ErrorActionPreference = 'Stop'

$timeoutSeconds = 120
& docker compose up -d postgres redis
if ($LASTEXITCODE -ne 0) {
    throw "docker compose up failed with exit code $LASTEXITCODE."
}

$deadline = (Get-Date).AddSeconds($timeoutSeconds)
foreach ($container in @('tempo-postgres', 'tempo-redis')) {
    Write-Host "Waiting for $container to become healthy..."
    do {
        $health = & docker inspect --format '{{.State.Health.Status}}' $container 2>$null
        if ($LASTEXITCODE -ne 0) {
            throw "Could not inspect $container. Check that Docker is running."
        }
        if ($health -eq 'healthy') {
            break
        }
        if ((Get-Date) -ge $deadline) {
            throw "$container did not become healthy within $timeoutSeconds seconds (last status: $health)."
        }
        Start-Sleep -Seconds 2
    } while ($true)
}

Write-Host 'PostgreSQL and Redis are healthy.'
