# Đóng gói bản chơi để tải lên itch.io.
#   Chạy:  powershell -ExecutionPolicy Bypass -File tools\dong-goi.ps1
#
# itch.io đòi index.html nằm ở GỐC file zip, không được nằm trong thư mục con.
# Vì vậy script gom file vào dist\game\ rồi nén NỘI DUNG của thư mục đó.
#
# Chỉ đóng gói đúng những file game cần (danh sách $canShip). Mọi thứ khác trong repo (bản mẫu phối cảnh,
# trang xem thử nhân vật, ghi chú, phần còn lại của assets/, tools/, docs/) là đồ làm việc, không ship.

$ErrorActionPreference = 'Stop'
$goc = Split-Path $PSScriptRoot -Parent   # script nằm ở tools\, gốc game là thư mục cha
$dist = Join-Path $goc 'dist'
$stage = Join-Path $dist 'game'
$zip = Join-Path $dist 'chemlab-assistant-itch.zip'

$canShip = @(
  'index.html',          # khung trang: nạp style.css và các file .js theo đúng thứ tự
  'style.css',           # toàn bộ giao diện
  'js\loi-thoai.js',        # thoại khách
  'js\nhan-vat.js',         # đa dạng hoá dàn khách
  'js\phan-ung.js',         # bảng phản ứng — thiếu là cốc không phản ứng gì
  'js\du-lieu.js',          # hoá chất, 31 ngày, thành tựu
  'js\bang-tra.js',         # số liệu bảng tra (nhiệt tạo thành, Eb, tính tan) cho thẻ phản ứng
  'js\lich.js',             # tên tháng + mô tả 31 ngày (nạp ngay sau du-lieu.js)
  'js\bai-giang.js',        # lời giáo sư giảng từng ngày — thiếu là vào ngày nào cũng lỗi
  'js\do-hoa-3d.js',       # hình dụng cụ nướng từ mô hình 3D + bố cục bàn (sinh từ Blender, nạp trước do-hoa.js)
  'js\do-hoa.js',          # kho SVG + nhân vật
  'js\sticker.js',         # sticker dụng cụ dán trên ô lịch
  'js\trang-phuc.js',       # trang phục (skin) của nhân vật
  'js\nhan-vat-sua.js',     # vá hình gốc nhân vật
  'js\nhan-vat-skin.js',    # mắt chấm + ghép trang phục
  'js\nhan-vat-nghieng.js', # dáng nghiêng lúc đi
  'js\nhan-vat-xoay.js',    # dáng 3/4 lúc đi (dựng từ hình thẳng)
  'js\nhan-vat-rework.js',  # nhân vật bản mới (da gradient + bút marker)
  'js\diem.js',             # luật tính điểm & mốc sao
  'js\giao-dien.js',        # âm thanh, menu, lịch, cài đặt, báo cáo
  'js\phong-thi-nghiem.js', # bàn thí nghiệm, phản ứng, khách hàng
  'js\chuyen-rieng.js',     # chuyện riêng (!) và upsell ngầm từ tuần 2
  'js\che-do.js',           # minigame, pha nồng độ, chế độ khó, thẻ phản ứng
  'js\tham-quan-canh.js',   # bộ cảnh hình cắt của hai chuyến đi thực tế + hình cắt lò cao
  'js\tham-quan.js',        # hai chuyến đi thực tế (visual novel): kịch bản, máy quay
  'js\khoi-dong.js',        # tự kiểm tra + vào game (nạp cuối)
  'sw.js',                  # lưu sẵn game để chơi khi mất mạng
  'fonts\itim-latin.woff2', 'fonts\itim-latin-ext.woff2', 'fonts\itim-vietnamese.woff2',
  'fonts\patrick-hand-latin.woff2', 'fonts\patrick-hand-latin-ext.woff2', 'fonts\patrick-hand-vietnamese.woff2',
  'fonts\paytone-one-latin.woff2', 'fonts\paytone-one-vietnamese.woff2',   # tên game sticker ở menu
  'fonts\OFL-Itim.txt', 'fonts\OFL-PatrickHand.txt', 'fonts\OFL-PaytoneOne.txt',   # giấy phép font phải đi kèm font
  'assets\man-hinh-chinh.svg',  # cảnh menu chính có chuyển động, dựng bằng Blender\pov_dong.py
  'assets\logo-mo-dau.svg',     # logo studio ở màn mở đầu (halftone, có chuyển động), sinh bằng Blender\logo\tao_logo.py --game
  'assets\comic-mo-dau\canh-1-bang-tin-bg.png',    # cảnh comic mở đầu game (3 khung chéo)
  'assets\comic-mo-dau\comic-khung-1-flyer.svg',
  'assets\comic-mo-dau\comic-khung-2-so-nha.svg',
  'assets\comic-mo-dau\canh-3-hanh-lang-bg.png',
  'assets\comic-mo-dau\comic-khung-3-lop.svg',
  'assets\comic-mo-dau\giao-su-chao-hanh-lang.svg',
  'favicon.ico',
  'favicon.png'
)

# dựng lại thư mục tạm cho sạch, tránh sót file cũ từ lần đóng gói trước
if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
New-Item -ItemType Directory -Force $stage | Out-Null

foreach ($f in $canShip) {
  $p = Join-Path $goc $f
  if (-not (Test-Path $p)) { throw "Thiếu file: $f" }
  $dich = $stage; if ($f.Contains('')) { $dich = Join-Path $stage (Split-Path $f -Parent) }   # giữ cấu trúc js\ trong zip, index.html vẫn ở gốc
  New-Item -ItemType Directory -Force $dich | Out-Null
  Copy-Item $p $dich
}

# Tự ghi zip để đường dẫn dùng dấu / (Compress-Archive của PowerShell 5.1 ghi dấu \ — itch.io/Linux không hiểu thư mục js/)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$za = [IO.Compression.ZipFile]::Open($zip, 'Create')
Get-ChildItem $stage -Recurse -File | ForEach-Object {
  $ten = $_.FullName.Substring($stage.Length + 1).Replace([string][char]92, '/')
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, $_.FullName, $ten, 'Optimal') | Out-Null
}
$za.Dispose()

# kiểm lại: index.html phải ở gốc zip, nếu không itch.io sẽ không chạy được
$z = [IO.Compression.ZipFile]::OpenRead($zip)
$ten = $z.Entries | ForEach-Object { $_.FullName }
$z.Dispose()

if ($ten -notcontains 'index.html') { throw "index.html KHÔNG ở gốc zip — itch.io sẽ báo lỗi." }

"Đã đóng gói: $zip"
"{0:N0} KB" -f ((Get-Item $zip).Length / 1KB)
"Nội dung:"
$ten | ForEach-Object { "  $_" }
