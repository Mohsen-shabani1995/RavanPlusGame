$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot
$address = 'http://127.0.0.1:5174/'
try {
  $response = Invoke-WebRequest -Uri $address -TimeoutSec 3 -UseBasicParsing
  if ($response.StatusCode -eq 200) { Write-Host "Game is already running: $address"; exit 0 }
} catch { }
$nodeExecutable = (Get-Command node -ErrorAction Stop).Source
if (-not (Test-Path -LiteralPath (Join-Path $projectRoot 'node_modules/vite/bin/vite.js'))) {
  throw 'Local dependencies are unavailable. No software was installed.'
}
$logDirectory = Join-Path $projectRoot 'logs'
New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
$process = Start-Process -FilePath $nodeExecutable -ArgumentList @('node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5174','--strictPort') -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logDirectory 'dev-server.log') -RedirectStandardError (Join-Path $logDirectory 'dev-server-error.log') -PassThru
for ($attempt = 0; $attempt -lt 15; $attempt++) {
  Start-Sleep -Milliseconds 500
  $process.Refresh()
  if ($process.HasExited) { throw 'Game server stopped. See logs/dev-server-error.log.' }
  try { $response = Invoke-WebRequest -Uri $address -TimeoutSec 2 -UseBasicParsing; if ($response.StatusCode -eq 200) { Write-Host "Game is ready: $address"; exit 0 } } catch { }
}
throw 'Game did not become ready. See logs/dev-server-error.log.'
