/* =====================================================================
   BÀI GIẢNG — giáo sư Hoffmann giảng lý thuyết ở màn kiểu visual novel.
   Màn này hiện LẦN ĐẦU trò mở mỗi ngày, rồi mới vào chơi.
   Sửa chữ ở đây là đủ, không cần đụng file khác.

   Cách sửa:
     • Mỗi ngày là một mảng [ ... ] các câu thoại, đúng thứ tự từ ngày 1 đến ngày 31.
       Bấm chuột / phím cách là sang câu kế. Nên giữ mỗi câu dưới khoảng 200 chữ cái.
     • *chữ*            → tô đậm, gạch dạ quang (dùng cho từ khoá).
     • Mở đầu bằng :)   → giáo sư cười;  mở đầu bằng :(  → giáo sư nghiêm (nhắc an toàn);
       không có gì      → mặt bình thường.
     • Thêm  || ...  ở cuối câu → phần sau || được viết lên BẢNG ĐEN và giữ ở đó tới khi
       một câu sau ghi cái khác. Muốn xuống dòng trên bảng thì ngăn bằng dấu chấm phẩy  ;
     • Muốn có dấu nháy đơn ' bên trong câu thì viết \'.
     • Đừng thêm hay xoá ngày: game có đúng 31 ngày (thêm / bớt câu trong một ngày thì thoải mái).
     • BAI_GIANG_KHO (cuối file): bài giảng riêng khi bật Chế độ khó, chỉ cho những ngày chế độ khó
       có kiến thức mới (tự cân đong theo gam / ml / lít, ion, sơ đồ Lewis, bảng tuần hoàn đầy đủ).
       Ngày không có ở đó thì chế độ khó dùng bài giảng thường. Cùng cách viết như trên.
   ===================================================================== */
'use strict';

const BAI_GIANG = [
  // 1 · Ngày đầu tiên ở tiệm
  [
    ':) Chào trò! Trước khi mở tiệm, ta giảng nhanh một chút. Đừng lo, ta nói ngắn thôi.',
    'Hôm nay ta pha *dung dịch*. Dung dịch là hỗn hợp *đồng nhất* của *chất tan* và *dung môi*. || dung dịch = chất tan + dung môi',
    'Nước là dung môi quen thuộc nhất. Muối ăn, đường là chất tan: tan hết rồi thì trò không còn thấy hạt nào nữa.',
    'Mỗi chất tan được nhiều hay ít khác nhau, gọi là *độ tan*. Chất tan chậm mà không khuấy thì sẽ lắng dưới đáy cốc.',
    '*Khuấy*, *đun nóng* hay *nghiền nhỏ* chất rắn đều giúp nó tan nhanh hơn, vì các hạt chất tan được tiếp xúc với nước nhiều hơn. || khuấy ; đun nóng ; nghiền nhỏ',
    'Ở tiệm ta, mỗi lần nghiêng lọ là đúng *một thìa* chất. Khách hỏi bao nhiêu thìa thì trò nghiêng bấy nhiêu lần. || 1 lần nghiêng = 1 thìa',
    ':) Thế thôi! Giờ xem khách đặt gì nào.',
  ],
  // 2 · Khái niệm mol
  [
    'Nguyên tử, phân tử bé tới mức không ai đếm nổi từng hạt. Nên nhà hoá học đếm theo *mol*.',
    '1 mol là lượng chất chứa *6,022 × 10²³* hạt. Con số khổng lồ này gọi là *số Avogadro*. || 1 mol = 6,022 × 10²³ hạt',
    'Giống như "1 tá" là 12 cái: 1 mol đường có 6,022 × 10²³ phân tử đường, 1 mol nước cũng có ngần ấy phân tử nước.',
    'Khối lượng của 1 mol chất là *khối lượng mol* M, tính bằng gam/mol. Ví dụ M của NaCl = 23 + 35,5 = 58,5 g/mol. || M(NaCl) = 58,5 g/mol',
    'Muốn đổi khối lượng ra số mol thì chia cho M: 5,85 g muối ăn chính là 0,1 mol. || n = m : M',
    ':) Thìa hôm qua chính là 0,1 mol: từ nay mỗi lần nghiêng lọ là đúng 0,1 mol, trò chỉ cần đếm thôi!',
  ],
  // 3 · Nguyên tử hay phân tử?
  [
    '*Nguyên tử* là hạt vô cùng nhỏ, trung hoà về điện. Nó gồm *hạt nhân* mang điện dương và *vỏ electron* mang điện âm.',
    'Hạt nhân chứa *proton* (mang điện dương) và *neutron* (không mang điện). Số proton bằng số electron nên nguyên tử trung hoà. || số p = số e',
    'Các nguyên tử có cùng số proton thuộc cùng một *nguyên tố hoá học*, có kí hiệu riêng: Fe là sắt, Cu là đồng, O là oxi.',
    'Các nguyên tử liên kết với nhau thành *phân tử*, hạt đại diện cho chất. Phân tử oxi gồm 2 nguyên tử O, viết là O₂.',
    '*Đơn chất* tạo nên từ một nguyên tố (O₂, N₂, Fe…). *Hợp chất* tạo nên từ hai nguyên tố trở lên (H₂O, CO₂…). || đơn chất: O₂, N₂, Fe ; hợp chất: H₂O, CO₂',
    'Với kim loại như sắt, đồng, các nguyên tử xếp sát nhau, nên ta coi mỗi *nguyên tử* là hạt đại diện của chất.',
  ],
  // 4 · Hoá trị
  [
    '*Hoá trị* là con số biểu thị khả năng liên kết của nguyên tử nguyên tố này với nguyên tử nguyên tố khác.',
    'Người ta lấy H làm mốc: H có hoá trị I. Còn O luôn có hoá trị II. Hoá trị viết bằng số La Mã: I, II, III… || H: I ; O: II',
    ':) *Quy tắc hoá trị*: trong hợp chất AₓBᵧ, hoá trị của A nhân chỉ số x bằng hoá trị của B nhân chỉ số y. || a · x = b · y',
    'Ví dụ nhôm hoá trị III với oxi hoá trị II: III · x = II · y, chọn x = 2, y = 3, ta được Al₂O₃. || III · 2 = II · 3 → Al₂O₃',
    '*Nhóm nguyên tử* cũng có hoá trị và được coi như một nguyên tố: −OH (I), −NO₃ (I), =SO₄ (II), =CO₃ (II), ≡PO₄ (III).',
    'Vài nguyên tố có nhiều hoá trị: Fe là II hoặc III, S là II, IV hoặc VI, N từ I tới V. Đọc kĩ đề xem câu dùng hoá trị nào nhé!',
  ],
  // 5 · Cân bằng phương trình hoá học
  [
    '*Phản ứng hoá học* là quá trình biến đổi chất này thành chất khác. Chất ban đầu là *chất tham gia*, chất mới sinh ra là *sản phẩm*.',
    'Trong phản ứng chỉ có *liên kết* giữa các nguyên tử thay đổi. Số nguyên tử của mỗi nguyên tố vẫn giữ nguyên.',
    'Vì thế tổng khối lượng các chất tham gia bằng tổng khối lượng các sản phẩm: *định luật bảo toàn khối lượng*. || m(tham gia) = m(sản phẩm)',
    '*Phương trình hoá học* gồm công thức các chất và *hệ số* đứng trước. Hiđro cháy trong oxi: || 2H₂ + O₂ → 2H₂O',
    ':( Cân bằng là thêm *hệ số* cho số nguyên tử hai vế bằng nhau. Tuyệt đối *không sửa chỉ số* trong công thức: H₂O mãi là H₂O!',
    ':) Mẹo: cân nguyên tố xuất hiện ít lần trước, để H và O sau cùng. Và luôn chọn bộ hệ số *nhỏ nhất*.',
  ],
  // 6 · Oxi gặp kim loại và phi kim
  [
    '*Oxi* là chất khí không màu, không mùi, ít tan trong nước, nặng hơn không khí một chút. Nó chiếm khoảng 21% thể tích không khí.',
    'Oxi *duy trì sự cháy*: que đóm còn tàn đỏ đưa vào lọ oxi sẽ bùng cháy sáng.',
    'Kim loại cháy trong oxi tạo oxit. Magie cháy sáng chói: || 2Mg + O₂ —t°→ 2MgO',
    'Sắt cháy toé sáng như pháo hoa, tạo *oxit sắt từ*: || 3Fe + 2O₂ —t°→ Fe₃O₄',
    'Đồng, kẽm, nhôm cũng cháy trong oxi: đồng phủ lớp đen CuO, kẽm và nhôm để lại bột trắng. || 2Cu + O₂ —t°→ 2CuO ; 2Zn + O₂ —t°→ 2ZnO ; 4Al + 3O₂ —t°→ 2Al₂O₃',
    'Phi kim cháy trong oxi cũng tạo oxit: than ra khí CO₂, lưu huỳnh cháy lửa xanh lam ra SO₂, photpho tạo khói trắng P₂O₅. || C + O₂ —t°→ CO₂ ; S + O₂ —t°→ SO₂ ; 4P + 5O₂ —t°→ 2P₂O₅',
    '*Oxit* là hợp chất của hai nguyên tố, trong đó có một nguyên tố là oxi. Nhớ kĩ định nghĩa này nhé, các chương sau dùng hoài!',
  ],
  // 7 · Luyện tập chương 1
  [
    ':) Hết chương 1 rồi! Ta ôn thật nhanh trước bài kiểm tra.',
    'Dung dịch gồm chất tan và dung môi. Khuấy hay đun nóng giúp chất tan nhanh hơn.',
    '1 mol chứa 6,022 × 10²³ hạt. Đổi khối lượng ra số mol thì chia cho khối lượng mol. || n = m : M',
    'Phản ứng chỉ đổi liên kết, không đổi số nguyên tử, nên phương trình phải được cân bằng.',
    'Kim loại hay phi kim cháy trong oxi đều tạo oxit. || 2Mg + O₂ → 2MgO ; C + O₂ → CO₂',
    'Hôm nay có thêm hai kim loại rất mạnh: natri cháy lửa vàng, kali cháy lửa tím hồng, đều ra oxit. || 4Na + O₂ —t°→ 2Na₂O ; 4K + O₂ —t°→ 2K₂O',
    ':) Thế là đủ hành trang rồi. Cố lên!',
  ],
  // 8 · Hiđro — điều chế và tính khử
  [
    '*Hiđro* là chất khí nhẹ nhất trong mọi chất khí: không màu, không mùi, rất ít tan trong nước.',
    'Trong phòng thí nghiệm, ta điều chế hiđro bằng cách cho *kim loại* tác dụng với *axit* như HCl. Sản phẩm là *muối* và khí hiđro. || kim loại + axit → muối + H₂↑ ; Zn + 2HCl → ZnCl₂ + H₂↑',
    'Chỉ kim loại đứng trước H trong *dãy hoạt động hoá học* mới đẩy được hiđro ra khỏi axit: Zn, Fe thì được, Cu thì không. Sắt chỉ cho muối sắt(II). || Fe + 2HCl → FeCl₂ + H₂↑',
    'Hiđro rất ít tan trong nước nên thu được bằng cách *đẩy nước*; nó nhẹ hơn không khí nên cũng thu được bằng bình *úp ngược*.',
    'Khi nung nóng, hiđro lấy oxi của một số oxit kim loại để giải phóng kim loại: CuO đen hoá thành đồng đỏ. Ta nói hiđro có *tính khử*. || CuO + H₂ —t°→ Cu + H₂O ; Fe₂O₃ + 3H₂ —t°→ 2Fe + 3H₂O',
    ':( Hỗn hợp hiđro và oxi gặp lửa sẽ *nổ* mạnh. Vì vậy phải thử độ tinh khiết của hiđro trước khi đốt.',
    'Axit sunfuric loãng cũng được: kẽm, magie, nhôm đều tan trong H₂SO₄ loãng, cho muối sunfat. || Zn + H₂SO₄ → ZnSO₄ + H₂↑ ; 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂↑',
    ':) Hôm nay kệ không có bình H₂: muốn khử oxit, trò hứng H₂ vào bình trước, rồi đổ bình vào cốc khô có oxit và đun. Khí không hứng là bay mất đấy!',
  ],
  // 9 · Oxi — điều chế và sự cháy
  [
    '*Oxi* là chất khí không màu, không mùi, hơi nặng hơn không khí, ít tan trong nước. Nó *duy trì sự cháy*: que đóm còn tàn đỏ gặp oxi là bùng cháy.',
    'Trong phòng thí nghiệm, ta điều chế oxi bằng cách *đun nóng* những chất giàu oxi mà dễ bị phân huỷ, như thuốc tím. Đun chất rắn *khô* — hoà vào nước rồi thì đun mãi cũng không ra oxi. || 2KMnO₄ —t°→ K₂MnO₄ + MnO₂ + O₂↑',
    'Kali clorat KClO₃ cũng cho oxi khi đun, nhanh hơn hẳn nếu trộn thêm một ít MnO₂. MnO₂ không mất đi: nó là *chất xúc tác*. || 2KClO₃ —t°, MnO₂→ 2KCl + 3O₂↑',
    'Phản ứng một chất sinh ra hai hay nhiều chất mới gọi là *phản ứng phân huỷ*.',
    'Oxi ít tan trong nước nên thu bằng cách *đẩy nước*; nặng hơn không khí nên cũng thu được bằng bình *để ngửa*.',
    'Nhiều chất cháy trong oxi mạnh hơn hẳn trong không khí: lưu huỳnh cho ngọn lửa xanh, sắt cháy sáng bắn tia lửa. || S + O₂ —t°→ SO₂ ; 3Fe + 2O₂ —t°→ Fe₃O₄',
    ':) Hôm nay kệ không có bình O₂: muốn đốt thì trò phải tự làm ra oxi trước đã!',
  ],
  // 10 · Lọ khí nào? — Thám tử que đóm
  [
    'Khí oxi, khí hiđro, khí cacbonic đều *không màu*. Nhìn bằng mắt thì chịu, phải *thử* bằng thí nghiệm mới biết lọ nào là khí nào.',
    'Oxi *duy trì sự cháy*: que đóm còn tàn đỏ đưa vào lọ oxi thì *bùng cháy*; que đóm đang cháy thì cháy sáng chói hơn.',
    'Hiđro *cháy được*: đưa que đóm đang cháy lại gần miệng lọ, khí cháy với ngọn lửa *xanh mờ* và nổ "bụp" nhỏ. || 2H₂ + O₂ —t°→ 2H₂O',
    'Khí cacbonic CO₂ và khí sunfurơ SO₂ không cháy, cũng không duy trì sự cháy: que đóm đưa vào là *tắt*.',
    'Dẫn CO₂ vào *nước vôi trong* thì nước vôi *vẩn đục*, vì sinh ra CaCO₃ không tan. SO₂ cũng làm đục nước vôi như vậy. || CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O',
    ':) Mỗi cách thử chỉ "bắt" được vài khí. Thử đủ các cách rồi hãy dán nhãn — thám tử giỏi không đoán mò!',
  ],
  // 11 · Nitơ — khí trơ mà quý
  [
    '*Nitơ* chiếm khoảng 78% thể tích không khí. Nó là khí không màu, không mùi và không duy trì sự cháy.',
    'Hai nguyên tử N trong phân tử N₂ liên kết với nhau rất bền, nên ở nhiệt độ thường nitơ gần như trơ.',
    'Ở nhiệt độ cao, áp suất cao và có chất xúc tác, nitơ kết hợp với hiđro tạo *amoniac*. || N₂ + 3H₂ ⇌ 2NH₃',
    'Mũi tên hai chiều ⇌ nghĩa là phản ứng *thuận nghịch*: xảy ra theo cả hai chiều cùng lúc.',
    'Amoniac là khí mùi khai, tan rất nhiều trong nước. Dung dịch của nó có tính bazơ yếu, làm quỳ tím hoá xanh.',
    'NH₃ gặp axit tạo *muối amoni*, chính là các loại phân đạm. Gặp khí HCl, nó còn tạo khói trắng NH₄Cl. || NH₃ + HCl → NH₄Cl ; NH₃ + HNO₃ → NH₄NO₃ ; 2NH₃ + H₂SO₄ → (NH₄)₂SO₄',
    'Ngược lại, muối amoni gặp kiềm thì nhả NH₃ ra: ngửi thấy mùi khai là biết có muối amoni. Nung nóng, NH₃ còn khử được CuO như hiđro. || NH₄Cl + NaOH → NaCl + NH₃↑ + H₂O ; 2NH₃ + 3CuO —t°→ 3Cu + N₂ + 3H₂O',
    ':) Axit nitric HNO₃ cũng là hợp chất của nitơ: nó hoà tan oxit bazơ thành muối *nitrat*, như phân canxi nitrat. || CaO + 2HNO₃ → Ca(NO₃)₂ + H₂O',
  ],
  // 12 · Halogen — khí clo vàng lục
  [
    '*Halogen* là nhóm VIIA gồm F, Cl, Br, I. Tên này có nghĩa là "sinh ra muối".',
    '*Clo* là chất khí màu vàng lục, mùi hắc và *rất độc*. || Cl₂',
    ':( Làm việc với clo thì phải bật *tủ hút* và tránh hít phải khí!',
    'Clo tác dụng với hầu hết kim loại, tạo muối clorua: natri, magie, kẽm, sắt, đồng đều cháy được trong clo. || 2Na + Cl₂ —t°→ 2NaCl ; Cu + Cl₂ —t°→ CuCl₂ ; 2Fe + 3Cl₂ —t°→ 2FeCl₃',
    'Clo tác dụng với hiđro khi đốt nóng hoặc có ánh sáng, tạo khí hiđro clorua. Khí này tan vào nước thành axit clohiđric. || H₂ + Cl₂ —t°→ 2HCl',
    ':) Clo còn tan một phần trong nước, tạo nước clo có tính tẩy màu, dùng khử trùng nước máy. Sục clo vào nước vôi thì ra *clorua vôi* để tẩy trùng. || Cl₂ + Ca(OH)₂ → CaOCl₂ + H₂O',
  ],
  // 13 · Đi thực tế 1 — chuyến đi tự giảng (js/tham-quan.js), không có bài giảng trước
  null,
  // 14 · Luyện tập chương 2
  [
    ':) Ôn chương 2 nào: hiđro, nước, axit và bazơ.',
    'Điều chế hiđro: kim loại đứng trước H tác dụng với axit, cho muối và khí H₂. || Zn + 2HCl → ZnCl₂ + H₂↑',
    'Hiđro khử được oxit kim loại khi nung nóng: CuO đen hoá thành Cu đỏ. || CuO + H₂ —t°→ Cu + H₂O',
    'Oxit bazơ gặp nước ra bazơ, oxit axit gặp nước ra axit. || CaO + H₂O → Ca(OH)₂ ; P₂O₅ + 3H₂O → 2H₃PO₄',
    'Oxit bazơ còn tan trong axit, cho muối và nước. CuO tan trong HCl cho dung dịch màu xanh. || CuO + 2HCl → CuCl₂ + H₂O',
    'Đừng quên điều chế oxi từ thuốc tím và tổng hợp amoniac từ nitơ, hiđro. || 2KMnO₄ —t°→ K₂MnO₄ + MnO₂ + O₂↑ ; N₂ + 3H₂ ⇌ 2NH₃',
    'Quỳ tím: axit hoá đỏ, bazơ hoá xanh. Thử quỳ để kiểm tra sản phẩm là một thói quen tốt.',
  ],
  // 15 · Tính chất của axit
  [
    'Phân tử axit nào cũng có H và gốc axit, nên các axit có những *tính chất hoá học chung*.',
    'Thứ nhất, axit làm quỳ tím hoá đỏ.',
    'Thứ hai, axit tác dụng với kim loại đứng trước H, cho muối và khí hiđro. || Fe + H₂SO₄ → FeSO₄ + H₂↑',
    'Thứ ba, axit tác dụng với oxit bazơ, cho muối và nước. Gỉ sắt Fe₂O₃ tan trong axit thành muối sắt(III). || CuO + H₂SO₄ → CuSO₄ + H₂O ; Fe₂O₃ + 6HCl → 2FeCl₃ + 3H₂O',
    'Thứ tư, axit tác dụng với bazơ, cho muối và nước. Đó là phản ứng trung hoà, ta học kĩ ở ngày 18.',
    ':( Quy tắc vàng khi pha loãng axit sunfuric: rót *từ từ axit vào nước*, không bao giờ làm ngược lại, kẻo nước sôi bùng làm axit bắn ra ngoài!',
  ],
  // 16 · Tính chất của bazơ
  [
    'Bazơ chia làm hai loại: *bazơ tan*, còn gọi là *kiềm* (NaOH, KOH, Ca(OH)₂, Ba(OH)₂), và *bazơ không tan* (Cu(OH)₂, Fe(OH)₃…).',
    'Dung dịch kiềm làm quỳ tím hoá xanh, và làm *phenolphtalein* không màu hoá *hồng*.',
    'Dung dịch kiềm tác dụng với dung dịch muối có thể tạo bazơ không tan. Cu(OH)₂ kết tủa màu xanh lam: || CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
    'Còn Fe(OH)₃ kết tủa màu *nâu đỏ*. || FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl',
    'Bazơ không tan bị nhiệt *phân huỷ* thành oxit và nước: lọc lấy kết tủa ra rồi nung *khô*. || Cu(OH)₂ —t°→ CuO + H₂O',
    ':) Kiềm còn tác dụng với oxit axit: thổi CO₂ vào nước vôi trong là vẩn đục ngay. Bazơ gặp axit thì trung hoà, ta học ở ngày 18. || CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O ; CO₂ + 2NaOH → Na₂CO₃ + H₂O',
  ],
  // 17 · Phân loại chất
  [
    'Hôm nay ta xếp các hợp chất vô cơ vào bốn "họ": *oxit, axit, bazơ, muối*.',
    '*Oxit*: hai nguyên tố, trong đó có oxi. Ví dụ CaO, CO₂, Fe₂O₃. || oxit = nguyên tố + O',
    '*Axit*: H liên kết với gốc axit, như HCl, H₂SO₄. *Bazơ*: kim loại liên kết với nhóm OH, như NaOH, Cu(OH)₂. || axit = H + gốc axit ; bazơ = kim loại + OH',
    '*Muối*: kim loại liên kết với gốc axit. Ví dụ NaCl, CuSO₄, Na₂CO₃. || muối = kim loại + gốc axit',
    ':( Cẩn thận với chữ H! NaHCO₃ có H nhưng bắt đầu bằng kim loại Na, nên nó vẫn là *muối*, gọi là muối axit.',
    ':) Nhìn đầu và đuôi công thức là đoán được họ ngay!',
  ],
  // 18 · Muối (1) — con của axit và bazơ
  [
    'Khi axit gặp bazơ, H của axit kết hợp với OH của bazơ thành nước. Đó là *phản ứng trung hoà*. || axit + bazơ → muối + nước',
    'Phần còn lại, kim loại của bazơ ghép với gốc axit, chính là *muối*. || HCl + NaOH → NaCl + H₂O',
    'Tên muối = tên kim loại + tên gốc axit: NaCl là natri clorua, K₂SO₄ là kali sunfat, NaNO₃ là natri nitrat.',
    'Trộn đúng tỉ lệ thì dung dịch thu được trung tính, quỳ tím không đổi màu. Dư axit thì quỳ hoá đỏ, dư bazơ thì quỳ hoá xanh.',
    ':) Muối ăn trong bếp nhà trò cũng có thể làm ra từ một axit và một bazơ đấy!',
  ],
  // 19 · Muối (2) — trao đổi và kết tủa
  [
    '*Phản ứng trao đổi* là phản ứng trong đó hai hợp chất trao đổi với nhau thành phần cấu tạo, tạo ra hai hợp chất mới. || AB + CD → AD + CB',
    'Hai dung dịch muối có thể trao đổi với nhau: AgNO₃ gặp NaCl tạo kết tủa trắng AgCl. || AgNO₃ + NaCl → AgCl↓ + NaNO₃',
    ':( Nhớ điều kiện: phản ứng trao đổi trong dung dịch chỉ xảy ra khi sản phẩm có *chất kết tủa*, *chất khí* hoặc *nước*.',
    'Một ví dụ nữa, cũng kết tủa trắng: || BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl',
    'Gốc cacbonat cũng hay kết tủa: Na₂CO₃ gặp CaCl₂ hay BaCl₂ đều cho kết tủa trắng. || Na₂CO₃ + CaCl₂ → CaCO₃↓ + 2NaCl',
    'Muốn biết chất nào kết tủa thì tra *bảng tính tan*: AgCl, BaSO₄, CaCO₃… là những chất không tan.',
    ':) Lọc lấy kết tủa xong, nước lọc vẫn còn muối tan bên trong. Đừng bỏ phí!',
  ],
  // 20 · Axit hay bazơ? — Thám tử quỳ tím
  [
    '*Axit* là hợp chất có một hay nhiều nguyên tử H liên kết với *gốc axit*. Ví dụ: HCl, H₂SO₄, HNO₃.',
    '*Bazơ* là hợp chất có nguyên tử kim loại liên kết với một hay nhiều nhóm *hiđroxit* (−OH). Ví dụ: NaOH, Ca(OH)₂.',
    '*Quỳ tím* là chất chỉ thị màu: axit làm quỳ hoá *đỏ*, dung dịch bazơ làm quỳ hoá *xanh*, chất trung tính giữ nguyên màu tím. || axit → đỏ ; bazơ → xanh ; trung tính → tím',
    'Phân biệt hai axit thì dùng thuốc thử tạo kết tủa: BaCl₂ cho kết tủa trắng với gốc =SO₄, AgNO₃ cho kết tủa trắng với gốc −Cl. || BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl ; AgNO₃ + HCl → AgCl↓ + HNO₃',
    'Na₂CO₃ gặp axit thì sủi bọt khí CO₂. || Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑',
    ':) Nhớ ghi lại hiện tượng của từng mẫu. Thám tử giỏi là thám tử ghi chép cẩn thận!',
  ],
  // 21 · Luyện tập chương 3
  [
    ':) Ôn chương 3: axit, bazơ và muối.',
    'Axit tác dụng với kim loại cho muối và H₂; tác dụng với oxit bazơ cho muối và nước.',
    'Axit tác dụng với bazơ cho muối và nước. Nhớ H₂SO₄ cần gấp đôi NaOH! || H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O',
    'Kiềm tác dụng với muối có thể tạo bazơ không tan: Cu(OH)₂ xanh lam. || CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
    'Muối tác dụng với muối khi tạo được kết tủa: AgCl, BaSO₄ đều màu trắng.',
    ':) Đọc kĩ đơn, viết phương trình trong đầu, rồi mới rót nhé!',
  ],
  // 22 · Kim loại kiềm — natri và kali
  [
    ':) Hôm nay ta gặp họ *kim loại kiềm*: natri Na và kali K. Nguyên tử của chúng chỉ có *1 electron* ở lớp ngoài cùng, rất dễ nhường đi, nên đều có *hoá trị I*. || Na, K: hoá trị I',
    'Chúng mềm đến mức cắt được bằng dao, sáng bóng khi mới cắt, nhẹ nên nổi trên nước. Để ngoài không khí thì mờ đi rất nhanh, nên phải *ngâm trong dầu hoả*.',
    ':( Tuyệt đối không cầm tay, không bỏ cả mẩu to vào nước. Chỉ lấy mẩu nhỏ bằng hạt đỗ, và nhớ đeo kính bảo hộ.',
    'Gặp nước, kim loại kiềm phản ứng mạnh, toả nhiệt: tạo *bazơ tan* (làm quỳ tím hoá xanh) và khí *hiđro*. Kali còn dữ dội hơn natri. || 2Na + 2H₂O → 2NaOH + H₂↑ ; 2K + 2H₂O → 2KOH + H₂↑',
    'Đốt trong lọ oxi, natri cháy lửa vàng, kali cháy lửa tím hồng, tạo *oxit*. Oxit kim loại kiềm gặp nước cũng cho bazơ. || 4Na + O₂ —t°→ 2Na₂O ; Na₂O + H₂O → 2NaOH',
    ':) Đốt trong khí clo thì ra *muối*. Nạp Cl₂ vào lọ khí, đặt kim loại lên muôi đốt, hơ qua đèn cồn rồi đưa vào lọ. || 2Na + Cl₂ —t°→ 2NaCl ; 2K + Cl₂ —t°→ 2KCl',
  ],
  // 23 · Kim loại kiềm thổ — magie, canxi, bari
  [
    ':) Họ *kim loại kiềm thổ* gồm magie Mg, canxi Ca, bari Ba. Nguyên tử có *2 electron* lớp ngoài, nên *hoá trị II*. Chúng cứng hơn và bớt nóng nảy hơn họ kiềm. || Mg, Ca, Ba: hoá trị II',
    'Magie cháy trong oxi với ánh sáng trắng chói loá, để lại bột trắng *magie oxit*. Magie cũng tan trong axit loãng, giải phóng khí hiđro. || 2Mg + O₂ —t°→ 2MgO ; Mg + H₂SO₄ → MgSO₄ + H₂↑',
    ':( Đừng nhìn thẳng vào ánh lửa magie quá lâu, mắt sẽ nhức. Giữ lọ khí xa mặt và đeo kính bảo hộ.',
    'Canxi có trong *vôi sống* CaO. Cho vôi sống vào nước thì toả nhiều nhiệt, gọi là *tôi vôi*, tạo nước vôi trong Ca(OH)₂. || CaO + H₂O → Ca(OH)₂',
    '*Bari hiđroxit* Ba(OH)₂ là bazơ tan (kiềm) của bari. Gặp axit sunfuric thì kết tủa trắng BaSO₄, nước lọc chỉ còn là nước; gặp HCl thì trung hoà thành muối bari clorua. || Ba(OH)₂ + H₂SO₄ → BaSO₄↓ + 2H₂O ; Ba(OH)₂ + 2HCl → BaCl₂ + 2H₂O',
    ':) Kiềm (nước vôi, Ba(OH)₂) còn kéo được magie ra khỏi muối thành kết tủa trắng Mg(OH)₂. Kết tủa nào cũng lọc ra đĩa là được hàng sạch. || MgCl₂ + Ca(OH)₂ → Mg(OH)₂↓ + CaCl₂',
  ],
  // 24 · Bảng tuần hoàn — bản đồ nguyên tố
  [
    '*Bảng tuần hoàn* xếp các nguyên tố theo chiều tăng dần *điện tích hạt nhân*, tức số hiệu nguyên tử Z.',
    'Mỗi ô cho biết số hiệu nguyên tử, kí hiệu, tên và nguyên tử khối. Số hiệu nguyên tử bằng số proton và bằng số electron. || Z = số p = số e',
    '*Chu kì* là hàng ngang: các nguyên tố cùng chu kì có cùng *số lớp electron*. Số thứ tự chu kì bằng số lớp. || chu kì = số lớp e',
    '*Nhóm* là cột dọc: nguyên tố nhóm A có số electron lớp ngoài cùng bằng số thứ tự nhóm, nên tính chất giống nhau. || nhóm A = số e lớp ngoài cùng',
    'Trong một chu kì, đi từ trái sang phải: tính kim loại giảm, tính phi kim tăng, nguyên tử nhỏ dần.',
    'Trong một nhóm A, đi từ trên xuống dưới: tính kim loại tăng, nguyên tử to dần.',
  ],
  // 25 · Nhôm — kim loại quốc dân
  [
    '*Nhôm* là kim loại nhẹ, màu trắng bạc, dẫn điện và dẫn nhiệt tốt. Người ta dùng nó làm dây điện, nồi niêu, thân máy bay.',
    'Nhôm có hoá trị III nên phương trình hay có hệ số "lẻ". Nhôm tác dụng với axit: || 2Al + 6HCl → 2AlCl₃ + 3H₂↑',
    'Nhôm đứng trước sắt và đồng trong dãy hoạt động, nên đẩy được chúng ra khỏi dung dịch muối. || 2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu ; 2Al + 3FeSO₄ → Al₂(SO₄)₃ + 3Fe',
    'Để ngoài không khí, nhôm được phủ một lớp *nhôm oxit* Al₂O₃ mỏng mà bền, bảo vệ nhôm không bị ăn mòn tiếp. || 4Al + 3O₂ → 2Al₂O₃',
    'Kiềm gặp muối nhôm cho kết tủa keo trắng Al(OH)₃; nung nó thì ra nhôm oxit. || AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl ; 2Al(OH)₃ —t°→ Al₂O₃ + 3H₂O',
    ':) Nhôm và Al(OH)₃ còn tan được trong dung dịch kiềm, một tính chất đặc biệt mà sắt không có. || 2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑ ; Al(OH)₃ + NaOH → NaAlO₂ + 2H₂O',
  ],
  // 26 · Sắt — hoá trị II và III
  [
    '*Sắt* là kim loại màu trắng xám, có *tính nhiễm từ*: bị nam châm hút.',
    'Sắt có hai hoá trị là *II* và *III*. Chất phản ứng với nó quyết định sắt lên hoá trị nào. || Fe(II) ; Fe(III)',
    'Với axit HCl hay H₂SO₄ loãng, sắt chỉ lên hoá trị II. || Fe + 2HCl → FeCl₂ + H₂↑',
    'Với khí clo, một chất oxi hoá mạnh, sắt lên hẳn hoá trị III. || 2Fe + 3Cl₂ —t°→ 2FeCl₃',
    'Cháy trong oxi, sắt cho oxit sắt từ Fe₃O₄, trong đó có cả sắt(II) lẫn sắt(III).',
    'Sắt hoạt động mạnh hơn đồng nên đẩy được đồng ra khỏi dung dịch muối. || Fe + CuSO₄ → FeSO₄ + Cu',
    'Muối sắt gặp kiềm cho hai màu kết tủa: sắt(II) trắng xanh, sắt(III) nâu đỏ. Nung Fe(OH)₃ thì ra gỉ sắt Fe₂O₃. || FeCl₂ + 2NaOH → Fe(OH)₂↓ + 2NaCl ; 2Fe(OH)₃ —t°→ Fe₂O₃ + 3H₂O',
  ],
  // 27 · Đi thực tế 2 — chuyến đi tự giảng (js/tham-quan.js), không có bài giảng trước
  null,
  // 28 · Luyện tập lớn — Lễ hội hoá học
  [
    ':) Hôm nay là ngày lớn! Ta ôn thật nhanh cả chặng đường nhé.',
    'Chương 1: dung dịch, mol, hoá trị, cân bằng phương trình và oxi.',
    'Chương 2: hiđro khử oxit, điều chế hiđro, nước, quỳ tím.',
    'Chương 3: axit, bazơ, muối; phản ứng trung hoà và phản ứng trao đổi tạo kết tủa.',
    'Chương 4: nhôm, sắt, bảng tuần hoàn, clo, nitơ và cacbon.',
    'Mỗi đơn hôm nay đều quen cả. Hỏi xem chất cần làm thuộc họ nào, rồi chọn phản ứng đưa nó tới đó. Ví dụ làm Na₂CO₃: || CO₂ + 2NaOH → Na₂CO₃ + H₂O',
  ],
  // 29 · Điện phân — tách chất bằng điện
  [
    '*Điện phân* là dùng dòng điện một chiều để gây ra phản ứng hoá học không tự xảy ra.',
    'Dòng điện đi vào dung dịch qua hai điện cực: *cực âm* và *cực dương*. || cực âm (−) ; cực dương (+)',
    'Điện phân nước (có pha thêm chút chất để nước dẫn điện): khí H₂ thoát ra ở cực âm, khí O₂ ở cực dương. || 2H₂O —đp→ 2H₂↑ + O₂↑',
    'Thể tích H₂ thu được gấp đôi O₂, đúng bằng tỉ lệ hệ số 2 : 1 trong phương trình!',
    'Điện phân dung dịch CuCl₂ thì đồng bám vào cực âm, khí clo thoát ra ở cực dương. || CuCl₂ —đp→ Cu + Cl₂↑',
    'Điện phân dung dịch CuSO₄ thì đồng bám cực âm, còn lại axit H₂SO₄. Điện phân nước muối có màng ngăn thì ra xút NaOH. || 2CuSO₄ + 2H₂O —đp→ 2Cu + O₂↑ + 2H₂SO₄ ; 2NaCl + 2H₂O —đp→ 2NaOH + H₂↑ + Cl₂↑',
    'Điện phân có *thứ tự*: Cu²⁺ bị khử ở cực âm trước nước, Cl⁻ bị oxi hoá ở cực dương trước nước. Nên chất tan bị điện phân *hết* trước, rồi mới tới nước. Hết chất tan thì nước gần như không dẫn điện nữa. || chất tan trước ; nước sau',
    ':) Công nghiệp dùng điện phân để sản xuất nhôm, natri, clo, xút và để mạ kim loại.',
  ],
  // 30 · Thuốc tím — nhà máy oxi tí hon
  [
    '*Thuốc tím* KMnO₄ là chất rắn màu tím đen, tan trong nước cho dung dịch màu tím, thường dùng để sát trùng.',
    'Khi đun nóng, KMnO₄ bị *phân huỷ* và giải phóng khí oxi. Đây là cách điều chế oxi trong phòng thí nghiệm. || 2KMnO₄ —t°→ K₂MnO₄ + MnO₂ + O₂↑',
    '*Phản ứng phân huỷ*: một chất sinh ra hai hay nhiều chất mới. Ngược lại, *phản ứng hoá hợp* tạo một chất mới từ hai hay nhiều chất. || phân huỷ: A → B + C ; hoá hợp: A + B → C',
    'Oxi nặng hơn không khí nên thu bằng bình đặt *ngửa*. Oxi ít tan trong nước nên cũng thu được bằng cách đẩy nước.',
    'Bã còn lại sau khi nung gồm K₂MnO₄ tan và MnO₂ không tan: hoà nước rồi lọc là tách được MnO₂, đem làm xúc tác cho KClO₃. || 2KClO₃ —t°, MnO₂→ 2KCl + 3O₂↑',
    ':) Thử lọ đầy oxi chưa: đưa que đóm còn tàn đỏ vào miệng lọ, que bùng cháy là đầy. Rồi đốt đồng trong đó; CuO đen tan trong axit thành dung dịch xanh. || 2Cu + O₂ —t°→ 2CuO ; CuO + H₂SO₄ → CuSO₄ + H₂O',
  ],
  // 31 · Chuỗi phản ứng — Nối mắt xích
  [
    ':) Ngày cuối rồi! *Chuỗi phản ứng* là các phản ứng nối tiếp nhau: sản phẩm của bước trước là chất tham gia của bước sau.',
    'Ví dụ một chuỗi quen thuộc của đồng: || Cu → CuO → CuCl₂ → Cu(OH)₂ → CuO',
    'Từng bước một: đốt đồng trong oxi, hoà oxit vào axit, thêm kiềm cho kết tủa, rồi nung kết tủa. || kim loại → oxit → muối → bazơ → oxit',
    'Cách giải: nhìn chất ở hai đầu mỗi mũi tên, tự hỏi "chất này thuộc họ nào, phản ứng nào đưa nó sang họ kia?".',
    'Chiều ngược lại, từ oxit kim loại về kim loại thì cần chất khử như H₂ hay C. || CuO + H₂ —t°→ Cu + H₂O',
    ':) Trò đã đi hết 31 ngày rồi. Ta tin trò làm được!',
  ],
];

/* Bài giảng chế độ khó: số bên trái là ngày (1 → 31). Ngày minigame chỉ ghi ở đây khi minigame đó có bài khó riêng
   (ngày 3 tạo ion, ngày 4 sơ đồ Lewis, ngày 24 bảng tuần hoàn đầy đủ) — khoi-dong.js kiểm tra. */
const BAI_GIANG_KHO = {
  // 2 · Khái niệm mol — từ đây phiếu ghi gam / lít
  2: [
    ':) Chế độ khó! Từ giờ phiếu hàng ghi *gam* (chất rắn) hay *lít* (chất khí) chứ không ghi số mol. Lọ cũng không tự rót 0,1 mol nữa: trò tự *cân*, tự *đong*.',
    'Cầu nối giữa gam và mol là *khối lượng mol* M: cộng nguyên tử khối của mọi nguyên tử trong công thức. || M(NaCl) = 23 + 35,5 = 58,5 g/mol',
    'Chỉ số cho biết có mấy nguyên tử, nên nhân trước rồi mới cộng. Đường saccarozơ: || M(C₁₂H₂₂O₁₁) = 12·12 + 22·1 + 11·16 = 342 g/mol',
    'Có ngoặc thì nhân cả nhóm trong ngoặc: Ca(OH)₂ có 1 Ca, 2 O và 2 H. || M(Ca(OH)₂) = 40 + 2·(16 + 1) = 74 g/mol',
    'Ba đại lượng m, n, M luôn đi cùng nhau: biết hai là ra cái thứ ba. || n = m : M ; m = n · M',
    'Ví dụ: 34,2 g đường là 34,2 : 342 = 0,1 mol. Còn 0,3 mol muối ăn nặng 0,3 · 58,5 = 17,55 g. || 34,2 g đường = 0,1 mol ; 0,3 mol NaCl = 17,55 g',
    ':) Hôm nay khách đặt đúng chất có sẵn trên kệ, nên chỉ cần cân đúng số gam trên phiếu. Bảng nguyên tử khối nằm ở nút *Công thức* trên thanh trên cùng. Lệch dưới 5% là khách vẫn nhận.',
  ],
  // 3 · Tạo ion
  3: [
    'Chế độ khó: hôm nay ta nhìn kĩ *vỏ electron*. Electron xếp thành từng *lớp* quanh hạt nhân: lớp thứ nhất chứa tối đa 2 electron, lớp thứ hai tối đa 8. || lớp 1: tối đa 2 e ; lớp 2: tối đa 8 e',
    'Ví dụ natri có 11 electron: lớp 1 có 2, lớp 2 có 8, lớp ngoài cùng chỉ còn 1. || Na (11 e): 2, 8, 1',
    'Electron lớp trong bị hạt nhân giữ rất chặt. Chỉ *electron lớp ngoài cùng* mới nhường đi hay nhận thêm được.',
    'Các *khí hiếm* như Ne, Ar rất bền vì lớp ngoài cùng đã đủ 8 electron (He chỉ có một lớp, đủ 2). Nguyên tử khác đều "muốn" giống chúng. || bền như khí hiếm: lớp ngoài đủ 8 e (He: 2 e)',
    '*Kim loại* có 1, 2 hoặc 3 electron lớp ngoài thì *nhường* hết. Mất electron mang điện âm, nguyên tử thành *ion dương*. || Na → Na⁺ + 1e ; Mg → Mg²⁺ + 2e',
    '*Phi kim* có 5, 6 hoặc 7 electron lớp ngoài thì *nhận* thêm cho đủ 8, thành *ion âm*. || Cl + 1e → Cl⁻ ; O + 2e → O²⁻',
    'Điện tích của ion bằng số electron đã nhường hay nhận: Al có 3 electron lớp ngoài nên thành Al³⁺; N có 5 nên nhận thêm 3, thành N³⁻. || Al³⁺ ; N³⁻',
    ':) Trên màn chơi: bấm hay kéo chấm lớp ngoài ra xa để *nhường*; bấm hay kéo electron tự do vào nguyên tử để *nhận*. Đề không nói làm gì, trò tự xét rồi bấm Kiểm tra!',
  ],
  // 4 · Sơ đồ Lewis và liên kết
  4: [
    'Chế độ khó: hôm nay ta xem các nguyên tử *liên kết* với nhau ra sao, bằng *sơ đồ Lewis*: quanh kí hiệu nguyên tố là các chấm, mỗi chấm là một electron lớp ngoài cùng. || sơ đồ Lewis: mỗi chấm = 1 e lớp ngoài',
    'Như bài tạo ion: nguyên tử nào cũng muốn có 8 electron lớp ngoài như khí hiếm, riêng H chỉ cần 2 như He.',
    'Hai *phi kim* không ai chịu nhường, nên *góp chung*: mỗi bên góp một electron thành một *cặp electron dùng chung*. Đó là *liên kết cộng hoá trị*, vẽ bằng một gạch. || H − Cl ; H − O − H',
    ':) Thì ra *hoá trị* chính là số cặp electron dùng chung! H hoá trị I nên có một gạch, O hoá trị II nên có hai gạch.',
    'Góp chung hai cặp là *liên kết đôi*, ba cặp là *liên kết ba*. N₂ có liên kết ba nên rất bền. || O = C = O ; N ≡ N',
    '*Kim loại* gặp phi kim thì *nhường hẳn* electron: kim loại thành ion dương, phi kim thành ion âm, hai ion trái dấu hút nhau. Đó là *liên kết ion*. || Na⁺ Cl⁻ ; Mg²⁺ O²⁻',
    'Số nguyên tử mỗi loại do số electron quyết định: Mg nhường 2 mà mỗi Cl chỉ nhận 1, nên cần 2 Cl. || MgCl₂ = Mg²⁺ + 2Cl⁻',
    ':) Trên màn chơi: hai phi kim thì kéo nối hai chấm đứng một mình (có quầng vàng); có kim loại thì kéo electron của kim loại thả sang phi kim. Đề chỉ ghi tên chất, trò tự tính cần mấy nguyên tử nhé!',
  ],
  // 6 · Chất khí và tính theo phương trình
  6: [
    'Chế độ khó: hôm nay có *chất khí*. Khí nhẹ tênh, khó cân, nên người ta đo khí bằng *thể tích*, tính bằng lít.',
    'Ở cùng nhiệt độ và áp suất, 1 mol khí nào cũng chiếm thể tích như nhau. Ở *điều kiện chuẩn* (đkc: 25 °C, 1 bar), thể tích đó là *24,79 lít*. || 1 mol khí (đkc) = 24,79 lít ; V = n · 24,79',
    'Vậy 0,1 mol O₂ chiếm 2,479 lít, 0,1 mol CO₂ cũng 2,479 lít, dù CO₂ nặng hơn nhiều. || 0,1 mol O₂ = 0,1 mol CO₂ = 2,479 lít',
    'Bí quyết *tính theo phương trình*: hệ số chính là tỉ lệ số mol các chất. || 2Mg + O₂ —t°→ 2MgO ; 2 mol : 1 mol : 2 mol',
    'Khách đặt 8 g MgO. M(MgO) = 40 nên đó là 0,2 mol. Theo hệ số, cần 0,2 mol Mg và 0,1 mol O₂. || 8 g MgO = 0,2 mol ; Mg: 0,2 · 24 = 4,8 g ; O₂: 0,1 · 24,79 = 2,479 lít',
    'Tóm lại ba bước: đổi lượng khách cần ra mol, nhìn hệ số suy ra mol từng chất phải lấy, rồi đổi ra gam (chất rắn) hay lít (chất khí). || ra mol → nhìn hệ số → ra gam / lít',
    ':( Lấy dư một chất thì phần dư nằm lại, lẫn vào hàng. Tính cho *vừa đủ* nhé!',
  ],
  // 8 · Dung dịch axit và nồng độ mol (điều chế H₂ bằng axit)
  8: [
    'Chế độ khó: axit HCl trên kệ là *dung dịch*, không cân được. Trò phải đong bằng *ống đong*, tính bằng ml.',
    'Nhãn lọ ghi *nồng độ mol* Cₘ: số mol chất tan trong 1 lít dung dịch, đơn vị mol/l, viết tắt là M. || Cₘ = n : V',
    'Lọ HCl hôm nay ghi *2M*: mỗi lít dung dịch có 2 mol HCl. Muốn lấy n mol thì đong V = n : Cₘ lít. || V = n : Cₘ',
    ':( Nhớ đổi lít ra ml: 1 lít = 1000 ml. 0,2 mol HCl cần 0,2 : 2 = 0,1 lít, tức là 100 ml. || 0,2 mol HCl = 0,1 lít = 100 ml (dd 2M)',
    'Ví dụ khách đặt 2,479 lít H₂, tức 0,1 mol: cần 0,1 mol Zn và 0,2 mol HCl. || Zn + 2HCl → ZnCl₂ + H₂↑ ; Zn: 0,1 · 65 = 6,5 g ; HCl: 0,2 mol = 100 ml',
    ':) Nút *Công thức* trên thanh trên cùng có ghi nồng độ của từng lọ dung dịch hôm nay.',
  ],
  // 12 · Brom gặp SO₂ — điều chế dung dịch HBr tinh khiết
  12: [
    'Chế độ khó có thêm ba lọ: *nước brom* Br₂ 0,2M (vàng nâu), bình khí *SO₂* và dung dịch *Ba(OH)₂* 0,2M. Nhớ bật *tủ hút*: SO₂ và clo đều độc.',
    'Sục SO₂ vào nước brom thì màu vàng nâu nhạt dần rồi mất hẳn: SO₂ đã khử brom thành axit bromhiđric HBr. || Br₂ + SO₂ + 2H₂O → 2HBr + H₂SO₄',
    'Nhưng trong cốc còn lẫn H₂SO₄! Thêm Ba(OH)₂ *vừa đủ* để kéo gốc sunfat thành kết tủa BaSO₄, lọc bỏ là chỉ còn HBr. || H₂SO₄ + Ba(OH)₂ → BaSO₄↓ + 2H₂O',
    'Ví dụ cần 0,1 mol HBr (8,1 g): 0,05 mol Br₂ là 250 ml nước brom 0,2M; 0,05 mol SO₂ là 1,24 lít; sinh ra 0,05 mol H₂SO₄ nên cần đúng 0,05 mol Ba(OH)₂, tức 250 ml. || M(HBr) = 81 ; 0,05 · 24,79 ≈ 1,24 lít',
    ':( Thừa Ba(OH)₂ thì nó trung hoà luôn cả HBr thành muối BaBr₂, hàng lẫn muối là khách trả lại. Đong cho đúng!',
  ],
  // 18 · Trung hoà vừa đủ, chất dư
  18: [
    'Chế độ khó: HCl trên kệ là dung dịch *2M*, còn NaOH và KOH là *1M*. Nồng độ khác nhau thì cùng số mol mà thể tích khác nhau.',
    'HCl và NaOH phản ứng 1 : 1 *theo mol*. 0,1 mol HCl chỉ là 50 ml dung dịch 2M, còn 0,1 mol NaOH là 100 ml dung dịch 1M. || HCl + NaOH → NaCl + H₂O ; 50 ml HCl 2M + 100 ml NaOH 1M',
    '*Vừa đủ* là hai chất hết cùng lúc. Chất còn thừa gọi là *chất dư*. Chất hết trước quyết định có bao nhiêu sản phẩm. || chất hết trước → quyết định lượng sản phẩm',
    'Lỡ trộn 0,2 mol HCl với 0,1 mol NaOH: chỉ 0,1 mol HCl phản ứng, ra 0,1 mol NaCl, còn dư 0,1 mol HCl. Quỳ tím hoá đỏ là biết dư axit. || 0,2 HCl + 0,1 NaOH → 0,1 NaCl, dư 0,1 HCl',
    ':( Hàng lẫn chất dư thì khách trả lại. Tính trước, đong sau!',
  ],
  // 25 · Nhôm: hệ số lẻ
  25: [
    'Chế độ khó: nhôm hoá trị III nên phương trình có hệ số "lẻ". Tính theo phương trình phải thật cẩn thận.',
    'Đọc hệ số: 2 mol Al cần 6 mol HCl và cho 3 mol H₂. || 2Al + 6HCl → 2AlCl₃ + 3H₂↑ ; 2 : 6 : 2 : 3',
    'Khách đặt 7,437 lít H₂, tức 7,437 : 24,79 = 0,3 mol. Theo tỉ lệ 2 : 6 : 3, cần 0,2 mol Al và 0,6 mol HCl. || Al: 0,2 · 27 = 5,4 g ; HCl: 0,6 : 2 = 0,3 lít = 300 ml',
    'Với H₂SO₄ cũng vậy: 2 mol Al cần 3 mol H₂SO₄. Muốn 34,2 g Al₂(SO₄)₃ (M = 342, tức 0,1 mol) thì cần 0,2 mol Al và 0,3 mol H₂SO₄. || 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂↑ ; H₂SO₄ 1M: 0,3 lít = 300 ml',
    ':) Mẹo: viết số mol chất khách cần lên trước, rồi nhân chia theo hệ số từng chất một.',
  ],
  // 24 · Bảng tuần hoàn đầy đủ
  24: [
    'Chế độ khó: mỗi ô bảng tuần hoàn ghi thêm *độ âm điện* χ (số tím cạnh kí hiệu) và *cấu hình electron* (dòng dưới cùng). Không có kính lúp đâu nhé.',
    'Hạt nhân gồm proton và *neutron*. Electron nhẹ không đáng kể, nên nguyên tử khối gần bằng số proton cộng số neutron. || nguyên tử khối ≈ số p + số n ; Na: 23 = 11 + 12',
    '*Cấu hình electron* cho biết electron nằm ở đâu: số đứng đầu là *lớp*, chữ cái là *phân lớp*, số mũ là số electron. || O: 1s² 2s² 2p⁴',
    'Từ chu kì 3 có cách viết gọn: phần giống hệt một khí hiếm thì ghi kí hiệu khí hiếm đó trong ngoặc vuông. || Na: 1s² 2s² 2p⁶ 3s¹ = [Ne] 3s¹',
    '*Độ âm điện* χ là sức hút electron của nguyên tử khi liên kết. Cùng chu kì, sang phải thì tăng; cùng nhóm, đi xuống thì giảm. Flo hút mạnh nhất. || chu kì: sang phải χ tăng ; nhóm: đi xuống χ giảm',
    'Hiệu độ âm điện Δχ của hai nguyên tử cho biết *loại liên kết*. || Δχ ≥ 1,7: liên kết ion ; 0,4 ≤ Δχ < 1,7: cộng hoá trị có cực ; Δχ < 0,4: cộng hoá trị không cực',
    'Ví dụ NaCl: 3,16 − 0,93 = 2,23, liên kết ion. HCl: 3,16 − 2,20 = 0,96, cộng hoá trị có cực. Cl₂: hai nguyên tử như nhau, Δχ = 0, không cực.',
    ':) Kim loại dễ nhường, phi kim dễ nhận electron để có lớp ngoài giống khí hiếm, như bài tạo ion. Soi kĩ từng ô rồi hẵng trả lời!',
  ],
  // 11 · Tỉ lệ thể tích khí
  11: [
    'Chế độ khó: hôm nay N₂, H₂, NH₃ đều là *khí*, nên trò đong phần lớn bằng lít.',
    'Cùng điều kiện, thể tích khí tỉ lệ với số mol. Vậy với chất khí, hệ số phương trình cũng là *tỉ lệ thể tích*! || N₂ + 3H₂ ⇌ 2NH₃ ; 1 lít : 3 lít : 2 lít',
    'Muốn 4,958 lít NH₃ thì lấy 2,479 lít N₂ và 7,437 lít H₂: chỉ cần nhân theo hệ số, chẳng phải đổi ra mol. || 2,479 lít N₂ + 7,437 lít H₂ → 4,958 lít NH₃',
    ':) Trong nhà máy thật, phản ứng thuận nghịch không bao giờ chạy hết. Còn ở tiệm ta, coi như chạy hết.',
    'NH₃ gặp axit HCl (dung dịch 2M) tạo muối amoni clorua, M = 53,5. Khách đặt 5,35 g là 0,1 mol: cần 2,479 lít NH₃ và 50 ml HCl. || NH₃ + HCl → NH₄Cl ; 0,1 mol NH₄Cl = 5,35 g',
  ],
};
