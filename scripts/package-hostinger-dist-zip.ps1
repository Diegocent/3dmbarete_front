# Genera un ZIP del build estático (dist/) para subir a public_html en Hostinger.
# La raíz del ZIP es el contenido de dist/ (index.html en la raíz del zip).
# Usa Python + make-hostinger-unix-zip.py (mismo criterio que web/scripts/package-hostinger-zip.ps1).
#
# Uso (desde la carpeta front/):
#   powershell -ExecutionPolicy Bypass -File scripts/package-hostinger-dist-zip.ps1
# Sin compilar de nuevo:
#   powershell -ExecutionPolicy Bypass -File scripts/package-hostinger-dist-zip.ps1 -SkipBuild

param(
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$src = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $src "dist"
$out = Join-Path (Split-Path $src -Parent) "3d-mbarete-front-hostinger-static.zip"
$pyScript = Join-Path $PSScriptRoot "make-hostinger-unix-zip.py"

if (-not (Test-Path (Join-Path $src "package.json"))) {
  throw "No se encontró package.json en $src"
}

if (-not $SkipBuild) {
  Push-Location $src
  try {
    npm run build
  }
  finally {
    Pop-Location
  }
}

if (-not (Test-Path (Join-Path $dist "index.html"))) {
  throw "No existe dist/index.html. Ejecutá npm run build o quitá -SkipBuild."
}

if (Test-Path $out) { Remove-Item $out -Force }

$usedPython = $false
foreach ($launcher in @(
    @{ Cmd = "py"; Args = @("-3", $pyScript, $dist, $out) },
    @{ Cmd = "python"; Args = @($pyScript, $dist, $out) },
    @{ Cmd = "python3"; Args = @($pyScript, $dist, $out) }
)) {
  try {
    $exe = Get-Command $launcher.Cmd -ErrorAction Stop
    & $exe.Source @($launcher.Args)
    if (Test-Path $out) {
      $usedPython = $true
      break
    }
  }
  catch {
    continue
  }
}

if (-not $usedPython) {
  Write-Warning "No se encontró Python (py -3 / python / python3). Se usa Compress-Archive."
  Compress-Archive -Path (Join-Path $dist '*') -DestinationPath $out -CompressionLevel Optimal -Force
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($out)
try {
  $hasIndex = $false
  foreach ($e in $zip.Entries) {
    $n = $e.FullName -replace '\\', '/'
    if ($n -eq 'index.html' -or $n -eq './index.html') { $hasIndex = $true; break }
  }
  if (-not $hasIndex) { throw "El ZIP no contiene index.html en la raíz." }
}
finally { $zip.Dispose() }

Write-Host "Listo: $out"
Write-Host "Tamaño: $((Get-Item $out).Length / 1MB | ForEach-Object { '{0:N2} MB' -f $_ })"
Write-Host "Subí y descomprimí dentro de public_html (o la carpeta del subdominio de prueba)."
if ($usedPython) { Write-Host "ZIP con permisos Unix (Python)." }
