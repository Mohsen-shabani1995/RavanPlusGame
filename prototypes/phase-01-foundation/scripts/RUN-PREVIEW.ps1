param([Parameter(Mandatory = $true)][string]$NodeExecutable)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$logDirectory = Join-Path $projectRoot 'logs'
New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
Set-Location -LiteralPath $projectRoot
$vite = Join-Path $projectRoot 'node_modules/vite/bin/vite.js'
# Serve the checked-in build; review does not need development file watching.
& $NodeExecutable $vite preview --host 127.0.0.1 --port 5174 --strictPort 1> (Join-Path $logDirectory 'preview-server.log') 2> (Join-Path $logDirectory 'preview-server-error.log')
exit $LASTEXITCODE
