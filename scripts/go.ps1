# go.ps1 - start Expo Go for TEMPO. Phone and PC must be on the same Wi-Fi.
#   powershell -ExecutionPolicy Bypass -File E:\Tempo\scripts\go.ps1            (mock API, no backend needed)
#   ... -Real      use the real backend at this PC's Wi-Fi address (backend must accept LAN connections)
#   ... -Tunnel    use Expo's tunnel if the QR code cannot connect
#   ... -Clear     clear the Metro cache first
param([switch]$Real, [switch]$Tunnel, [switch]$Clear)

$Mob = Join-Path (Split-Path -Parent $PSScriptRoot) 'mobile'
Set-Location $Mob

# environment variable names the app reads
$files = @(Get-ChildItem (Join-Path $Mob 'src') -Recurse -Include *.ts, *.tsx -ErrorAction SilentlyContinue | Where-Object { $_.FullName -notmatch '__tests__' })
$files += Get-Item (Join-Path $Mob 'app.config.ts') -ErrorAction SilentlyContinue
$names = @(Select-String -Path $files.FullName -Pattern 'EXPO_PUBLIC_[A-Z0-9_]+' -AllMatches -ErrorAction SilentlyContinue | ForEach-Object { $_.Matches.Value } | Sort-Object -Unique)
$mockVar = $names | Where-Object { $_ -match 'MOCK' } | Select-Object -First 1
$urlVar = $names | Where-Object { $_ -match 'URL|HOST|BASE' } | Select-Object -First 1
Write-Host ('app variables: ' + ($names -join ', '))

# Wi-Fi address (skips VPN and virtual adapters so the QR code points at the real LAN)
$ip = Get-NetIPConfiguration -ErrorAction SilentlyContinue |
    Where-Object { $_.IPv4DefaultGateway -ne $null -and $_.NetAdapter.Status -eq 'Up' -and $_.InterfaceAlias -notmatch '(?i)tun|tap|wintun|v2ray|nekoray|clash|vpn|vethernet|wsl|loopback' } |
    ForEach-Object { $_.IPv4Address.IPAddress } | Select-Object -First 1
if ($ip) {
    $env:REACT_NATIVE_PACKAGER_HOSTNAME = $ip
    Write-Host ('LAN address: ' + $ip)
}
else { Write-Host 'No Wi-Fi address found (are you on Wi-Fi?). Try -Tunnel.' }

if ($Real) {
    if ($urlVar -and $ip) {
        [Environment]::SetEnvironmentVariable($urlVar, ('http://' + $ip + ':8000'), 'Process')
        Write-Host ('REAL backend: ' + $urlVar + ' = http://' + $ip + ':8000 (start the backend first, listening on 0.0.0.0)')
    }
    else { Write-Host 'Cannot set the backend URL (variable or LAN address not found).' }
}
elseif ($mockVar) {
    [Environment]::SetEnvironmentVariable($mockVar, 'true', 'Process')
    Write-Host ('MOCK API: ' + $mockVar + ' = true')
}
else { Write-Host 'No mock-API variable found in the code; the app will call the real API.' }

$expoArgs = @('expo', 'start', '--go')
if ($Tunnel) { $expoArgs += '--tunnel' }
if ($Clear) { $expoArgs += '--clear' }
& npx @expoArgs