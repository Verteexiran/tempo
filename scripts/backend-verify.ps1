# Runs the same checks as CI: ruff, ruff format, mypy, bare pytest. Exits non-zero on the first failure.
$ErrorActionPreference = 'Continue'
$Root = Split-Path $PSScriptRoot -Parent
$Backend = Join-Path $Root 'backend'
$Py = Join-Path $Backend '.venv\Scripts\python.exe'
$Pytest = Join-Path $Backend '.venv\Scripts\pytest.exe'
if (-not (Test-Path $Py)) { Write-Host 'backend\.venv is missing. Create it first (see backend\README.md).'; exit 2 }

$envFile = Join-Path $Root '.env'
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
            [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim('"'), 'Process')
        }
    }
}

Set-Location $Backend

function Invoke-Check([string]$Label, [string]$Exe, [string[]]$CmdArgs) {
    Write-Host ('>> ' + $Label)
    & $Exe @CmdArgs
    if ($LASTEXITCODE -ne 0) {
        Write-Host ('FAILED: ' + $Label + ' (exit code ' + $LASTEXITCODE + ')')
        exit $LASTEXITCODE
    }
}

Invoke-Check 'ruff check' $Py @('-m', 'ruff', 'check', '.')
Invoke-Check 'ruff format --check' $Py @('-m', 'ruff', 'format', '--check', '.')
Invoke-Check 'mypy' $Py @('-m', 'mypy', 'app')
Invoke-Check 'pytest' $Pytest @('-q')
Write-Host 'backend-verify: ALL CHECKS PASSED'
exit 0
