# Makes a separate copy of this project for one writer (its own src/videos/index.ts, its own renders),
# sharing node_modules through a junction:  powershell -File tools/tao_cho_lam.ps1 lam-a
param([string]$ten)
$goc = (Get-Location).Path
$dich = Join-Path (Split-Path $goc -Parent) $ten
if (Test-Path $dich) { Write-Output "đã có $dich"; exit 0 }
New-Item -ItemType Directory -Force (Join-Path $dich 'public') | Out-Null
foreach ($f in 'package.json', 'tsconfig.json', 'remotion.config.ts', 'TIEN-DO.md') { Copy-Item (Join-Path $goc $f) $dich }
Copy-Item -Recurse (Join-Path $goc 'src') $dich
Copy-Item -Recurse (Join-Path $goc 'tools') $dich
Copy-Item -Recurse (Join-Path $goc 'docs') $dich
foreach ($f in 'paper-doc.jpg', 'hand.png') { Copy-Item (Join-Path $goc "public/$f") (Join-Path $dich 'public') }
Copy-Item -Recurse (Join-Path $goc 'public/fonts') (Join-Path $dich 'public')
$nm = (Get-Item (Join-Path $goc 'node_modules')).Target | Select-Object -First 1
if (-not $nm) { $nm = Join-Path $goc 'node_modules' }
New-Item -ItemType Junction -Path (Join-Path $dich 'node_modules') -Target $nm | Out-Null
Write-Output "xong: $dich"
