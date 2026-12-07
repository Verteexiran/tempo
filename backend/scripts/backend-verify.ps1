# PowerShell verification script for TEMPO API backend
# Runs ruff, mypy, and pytest to verify the codebase

Set-StrictMode -Version Latest

# Activate the virtual environment
$venv_path = Join-Path -Path ".\.venv\Scripts" -ChildPath "Activate.ps1"
if (Test-Path $venv_path) {
    & $venv_path
} else {
    Write-Error "Virtual environment not found at $venv_path"
    exit 1
}

# Run ruff check
Write-Host "Running ruff check..." -ForegroundColor Cyan
& .\.venv\Scripts\python -m ruff check .
$ruff_check = $LASTEXITCODE
if ($ruff_check -ne 0) {
    Write-Host "ruff check FAILED" -ForegroundColor Red
} else {
    Write-Host "ruff check PASSED" -ForegroundColor Green
}

# Run ruff format check
Write-Host "Running ruff format check..." -ForegroundColor Cyan
& .\.venv\Scripts\python -m ruff format --check .
$ruff_format = $LASTEXITCODE
if ($ruff_format -ne 0) {
    Write-Host "ruff format check FAILED" -ForegroundColor Red
} else {
    Write-Host "ruff format check PASSED" -ForegroundColor Green
}

# Run mypy type checking
Write-Host "Running mypy type checking..." -ForegroundColor Cyan
& .\.venv\Scripts\python -m mypy app --strict
$mypy_check = $LASTEXITCODE
if ($mypy_check -ne 0) {
    Write-Host "mypy check FAILED" -ForegroundColor Red
} else {
    Write-Host "mypy check PASSED" -ForegroundColor Green
}

# Run pytest
Write-Host "Running pytest..." -ForegroundColor Cyan
& .\.venv\Scripts\python -m pytest -q
$pytest_result = $LASTEXITCODE
if ($pytest_result -ne 0) {
    Write-Host "pytest FAILED" -ForegroundColor Red
} else {
    Write-Host "pytest PASSED" -ForegroundColor Green
}

# Determine final exit code
$exit_code = 0
if ($ruff_check -ne 0) { $exit_code = 1 }
if ($ruff_format -ne 0) { $exit_code = 1 }
if ($mypy_check -ne 0) { $exit_code = 1 }
if ($pytest_result -ne 0) { $exit_code = 1 }

if ($exit_code -eq 0) {
    Write-Host "All checks PASSED" -ForegroundColor Green
} else {
    Write-Host "Some checks FAILED" -ForegroundColor Red
}

exit $exit_code