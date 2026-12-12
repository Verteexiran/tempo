# check-mobile-full.ps1 - verifies Phase 2 (mobile foundation) of TEMPO.
# PowerShell 5.1. ASCII only. Usage: powershell -ExecutionPolicy Bypass -File E:\Tempo\scripts\check-mobile-full.ps1
# Flag -SkipRuns skips npm/jest/expo-doctor/generators (structure checks only).
param([switch]$SkipRuns)

$ErrorActionPreference = 'Continue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$Root = 'E:\Tempo'
$Mob  = Join-Path $Root 'mobile'
$Src  = Join-Path $Mob 'src'
$Log  = Join-Path $env:TEMP 'tempo-check-mobile.log'
if (Test-Path $Log) { Remove-Item $Log -Force }
$script:nPass = 0
$script:nWarn = 0
$script:nFail = 0

function Say([string]$s) { Write-Host $s; Add-Content -Path $Log -Value $s }
function Show-Detail($d) {
    $arr = @($d | Where-Object { $_ })
    $max = 8
    $i = 0
    foreach ($x in $arr) {
        if ($i -lt $max) { Say ('      ' + $x) }
        $i++
    }
    if ($arr.Count -gt $max) { Say ('      (+' + ($arr.Count - $max) + ' more)') }
}
function Pass([string]$n) { $script:nPass++; Say ('PASS  ' + $n) }
function Warn([string]$n, $d) { $script:nWarn++; Say ('WARN  ' + $n); Show-Detail $d }
function Fail([string]$n, $d) { $script:nFail++; Say ('FAIL  ' + $n); Show-Detail $d }
function Info([string]$n, $d) { Say ('INFO  ' + $n); Show-Detail $d }
function Section([string]$t) { Say ('--- ' + $t) }
function Check([bool]$ok, [string]$n, $d, [string]$level) {
    if ($ok) { Pass $n }
    elseif ($level -eq 'WARN') { Warn $n $d }
    else { Fail $n $d }
}
function Rel([string]$p) {
    if ($p.StartsWith($Root)) { return $p.Substring($Root.Length + 1) }
    return $p
}
function Read-Text([string]$p) {
    if (Test-Path -LiteralPath $p) { return [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) }
    return ''
}
function Grep-Files($files, [string]$pattern, [bool]$cs) {
    $hits = New-Object System.Collections.ArrayList
    foreach ($f in @($files)) {
        if ($cs) { $m = Select-String -LiteralPath $f.FullName -Pattern $pattern -CaseSensitive -ErrorAction SilentlyContinue }
        else { $m = Select-String -LiteralPath $f.FullName -Pattern $pattern -ErrorAction SilentlyContinue }
        foreach ($x in @($m)) {
            if ($x) {
                $t = $x.Line.Trim()
                if ($t.StartsWith('//') -or $t.StartsWith('*') -or $t.StartsWith('/*')) { continue }
                if ($t.Length -gt 110) { $t = $t.Substring(0, 110) }
                [void]$hits.Add((Rel $x.Path) + ':' + $x.LineNumber + ': ' + $t)
            }
        }
    }
    return $hits
}
function Run-Cmd([string]$line, [string]$outfile) {
    $o = cmd /c ($line + ' 2>&1')
    $code = $LASTEXITCODE
    $text = ($o | Out-String)
    Set-Content -Path $outfile -Value $text
    return @{ code = $code; out = $text }
}
function Tail([string]$text, [int]$n) {
    return @(($text -split "`r?`n") | Where-Object { $_ -ne '' } | Select-Object -Last $n)
}
function Get-Hashes($paths) {
    $h = @{}
    foreach ($p in $paths) {
        if (Test-Path -LiteralPath $p) { $h[$p] = (Get-FileHash -Algorithm SHA256 -LiteralPath $p).Hash }
        else { $h[$p] = 'MISSING' }
    }
    return $h
}
function Get-Ids([string]$path) {
    $raw = Read-Text $path
    if (-not $raw) { return @() }
    $j = $raw | ConvertFrom-Json
    $arr = $null
    if ($j -is [array]) { $arr = $j }
    elseif ($j.screens) { $arr = $j.screens }
    elseif ($j.actions) { $arr = $j.actions }
    else { $arr = @($j) }
    return @($arr | ForEach-Object { $_.id } | Where-Object { $_ })
}

Say 'TEMPO mobile check - Phase 2 (can take 3-6 minutes)'
Set-Location $Root

# ---------------------------------------------------------------- 0
Section '0. environment'
$nodeV = (cmd /c 'node -v 2>&1' | Out-String).Trim()
$npmV  = (cmd /c 'npm -v 2>&1' | Out-String).Trim()
Check ($nodeV -match '^v\d+') 'Node available' @($nodeV) 'FAIL'
Check ($npmV -match '^\d+') 'npm available' @($npmV) 'FAIL'
Check (Test-Path (Join-Path $Mob 'node_modules')) 'mobile\node_modules installed (run npm install if missing)' $null 'FAIL'

# ---------------------------------------------------------------- 1
Section '1. project files (P2-01)'
$pkgPath = Join-Path $Mob 'package.json'
$pkg = $null
if (Test-Path $pkgPath) { $pkg = (Read-Text $pkgPath) | ConvertFrom-Json }
Check ($pkg -ne $null) 'mobile\package.json exists and parses' $null 'FAIL'

$need = @('app.config.ts','tsconfig.json','babel.config.js','README.md')
$miss = @()
foreach ($f in $need) { if (-not (Test-Path (Join-Path $Mob $f))) { $miss += $f } }
Check ($miss.Count -eq 0) 'app.config.ts, tsconfig.json, babel.config.js, README.md' $miss 'FAIL'

$eslintCfg = @(Get-ChildItem $Mob -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -like '.eslintrc*' -or $_.Name -like 'eslint.config.*' })
Check ($eslintCfg.Count -gt 0) 'ESLint config present' $null 'FAIL'
$prettierCfg = @(Get-ChildItem $Mob -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -like '.prettierrc*' -or $_.Name -like 'prettier.config.*' })
$prettierInPkg = $false
if ($pkg -and $pkg.PSObject.Properties.Name -contains 'prettier') { $prettierInPkg = $true }
Check (($prettierCfg.Count -gt 0) -or $prettierInPkg) 'Prettier config present' $null 'FAIL'
$jestCfg = @(Get-ChildItem $Mob -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'jest.config.*' })
$jestInPkg = $false
if ($pkg -and $pkg.PSObject.Properties.Name -contains 'jest') { $jestInPkg = $true }
Check (($jestCfg.Count -gt 0) -or $jestInPkg) 'Jest config present' $null 'FAIL'
$appEntry = (Test-Path (Join-Path $Mob 'App.tsx')) -or (Test-Path (Join-Path $Src 'app\App.tsx'))
Check $appEntry 'App.tsx exists (mobile\ or src\app\)' $null 'FAIL'
Check (-not (Test-Path (Join-Path $Mob '.gitkeep'))) 'mobile\.gitkeep removed' $null 'WARN'

$dirsMissing = @()
foreach ($d in @('app','theme','components','features','services','i18n','domain','utils')) {
    if (-not (Test-Path (Join-Path $Src $d))) { $dirsMissing += ('src\' + $d) }
}
Check ($dirsMissing.Count -eq 0) 'Folder skeleton from 03-mobile.md' $dirsMissing 'FAIL'

$appCfg = Read-Text (Join-Path $Mob 'app.config.ts')
$tsCfg  = Read-Text (Join-Path $Mob 'tsconfig.json')
$cfgProblems = @()
if ($appCfg -notmatch 'supportsRtl\s*:\s*true') { $cfgProblems += 'app.config.ts: supportsRtl true missing' }
if ($appCfg -notmatch 'userInterfaceStyle\s*:\s*[''"]dark[''"]') { $cfgProblems += 'app.config.ts: userInterfaceStyle dark missing' }
if ($appCfg -notmatch 'orientation\s*:\s*[''"]portrait[''"]') { $cfgProblems += 'app.config.ts: orientation portrait missing' }
if ($appCfg -notmatch 'app\.tempo\.mobile') { $cfgProblems += 'app.config.ts: package id app.tempo.mobile missing' }
if ($appCfg -notmatch '\u062A\u0645\u067E\u0648') { $cfgProblems += 'app.config.ts: app name (tempo in Persian) missing' }
if ($pkg -and $pkg.name -ne 'tempo-mobile') { $cfgProblems += ('package.json name is ' + $pkg.name + ', expected tempo-mobile') }
Check ($cfgProblems.Count -eq 0) 'app.config.ts and package name match P2-01' $cfgProblems 'FAIL'

$tsProblems = @()
if ($tsCfg -notmatch '"strict"\s*:\s*true') { $tsProblems += 'strict true missing' }
if ($tsCfg -notmatch 'noUncheckedIndexedAccess"\s*:\s*true') { $tsProblems += 'noUncheckedIndexedAccess true missing' }
if ($tsCfg -notmatch '"@/\*"') { $tsProblems += 'path alias @/* missing' }
Check ($tsProblems.Count -eq 0) 'tsconfig strict + noUncheckedIndexedAccess + @/* alias' $tsProblems 'FAIL'

$scriptsMissing = @()
if ($pkg) {
    $have = @($pkg.scripts.PSObject.Properties.Name)
    foreach ($s in @('start','android','lint','typecheck','test','verify','gen:registry','gen:api')) {
        if ($have -notcontains $s) { $scriptsMissing += $s }
    }
}
Check ($scriptsMissing.Count -eq 0) 'package.json scripts (start, android, lint, typecheck, test, verify, gen:registry, gen:api)' $scriptsMissing 'FAIL'
if ($pkg -and $pkg.scripts.lint) {
    Check ($pkg.scripts.lint -match 'max-warnings\s+0') 'lint script uses --max-warnings 0' @($pkg.scripts.lint) 'FAIL'
}

$verifyPs = Read-Text (Join-Path $Root 'scripts\mobile-verify.ps1')
$vProblems = @()
if (-not $verifyPs) { $vProblems += 'scripts\mobile-verify.ps1 missing' }
else {
    if ($verifyPs -notmatch 'typecheck') { $vProblems += 'does not run typecheck' }
    if ($verifyPs -notmatch 'lint') { $vProblems += 'does not run lint' }
    if ($verifyPs -notmatch 'test') { $vProblems += 'does not run tests' }
    if ($verifyPs -notmatch 'expo-doctor') { $vProblems += 'does not run expo-doctor' }
    if ($verifyPs -notmatch 'exit') { $vProblems += 'has no exit code handling' }
}
Check ($vProblems.Count -eq 0) 'scripts\mobile-verify.ps1 is real (typecheck, lint, test, doctor, exit codes)' $vProblems 'FAIL'

# fonts
$fontDir = Join-Path $Mob 'assets\fonts'
$fonts = @()
if (Test-Path $fontDir) { $fonts = @(Get-ChildItem $fontDir -File -Filter '*.ttf') }
$fontProblems = @()
foreach ($w in @('Regular','Medium','Bold')) {
    $f = $fonts | Where-Object { $_.Name -match ('Vazirmatn.*' + $w) } | Select-Object -First 1
    if (-not $f) { $fontProblems += ('Vazirmatn ' + $w + ' TTF missing') }
    elseif ($f.Length -lt 20000) { $fontProblems += ($f.Name + ' is suspiciously small (' + $f.Length + ' bytes)') }
}
Check ($fontProblems.Count -eq 0) 'Vazirmatn Regular/Medium/Bold TTF files committed in assets\fonts' $fontProblems 'FAIL'

# dependencies
$deps = @{}
if ($pkg) {
    if ($pkg.dependencies) { foreach ($p in $pkg.dependencies.PSObject.Properties) { $deps[$p.Name] = $p.Value } }
    if ($pkg.devDependencies) { foreach ($p in $pkg.devDependencies.PSObject.Properties) { $deps[$p.Name] = $p.Value } }
}
$reqDeps = @('expo','expo-dev-client','expo-font','expo-localization','expo-splash-screen','react-native-safe-area-context','lucide-react-native','react-native-svg','vazirmatn','i18next','react-i18next','date-fns','date-fns-jalali','@react-navigation/native','@react-navigation/native-stack','@react-navigation/bottom-tabs','react-native-screens','expo-secure-store','expo-constants','@tanstack/react-query','zustand','zod','expo-crypto','openapi-typescript','react-hook-form','@hookform/resolvers','typescript','jest','eslint','prettier','@testing-library/react-native')
$depMissing = @()
foreach ($d in $reqDeps) { if (-not $deps.ContainsKey($d)) { $depMissing += $d } }
Check ($depMissing.Count -eq 0) 'Required dependencies installed in package.json' $depMissing 'FAIL'
$bad = @()
foreach ($d in @('axios','@react-native-async-storage/async-storage','react-native-mmkv')) { if ($deps.ContainsKey($d)) { $bad += $d } }
Check ($bad.Count -eq 0) 'No forbidden dependencies (axios, AsyncStorage, mmkv)' $bad 'FAIL'

# ---------------------------------------------------------------- 2
Section '2. source files per prompt (P2-02 .. P2-08)'
$allSrc = @()
if (Test-Path $Src) {
    $allSrc = @(Get-ChildItem $Src -Recurse -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -eq '.ts' -or $_.Extension -eq '.tsx' })
}
$testRx = '__tests__|\.test\.(ts|tsx)$|\.spec\.(ts|tsx)$'
$tests = @($allSrc | Where-Object { $_.FullName -match $testRx })
$prod  = @($allSrc | Where-Object { $_.FullName -notmatch $testRx -and $_.FullName -notmatch '\\generated\\' -and $_.Name -notlike '*.d.ts' })
$prodText = (($prod | ForEach-Object { Read-Text $_.FullName }) -join "`n")
$allNames = @($allSrc | ForEach-Object { $_.BaseName.ToLower() })

$fixed = @(
    'src\theme\tokens.ts','src\i18n\fa.ts','src\i18n\digits.ts','src\i18n\formatters.ts','src\i18n\errors.ts',
    'src\domain\preferences.ts','src\utils\useAsyncAction.ts','src\utils\validators.ts',
    'src\services\api\client.ts','src\services\secureStorage.ts','src\features\auth\store\sessionStore.ts',
    'src\app\navigation\registry.ts','src\app\navigation\generated\screens.ts','src\app\navigation\generated\actions.ts',
    'src\services\api\generated\schema.d.ts','scripts\gen-registry.mjs'
)
$fixedMissing = @()
foreach ($f in $fixed) {
    if ($f -eq 'src\app\navigation\registry.ts') {
        if (-not (Test-Path (Join-Path $Mob 'src\app\navigation\registry.ts')) -and -not (Test-Path (Join-Path $Mob 'src\app\navigation\registry.tsx'))) {
            $fixedMissing += 'mobile\src\app\navigation\registry.ts or registry.tsx'
        }
    }
    elseif (-not (Test-Path (Join-Path $Mob $f))) { $fixedMissing += ('mobile\' + $f) }
}
Check ($fixedMissing.Count -eq 0) 'Fixed-name files from the prompts exist' $fixedMissing 'FAIL'

$tokensText = Read-Text (Join-Path $Src 'theme\tokens.ts')
$tokProblems = @()
foreach ($hex in @('#06130E','#0D261E','#0A1D16','#1F3F34','#2E5B4A','#BCEFD3','#14392D','#E8C27A','#E58B8B')) {
    if ($tokensText -notmatch [regex]::Escape($hex)) { $tokProblems += ($hex + ' missing') }
}
if ($tokensText -notmatch 'useTheme') { $tokProblems += 'useTheme missing' }
Check ($tokProblems.Count -eq 0) 'tokens.ts holds the design-language colors and useTheme' $tokProblems 'FAIL'

$compNames = @()
$compText = ''
if (Test-Path (Join-Path $Src 'components')) {
    $cf = @(Get-ChildItem (Join-Path $Src 'components') -Recurse -File | Where-Object { $_.Extension -eq '.ts' -or $_.Extension -eq '.tsx' })
    $compNames = @($cf | ForEach-Object { $_.BaseName.ToLower() })
    $compText = (($cf | ForEach-Object { Read-Text $_.FullName }) -join "`n")
}
function Has-Symbol([string]$name, [string[]]$names, [string]$text) {
    if ($names -contains $name.ToLower()) { return $true }
    if ($text -match ('(function|const|class)\s+' + [regex]::Escape($name) + '\b')) { return $true }
    return $false
}
$compReq = @(
    @('Text'),@('Screen'),@('Divider'),@('Spacer'),@('Icon'),@('NumberWithUnit'),
    @('Button'),@('TextField'),@('PhoneField'),@('OtpInput'),@('Checkbox'),@('Toggle'),@('RadioRow'),@('SelectRow'),
    @('Card','Group'),@('Row'),@('Tile'),@('SectionHeader'),@('StatusPill'),@('Badge'),
    @('BottomSheet'),@('ConfirmDialog'),@('Skeleton'),@('EmptyState'),@('ErrorPanel'),
    @('InsufficientDataNotice'),@('StaleDataBadge'),@('Sparkline'),@('ChartContainer'),
    @('MetricCell'),@('MetricRow'),@('MetricGrid'),
    @('FormTextField'),@('FormCheckbox'),@('FormSelect')
)
$compMissing = @()
foreach ($alts in $compReq) {
    $found = $false
    foreach ($a in $alts) { if (Has-Symbol $a $compNames $compText) { $found = $true } }
    if (-not $found) { $compMissing += ($alts -join ' / ') }
}
Check ($compMissing.Count -eq 0) 'UI kit components exist (P2-02, P2-04, P2-05, P2-08 forms)' $compMissing 'FAIL'
Check ($prodText -match '(function|const)\s+useToast\b') 'useToast exists' $null 'FAIL'
Check ($prodText -match '(function|const)\s+useTheme\b') 'useTheme exists' $null 'FAIL'
Check ($prodText -match 'AsyncStatus') 'AsyncStatus vocabulary / visual mapping exists' $null 'FAIL'

$svcFind = @()
foreach ($m in @('auth','consent','profile','onboarding','measurement','health')) {
    $hit = @($prod | Where-Object { $_.FullName -match '\\(services|features)\\' -and $_.BaseName -match ('(?i)' + $m) -and $_.FullName -match '(?i)\\(services|api)\\' })
    if ($hit.Count -eq 0) { $svcFind += $m }
}
Check ($svcFind.Count -eq 0) 'API service modules: auth, consents, profile, onboarding, measurements, health' $svcFind 'FAIL'

$navText = ''
$navDir = Join-Path $Src 'app\navigation'
if (Test-Path $navDir) {
    $navText = ((Get-ChildItem $navDir -Recurse -File -Include '*.ts','*.tsx' | ForEach-Object { Read-Text $_.FullName }) -join "`n")
}
Check ($navText -match 'PlaceholderScreen') 'PlaceholderScreen exists in the navigation registry' $null 'FAIL'
Check ($navText -match 'createBottomTabNavigator') 'Bottom tab navigator present' $null 'FAIL'
Check ($navText -match 'createNativeStackNavigator') 'Native stack navigator present' $null 'FAIL'
Check ($navText -match '(?i)gated') 'Gated screens (SORA / SOS) marked in navigation' $null 'WARN'
Check ($navText -match '(?i)linking|deepLink|prefixes') 'Deep-link config present' $null 'WARN'

$mockHits = @(Grep-Files $prod 'MOCK_API' $true)
Check ($mockHits.Count -gt 0) 'MOCK_API flag implemented' $null 'FAIL'
Check ((@(Grep-Files $tests 'MOCK_API' $true)).Count -gt 0) 'Test covers MOCK_API forced off in release' $null 'WARN'
Check ((@(Grep-Files $prod 'forceRTL' $true)).Count -gt 0) 'RTL forced at startup (forceRTL)' $null 'FAIL'
Check ((@(Grep-Files $prod 'useFonts|loadAsync' $true)).Count -gt 0) 'Fonts loaded via expo-font' $null 'FAIL'
Check ((@(Grep-Files $prod 'preventAutoHideAsync' $true)).Count -gt 0) 'Splash kept visible until fonts are ready' $null 'WARN'
Check ((@(Grep-Files $prod 'Idempotency-Key' $true)).Count -gt 0) 'Idempotency-Key supported in api client' $null 'FAIL'
Check ((@(Grep-Files $prod 'X-Request-ID' $true)).Count -gt 0) 'X-Request-ID sent by api client' $null 'FAIL'
Check ((@(Grep-Files $prod '(?i)refresh' $false)).Count -gt 0) 'Token refresh logic present' $null 'FAIL'
Check ((@(Grep-Files $prod 'expo-secure-store' $true)).Count -gt 0) 'expo-secure-store used' $null 'FAIL'

$testKeys = @('token|theme','digits','formatters','registry|navigation','client','session','useAsyncAction|asyncAction','validators','Metric','OtpInput','NumberWithUnit','TextField','Button')
$noTest = @()
foreach ($k in $testKeys) {
    $hit = @($tests | Where-Object { $_.FullName -match ('(?i)(' + $k + ')') })
    if ($hit.Count -eq 0) { $noTest += $k }
}
Check ($noTest.Count -eq 0) 'Tests exist for the key areas of each prompt' $noTest 'WARN'

# ---------------------------------------------------------------- 3
Section '3. rules from 03-mobile.md'
$hexPattern = '#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|[''"]#[0-9a-fA-F]{3}[''"]|rgba?\('
$hexFiles = @($prod | Where-Object { $_.FullName -notmatch '\\theme\\tokens\.ts$' })
$h = @(Grep-Files $hexFiles $hexPattern $false)
Check ($h.Count -eq 0) 'No raw colors outside theme\tokens.ts' $h 'FAIL'

$fetchFiles = @($prod | Where-Object { $_.FullName -notmatch '\\services\\api\\' })
$h = @(Grep-Files $fetchFiles '\bfetch\s*\(' $true)
Check ($h.Count -eq 0) 'No fetch() outside services\api' $h 'FAIL'

$h = @(Grep-Files $prod 'from\s+[''"]axios[''"]|AsyncStorage' $true)
Check ($h.Count -eq 0) 'No axios / AsyncStorage in source' $h 'FAIL'

$h = @(Grep-Files $prod '(:\s*any\b|\bas any\b|<any>|\bany\[\])' $true)
Check ($h.Count -eq 0) 'No "any" in app code' $h 'FAIL'

$h = @(Grep-Files $prod 'console\.(log|debug|info)' $true)
Check ($h.Count -eq 0) 'No console.log in app code' $h 'WARN'

$h = @(Grep-Files $prod '\b(TODO|FIXME)\b' $true)
Check ($h.Count -eq 0) 'No TODO/FIXME in app code' $h 'WARN'

$uiFiles = @($prod | Where-Object { $_.FullName -match '\\src\\(components|features|app)\\' -and $_.FullName -notmatch '\\navigation\\generated\\' })
$h = @(Grep-Files $uiFiles '[\u0600-\u06FF]' $true)
Check ($h.Count -eq 0) 'No Persian string literals in components, features, app (use i18n\fa.ts)' $h 'WARN'

$h = @(Grep-Files $uiFiles '\b(marginLeft|marginRight|paddingLeft|paddingRight|borderLeftWidth|borderRightWidth|left:|right:)' $true)
Check ($h.Count -eq 0) 'Logical properties (start/end) instead of left/right' $h 'WARN'

$long = @()
foreach ($f in $uiFiles) {
    if ($f.Extension -eq '.tsx') {
        $n = @(Get-Content -LiteralPath $f.FullName).Count
        if ($n -gt 200) { $long += ((Rel $f.FullName) + ' (' + $n + ' lines)') }
    }
}
Check ($long.Count -eq 0) 'Components under 200 lines' $long 'WARN'

$a11y = @($uiFiles | Where-Object { $_.Extension -eq '.tsx' -and $_.FullName -match '\\components\\' -and (Read-Text $_.FullName) -match 'Pressable|TouchableOpacity' -and (Read-Text $_.FullName) -notmatch 'accessibilityRole' })
Check ($a11y.Count -eq 0) 'Pressable components set accessibilityRole' @($a11y | ForEach-Object { Rel $_.FullName }) 'WARN'

# ---------------------------------------------------------------- 4
Section '4. registries (80 screens, 65 actions)'
$scrIds = @(Get-Ids (Join-Path $Root 'docs\registry\screens.json'))
$actIds = @(Get-Ids (Join-Path $Root 'docs\registry\actions.json'))
Check ($scrIds.Count -eq 80) ('screens.json has 80 IDs (found ' + $scrIds.Count + ')') $null 'WARN'
Check ($actIds.Count -eq 65) ('actions.json has 65 IDs (found ' + $actIds.Count + ')') $null 'WARN'
$genScr = Read-Text (Join-Path $Src 'app\navigation\generated\screens.ts')
$genAct = Read-Text (Join-Path $Src 'app\navigation\generated\actions.ts')
$mS = @()
foreach ($id in $scrIds) { if ($genScr -notmatch ('[''"]' + [regex]::Escape($id) + '[''"]')) { $mS += $id } }
Check ($mS.Count -eq 0 -and $scrIds.Count -gt 0) 'Generated screens.ts contains every Screen ID' $mS 'FAIL'
$mA = @()
foreach ($id in $actIds) { if ($genAct -notmatch ('[''"]' + [regex]::Escape($id) + '[''"]')) { $mA += $id } }
Check ($mA.Count -eq 0 -and $actIds.Count -gt 0) 'Generated actions.ts contains every Action ID' $mA 'FAIL'
Check (($genScr -match 'ScreenId') -and ($genAct -match 'ActionId')) 'ScreenId and ActionId union types exported' $null 'FAIL'

# ---------------------------------------------------------------- 5
Section '5. repository safety and cleanliness'
$tracked = @(git -C $Root ls-files 'mobile/android' 'mobile/ios' 'mobile/node_modules' 'mobile/.expo' 'mobile/coverage')
Check ($tracked.Count -eq 0) 'Generated/native/node_modules folders are not tracked' @($tracked | Select-Object -First 5) 'FAIL'
$envTracked = @(git -C $Root ls-files 'mobile/.env*' | Where-Object { $_ -notmatch 'example' })
Check ($envTracked.Count -eq 0) 'No mobile .env file tracked' $envTracked 'FAIL'
if (Test-Path (Join-Path $Mob 'android')) {
    git -C $Root check-ignore -q 'mobile/android'
    Check ($LASTEXITCODE -eq 0) 'mobile/android is git-ignored' $null 'FAIL'
}
else { Info 'mobile\android not generated yet - ignore check skipped' $null }

$scratchRx = '(?i)\.(bak|tmp|orig|rej|log|swp)$|^(script\.py|test\.js|temp.*|scratch.*|out\.txt|output\.txt|nul|new\.txt|notes\.txt)$'
$scratch = @()
foreach ($dir in @($Root, $Mob)) {
    foreach ($f in @(Get-ChildItem $dir -File -Force -ErrorAction SilentlyContinue)) {
        if ($f.Name -match $scratchRx) { $scratch += (Rel $f.FullName) }
    }
}
Check ($scratch.Count -eq 0) 'No scratch/junk files in repo root or mobile root' $scratch 'FAIL'

$u16 = @()
$textExt = @('.ts','.tsx','.js','.mjs','.cjs','.json','.md','.ps1','.yml','.yaml')
$trackedText = @(git -C $Root ls-files | Where-Object { $textExt -contains ([IO.Path]::GetExtension($_)).ToLower() })
foreach ($rel in $trackedText) {
    $full = Join-Path $Root ($rel -replace '/', '\')
    if (Test-Path -LiteralPath $full) {
        $fs = [IO.File]::OpenRead($full)
        $b = New-Object byte[] 2
        $read = $fs.Read($b, 0, 2)
        $fs.Close()
        if ($read -eq 2 -and (($b[0] -eq 255 -and $b[1] -eq 254) -or ($b[0] -eq 254 -and $b[1] -eq 255))) { $u16 += $rel }
    }
}
Check ($u16.Count -eq 0) 'No UTF-16 files (Cline shell-redirect fault)' $u16 'FAIL'

# ---------------------------------------------------------------- 6
Section '6. CI workflow and docs (P2-09)'
$ciPath = Join-Path $Root '.github\workflows\mobile-ci.yml'
$ci = Read-Text $ciPath
$ciProblems = @()
if (-not $ci) { $ciProblems += 'mobile-ci.yml missing' }
else {
    foreach ($p in @('mobile/\*\*','npm ci','typecheck','lint','expo-doctor','gen:registry','git diff --exit-code')) {
        if ($ci -notmatch $p) { $ciProblems += ('workflow lacks: ' + $p) }
    }
}
Check ($ciProblems.Count -eq 0) 'mobile-ci.yml has path filter, npm ci, typecheck, lint, doctor, registry diff' $ciProblems 'FAIL'
if ($ci) {
    $yamlJs = "const y=require('js-yaml');y.load(require('fs').readFileSync(process.argv[1],'utf8'));console.log('YAML_OK')"
    Set-Location $Mob
    $yo = (& node -e $yamlJs $ciPath 2>&1 | Out-String)
    Set-Location $Root
    if ($yo -match 'YAML_OK') { Pass 'mobile-ci.yml is valid YAML' }
    elseif ($yo -match 'Cannot find module') { Info 'YAML validation skipped (js-yaml not installed)' $null }
    else { Fail 'mobile-ci.yml is not valid YAML' (Tail $yo 5) }
}

$readme = Read-Text (Join-Path $Mob 'README.md')
$rdProblems = @()
foreach ($p in @('(?i)node','expo run:android','MOCK_API','(?i)rtl')) { if ($readme -notmatch $p) { $rdProblems += ('README lacks: ' + $p) } }
Check ($rdProblems.Count -eq 0) 'mobile\README.md covers Node version, dev build, MOCK_API, RTL' $rdProblems 'WARN'

$arch = Read-Text (Join-Path $Root 'docs\mobile-architecture.md')
Check (($arch.Length -gt 1500) -and ($arch -match '(?i)screen id')) 'docs\mobile-architecture.md exists with the new-screen checklist' $null 'FAIL'
$road = Read-Text (Join-Path $Root 'docs\ROADMAP.md')
Check ($road -match '(?i)phase\s*2.*\[x\]|\[x\].*phase\s*2') 'docs\ROADMAP.md has Phase 2 ticked' $null 'WARN'
$oq = Join-Path $Root 'docs\OPEN_QUESTIONS.md'
if (Test-Path $oq) { Info ('docs\OPEN_QUESTIONS.md exists (' + @(Get-Content $oq).Count + ' lines) - send it to me') $null }

$apk = Join-Path $Mob 'android\app\build\outputs\apk\debug\app-debug.apk'
Check (Test-Path $apk) 'Android debug APK was built (assembleDebug)' @('expected: ' + (Rel $apk)) 'WARN'

# ---------------------------------------------------------------- 7
Section '7. real runs (typecheck, lint, jest, generators, expo-doctor)'
if ($SkipRuns) {
    Info 'Skipped (-SkipRuns)' $null
}
else {
    Set-Location $Mob

    $r = Run-Cmd 'npm run typecheck' (Join-Path $env:TEMP 'tempo-m-typecheck.log')
    if ($r.code -eq 0) { Pass 'npm run typecheck (tsc strict)' } else { Fail 'npm run typecheck' (Tail $r.out 12) }

    $r = Run-Cmd 'npm run lint' (Join-Path $env:TEMP 'tempo-m-lint.log')
    if ($r.code -eq 0) { Pass 'npm run lint (ESLint, zero warnings)' } else { Fail 'npm run lint' (Tail $r.out 12) }

    $r = Run-Cmd 'npm test -- --ci' (Join-Path $env:TEMP 'tempo-m-jest.log')
    if ($r.code -eq 0) { Pass 'npm test (jest --ci)' } else { Fail 'npm test (jest --ci)' (Tail $r.out 15) }
    $mt = [regex]::Match($r.out, 'Tests:[^\r\n]*')
    $ms = [regex]::Match($r.out, 'Test Suites:[^\r\n]*')
    if ($ms.Success) { Say ('      ' + $ms.Value.Trim()) }
    if ($mt.Success) { Say ('      ' + $mt.Value.Trim()) }
    $mp = [regex]::Match($r.out, 'Tests:[^\r\n]*?(\d+) passed')
    $passed = 0
    if ($mp.Success) { $passed = [int]$mp.Groups[1].Value }
    Check ($passed -ge 40) ('At least 40 passing tests (found ' + $passed + ')') $null 'WARN'
    Check ($r.out -notmatch '(Tests|Test Suites):[^\r\n]*\d+ skipped') 'No skipped tests' $null 'WARN'

    $before = Get-Hashes @((Join-Path $Src 'app\navigation\generated\screens.ts'), (Join-Path $Src 'app\navigation\generated\actions.ts'))
    $r = Run-Cmd 'npm run gen:registry' (Join-Path $env:TEMP 'tempo-m-genreg.log')
    if ($r.code -ne 0) { Fail 'npm run gen:registry' (Tail $r.out 8) }
    else {
        $after = Get-Hashes @((Join-Path $Src 'app\navigation\generated\screens.ts'), (Join-Path $Src 'app\navigation\generated\actions.ts'))
        $stale = @()
        foreach ($k in $before.Keys) { if ($before[$k] -ne $after[$k]) { $stale += (Rel $k) } }
        Check ($stale.Count -eq 0) 'Generated registry files were up to date' (@('regenerated now, commit these:') + $stale) 'FAIL'
    }

    $schemaPath = Join-Path $Src 'services\api\generated\schema.d.ts'
    $before = Get-Hashes @($schemaPath)
    $r = Run-Cmd 'npm run gen:api' (Join-Path $env:TEMP 'tempo-m-genapi.log')
    if ($r.code -ne 0) { Fail 'npm run gen:api' (Tail $r.out 8) }
    else {
        $after = Get-Hashes @($schemaPath)
        Check ($before[$schemaPath] -eq $after[$schemaPath]) 'Generated API schema was up to date' @('regenerated now, commit schema.d.ts') 'FAIL'
    }
    $schemaText = Read-Text $schemaPath
    $schemaMiss = @()
    foreach ($p in @('/api/v1/auth','/api/v1/profile','/api/v1/consents','/api/v1/measurements','/api/v1/health')) {
        if ($schemaText -notmatch [regex]::Escape($p)) { $schemaMiss += $p }
    }
    Check ($schemaMiss.Count -eq 0) 'schema.d.ts covers auth, profile, consents, measurements, health' $schemaMiss 'WARN'

    $r = Run-Cmd 'npx expo-doctor' (Join-Path $env:TEMP 'tempo-m-doctor.log')
    $md = [regex]::Match($r.out, '(\d+)/(\d+) checks passed')
    if ($md.Success -and $md.Groups[1].Value -eq $md.Groups[2].Value) { Pass ('expo-doctor ' + $md.Value) }
    elseif ($md.Success) { Warn ('expo-doctor ' + $md.Value) (Tail $r.out 15) }
    else { Warn 'expo-doctor result not parsed (network?)' (Tail $r.out 6) }

    Set-Location $Root
}

# ---------------------------------------------------------------- 8
Section '8. git and GitHub'
$status = @(git -C $Root status --short)
Check ($status.Count -eq 0) 'Working tree is committed' $status 'WARN'
$ahead = @(git -C $Root log 'origin/main..HEAD' --oneline)
Check ($ahead.Count -eq 0) 'No unpushed commits' $ahead 'WARN'

$subjects = @(git -C $Root log --format=%s -n 300)
$commitMap = @(
    @('P2-01 expo project','expo typescript|lint and test tooling'),
    @('P2-02 font/rtl/theme','vazirmatn|theme tokens'),
    @('P2-03 i18n/jalali','i18n|jalali'),
    @('P2-04 ui kit part 1','ui kit part 1'),
    @('P2-05 ui kit part 2','ui kit part 2'),
    @('P2-06 registry/navigation','registry|navigation shell'),
    @('P2-07 api client/session','api client|secure session'),
    @('P2-08 forms/async','form and async|async action'),
    @('P2-09 ci/docs','mobile\)?: workflow|architecture docs|ci\(mobile\)')
)
$noCommit = @()
foreach ($c in $commitMap) {
    $found = @($subjects | Where-Object { $_ -match ('(?i)(' + $c[1] + ')') })
    if ($found.Count -eq 0) { $noCommit += $c[0] }
}
Check ($noCommit.Count -eq 0) 'A commit exists for each of the 9 prompts' $noCommit 'WARN'
Info 'last commits' @(git -C $Root log --oneline -n 12)

$head = (git -C $Root rev-parse HEAD)
try {
    $runs = Invoke-RestMethod -Uri 'https://api.github.com/repos/Verteexiran/tempo/actions/workflows/mobile-ci.yml/runs?per_page=1' -Headers @{ 'User-Agent' = 'tempo-check' }
    $run = $runs.workflow_runs | Select-Object -First 1
    if (-not $run) { Warn 'No Mobile CI run found yet (push the workflow)' $null }
    elseif ($run.status -ne 'completed') { Info ('Mobile CI latest run is ' + $run.status) @($run.html_url) }
    elseif ($run.conclusion -eq 'success') {
        Pass 'GitHub Actions: latest Mobile CI run succeeded'
        if ($run.head_sha -ne $head) { Info 'that run is for an older commit than HEAD' @('run sha: ' + $run.head_sha.Substring(0,7), 'HEAD:    ' + $head.Substring(0,7)) }
    }
    else { Fail ('GitHub Actions: latest Mobile CI run ' + $run.conclusion) @($run.html_url) }
}
catch { Info 'GitHub API not reachable - skipped' @($_.Exception.Message) }

Say ''
Say ('RESULT: ' + $script:nPass + ' PASS, ' + $script:nWarn + ' WARN, ' + $script:nFail + ' FAIL')
if ($script:nFail -eq 0) { Say 'ALL GOOD' } else { Say 'NOT OK - send me everything printed above' }
Say ('Full log: ' + $Log)
if ($script:nFail -eq 0) { exit 0 } else { exit 1 }
