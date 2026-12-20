# Package the standalone English edition (en\) for itch.io.
#   Run:  powershell -ExecutionPolicy Bypass -File tools\dong-goi-en.ps1
#
# Output: dist\chemlab-assistant-en-itch.zip (index.html at zip root, '/' path separators).
# Does NOT remove dist\chemlab-assistant-itch.zip (the Vietnamese package).

$ErrorActionPreference = 'Stop'
$goc = Split-Path $PSScriptRoot -Parent
$en = Join-Path $goc 'en'
$dist = Join-Path $goc 'dist'
$stage = Join-Path $dist 'game-en'
$zip = Join-Path $dist 'chemlab-assistant-en-itch.zip'

$canShip = @(
  'index.html',
  'style.css',
  'js\loi-thoai.js',
  'js\phan-ung.js',
  'js\du-lieu.js',
  'js\bang-tra.js',
  'js\lich.js',
  'js\bai-giang.js',
  'js\do-hoa-3d.js',
  'js\do-hoa.js',
  'js\sticker.js',
  'js\nhan-vat-rework.js',
  'js\diem.js',
  'js\comic-mo-dau.js',
  'js\giao-dien.js',
  'js\phong-thi-nghiem.js',
  'js\chuyen-rieng.js',
  'js\che-do.js',
  'js\tham-quan-canh.js',
  'js\tham-quan.js',
  'js\khoi-dong.js',
  'sw.js',
  'fonts\itim-latin.woff2', 'fonts\itim-latin-ext.woff2', 'fonts\itim-vietnamese.woff2',
  'fonts\patrick-hand-latin.woff2', 'fonts\patrick-hand-latin-ext.woff2', 'fonts\patrick-hand-vietnamese.woff2',
  'fonts\paytone-one-latin.woff2', 'fonts\paytone-one-vietnamese.woff2',
  'fonts\OFL-Itim.txt', 'fonts\OFL-PatrickHand.txt', 'fonts\OFL-PaytoneOne.txt',
  'assets\man-hinh-chinh.svg',
  'assets\logo-mo-dau.svg',
  'assets\comic-mo-dau\canh-1-bang-tin-bg.webp',
  'assets\comic-mo-dau\canh-3-hanh-lang-bg.webp',
  'favicon.ico',
  'favicon.png'
)

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
if (Test-Path $zip) { Remove-Item $zip -Force }
New-Item -ItemType Directory -Force $stage | Out-Null

foreach ($f in $canShip) {
  $p = Join-Path $en $f
  if (-not (Test-Path $p)) { throw "Missing file: en\$f" }
  $dich = $stage; if ($f.Contains('\')) { $dich = Join-Path $stage (Split-Path $f -Parent) }
  New-Item -ItemType Directory -Force $dich | Out-Null
  Copy-Item $p $dich
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$za = [IO.Compression.ZipFile]::Open($zip, 'Create')
Get-ChildItem $stage -Recurse -File | ForEach-Object {
  $ten = $_.FullName.Substring($stage.Length + 1).Replace([string][char]92, '/')
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, $_.FullName, $ten, 'Optimal') | Out-Null
}
$za.Dispose()

$z = [IO.Compression.ZipFile]::OpenRead($zip)
$entries = $z.Entries | ForEach-Object { $_.FullName }
$z.Dispose()

if ($entries -notcontains 'index.html') { throw "index.html is NOT at zip root!" }

"Packaged: $zip"
"{0:N0} KB" -f ((Get-Item $zip).Length / 1KB)
"Files: $($entries.Count)"
