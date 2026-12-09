param(
  [ValidateSet(0, 4)][int]$Chapter = 0,
  [switch]$OpenBrowser
)
$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$address = 'http://127.0.0.1:5174/'
$reviewUrl = if ($Chapter -eq 4) { $address + '?review=phase-four-opening' } else { $address }
function Test-GameReady {
  try {
    $response = Invoke-WebRequest -Uri $address -TimeoutSec 3 -UseBasicParsing
    return ($response.StatusCode -eq 200 -and $response.Content -match 'id="root"' -and $response.Content -match 'assets/index-')
  } catch { return $false }
}
if (-not (Test-GameReady)) {
  $listener = Get-NetTCPConnection -LocalPort 5174 -State Listen -ErrorAction SilentlyContinue
  if ($listener) { throw 'Port 5174 is occupied but the built game is not responding. No existing process was stopped.' }
  $nodeExecutable = (Get-Command node -ErrorAction Stop).Source
  foreach ($required in @('node_modules/vite/bin/vite.js', 'dist/index.html', 'scripts/RUN-PREVIEW.ps1')) {
    if (-not (Test-Path -LiteralPath (Join-Path $projectRoot $required))) { throw "Missing $required. No software was installed." }
  }
  $worker = Join-Path $projectRoot 'scripts/RUN-PREVIEW.ps1'
  $shellPath = Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe'
  # WMI creates an independent hidden process, outside the temporary caller's job.
  $commandLine = '"{0}" -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "{1}" -NodeExecutable "{2}"' -f $shellPath, $worker, $nodeExecutable
  $startup = New-CimInstance -ClassName Win32_ProcessStartup -ClientOnly -Property @{ ShowWindow = [uint16]0 }
  $launched = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $commandLine; CurrentDirectory = $projectRoot; ProcessStartupInformation = $startup }
  if ($launched.ReturnValue -ne 0) { throw "Could not start game (Windows code $($launched.ReturnValue))." }
  $ready = $false
  # First launch on a busy Windows laptop can outlast the previous ten-second window.
  $deadline = [DateTime]::UtcNow.AddSeconds(60)
  while ([DateTime]::UtcNow -lt $deadline) {
    Start-Sleep -Milliseconds 500
    if (Test-GameReady) { $ready = $true; break }
  }
  if (-not $ready) { throw 'Game did not become ready. See logs/preview-server-error.log.' }
}
Write-Host "Game is ready: $reviewUrl"
if ($OpenBrowser) { Start-Process -FilePath $reviewUrl }
