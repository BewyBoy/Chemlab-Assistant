/* =====================================================================
   LỊCH — tên tháng và mô tả từng ngày. Sửa chữ ở đây là đủ, không cần đụng file khác.
   Tên một ngày hiện ở: thẻ Tạm nghỉ khi đang chơi và bảng bài giảng (ô lịch dán sticker hoá học — xem `sticker`).

   Cách sửa:
     • Mỗi dòng trong `ngay` là một ngày, từ ngày 1 đến ngày 31 (số ngày ghi ở cuối dòng).
     • Chỉ sửa chữ nằm giữa hai dấu nháy ' '. Giữ nguyên dấu nháy và dấu phẩy cuối dòng.
     • Muốn có dấu nháy đơn ' bên trong mô tả thì viết \'.
     • Đừng thêm hay xoá dòng: game có đúng 31 ngày.
   Nạp NGAY SAU js/du-lieu.js (cần DAYS).
   ===================================================================== */
'use strict';

const LICH = {
  thang: 7,   // displayed on calendar header → JULY

  ngay: [
    'First day at the lab',                 // 1
    'The mole concept',                     // 2
    'Atom or molecule?',                    // 3
    'Valence — atomic "arms"',              // 4
    'Balancing chemical equations',         // 5
    'Oxygen with metals & nonmetals',       // 6
    'Chapter 1 review',                     // 7
    'Hydrogen — prep & reduction',          // 8
    'Oxygen — prep & combustion',           // 9
    'Which gas? — Splint detective',        // 10
    'Nitrogen — the inert gas',             // 11
    'Halogens — yellow-green chlorine',     // 12
    'Field trip 1 — Home chemistry',        // 13
    'Chapter 2 review',                     // 14
    'Properties of acids',                  // 15
    'Properties of bases',                  // 16
    'Classifying compounds',                // 17
    'Salts (1) — from acids & bases',       // 18
    'Salts (2) — exchange & precipitates',  // 19
    'Acid or base? — Litmus detective',     // 20
    'Chapter 3 review',                     // 21
    'Alkali metals — sodium & potassium',   // 22
    'Alkaline earths — Mg, Ca & Ba',        // 23
    'Periodic table — map of elements',     // 24
    'Aluminum — the everyday metal',        // 25
    'Iron — valence II and III',            // 26
    'Field trip 2 — Industrial park',       // 27
    'Grand review — Chemistry festival',    // 28
    'Electrolysis — splitting with power',  // 29
    'Permanganate — mini oxygen plant',     // 30
    'Reaction chains — link the steps',     // 31
  ],

  /* Short titles (≤ 3 words, checked by khoi-dong.js assert) */
  ngan: [
    'First Day',           // 1
    'The Mole',            // 2
    'Atoms & Molecules',   // 3
    'Valence',             // 4
    'Balancing',           // 5
    'Oxygen Reactions',    // 6
    'Review 1',            // 7
    'Hydrogen',            // 8
    'Making Oxygen',       // 9
    'Which Gas?',          // 10
    'Nitrogen',            // 11
    'Halogens',            // 12
    'Home Chemistry',      // 13
    'Review 2',            // 14
    'Acids',               // 15
    'Bases',               // 16
    'Classify Compounds',  // 17
    'Salts (1)',           // 18
    'Salts (2)',           // 19
    'Litmus Test',         // 20
    'Review 3',            // 21
    'Alkali Metals',       // 22
    'Alkaline Earths',     // 23
    'Periodic Table',      // 24
    'Aluminum',            // 25
    'Iron',                // 26
    'Industrial Park',     // 27
    'Grand Review',        // 28
    'Electrolysis',        // 29
    'Permanganate',        // 30
    'Reaction Chains',     // 31
  ],

  /* Sticker dán trên ô lịch, đặt lệch vào một góc ô cho khỏi đè tên ngày (góc chọn cố định theo từng ngày). Cùng thứ tự với `ngay`.
     Mỗi mục là khoá một sticker dụng cụ / đồ vật trong js/sticker.js (cốc khuấy, thìa, cân, muôi đốt, pipet, lọ
     axit…), hoặc một công thức hoá học — khi đó vẽ mô hình bi–que như minigame ngày 3. Chọn thứ gợi đúng bài hôm đó. */
  sticker: [
    'thia',           // 1  pha dung dịch: thìa xúc hoá chất
    'avogadro',       // 2  mol: số Avogadro 6,023 × 10²³
    'nguyentu',       // 3  nguyên tử hay phân tử
    'CH4',            // 4  hoá trị: C có bốn "tay"
    'mui-ten',        // 5  cân bằng phương trình: mũi tên phản ứng
    'muoi-dot',       // 6  đốt chất trong oxi
    'kiemtra',        // 7  luyện tập chương 1
    'khi-h2',         // 8  hiđro: bình thu khí
    'que-dom',        // 9  oxi: đun thuốc tím, que đóm bùng cháy
    'lo-khi',         // 10 lọ khí nào: ba lọ khí mất nhãn, que đóm
    'NH3',            // 11 nitơ → amoniac
    'binh-clo',       // 12 halogen: khí clo vàng lục
    'nha',            // 13 đi thực tế: hoá học trong nhà
    'so-tay',         // 14 luyện tập chương 2
    'gia-ong-nghiem', // 15 tính chất của axit
    'pipet-hong',     // 16 tính chất của bazơ: nhỏ phenolphtalein hoá hồng
    'gio-phan-loai',  // 17 phân loại chất
    'NaCl',           // 18 muối: con của axit và bazơ
    'pheu-loc',       // 19 kết tủa: lọc
    'giay-quy',       // 20 thám tử quỳ tím
    'huy-chuong',     // 21 luyện tập chương 3
    'kim-loai-kiem',  // 22 kim loại kiềm: mẩu natri ngâm dầu hoả
    'kiem-tho',       // 23 kim loại kiềm thổ: dải magie cháy sáng chói
    'bang-tuan-hoan', // 24 bảng tuần hoàn
    'lon-nhom',       // 25 nhôm
    'dinh-sat',       // 26 sắt
    'nha-may',        // 27 đi thực tế: khu công nghiệp
    'cup',            // 28 luyện tập lớn
    'dien-phan',      // 29 điện phân
    'lo-thuoc-tim',   // 30 thuốc tím
    'xich'            // 31 chuỗi phản ứng
  ],

  // ngày (số thứ tự) luôn dán sticker; các ngày khác dán rải rác (showMap, js/giao-dien.js)
  luonDan: [1, 2, 5],

  tuDo: 'Free Play — Next Month',     // slot after day 31 (1st of next month)
  tuDoNgan: 'Free Play'               // short label on calendar cell
};

LICH.ngay.forEach((t, i) => { if(DAYS[i]){ DAYS[i].t = t; DAYS[i].tn = LICH.ngan[i]; } });
