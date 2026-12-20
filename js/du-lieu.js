/* =====================================================================
   DỮ LIỆU — hoá chất (CHEMS), khách, 31 ngày (DAYS), thành tựu, "Bạn có biết?",
   cùng mấy hàm định dạng dùng khắp nơi (sub, amt, eqStr). Nạp sau loi-thoai.js, nhan-vat.js, phan-ung.js.
   ===================================================================== */
'use strict';

// Dev mode TẮT mặc định (kể cả khi mở bằng file:// hay localhost) — bản đóng gói phải
// khoá ngày đúng như người chơi thật thấy. Cần mở lại thì thêm #dev vào cuối URL.
let DEBUG = location.hash === '#dev';   // khoi-dong.js bật/tắt được bằng mật khẩu benben1304 / Esc ×3

/* =====================  DATA  ===================== */
// state s: r=rắn, l=lỏng, k=khí, d=dung dịch. sol: soluble (stays in solution).
// a: acid (quỳ đỏ), b: base (quỳ xanh). c: display color.
// slb: độ tan thực tế (g/100g nước, ~20°C) cho chất rắn tan — dữ liệu tham khảo, game chưa dùng (xem SLOW_DISSOLVE).
const CHEMS = {
 'H2O':      {n:'Nước',                          s:'l', c:'#cfe6f2', sol:1},
 'NaCl':     {n:'Muối ăn (natri clorua)',        s:'r', c:'#f4f2ec', sol:1, slb:36},
 'C12H22O11':{n:'Đường (saccarozơ)',             s:'r', c:'#f7ead2', sol:1, slb:204},
 'HCl':      {n:'Axit clohiđric',                s:'d', c:'#e9f2d8', sol:1, a:1},
 'H2SO4':    {n:'Axit sunfuric',                 s:'d', c:'#f0ecd2', sol:1, a:1},
 'HNO3':     {n:'Axit nitric',                   s:'d', c:'#f0ecd2', sol:1, a:1},
 'H3PO4':    {n:'Axit photphoric',               s:'d', c:'#f0ecd2', sol:1, a:1},
 'NaOH':     {n:'Natri hiđroxit (xút)',          s:'d', c:'#ddeef4', sol:1, b:1},
 'KOH':      {n:'Kali hiđroxit',                 s:'d', c:'#ddeef4', sol:1, b:1},
 'Ca(OH)2':  {n:'Canxi hiđroxit (nước vôi trong)',s:'d',c:'#e6f0ea', sol:1, b:1},
 'Na':       {n:'Natri (kim loại)',              s:'r', c:'#d8d8cc'},
 'K':        {n:'Kali (kim loại)',               s:'r', c:'#d8d8cc'},
 'Mg':       {n:'Magie',                         s:'r', c:'#ccd2d8'},
 'Al':       {n:'Nhôm',                          s:'r', c:'#ccd2d8'},
 'Zn':       {n:'Kẽm',                           s:'r', c:'#aab1b8'},
 'Fe':       {n:'Sắt',                           s:'r', c:'#8a8d90'},
 'Cu':       {n:'Đồng',                          s:'r', c:'#c96f33'},
 'Ag':       {n:'Bạc',                           s:'r', c:'#d5d9de'},
 'S':        {n:'Lưu huỳnh',                     s:'r', c:'#e8d44d'},
 'P':        {n:'Photpho đỏ',                    s:'r', c:'#c0574a'},
 'C':        {n:'Cacbon (than)',                 s:'r', c:'#3a3a3a'},
 'O2':       {n:'Khí oxi',                       s:'k', c:'#dbeefc'},
 'H2':       {n:'Khí hiđro',                     s:'k', c:'#eef6fb'},
 'CO2':      {n:'Khí cacbonic',                  s:'k', c:'#e3e8ec'},
 'SO2':      {n:'Khí sunfurơ',                   s:'k', c:'#eae4d0'},
 'KCl':      {n:'Kali clorua',                   s:'r', c:'#f4f2ec', sol:1, slb:34},
 'CaCl2':    {n:'Canxi clorua',                  s:'r', c:'#f4f2ec', sol:1, slb:74},
 'Ca(NO3)2': {n:'Canxi nitrat',                  s:'r', c:'#f4f2ec', sol:1, slb:121},
 'MgCl2':    {n:'Magie clorua',                  s:'r', c:'#f4f2ec', sol:1, slb:54},
 'AlCl3':    {n:'Nhôm clorua',                   s:'r', c:'#f4f2ec', sol:1, slb:46},
 'ZnCl2':    {n:'Kẽm clorua',                    s:'r', c:'#f4f2ec', sol:1, slb:432},
 'FeCl2':    {n:'Sắt(II) clorua',                s:'r', c:'#bcd6b4', sol:1, slb:64},
 'FeCl3':    {n:'Sắt(III) clorua',               s:'r', c:'#d19a4f', sol:1, slb:92},
 'CuCl2':    {n:'Đồng(II) clorua',               s:'r', c:'#7fc4c9', sol:1, slb:76},
 'BaCl2':    {n:'Bari clorua',                   s:'r', c:'#f4f2ec', sol:1, slb:35.7},
 'Na2SO4':   {n:'Natri sunfat',                  s:'r', c:'#f4f2ec', sol:1, slb:19.5},
 'K2SO4':    {n:'Kali sunfat',                   s:'r', c:'#f4f2ec', sol:1, slb:12},
 'MgSO4':    {n:'Magie sunfat',                  s:'r', c:'#f4f2ec', sol:1, slb:35.5},
 'ZnSO4':    {n:'Kẽm sunfat',                    s:'r', c:'#f4f2ec', sol:1, slb:54},
 'FeSO4':    {n:'Sắt(II) sunfat',                s:'r', c:'#bcd6b4', sol:1, slb:26.5},
 'CuSO4':    {n:'Đồng(II) sunfat',               s:'r', c:'#5b9bd5', sol:1, slb:32},
 'BaSO4':    {n:'Bari sunfat (kết tủa trắng)',   s:'r', c:'#f7f7f0'},
 'NaNO3':    {n:'Natri nitrat',                  s:'r', c:'#f4f2ec', sol:1, slb:88},
 'AgNO3':    {n:'Bạc nitrat',                    s:'r', c:'#f4f2ec', sol:1, slb:122},
 'Cu(NO3)2': {n:'Đồng(II) nitrat',               s:'r', c:'#6aaede', sol:1, slb:138},
 'AgCl':     {n:'Bạc clorua (kết tủa trắng)',    s:'r', c:'#f5f4ee'},
 'Na2CO3':   {n:'Natri cacbonat (sô-đa)',        s:'r', c:'#f4f2ec', sol:1, slb:21.5},
 'NaHCO3':   {n:'Natri hiđrocacbonat',           s:'r', c:'#f4f2ec', sol:1, slb:9.6},
 'CaCO3':    {n:'Canxi cacbonat (đá vôi)',       s:'r', c:'#efece3'},
 'BaCO3':    {n:'Bari cacbonat (kết tủa trắng)', s:'r', c:'#f7f7f0'},
 'MgO':      {n:'Magie oxit',                    s:'r', c:'#f2f0ea'},
 'CuO':      {n:'Đồng(II) oxit (đen)',           s:'r', c:'#33322f'},
 'ZnO':      {n:'Kẽm oxit',                      s:'r', c:'#f2f0ea'},
 'Fe2O3':    {n:'Sắt(III) oxit (đỏ nâu)',        s:'r', c:'#b5502a'},
 'Fe3O4':    {n:'Oxit sắt từ (đen)',             s:'r', c:'#2f2f38'},
 'FeO':      {n:'Sắt(II) oxit (đen)',            s:'r', c:'#2b2926'},
 'CaO':      {n:'Canxi oxit (vôi sống)',         s:'r', c:'#f2f0ea'},
 'Na2O':     {n:'Natri oxit',                    s:'r', c:'#f2f0ea'},
 'P2O5':     {n:'Điphotpho pentaoxit',           s:'r', c:'#f5f5ee'},
 'Cu(OH)2':  {n:'Đồng(II) hiđroxit (xanh lam)',  s:'r', c:'#4f9fd8'},
 'Fe(OH)3':  {n:'Sắt(III) hiđroxit (nâu đỏ)',    s:'r', c:'#a34e26'},
 'Fe(OH)2':  {n:'Sắt(II) hiđroxit (trắng xanh)', s:'r', c:'#9fb8a8'},
 // chương 4-5: halogen, nitơ, thuốc tím
 'Cl2':      {n:'Khí clo (vàng lục, độc)',       s:'k', c:'#c3d465'},
 'N2':       {n:'Khí nitơ (trơ)',                s:'k', c:'#e8edf2'},
 'NH3':      {n:'Khí amoniac (mùi khai)',        s:'k', c:'#dfe8d8', b:1},
 'NH4Cl':    {n:'Amoni clorua',                  s:'r', c:'#f6f4ee', sol:1, slb:37},
 'KMnO4':    {n:'Kali pemanganat (thuốc tím)',   s:'r', c:'#7d2b8b', sol:1, slb:6.4},
 'K2MnO4':   {n:'Kali manganat (xanh lục)',      s:'r', c:'#2f6b4f', sol:1, slb:20},
 'MnO2':     {n:'Mangan đioxit (đen)',           s:'r', c:'#2b2b2b'},
 // chất mới, sinh ra từ các phản ứng bổ sung trong phan-ung.js
 'MnCl2':    {n:'Mangan(II) clorua',             s:'r', c:'#f6ece8', sol:1, slb:72},
 'K2O':      {n:'Kali oxit',                     s:'r', c:'#f2f0ea'},
 'K2CO3':    {n:'Kali cacbonat',                 s:'r', c:'#f4f2ec', sol:1, slb:112},
 'KNO3':     {n:'Kali nitrat (diêm tiêu)',       s:'r', c:'#f4f2ec', sol:1, slb:31.6},
 'Na2SO3':   {n:'Natri sunfit',                  s:'r', c:'#f4f2ec', sol:1, slb:27},
 'Na3PO4':   {n:'Natri photphat',                s:'r', c:'#f4f2ec', sol:1, slb:12},
 'CaSO4':    {n:'Canxi sunfat (thạch cao)',      s:'r', c:'#f7f7f0'},
 'Al2O3':    {n:'Nhôm oxit',                     s:'r', c:'#f2f0ea'},
 'Al(OH)3':  {n:'Nhôm hiđroxit (keo trắng)',     s:'r', c:'#f0f0ea'},
 'Al2(SO4)3':{n:'Nhôm sunfat',                   s:'r', c:'#f4f2ec', sol:1, slb:36},
 'Mg(OH)2':  {n:'Magie hiđroxit (trắng)',        s:'r', c:'#f2f2ec'},
 'Fe2(SO4)3':{n:'Sắt(III) sunfat',               s:'r', c:'#d9a86a', sol:1, slb:44},
 'Zn(OH)2':  {n:'Kẽm hiđroxit (trắng)',          s:'r', c:'#f2f2ec'},
 // ---- oxi hoá – khử có điều kiện (phan-ung.js, nhóm 29 trở đi) ----
 'NO':        {n:'Nitơ monooxit (không màu, hoá nâu ngoài không khí)', s:'k', c:'#eef2f4'},
 'NO2':       {n:'Nitơ đioxit (nâu đỏ, độc)', s:'k', c:'#b5652a'},
 'CO':        {n:'Cacbon monooxit (độc)', s:'k', c:'#eef0ee'},
 'NaClO':     {n:'Natri hipoclorit (nước Gia-ven)', s:'r', c:'#eef3e0', sol:1},
 'CaOCl2':    {n:'Clorua vôi', s:'r', c:'#f2f2ec', sol:1},
 'FeS':       {n:'Sắt(II) sunfua (đen)', s:'r', c:'#3d3a36'},
 'NaAlO2':    {n:'Natri aluminat', s:'r', c:'#f4f2ec', sol:1},
 'KClO3':     {n:'Kali clorat', s:'r', c:'#f4f2ec', sol:1, slb:7},
 // ---- thêm khi rà mọi cặp chất: sản phẩm của các phản ứng bổ sung (phan-ung.js, nhóm 22 trở đi) ----
 Ag2O:        {n:'Bạc oxit (nâu đen)', s:'r', c:'#4a3a2a'},
 'Mg(NO3)2':  {n:'Magie nitrat', s:'r', c:'#f4f2ec', sol:1},
 'Zn(NO3)2':  {n:'Kẽm nitrat', s:'r', c:'#f4f2ec', sol:1},
 'Fe(NO3)2':  {n:'Sắt(II) nitrat', s:'r', c:'#bcd6b4', sol:1},
 'Fe(NO3)3':  {n:'Sắt(III) nitrat', s:'r', c:'#d9a86a', sol:1},
 'Al(NO3)3':  {n:'Nhôm nitrat', s:'r', c:'#f4f2ec', sol:1},
 'Ba(NO3)2':  {n:'Bari nitrat', s:'r', c:'#f4f2ec', sol:1},
 'Mn(NO3)2':  {n:'Mangan(II) nitrat', s:'r', c:'#f3dfe0', sol:1},
 NH4NO3:      {n:'Amoni nitrat (phân đạm)', s:'r', c:'#f4f2ec', sol:1},
 '(NH4)2SO4': {n:'Amoni sunfat (phân đạm SA)', s:'r', c:'#f4f2ec', sol:1},
 K3PO4:       {n:'Kali photphat', s:'r', c:'#f4f2ec', sol:1},
 K2SO3:       {n:'Kali sunfit', s:'r', c:'#f4f2ec', sol:1},
 MgCO3:       {n:'Magie cacbonat (trắng)', s:'r', c:'#f2f2ec'},
 ZnCO3:       {n:'Kẽm cacbonat (trắng)', s:'r', c:'#f2f2ec'},
 FeCO3:       {n:'Sắt(II) cacbonat', s:'r', c:'#c9c6b0'},
 Ag2CO3:      {n:'Bạc cacbonat (vàng nhạt)', s:'r', c:'#f2e8c4'},
 MnCO3:       {n:'Mangan(II) cacbonat', s:'r', c:'#f0dcd8'},
 'Mn(OH)2':   {n:'Mangan(II) hiđroxit (trắng)', s:'r', c:'#efe6d6'},
 CaSO3:       {n:'Canxi sunfit (trắng)', s:'r', c:'#f2f2ec'},
 BaSO3:       {n:'Bari sunfit (trắng)', s:'r', c:'#f2f2ec'},
 'Ca3(PO4)2': {n:'Canxi photphat (trắng)', s:'r', c:'#f2f2ec'},
 Ag3PO4:      {n:'Bạc photphat (vàng)', s:'r', c:'#f2d44a'},
 'Ba3(PO4)2': {n:'Bari photphat (trắng)', s:'r', c:'#f2f2ec'},
 'Mg3(PO4)2': {n:'Magie photphat (trắng)', s:'r', c:'#f2f2ec'},
 AlPO4:       {n:'Nhôm photphat (trắng)', s:'r', c:'#f2f2ec'},
 FePO4:       {n:'Sắt(III) photphat (vàng nhạt)', s:'r', c:'#f2e6b8'},
 'Zn3(PO4)2': {n:'Kẽm photphat (trắng)', s:'r', c:'#f2f2ec'},
 'Cu3(PO4)2': {n:'Đồng(II) photphat (xanh lam)', s:'r', c:'#7fc4c9'},
 'Fe3(PO4)2': {n:'Sắt(II) photphat', s:'r', c:'#d7e0d0'},
 'Mn3(PO4)2': {n:'Mangan(II) photphat', s:'r', c:'#f0dcd8'},
 // brom và bari hiđroxit: ngày 12 chế độ khó (điều chế dung dịch HBr tinh khiết), ngày 23 (bazơ của bari).
 // Nước brom và dung dịch Ba(OH)₂ đều ít tan, lọ trên kệ chỉ 0,2M (SOL_CM, che-do.js)
 'Br2':       {n:'Nước brom (vàng nâu)', s:'d', c:'#d9a04a', sol:1},
 'HBr':       {n:'Axit bromhiđric', s:'d', c:'#f0e6d2', sol:1, a:1},
 'Ba(OH)2':   {n:'Bari hiđroxit', s:'d', c:'#e4eef0', sol:1, b:1},
 'BaBr2':     {n:'Bari bromua', s:'r', c:'#f4f2ec', sol:1, slb:98}
};
const isPrecip = f => { const c = CHEMS[f]; return c.s === 'r' && !c.sol; };
/* Axit ĐẶC: lọ trên kệ chiến dịch là axit loãng (1–2 M, xem SOL_CM). Ca tự do có thêm lọ axit đặc, mang khoá riêng
   'X@đặc' trên kệ; rót vào cốc thì vẫn là chất X, game ghi thêm phần nào của X đang đặc (lab.dac, phong-thi-nghiem.js).
   Phản ứng có tag {X:'đặc'} chỉ chạy với phần đặc, tag {X:'loãng'} chỉ với phần loãng (phan-ung.js).
   CONC_MIN: tỉ lệ khối lượng axit / (axit + nước) tối thiểu để còn coi là đặc — dưới mức này axit đã bị pha loãng. */
const CONC_SHELF = {'H2SO4@đặc':'H2SO4', 'HNO3@đặc':'HNO3', 'HCl@đặc':'HCl'};
const baseChem = f => CONC_SHELF[f] || f;
const CONC_MIN = {H2SO4:.7, HNO3:.5, HCl:.25};
// mọi chất rắn tan đều lắng ở đáy cốc, phải khuấy bằng đũa mới tan (đun không làm tan) — kể cả đường, muối: ngày 1 dạy đúng thao tác này.
// slb (độ tan) hiện chỉ là dữ liệu tham khảo, chưa dùng để chia chất tan nhanh / chậm
const SLOW_DISSOLVE = Object.keys(CHEMS).filter(f => CHEMS[f].s === 'r' && CHEMS[f].sol);

/* ---- reactions: rg = reagents (mol ratio), pr = products, heat = needs đèn cồn, exo = toả nhiệt ---- */
/* Bảng phản ứng nằm ở phan-ung.js (nạp ngay trên) — sửa hoá học thì sửa file đó. */

/* ---- formatting helpers ---- */
const SUBS = '₀₁₂₃₄₅₆₇₈₉';
const sub = f => f.replace(/([A-Za-z)])(\d+)/g, (m,ch,d) => ch + [...d].map(x=>SUBS[+x]).join(''));
// Ngày 1 (chưa học mol): đếm bằng THÌA — mỗi lần nghiêng lọ là 1 thìa (= 0,1 mol, ngày 2 mới giảng). Các ngày khác ghi mol.
const spoonDay = () => typeof lab !== 'undefined' && !!lab && lab.i === 0 && !lab.hard && !(lab.day && lab.day.free);
const amt = n => spoonDay() ? (+(+n).toFixed(2)).toString().replace('.',',') + ' thìa'
                            : (+(n/10).toFixed(3)).toString().replace('.',',') + ' mol'; // doses can be fractional (0,05 mol...)
// dấu ở sản phẩm f theo quy ước SGK: ↓ chỉ cho kết tủa sinh ra trong dung dịch — không ghi khi đốt, đun, điện phân, có
// chất xúc tác / chất rút nước, hay khi không chất tham gia nào tan (CaO + CO₂); ↑ không ghi khi chất tham gia đã có khí
function rxMark(r, f){
  const rg = Object.keys(r.rg);
  if(CHEMS[f].s === 'k') return rg.some(g => CHEMS[g].s === 'k') ? '' : '↑';
  return isPrecip(f) && !(r.heat || r.burn || r.elec || r.cat) && rg.some(g => CHEMS[g].sol) ? '↓' : '';
}
// ghi chú nồng độ ngay sau công thức: H₂SO₄(loãng), HCl(đặc)
const rxTag = (r, f) => r.tag && r.tag[f] ? '(' + r.tag[f] + ')' : '';
// một vế: hệ số, công thức, (đặc)/(loãng); vế sản phẩm (mark) ghi thêm ↑ / ↓
const eqSide = (r, obj, mark) => Object.keys(obj).map(f =>
  (obj[f]>1? obj[f]:'') + sub(f) + rxTag(r, f) + (mark ? rxMark(r, f) : '')
).join(' + ');
function eqStr(r){ // auto-build balanced equation string with ↑/↓ markers
  // thuận nghịch: ⇌ không vẽ được kiểu —t°→ nên điều kiện ghi trong ngoặc ngay sau mũi tên
  const arrow = r.rev ? '⇌' + (rxOver(r) ? '(' + rxOver(r) + ')' : '') : '—' + rxOver(r) + '→';
  return eqSide(r, r.rg) + ' ' + arrow + ' ' + eqSide(r, r.pr, true);
}
// điều kiện ghi trên mũi tên: đốt cũng là t° như SGK viết
const rxOver = r => [(r.heat||r.burn)?'t°':'', r.elec?'đp':'', r.cat?r.cat.map(f => sub(f) + (r.tag && r.tag[f] ? ' ' + r.tag[f] : '')).join(','):'', r.cond||''].filter(Boolean).join(', ');
function fxOf(r){ // visual effect summary for a reaction
  const fx = [];
  // nung chất rắn khô (dry): không có dung dịch nên khí chỉ thoát ra chứ không sủi bọt, chất rắn sinh ra không phải kết tủa
  if(Object.keys(r.pr).some(f=>CHEMS[f].s==='k')) fx.push(r.dry ? 'khí thoát ra' : 'sủi bọt khí');
  // kết tủa chỉ có khi chất rắn sinh ra trong dung dịch: đốt (oxit rắn: 2Mg + O₂ → 2MgO) và điện phân (kim loại bám vào
  // điện cực) thì không — cùng ý với dấu ↓ của rxMark, nhưng đun dung dịch vẫn có thể ra kết tủa thật nên không chép nguyên
  if(!r.dry && !r.burn && !r.elec && Object.keys(r.pr).some(isPrecip)) fx.push('kết tủa');
  if(r.exo) fx.push('toả nhiệt');
  return fx.join(', ');
}

/* ---- customers: [name, emoji, self-pronoun] ---- */
const CUSTOMERS = [
 ['Bà Tư','lò bánh mì','bà'], ['Chú Ba','nông dân','chú'], ['Bé Na','học sinh lớp 8','em'], ['Anh Minh','thợ xây','anh'],
 ['Cô Lan','y tá trạm xá','cô'], ['Ông Sáu','chủ ao cá','ông'], ['Bạn Tí','học sinh lớp 8','mình'], ['Chị Hoa','tiệm vàng bạc','chị'],
 ['Thầy Nam','giáo viên Hoá','thầy'], ['Cô Mai','quán chè','cô']
];
/* ---- kiên nhẫn của từng khách: nhân vào đồng hồ chờ (vòng tròn ở góc bóng thoại), theo tính cách trong WAIT_LINES.
   Bà Tư, Chú Ba chờ được lâu; Anh Minh vội, Bạn Tí nóng ruột; Chị Hoa kỹ tính. ---- */
const PATIENCE = [1.25, 1.25, 1, 0.8, 1, 1.1, 0.8, 0.9, 1, 1.1];
// mọi lời thoại NPC (khách, giáo sư, DAY_STORY của từng ngày): xem file loi-thoai.js
// điền chỗ trống {x} trong câu thoại bằng vars.x — chỗ nào không có trong vars thì giữ nguyên
const fillLine = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (all, k) => k in vars ? vars[k] : all);
const capSent = s => s.replace(/^(\s*)(\S)/, (_, a, b) => a + b.toUpperCase()).replace(/([!?]\s+)(\S)/g, (_, a, b) => a + b.toUpperCase());
const pickLine = list => list[Math.floor(Math.random()*list.length)];

/* ---- order builder: o(customerIdx, chemFormula, doses, opts) ---- */
function o(who, chem, n, opts){
  return Object.assign({who, chem, n}, opts||{});
}
/* ---- phần thêm của chế độ khó cho một ngày bàn thí nghiệm: day.kho = {chems, tools, orders} nối vào kệ, dụng cụ,
   đơn hàng của ngày đó (startLab dùng khi đang bật chế độ khó; khoi-dong.js kiểm tra như một ngày riêng) ---- */
const withHard = day => !day.kho ? day : Object.assign({}, day, {
  chems:[...new Set(day.chems.concat(day.kho.chems || []))],
  tools:[...new Set(day.tools.concat(day.kho.tools || []))],
  orders:day.orders.concat(day.kho.orders || [])});

/* ---- 31 days, 5 chương. Lab day: {story, chems, tools, dur, orders, s1}. Minigame day: {story, mg, ...data}.
   Ngày bàn thí nghiệm có 8 đơn, ngày luyện tập (7, 14, 21, 28) có 10 đơn; kệ có ít nhất 5 chất không kể nước. Từ ngày 6,
   mỗi đơn cần một phản ứng — đơn không hỏi chất có sẵn trên kệ (rót thẳng ra là giao được), và trong một ngày các đơn
   dùng phản ứng khác nhau (chỉ ngày 29, 30 có hai đơn chung một phản ứng: điện phân CuCl₂ ra cả Cu lẫn Cl₂, nung thuốc
   tím ra cả O₂ lẫn bã MnO₂). Ngày 1, 2 chưa học phản ứng nên là 8 đơn pha dung dịch. dur ≈ 80–125 giây gốc mỗi đơn,
   s1 (đơn cần cho 1 sao) = 5 / 8 và 6 / 10.
   Ngày đi thực tế: {story, trip} — trip là khoá chuyến đi trong TRIPS (js/tham-quan.js). ---- */
/* tên / mô tả từng ngày (day.t) nằm ở js/lich.js — sửa ở đó */
/* tools: spoon, book, quy, gas, heat, filter, elec (sink + đũa thuỷ tinh luôn có sẵn) */
const DAYS = [
 // ================= CHƯƠNG 1: NHẬP MÔN & OXI (1–7) =================
 {
  story:DAY_STORY[1],
  chems:['H2O','NaCl','C12H22O11','MgSO4','CuSO4','KCl','NaHCO3'], tools:[], dur:800, s1:5,
  orders:[ o(2,'C12H22O11',1,{water:1,pname:'nước đường'}),
           o(0,'NaCl',1,{water:1,pname:'nước muối'}),
           o(4,'MgSO4',1,{water:1,pname:'nước muối tắm Epsom (khuấy cho tan!)'}),
           o(1,'KCl',1,{water:1,pname:'nước phân kali tưới rau'}),
           o(9,'C12H22O11',2,{water:1,pname:'nước đường nấu chè'}),
           o(5,'CuSO4',1,{water:1,pname:'nước đồng sunfat (khuấy cho tan!)'}),
           o(7,'NaHCO3',1,{water:1,pname:'nước thuốc muối'}),
           o(3,'NaCl',2,{water:1,pname:'nước muối ngâm rau'}) ]},

 {
  story:DAY_STORY[2],
  chems:['H2O','NaCl','C12H22O11','KCl','CuSO4','NaHCO3'], tools:['spoon'], dur:600, s1:5,
  orders:[ o(3,'C12H22O11',2,{water:1,pname:'nước đường (0,2 mol đường)'}),
           o(8,'NaCl',3,{water:1,pname:'nước muối (0,3 mol NaCl)',
             line:SPECIAL_LINES.avogadroThay}),
           o(6,'C12H22O11',1,{water:1,pname:'nước đường loãng',
             line:SPECIAL_LINES.avogadroTro}),
           o(1,'KCl',2,{water:1,pname:'nước phân kali (0,2 mol KCl)'}),
           o(0,'NaHCO3',1,{water:1,pname:'nước thuốc muối (0,1 mol NaHCO₃)'}),
           o(9,'C12H22O11',3,{water:1,pname:'nước đường nấu chè (0,3 mol đường)'}),
           o(5,'CuSO4',2,{water:1,pname:'dung dịch đồng sunfat (0,2 mol)'}),
           o(7,'NaCl',2,{water:1,pname:'nước muối (0,2 mol NaCl)'}) ]},

 {mg:'bins',
  story:DAY_STORY[3],
  bins:['Nguyên tử','Phân tử đơn chất','Phân tử hợp chất'], binNotes:['kim loại'],
  items:[['Fe',0],['Cu',0],['Na',0],['Ag',0],['O2',1],['H2',1],['N2',1],['Cl2',1],['H2O',2],['CO2',2],['NaCl',2],['H2SO4',2]],
  // CHẾ ĐỘ KHÓ: tạo ion (MG.ion trong che-do.js). Mỗi nhóm bốc [số câu, các nguyên tố] rồi xáo chung. Nguyên tố phải là
  // nhóm A có ion bền giống khí hiếm (ptIon) và có bóng trong ATOM_STYLE — khoi-dong.js kiểm tra
  hard:{
   note:'Mỗi câu chỉ có <b>một nguyên tử</b>, vẽ đủ các lớp electron; lớp ngoài cùng xếp theo sơ đồ Lewis. Tự xét nên <b>nhường</b> electron lớp ngoài hay <b>nhận</b> các electron tự do trôi quanh, bao nhiêu cái, để nguyên tử thành ion bền như khí hiếm. 10 câu trong 150 giây.',
   story:DAY_STORY['3-kho'],
   time:150,
   pools:[[5, ['Li','Na','K','Mg','Ca','Al']], [5, ['N','O','F','P','S','Cl','Br']]]}},

 {mg:'valence',
  story:DAY_STORY[4],
  // mỗi lượt bốc theo thứ tự: [số câu, danh sách]. Hai nguyên tố: [A, hoá trị A, B, hoá trị B, tên];
  // axit / bazơ / muối: [kim loại hoặc H, hoá trị, gốc, tên] — câu trước buildFrom có gốc dựng sẵn, từ đó ráp từ nguyên tử
  buildFrom:3,
  pools:[
   [1, [['H',1,'O',2,'nước'], ['Na',1,'O',2,'natri oxit'], ['H',1,'S',2,'hiđro sunfua'], ['Mg',2,'Cl',1,'magie clorua'],
        ['Ca',2,'Cl',1,'canxi clorua'], ['Fe',2,'Cl',1,'sắt(II) clorua'], ['N',3,'H',1,'amoniac'], ['Al',3,'Cl',1,'nhôm clorua'],
        ['Fe',3,'Cl',1,'sắt(III) clorua'], ['C',4,'H',1,'metan'], ['C',4,'O',2,'khí cacbonic'], ['S',4,'O',2,'lưu huỳnh đioxit'],
        ['S',6,'O',2,'lưu huỳnh trioxit'], ['Al',3,'O',2,'nhôm oxit'], ['Fe',3,'O',2,'sắt(III) oxit'],
        ['P',5,'O',2,'điphotpho pentaoxit'], ['N',5,'O',2,'đinitơ pentaoxit'], ['Mg',2,'N',3,'magie nitrua']]],
   [2, [['Na',1,'OH','natri hiđroxit'], ['Ca',2,'OH','canxi hiđroxit'], ['Al',3,'OH','nhôm hiđroxit'], ['Fe',3,'OH','sắt(III) hiđroxit'],
        ['H',1,'SO4','axit sunfuric'], ['Na',1,'SO4','natri sunfat'], ['Cu',2,'SO4','đồng(II) sunfat'], ['H',1,'NO3','axit nitric'],
        ['Ca',2,'NO3','canxi nitrat'], ['Na',1,'CO3','natri cacbonat'], ['Ca',2,'CO3','canxi cacbonat'], ['H',1,'PO4','axit photphoric']]],
   [1, [['H',1,'SO4','axit sunfuric'], ['H',1,'NO3','axit nitric'], ['H',1,'CO3','axit cacbonic'], ['H',1,'PO4','axit photphoric']]],
   [1, [['Na',1,'OH','natri hiđroxit'], ['K',1,'OH','kali hiđroxit'], ['Ba',2,'OH','bari hiđroxit'], ['Cu',2,'OH','đồng(II) hiđroxit'],
        ['Mg',2,'OH','magie hiđroxit']]],
   [3, [['K',1,'SO4','kali sunfat'], ['Ba',2,'SO4','bari sunfat'], ['Zn',2,'SO4','kẽm sunfat'], ['Cu',2,'SO4','đồng(II) sunfat'],
        ['K',1,'NO3','kali nitrat'], ['Ag',1,'NO3','bạc nitrat'], ['Na',1,'NO3','natri nitrat'], ['K',1,'CO3','kali cacbonat'],
        ['Ca',2,'CO3','canxi cacbonat'], ['Mg',2,'CO3','magie cacbonat'], ['Na',1,'PO4','natri photphat']]]],
  // tạo chất tự do (sau khi xong 8 câu) + khám phá: sổ chất = mọi câu trong pools + các chất dưới đây (cả các gốc chỉ dùng ở đây)
  freeExtra:[['Na',1,'Cl',1,'natri clorua'], ['K',1,'Cl',1,'kali clorua'], ['H',1,'Cl',1,'hiđro clorua'], ['Ag',1,'Cl',1,'bạc clorua'],
   ['Zn',2,'Cl',1,'kẽm clorua'], ['Cu',2,'Cl',1,'đồng(II) clorua'], ['Ba',2,'Cl',1,'bari clorua'], ['K',1,'O',2,'kali oxit'],
   ['Mg',2,'O',2,'magie oxit'], ['Ca',2,'O',2,'canxi oxit'], ['Zn',2,'O',2,'kẽm oxit'], ['Cu',2,'O',2,'đồng(II) oxit'],
   ['Cu',1,'O',2,'đồng(I) oxit'], ['Ba',2,'O',2,'bari oxit'], ['Fe',2,'O',2,'sắt(II) oxit'], ['C',2,'O',2,'cacbon oxit'],
   ['N',4,'O',2,'nitơ đioxit'], ['Na',1,'S',2,'natri sunfua'], ['Zn',2,'S',2,'kẽm sunfua'], ['Al',3,'S',2,'nhôm sunfua'],
   ['Ca',2,'SO4','canxi sunfat'], ['Mg',2,'SO4','magie sunfat'], ['Ba',2,'NO3','bari nitrat'], ['Cu',2,'NO3','đồng(II) nitrat'],
   ['Zn',2,'OH','kẽm hiđroxit'], ['Fe',2,'OH','sắt(II) hiđroxit'], ['K',1,'PO4','kali photphat'], ['Ba',2,'CO3','bari cacbonat'],
   ['K',1,'S',2,'kali sunfua'], ['Ca',2,'S',2,'canxi sunfua'], ['Mg',2,'S',2,'magie sunfua'], ['Ba',2,'S',2,'bari sunfua'],
   ['Fe',2,'S',2,'sắt(II) sunfua'], ['Cu',2,'S',2,'đồng(II) sunfua'], ['Ag',1,'S',2,'bạc sunfua'], ['Ag',1,'O',2,'bạc oxit'],
   ['N',2,'O',2,'nitơ oxit'], ['C',4,'S',2,'cacbon đisunfua'], ['C',4,'Cl',1,'cacbon tetraclorua'],
   ['P',3,'Cl',1,'photpho triclorua'], ['P',5,'Cl',1,'photpho pentaclorua'],
   ['Na',1,'SO3','natri sunfit'], ['K',1,'SO3','kali sunfit'], ['H',1,'SO3','axit sunfurơ'], ['Ca',2,'SO3','canxi sunfit'],
   ['Ba',2,'SO3','bari sunfit'], ['Na',1,'S2O7','natri đisunfat'], ['K',1,'S2O7','kali đisunfat'], ['H',1,'S2O7','axit đisunfuric (oleum)'],
   ['Na',1,'NO2','natri nitrit'], ['K',1,'NO2','kali nitrit'], ['H',1,'NO2','axit nitrơ'],
   ['Na',1,'HCO3','natri hiđrocacbonat (thuốc muối)'], ['K',1,'HCO3','kali hiđrocacbonat'], ['Ca',2,'HCO3','canxi hiđrocacbonat'],
   ['Na',1,'HSO4','natri hiđrosunfat'], ['K',1,'HSO4','kali hiđrosunfat'], ['Na',1,'H2PO4','natri đihiđrophotphat'],
   ['Na',1,'HPO4','natri hiđrophotphat'], ['Ca',2,'HPO4','canxi hiđrophotphat'],
   ['K',1,'ClO3','kali clorat'], ['Na',1,'ClO3','natri clorat'], ['H',1,'ClO3','axit cloric'],
   // muối hữu cơ: mỗi gốc tới 2 nguyên tử C (tính từng gốc — (CH₃COO)₂Ca có 4 C vẫn nhận). Chất nào cần quá 16 bóng
   // (MAX ở MG.valence, vd. Al(CH₃COO)₃ = 22) thì không ghép nổi nên không đưa vào
   ['Na',1,'HCOO','natri fomat'], ['K',1,'HCOO','kali fomat'], ['Ag',1,'HCOO','bạc fomat'], ['Mg',2,'HCOO','magie fomat'],
   ['Ca',2,'HCOO','canxi fomat'], ['Ba',2,'HCOO','bari fomat'], ['Zn',2,'HCOO','kẽm fomat'], ['Fe',2,'HCOO','sắt(II) fomat'],
   ['Cu',2,'HCOO','đồng(II) fomat'],
   ['Na',1,'CH3COO','natri axetat'], ['K',1,'CH3COO','kali axetat'], ['Ag',1,'CH3COO','bạc axetat'], ['Mg',2,'CH3COO','magie axetat'],
   ['Ca',2,'CH3COO','canxi axetat'], ['Ba',2,'CH3COO','bari axetat'], ['Zn',2,'CH3COO','kẽm axetat'], ['Fe',2,'CH3COO','sắt(II) axetat'],
   ['Cu',2,'CH3COO','đồng(II) axetat'],
   ['Na',1,'CH3O','natri metylat'], ['K',1,'CH3O','kali metylat'], ['Na',1,'C2H5O','natri etylat'], ['K',1,'C2H5O','kali etylat'],
   ['H',1,'C2O4','axit oxalic'], ['Na',1,'C2O4','natri oxalat'], ['K',1,'C2O4','kali oxalat'], ['Ag',1,'C2O4','bạc oxalat'],
   ['Mg',2,'C2O4','magie oxalat'], ['Ca',2,'C2O4','canxi oxalat'], ['Ba',2,'C2O4','bari oxalat'], ['Zn',2,'C2O4','kẽm oxalat'],
   ['Fe',2,'C2O4','sắt(II) oxalat'], ['Cu',2,'C2O4','đồng(II) oxalat']],
  // CHẾ ĐỘ KHÓ: sơ đồ Lewis (MG.lewis trong che-do.js). Mỗi lượt bốc theo thứ tự: [số câu, danh sách [công thức, tên]].
  // Đề không ghi công thức — mỗi chất phải là cách ghép ÍT nguyên tử nhất mà mọi nguyên tử đủ electron (khoi-dong.js kiểm
  // tra số electron khớp); nguyên tố phải có trong LW_E. Có kim loại thì là liên kết ion, toàn phi kim là cộng hoá trị
  hard:{
   note:'Nguyên tử vẽ theo <b>sơ đồ Lewis</b>, mỗi chấm là một electron lớp ngoài cùng. Hai phi kim: <b>nối hai chấm</b> thành liên kết cộng hoá trị; có kim loại: <b>kéo electron</b> của kim loại sang phi kim thành liên kết ion. 8 câu trong 240 giây.',
   story:DAY_STORY['4-kho'],
   time:240,
   pools:[
    [2, [['HCl','hiđro clorua'], ['H2O','nước'], ['NH3','amoniac'], ['CH4','metan'], ['H2S','hiđro sunfua'], ['CCl4','cacbon tetraclorua'],
         ['PCl3','photpho triclorua']]],
    [2, [['NaCl','natri clorua'], ['KCl','kali clorua'], ['MgO','magie oxit'], ['CaO','canxi oxit'], ['Na2O','natri oxit'],
         ['K2S','kali sunfua'], ['MgCl2','magie clorua'], ['CaCl2','canxi clorua']]],
    [2, [['O2','khí oxi'], ['N2','khí nitơ'], ['CO2','khí cacbonic'], ['CS2','cacbon đisunfua'], ['HCN','axit xianhiđric']]],
    [2, [['Al2O3','nhôm oxit'], ['Mg3N2','magie nitrua'], ['Ca3N2','canxi nitrua'], ['Al2S3','nhôm sunfua']]]]}},

 {mg:'balance',
  story:DAY_STORY[5],
  // mỗi lượt bốc theo thứ tự: [số câu, danh sách]. Viết 'chất + chất = sản phẩm + …', không ghi hệ số — hệ số đúng lấy
  // từ dòng có đúng các chất đó trong REACTIONS (phan-ung.js), khoi-dong.js kiểm tra dòng đó có thật và hệ số ≤ BAL_BIG
  pools:[[2, ['H2 + O2 = H2O', 'Mg + O2 = MgO', 'Cu + O2 = CuO', 'Zn + O2 = ZnO', 'H2 + Cl2 = HCl', 'Na + Cl2 = NaCl']],
         [2, ['Fe + O2 = Fe3O4', 'Na + O2 = Na2O', 'Zn + HCl = ZnCl2 + H2', 'Na + H2O = NaOH + H2', 'H2O = H2 + O2']],
         [2, ['Al + O2 = Al2O3', 'P + O2 = P2O5', 'Fe2O3 + H2 = Fe + H2O', 'Fe + Cl2 = FeCl3', 'N2 + H2 = NH3']]]},

 {
  story:DAY_STORY[6],
  chems:['Mg','Al','Zn','Fe','Cu','C','S','P','O2'], tools:['spoon','book','heat','gas','burn'], dur:670, s1:5,
  orders:[ o(4,'MgO',2,{pname:'magie oxit'}),
           o(2,'CO2',1,{pname:'khí cacbonic'}),
           o(8,'Fe3O4',1,{pname:'oxit sắt từ'}),
           o(9,'SO2',1,{pname:'khí sunfurơ'}),
           o(7,'CuO',2,{pname:'đồng(II) oxit đen'}),
           o(3,'ZnO',2,{pname:'kẽm oxit'}),
           o(6,'Al2O3',2,{pname:'nhôm oxit'}),
           o(5,'P2O5',2,{pname:'điphotpho pentaoxit'}) ]},

 {
  story:DAY_STORY[7],
  chems:['Na','K','Mg','Al','Zn','Fe','Cu','C','S','P','O2'], tools:['spoon','book','heat','gas','burn'], dur:900, s1:6,
  orders:[ o(0,'Na2O',2,{pname:'natri oxit (đốt natri, lửa vàng)'}),
           o(4,'MgO',2,{pname:'magie oxit'}),
           o(6,'CO2',1,{pname:'khí cacbonic'}),
           o(8,'Fe3O4',1,{pname:'oxit sắt từ'}),
           o(1,'K2O',2,{pname:'kali oxit (đốt kali, lửa tím hồng)'}),
           o(9,'SO2',1,{pname:'khí sunfurơ'}),
           o(7,'CuO',2,{pname:'đồng(II) oxit đen'}),
           o(3,'Al2O3',2,{pname:'nhôm oxit'}),
           o(5,'P2O5',2,{pname:'điphotpho pentaoxit'}),
           o(2,'ZnO',2,{pname:'kẽm oxit'}) ]},

 // ================= CHƯƠNG 2: HIĐRO – NƯỚC – AXIT BAZƠ (8–14) =================
 {
  // HIĐRO: tự điều chế (kim loại + axit, hứng khí) rồi dùng chính lọ H₂ đó khử oxit kim loại — kệ không có H₂, Fe, Cu
  story:DAY_STORY[8],
  chems:['H2O','HCl','H2SO4','Zn','Mg','Al','CuO','Fe2O3'], tools:['spoon','book','heat','gas','filter'], dur:800, s1:5,
  orders:[ o(6,'H2',1,{pname:'khí hiđro (Zn + axit)'}),
           o(1,'MgCl2',1,{pname:'magie clorua (Mg + HCl)'}),
           o(8,'Cu',1,{pname:'đồng đỏ (H₂ tự điều chế khử CuO)'}),
           o(9,'ZnSO4',1,{pname:'kẽm sunfat (Zn + H₂SO₄ loãng)'}),
           o(3,'Fe',2,{pname:'sắt (H₂ khử Fe₂O₃)'}),
           o(4,'AlCl3',1,{pname:'nhôm clorua (Al + HCl)'}),
           o(5,'MgSO4',1,{pname:'magie sunfat (Mg + H₂SO₄ loãng)'}),
           o(7,'Al2(SO4)3',1,{pname:'nhôm sunfat (Al + H₂SO₄ loãng)'}) ]},

 {
  // OXI: tự điều chế (nhiệt phân thuốc tím; KClO₃ có MnO₂ xúc tác) rồi đốt chất trong chính lọ oxi vừa thu — kệ không có O₂
  story:DAY_STORY[9],
  chems:['H2O','KMnO4','KClO3','MnO2','S','C','Fe','Mg','Cu','Zn'], tools:['spoon','book','heat','gas','burn','filter'], dur:880, s1:5,
  orders:[ o(9,'O2',1,{pname:'khí oxi (nhiệt phân thuốc tím)'}),
           o(5,'O2',3,{pname:'khí oxi (KClO₃ + MnO₂ xúc tác)'}),
           o(2,'SO2',1,{pname:'khí sunfurơ (đốt S trong oxi vừa thu)'}),
           o(6,'Fe3O4',1,{pname:'oxit sắt từ (đốt sắt trong oxi)'}),
           o(0,'CO2',1,{pname:'khí cacbonic (đốt than trong oxi)'}),
           o(4,'MgO',2,{pname:'magie oxit (đốt Mg trong oxi tự điều chế)'}),
           o(7,'CuO',2,{pname:'đồng(II) oxit (đốt đồng trong oxi)'}),
           o(3,'ZnO',2,{pname:'kẽm oxit (đốt kẽm trong oxi)'}) ]},

 {mg:'identify', gas:1,
  story:DAY_STORY[10],
  // lọ KHÍ mất nhãn: thử bằng que đóm còn tàn đỏ, que đóm đang cháy, nước vôi trong (bảng TESTS, phan-ung.js).
  // Lọ thứ ba lúc là CO₂, lúc là SO₂: cả hai cùng dập tắt que đóm và làm đục nước vôi, nên không bao giờ chung một bộ
  reagents:['domTan','domChay','Ca(OH)2'],
  sets:[['H2','O2','CO2'], ['H2','O2','SO2']]},

 {
  story:DAY_STORY[11],
  chems:['H2O','N2','H2','HCl','HNO3','H2SO4','NaOH','CuO','CaO'], tools:['spoon','book','quy','gas','heat','filter'], dur:910, s1:5,
  orders:[ o(8,'NH3',2,{pname:'khí amoniac (tổng hợp N₂ + H₂)'}),
           o(4,'NH4Cl',2,{pname:'amoni clorua (NH₃ + HCl — khói trắng)'}),
           o(1,'NH4NO3',2,{pname:'amoni nitrat — phân đạm (NH₃ + HNO₃)'}),
           o(5,'(NH4)2SO4',1,{pname:'amoni sunfat — phân SA (NH₃ + H₂SO₄)'}),
           o(2,'Cu',3,{pname:'đồng (NH₃ khử CuO)'}),
           o(7,'Cu(NO3)2',1,{pname:'đồng(II) nitrat (CuO tan trong HNO₃)'}),
           o(6,'NH3',2,{pname:'khí amoniac (đuổi ra từ NH₄Cl bằng xút)'}),
           o(9,'Ca(NO3)2',1,{pname:'canxi nitrat — phân đạm (CaO + HNO₃)'}) ]},

 {
  story:DAY_STORY[12],
  chems:['H2O','Na','Mg','Zn','Fe','Cu','H2','Cl2','Ca(OH)2'], tools:['spoon','book','quy','heat','gas','burn'], dur:720, s1:5,
  orders:[ o(0,'NaCl',2,{pname:'muối ăn (từ Na + Cl₂!)'}),
           o(1,'CuCl2',1,{pname:'đồng(II) clorua (đốt đồng trong clo)'}),
           o(9,'FeCl3',2,{pname:'sắt(III) clorua (đốt sắt trong clo)'}),
           o(3,'HCl',2,{pname:'axit clohiđric (H₂ + Cl₂)'}),
           o(4,'CaOCl2',1,{pname:'clorua vôi khử trùng (Cl₂ + nước vôi)'}),
           o(6,'MgCl2',1,{pname:'magie clorua (đốt Mg trong clo)'}),
           o(5,'ZnCl2',1,{pname:'kẽm clorua (đốt kẽm trong clo)'}),
           o(8,'FeCl2',1,{pname:'sắt(II) clorua (sắt + axit HCl vừa điều chế)'}) ],
  // chế độ khó: thêm nước brom, khí SO₂, dung dịch Ba(OH)₂ — điều chế dung dịch chỉ có HBr:
  // Br₂ + SO₂ + 2H₂O → 2HBr + H₂SO₄, rồi Ba(OH)₂ vừa đủ kéo gốc sunfat thành BaSO₄↓, lọc bỏ là còn HBr
  kho:{chems:['Br2','SO2','Ba(OH)2'], tools:['filter'],
       orders:[ o(8,'HBr',2,{pname:'axit bromhiđric tinh khiết (Br₂ + SO₂, lọc bỏ gốc sunfat)', strip:'Ba(OH)2'}) ]}},

 {
  // ĐI THỰC TẾ 1 (js/tham-quan.js, chuyến 'giadung'): chất đã học trong đời sống gia đình — chấm sao theo câu trả lời
  story:DAY_STORY[13], trip:'giadung'},

 {
  story:DAY_STORY[14],
  chems:['H2O','HCl','Zn','Mg','Na','CuO','Fe2O3','CaO','P2O5','KMnO4','N2','H2'], tools:['spoon','book','quy','gas','heat','filter'], dur:950, s1:6,
  orders:[ o(2,'ZnCl2',1,{pname:'kẽm clorua (Zn + axit)'}),
           o(8,'Cu',1,{pname:'đồng (H₂ khử CuO)'}),
           o(4,'NaOH',2,{pname:'natri hiđroxit (Na + nước)'}),
           o(0,'Ca(OH)2',1,{pname:'nước vôi trong (CaO + nước)'}),
           o(9,'Fe',2,{pname:'sắt (H₂ khử Fe₂O₃)'}),
           o(3,'H3PO4',2,{pname:'axit photphoric (P₂O₅ + nước)'}),
           o(5,'O2',1,{pname:'khí oxi (nhiệt phân thuốc tím)'}),
           o(1,'NH3',2,{pname:'khí amoniac (N₂ + H₂)'}),
           o(7,'MgCl2',1,{pname:'magie clorua (Mg + axit)'}),
           o(6,'NH4Cl',2,{pname:'amoni clorua (NH₃ + HCl)'}) ]}
];

DAYS.push(
 // ================= CHƯƠNG 3: AXIT – BAZƠ – MUỐI (15–21) =================
 {
  story:DAY_STORY[15],
  chems:['H2O','HCl','H2SO4','Zn','Fe','CuO','MgO','Fe2O3'], tools:['spoon','book','quy','gas','filter'], dur:680, s1:5,
  orders:[ o(0,'CuCl2',1,{pname:'đồng(II) clorua (gốc −Cl)'}),
           o(4,'CuSO4',1,{pname:'đồng(II) sunfat (gốc =SO₄)'}),
           o(9,'ZnSO4',1,{pname:'kẽm sunfat'}),
           o(7,'FeSO4',1,{pname:'sắt(II) sunfat'}),
           o(3,'H2',1,{pname:'khí hiđro (Zn + HCl)'}),
           o(5,'MgCl2',1,{pname:'magie clorua (MgO + axit)'}),
           o(8,'FeCl3',2,{pname:'sắt(III) clorua (Fe₂O₃ + HCl)'}),
           o(1,'Fe2(SO4)3',1,{pname:'sắt(III) sunfat (Fe₂O₃ + H₂SO₄)'}) ]},

 {
  story:DAY_STORY[16],
  chems:['H2O','NaOH','Ca(OH)2','CuSO4','FeCl3','MgCl2','CO2'], tools:['spoon','book','quy','heat','filter'], dur:720, s1:5,
  orders:[ o(2,'Cu(OH)2',1,{pname:'đồng(II) hiđroxit xanh lam'}),
           o(9,'Fe(OH)3',1,{pname:'sắt(III) hiđroxit nâu đỏ'}),
           o(6,'Mg(OH)2',1,{pname:'magie hiđroxit trắng (MgCl₂ + kiềm)'}),
           o(5,'CuO',1,{pname:'đồng(II) oxit (nung Cu(OH)₂)'}),
           o(3,'CaCO3',1,{pname:'canxi cacbonat (CO₂ làm đục nước vôi)'}),
           o(8,'Fe2O3',1,{pname:'sắt(III) oxit (nung Fe(OH)₃)'}),
           o(0,'Na2CO3',1,{pname:'natri cacbonat (CO₂ + 2NaOH)'}),
           o(4,'MgO',1,{pname:'magie oxit (nung Mg(OH)₂)'}) ]},

 {mg:'bins',
  story:DAY_STORY[17],
  bins:['Oxit','Axit','Bazơ','Muối'], binScale:1.3,
  items:[['CO2',0],['CaO',0],['Fe2O3',0],['SO2',0],['HCl',1],['H2SO4',1],['HNO3',1],['NaOH',2],['KOH',2],['Cu(OH)2',2],['NaCl',3],['CuSO4',3],['Na2CO3',3],['NaHCO3',3]]},

 {
  story:DAY_STORY[18],
  chems:['H2O','HCl','H2SO4','HNO3','NaOH','KOH','Ca(OH)2'], tools:['spoon','book','quy'], dur:600, s1:5,
  orders:[ o(0,'NaCl',1,{pname:'muối ăn'}),
           o(8,'KCl',1,{pname:'kali clorua'}),
           o(1,'K2SO4',1,{pname:'kali sunfat bón cây'}),
           o(4,'Na2SO4',1,{pname:'natri sunfat'}),
           o(5,'NaNO3',1,{pname:'natri nitrat'}),
           o(6,'KNO3',1,{pname:'kali nitrat (diêm tiêu)'}),
           o(3,'CaCl2',1,{pname:'canxi clorua hút ẩm'}),
           o(9,'Ca(NO3)2',1,{pname:'canxi nitrat — phân bón'}) ]},

 {
  story:DAY_STORY[19],
  chems:['H2O','AgNO3','NaCl','BaCl2','Na2SO4','Na2CO3','CaCl2','CuSO4'], tools:['spoon','book','filter'], dur:640, s1:5,
  orders:[ o(0,'AgCl',1,{pname:'bạc clorua trắng'}),
           o(4,'BaSO4',1,{pname:'bari sunfat trắng'}),
           o(3,'CaCO3',1,{pname:'canxi cacbonat (Na₂CO₃ + CaCl₂)'}),
           o(7,'BaCO3',1,{pname:'bari cacbonat trắng'}),
           o(2,'CaSO4',1,{pname:'canxi sunfat — thạch cao'}),
           o(8,'Ca(NO3)2',1,{pname:'canxi nitrat (nước lọc sau khi tách AgCl)'}),
           o(9,'CuCl2',1,{pname:'đồng(II) clorua (nước lọc sau khi tách BaSO₄)'}),
           o(1,'Ag2CO3',1,{pname:'bạc cacbonat vàng nhạt'}) ]},

 {mg:'identify',
  story:DAY_STORY[20],
  // mỗi lượt bốc ngẫu nhiên MỘT bộ 3 lọ; bộ nào cũng phải phân biệt được bằng quỳ + reagents (khoi-dong.js kiểm tra)
  reagents:['BaCl2','AgNO3','Na2CO3'],
  sets:[['HCl','H2SO4','NaOH'], ['HCl','NaCl','NaOH'], ['H2SO4','Na2SO4','NaCl'],
        ['HCl','NaCl','H2O'], ['NaOH','Ca(OH)2','NaCl'], ['H2SO4','NaOH','Na2SO4']]},

 {
  story:DAY_STORY[21],
  chems:['H2O','Zn','Fe','HCl','H2SO4','NaOH','CuSO4','AgNO3','BaCl2'], tools:['spoon','book','quy','gas','heat','filter'], dur:850, s1:6,
  orders:[ o(9,'Cu(OH)2',1,{pname:'đồng(II) hiđroxit'}),
           o(3,'H2',2,{pname:'khí hiđro (0,2 mol)'}),
           o(8,'ZnSO4',1,{pname:'kẽm sunfat'}),
           o(0,'AgCl',1,{pname:'bạc clorua (AgNO₃ + axit)'}),
           o(1,'Cu',1,{pname:'đồng (Fe đẩy khỏi CuSO₄)'}),
           o(4,'Na2SO4',1,{pname:'natri sunfat'}),
           o(5,'NaCl',1,{pname:'muối ăn (trung hoà HCl bằng NaOH)'}),
           o(7,'FeCl2',1,{pname:'sắt(II) clorua'}),
           o(2,'BaSO4',1,{pname:'bari sunfat trắng (BaCl₂ + axit)'}),
           o(6,'CuO',1,{pname:'đồng(II) oxit (nung Cu(OH)₂)'}) ]},

 // ================= CHƯƠNG 4: KIM LOẠI & PHI KIM (22–28) =================
 {
  story:DAY_STORY[22],
  chems:['H2O','Na','K','O2','Cl2','CO2'], tools:['spoon','book','quy','gas','heat','burn'], dur:750, s1:5,
  orders:[ o(4,'NaOH',2,{pname:'natri hiđroxit (Na + nước)'}),
           o(6,'H2',1,{pname:'khí hiđro (hứng từ K + nước)'}),
           o(8,'Na2O',2,{pname:'natri oxit (đốt Na trong lọ oxi)'}),
           o(7,'KCl',2,{pname:'kali clorua (đốt K trong khí clo)'}),
           o(3,'K2O',2,{pname:'kali oxit (đốt K trong lọ oxi)'}),
           o(0,'NaCl',2,{pname:'muối ăn (đốt Na trong khí clo)'}),
           o(1,'KOH',4,{pname:'kali hiđroxit (K₂O + nước)'}),
           o(9,'K2CO3',1,{pname:'kali cacbonat (CO₂ + KOH)'}) ]},

 {
  story:DAY_STORY[23],
  chems:['H2O','Mg','O2','CaO','HCl','H2SO4','Ba(OH)2'], tools:['spoon','book','quy','gas','heat','burn','filter'], dur:780, s1:5,
  orders:[ o(3,'MgO',2,{pname:'magie oxit (đốt Mg trong lọ oxi)'}),
           o(0,'Ca(OH)2',1,{pname:'nước vôi trong (tôi vôi)'}),
           o(8,'MgSO4',1,{pname:'magie sunfat (Mg + H₂SO₄ loãng)'}),
           o(2,'BaSO4',1,{pname:'bari sunfat trắng (Ba(OH)₂ + H₂SO₄)'}),
           o(5,'MgCl2',1,{pname:'magie clorua (Mg + HCl)'}),
           o(6,'BaCl2',1,{pname:'bari clorua (Ba(OH)₂ + HCl)'}),
           o(1,'Mg(OH)2',1,{pname:'magie hiđroxit (MgCl₂ + Ba(OH)₂, lọc lấy kết tủa)'}),
           o(9,'CaCl2',1,{pname:'canxi clorua (vôi sống + HCl)'}) ]},

 // Ngày 24 TẠM THỜI là minigame bảng tuần hoàn. Bản gốc (xếp dãy hoạt động kim loại) cất ở DAY24_SORT cuối danh
 // sách — muốn trả lại thì thay mục này bằng DAY24_SORT và đổi tên ngày 24 trong js/lich.js về 'May áo giáp sắt'.
 {mg:'ptable',
  story:DAY_STORY[24],
  // 12 câu, bốc theo từng nhóm dạng câu: [số câu, các dạng]. Trong một nhóm, dạng nào chưa ra thì được bốc trước.
  // Cách sinh từng dạng câu: PT_Q trong che-do.js
  rounds:[[3, ['mass', 'proton', 'symbol', 'findZ', 'findMass']],     // đọc ô
          [3, ['outer', 'kind', 'same']],                             // nhóm, chu kì, màu ô (số lớp electron: chế độ khó)
          [3, ['bigger']],                                            // so sánh bán kính nguyên tử
          [3, ['mr', 'ratio', 'heavier']]],                           // tính toán với nguyên tử khối
  // đề chỉ hỏi về các nguyên tố quen thuộc này (riêng câu so sánh bán kính dùng bảng PT_RAD)
  pool:['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Mn','Fe','Cu','Zn','Br','Ag','I','Ba'],
  // chất để hỏi phân tử khối — chỉ gồm nguyên tố có trong ATOM
  mr:['H2O','CO2','NaCl','O2','N2','NH3','CH4','HCl','NaOH','MgO','SO2','CaCO3','H2SO4','HNO3','Fe2O3','CuSO4','Al2O3','Ca(OH)2','KCl','P2O5'],
  // CHẾ ĐỘ KHÓ: mỗi ô ghi thêm độ âm điện và cấu hình electron, không có kính lúp (chỉ một ô hướng dẫn có chú thích; màn
  // hình vừa và nhỏ thì bấm ô để xem to ở đó); các mục dưới đây thay cho mục cùng tên ở trên
  hard:{
   note:'Mỗi ô ghi thêm <b>độ âm điện</b> và <b>cấu hình electron</b>; không có kính lúp, tự đọc trên bảng (màn hình nhỏ: bấm ô để xem to). 12 câu khác hẳn: neutron, lớp electron, ion, độ âm điện, loại liên kết.',
   story:DAY_STORY['24-kho'],
   rounds:[[3, ['neutron', 'shells', 'shell', 'config']],            // hạt và lớp electron
           [3, ['ion', 'ionGas']],                                   // ion
           [3, ['en', 'enMax']],                                     // độ âm điện
           [3, ['bond']]],                                           // loại liên kết
   // hỏi số neutron: nguyên tử khối làm tròn trùng số khối của đồng vị chính (bỏ Cl 35,5, Cu, Zn, Br, Ag, Ba)
   neutron:['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Ar','K','Ca','Mn','Fe','I'],
   // hỏi ion: kim loại nhóm IA–IIIA và phi kim nhóm VA–VIIA, ion có lớp electron giống khí hiếm
   ion:['Li','Na','K','Mg','Ca','Al','N','O','F','P','S','Cl','Br'],
   // hỏi loại liên kết — đủ cả ba loại; khoi-dong.js kiểm tra không chất nào có Δχ sát ngưỡng 0,4 / 1,7
   bond:['NaCl','KCl','NaF','LiF','MgO','CaO','Na2O','MgCl2','CaCl2','KBr','HCl','HBr','H2O','NH3','CO2','SO2','PCl3','CCl4','AlCl3',
         'H2','N2','O2','F2','Cl2','Br2','CH4']}},

 {
  story:DAY_STORY[25],
  chems:['H2O','Al','HCl','H2SO4','NaOH','CuSO4','FeSO4'], tools:['spoon','book','quy','heat','gas','filter'], dur:900, s1:5,
  orders:[ o(3,'AlCl3',2,{pname:'nhôm clorua (Al + HCl)'}),
           o(6,'H2',3,{pname:'khí hiđro (nhôm tan trong xút!)'}),
           o(9,'Al2(SO4)3',1,{pname:'nhôm sunfat — phèn làm trong nước (Al + H₂SO₄)'}),
           o(7,'Cu',3,{pname:'đồng (Al đẩy khỏi CuSO₄)'}),
           o(1,'Al(OH)3',1,{pname:'nhôm hiđroxit keo trắng (AlCl₃ + NaOH)'}),
           o(4,'Al2O3',1,{pname:'nhôm oxit (nung Al(OH)₃)'}),
           o(8,'Fe',3,{pname:'sắt (Al đẩy Fe khỏi FeSO₄)'}),
           o(5,'NaAlO2',1,{pname:'natri aluminat (Al(OH)₃ tan trong xút)'}) ]},

 {
  story:DAY_STORY[26],
  chems:['H2O','Fe','HCl','H2SO4','Cl2','O2','CuSO4','NaOH'], tools:['spoon','book','heat','gas','burn','filter'], dur:780, s1:5,
  orders:[ o(7,'FeCl2',1,{pname:'sắt(II) clorua (Fe + axit)'}),
           o(9,'FeCl3',2,{pname:'sắt(III) clorua (Fe + clo)'}),
           o(8,'Fe3O4',1,{pname:'oxit sắt từ (đốt sắt trong oxi)'}),
           o(0,'Cu',1,{pname:'đồng (Fe đẩy khỏi muối)'}),
           o(4,'FeSO4',1,{pname:'sắt(II) sunfat (Fe + H₂SO₄ loãng)'}),
           o(2,'Fe(OH)2',1,{pname:'sắt(II) hiđroxit trắng xanh (FeCl₂ + NaOH)'}),
           o(5,'Fe(OH)3',2,{pname:'sắt(III) hiđroxit nâu đỏ (FeCl₃ + NaOH)'}),
           o(3,'Fe2O3',1,{pname:'sắt(III) oxit — gỉ sắt (nung Fe(OH)₃)'}) ]},

 {
  // ĐI THỰC TẾ 2 (js/tham-quan.js, chuyến 'nhamay'): khu công nghiệp — lò vôi, lò cao, điện phân nhôm; không cần vé
  story:DAY_STORY[27], trip:'nhamay'},

 {
  story:DAY_STORY[28],
  chems:['H2O','Zn','Fe','Cu','C','O2','CO2','HCl','H2SO4','NaOH','KOH','Ca(OH)2','CuSO4','AgNO3','NaCl','BaCl2','Na2SO4'],
  tools:['spoon','book','quy','gas','heat','filter'], dur:850, s1:6,
  orders:[ o(0,'KCl',1,{pname:'kali clorua (trung hoà axit–bazơ)'}),
           o(2,'H2',1,{pname:'khí hiđro'}),
           o(7,'Ag',2,{pname:'bạc (Cu đẩy khỏi AgNO₃)'}),
           o(8,'FeSO4',1,{pname:'sắt(II) sunfat (Fe đẩy Cu khỏi CuSO₄, lọc bỏ đồng)'}),
           o(3,'CaCO3',1,{pname:'canxi cacbonat (CO₂ làm đục nước vôi)'}),
           o(4,'AgCl',1,{pname:'bạc clorua trắng'}),
           o(1,'K2SO4',1,{pname:'kali sunfat bón cây'}),
           o(9,'Na2CO3',1,{pname:'natri cacbonat (CO₂ + 2NaOH)'}),
           o(6,'Cu(OH)2',1,{pname:'đồng(II) hiđroxit xanh lam'}),
           o(5,'BaSO4',1,{pname:'bari sunfat trắng'}) ]},

 // ================= CHƯƠNG 5: PHÒNG THÍ NGHIỆM NÂNG CAO (29–31) =================
 {
  story:DAY_STORY[29],
  chems:['H2O','NaCl','CuCl2','CuSO4','Fe','Zn'], tools:['spoon','book','gas','filter','elec'], dur:960, s1:5,
  orders:[ o(8,'H2',1,{pname:'khí hiđro (điện phân nước)'}),
           o(3,'Cu',1,{pname:'đồng (điện phân CuCl₂)'}),
           o(9,'Cl2',1,{pname:'khí clo (hứng ở cực dương)'}),
           o(5,'H2SO4',2,{pname:'axit sunfuric (điện phân CuSO₄, lọc bỏ đồng)'}),
           o(1,'NaOH',2,{pname:'xút (điện phân nước muối có màng ngăn)'}),
           o(2,'Cu(OH)2',1,{pname:'đồng(II) hiđroxit (xút vừa điện phân + CuSO₄)'}),
           o(7,'FeSO4',1,{pname:'sắt(II) sunfat (sắt + axit vừa điện phân)'}),
           o(0,'Na2SO4',1,{pname:'natri sunfat (xút + axit, đều từ điện phân)'}) ]},

 {
  story:DAY_STORY[30],
  chems:['H2O','KMnO4','KClO3','Cu','Mg','Fe','S','H2SO4'], tools:['spoon','book','heat','gas','burn','filter'], dur:1000, s1:5,
  orders:[ o(4,'O2',1,{pname:'khí oxi (nhiệt phân thuốc tím)'}),
           o(6,'MnO2',1,{pname:'mangan đioxit (bã rắn — hoà nước, lọc lấy)'}),
           o(5,'O2',3,{pname:'khí oxi (KClO₃ + MnO₂ vừa lọc làm xúc tác)'}),
           o(1,'CuO',2,{pname:'đồng oxit (đốt Cu bằng O₂ tự chế!)'}),
           o(8,'CuSO4',1,{pname:'đồng(II) sunfat (CuO vừa đốt + H₂SO₄)'}),
           o(3,'MgO',2,{pname:'magie oxit (đốt Mg trong oxi tự chế)'}),
           o(9,'SO2',1,{pname:'khí sunfurơ (đốt lưu huỳnh)'}),
           o(0,'Fe3O4',1,{pname:'oxit sắt từ (đốt sắt)'}) ]},

 {mg:'chain',
  story:DAY_STORY[31],
  // Mỗi chuỗi: chất đầu → … → chất đích. ans = chất thêm vào ở từng mũi tên, more = bình gây nhiễu trong khay.
  // Chất ở giữa không ghi ở đây — MG.chain tự dò theo REACTIONS (khoi-dong.js kiểm tra ans đi tới được đích).
  chains:[
   {start:'Cu',  target:'Cu(OH)2',   ans:['O2','H2SO4','NaOH'],  more:['H2O','NaCl','Fe','CO2','Cl2']},
   {start:'CaO', target:'CaCl2',     ans:['H2O','CO2','HCl'],    more:['NaOH','NaCl','O2','H2SO4','H2']},
   {start:'Fe',  target:'Fe2(SO4)3', ans:['Cl2','NaOH','H2SO4'], more:['HCl','O2','CuSO4','H2O','NaCl']},
   {start:'CuO', target:'AgCl',      ans:['H2','Cl2','AgNO3'],   more:['HCl','O2','H2O','NaCl','H2SO4']}
  ]}
);
// bản gốc của ngày 24 (đang tạm thay bằng minigame bảng tuần hoàn) — xem ghi chú ở mục ngày 24 trong DAYS
const DAY24_SORT = {mg:'sort',
  story:DAY_STORY['24-cu'],
  metals:['K','Na','Mg','Al','Zn','Fe','Cu','Ag']};

/* ---- achievements ---- */
const ACH = {
 rxall:   {n:'Nhà hoá học',       d:'Ghi đủ mọi phản ứng vào sổ tay'},
 d1:      {n:'Ngày đầu tiên',      d:'Hoàn thành ngày làm việc đầu tiên'},
 gas1:    {n:'Bắt khí đầu tiên',   d:'Thu được khí vào bình thu khí'},
 filter1: {n:'Thợ lọc tập sự',     d:'Lọc kết tủa đầu tiên'},
 quy1:    {n:'Thám tử quỳ tím',    d:'Dùng giấy quỳ lần đầu'},
 star3:   {n:'Ngôi sao sáng',      d:'Đạt 3 sao một ngày bất kỳ'},
 week1:   {n:'Tuần hoàn hảo I',    d:'3 sao cả tuần 1'},
 week2:   {n:'Tuần hoàn hảo II',   d:'3 sao cả tuần 2'},
 week3:   {n:'Tuần hoàn hảo III',  d:'3 sao cả tuần 3'},
 week4:   {n:'Tuần hoàn hảo IV',   d:'3 sao cả tuần 4'},
 all28:   {n:'Tốt nghiệp',         d:'Hoàn thành cả 31 ngày'},   // khoá cũ all28 giữ nguyên cho bản lưu cũ
 serve10: {n:'Người bán chăm chỉ', d:'Phục vụ 10 đơn hàng'},
 serve50: {n:'Trợ lý vàng',        d:'Phục vụ 50 đơn hàng'},
 oops:    {n:'Ối, nhầm rồi!',      d:'Giao nhầm hàng lần đầu (ai chẳng có lúc sai)'},
 clean:   {n:'Bàn tay sạch',       d:'Xong một ngày trọn vẹn không giao sai'},
 master:  {n:'Nhà hoá học nhí',    d:'Đạt 3 sao ngày Lễ hội hoá học'},
 burn1:   {n:'Lửa trong lọ',       d:'Đốt cháy một chất trong lọ khí bằng muôi đốt'},
 hard1:   {n:'Cân đo chuẩn xác',   d:'Đạt ít nhất 1 sao một ngày ở chế độ khó'},
 hard3:   {n:'Phù thuỷ định lượng',d:'Đạt 3 sao chế độ khó ở 5 ngày khác nhau'},
 egg:     {n:'Phân tử bí mật',     d:'Ghép ra một chất "ngoài đề" ở trò lập công thức (ngày 4)'}
};


const TOOLNAMES = {spoon:'Khuấy', book:'Sổ tay', quy:'Giấy quỳ', gas:'Bình thu khí', heat:'Đèn cồn', filter:'Phễu lọc', elec:'Nguồn điện phân', burn:'Muôi đốt'};
const TOOLSYM   = {spoon:'sym-stirrod', book:'sym-notebook', quy:'sym-litmusbox', gas:'sym-gasbottle', heat:'sym-lamp', filter:'sym-funnel', elec:'sym-electro', burn:'sym-burnspoon'};

/* ---- chemical facts (hover 5s); generated content, see scratchpad/chem-facts.js ---- */
const CHEM_FACTS = {
 'H2O': "Nước là chất duy nhất tồn tại tự nhiên ở cả ba thể rắn, lỏng, khí trên Trái Đất.",
 'NaCl': "Muối ăn chính là hợp chất natri clorua, giúp cơ thể duy trì cân bằng nước và dẫn truyền thần kinh.",
 'C12H22O11': "Đường ăn (saccarozo) khi đun nóng sẽ chuyển thành caramen có màu nâu và mùi thơm đặc trưng.",
 'HCl': "Dạ dày con người tiết ra axit clohidric để tiêu hóa thức ăn và tiêu diệt vi khuẩn.",
 'H2SO4': "Axit sunfuric đậm đặc háo nước mạnh đến mức có thể làm cháy đen đường và giấy ngay lập tức.",
 'HNO3': "Axit nitric có thể hòa tan hầu hết kim loại và dùng để sản xuất phân đạm, thuốc nổ.",
 'H3PO4': "Axit photphoric là chất tạo vị chua nhẹ trong nhiều loại nước ngọt có gas.",
 'NaOH': "Xút ăn da dùng để làm xà phòng và thông cống vì khả năng phân hủy chất béo mạnh.",
 'KOH': "Kali hidroxit cũng dùng làm xà phòng, thường tạo ra loại xà phòng mềm hơn so với NaOH.",
 'Ca(OH)2': "Nước vôi trong dùng để nhận biết khí CO2 vì tạo kết tủa trắng đục khi sục khí vào.",
 'Na': "Kim loại natri mềm đến mức cắt được bằng dao và phản ứng rất mạnh khi gặp nước.",
 'K': "Kali là kim loại phản ứng với nước mạnh hơn natri, thậm chí có thể bốc cháy ngay lập tức.",
 'Mg': "Kim loại magie cháy sáng chói lóa, được dùng trong pháo hoa và đèn flash ngày xưa.",
 'Al': "Nhôm nhẹ nhưng bền, có lớp oxit mỏng bảo vệ nên không bị gỉ như sắt.",
 'Zn': "Kẽm thường dùng để mạ lên sắt thép, tạo lớp tôn mạ kẽm chống gỉ.",
 'Fe': "Sắt là kim loại được con người sử dụng nhiều nhất và cũng có trong máu dưới dạng hemoglobin.",
 'Cu': "Đồng dẫn điện rất tốt nên được dùng làm dây điện trong hầu hết các thiết bị điện.",
 'Ag': "Bạc là kim loại dẫn điện tốt nhất trong tất cả kim loại, hơn cả đồng và vàng.",
 'S': "Lưu huỳnh có màu vàng đặc trưng và khi cháy tạo ra khí SO2 có mùi hắc khó chịu.",
 'P': "Photpho đỏ an toàn hơn photpho trắng, được phủ lên vỏ bao diêm để quẹt diêm.",
 'C': "Kim cương và than chì đều là cacbon nguyên chất, chỉ khác cách sắp xếp nguyên tử.",
 'O2': "Khí oxi chiếm khoảng 21% không khí và cần thiết cho sự hô hấp cũng như sự cháy.",
 'H2': "Khí hidro nhẹ nhất trong mọi chất khí và cháy được, tạo ra nước khi kết hợp với oxi.",
 'CO2': "Khí cacbonic được cây xanh hấp thụ để quang hợp và cũng là chất tạo ga cho nước ngọt.",
 'SO2': "Khí lưu huỳnh đioxit gây mưa axit và là một trong những nguyên nhân ô nhiễm không khí.",
 'KCl': "Kali clorua là thành phần chính trong nhiều loại phân bón kali cho cây trồng.",
 'Ca(NO3)2': "Canxi nitrat là phân bón cung cấp cả đạm lẫn canxi, giúp rau quả chắc và ít nứt.",
 'CaCl2': "Canxi clorua hút ẩm rất mạnh nên thường dùng để làm khô không khí hoặc rã băng đường vào mùa đông.",
 'MgCl2': "Magie clorua tách ra từ nước biển và dùng làm chất làm đông trong sản xuất đậu phụ.",
 'AlCl3': "Nhôm clorua được dùng làm chất xúc tác trong nhiều phản ứng hóa học hữu cơ.",
 'ZnCl2': "Kẽm clorua có tính hút ẩm mạnh, thường dùng trong hàn kim loại để làm sạch bề mặt.",
 'FeCl2': "Sắt (II) clorua có màu lục nhạt và dễ bị oxi hóa thành sắt (III) khi để ngoài không khí.",
 'FeCl3': "Sắt (III) clorua có màu vàng nâu và được dùng để xử lý, làm sạch nước thải.",
 'CuCl2': "Đồng (II) clorua có màu xanh lam đặc trưng, thường dùng để tạo màu xanh lục trong pháo hoa.",
 'BaCl2': "Bari clorua độc với người nhưng lại dùng trong phòng thí nghiệm để nhận biết ion sunfat.",
 'Na2SO4': "Natri sunfat được dùng trong sản xuất bột giặt và thủy tinh.",
 'K2SO4': "Kali sunfat là loại phân bón kali không chứa clo, phù hợp với cây trồng nhạy cảm với clo.",
 'MgSO4': "Muối Epsom chính là magie sunfat, được hòa vào nước tắm để giúp thư giãn cơ bắp.",
 'ZnSO4': "Kẽm sunfat được dùng làm phân vi lượng bổ sung kẽm cho cây trồng thiếu chất.",
 'FeSO4': "Sắt (II) sunfat dùng làm thuốc bổ sung sắt cho người bị thiếu máu.",
 'CuSO4': "Dung dịch đồng sunfat có màu xanh lam đặc trưng, dùng để pha thuốc trừ nấm cho cây trồng.",
 'BaSO4': "Bari sunfat không tan trong axit dạ dày nên an toàn khi dùng để chụp X-quang đường tiêu hóa.",
 'NaNO3': "Natri nitrat còn gọi là diêm tiêu Chile, dùng làm phân đạm và chất bảo quản thịt.",
 'AgNO3': "Bạc nitrat dùng trong kỹ thuật tráng gương vì bạc kim loại bám rất đều lên bề mặt kính.",
 'Cu(NO3)2': "Đồng (II) nitrat có màu xanh lam và khi nhiệt phân sẽ giải phóng khí NO2 màu nâu đỏ.",
 'AgCl': "Bạc clorua là kết tủa trắng không tan trong nước, chuyển sang màu xám đen khi để ngoài ánh sáng.",
 'Na2CO3': "Sô-đa dùng để làm mềm nước cứng và là nguyên liệu quan trọng để sản xuất thủy tinh.",
 'NaHCO3': "Thuốc muối (bột nở) sinh ra khí CO2 khi gặp nhiệt hoặc axit, giúp bánh nở xốp.",
 'CaCO3': "Đá vôi, vỏ trứng và vỏ ốc đều chứa canxi cacbonat, thành phần chính tạo nên thạch nhũ trong hang động.",
 'BaCO3': "Bari cacbonat được dùng làm bả diệt chuột vì độc với động vật gặm nhấm.",
 'MgO': "Magie oxit chịu nhiệt cực tốt nên được dùng làm vật liệu chịu lửa trong lò nung.",
 'CuO': "Đồng (II) oxit có màu đen, khi cho khí hidro đi qua sẽ bị khử thành đồng kim loại màu đỏ.",
 'ZnO': "Kẽm oxit có màu trắng, thường có trong kem chống nắng và thuốc trị hăm cho trẻ em.",
 'Fe2O3': "Sắt (III) oxit chính là thành phần chính tạo nên màu đỏ của gỉ sắt.",
 'Fe3O4': "Oxit sắt từ có tính nhiễm từ, từng được dùng làm la bàn tự nhiên thời cổ đại.",
 'FeO': "Sắt (II) oxit là bột màu đen, để ngoài không khí dễ bị oxi hoá dần thành sắt (III) oxit.",
 'CaO': "Vôi sống phản ứng mạnh với nước, tỏa nhiệt lớn để tạo thành vôi tôi (nước vôi trong).",
 'Na2O': "Natri oxit phản ứng ngay với nước tạo thành dung dịch bazơ mạnh natri hidroxit.",
 'P2O5': "Điphotpho pentaoxit hút ẩm cực mạnh, thường dùng làm chất làm khô trong phòng thí nghiệm.",
 'Cu(OH)2': "Đồng (II) hidroxit là kết tủa màu xanh lam, khi đun nóng sẽ chuyển thành đồng oxit màu đen.",
 'Fe(OH)3': "Sắt (III) hidroxit là kết tủa màu nâu đỏ, thường gặp khi nước bị nhiễm sắt để lâu ngoài không khí.",
 'Fe(OH)2': "Sắt (II) hidroxit là kết tủa trắng xanh, để ngoài không khí sẽ dần hóa nâu đỏ thành sắt (III) hidroxit.",
 'Cl2': "Khí clo có màu vàng lục, mùi hắc độc hại nhưng lại dùng để khử trùng nước máy sinh hoạt.",
 'N2': "Khí nitơ chiếm khoảng 78% không khí và khá trơ nên được bơm vào túi snack để chống oxi hóa.",
 'NH3': "Khí amoniac có mùi khai đặc trưng, tan rất nhiều trong nước và là nguyên liệu sản xuất phân đạm ure.",
 'NH4Cl': "Amoni clorua (còn gọi là sal amoniac) được dùng làm chất trợ dung khi hàn thiếc.",
 'KMnO4': "Thuốc tím có màu tím đặc trưng, dùng để sát khuẩn vết thương và khử trùng nước.",
 'K2MnO4': "Kali manganat màu lục sẫm, sinh ra khi nhiệt phân thuốc tím và là bước trung gian điều chế khí oxi.",
 'MnO2': "Mangan đioxit đóng vai trò chất xúc tác giúp phản ứng phân hủy H2O2 tạo khí oxi diễn ra nhanh hơn.",
 'Br2': "Brom là phi kim duy nhất ở thể lỏng ở nhiệt độ phòng; hơi brom màu nâu đỏ rất độc nên phòng thí nghiệm dùng nước brom loãng.",
 'HBr': "Axit bromhiđric còn mạnh hơn cả axit clohiđric, dùng để điều chế các muối bromua làm thuốc và phim ảnh.",
 'Ba(OH)2': "Bari hiđroxit là bazơ tan của bari; dung dịch của nó hoá đục khi gặp khí CO2 giống hệt nước vôi trong.",
 'BaBr2': "Bari bromua tan tốt trong nước, ngày xưa dùng để tinh chế radi vì hai chất kết tinh cùng nhau.",
};
