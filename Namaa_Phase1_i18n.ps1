# Namaa Projects - Phase 1: i18n foundation migration
# Run from repository root. No commits, push, package changes, or deletions.
$ErrorActionPreference = 'Stop'
$repo = (Get-Location).Path
$source = Join-Path $repo 'frontend/namaa-web/src/app/core/i18n'
$dest = Join-Path $repo 'src/Namaa.Web/src/app/core/i18n'
$app = Join-Path $repo 'src/Namaa.Web'
$files = @('language.service.ts', 'translations.ts')

if (-not (Test-Path (Join-Path $repo 'Namaa.sln'))) {
  throw 'Run this script from the Namaa-Projects repository root (Namaa.sln not found).'
}
if (-not (Test-Path $app -PathType Container)) { throw 'Canonical Angular application not found.' }
foreach ($file in $files) {
  if (-not (Test-Path (Join-Path $source $file) -PathType Leaf)) {
    throw "Missing source file: $file"
  }
}
# Guard against accidental overwrites, including uncommitted destination changes.
foreach ($file in $files) {
  if (Test-Path (Join-Path $dest $file)) {
    throw "Destination file already exists; no changes made: $file"
  }
}
Write-Host 'Git state before migration:'
git status --short
if ($LASTEXITCODE -ne 0) { throw 'Unable to inspect Git status.' }
Write-Host 'Creating destination folder and copying the two original files only...'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
foreach ($file in $files) {
  Copy-Item -LiteralPath (Join-Path $source $file) -Destination (Join-Path $dest $file) -ErrorAction Stop
  $srcHash = (Get-FileHash -LiteralPath (Join-Path $source $file) -Algorithm SHA256).Hash
  $dstHash = (Get-FileHash -LiteralPath (Join-Path $dest $file) -Algorithm SHA256).Hash
  if ($srcHash -ne $dstHash) { throw "Content verification failed for $file" }
  Write-Host "Copied and verified: $file"
}
Write-Host 'Running production build for canonical Angular app...'
Push-Location $app
try {
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "Angular build failed (exit code $LASTEXITCODE)." }
} finally { Pop-Location }
Write-Host 'Git state after migration:'
git status --short
Write-Host 'Phase 1 migration complete; build passed. No commit or push performed.'
