Set-Location (Split-Path $PSScriptRoot -Parent)
$ErrorActionPreference = 'Stop'

$envFile = Join-Path (Get-Location) '.env'
if (-not (Test-Path $envFile)) {
    throw 'Root .env was not found. Copy .env.example to .env and configure it first.'
}

Get-Content $envFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith('#')) {
        if ($line -notmatch '^\s*([^=]+?)\s*=\s*(.*)\s*$') {
            throw "Invalid .env entry: $line"
        }
        $name = $Matches[1].Trim()
        $value = $Matches[2].Trim()
        if ($value.Length -ge 2 -and
            (($value.StartsWith('"') -and $value.EndsWith('"')) -or
                ($value.StartsWith("'") -and $value.EndsWith("'")))) {
            $value = $value.Substring(1, $value.Length - 2)
        }
        [Environment]::SetEnvironmentVariable($name, $value, 'Process')
    }
}

$python = Join-Path (Get-Location) 'backend\.venv\Scripts\python.exe'
if (-not (Test-Path $python)) {
    throw 'Backend virtual environment not found. Create backend\.venv and install backend dependencies first.'
}

Push-Location backend
try {
    & $python -m uvicorn app.asgi:app --reload
    if ($LASTEXITCODE -ne 0) {
        throw "uvicorn failed with exit code $LASTEXITCODE."
    }
}
finally {
    Pop-Location
}
