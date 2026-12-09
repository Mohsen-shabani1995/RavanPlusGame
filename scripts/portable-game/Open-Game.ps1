param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$webRoot = Join-Path $PSScriptRoot 'web'
$entry = '/index.html'
if (-not (Test-Path -LiteralPath (Join-Path $webRoot $entry.TrimStart('/')) -PathType Leaf)) {
    throw 'Extract the entire ZIP to a folder, then open Start.cmd inside that folder.'
}

# Keep the same browser origin across runs, updates and copies on the same PC.
$settings = Join-Path $env:LOCALAPPDATA 'RavanPlusGamePortable'
[IO.Directory]::CreateDirectory($settings) | Out-Null
$portFile = Join-Path $settings 'port.txt'
$firstPort = 18765
$lastPort = 18784
$mutex = New-Object Threading.Mutex($false, 'Local\RavanPlusGamePortableStartup')
$hasLock = $false
$listener = $null
try {
    try { $hasLock = $mutex.WaitOne(20000) }
    catch [Threading.AbandonedMutexException] { $hasLock = $true }
    if (-not $hasLock) { throw 'Another review launcher is still starting. Try again shortly.' }
    # Load the bundled helper. No compilation or writable compiler cache is needed on the recipient's PC.
    $assembly = Join-Path $PSScriptRoot 'RavanPlusGameHost.dll'
    [Reflection.Assembly]::Load([IO.File]::ReadAllBytes($assembly)) | Out-Null
    $server = New-Object RavanPlusStaticSite($webRoot)
    $ports = $firstPort..$lastPort
    if ([IO.File]::Exists($portFile)) {
        $saved = [IO.File]::ReadAllText($portFile).Trim()
        $portNumber = 0
        if (-not [int]::TryParse($saved, [ref]$portNumber) -or $portNumber -lt $firstPort -or $portNumber -gt $lastPort) {
            throw "The saved review port in $portFile is unreadable. Restore the original port to keep access to browser notes."
        }
        $ports = @($portNumber)
    }
    foreach ($port in $ports) {
        $url = "http://127.0.0.1:$port$entry"
        $listener = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, $port)
        $listener.ExclusiveAddressUse = $true
        try { $listener.Start() }
        catch [Net.Sockets.SocketException] {
            $listener.Stop()
            $listener = $null
            if ($server.IsAlreadyServing($url)) {
                Write-Host "Review is already open: $url"
                if (-not $NoBrowser) { Start-Process -FilePath $url }
                return
            }
            continue
        }
        if (-not [IO.File]::Exists($portFile)) {
            $temporaryPort = Join-Path $settings ([IO.Path]::GetRandomFileName())
            [IO.File]::WriteAllText($temporaryPort, [string]$port)
            [IO.File]::Move($temporaryPort, $portFile)
        }
        break
    }
    if (-not $listener) { throw "The review address is busy. Close any older review window or the application using port $($ports -join ', '), then reopen Start.cmd." }
    $server.Start($listener, $port)
}
catch {
    if ($listener) { $listener.Stop() }
    throw
}
finally {
    if ($hasLock) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}

try {
    Write-Host "Open this address in your browser: $url"
    Write-Host 'Keep this window open while reviewing. Close it or press Ctrl+C to stop.'
    if (-not $NoBrowser) {
        try { Start-Process -FilePath $url }
        catch { Write-Host 'Open the address above manually.' }
    }
    while ($server.Running) { Start-Sleep -Seconds 1 }
    throw 'The local review server stopped. Open Start.cmd to restart it.'
}
finally { $listener.Stop() }
