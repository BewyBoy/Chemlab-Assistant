/* =====================================================================
   ĐI THỰC TẾ — các ngày "đi thực tế" trên lịch (DAYS[i].trip) là minigame kiểu visual novel: giáo sư dẫn trò đi xem
   hoá học ngoài đời, dọc đường hỏi bài. Trả lời đúng bao nhiêu câu thì chấm sao bấy nhiêu như minigame (showResult).
     • 'giadung' — ngày 13: về nhà Bà Tư, chất đã học trong bếp, trong vườn (THUC_TE_NHA).
     • 'nhamay'  — ngày 27: khu công nghiệp — lò vôi, lò cao luyện gang, điện phân nhôm; kỹ sư Minh dẫn (THAM_QUAN).
   Cảnh vẽ ở js/tham-quan-canh.js. Ngày 13 là từng màn tĩnh, đổi màn qua một nhịp trắng (TRIPS.man → TQ_MAN); ngày 27
   còn là một bộ cảnh liền kiểu hình cắt với máy quay trượt tới chỗ đang nói (TRIPS.bo → TQ_BO, TQ_NHIN).
   Nạp sau giao-dien.js (dùng parseLesson, vnRun, vnWrite, vnBoardAt) và trước khoi-dong.js.

   Sửa lời ở THUC_TE_NHA / THAM_QUAN — cùng cách viết như bài giảng (js/bai-giang.js):
     • *chữ* tô đậm; mở đầu bằng :) cười, :( nghiêm; ' || ...' ghi lên bảng, ; để xuống dòng trên bảng.
     • Mở đầu bằng @người (TQ_NGUOI: minh, ba) → người đó nói (có thể kèm :) ngay sau, vd. '@minh :) Chào em!');
       không có → giáo sư nói.
     • nen: màn (TQ_MAN) hoặc điểm nhìn (TQ_NHIN) khi vào cảnh.
     • ~chỗ ở đầu câu: đổi sang màn / điểm nhìn đó (vd. '~dao @ba Cái dao sắt…'), giữ nguyên cho tới câu có ~ khác hoặc
       sang cảnh mới. Câu hỏi thì ghi nhin:'chỗ'.
     • chieu:true — bộ cảnh liền ngả chiều, lên đèn (màn tĩnh thì vẽ sẵn màn chiều riêng).
     • Câu hỏi: {hoi:'…', chon:['đáp án đúng', 'sai', 'sai'], khen:'lời khi đúng', giai:'lời khi sai'} — đáp án đúng
       luôn viết ĐẦU TIÊN, game tự xáo thứ tự. Trò phải chọn mới đi tiếp; sai thì nghe giải thích rồi vẫn đi tiếp.
     • hinhcat: bảng hình cắt chuyển động phủ giữa màn (TQ_CAT) — hiện có 'blast' (lò cao). Trong cảnh có hình cắt, mở
       đầu câu bằng #vùng (TQ_VUNG: nap, chay, co, khu, gang, voi, xi) để khoanh vùng đó, vd. '#khu :) CO giành oxi…'.
   ===================================================================== */
'use strict';

/* ---- ĐI THỰC TẾ 1: hoá học trong nhà (ngày 13) — chỉ dùng chất đã học ở ngày 1–12 ---- */
const THUC_TE_NHA = [
  {nen:'cong', ten:'Nhà Bà Tư', loi:[
    ':) Hôm nay tiệm nghỉ một bữa! Ta với trò về nhà *Bà Tư* chơi — bà mời mãi rồi.',
    '@ba :) Vào đây, vào đây! Bà nghe nói hai thầy trò pha hoá chất suốt ngày. Thế trong nhà bà có hoá chất không?',
    ':) Nhiều lắm bà ạ! Muối, đường, vôi, giấm, cả không khí ta thở — đâu đâu cũng là *chất*. Hôm nay trò sẽ nhận ra những chất ta pha cả tuần nay.',
  ]},
  {nen:'giavi', ten:'Gian bếp', loi:[
    '@ba Đây là cái bếp của bà. Hũ này là *muối ăn*, hũ kia là *đường*.',
    'Muối ăn là *NaCl*. Muối giữ cá, giữ thịt lâu hỏng; nước muối loãng súc miệng thì sát khuẩn nhẹ. || muối ăn = NaCl',
    'Đường saccarozơ tan trong nước thành *dung dịch* nước đường — giống hệt ngày đầu tiên trò làm ở tiệm. || đường = C₁₂H₂₂O₁₁',
    {hoi:'Bà pha nước đường nấu chè. Cách nào làm đường *tan nhanh nhất*?',
     chon:['Đun nóng và khuấy đều', 'Để yên thật lâu', 'Cho thêm thật nhiều đường'],
     khen:':) Chuẩn! Nóng lên và khuấy thì hạt đường tiếp xúc với nước nhiều hơn, tan nhanh hơn hẳn.',
     giai:'Chưa đúng. Đun nóng và khuấy đều mới giúp đường tan nhanh: hạt đường được tiếp xúc với nước nhiều hơn.'},
    '~ga @ba Còn cái bếp gas này, ngọn lửa xanh lét nhé!',
    'Khí gas *cháy* là kết hợp với *oxi* trong không khí. Lửa xanh là cháy đủ oxi; lửa vàng, có khói đen là đang *thiếu oxi*.',
    ':( Vì cháy cần oxi, nên muốn dập lửa thì *cắt nguồn oxi* đi.',
    {hoi:'Chảo dầu đang bốc cháy. Việc nên làm *trước tiên* là gì?',
     chon:['Đậy kín vung để cắt nguồn oxi', 'Dội ngay một gáo nước', 'Quạt thật mạnh cho tắt'],
     khen:':) Đúng rồi! Đậy vung là lửa hết oxi, tắt ngay. Tắt bếp luôn nhé.',
     giai:'Không được đâu! Dội nước vào dầu đang cháy làm dầu bắn tung toé; quạt thì thêm oxi. Đậy kín vung để cắt oxi.'},
    '~dao @ba Cái dao sắt bà để ướt qua đêm, sáng ra lốm đốm gỉ nâu.',
    'Sắt gặp *oxi* và *hơi nước* thì bị gỉ — gỉ là *oxit sắt*. Rửa xong lau khô, thỉnh thoảng bôi chút dầu là dao bền. || sắt + oxi + nước → gỉ sắt',
  ]},
  {nen:'taybon', ten:'Góc giặt giũ', loi:[
    '@ba Chai nước tẩy bồn cầu này bà phải đeo găng mới dám dùng.',
    ':( Bà làm đúng đấy! Nhiều loại nước tẩy bồn cầu có *axit clohiđric* HCl — tẩy cặn rất sạch nhưng *ăn da*, *ăn mòn kim loại*. || HCl ; axit làm quỳ tím hoá đỏ',
    {hoi:'Vì sao không nên để nước tẩy bồn cầu (có HCl) dính lên vòi nước bằng sắt?',
     chon:['Axit ăn mòn sắt, sinh khí hiđro', 'Vì vòi sẽ sạch quá', 'Vì HCl làm sắt nặng thêm'],
     khen:':) Giỏi! Giống ở tiệm: Fe + 2HCl → FeCl₂ + H₂↑ — vòi sắt bị ăn mòn dần.',
     giai:'Chưa đúng. Sắt đứng trước H nên axit HCl ăn mòn sắt, sinh khí hiđro: Fe + 2HCl → FeCl₂ + H₂↑.'},
    '~epsom @ba Còn gói muối *Epsom* này bà hoà nước ấm ngâm chân cho đỡ mỏi.',
    'Muối Epsom là *magie sunfat* MgSO₄ — đúng cái lọ trò khuấy cho tan ở ngày đầu đấy. || muối Epsom = MgSO₄',
  ]},
  {nen:'vuon', ten:'Vườn sau nhà', loi:[
    '@ba Ra vườn nào! Đất vườn bà chua, rau còi cọc, nên bà rắc *vôi bột*.',
    'Đất chua là đất có *axit*. Vôi là *bazơ*: bazơ gặp axit thì *trung hoà* bớt, đất đỡ chua, cây khoẻ hơn. || đất chua (axit) + vôi (bazơ) → bớt chua',
    {hoi:'Đất vườn chua, bà rắc vôi. Vôi giúp được gì?',
     chon:['Vôi là bazơ, trung hoà bớt axit trong đất', 'Vôi là axit, làm đất chua thêm', 'Vôi chỉ làm đất trắng cho đẹp'],
     khen:':) Chính xác! Bazơ trung hoà axit — đây là phản ứng trò sẽ còn gặp nhiều ở chương sau.',
     giai:'Chưa đúng. Vôi là bazơ; nó trung hoà bớt axit làm đất chua.'},
    ':( Nhớ nhé: vôi *sống* CaO gặp nước *toả rất nhiều nhiệt*, có thể gây bỏng. Tôi vôi phải đeo găng, đứng xa. || CaO + H₂O → Ca(OH)₂',
    '~chanh @ba Quả chanh này chua quá, ăn là nhăn mặt!',
    'Vị chua là dấu hiệu của *axit*. Nhỏ nước chanh lên giấy quỳ là thấy ngay.',
    {hoi:'Nhỏ nước chanh lên giấy quỳ tím, giấy chuyển sang màu gì?',
     chon:['Đỏ', 'Xanh', 'Vẫn tím'],
     khen:':) Đúng! Nước chanh có axit nên quỳ hoá đỏ. Nước xà phòng là bazơ thì quỳ hoá xanh.',
     giai:'Chưa đúng. Nước chanh có axit nên quỳ tím hoá ĐỎ (bazơ mới làm quỳ hoá xanh).'},
    '~bong @ba Hồi bà còn trẻ, hội chợ hay bán bóng bay bơm khí, buông tay là bay vút lên trời.',
    'Bóng bay lên vì bơm khí *hiđro* — nhẹ nhất trong các khí. Nhưng hiđro trộn với không khí gặp lửa thì *nổ*, nên bây giờ người ta bơm khí *heli* an toàn hơn.',
    {hoi:'Vì sao bóng bay bơm khí hiđro *nguy hiểm* khi ở gần lửa?',
     chon:['Hiđro cháy được, trộn với không khí gặp lửa dễ nổ', 'Hiđro quá nặng làm bóng rơi', 'Hiđro làm bóng đổi màu'],
     khen:':) Chuẩn! Như ở tiệm: 2H₂ + O₂ —t°→ 2H₂O, mà trộn sẵn với oxi thì cháy bùng thành tiếng nổ.',
     giai:'Không phải đâu. Hiđro cháy được; trộn với oxi trong không khí rồi gặp lửa là nổ.'},
  ]},
  {nen:'chieuve', chieu:true, ten:'Chiều về', loi:[
    ':) Trò thấy chưa: muối, đường, gas, gỉ sắt, axit, vôi, hiđro… đều là chuyện hằng ngày trong nhà.',
    'Biết hoá học là biết *dùng cho đúng* và *giữ an toàn*: đậy vung khi chảo cháy, đeo găng khi dùng axit, cẩn thận với vôi sống.',
    '@ba :) Hai thầy trò mang ít bánh mì về ăn nhé! Bữa nào lại ghé bà.',
    ':) Cảm ơn bà! Về tiệm thôi, mai còn khách đang chờ.',
  ]},
];

/* ---- ĐI THỰC TẾ 2: khu công nghiệp (ngày 27) ---- */
const THAM_QUAN = [
  {nen:'cong', ten:'Cổng khu công nghiệp', loi:[
    '~toan :) Tới nơi rồi! Chào mừng trò tới *khu công nghiệp*. Những phản ứng ta làm trong cốc, ở đây người ta làm với *hàng nghìn tấn* mỗi ngày.',
    'Hôm nay ta ghé ba xưởng, mỗi xưởng làm ra một chất: *vôi sống*, *gang thép* và *nhôm*. || Lò vôi → CaO ; Lò cao → Fe ; Điện phân → Al',
    '~mu :( Luật ở đây còn nghiêm hơn phòng thí nghiệm: đội *mũ bảo hộ*, đi trong vạch vàng, tuyệt đối không chạm vào thứ gì đang nóng.',
    '~cong @minh :) Chào giáo sư, chào em! Anh là Minh, *kỹ sư* ở đây. Hôm nay anh dẫn đoàn mình đi nhé.',
    '@minh Kim loại hiếm khi nằm sẵn trong đất. Chúng ở trong *quặng*, dưới dạng oxit hay muối. Việc của bọn anh là *tách chúng ra khỏi hợp chất*.',
  ]},
  {nen:'lovoi', ten:'Xưởng 1 · Lò nung vôi', loi:[
    '@minh Đây là *lò vôi đứng*. Băng chuyền đổ đá vôi vào miệng lò, than cháy ở giữa nung lò lên khoảng *900 °C*.',
    '~nung Ở nhiệt độ ấy, đá vôi bị *nhiệt phân*: một chất tách thành hai chất mới. || CaCO₃ —t°→ CaO + CO₂',
    '~dayvoi @minh Vôi sống CaO lấy ra ở đáy lò. Khí CO₂ bay theo ống khói, nên lò hiện đại phải *thu hồi* bớt CO₂ cho đỡ hại môi trường.',
    '~hovoi :( Vôi sống gặp nước *toả rất nhiều nhiệt*, nóng tới mức nước sôi lên sùng sục. Đó là phản ứng *tôi vôi*. || CaO + H₂O → Ca(OH)₂',
    'Vôi tôi Ca(OH)₂ dùng để xây nhà, khử chua đất trồng, xử lý nước thải. Một cái lò mà nuôi cả công trường đấy!',
    {hoi:'Vôi sống CaO gặp nước thì sao?', nhin:'hovoi',
     chon:['Toả rất nhiều nhiệt, thành vôi tôi Ca(OH)₂', 'Lạnh buốt đi', 'Không có gì xảy ra'],
     khen:':) Đúng! Tôi vôi toả nhiệt mạnh tới mức nước sôi lên, nên phải cẩn thận kẻo bỏng.',
     giai:'Chưa đúng. CaO gặp nước toả rất nhiều nhiệt, thành vôi tôi Ca(OH)₂.'},
    {hoi:'Trong lò vôi, chất nào được lấy ra ở *đáy lò*?', nhin:'lovoi',
     chon:['CaO — vôi sống', 'CaCO₃ — đá vôi', 'CO₂ — khí cacbonic'],
     khen:':) Đúng! Nung xong, CaO rắn ở lại đáy lò, còn CO₂ là khí nên bay lên ống khói.',
     giai:'Chưa đúng. CaCO₃ là thứ đổ vào. Nung xong còn lại CaO rắn ở đáy, CO₂ là khí nên bay lên ống khói.'},
  ]},
  {nen:'locao', ten:'Xưởng 2 · Lò cao luyện gang', loi:[
    '@minh Còn đây là *lò cao*, cao ngang toà nhà mười tầng! Xe goòng chạy lên đỉnh, đổ vào *quặng sắt*, *than cốc* và *đá vôi*. || quặng sắt Fe₂O₃ ; than cốc C ; đá vôi CaCO₃',
    '~gionong @minh Mấy tháp tròn bên trái là *tháp gió nóng*: chúng nung không khí thật nóng rồi thổi vào chân lò.',
  ]},
  // hinhcat: bảng hình cắt chuyển động phủ giữa màn (TQ_CAT); #vùng ở đầu câu khoanh đỏ vùng đó và làm sáng chú thích của nó
  {nen:'locao', hinhcat:'blast', ten:'Xưởng 2 · Nhìn vào trong lò cao', loi:[
    '#nap @minh Đây là *hình cắt* của lò. Quặng, than cốc, đá vôi đổ từ đỉnh và *rơi dần xuống*; khí nóng thì *bốc ngược lên*. Hai dòng gặp nhau là phản ứng xảy ra.',
    '#chay @minh Dưới đáy, các ống thổi *gió nóng* vào. Than cốc cháy dữ dội, chỗ này nóng tới gần *2000 °C*.',
    '#co Khí CO₂ bốc lên, gặp lớp than nóng đỏ phía trên thì bị biến thành khí *cacbon oxit* CO.',
    '#khu :) Nhân vật chính đây: CO giành lấy oxi của quặng, sắt được giải phóng. CO là *chất khử*! Trò xem, khí CO bay lên gặp quặng đang rơi xuống kìa.',
    '#gang @minh Sắt nóng chảy hoà tan một ít cacbon, *nhỏ giọt* xuống đáy lò thành *gang*, chứa khoảng *2–5% cacbon*.',
    '#voi Còn đá vôi? Trong lò nóng, nó bị nhiệt phân thành vôi sống CaO và khí CO₂, giống hệt ở lò vôi ban nãy.',
    '#xi Rồi CaO kết hợp với cát lẫn trong quặng thành *xỉ*. Xỉ nhẹ nên *nổi trên gang*, người ta tháo riêng ra.',
  ]},
  {nen:'thep', ten:'Xưởng 2 · Lò cao luyện gang', loi:[
    '~gang @minh Gang lỏng tháo ra ở chân lò, rót vào thùng chở đi. Gang cứng nhưng *giòn*, gõ mạnh là vỡ.',
    '~thep @minh Muốn có *thép* thì thổi oxi vào gang lỏng, đốt bớt cacbon cho còn *dưới 2%*. Thép dẻo và bền, làm khung nhà, đường ray, cầu.',
    {hoi:'Trong lò cao, chất nào *trực tiếp lấy oxi* của quặng Fe₂O₃ để tạo ra sắt?', nhin:'locao',
     chon:['Khí CO', 'Khí O₂', 'Đá vôi CaCO₃'],
     khen:':) Chuẩn! CO lấy oxi của Fe₂O₃ rồi biến thành CO₂.',
     giai:'Chưa phải. O₂ dùng để đốt than, đá vôi dùng để tạo xỉ. Chất lấy oxi của quặng là khí CO.'},
  ]},
  {nen:'dienphan', ten:'Xưởng 3 · Nhà máy điện phân nhôm', loi:[
    '@minh Nhôm *hoạt động mạnh* hơn sắt nhiều, CO hay than không lấy nổi oxi của nhôm oxit. Ở đây bọn anh phải dùng *dòng điện*.',
    '~bauxit @minh Nguyên liệu là quặng *bôxit*, làm sạch thành nhôm oxit Al₂O₃, trắng như bột mì. || bôxit → Al₂O₃',
    '~be Al₂O₃ phải hơn *2000 °C* mới nóng chảy, tốn năng lượng quá! Người ta trộn thêm *criolit* để nó nóng chảy ở chưa tới *1000 °C*.',
    'Rồi cho dòng điện rất mạnh chạy qua chất nóng chảy. Đó là *điện phân nóng chảy*. || 2Al₂O₃ —đpnc, criolit→ 4Al + 3O₂',
    '~cucduong @minh Nhôm lỏng tụ ở *cực âm* dưới đáy bể. Oxi sinh ra ở *cực dương* bằng than, đốt cháy dần cực này nên cứ ít tuần lại phải thay. || cực dương: C + O₂ —t°→ CO₂',
    '~lon :) Vì tốn điện như thế nên *tái chế lon nhôm* tiết kiệm được tới khoảng *95%* năng lượng. Uống xong nhớ bỏ lon đúng thùng nhé!',
    {hoi:'Vì sao *tái chế* lon nhôm lại tiết kiệm đến thế?', nhin:'lon',
     chon:['Không phải điện phân lại Al₂O₃ — khâu tốn điện nhất', 'Vì lon nhôm tự biến thành nhôm mới', 'Vì nhôm tái chế nhẹ hơn'],
     khen:':) Chuẩn! Lon nhôm đã là kim loại rồi, chỉ cần nấu chảy, khỏi phải tách oxi ra bằng dòng điện.',
     giai:'Chưa đúng. Lon nhôm đã là kim loại, chỉ cần nấu chảy lại — không phải điện phân Al₂O₃, khâu tốn điện nhất.'},
    {hoi:'Vì sao người ta *không* luyện nhôm bằng khí CO như luyện sắt?', nhin:'be',
     chon:['Nhôm hoạt động mạnh, CO không lấy được oxi của Al₂O₃', 'Vì nhôm quá nhẹ, bay mất theo khí', 'Vì khí CO đắt hơn điện'],
     khen:':) Giỏi lắm! Kim loại càng mạnh thì càng giữ chặt oxi, phải dùng điện mới tách ra được.',
     giai:'Không phải đâu. Nhôm hoạt động mạnh nên giữ oxi rất chặt; CO không khử nổi Al₂O₃, phải dùng dòng điện.'},
  ]},
  {nen:'chieuve', chieu:true, ten:'Trên đường về', loi:[
    ':) Một ngày dài nhỉ! Trò để ý không: cả ba xưởng đều làm phản ứng hoá học, chỉ là *khổng lồ* hơn cốc của ta.',
    'Ba cách làm ra chất: *nhiệt phân* đá vôi, *khử* oxit sắt bằng CO, *điện phân* nhôm oxit nóng chảy. || nhiệt phân → CaO ; khử bằng CO → Fe ; điện phân → Al',
    'Kim loại càng *hoạt động mạnh* thì càng khó tách khỏi hợp chất, nên phải dùng cách "mạnh tay" hơn.',
    '@minh :) Cảm ơn em đã đến! Sau này làm kỹ sư hoá học thì về đây làm với anh nhé.',
    ':) Về tiệm thôi, mai còn bao nhiêu khách đang chờ đấy!',
  ]},
];

/* ---- người nói: giáo sư (mặc định), kỹ sư Minh (HD_CHARS[4] — Anh Minh), Bà Tư (khách 0, bộ đồ cổ điển) ---- */
const TQ_NGUOI = {prof:{ten:'Giáo sư Hoffmann', ben:'R', svg:() => profSVG('neutral')},
                  minh:{ten:'Kỹ sư Minh', ben:'L', svg:() => custSVG(3, 'neutral', 0)},
                  ba:{ten:'Bà Tư', ben:'L', svg:() => custSVG(0, 'neutral', 0)}};
/* ---- các chuyến đi: kịch bản + từng màn (man → TQ_MAN) hoặc bộ cảnh liền (bo → TQ_BO / TQ_NHIN) + nhạc nền (SFX.music). Ngày trên lịch trỏ tới chuyến bằng DAYS[i].trip ---- */
const TRIPS = {
  giadung: {loi:THUC_TE_NHA, man:'nha', nhac:1},
  nhamay:  {loi:THAM_QUAN, bo:'kcn', nhac:2}
};
// một dòng kịch bản → {e, t, b} như bài giảng, thêm ai (người nói), s (số cảnh), v (điểm nhìn ~), q (câu hỏi đã xáo: {opts, khen, giai})
function tqLine(x, s){
  if(typeof x !== 'string'){
    const opts = x.chon.map((t, k) => ({t, ok:!k})).sort(() => Math.random() - .5);
    return Object.assign(parseLesson(x.hoi), {ai:'prof', s, v:x.nhin || '', q:{opts, khen:parseLesson(x.khen), giai:parseLesson(x.giai)}});
  }
  // tiền tố ở đầu câu, thứ tự nào cũng được: @người (người nói), #vùng (vùng sáng lên trên hình cắt), ~chỗ (máy quay nhìn tới)
  let ai = 'prof', z = '', v = '', m;
  while((m = x.match(/^([@#~])(\w+)\s*/))){ if(m[1] === '@') ai = m[2]; else if(m[1] === '#') z = m[2]; else v = m[2]; x = x.slice(m[0].length); }
  return Object.assign(parseLesson(x), {ai, z, v, s});
}

// ngày đi thực tế (playDay → startTrip): không có bài giảng trước, không có màn "Bắt đầu"
function startTrip(i){ showTrip(DAYS[i].trip, i); }

/* ---- màn tham quan: mỗi câu có một chỗ nhìn (cam) — vào cảnh mới là nen của cảnh, câu có ~chỗ thì đổi, không có thì giữ
   chỗ cũ. Chuyến dựng từng màn (man): đổi màn bằng một nhịp trắng (.tqtrang), màn mới thay vào lúc trắng hẳn. Chuyến dựng
   bộ cảnh liền (bo): máy quay trượt bằng transition CSS (.tqcam). Bảng thông tin ở trên giữa chỉ hiện khi có ghi bảng;
   người nói đổi giữa giáo sư và Bà Tư / kỹ sư; câu hỏi hiện các lựa chọn trong thẻ thoại, chọn xong mới đi tiếp được ---- */
const TQ_TRANG_MS = 460;   // lúc màn trắng hẳn — khớp @keyframes tqtrang (style.css, 40–52% của 1,05 s)
function showTrip(key, dayI){
  const trip = TRIPS[key] || TRIPS.nhamay, SC = trip.loi, MAN = trip.man ? TQ_MAN[trip.man] : null, NH = MAN || TQ_NHIN[trip.bo];
  SFX.music(trip.nhac);
  const lines = SC.flatMap((sc, s) => sc.loi.map(x => tqLine(x, s)));
  let cur = '';
  lines.forEach((L, k) => { if(!k || L.s !== lines[k - 1].s) cur = SC[L.s].nen; if(L.v) cur = L.v; L.cam = cur; });
  const who = [...new Set(lines.map(L => L.ai))].filter(k => TQ_NGUOI[k]);   // chỉ dựng người có nói trong chuyến này
  const nQ = lines.filter(L => L.q).length;
  let correct = 0;
  G.innerHTML = `<div class="scene vnscene tqscene">
    <div class="tqbg">${MAN ? '<div class="tqman"></div><div class="tqtrang"></div>' : `<div class="tqcam">${TQ_BO[trip.bo]()}</div>`}</div>
    <div class="tqcut"></div>
    <div class="vnboard empty"><div class="vnbtitle"></div><div class="vnbody"></div></div>
    <div class="vnbox"><div class="vnname"><span></span></div><p class="vntext"></p><div class="tqopts"></div></div>
    ${who.map(k => `<div class="vnprof tqchar tq${TQ_NGUOI[k].ben} off" data-ai="${k}"><div class="tqfig">${TQ_NGUOI[k].svg()}</div></div>`).join('')}
    <button class="btn vnskip">Về bản đồ ${ico('next')}</button></div>`;
  const root = G.querySelector('.tqscene'), bg = root.querySelector('.tqbg'), cam = root.querySelector('.tqcam'), boardEl = root.querySelector('.vnboard'),
        title = root.querySelector('.vnbtitle'), body = root.querySelector('.vnbody'), name = root.querySelector('.vnname span'),
        optsEl = root.querySelector('.tqopts'), box = root.querySelector('.vnbox'), cut = root.querySelector('.tqcut');
  const manEl = bg.querySelector('.tqman'), trang = bg.querySelector('.tqtrang');
  let scene = -1, board = '', nhin = '', doiT = 0;
  // từng màn: lên trắng, thay màn lúc trắng hẳn (TQ_TRANG_MS), rồi trắng tan dần; now: thay ngay.
  // bộ cảnh liền: đặt điểm nhìn [x, y, z] vào (TQ_FX, TQ_FY) của khung; now: nhảy ngay, không trượt
  const look = (k, now) => {
    if(k === nhin) return;
    nhin = k;
    if(MAN){
      clearTimeout(doiT);
      if(now){ manEl.innerHTML = MAN[k](); manEl.dataset.man = k; return; }
      trang.classList.remove('on'); void trang.offsetWidth; trang.classList.add('on');
      doiT = setTimeout(() => { if(root.isConnected){ manEl.innerHTML = MAN[k](); manEl.dataset.man = k; } }, TQ_TRANG_MS);
      return;
    }
    const [x, y, z] = NH[k];
    cam.classList.toggle('now', !!now);
    cam.style.transform = `translate(${TQ_FX - x*z}px,${TQ_FY - y*z}px) scale(${z})`;
  };
  look(lines[0].cam, true);
  if(cam) requestAnimationFrame(() => requestAnimationFrame(() => cam.classList.remove('now')));
  const answered = {};
  let fadeT = 0;   // hẹn làm mờ đáp án sau khi chọn — sang câu khác thì huỷ, kẻo mờ luôn đáp án câu hỏi sau
  const setScene = s => {
    if(s === scene) return;
    scene = s;
    const sc = SC[s];
    title.textContent = sc.ten;
    bg.classList.toggle('chieu', !!sc.chieu);
    cut.innerHTML = sc.hinhcat ? TQ_CAT[sc.hinhcat]() : '';
    cut.classList.toggle('show', !!sc.hinhcat);
    if(s) SFX.page();
  };
  // người nói bước ra (lần đầu nói thì mới xuất hiện, trượt vào từ phía mình đứng) và to lên; người kia lùi lại, mờ đi
  const setFace = (k, e) => {
    name.textContent = TQ_NGUOI[k].ten;
    root.querySelectorAll('.tqchar').forEach(c => {
      const me = c.dataset.ai === k;
      if(me) c.classList.remove('off');
      c.classList.toggle('speaking', me);
    });
    const who = root.querySelector('.tqchar[data-ai="' + k + '"]');
    who.querySelector('svg').dataset.exp = e;
    who.classList.remove('talk'); void who.offsetWidth; who.classList.add('talk');
  };
  const vn = vnRun(root, lines, {
    say: (k, L) => {
      setScene(L.s);
      look(L.cam);
      setFace(L.ai, L.e);
      cut.classList.toggle('focus', !!L.z);
      cut.querySelectorAll('.cz, .czr').forEach(el => el.classList.toggle('on', !!L.z && el.dataset.z === L.z));
      // ghi bảng chỉ giữ trong một cảnh: sang chỗ mới thì bảng trống tới khi có câu ghi bảng mới
      const b = vnBoardAt(lines, k), keep = b && lines.findIndex((x, j) => j <= k && x.b === b && x.s === L.s) >= 0;
      const nb = keep ? b : '';
      if(nb !== board){ board = nb; boardEl.classList.toggle('empty', !nb); if(nb) vnWrite(body, nb); }
      clearTimeout(fadeT); optsEl.innerHTML = ''; optsEl.classList.remove('fade'); box.classList.remove('ask', 'opts');
      if(L.q && !answered[k]) setTimeout(() => ask(k, L), 200);
    },
    gate: k => !lines[k] || !lines[k].q || answered[k],   // k vượt câu cuối (nhấn Space lúc đang lật trang về lịch): cho qua
    skip: () => { clearTimeout(doiT); clearTimeout(fadeT); go(showMap); },
    end: () => {
      save.trips = (save.trips || 0) + 1; persist();
      // ngày đi thực tế: chấm sao theo số câu đúng, như minigame (mở ngày kế, ghi kỷ lục, thẻ kết quả)
      if(dayI != null) showResult(dayI, {total:nQ, correct, label:'Câu trả lời đúng'});
      else go(showMap);
    }
  });
  // câu hỏi: các lựa chọn xếp ở góc dưới bên phải của thẻ thoại, câu hỏi dồn sang trái; chọn xong tô đúng / sai, nhân vật nói lời khen hoặc giải thích
  const ask = (k, L) => {
    if(!root.isConnected) return;
    optsEl.innerHTML = L.q.opts.map((o, j) => `<button class="btn tqopt" data-j="${j}">${o.t}</button>`).join('');
    box.classList.add('ask', 'opts');   // ask: đang chờ chọn, ẩn dấu ▼ "bấm để tiếp"; opts: chừa góc phải cho đáp án
    optsEl.querySelectorAll('.tqopt').forEach(btn => btn.onclick = () => {
      if(answered[k]) return;
      answered[k] = true; box.classList.remove('ask');
      const o = L.q.opts[+btn.dataset.j], R = o.ok ? L.q.khen : L.q.giai;
      optsEl.querySelectorAll('.tqopt').forEach(x => {
        const ok = L.q.opts[+x.dataset.j].ok;
        x.classList.add(ok ? 'right' : x === btn ? 'wrong' : 'off');
        x.disabled = true;
      });
      if(o.ok) correct++;
      o.ok ? SFX.bell() : SFX.err();
      setFace(L.ai, R.e);
      vn.type(R.t);
      fadeT = setTimeout(() => { if(root.isConnected) optsEl.classList.add('fade'); }, 1600);
    });
    optsEl.classList.remove('fade');
  };
  // Esc (khoi-dong.js): thẻ Tạm nghỉ như ở bàn thí nghiệm — Tiếp tục / Đi lại từ đầu / Về bản đồ, chỉnh âm lượng.
  // Thẻ thoại phía dưới không nhận phím khi thẻ này đang mở (vnRun, giao-dien.js)
  root._pause = () => {
    const ov = document.createElement('div');
    ov.className = 'overlay pauseov';
    ov.innerHTML = `<div class="pausecard"><h2>Tạm nghỉ</h2>
      <div class="pausetitle">${dayI != null ? 'Ngày ' + (dayI + 1) + ' · ' + DAYS[dayI].t : 'Đi thực tế'}</div>
      <div class="pauserow">${pauseBtn('presume', 'play', 'Tiếp tục', ' main')}${pauseBtn('prestart', 'retry', 'Chơi lại')}${pauseBtn('pmap', 'map', 'Về bản đồ')}</div>
      <div class="pausevol">${volSliders()}</div></div>`;
    G.appendChild(ov);
    bindVolSliders(ov);
    ov.querySelector('#presume').onclick = () => closeOv(ov);
    ov.querySelector('#prestart').onclick = () => go(() => showTrip(key, dayI));
    ov.querySelector('#pmap').onclick = () => go(showMap);
  };
}
