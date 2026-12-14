# m.ps1 - FAST gate for TEMPO mobile (about 30-90 s). PowerShell 5.1, ASCII only.
#   powershell -ExecutionPolicy Bypass -File E:\Tempo\scripts\m.ps1
#   ... -EncodingOnly           only fix BOM/UTF-16, report garbled Persian, remove junk files
#   ... -Save "commit message"  if everything is GREEN: git add -A, commit, push
param([switch]$EncodingOnly, [string]$Save = '')

$ErrorActionPreference = 'Continue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }
$Root = Split-Path -Parent $PSScriptRoot
$Mob  = Join-Path $Root 'mobile'
$Bin  = Join-Path (Join-Path $Mob 'node_modules') '.bin'
$Sep  = [string][IO.Path]::DirectorySeparatorChar
$started = Get-Date
$script:fails = 0

function Say([string]$s) { Write-Host $s }
function Pass([string]$n) { Say ('PASS  ' + $n) }
function Skip([string]$n) { Say ('SKIP  ' + $n) }
function Bad([string]$n, $detail) {
    $script:fails++
    Say ('FAIL  ' + $n)
    $items = @($detail | Where-Object { $_ })
    $i = 0
    foreach ($d in $items) {
        if ($i -lt 12) { Say ('      ' + $d) }
        $i++
    }
    if ($items.Count -gt 12) { Say ('      (+' + ($items.Count - 12) + ' more)') }
}
function Rel([string]$p) {
    if ($p.StartsWith($Root)) { return $p.Substring($Root.Length + 1) }
    return $p
}
function Cut([string]$s, [int]$n) {
    $t = $s.Trim()
    if ($t.Length -gt $n) { return $t.Substring(0, $n) }
    return $t
}
function Get-Tool([string]$name) {
    $cmd = Join-Path $Bin ($name + '.cmd')
    if (Test-Path -LiteralPath $cmd) { return $cmd }
    $plain = Join-Path $Bin $name
    if (Test-Path -LiteralPath $plain) { return $plain }
    return $null
}
function Get-ChangedFiles {
    $out = New-Object System.Collections.ArrayList
    $lines = @(git -C $Root status --porcelain=v1 -uall 2>$null)
    foreach ($l in $lines) {
        if ($l.Length -lt 4) { continue }
        if ($l.Substring(0, 2) -match 'D') { continue }
        $p = $l.Substring(3).Trim()
        if ($p -match ' -> ') { $p = ($p -split ' -> ')[-1] }
        $p = $p.Trim('"')
        $full = Join-Path $Root ($p -replace '/', $Sep)
        if (Test-Path -LiteralPath $full -PathType Leaf) { [void]$out.Add($full) }
    }
    return $out
}

$textExt  = @('.ts', '.tsx', '.js', '.cjs', '.mjs', '.json', '.md', '.yml', '.yaml', '.txt', '.css', '.html')
$dotNames = '^\.(npmrc|prettierrc|prettierignore|eslintrc|eslintignore|editorconfig|gitignore|gitattributes)'
$mojiRx   = '[\u00D8\u00D9\u00DA\u00DB][\u00A0-\u00BF\u0152\u0153\u0160\u0161\u0178\u017D\u017E\u0192\u02C6\u02DC\u2013\u2014\u2018-\u201E\u2020-\u2022\u2026\u2030\u2039\u203A\u20AC\u2122]|\u00E2\u20AC|\u00C3[\u00A0-\u00BF]|\uFFFD'

Say 'TEMPO mobile gate'
$changed = @(Get-ChangedFiles)

# ------------------------------------------------------------ 1. encoding
$fixed = New-Object System.Collections.ArrayList
$garbled = New-Object System.Collections.ArrayList
$checked = 0
foreach ($f in $changed) {
    if ($f -match 'node_modules|[\\/]android[\\/]|[\\/]ios[\\/]|[\\/]\.git[\\/]') { continue }
    $ext = [IO.Path]::GetExtension($f).ToLower()
    $name = [IO.Path]::GetFileName($f)
    if (-not (($textExt -contains $ext) -or ($name -match $dotNames))) { continue }
    $checked++
    $b = [IO.File]::ReadAllBytes($f)
    if ($b.Length -ge 3 -and $b[0] -eq 0xEF -and $b[1] -eq 0xBB -and $b[2] -eq 0xBF) {
        $nb = New-Object byte[] ($b.Length - 3)
        [Array]::Copy($b, 3, $nb, 0, $nb.Length)
        [IO.File]::WriteAllBytes($f, $nb)
        [void]$fixed.Add((Rel $f) + ' (BOM removed)')
    }
    elseif ($b.Length -ge 2 -and $b[0] -eq 0xFF -and $b[1] -eq 0xFE) {
        $t = [Text.Encoding]::Unicode.GetString($b, 2, $b.Length - 2)
        [IO.File]::WriteAllText($f, $t, (New-Object Text.UTF8Encoding($false)))
        [void]$fixed.Add((Rel $f) + ' (UTF-16 converted)')
    }
    elseif ($b.Length -ge 2 -and $b[0] -eq 0xFE -and $b[1] -eq 0xFF) {
        $t = [Text.Encoding]::BigEndianUnicode.GetString($b, 2, $b.Length - 2)
        [IO.File]::WriteAllText($f, $t, (New-Object Text.UTF8Encoding($false)))
        [void]$fixed.Add((Rel $f) + ' (UTF-16 converted)')
    }
    if ($name -ne 'package-lock.json') {
        $text = [Text.Encoding]::UTF8.GetString([IO.File]::ReadAllBytes($f))
        if ($text -match $mojiRx) {
            $n = 0
            foreach ($line in ($text -split "`n")) {
                $n++
                if ($line -match $mojiRx) { [void]$garbled.Add((Rel $f) + ':' + $n + ': ' + (Cut $line 60)); break }
            }
        }
    }
}
if ($fixed.Count -gt 0) { Say ('INFO  fixed encoding in ' + $fixed.Count + ' file(s)') }
if ($garbled.Count -gt 0) {
    $hint = @($garbled | ForEach-Object { $_ })
    $hint += 'garbled Persian (double-encoded). Restore with: git checkout HEAD -- <file>, or retype the text with the editor.'
    Bad ('encoding: garbled text in ' + $garbled.Count + ' file(s)') $hint
}
else { Pass ('encoding (' + $checked + ' files checked)') }

# junk files (untracked logs / outputs left by tools)
$junkRx = '(?i)\.(out|log|tmp|bak|orig|rej)$'
$removed = @()
foreach ($dir in @($Root, $Mob)) {
    if (-not (Test-Path -LiteralPath $dir)) { continue }
    foreach ($jf in @(Get-ChildItem -LiteralPath $dir -File -Force -ErrorAction SilentlyContinue | Where-Object { $_.Name -match $junkRx })) {
        $relGit = (Rel $jf.FullName) -replace '\\', '/'
        git -C $Root ls-files --error-unmatch -- $relGit 2>$null | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Remove-Item -LiteralPath $jf.FullName -Force
            $removed += $relGit
        }
    }
}
if ($removed.Count -gt 0) { Say ('INFO  removed junk files: ' + ($removed -join ', ')) }

if ($EncodingOnly) {
    if ($script:fails -eq 0) { Say 'GREEN (encoding only)' } else { Say 'RED (encoding)' }
    if ($script:fails -eq 0) { exit 0 } else { exit 1 }
}

if (-not (Test-Path -LiteralPath $Mob)) { Say 'mobile folder not found'; exit 1 }
Set-Location $Mob

# ------------------------------------------------------------ 2. auto-format
$fmtExt = @('.ts', '.tsx', '.js', '.cjs', '.mjs', '.json')
$fmtFiles = @($changed | Where-Object {
        $_.StartsWith($Mob) -and ($fmtExt -contains [IO.Path]::GetExtension($_).ToLower()) -and
        ($_ -notmatch 'package-lock\.json|[\\/]generated[\\/]|node_modules|[\\/]android[\\/]|[\\/]ios[\\/]')
    })
$prettier = Get-Tool 'prettier'
$eslint = Get-Tool 'eslint'
if ($fmtFiles.Count -gt 0 -and $prettier) {
    for ($i = 0; $i -lt $fmtFiles.Count; $i += 20) {
        $chunk = @($fmtFiles[$i..([Math]::Min($i + 19, $fmtFiles.Count - 1))])
        & $prettier --write @chunk 2>&1 | Out-Null
    }
}
$lintFiles = @($fmtFiles | Where-Object { $_ -match '\.(ts|tsx)$' })
if ($lintFiles.Count -gt 0 -and $eslint) {
    for ($i = 0; $i -lt $lintFiles.Count; $i += 20) {
        $chunk = @($lintFiles[$i..([Math]::Min($i + 19, $lintFiles.Count - 1))])
        & $eslint --fix @chunk 2>&1 | Out-Null
    }
}
Say ('INFO  auto-formatted ' + $fmtFiles.Count + ' changed file(s)')

# ------------------------------------------------------------ 3. typecheck
$tsc = Get-Tool 'tsc'
if ($tsc) {
    $o = (& $tsc --noEmit 2>&1 | Out-String)
    $errs = @(($o -split "`r?`n") | Where-Object { $_ -match 'error TS' } | ForEach-Object { Cut $_ 170 })
    if ($errs.Count -eq 0 -and $LASTEXITCODE -eq 0) { Pass 'typecheck' } else { Bad 'typecheck' $errs }
}
else { Skip 'typecheck (tsc not installed)' }

# ------------------------------------------------------------ 4. lint
if ($eslint) {
    $o = (& $eslint . --max-warnings 0 2>&1 | Out-String)
    $code = $LASTEXITCODE
    $items = New-Object System.Collections.ArrayList
    $cur = ''
    foreach ($l in ($o -split "`r?`n")) {
        if ($l -match '^[A-Za-z]:[\\/]|^/') { $cur = (Rel $l.Trim()); continue }
        if ($l -match '^\s+(\d+):(\d+)\s+(error|warning)\s+(.*)$') {
            [void]$items.Add($cur + ':' + $Matches[1] + '  ' + (Cut $Matches[4] 120))
        }
    }
    if ($code -eq 0) { Pass 'lint (0 errors, 0 warnings)' }
    else {
        if ($items.Count -eq 0) { [void]$items.Add((Cut $o 300)) }
        Bad 'lint' $items
    }
}
else { Skip 'lint (eslint not installed)' }

# ------------------------------------------------------------ 5. tests
$jest = Get-Tool 'jest'
if ($jest) {
    $env:CI = 'true'
    $o = (& $jest --ci --silent 2>&1 | Out-String)
    $code = $LASTEXITCODE
    $lines = @($o -split "`r?`n")
    $sum = @($lines | Where-Object { $_ -match '^(Test Suites|Tests):' } | ForEach-Object { $_.Trim() })
    if ($code -eq 0) { Pass ('tests  ' + ($sum -join '  |  ')) }
    else {
        $failSuites = @($lines | Where-Object { $_ -match '^\s*FAIL\s+' } | ForEach-Object { $_.Trim() } | Select-Object -Unique)
        $why = @($lines | Where-Object { $_ -match 'Must use import|Cannot find module|TypeError:|ReferenceError:|SyntaxError:|is not a function|is not defined|Expected|Received|not valid JSON' } |
                ForEach-Object { Cut $_ 150 } | Select-Object -Unique | Select-Object -First 8)
        $names = @($lines | Where-Object { $_ -match '^\s*\S{1,3}\s+.+ \u203A .+$' } | ForEach-Object { Cut $_ 120 } | Select-Object -Unique | Select-Object -First 6)
        Bad ('tests  ' + ($sum -join '  |  ')) (@($failSuites) + @($names) + @($why))
    }
}
else { Skip 'tests (jest not installed)' }

# ------------------------------------------------------------ result
$sec = [int]((Get-Date) - $started).TotalSeconds
Say ''
if ($script:fails -eq 0) {
    Say ('GREEN - safe to commit (' + $sec + ' s)')
    if ($Save -ne '') {
        Set-Location $Root
        git add -A
        git commit -m $Save | Select-Object -First 2 | ForEach-Object { Say $_ }
        git push origin main 2>&1 | Select-Object -Last 2 | ForEach-Object { Say $_ }
    }
    exit 0
}
else {
    Say ('RED - ' + $script:fails + ' problem(s), nothing saved (' + $sec + ' s)')
    exit 1
}