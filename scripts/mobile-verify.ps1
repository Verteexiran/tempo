$mobileDir = Resolve-Path (Join-Path $PSScriptRoot '..\mobile')
Set-Location $mobileDir

Write-Host '=== mobile-verify: typecheck ==='
npm run typecheck
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host '=== mobile-verify: lint ==='
npm run lint
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host '=== mobile-verify: test ==='
npm test -- --ci
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host '=== mobile-verify: expo-doctor (informational; warnings do not fail) ==='
npx expo-doctor

exit 0