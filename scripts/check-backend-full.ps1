# TEMPO - full backend check (v2). Usage:
#   powershell -NoProfile -ExecutionPolicy Bypass -File E:\Tempo\scripts\check-backend-full.ps1            (everything)
#   powershell -NoProfile -ExecutionPolicy Bypass -File E:\Tempo\scripts\check-backend-full.ps1 -SmokeOnly (only the live API test)
# Never commits or pushes. Only touches the DEV database and DEV Redis (reset at the end).
param([switch]$SmokeOnly)
$ErrorActionPreference = 'Continue'
$Root = Split-Path $PSScriptRoot -Parent
Set-Location $Root
$Backend = Join-Path $Root 'backend'
$Py = Join-Path $Backend '.venv\Scripts\python.exe'
$Log = Join-Path $env:TEMP 'tempo-check-backend.log'
('TEMPO backend check ' + (Get-Date -Format s)) | Set-Content $Log
$script:pass = 0; $script:warn = 0; $script:fail = 0; $script:StepOk = $true

function Report([string]$status, [string]$name, [string]$detail) {
    $color = 'Gray'
    if ($status -eq 'PASS') { $color = 'Green'; $script:pass++ }
    elseif ($status -eq 'WARN') { $color = 'Yellow'; $script:warn++ }
    elseif ($status -eq 'FAIL') { $color = 'Red'; $script:fail++ }
    Write-Host ('{0,-5} {1}' -f $status, $name) -ForegroundColor $color
    Add-Content $Log ('=== ' + $status + ' ' + $name)
    if ($detail) {
        Add-Content $Log $detail
        if ($status -eq 'FAIL' -or $status -eq 'WARN') {
            $detail -split "`r?`n" | Where-Object { $_.Trim() -ne '' } | Select-Object -Last 25 | ForEach-Object { Write-Host ('      ' + $_) }
        }
    }
}

function Step([string]$name, [scriptblock]$body) {
    Set-Location $Root
    $global:LASTEXITCODE = 0
    $script:StepOk = $true
    $out = @()
    try { $out = @(& $body 2>&1) } catch { $out = @([string]$_.Exception.Message); $script:StepOk = $false }
    $ok = ($script:StepOk -and ($LASTEXITCODE -eq 0))
    Set-Location $Root
    $text = ($out | ForEach-Object { [string]$_ }) -join "`n"
    if ($ok) { Report 'PASS' $name $text } else { Report 'FAIL' $name $text }
    return $text
}

function GrepWarn([string]$name, [string]$pattern, [string[]]$paths) {
    $r = & git grep -nIE $pattern -- $paths 2>$null
    if ($r) { Report 'WARN' $name (($r | Select-Object -First 20) -join "`n") } else { Report 'PASS' $name '' }
}

# ================================================================ 0. environment
Write-Host '--- 0. environment' -ForegroundColor Cyan
$envFile = Join-Path $Root '.env'
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$') {
            [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim('"'), 'Process')
        }
    }
}
$missingEnv = @('DATABASE_URL', 'TEST_DATABASE_URL', 'REDIS_URL', 'POSTGRES_USER', 'POSTGRES_DB') | Where-Object { -not [Environment]::GetEnvironmentVariable($_, 'Process') }
if ($missingEnv) { Report 'FAIL' 'Root .env has required keys' ('missing: ' + ($missingEnv -join ', ')) } else { Report 'PASS' 'Root .env has required keys' '' }
$null = Step 'Docker engine running' { docker info --format '{{.ServerVersion}}' }
if ($script:fail -gt 0) { Write-Host 'Stopping: fix Docker / .env first, then run again.' -ForegroundColor Red; exit 1 }
$null = Step 'Postgres + Redis healthy (dev-up.ps1)' { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Root 'scripts\dev-up.ps1') }

if (-not $SmokeOnly) {
# ================================================================ 1. files
Write-Host '--- 1. required files' -ForegroundColor Cyan
$expected = @(
 'backend\alembic.ini','backend\alembic\env.py',
 'backend\app\db\base.py','backend\app\db\session.py','backend\app\db\mixins.py','backend\app\core\redis.py',
 'backend\app\core\errors.py','backend\app\core\middleware.py','backend\app\core\idempotency.py','backend\app\schemas\common.py',
 'backend\app\core\logging.py','backend\app\models\audit.py','backend\app\services\audit.py',
 'backend\app\core\crypto.py','backend\app\core\phone.py','backend\app\models\user.py',
 'backend\app\services\token_service.py','backend\app\providers\sms\base.py','backend\app\providers\sms\kavenegar.py',
 'backend\app\providers\sms\mock.py','backend\app\services\otp_service.py',
 'backend\app\api\v1\endpoints\auth.py','backend\app\api\deps.py',
 'backend\app\models\consent.py','backend\app\services\consent_service.py','backend\app\core\permissions.py',
 'backend\app\models\measurement.py','backend\scripts\export_openapi.py','backend\tests\api\test_openapi_contract.py',
 'docs\api\openapi.json','docs\api\README.md')
$missing = $expected | Where-Object { -not (Test-Path (Join-Path $Root $_)) }
if ($missing) { Report 'FAIL' 'Fixed-name files exist' ($missing -join "`n") } else { Report 'PASS' ('Fixed-name files exist (' + $expected.Count + ')') '' }
$appPy = Get-ChildItem (Join-Path $Backend 'app') -Recurse -File -Filter *.py
$testPy = Get-ChildItem (Join-Path $Backend 'tests') -Recurse -File -Filter *.py
$noApp = @(); $noTest = @()
foreach ($k in @('profile','baseline','measurement','freshness','consent','otp','token','audit','phone','crypto')) {
    if (-not ($appPy | Where-Object { $_.Name -like ('*' + $k + '*') })) { $noApp += $k }
}
foreach ($k in @('profile','baseline','onboarding','measurement','freshness','consent','otp','token','audit','phone','crypto','permission','migration','readiness|ready')) {
    $byName = $testPy | Where-Object { $_.Name -match $k }
    $byBody = $testPy | Select-String -Pattern $k -List
    if (-not $byName -and -not $byBody) { $noTest += $k }
}
if ($noApp) { Report 'FAIL' 'App modules for every concept' ('no source file name contains: ' + ($noApp -join ', ')) } else { Report 'PASS' 'App modules for every concept' '' }
if ($noTest) { Report 'FAIL' 'Tests exist for every concept' ('no test mentions: ' + ($noTest -join ', ')) } else { Report 'PASS' 'Tests exist for every concept' '' }
$dom = @($appPy | Where-Object { $_.FullName -like '*\app\domain\health\*' })
if ($dom.Count -ge 3) { Report 'PASS' 'Health domain package' '' } else { Report 'FAIL' 'Health domain package' 'backend\app\domain\health has fewer than 3 python files' }
$mig = @(Get-ChildItem (Join-Path $Backend 'alembic\versions') -Filter *.py -ErrorAction SilentlyContinue)
if ($mig.Count -ge 6) { Report 'PASS' ('Alembic migrations (' + $mig.Count + ')') '' } else { Report 'FAIL' 'Alembic migrations' ('found ' + $mig.Count + ', expected at least 6') }

# ================================================================ 2. repo safety
Write-Host '--- 2. repository safety and cleanliness' -ForegroundColor Cyan
$null = Step 'Protected folders untouched' {
    $c = git diff --name-only 137399c -- docs/source docs/spec docs/registry docs/design
    if ($c) { $c; $script:StepOk = $false }
}
$null = Step '.env is not tracked by git' {
    $t = git ls-files | Where-Object { $_ -match '(^|/)\.env$' }
    if ($t) { $t; $script:StepOk = $false }
}
GrepWarn 'No hardcoded secrets in app code' '(api[_-]?key|secret|password|pepper)[A-Za-z_]*\s*=\s*.[A-Za-z0-9+/=_-]{16,}' @('backend/app','backend/alembic','scripts','docker-compose.yml')
$scratch = @(Get-ChildItem $Root -File -Force | Where-Object { @('.py','.txt','.bat','.cmd','.log','.out') -contains $_.Extension -or $_.Name -like 's -Exec*' })
$scratch += @(Get-ChildItem $Backend -File -Force | Where-Object { @('.py','.txt','.bat','.cmd','.log','.out') -contains $_.Extension -or $_.Name -eq '.coverage' })
if ($scratch) { Report 'FAIL' 'No scratch/junk files in repo root or backend root' (($scratch | ForEach-Object { $_.FullName.Replace($Root, '') }) -join "`n") } else { Report 'PASS' 'No scratch/junk files in repo root or backend root' '' }
if (Test-Path (Join-Path $Backend 'docs')) { Report 'FAIL' 'No stray backend\docs folder (docs live in E:\Tempo\docs)' 'backend\docs exists' } else { Report 'PASS' 'No stray backend\docs folder' '' }
if (Test-Path (Join-Path $Backend 'app\middleware')) { Report 'WARN' 'Middleware lives in app\core' 'backend\app\middleware exists; move it to app\core' } else { Report 'PASS' 'Middleware lives in app\core' '' }

# ================================================================ 3. code hygiene
Write-Host '--- 3. code hygiene' -ForegroundColor Cyan
GrepWarn 'No print() in app code' 'print\(' @('backend/app')
GrepWarn 'No naive datetimes (utcnow / now())' 'utcnow|datetime\.now\(\)' @('backend/app')
GrepWarn 'No create_all in app code' 'create_all' @('backend/app')
GrepWarn 'No FastAPI in services/domain/repositories' '^(from|import) fastapi' @('backend/app/services','backend/app/domain','backend/app/repositories')
GrepWarn 'No SQLAlchemy in domain package' '^(from|import) sqlalchemy' @('backend/app/domain')
GrepWarn 'No TODO/FIXME left in app code' 'TODO|FIXME' @('backend/app')
GrepWarn 'No type: ignore in app code' 'type: ignore' @('backend/app')
$long = $appPy | Where-Object { (Get-Content $_.FullName | Measure-Object -Line).Lines -gt 250 }
if ($long) { Report 'WARN' 'No app file over 250 lines' (($long | ForEach-Object { $_.FullName.Replace($Root, '') }) -join "`n") } else { Report 'PASS' 'No app file over 250 lines' '' }

# ================================================================ 4. quality gates
Write-Host '--- 4. ruff + format + mypy + pytest (can take a minute)' -ForegroundColor Cyan
$null = Step 'backend-verify.ps1 (ruff, format, mypy, pytest)' { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Root 'scripts\backend-verify.ps1') }
$cov = Step 'Coverage at least 80%' {
    Set-Location $Backend
    & $Py -m pytest -q --cov=app --cov-report=term --cov-fail-under=80
}
$cov -split "`n" | Where-Object { $_ -match '^TOTAL' } | ForEach-Object { Write-Host ('      ' + $_) -ForegroundColor DarkGray }
$low = @($cov -split "`n" | ForEach-Object {
    $m = [regex]::Match($_, '^(\S+\.py)\s+(\d+)\s+(\d+)\s+(\d+)%')
    if ($m.Success) { [pscustomobject]@{ File = $m.Groups[1].Value; Miss = [int]$m.Groups[3].Value; Pct = [int]$m.Groups[4].Value } }
} | Where-Object { $_.Pct -lt 80 -and $_.Miss -ge 6 } | Sort-Object Miss -Descending | Select-Object -First 20)
if ($low.Count -gt 0) {
    Write-Host '      weakest modules (under 80%):' -ForegroundColor DarkGray
    $low | ForEach-Object { Write-Host ('        {0,3} lines missed  {1,3}%  {2}' -f $_.Miss, $_.Pct, $_.File) -ForegroundColor DarkGray }
}

# ================================================================ 5. database
Write-Host '--- 5. migrations and schema' -ForegroundColor Cyan
$null = Step 'Alembic: up, down, up, and no model drift' {
    Set-Location $Backend
    & $Py -m alembic upgrade head;   if ($LASTEXITCODE -ne 0) { 'FAILED: upgrade'; $script:StepOk = $false; return }
    & $Py -m alembic downgrade base; if ($LASTEXITCODE -ne 0) { 'FAILED: downgrade'; $script:StepOk = $false; return }
    & $Py -m alembic upgrade head;   if ($LASTEXITCODE -ne 0) { 'FAILED: second upgrade'; $script:StepOk = $false; return }
    & $Py -m alembic check;          if ($LASTEXITCODE -ne 0) { 'FAILED: models differ from migrations (alembic check output above)'; $script:StepOk = $false; return }
}
$tables = @(docker exec tempo-postgres psql -U $env:POSTGRES_USER -d $env:POSTGRES_DB -At -c "select tablename from pg_tables where schemaname = current_schema() order by 1")
Write-Host ('      tables: ' + ($tables -join ', ')) -ForegroundColor DarkGray
$needed = @('user', 'session', 'audit', 'consent', 'profile', 'baseline', 'measurement', 'alembic_version')
$lack = $needed | Where-Object { $n = $_; -not ($tables | Where-Object { $_ -match $n }) }
if ($lack) { Report 'FAIL' 'Database has tables for every concept' ('missing a table matching: ' + ($lack -join ', ')) } else { Report 'PASS' 'Database has tables for every concept' '' }
$cols = @(docker exec tempo-postgres psql -U $env:POSTGRES_USER -d $env:POSTGRES_DB -At -c "select column_name from information_schema.columns where table_name = 'users'")
if ($cols.Count -eq 0) { Report 'WARN' 'Phone numbers are not stored in plaintext' 'table users not found - check manually' }
elseif ($cols | Where-Object { $_ -match '^phone(_number|_e164)?$' }) { Report 'FAIL' 'Phone numbers are not stored in plaintext' ('users columns: ' + ($cols -join ', ')) }
elseif (($cols -contains 'phone_hash') -and ($cols -contains 'phone_encrypted')) { Report 'PASS' 'Phone numbers are stored hashed + encrypted' '' }
else { Report 'WARN' 'Phone storage columns' ('users columns: ' + ($cols -join ', ')) }

# ================================================================ 6. openapi
Write-Host '--- 6. OpenAPI contract' -ForegroundColor Cyan
$null = Step 'OpenAPI export is up to date' {
    $f = Join-Path $Root 'docs\api\openapi.json'
    $before = (Get-FileHash $f).Hash
    Set-Location $Backend
    & $Py scripts\export_openapi.py
    if ($LASTEXITCODE -ne 0) { 'FAILED: export script'; $script:StepOk = $false; return }
    if ($before -ne (Get-FileHash $f).Hash) { 'docs/api/openapi.json was outdated; it is regenerated now, commit it'; $script:StepOk = $false }
}
$api = @(& $Py -c "import json;d=json.load(open('docs/api/openapi.json',encoding='utf-8'));[print(m.upper().ljust(7),p) for p,v in sorted(d['paths'].items()) for m in v if m in ('get','post','put','patch','delete')]")
$wantPaths = @('/api/v1/health/live','/api/v1/health/ready','/api/v1/auth/otp/request','/api/v1/auth/otp/verify','/api/v1/auth/refresh','/api/v1/auth/logout','/api/v1/auth/logout-all','/api/v1/auth/sessions','/api/v1/consents','/api/v1/profile','/api/v1/profile/baseline','/api/v1/onboarding/state','/api/v1/onboarding/complete','/api/v1/measurements','/api/v1/measurements/batch','/api/v1/health/freshness','/api/v1/health/timeline')
$apiText = $api -join "`n"
$noPath = $wantPaths | Where-Object { $apiText -notmatch ([regex]::Escape($_) + '(\s|$)') }
if ($noPath) { Report 'FAIL' ('Expected endpoints present (' + $api.Count + ' operations found)') ('missing from OpenAPI: ' + ($noPath -join ', ')) } else { Report 'PASS' ('Expected endpoints present (' + $api.Count + ' operations)') '' }
Add-Content $Log ("`nAPI SURFACE:`n" + $apiText)
} else {
    $null = Step 'Alembic upgrade head (dev database)' { Set-Location $Backend; & $Py -m alembic upgrade head }
}

# ================================================================ 7. live smoke test
Write-Host '--- 7. live API smoke test' -ForegroundColor Cyan
$base = 'http://127.0.0.1:8000'
function Call([string]$method, [string]$path, $body, [string]$token) {
    $h = @{}
    if ($token) { $h['Authorization'] = 'Bearer ' + $token }
    $p = @{ Uri = ($base + $path); Method = $method; UseBasicParsing = $true; Headers = $h; TimeoutSec = 15 }
    if ($null -ne $body) { $p['Body'] = ($body | ConvertTo-Json -Depth 6 -Compress); $p['ContentType'] = 'application/json' }
    try {
        $r = Invoke-WebRequest @p
        return [pscustomobject]@{ Status = [int]$r.StatusCode; Type = [string]$r.Headers['Content-Type']; Rid = [string]$r.Headers['X-Request-ID']; Body = [string]$r.Content }
    } catch {
        $resp = $_.Exception.Response
        $txt = ''
        if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $txt = [string]$_.ErrorDetails.Message }
        if ($null -eq $resp) { return [pscustomobject]@{ Status = 0; Type = ''; Rid = ''; Body = $_.Exception.Message } }
        if (-not $txt) { try { $reader = New-Object System.IO.StreamReader($resp.GetResponseStream()); $txt = $reader.ReadToEnd() } catch { $txt = '' } }
        return [pscustomobject]@{ Status = [int]$resp.StatusCode; Type = [string]$resp.Headers['Content-Type']; Rid = [string]$resp.Headers['X-Request-ID']; Body = $txt }
    }
}
function Expect([string]$name, $r, [int[]]$codes) {
    if ($codes -contains $r.Status) { Report 'PASS' $name '' } else { Report 'FAIL' $name ('expected ' + ($codes -join '/') + ' but got ' + $r.Status + ' : ' + $r.Body) }
}
function RandHex([int]$n) { -join ((1..$n) | ForEach-Object { '{0:x}' -f (Get-Random -Maximum 16) }) }

$skipSmoke = $false
if (Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue) {
    $skipSmoke = $true
    Report 'FAIL' 'Port 8000 is free for the smoke test' 'something already listens on port 8000 (a running API?). Stop it and run this script again.'
}
$outLog = Join-Path $env:TEMP 'tempo-api.out.log'; $errLog = Join-Path $env:TEMP 'tempo-api.err.log'
if (-not $skipSmoke) {
    $failBefore = $script:fail
    docker exec tempo-redis redis-cli FLUSHALL | Out-Null
    $smoke = @{ DEV_OTP_FIXTURE_ENABLED = 'true'; DEV_OTP_FIXTURE_CODE = '123456'; SMS_PROVIDER = 'mock'; APP_ENV = 'development' }
    if (-not $env:JWT_SECRET) { $smoke['JWT_SECRET'] = RandHex 64 }
    if (-not $env:PHONE_HASH_PEPPER) { $smoke['PHONE_HASH_PEPPER'] = RandHex 64 }
    if (-not $env:DATA_ENCRYPTION_KEY) {
        do {
            $b = New-Object byte[] 32
            (New-Object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($b)
            $k = [Convert]::ToBase64String($b)
        } while ($k -match '[+/]')
        $smoke['DATA_ENCRYPTION_KEY'] = $k
    }
    $saved = @{}
    foreach ($key in $smoke.Keys) { $saved[$key] = [Environment]::GetEnvironmentVariable($key, 'Process'); [Environment]::SetEnvironmentVariable($key, $smoke[$key], 'Process') }
    $srv = $null
    try {
        $srv = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Root 'scripts\backend-run.ps1')) -PassThru -WindowStyle Hidden -RedirectStandardOutput $outLog -RedirectStandardError $errLog
        $up = $false
        for ($i = 0; $i -lt 45; $i++) {
            Start-Sleep -Seconds 1
            $r = Call 'GET' '/api/v1/health/live' $null ''
            if ($r.Status -eq 200) { $up = $true; break }
        }
        if (-not $up) {
            Report 'FAIL' 'API starts and answers /health/live' ''
        } else {
            Report 'PASS' 'API starts and answers /health/live' ''
            Expect 'GET /health/ready (database + redis)' (Call 'GET' '/api/v1/health/ready' $null '') @(200)
            $protected = @('/api/v1/profile', '/api/v1/profile/baseline', '/api/v1/onboarding/state', '/api/v1/consents', '/api/v1/measurements', '/api/v1/health/freshness', '/api/v1/health/timeline', '/api/v1/auth/sessions')
            foreach ($pp in $protected) { Expect ('No token -> 401 : GET ' + $pp) (Call 'GET' $pp $null '') @(401) }
            $r401 = Call 'GET' '/api/v1/profile' $null ''
            if ($r401.Type -match 'problem\+json') { Report 'PASS' 'Errors use application/problem+json' '' } else { Report 'FAIL' 'Errors use application/problem+json' ('content-type was: ' + $r401.Type) }
            if ($r401.Rid) { Report 'PASS' 'X-Request-ID header is returned' '' } else { Report 'FAIL' 'X-Request-ID header is returned' 'header missing' }
            Expect 'Malformed phone is rejected' (Call 'POST' '/api/v1/auth/otp/request' @{ phone = 'abc'; intent = 'login' } '') @(400, 422)
            $phone = '09' + (-join ((1..9) | ForEach-Object { Get-Random -Maximum 10 }))
            Expect 'Signup: request OTP' (Call 'POST' '/api/v1/auth/otp/request' @{ phone = $phone; intent = 'signup' } '') @(200, 202)
            $dev = @{ device_id = 'verify-script-0001'; device_name = 'verify-script'; platform = 'android' }
            $bad = Call 'POST' '/api/v1/auth/otp/verify' @{ phone = $phone; code = '000000'; device = $dev } ''
            if ($bad.Status -ge 400 -and $bad.Status -lt 500) { Report 'PASS' 'Wrong OTP is rejected (4xx)' '' } else { Report 'FAIL' 'Wrong OTP is rejected (4xx)' ('got ' + $bad.Status + ' : ' + $bad.Body) }
            $ver = Call 'POST' '/api/v1/auth/otp/verify' @{ phone = $phone; code = '123456'; device = $dev } ''
            Expect 'Signup: verify OTP returns tokens' $ver @(200)
            $token = ''
            if ($ver.Status -eq 200) { try { $token = ($ver.Body | ConvertFrom-Json).access_token } catch { $token = '' } }
            if (-not $token) { Report 'FAIL' 'Access token present in verify response' $ver.Body } else {
                Report 'PASS' 'Access token present in verify response' ''
                Expect 'Token works: GET /auth/sessions' (Call 'GET' '/api/v1/auth/sessions' $null $token) @(200)
                Expect 'Token works: GET /onboarding/state' (Call 'GET' '/api/v1/onboarding/state' $null $token) @(200)
                $m = Call 'GET' '/api/v1/measurements' $null $token
                if ($m.Status -eq 403 -and $m.Body -match 'consent') { Report 'PASS' 'Health data blocked without consent (403 consent.*)' '' } else { Report 'FAIL' 'Health data blocked without consent (403 consent.*)' ('got ' + $m.Status + ' : ' + $m.Body) }
                $lo = Call 'POST' '/api/v1/auth/logout' $null $token
                Expect 'Logout succeeds' $lo @(200, 202, 204)
                Expect 'Token is dead right after logout -> 401' (Call 'GET' '/api/v1/auth/sessions' $null $token) @(401)
            }
            $again = Call 'POST' '/api/v1/auth/otp/request' @{ phone = $phone; intent = 'login' } ''
            if ($again.Status -eq 429) { Report 'PASS' 'OTP resend cooldown enforced (429)' '' }
            elseif ($again.Status -eq 200 -or $again.Status -eq 202) { Report 'WARN' 'OTP resend cooldown enforced' 'second request within seconds was accepted; check cooldown logic' }
            else { Report 'FAIL' 'OTP resend cooldown enforced' ('got ' + $again.Status + ' : ' + $again.Body) }
        }
    } finally {
        if ($srv) { & taskkill /PID $srv.Id /T /F 2>&1 | Out-Null }
        Get-NetTCPConnection -LocalPort 8000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
        foreach ($key in $smoke.Keys) { [Environment]::SetEnvironmentVariable($key, $saved[$key], 'Process') }
    }
    if ($script:fail -gt $failBefore) {
        Write-Host '      --- API server log (last lines) ---' -ForegroundColor Yellow
        foreach ($lf in @($errLog, $outLog)) {
            if (Test-Path $lf) {
                $lines = @(Get-Content $lf -Tail 40 -ErrorAction SilentlyContinue)
                Add-Content $Log ("--- server log " + $lf); Add-Content $Log $lines
                $lines | ForEach-Object { if ($_.Length -gt 300) { Write-Host ('      ' + $_.Substring(0, 300)) } else { Write-Host ('      ' + $_) } }
            }
        }
    }
    # reset the DEV database and Redis (removes the smoke-test users)
    Set-Location $Backend
    & $Py -m alembic downgrade base 2>&1 | Out-Null
    & $Py -m alembic upgrade head 2>&1 | Out-Null
    Set-Location $Root
    docker exec tempo-redis redis-cli FLUSHALL | Out-Null
}

if (-not $SmokeOnly) {
# ================================================================ 8. git + CI
Write-Host '--- 8. git and GitHub' -ForegroundColor Cyan
$dirty = @(git status --porcelain | Where-Object { $_ -notmatch 'check-backend-full' })
if ($dirty) { Report 'WARN' ('Working tree has ' + $dirty.Count + ' uncommitted change(s)') (($dirty | Select-Object -First 15) -join "`n") } else { Report 'PASS' 'Working tree is committed' '' }
$ahead = (git rev-list --count 'origin/main..HEAD' 2>$null)
if ($ahead -and [int]$ahead -gt 0) { Report 'WARN' 'Unpushed commits' ($ahead + ' commit(s) not pushed yet') } else { Report 'PASS' 'Everything is pushed' '' }
Write-Host '      last commits:' -ForegroundColor DarkGray
git log --oneline -20 | ForEach-Object { Write-Host ('        ' + $_) -ForegroundColor DarkGray }
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $sha = (git rev-parse HEAD)
    $runs = Invoke-RestMethod -Uri ('https://api.github.com/repos/Verteexiran/tempo/actions/runs?head_sha=' + $sha) -TimeoutSec 15
    if ($runs.total_count -eq 0) { Report 'INFO' 'GitHub Actions for HEAD' 'no run yet (push first, then wait a minute)' }
    else {
        $run = $runs.workflow_runs[0]
        if ($run.status -ne 'completed') { Report 'INFO' 'GitHub Actions for HEAD' ('still ' + $run.status) }
        elseif ($run.conclusion -eq 'success') { Report 'PASS' 'GitHub Actions for HEAD is green' '' }
        else { Report 'FAIL' 'GitHub Actions for HEAD' ('conclusion: ' + $run.conclusion + ' - open ' + $run.html_url) }
    }
} catch {
    Report 'INFO' 'GitHub Actions for HEAD' 'could not be read (private repo or no network); look at the Actions tab manually'
}
}

# ================================================================ summary
Write-Host ''
Write-Host ('RESULT: ' + $script:pass + ' PASS, ' + $script:warn + ' WARN, ' + $script:fail + ' FAIL') -ForegroundColor Cyan
if ($script:fail -eq 0) { Write-Host 'ALL GOOD' -ForegroundColor Green } else { Write-Host 'NOT OK - send me everything printed above' -ForegroundColor Red }
Write-Host ('Full details: ' + $Log)
exit $script:fail
