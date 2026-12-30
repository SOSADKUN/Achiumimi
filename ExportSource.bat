@echo off
setlocal
set "ACHIUMIMI_EXPORT_SCRIPT=%~f0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$content = [IO.File]::ReadAllText($env:ACHIUMIMI_EXPORT_SCRIPT); $marker = '# POWERSHELL SCRIPT'; $start = $content.LastIndexOf($marker); if ($start -lt 0) { exit 1 }; & ([scriptblock]::Create($content.Substring($start + $marker.Length))); exit $LASTEXITCODE"
set "EXPORT_RESULT=%ERRORLEVEL%"
echo.
pause
exit /b %EXPORT_RESULT%
# POWERSHELL SCRIPT
$ErrorActionPreference = 'Stop'
try {
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $root = [IO.Path]::GetFullPath((Split-Path -Parent $env:ACHIUMIMI_EXPORT_SCRIPT)).TrimEnd('\')
    $exportDir = Join-Path $root 'Exports'
    $excludedDirectories = @('.git', 'node_modules', 'dist', 'build', '.wrangler', '.cache', 'cache', 'caches', '.vite', '.turbo', '.parcel-cache', 'coverage', 'exports', '.temp', '.branches', 'temp', 'tmp', '__pycache__')
    function Test-ExcludedFile([string]$name) {
        if ($name -ieq '.env.example') { return $false }
        if ($name -imatch '^\.env($|\.)' -or $name -imatch '^\.dev\.vars($|\.)') { return $true }
        if ($name -imatch '(^|[._-])(secret|secrets|credential|credentials|private[._-]?key|service[._-]?account)([._-]|$)' -or $name -imatch '^id_(rsa|ed25519|ecdsa)(\.|$)' -or $name -ieq '.npmrc') { return $true }
        return $name -imatch '(\.zip|\.log|\.tmp|\.temp|\.bak|\.swp|\.swo|\.pem|\.key|\.p12|\.pfx|\.jks|\.keystore)$' -or $name -in @('Thumbs.db', '.DS_Store') -or $name.StartsWith('~$')
    }
    $files = New-Object 'System.Collections.Generic.List[string]'
    function Find-SourceFiles([string]$directory) {
        foreach ($item in Get-ChildItem -LiteralPath $directory -Force) {
            if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { continue }
            if ($item.PSIsContainer) {
                if ($excludedDirectories -inotcontains $item.Name) { Find-SourceFiles $item.FullName }
            } elseif (-not (Test-ExcludedFile $item.Name)) { $files.Add($item.FullName) }
        }
    }
    Find-SourceFiles $root
    $required = @('web/package.json', 'web/package-lock.json', 'web/index.html', 'web/src/main.tsx')
    $relative = @{}
    foreach ($file in $files) { $relative[$file.Substring($root.Length + 1).Replace('\', '/')] = $file }
    foreach ($name in $required) { if (-not $relative.ContainsKey($name)) { throw "Required source file missing: $name" } }
    if (-not (Test-Path -LiteralPath (Join-Path $root 'supabase/migrations') -PathType Container)) { throw 'Supabase migrations folder is missing.' }
    [IO.Directory]::CreateDirectory($exportDir) | Out-Null
    $zipPath = Join-Path $exportDir ('Achiumimi_Source_{0}.zip' -f (Get-Date -Format 'yyyyMMdd_HHmmss'))
    $stream = [IO.File]::Open($zipPath, [IO.FileMode]::CreateNew)
    try {
        $archive = New-Object IO.Compression.ZipArchive($stream, [IO.Compression.ZipArchiveMode]::Create, $false)
        try {
            foreach ($name in $relative.Keys) {
                [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $relative[$name], $name, [IO.Compression.CompressionLevel]::Optimal) | Out-Null
            }
        } finally { $archive.Dispose() }
    } finally { $stream.Dispose() }
    $zip = [IO.Compression.ZipFile]::OpenRead($zipPath)
    try {
        if ($zip.Entries.Count -ne $files.Count) { throw 'Archive file count does not match the source inventory.' }
        $seen = @{}
        foreach ($entry in $zip.Entries) {
            $parts = $entry.FullName.Split('/')
            foreach ($part in $parts[0..($parts.Length - 2)]) { if ($parts.Length -gt 1 -and $excludedDirectories -icontains $part) { throw "Excluded folder in archive: $($entry.FullName)" } }
            if ((Test-ExcludedFile $parts[-1]) -or -not $relative.ContainsKey($entry.FullName) -or $seen.ContainsKey($entry.FullName)) { throw "Unexpected archive entry: $($entry.FullName)" }
            if ($entry.Length -ne (Get-Item -LiteralPath $relative[$entry.FullName]).Length) { throw "File size mismatch: $($entry.FullName)" }
            $seen[$entry.FullName] = $true
        }
        foreach ($name in $required) { if (-not $seen.ContainsKey($name)) { throw "Required file missing from archive: $name" } }
        Write-Host 'Source archive verified.'
        Write-Host ('Files: {0}' -f $zip.Entries.Count)
        Write-Host ('Size: {0:N2} MB' -f ((Get-Item -LiteralPath $zipPath).Length / 1MB))
        Write-Host "Path: $zipPath"
    } finally { $zip.Dispose() }
    $global:LASTEXITCODE = 0
} catch {
    Write-Host "Export failed: $($_.Exception.Message)" -ForegroundColor Red
    if ($zipPath) { Write-Host "If an incomplete archive was created, inspect it before use: $zipPath" }
    $global:LASTEXITCODE = 1
}
