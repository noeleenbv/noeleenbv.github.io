param(
    [switch]$Apply,
    [switch]$ReferencedOnly,
    [switch]$Lossless,
    [int]$Quality = 90,
    [int]$MinSavingsPercent = 10
)

$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$imageRoot = Join-Path $repo 'img'
$archiveRoot = Join-Path (Split-Path $repo -Parent) 'original-assets'
$preservedShowcasePngs = @(
    'img/portfolio/banners-preview.png',
    'img/portfolio/ocado-banners-preview.png',
    'img/portfolio/ocado-email-pampers-preview.png',
    'img/portfolio/ocado-email-huggies-preview.png',
    'img/portfolio/brindisa-preview.png',
    'img/portfolio/daylesford-preview.png',
    'img/portfolio/peroni-preview.png',
    'img/portfolio/wholegood-preview.png',
    'img/portfolio/christmas-preview.png'
)
$references = @{}
if ($ReferencedOnly) {
    Get-ChildItem $repo -File -Filter '*.html' | ForEach-Object {
        $text = Get-Content $_.FullName -Raw
        [regex]::Matches($text, '(?:\.\./)?img/[A-Za-z0-9_./%&+(){}@-]+') | ForEach-Object {
            $references[[uri]::UnescapeDataString(($_.Value -replace '^\.\./', '')).TrimEnd(')', '.', ',')] = $true
        }
    }
    Get-ChildItem (Join-Path $repo 'css'), (Join-Path $repo 'js') -File | Where-Object { $_.Extension -in '.css', '.js' } | ForEach-Object {
        $text = Get-Content $_.FullName -Raw
        [regex]::Matches($text, '(?:\.\./)?img/[A-Za-z0-9_./%&+(){}@-]+') | ForEach-Object {
            $references[[uri]::UnescapeDataString(($_.Value -replace '^\.\./', '')).TrimEnd(')', '.', ',')] = $true
        }
    }
}

Get-ChildItem $imageRoot -Recurse -File | Where-Object { $_.Extension -match '^\.(png|jpe?g)$' } | ForEach-Object {
    $source = $_
    $relative = $source.FullName.Substring($repo.Length + 1).Replace('\', '/')
    # Detailed Winetourism and enhanced Ocado showcase artwork remains PNG.
    $preservePng = ($relative -like 'img/portfolio/winetourism-*') -or ($preservedShowcasePngs -contains $relative)
    if ($source.Extension -ieq '.png' -and $preservePng) { return }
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
