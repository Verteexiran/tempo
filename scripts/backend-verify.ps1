Set-Location (Split-Path $PSScriptRoot -Parent)
$ErrorActionPreference = 'Stop'

$python = Join-Path (Get-Location) 'backend\.venv\Scripts\python.exe'
if (-not (Test-Path $python)) {
    throw 'Backend virtual environment not found. Create backend\.venv and install backend development dependencies first.'
}

Push-Location backend
try {
    & $python -m ruff check .
    if ($LASTEXITCODE -ne 0) {
        throw "ruff check failed with exit code $LASTEXITCODE."
    }

    & $python -m ruff format --check .
    if ($LASTEXITCODE -ne 0) {
        throw "ruff format --check failed with exit code $LASTEXITCODE."
    }

    & $python -m mypy app
    if ($LASTEXITCODE -ne 0) {
        throw "mypy failed with exit code $LASTEXITCODE."
    }

    & $python -m pytest -q
    if ($LASTEXITCODE -ne 0) {
        throw "pytest failed with exit code $LASTEXITCODE."
    }
}
finally {
    Pop-Location
}
