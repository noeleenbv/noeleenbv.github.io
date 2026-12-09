param(
    [switch]$Apply,
    [switch]$ReferencedOnly,
    [switch]$Lossless,
    [int]$Quality = 95,
    [int]$MinSavingsPercent = 10
)

$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$imageRoot = Join-Path $repo 'img'
$archiveRoot = Join-Path (Split-Path $repo -Parent) 'original-assets'
$references = @{}
if ($ReferencedOnly) {
    $referenceList = & python (Join-Path $PSScriptRoot 'asset_references.py')
    if ($LASTEXITCODE -ne 0) { throw 'Could not resolve website image references' }
    foreach ($reference in $referenceList) { $references[$reference] = $true }
}

# All remaining PNGs retain their protected format. The approved Photoshop
# WebP replacements are supplied files; this script must not generate them.
Get-ChildItem $imageRoot -Recurse -File | Where-Object { $_.Extension -match '^\.jpe?g$' } | ForEach-Object {
    $source = $_
    $relative = $source.FullName.Substring($repo.Length + 1).Replace('\', '/')
    $webp = [IO.Path]::ChangeExtension($source.FullName, '.webp')
    if (($ReferencedOnly -and -not $references.ContainsKey($relative)) -or (Test-Path -LiteralPath $webp)) { return }
    $archive = Join-Path $archiveRoot $relative
    if ($Apply) {
        if (-not (Test-Path -LiteralPath $archive)) {
            New-Item -ItemType Directory -Path (Split-Path $archive -Parent) -Force | Out-Null
            Copy-Item -LiteralPath $source.FullName -Destination $archive
        }
        if ((Get-FileHash -LiteralPath $source.FullName -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash) {
            Write-Warning "Archive differs; skipped $relative"
            return
        }
        $candidate = "$webp.candidate"
        $options = @('-i', $source.FullName, '-o', $candidate, '--format', 'webp', '--quality', "$Quality", '--metadata')
        if ($Lossless) { $options += '--lossless' }
        & sharp @options | Out-Null
        if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $candidate)) {
            Write-Warning "Conversion failed: $relative"
            return
        }
        $newSize = (Get-Item -LiteralPath $candidate).Length
        $reduction = [math]::Round(100 * (1 - $newSize / $source.Length), 1)
        if ($reduction -lt $MinSavingsPercent) {
            Remove-Item -LiteralPath $candidate
            Write-Host "Retained original: $relative ($reduction% saving)"
            return
        }
        Move-Item -LiteralPath $candidate -Destination $webp
        Write-Host "Converted $relative : $($source.Length) -> $newSize bytes ($reduction% smaller)"
    } else {
        Write-Host "Would convert $relative ($($source.Length) bytes); original will be archived first"
    }
}
