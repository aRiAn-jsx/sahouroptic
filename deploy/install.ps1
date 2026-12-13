#Requires -RunAsAdministrator
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$base = 'C:\Sahour'
$app = "$base\runtime"
$task = 'SahourNext'
$node = (Get-Command node.exe).Source
function Confirm-Exit {
    if ($LASTEXITCODE -ne 0) { throw "Command failed with exit code $LASTEXITCODE" }
}
function Set-SahourAccess([string]$Path, [string]$Rights) {
    & icacls.exe $Path /inheritance:r /grant:r '*S-1-5-18:(OI)(CI)F' '*S-1-5-32-544:(OI)(CI)F' "*S-1-5-19:(OI)(CI)$Rights"
    Confirm-Exit
}
if ((& $node --version) -notlike 'v24.*') { throw 'Install Node.js 24 LTS x64 system-wide' }
if (Test-Path "$base\staging") { throw 'Check the previous unfinished staging folder first' }
$existing = Get-ScheduledTask -TaskName $task -ErrorAction SilentlyContinue
if ($existing -and !(Test-Path "$base\data\store.sqlite")) { throw 'Missing live DB. Restore it from backup first.' }
if (!$existing -and (Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue)) { throw 'Port 3100 is busy' }
foreach ($folder in 'data','private','backups','iis') {
    New-Item -ItemType Directory -Force -Path "$base\$folder" | Out-Null
}
Set-SahourAccess "$base\private" 'R'
Set-SahourAccess "$base\data" 'M'
& icacls.exe "$base\backups" /inheritance:r /grant:r '*S-1-5-18:(OI)(CI)F' '*S-1-5-32-544:(OI)(CI)F'
Confirm-Exit
$secret = "$base\private\admin.txt"
if (!(Test-Path $secret)) {
    $password = Read-Host 'New admin password (at least 16 characters)' -AsSecureString
    $plain = [System.Net.NetworkCredential]::new('', $password).Password.Trim()
    if ($plain.Length -lt 16) { throw 'Password too short' }
    [IO.File]::WriteAllText($secret, $plain, [Text.UTF8Encoding]::new($false))
    Remove-Variable plain, password
}
& $node deploy/data.mjs init "$base\data"
Confirm-Exit
# Use npm's public registry for the pinned packages. Keep the original lockfile intact.
$lockPath = Join-Path $PWD 'package-lock.json'
$original = [IO.File]::ReadAllBytes($lockPath)
try {
    $lock = [Text.Encoding]::UTF8.GetString($original).Replace('https://package-mirror.liara.ir/repository/npm/api/npm/npm/', 'https://registry.npmjs.org/')
    [IO.File]::WriteAllText($lockPath, $lock, [Text.UTF8Encoding]::new($false))
    & npm.cmd ci --include=dev --include=optional --no-audit --no-fund --registry=https://registry.npmjs.org/
    Confirm-Exit
} finally {
    [IO.File]::WriteAllBytes($lockPath, $original)
}
& npm.cmd run build
Confirm-Exit
New-Item -ItemType Directory -Path "$base\staging" | Out-Null
Set-SahourAccess "$base\staging" 'RX'
function Copy-SahourTree($From, $To) {
    & robocopy.exe $From $To /E /R:2 /W:2 /NFL /NDL /NJH /NJS
    if ($LASTEXITCODE -ge 8) { throw "Copy failed: $From" }
}
Copy-SahourTree '.next\standalone' "$base\staging"
Copy-SahourTree '.next\static' "$base\staging\.next\static"
Copy-SahourTree 'public' "$base\staging\public"
Copy-Item deploy\start.mjs "$base\staging\start.mjs"
New-Item -Path "$base\staging\.next\cache" -ItemType Directory -Force | Out-Null
Set-SahourAccess "$base\staging\.next\cache" 'M'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
if ($existing) {
    Stop-ScheduledTask -TaskName $task
    Start-Sleep -Seconds 3
}
if (Get-NetTCPConnection -LocalPort 3100 -State Listen -ErrorAction SilentlyContinue) { throw 'Port 3100 still in use' }
& $node deploy/data.mjs backup "$base\data" "$base\backups\$stamp.sqlite"
Confirm-Exit
if (Test-Path $app) { Rename-Item $app "runtime-$stamp" }
Rename-Item "$base\staging" 'runtime'
Copy-Item web.config "$base\iis\web.config" -Force
$action = New-ScheduledTaskAction -Execute $node -Argument 'start.mjs' -WorkingDirectory $app
$trigger = New-ScheduledTaskTrigger -AtStartup
$principal = New-ScheduledTaskPrincipal -UserId 'S-1-5-19' -LogonType ServiceAccount
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 5 -RestartInterval (New-TimeSpan -Minutes 1) -StartWhenAvailable
Register-ScheduledTask -TaskName $task -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
Start-ScheduledTask -TaskName $task
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 2
    try {
        $response = Invoke-WebRequest 'http://127.0.0.1:3100/' -UseBasicParsing -TimeoutSec 5
        if ($response.StatusCode -eq 200) { Write-Host 'Sahour ready on 127.0.0.1:3100'; exit 0 }
    } catch { continue }
}
throw 'Check Task Scheduler > SahourNext. Run node.exe start.mjs in C:\Sahour\runtime with the task stopped for diagnostics.'
