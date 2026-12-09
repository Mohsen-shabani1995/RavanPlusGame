$ErrorActionPreference = 'Stop'
# Package the already-built review. Node and project sources stay on the development PC.
$workspace = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$site = Join-Path $workspace 'prototypes\phase-01-foundation\dist'
$output = Join-Path $workspace 'deliverables'
$name = 'RavanPlus-Game'
$destination = Join-Path $output $name
$zip = Join-Path $output "$name.zip"
$marker = 'ravanplus-portable-game-v1'
foreach ($required in @('index.html', 'campaign/index.html', 'campaign/model.mjs', 'campaign-data/index.json', 'campaign-art/manifest.json')) {
    if (-not [IO.File]::Exists((Join-Path $site $required))) { throw "Build the review site first. Missing $required." }
}
if ([IO.Directory]::Exists($destination)) {
    $oldMarker = Join-Path $destination 'package.id'
    if (-not [IO.File]::Exists($oldMarker) -or [IO.File]::ReadAllText($oldMarker) -ne $marker) {
        throw "There is an unrelated folder at $destination. Choose another location for it before packaging."
    }
}
Add-Type -AssemblyName System.IO.Compression.FileSystem
Add-Type -AssemblyName System.IO.Compression
[IO.Directory]::CreateDirectory($output) | Out-Null
$stage = Join-Path $output ('.ravanplus-game-build-' + [Guid]::NewGuid().ToString('N'))
$package = Join-Path $stage $name
$web = Join-Path $package 'web'
$archive = Join-Path $stage "$name.zip"
$oldFolder = Join-Path $stage 'previous-folder'
foreach ($path in @($stage, $package, $destination, $archive, $zip, $oldFolder)) {
    if (-not [IO.Path]::GetFullPath($path).StartsWith($output + '\', [StringComparison]::OrdinalIgnoreCase)) {
        throw "Invalid output path: $path"
    }
}
$installed = $false
$published = $false
[IO.Directory]::CreateDirectory($web) | Out-Null
try {
    foreach ($file in (Get-ChildItem -LiteralPath $site -File -Recurse -Force)) {
        if ($file.Extension -eq '.map') { continue }  # Developer source maps are excluded from the external review.
        $relative = $file.FullName.Substring($site.Length + 1)
        $target = Join-Path $web $relative
        [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
        [IO.File]::Copy($file.FullName, $target)
    }
    $hostSource = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'ReviewServer.cs'))
    Add-Type -TypeDefinition $hostSource -OutputAssembly (Join-Path $package 'RavanPlusGameHost.dll') -OutputType Library
    foreach ($fileName in @('Start.cmd', 'Open-Game.ps1', 'Readme-fa.txt')) {
        [IO.File]::Copy((Join-Path $PSScriptRoot $fileName), (Join-Path $package $fileName))
    }
    [IO.File]::WriteAllText((Join-Path $package 'package.id'), $marker)
    $bundle = [IO.Compression.ZipFile]::Open($archive, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in (Get-ChildItem -LiteralPath $package -File -Recurse -Force | Sort-Object FullName)) {
            $entry = $name + '/' + $file.FullName.Substring($package.Length + 1).Replace('\', '/')
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($bundle, $file.FullName, $entry, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
        }
    } finally { $bundle.Dispose() }
    # Confirm byte-for-byte parity with the extracted delivery before putting either into place.
    $bundle = [IO.Compression.ZipFile]::OpenRead($archive)
    $hash = [Security.Cryptography.SHA256]::Create()
    try {
        foreach ($entry in $bundle.Entries) {
            $inputFile = Join-Path $stage $entry.FullName
            $fromDisk = [IO.File]::OpenRead($inputFile)
            $fromZip = $entry.Open()
            try {
                $diskHash = [Convert]::ToBase64String($hash.ComputeHash($fromDisk))
                if ([Convert]::ToBase64String($hash.ComputeHash($fromZip)) -ne $diskHash) {
                    throw "Archive byte check failed at $($entry.FullName)"
                }
            } finally { $fromDisk.Dispose(); $fromZip.Dispose() }
        }
        $count = $bundle.Entries.Count
    } finally { $hash.Dispose(); $bundle.Dispose() }
    if ([IO.Directory]::Exists($destination)) { [IO.Directory]::Move($destination, $oldFolder) }
    [IO.Directory]::Move($package, $destination)
    $installed = $true
    if ([IO.File]::Exists($zip)) {
        [IO.File]::Replace($archive, $zip, (Join-Path $stage 'previous.zip'))
    } else { [IO.File]::Move($archive, $zip) }
    $published = $true
    Write-Output "Packaged and verified $count files in $zip"
} finally {
    if (-not $published) {
        if ($installed) { [IO.Directory]::Move($destination, $package) }
        if ([IO.Directory]::Exists($oldFolder)) { [IO.Directory]::Move($oldFolder, $destination) }
    }
    # Only remove this build's own GUID-named staging directory beneath deliverables.
    $actual = [IO.Path]::GetFullPath($stage)
    if ([IO.Path]::GetDirectoryName($actual) -eq $output -and [IO.Path]::GetFileName($actual) -match '^\.ravanplus-game-build-[0-9a-f]{32}$') {
        Remove-Item -LiteralPath $actual -Recurse -Force
    }
}
