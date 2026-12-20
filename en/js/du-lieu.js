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
 'H2O':      {n:'Water',                                     s:'l', c:'#cfe6f2', sol:1},
 'NaCl':     {n:'Table salt (sodium chloride)',              s:'r', c:'#f4f2ec', sol:1, slb:36},
 'C12H22O11':{n:'Sugar (sucrose)',                           s:'r', c:'#f7ead2', sol:1, slb:204},
 'HCl':      {n:'Hydrochloric acid',                         s:'d', c:'#e9f2d8', sol:1, a:1},
 'H2SO4':    {n:'Sulfuric acid',                             s:'d', c:'#f0ecd2', sol:1, a:1},
 'HNO3':     {n:'Nitric acid',                               s:'d', c:'#f0ecd2', sol:1, a:1},
 'H3PO4':    {n:'Phosphoric acid',                           s:'d', c:'#f0ecd2', sol:1, a:1},
 'NaOH':     {n:'Sodium hydroxide (caustic soda)',           s:'d', c:'#ddeef4', sol:1, b:1},
 'KOH':      {n:'Potassium hydroxide',                       s:'d', c:'#ddeef4', sol:1, b:1},
 'Ca(OH)2':  {n:'Calcium hydroxide (limewater)',             s:'d', c:'#e6f0ea', sol:1, b:1},
 'Na':       {n:'Sodium (metal)',                            s:'r', c:'#d8d8cc'},
 'K':        {n:'Potassium (metal)',                         s:'r', c:'#d8d8cc'},
 'Mg':       {n:'Magnesium',                                 s:'r', c:'#ccd2d8'},
 'Al':       {n:'Aluminum',                                  s:'r', c:'#ccd2d8'},
 'Zn':       {n:'Zinc',                                      s:'r', c:'#aab1b8'},
 'Fe':       {n:'Iron',                                      s:'r', c:'#8a8d90'},
 'Cu':       {n:'Copper',                                    s:'r', c:'#c96f33'},
 'Ag':       {n:'Silver',                                    s:'r', c:'#d5d9de'},
 'S':        {n:'Sulfur',                                    s:'r', c:'#e8d44d'},
 'P':        {n:'Red phosphorus',                            s:'r', c:'#c0574a'},
 'C':        {n:'Carbon (charcoal)',                         s:'r', c:'#3a3a3a'},
 'O2':       {n:'Oxygen gas',                                s:'k', c:'#dbeefc'},
 'H2':       {n:'Hydrogen gas',                              s:'k', c:'#eef6fb'},
 'CO2':      {n:'Carbon dioxide',                            s:'k', c:'#e3e8ec'},
 'SO2':      {n:'Sulfur dioxide',                            s:'k', c:'#eae4d0'},
 'KCl':      {n:'Potassium chloride',                        s:'r', c:'#f4f2ec', sol:1, slb:34},
 'CaCl2':    {n:'Calcium chloride',                          s:'r', c:'#f4f2ec', sol:1, slb:74},
 'Ca(NO3)2': {n:'Calcium nitrate',                           s:'r', c:'#f4f2ec', sol:1, slb:121},
 'MgCl2':    {n:'Magnesium chloride',                        s:'r', c:'#f4f2ec', sol:1, slb:54},
 'AlCl3':    {n:'Aluminum chloride',                         s:'r', c:'#f4f2ec', sol:1, slb:46},
 'ZnCl2':    {n:'Zinc chloride',                             s:'r', c:'#f4f2ec', sol:1, slb:432},
 'FeCl2':    {n:'Iron(II) chloride',                         s:'r', c:'#bcd6b4', sol:1, slb:64},
 'FeCl3':    {n:'Iron(III) chloride',                        s:'r', c:'#d19a4f', sol:1, slb:92},
 'CuCl2':    {n:'Copper(II) chloride',                       s:'r', c:'#7fc4c9', sol:1, slb:76},
 'BaCl2':    {n:'Barium chloride',                           s:'r', c:'#f4f2ec', sol:1, slb:35.7},
 'Na2SO4':   {n:'Sodium sulfate',                            s:'r', c:'#f4f2ec', sol:1, slb:19.5},
 'K2SO4':    {n:'Potassium sulfate',                         s:'r', c:'#f4f2ec', sol:1, slb:12},
 'MgSO4':    {n:'Magnesium sulfate',                         s:'r', c:'#f4f2ec', sol:1, slb:35.5},
 'ZnSO4':    {n:'Zinc sulfate',                              s:'r', c:'#f4f2ec', sol:1, slb:54},
 'FeSO4':    {n:'Iron(II) sulfate',                          s:'r', c:'#bcd6b4', sol:1, slb:26.5},
 'CuSO4':    {n:'Copper(II) sulfate',                        s:'r', c:'#5b9bd5', sol:1, slb:32},
 'BaSO4':    {n:'Barium sulfate (white precipitate)',        s:'r', c:'#f7f7f0'},
 'NaNO3':    {n:'Sodium nitrate',                            s:'r', c:'#f4f2ec', sol:1, slb:88},
 'AgNO3':    {n:'Silver nitrate',                            s:'r', c:'#f4f2ec', sol:1, slb:122},
 'Cu(NO3)2': {n:'Copper(II) nitrate',                        s:'r', c:'#6aaede', sol:1, slb:138},
 'AgCl':     {n:'Silver chloride (white precipitate)',       s:'r', c:'#f5f4ee'},
 'Na2CO3':   {n:'Sodium carbonate (washing soda)',           s:'r', c:'#f4f2ec', sol:1, slb:21.5},
 'NaHCO3':   {n:'Sodium bicarbonate (baking soda)',          s:'r', c:'#f4f2ec', sol:1, slb:9.6},
 'CaCO3':    {n:'Calcium carbonate (limestone)',             s:'r', c:'#efece3'},
 'BaCO3':    {n:'Barium carbonate (white precipitate)',      s:'r', c:'#f7f7f0'},
 'MgO':      {n:'Magnesium oxide',                           s:'r', c:'#f2f0ea'},
 'CuO':      {n:'Copper(II) oxide (black)',                  s:'r', c:'#33322f'},
 'ZnO':      {n:'Zinc oxide',                                s:'r', c:'#f2f0ea'},
 'Fe2O3':    {n:'Iron(III) oxide (reddish-brown)',           s:'r', c:'#b5502a'},
 'Fe3O4':    {n:'Magnetic iron oxide (black)',               s:'r', c:'#2f2f38'},
 'FeO':      {n:'Iron(II) oxide (black)',                    s:'r', c:'#2b2926'},
 'CaO':      {n:'Calcium oxide (quicklime)',                 s:'r', c:'#f2f0ea'},
 'Na2O':     {n:'Sodium oxide',                              s:'r', c:'#f2f0ea'},
 'P2O5':     {n:'Phosphorus pentoxide',                      s:'r', c:'#f5f5ee'},
 'Cu(OH)2':  {n:'Copper(II) hydroxide (blue)',               s:'r', c:'#4f9fd8'},
 'Fe(OH)3':  {n:'Iron(III) hydroxide (reddish-brown)',       s:'r', c:'#a34e26'},
 'Fe(OH)2':  {n:'Iron(II) hydroxide (greenish-white)',       s:'r', c:'#9fb8a8'},
 // chương 4-5: halogen, nitơ, thuốc tím
 'Cl2':      {n:'Chlorine gas (yellow-green, toxic)',        s:'k', c:'#c3d465'},
 'N2':       {n:'Nitrogen gas (inert)',                      s:'k', c:'#e8edf2'},
 'NH3':      {n:'Ammonia gas (pungent)',                     s:'k', c:'#dfe8d8', b:1},
 'NH4Cl':    {n:'Ammonium chloride',                         s:'r', c:'#f6f4ee', sol:1, slb:37},
 'KMnO4':    {n:'Potassium permanganate',                    s:'r', c:'#7d2b8b', sol:1, slb:6.4},
 'K2MnO4':   {n:'Potassium manganate (green)',               s:'r', c:'#2f6b4f', sol:1, slb:20},
 'MnO2':     {n:'Manganese dioxide (black)',                 s:'r', c:'#2b2b2b'},
 // chất mới, sinh ra từ các phản ứng bổ sung trong phan-ung.js
 'MnCl2':    {n:'Manganese(II) chloride',                    s:'r', c:'#f6ece8', sol:1, slb:72},
 'K2O':      {n:'Potassium oxide',                           s:'r', c:'#f2f0ea'},
 'K2CO3':    {n:'Potassium carbonate',                       s:'r', c:'#f4f2ec', sol:1, slb:112},
 'KNO3':     {n:'Potassium nitrate (saltpeter)',             s:'r', c:'#f4f2ec', sol:1, slb:31.6},
 'Na2SO3':   {n:'Sodium sulfite',                            s:'r', c:'#f4f2ec', sol:1, slb:27},
 'Na3PO4':   {n:'Sodium phosphate',                          s:'r', c:'#f4f2ec', sol:1, slb:12},
 'CaSO4':    {n:'Calcium sulfate (gypsum)',                  s:'r', c:'#f7f7f0'},
 'Al2O3':    {n:'Aluminum oxide',                            s:'r', c:'#f2f0ea'},
 'Al(OH)3':  {n:'Aluminum hydroxide (white gelatinous)',     s:'r', c:'#f0f0ea'},
 'Al2(SO4)3':{n:'Aluminum sulfate',                          s:'r', c:'#f4f2ec', sol:1, slb:36},
 'Mg(OH)2':  {n:'Magnesium hydroxide (white)',               s:'r', c:'#f2f2ec'},
 'Fe2(SO4)3':{n:'Iron(III) sulfate',                         s:'r', c:'#d9a86a', sol:1, slb:44},
 'Zn(OH)2':  {n:'Zinc hydroxide (white)',                    s:'r', c:'#f2f2ec'},
 // ---- oxi hoá – khử có điều kiện (phan-ung.js, nhóm 29 trở đi) ----
 'NO':        {n:'Nitric oxide (colorless, turns brown in air)', s:'k', c:'#eef2f4'},
 'NO2':       {n:'Nitrogen dioxide (reddish-brown, toxic)',  s:'k', c:'#b5652a'},
 'CO':        {n:'Carbon monoxide (toxic)',                  s:'k', c:'#eef0ee'},
 'NaClO':     {n:'Sodium hypochlorite (bleach)',             s:'r', c:'#eef3e0', sol:1},
 'CaOCl2':    {n:'Bleaching powder',                         s:'r', c:'#f2f2ec', sol:1},
 'FeS':       {n:'Iron(II) sulfide (black)',                 s:'r', c:'#3d3a36'},
 'NaAlO2':    {n:'Sodium aluminate',                         s:'r', c:'#f4f2ec', sol:1},
 'KClO3':     {n:'Potassium chlorate',                       s:'r', c:'#f4f2ec', sol:1, slb:7},
 // ---- thêm khi rà mọi cặp chất: sản phẩm của các phản ứng bổ sung (phan-ung.js, nhóm 22 trở đi) ----
 Ag2O:        {n:'Silver oxide (dark brown)',                s:'r', c:'#4a3a2a'},
 'Mg(NO3)2':  {n:'Magnesium nitrate',                        s:'r', c:'#f4f2ec', sol:1},
 'Zn(NO3)2':  {n:'Zinc nitrate',                             s:'r', c:'#f4f2ec', sol:1},
 'Fe(NO3)2':  {n:'Iron(II) nitrate',                         s:'r', c:'#bcd6b4', sol:1},
 'Fe(NO3)3':  {n:'Iron(III) nitrate',                        s:'r', c:'#d9a86a', sol:1},
 'Al(NO3)3':  {n:'Aluminum nitrate',                         s:'r', c:'#f4f2ec', sol:1},
 'Ba(NO3)2':  {n:'Barium nitrate',                           s:'r', c:'#f4f2ec', sol:1},
 'Mn(NO3)2':  {n:'Manganese(II) nitrate',                    s:'r', c:'#f3dfe0', sol:1},
 NH4NO3:      {n:'Ammonium nitrate (fertilizer)',            s:'r', c:'#f4f2ec', sol:1},
 '(NH4)2SO4': {n:'Ammonium sulfate (fertilizer)',            s:'r', c:'#f4f2ec', sol:1},
 K3PO4:       {n:'Potassium phosphate',                      s:'r', c:'#f4f2ec', sol:1},
 K2SO3:       {n:'Potassium sulfite',                        s:'r', c:'#f4f2ec', sol:1},
 MgCO3:       {n:'Magnesium carbonate (white)',              s:'r', c:'#f2f2ec'},
 ZnCO3:       {n:'Zinc carbonate (white)',                   s:'r', c:'#f2f2ec'},
 FeCO3:       {n:'Iron(II) carbonate',                       s:'r', c:'#c9c6b0'},
 Ag2CO3:      {n:'Silver carbonate (pale yellow)',           s:'r', c:'#f2e8c4'},
 MnCO3:       {n:'Manganese(II) carbonate',                  s:'r', c:'#f0dcd8'},
 'Mn(OH)2':   {n:'Manganese(II) hydroxide (white)',          s:'r', c:'#efe6d6'},
 CaSO3:       {n:'Calcium sulfite (white)',                  s:'r', c:'#f2f2ec'},
 BaSO3:       {n:'Barium sulfite (white)',                   s:'r', c:'#f2f2ec'},
 'Ca3(PO4)2': {n:'Calcium phosphate (white)',                s:'r', c:'#f2f2ec'},
 Ag3PO4:      {n:'Silver phosphate (yellow)',                s:'r', c:'#f2d44a'},
 'Ba3(PO4)2': {n:'Barium phosphate (white)',                 s:'r', c:'#f2f2ec'},
 'Mg3(PO4)2': {n:'Magnesium phosphate (white)',              s:'r', c:'#f2f2ec'},
 AlPO4:       {n:'Aluminum phosphate (white)',               s:'r', c:'#f2f2ec'},
 FePO4:       {n:'Iron(III) phosphate (pale yellow)',        s:'r', c:'#f2e6b8'},
 'Zn3(PO4)2': {n:'Zinc phosphate (white)',                   s:'r', c:'#f2f2ec'},
 'Cu3(PO4)2': {n:'Copper(II) phosphate (blue)',              s:'r', c:'#7fc4c9'},
 'Fe3(PO4)2': {n:'Iron(II) phosphate',                       s:'r', c:'#d7e0d0'},
 'Mn3(PO4)2': {n:'Manganese(II) phosphate',                  s:'r', c:'#f0dcd8'},
 // brom và bari hiđroxit: ngày 12 chế độ khó (điều chế dung dịch HBr tinh khiết), ngày 23 (bazơ của bari).
 // Nước brom và dung dịch Ba(OH)₂ đều ít tan, lọ trên kệ chỉ 0,2M (SOL_CM, che-do.js)
 'Br2':       {n:'Bromine water (yellow-brown)',             s:'d', c:'#d9a04a', sol:1},
 'HBr':       {n:'Hydrobromic acid',                         s:'d', c:'#f0e6d2', sol:1, a:1},
 'Ba(OH)2':   {n:'Barium hydroxide',                         s:'d', c:'#e4eef0', sol:1, b:1},
 'BaBr2':     {n:'Barium bromide',                           s:'r', c:'#f4f2ec', sol:1, slb:98}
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
const amt = n => spoonDay() ? (+(+n).toFixed(2)).toString() + (+(+n).toFixed(2) === 1 ? ' spoon' : ' spoons')
                            : (+(n/10).toFixed(3)).toString() + ' mol'; // doses can be fractional (0.05 mol...)
// dấu ở sản phẩm f theo quy ước SGK: ↓ chỉ cho kết tủa sinh ra trong dung dịch — không ghi khi đốt, đun, điện phân, có
// chất xúc tác / chất rút nước, hay khi không chất tham gia nào tan (CaO + CO₂); ↑ không ghi khi chất tham gia đã có khí
function rxMark(r, f){
  const rg = Object.keys(r.rg);
  if(CHEMS[f].s === 'k') return rg.some(g => CHEMS[g].s === 'k') ? '' : '↑';
  return isPrecip(f) && !(r.heat || r.burn || r.elec || r.cat) && rg.some(g => CHEMS[g].sol) ? '↓' : '';
}
// ghi chú nồng độ ngay sau công thức: H₂SO₄(dil.), HCl(conc.)
const TAG_EN = {'đặc':'conc.', 'loãng':'dil.'};
const rxTag = (r, f) => r.tag && r.tag[f] ? '(' + (TAG_EN[r.tag[f]] || r.tag[f]) + ')' : '';
// một vế: hệ số, công thức, (conc.)/(dil.); vế sản phẩm (mark) ghi thêm ↑ / ↓
const eqSide = (r, obj, mark) => Object.keys(obj).map(f =>
  (obj[f]>1? obj[f]:'') + sub(f) + rxTag(r, f) + (mark ? rxMark(r, f) : '')
).join(' + ');
function eqStr(r){ // auto-build balanced equation string with ↑/↓ markers
  // thuận nghịch: ⇌ không vẽ được kiểu —t°→ nên điều kiện ghi trong ngoặc ngay sau mũi tên
  const arrow = r.rev ? '⇌' + (rxOver(r) ? '(' + rxOver(r) + ')' : '') : '—' + rxOver(r) + '→';
  return eqSide(r, r.rg) + ' ' + arrow + ' ' + eqSide(r, r.pr, true);
}
// điều kiện ghi trên mũi tên: đốt cũng là t° như chemistry class viết
const rxOver = r => [(r.heat||r.burn)?'t°':'', r.elec?'elec.':'', r.cat?r.cat.map(f => sub(f) + (r.tag && r.tag[f] ? ' ' + (TAG_EN[r.tag[f]] || r.tag[f]) : '')).join(','):'', r.cond||''].filter(Boolean).join(', ');
function fxOf(r){ // visual effect summary for a reaction
  const fx = [];
  // nung chất rắn khô (dry): không có dung dịch nên khí chỉ thoát ra chứ không sủi bọt, chất rắn sinh ra không phải kết tủa
  if(Object.keys(r.pr).some(f=>CHEMS[f].s==='k')) fx.push(r.dry ? 'gas escapes' : 'fizzes gas');
  // kết tủa chỉ có khi chất rắn sinh ra trong dung dịch: đốt (oxit rắn: 2Mg + O₂ → 2MgO) và điện phân (kim loại bám vào
  // điện cực) thì không — cùng ý với dấu ↓ của rxMark, nhưng đun dung dịch vẫn có thể ra kết tủa thật nên không chép nguyên
  if(!r.dry && !r.burn && !r.elec && Object.keys(r.pr).some(isPrecip)) fx.push('precipitate');
  if(r.exo) fx.push('exothermic');
  return fx.join(', ');
}

/* ---- customers: [name, role, self-pronoun] ---- */
const CUSTOMERS = [
 ['Grandma Rose','neighborhood baker','I'], ['Farmer Ben','local farmer','I'], ['Lily','8th-grade student','I'], ['Max','construction worker','I'],
 ['Nurse Clara','clinic nurse','I'], ['Grandpa Arthur','fishpond keeper','I'], ['Toby','8th-grade student','I'], ['Hannah','jeweler','I'],
 ['Mr. Owen','chemistry teacher','I'], ['Ms. Maya','dessert café owner','I']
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
  orders:[ o(2,'C12H22O11',1,{water:1,pname:'sugar water'}),
           o(0,'NaCl',1,{water:1,pname:'salt water'}),
           o(4,'MgSO4',1,{water:1,pname:'Epsom salt bath (stir to dissolve!)'}),
           o(1,'KCl',1,{water:1,pname:'potassium fertilizer solution'}),
           o(9,'C12H22O11',2,{water:1,pname:'sugar syrup for berry syrup'}),
           o(5,'CuSO4',1,{water:1,pname:'copper sulfate solution (stir to dissolve!)'}),
           o(7,'NaHCO3',1,{water:1,pname:'baking soda solution'}),
           o(3,'NaCl',2,{water:1,pname:'salt water for washing vegetables'}) ]},

 {
  story:DAY_STORY[2],
  chems:['H2O','NaCl','C12H22O11','KCl','CuSO4','NaHCO3'], tools:['spoon'], dur:600, s1:5,
  orders:[ o(3,'C12H22O11',2,{water:1,pname:'sugar water (0.2 mol sugar)'}),
           o(8,'NaCl',3,{water:1,pname:'salt water (0.3 mol NaCl)',
             line:SPECIAL_LINES.avogadroThay}),
           o(6,'C12H22O11',1,{water:1,pname:'dilute sugar water',
             line:SPECIAL_LINES.avogadroTro}),
           o(1,'KCl',2,{water:1,pname:'potassium fertilizer water (0.2 mol KCl)'}),
           o(0,'NaHCO3',1,{water:1,pname:'baking soda water (0.1 mol NaHCO₃)'}),
           o(9,'C12H22O11',3,{water:1,pname:'syrup for homemade lemonade (0.3 mol sugar)'}),
           o(5,'CuSO4',2,{water:1,pname:'copper sulfate solution (0.2 mol)'}),
           o(7,'NaCl',2,{water:1,pname:'salt water (0.2 mol NaCl)'}) ]},

 {mg:'bins',
  story:DAY_STORY[3],
  bins:['Atom','Element molecule','Compound molecule'], binNotes:['metal'],
  items:[['Fe',0],['Cu',0],['Na',0],['Ag',0],['O2',1],['H2',1],['N2',1],['Cl2',1],['H2O',2],['CO2',2],['NaCl',2],['H2SO4',2]],
  // CHẾ ĐỘ KHÓ: tạo ion (MG.ion trong che-do.js). Mỗi nhóm bốc [số câu, các nguyên tố] rồi xáo chung. Nguyên tố phải là
  // nhóm A có ion bền giống khí hiếm (ptIon) và có bóng trong ATOM_STYLE — khoi-dong.js kiểm tra
  hard:{
   note:'Each question shows <b>one atom</b> with all its electron shells; the outer shell uses a Lewis diagram. Decide whether to <b>lose</b> outer-shell electrons or <b>gain</b> free floating electrons, and how many, to form a stable noble-gas ion. 10 questions in 150 seconds.',
   story:DAY_STORY['3-kho'],
   time:150,
   pools:[[5, ['Li','Na','K','Mg','Ca','Al']], [5, ['N','O','F','P','S','Cl','Br']]]}},

 {mg:'valence',
  story:DAY_STORY[4],
  // mỗi lượt bốc theo thứ tự: [số câu, danh sách]. Hai nguyên tố: [A, hoá trị A, B, hoá trị B, tên];
  // axit / bazơ / muối: [kim loại hoặc H, hoá trị, gốc, tên] — câu trước buildFrom có gốc dựng sẵn, từ đó ráp từ nguyên tử
  buildFrom:3,
  pools:[
   [1, [['H',1,'O',2,'water'], ['Na',1,'O',2,'sodium oxide'], ['H',1,'S',2,'hydrogen sulfide'], ['Mg',2,'Cl',1,'magnesium chloride'],
        ['Ca',2,'Cl',1,'calcium chloride'], ['Fe',2,'Cl',1,'iron(II) chloride'], ['N',3,'H',1,'ammonia'], ['Al',3,'Cl',1,'aluminum chloride'],
        ['Fe',3,'Cl',1,'iron(III) chloride'], ['C',4,'H',1,'methane'], ['C',4,'O',2,'carbon dioxide'], ['S',4,'O',2,'sulfur dioxide'],
        ['S',6,'O',2,'sulfur trioxide'], ['Al',3,'O',2,'aluminum oxide'], ['Fe',3,'O',2,'iron(III) oxide'],
        ['P',5,'O',2,'phosphorus pentoxide'], ['N',5,'O',2,'dinitrogen pentoxide'], ['Mg',2,'N',3,'magnesium nitride']]],
   [2, [['Na',1,'OH','sodium hydroxide'], ['Ca',2,'OH','calcium hydroxide'], ['Al',3,'OH','aluminum hydroxide'], ['Fe',3,'OH','iron(III) hydroxide'],
        ['H',1,'SO4','sulfuric acid'], ['Na',1,'SO4','sodium sulfate'], ['Cu',2,'SO4','copper(II) sulfate'], ['H',1,'NO3','nitric acid'],
        ['Ca',2,'NO3','calcium nitrate'], ['Na',1,'CO3','sodium carbonate'], ['Ca',2,'CO3','calcium carbonate'], ['H',1,'PO4','phosphoric acid']]],
   [1, [['H',1,'SO4','sulfuric acid'], ['H',1,'NO3','nitric acid'], ['H',1,'CO3','carbonic acid'], ['H',1,'PO4','phosphoric acid']]],
   [1, [['Na',1,'OH','sodium hydroxide'], ['K',1,'OH','potassium hydroxide'], ['Ba',2,'OH','barium hydroxide'], ['Cu',2,'OH','copper(II) hydroxide'],
        ['Mg',2,'OH','magnesium hydroxide']]],
   [3, [['K',1,'SO4','potassium sulfate'], ['Ba',2,'SO4','barium sulfate'], ['Zn',2,'SO4','zinc sulfate'], ['Cu',2,'SO4','copper(II) sulfate'],
        ['K',1,'NO3','potassium nitrate'], ['Ag',1,'NO3','silver nitrate'], ['Na',1,'NO3','sodium nitrate'], ['K',1,'CO3','potassium carbonate'],
        ['Ca',2,'CO3','calcium carbonate'], ['Mg',2,'CO3','magnesium carbonate'], ['Na',1,'PO4','sodium phosphate']]]],
  // tạo chất tự do (sau khi xong 8 câu) + khám phá: sổ chất = mọi câu trong pools + các chất dưới đây (cả các gốc chỉ dùng ở đây)
  freeExtra:[['Na',1,'Cl',1,'sodium chloride'], ['K',1,'Cl',1,'potassium chloride'], ['H',1,'Cl',1,'hydrogen chloride'], ['Ag',1,'Cl',1,'silver chloride'],
   ['Zn',2,'Cl',1,'zinc chloride'], ['Cu',2,'Cl',1,'copper(II) chloride'], ['Ba',2,'Cl',1,'barium chloride'], ['K',1,'O',2,'potassium oxide'],
   ['Mg',2,'O',2,'magnesium oxide'], ['Ca',2,'O',2,'calcium oxide'], ['Zn',2,'O',2,'zinc oxide'], ['Cu',2,'O',2,'copper(II) oxide'],
   ['Cu',1,'O',2,'copper(I) oxide'], ['Ba',2,'O',2,'barium oxide'], ['Fe',2,'O',2,'iron(II) oxide'], ['C',2,'O',2,'carbon monoxide'],
   ['N',4,'O',2,'nitrogen dioxide'], ['Na',1,'S',2,'sodium sulfide'], ['Zn',2,'S',2,'zinc sulfide'], ['Al',3,'S',2,'aluminum sulfide'],
   ['Ca',2,'SO4','calcium sulfate'], ['Mg',2,'SO4','magnesium sulfate'], ['Ba',2,'NO3','barium nitrate'], ['Cu',2,'NO3','copper(II) nitrate'],
   ['Zn',2,'OH','zinc hydroxide'], ['Fe',2,'OH','iron(II) hydroxide'], ['K',1,'PO4','potassium phosphate'], ['Ba',2,'CO3','barium carbonate'],
   ['K',1,'S',2,'potassium sulfide'], ['Ca',2,'S',2,'calcium sulfide'], ['Mg',2,'S',2,'magnesium sulfide'], ['Ba',2,'S',2,'barium sulfide'],
   ['Fe',2,'S',2,'iron(II) sulfide'], ['Cu',2,'S',2,'copper(II) sulfide'], ['Ag',1,'S',2,'silver sulfide'], ['Ag',1,'O',2,'silver oxide'],
   ['N',2,'O',2,'nitric oxide'], ['C',4,'S',2,'carbon disulfide'], ['C',4,'Cl',1,'carbon tetrachloride'],
   ['P',3,'Cl',1,'phosphorus trichloride'], ['P',5,'Cl',1,'phosphorus pentachloride'],
   ['Na',1,'SO3','sodium sulfite'], ['K',1,'SO3','potassium sulfite'], ['H',1,'SO3','sulfurous acid'], ['Ca',2,'SO3','calcium sulfite'],
   ['Ba',2,'SO3','barium sulfite'], ['Na',1,'S2O7','sodium disulfate'], ['K',1,'S2O7','potassium disulfate'], ['H',1,'S2O7','disulfuric acid (oleum)'],
   ['Na',1,'NO2','sodium nitrite'], ['K',1,'NO2','potassium nitrite'], ['H',1,'NO2','nitrous acid'],
   ['Na',1,'HCO3','sodium bicarbonate (baking soda)'], ['K',1,'HCO3','potassium bicarbonate'], ['Ca',2,'HCO3','calcium bicarbonate'],
   ['Na',1,'HSO4','sodium bisulfate'], ['K',1,'HSO4','potassium bisulfate'], ['Na',1,'H2PO4','sodium dihydrogen phosphate'],
   ['Na',1,'HPO4','sodium hydrogen phosphate'], ['Ca',2,'HPO4','calcium hydrogen phosphate'],
   ['K',1,'ClO3','potassium chlorate'], ['Na',1,'ClO3','sodium chlorate'], ['H',1,'ClO3','chloric acid'],
   // muối hữu cơ: mỗi gốc tới 2 nguyên tử C (tính từng gốc — (CH₃COO)₂Ca có 4 C vẫn nhận). Chất nào cần quá 16 bóng
   // (MAX ở MG.valence, vd. Al(CH₃COO)₃ = 22) thì không ghép nổi nên không đưa vào
   ['Na',1,'HCOO','sodium formate'], ['K',1,'HCOO','potassium formate'], ['Ag',1,'HCOO','silver formate'], ['Mg',2,'HCOO','magnesium formate'],
   ['Ca',2,'HCOO','calcium formate'], ['Ba',2,'HCOO','barium formate'], ['Zn',2,'HCOO','zinc formate'], ['Fe',2,'HCOO','iron(II) formate'],
   ['Cu',2,'HCOO','copper(II) formate'],
   ['Na',1,'CH3COO','sodium acetate'], ['K',1,'CH3COO','potassium acetate'], ['Ag',1,'CH3COO','silver acetate'], ['Mg',2,'CH3COO','magnesium acetate'],
   ['Ca',2,'CH3COO','calcium acetate'], ['Ba',2,'CH3COO','barium acetate'], ['Zn',2,'CH3COO','zinc acetate'], ['Fe',2,'CH3COO','iron(II) acetate'],
   ['Cu',2,'CH3COO','copper(II) acetate'],
   ['Na',1,'CH3O','sodium methoxide'], ['K',1,'CH3O','potassium methoxide'], ['Na',1,'C2H5O','sodium ethoxide'], ['K',1,'C2H5O','potassium ethoxide'],
   ['H',1,'C2O4','oxalic acid'], ['Na',1,'C2O4','sodium oxalate'], ['K',1,'C2O4','potassium oxalate'], ['Ag',1,'C2O4','silver oxalate'],
   ['Mg',2,'C2O4','magnesium oxalate'], ['Ca',2,'C2O4','calcium oxalate'], ['Ba',2,'C2O4','barium oxalate'], ['Zn',2,'C2O4','zinc oxalate'],
   ['Fe',2,'C2O4','iron(II) oxalate'], ['Cu',2,'C2O4','copper(II) oxalate']],
  // CHẾ ĐỘ KHÓ: sơ đồ Lewis (MG.lewis trong che-do.js). Mỗi lượt bốc theo thứ tự: [số câu, danh sách [công thức, tên]].
  // Đề không ghi công thức — mỗi chất phải là cách ghép ÍT nguyên tử nhất mà mọi nguyên tử đủ electron (khoi-dong.js kiểm
  // tra số electron khớp); nguyên tố phải có trong LW_E. Có kim loại thì là liên kết ion, toàn phi kim là cộng hoá trị
  hard:{
   note:'Atoms are drawn as <b>Lewis dot structures</b>, with each dot representing one outer-shell electron. Two nonmetals: <b>connect two dots</b> to form a covalent bond; with a metal: <b>drag electrons</b> from metal to nonmetal to form an ionic bond. 8 questions in 240 seconds.',
   story:DAY_STORY['4-kho'],
   time:240,
   pools:[
    [2, [['HCl','hydrogen chloride'], ['H2O','water'], ['NH3','ammonia'], ['CH4','methane'], ['H2S','hydrogen sulfide'], ['CCl4','carbon tetrachloride'],
         ['PCl3','phosphorus trichloride']]],
    [2, [['NaCl','sodium chloride'], ['KCl','potassium chloride'], ['MgO','magnesium oxide'], ['CaO','calcium oxide'], ['Na2O','sodium oxide'],
         ['K2S','potassium sulfide'], ['MgCl2','magnesium chloride'], ['CaCl2','calcium chloride']]],
    [2, [['O2','oxygen gas'], ['N2','nitrogen gas'], ['CO2','carbon dioxide'], ['CS2','carbon disulfide'], ['HCN','hydrogen cyanide']]],
    [2, [['Al2O3','aluminum oxide'], ['Mg3N2','magnesium nitride'], ['Ca3N2','calcium nitride'], ['Al2S3','aluminum sulfide']]]]}},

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
  orders:[ o(4,'MgO',2,{pname:'magnesium oxide'}),
           o(2,'CO2',1,{pname:'carbon dioxide'}),
           o(8,'Fe3O4',1,{pname:'magnetic iron oxide'}),
           o(9,'SO2',1,{pname:'sulfur dioxide'}),
           o(7,'CuO',2,{pname:'black copper(II) oxide'}),
           o(3,'ZnO',2,{pname:'zinc oxide'}),
           o(6,'Al2O3',2,{pname:'aluminum oxide'}),
           o(5,'P2O5',2,{pname:'phosphorus pentoxide'}) ]},

 {
  story:DAY_STORY[7],
  chems:['Na','K','Mg','Al','Zn','Fe','Cu','C','S','P','O2'], tools:['spoon','book','heat','gas','burn'], dur:900, s1:6,
  orders:[ o(0,'Na2O',2,{pname:'sodium oxide (burn sodium, yellow flame)'}),
           o(4,'MgO',2,{pname:'magnesium oxide'}),
           o(6,'CO2',1,{pname:'carbon dioxide'}),
           o(8,'Fe3O4',1,{pname:'magnetic iron oxide'}),
           o(1,'K2O',2,{pname:'potassium oxide (burn potassium, lilac flame)'}),
           o(9,'SO2',1,{pname:'sulfur dioxide'}),
           o(7,'CuO',2,{pname:'black copper(II) oxide'}),
           o(3,'Al2O3',2,{pname:'aluminum oxide'}),
           o(5,'P2O5',2,{pname:'phosphorus pentoxide'}),
           o(2,'ZnO',2,{pname:'zinc oxide'}) ]},

 // ================= CHƯƠNG 2: HIĐRO – NƯỚC – AXIT BAZƠ (8–14) =================
 {
  // HIĐRO: tự điều chế (kim loại + axit, hứng khí) rồi dùng chính lọ H₂ đó khử oxit kim loại — kệ không có H₂, Fe, Cu
  story:DAY_STORY[8],
  chems:['H2O','HCl','H2SO4','Zn','Mg','Al','CuO','Fe2O3'], tools:['spoon','book','heat','gas','filter'], dur:800, s1:5,
  orders:[ o(6,'H2',1,{pname:'hydrogen gas (Zn + acid)'}),
           o(1,'MgCl2',1,{pname:'magnesium chloride (Mg + HCl)'}),
           o(8,'Cu',1,{pname:'red copper (reduce CuO with your H₂)'}),
           o(9,'ZnSO4',1,{pname:'zinc sulfate (Zn + dilute H₂SO₄)'}),
           o(3,'Fe',2,{pname:'iron (H₂ reduces Fe₂O₃)'}),
           o(4,'AlCl3',1,{pname:'aluminum chloride (Al + HCl)'}),
           o(5,'MgSO4',1,{pname:'magnesium sulfate (Mg + dilute H₂SO₄)'}),
           o(7,'Al2(SO4)3',1,{pname:'aluminum sulfate (Al + dilute H₂SO₄)'}) ]},

 {
  // OXI: tự điều chế (nhiệt phân thuốc tím; KClO₃ có MnO₂ xúc tác) rồi đốt chất trong chính lọ oxi vừa thu — kệ không có O₂
  story:DAY_STORY[9],
  chems:['H2O','KMnO4','KClO3','MnO2','S','C','Fe','Mg','Cu','Zn'], tools:['spoon','book','heat','gas','burn','filter'], dur:880, s1:5,
  orders:[ o(9,'O2',1,{pname:'oxygen gas (heat potassium permanganate)'}),
           o(5,'O2',3,{pname:'oxygen gas (KClO₃ + MnO₂ catalyst)'}),
           o(2,'SO2',1,{pname:'sulfur dioxide (burn S in your oxygen)'}),
           o(6,'Fe3O4',1,{pname:'magnetic iron oxide (burn iron in oxygen)'}),
           o(0,'CO2',1,{pname:'carbon dioxide (burn charcoal in oxygen)'}),
           o(4,'MgO',2,{pname:'magnesium oxide (burn Mg in your oxygen)'}),
           o(7,'CuO',2,{pname:'copper(II) oxide (burn copper in oxygen)'}),
           o(3,'ZnO',2,{pname:'zinc oxide (burn zinc in oxygen)'}) ]},

 {mg:'identify', gas:1,
  story:DAY_STORY[10],
  // lọ KHÍ mất nhãn: thử bằng que đóm còn tàn đỏ, que đóm đang cháy, nước vôi trong (bảng TESTS, phan-ung.js).
  // Lọ thứ ba lúc là CO₂, lúc là SO₂: cả hai cùng dập tắt que đóm và làm đục nước vôi, nên không bao giờ chung một bộ
  reagents:['domTan','domChay','Ca(OH)2'],
  sets:[['H2','O2','CO2'], ['H2','O2','SO2']]},

 {
  story:DAY_STORY[11],
  chems:['H2O','N2','H2','HCl','HNO3','H2SO4','NaOH','CuO','CaO'], tools:['spoon','book','quy','gas','heat','filter'], dur:910, s1:5,
  orders:[ o(8,'NH3',2,{pname:'ammonia gas (synthesize N₂ + H₂)'}),
           o(4,'NH4Cl',2,{pname:'ammonium chloride (NH₃ + HCl — white smoke)'}),
           o(1,'NH4NO3',2,{pname:'ammonium nitrate fertilizer (NH₃ + HNO₃)'}),
           o(5,'(NH4)2SO4',1,{pname:'ammonium sulfate fertilizer (NH₃ + H₂SO₄)'}),
           o(2,'Cu',3,{pname:'copper (NH₃ reduces CuO)'}),
           o(7,'Cu(NO3)2',1,{pname:'copper(II) nitrate (CuO in HNO₃)'}),
           o(6,'NH3',2,{pname:'ammonia gas (displace from NH₄Cl with caustic soda)'}),
           o(9,'Ca(NO3)2',1,{pname:'calcium nitrate fertilizer (CaO + HNO₃)'}) ]},

 {
  story:DAY_STORY[12],
  chems:['H2O','Na','Mg','Zn','Fe','Cu','H2','Cl2','Ca(OH)2'], tools:['spoon','book','quy','heat','gas','burn'], dur:720, s1:5,
  orders:[ o(0,'NaCl',2,{pname:'table salt (from Na + Cl₂!)'}),
           o(1,'CuCl2',1,{pname:'copper(II) chloride (burn copper in chlorine)'}),
           o(9,'FeCl3',2,{pname:'iron(III) chloride (burn iron in chlorine)'}),
           o(3,'HCl',2,{pname:'hydrochloric acid (H₂ + Cl₂)'}),
           o(4,'CaOCl2',1,{pname:'bleaching powder (Cl₂ + limewater)'}),
           o(6,'MgCl2',1,{pname:'magnesium chloride (burn Mg in chlorine)'}),
           o(5,'ZnCl2',1,{pname:'zinc chloride (burn zinc in chlorine)'}),
           o(8,'FeCl2',1,{pname:'iron(II) chloride (iron + your HCl)'}) ],
  // chế độ khó: thêm nước brom, khí SO₂, dung dịch Ba(OH)₂ — điều chế dung dịch chỉ có HBr:
  // Br₂ + SO₂ + 2H₂O → 2HBr + H₂SO₄, rồi Ba(OH)₂ vừa đủ kéo gốc sunfat thành BaSO₄↓, lọc bỏ là còn HBr
  kho:{chems:['Br2','SO2','Ba(OH)2'], tools:['filter'],
       orders:[ o(8,'HBr',2,{pname:'pure hydrobromic acid (Br₂ + SO₂, filter out sulfate)', strip:'Ba(OH)2'}) ]}},

 {
  // ĐI THỰC TẾ 1 (js/tham-quan.js, chuyến 'giadung'): chất đã học trong đời sống gia đình — chấm sao theo câu trả lời
  story:DAY_STORY[13], trip:'giadung'},

 {
  story:DAY_STORY[14],
  chems:['H2O','HCl','Zn','Mg','Na','CuO','Fe2O3','CaO','P2O5','KMnO4','N2','H2'], tools:['spoon','book','quy','gas','heat','filter'], dur:950, s1:6,
  orders:[ o(2,'ZnCl2',1,{pname:'zinc chloride (Zn + acid)'}),
           o(8,'Cu',1,{pname:'copper (H₂ reduces CuO)'}),
           o(4,'NaOH',2,{pname:'sodium hydroxide (Na + water)'}),
           o(0,'Ca(OH)2',1,{pname:'limewater (CaO + water)'}),
           o(9,'Fe',2,{pname:'iron (H₂ reduces Fe₂O₃)'}),
           o(3,'H3PO4',2,{pname:'phosphoric acid (P₂O₅ + water)'}),
           o(5,'O2',1,{pname:'oxygen gas (heat potassium permanganate)'}),
           o(1,'NH3',2,{pname:'ammonia gas (N₂ + H₂)'}),
           o(7,'MgCl2',1,{pname:'magnesium chloride (Mg + acid)'}),
           o(6,'NH4Cl',2,{pname:'ammonium chloride (NH₃ + HCl)'}) ]}
];

DAYS.push(
 // ================= CHƯƠNG 3: AXIT – BAZƠ – MUỐI (15–21) =================
 {
  story:DAY_STORY[15],
  chems:['H2O','HCl','H2SO4','Zn','Fe','CuO','MgO','Fe2O3'], tools:['spoon','book','quy','gas','filter'], dur:680, s1:5,
  orders:[ o(0,'CuCl2',1,{pname:'copper(II) chloride (−Cl ion)'}),
           o(4,'CuSO4',1,{pname:'copper(II) sulfate (=SO₄ ion)'}),
           o(9,'ZnSO4',1,{pname:'zinc sulfate'}),
           o(7,'FeSO4',1,{pname:'iron(II) sulfate'}),
           o(3,'H2',1,{pname:'hydrogen gas (Zn + HCl)'}),
           o(5,'MgCl2',1,{pname:'magnesium chloride (MgO + acid)'}),
           o(8,'FeCl3',2,{pname:'iron(III) chloride (Fe₂O₃ + HCl)'}),
           o(1,'Fe2(SO4)3',1,{pname:'iron(III) sulfate (Fe₂O₃ + H₂SO₄)'}) ]},

 {
  story:DAY_STORY[16],
  chems:['H2O','NaOH','Ca(OH)2','CuSO4','FeCl3','MgCl2','CO2'], tools:['spoon','book','quy','heat','filter'], dur:720, s1:5,
  orders:[ o(2,'Cu(OH)2',1,{pname:'blue copper(II) hydroxide'}),
           o(9,'Fe(OH)3',1,{pname:'reddish-brown iron(III) hydroxide'}),
           o(6,'Mg(OH)2',1,{pname:'white magnesium hydroxide (MgCl₂ + alkali)'}),
           o(5,'CuO',1,{pname:'copper(II) oxide (heat Cu(OH)₂)'}),
           o(3,'CaCO3',1,{pname:'calcium carbonate (CO₂ turns limewater milky)'}),
           o(8,'Fe2O3',1,{pname:'iron(III) oxide (heat Fe(OH)₃)'}),
           o(0,'Na2CO3',1,{pname:'sodium carbonate (CO₂ + 2NaOH)'}),
           o(4,'MgO',1,{pname:'magnesium oxide (heat Mg(OH)₂)'}) ]},

 {mg:'bins',
  story:DAY_STORY[17],
  bins:['Oxide','Acid','Base','Salt'], binScale:1.3,
  items:[['CO2',0],['CaO',0],['Fe2O3',0],['SO2',0],['HCl',1],['H2SO4',1],['HNO3',1],['NaOH',2],['KOH',2],['Cu(OH)2',2],['NaCl',3],['CuSO4',3],['Na2CO3',3],['NaHCO3',3]]},

 {
  story:DAY_STORY[18],
  chems:['H2O','HCl','H2SO4','HNO3','NaOH','KOH','Ca(OH)2'], tools:['spoon','book','quy'], dur:600, s1:5,
  orders:[ o(0,'NaCl',1,{pname:'table salt'}),
           o(8,'KCl',1,{pname:'potassium chloride'}),
           o(1,'K2SO4',1,{pname:'potassium sulfate fertilizer'}),
           o(4,'Na2SO4',1,{pname:'sodium sulfate'}),
           o(5,'NaNO3',1,{pname:'sodium nitrate'}),
           o(6,'KNO3',1,{pname:'potassium nitrate (saltpeter)'}),
           o(3,'CaCl2',1,{pname:'calcium chloride desiccant'}),
           o(9,'Ca(NO3)2',1,{pname:'calcium nitrate fertilizer'}) ]},

 {
  story:DAY_STORY[19],
  chems:['H2O','AgNO3','NaCl','BaCl2','Na2SO4','Na2CO3','CaCl2','CuSO4'], tools:['spoon','book','filter'], dur:640, s1:5,
  orders:[ o(0,'AgCl',1,{pname:'white silver chloride'}),
           o(4,'BaSO4',1,{pname:'white barium sulfate'}),
           o(3,'CaCO3',1,{pname:'calcium carbonate (Na₂CO₃ + CaCl₂)'}),
           o(7,'BaCO3',1,{pname:'white barium carbonate'}),
           o(2,'CaSO4',1,{pname:'calcium sulfate — gypsum'}),
           o(8,'Ca(NO3)2',1,{pname:'calcium nitrate (filtrate after removing AgCl)'}),
           o(9,'CuCl2',1,{pname:'copper(II) chloride (filtrate after removing BaSO₄)'}),
           o(1,'Ag2CO3',1,{pname:'pale yellow silver carbonate'}) ]},

 {mg:'identify',
  story:DAY_STORY[20],
  // mỗi lượt bốc ngẫu nhiên MỘT bộ 3 lọ; bộ nào cũng phải phân biệt được bằng quỳ + reagents (khoi-dong.js kiểm tra)
  reagents:['BaCl2','AgNO3','Na2CO3'],
  sets:[['HCl','H2SO4','NaOH'], ['HCl','NaCl','NaOH'], ['H2SO4','Na2SO4','NaCl'],
        ['HCl','NaCl','H2O'], ['NaOH','Ca(OH)2','NaCl'], ['H2SO4','NaOH','Na2SO4']]},

 {
  story:DAY_STORY[21],
  chems:['H2O','Zn','Fe','HCl','H2SO4','NaOH','CuSO4','AgNO3','BaCl2'], tools:['spoon','book','quy','gas','heat','filter'], dur:850, s1:6,
  orders:[ o(9,'Cu(OH)2',1,{pname:'copper(II) hydroxide'}),
           o(3,'H2',2,{pname:'hydrogen gas (0.2 mol)'}),
           o(8,'ZnSO4',1,{pname:'zinc sulfate'}),
           o(0,'AgCl',1,{pname:'silver chloride (AgNO₃ + acid)'}),
           o(1,'Cu',1,{pname:'copper (Fe displaces from CuSO₄)'}),
           o(4,'Na2SO4',1,{pname:'sodium sulfate'}),
           o(5,'NaCl',1,{pname:'table salt (neutralize HCl with NaOH)'}),
           o(7,'FeCl2',1,{pname:'iron(II) chloride'}),
           o(2,'BaSO4',1,{pname:'white barium sulfate (BaCl₂ + acid)'}),
           o(6,'CuO',1,{pname:'copper(II) oxide (heat Cu(OH)₂)'}) ]},

 // ================= CHƯƠNG 4: KIM LOẠI & PHI KIM (22–28) =================
 {
  story:DAY_STORY[22],
  chems:['H2O','Na','K','O2','Cl2','CO2'], tools:['spoon','book','quy','gas','heat','burn'], dur:750, s1:5,
  orders:[ o(4,'NaOH',2,{pname:'sodium hydroxide (Na + water)'}),
           o(6,'H2',1,{pname:'hydrogen gas (collected from K + water)'}),
           o(8,'Na2O',2,{pname:'sodium oxide (burn Na in oxygen)'}),
           o(7,'KCl',2,{pname:'potassium chloride (burn K in chlorine)'}),
           o(3,'K2O',2,{pname:'potassium oxide (burn K in oxygen)'}),
           o(0,'NaCl',2,{pname:'table salt (burn Na in chlorine)'}),
           o(1,'KOH',4,{pname:'potassium hydroxide (K₂O + water)'}),
           o(9,'K2CO3',1,{pname:'potassium carbonate (CO₂ + KOH)'}) ]},

 {
  story:DAY_STORY[23],
  chems:['H2O','Mg','O2','CaO','HCl','H2SO4','Ba(OH)2'], tools:['spoon','book','quy','gas','heat','burn','filter'], dur:780, s1:5,
  orders:[ o(3,'MgO',2,{pname:'magnesium oxide (burn Mg in oxygen)'}),
           o(0,'Ca(OH)2',1,{pname:'limewater (slake quicklime)'}),
           o(8,'MgSO4',1,{pname:'magnesium sulfate (Mg + dilute H₂SO₄)'}),
           o(2,'BaSO4',1,{pname:'white barium sulfate (Ba(OH)₂ + H₂SO₄)'}),
           o(5,'MgCl2',1,{pname:'magnesium chloride (Mg + HCl)'}),
           o(6,'BaCl2',1,{pname:'barium chloride (Ba(OH)₂ + HCl)'}),
           o(1,'Mg(OH)2',1,{pname:'magnesium hydroxide (MgCl₂ + Ba(OH)₂, filter precipitate)'}),
           o(9,'CaCl2',1,{pname:'calcium chloride (quicklime + HCl)'}) ]},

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
   note:'Each tile also shows <b>electronegativity</b> and <b>electron configuration</b>; there is no magnifying glass — read straight from the table (on small screens: tap a tile to zoom in). 12 tougher questions: neutrons, electron shells, ions, electronegativity, and bond types.',
   story:DAY_STORY['24-kho'],
   rounds:[[3, ['neutron', 'shells', 'shell', 'config']],            // hạt và lớp electron
           [3, ['ion', 'ionGas']],                                   // ion
           [3, ['en', 'enMax']],                                     // độ âm điện
           [3, ['bond']]],                                           // loại liên kết
   // hỏi số neutron: nguyên tử khối làm tròn trùng số khối của đồng vị chính (bỏ Cl 35.5, Cu, Zn, Br, Ag, Ba)
   neutron:['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Ar','K','Ca','Mn','Fe','I'],
   // hỏi ion: kim loại nhóm IA–IIIA và phi kim nhóm VA–VIIA, ion có lớp electron giống khí hiếm
   ion:['Li','Na','K','Mg','Ca','Al','N','O','F','P','S','Cl','Br'],
   // hỏi loại liên kết — đủ cả ba loại; khoi-dong.js kiểm tra không chất nào có Δχ sát ngưỡng 0.4 / 1.7
   bond:['NaCl','KCl','NaF','LiF','MgO','CaO','Na2O','MgCl2','CaCl2','KBr','HCl','HBr','H2O','NH3','CO2','SO2','PCl3','CCl4','AlCl3',
         'H2','N2','O2','F2','Cl2','Br2','CH4']}},

 {
  story:DAY_STORY[25],
  chems:['H2O','Al','HCl','H2SO4','NaOH','CuSO4','FeSO4'], tools:['spoon','book','quy','heat','gas','filter'], dur:900, s1:5,
  orders:[ o(3,'AlCl3',2,{pname:'aluminum chloride (Al + HCl)'}),
           o(6,'H2',3,{pname:'hydrogen gas (aluminum dissolves in caustic soda!)'}),
           o(9,'Al2(SO4)3',1,{pname:'aluminum sulfate — water clarifier (Al + H₂SO₄)'}),
           o(7,'Cu',3,{pname:'copper (Al displaces from CuSO₄)'}),
           o(1,'Al(OH)3',1,{pname:'gelatinous white aluminum hydroxide (AlCl₃ + NaOH)'}),
           o(4,'Al2O3',1,{pname:'aluminum oxide (heat Al(OH)₃)'}),
           o(8,'Fe',3,{pname:'iron (Al displaces Fe from FeSO₄)'}),
           o(5,'NaAlO2',1,{pname:'sodium aluminate (Al(OH)₃ dissolves in caustic soda)'}) ]},

 {
  story:DAY_STORY[26],
  chems:['H2O','Fe','HCl','H2SO4','Cl2','O2','CuSO4','NaOH'], tools:['spoon','book','heat','gas','burn','filter'], dur:780, s1:5,
  orders:[ o(7,'FeCl2',1,{pname:'iron(II) chloride (Fe + acid)'}),
           o(9,'FeCl3',2,{pname:'iron(III) chloride (Fe + chlorine)'}),
           o(8,'Fe3O4',1,{pname:'magnetic iron oxide (burn iron in oxygen)'}),
           o(0,'Cu',1,{pname:'copper (Fe displaces from salt)'}),
           o(4,'FeSO4',1,{pname:'iron(II) sulfate (Fe + dilute H₂SO₄)'}),
           o(2,'Fe(OH)2',1,{pname:'greenish-white iron(II) hydroxide (FeCl₂ + NaOH)'}),
           o(5,'Fe(OH)3',2,{pname:'reddish-brown iron(III) hydroxide (FeCl₃ + NaOH)'}),
           o(3,'Fe2O3',1,{pname:'iron(III) oxide — rust (heat Fe(OH)₃)'}) ]},

 {
  // ĐI THỰC TẾ 2 (js/tham-quan.js, chuyến 'nhamay'): khu công nghiệp — lò vôi, lò cao, điện phân nhôm; không cần vé
  story:DAY_STORY[27], trip:'nhamay'},

 {
  story:DAY_STORY[28],
  chems:['H2O','Zn','Fe','Cu','C','O2','CO2','HCl','H2SO4','NaOH','KOH','Ca(OH)2','CuSO4','AgNO3','NaCl','BaCl2','Na2SO4'],
  tools:['spoon','book','quy','gas','heat','filter'], dur:850, s1:6,
  orders:[ o(0,'KCl',1,{pname:'potassium chloride (acid–base neutralization)'}),
           o(2,'H2',1,{pname:'hydrogen gas'}),
           o(7,'Ag',2,{pname:'silver (Cu displaces from AgNO₃)'}),
           o(8,'FeSO4',1,{pname:'iron(II) sulfate (Fe displaces Cu from CuSO₄, filter copper)'}),
           o(3,'CaCO3',1,{pname:'calcium carbonate (CO₂ turns limewater milky)'}),
           o(4,'AgCl',1,{pname:'white silver chloride'}),
           o(1,'K2SO4',1,{pname:'potassium sulfate fertilizer'}),
           o(9,'Na2CO3',1,{pname:'sodium carbonate (CO₂ + 2NaOH)'}),
           o(6,'Cu(OH)2',1,{pname:'blue copper(II) hydroxide'}),
           o(5,'BaSO4',1,{pname:'white barium sulfate'}) ]},

 // ================= CHƯƠNG 5: PHÒNG THÍ NGHIỆM NÂNG CAO (29–31) =================
 {
  story:DAY_STORY[29],
  chems:['H2O','NaCl','CuCl2','CuSO4','Fe','Zn'], tools:['spoon','book','gas','filter','elec'], dur:960, s1:5,
  orders:[ o(8,'H2',1,{pname:'hydrogen gas (electrolyze water)'}),
           o(3,'Cu',1,{pname:'copper (electrolyze CuCl₂)'}),
           o(9,'Cl2',1,{pname:'chlorine gas (collect at anode)'}),
           o(5,'H2SO4',2,{pname:'sulfuric acid (electrolyze CuSO₄, filter copper)'}),
           o(1,'NaOH',2,{pname:'caustic soda (electrolyze brine with diaphragm)'}),
           o(2,'Cu(OH)2',1,{pname:'copper(II) hydroxide (your NaOH + CuSO₄)'}),
           o(7,'FeSO4',1,{pname:'iron(II) sulfate (iron + your acid)'}),
           o(0,'Na2SO4',1,{pname:'sodium sulfate (your NaOH + your acid)'}) ]},

 {
  story:DAY_STORY[30],
  chems:['H2O','KMnO4','KClO3','Cu','Mg','Fe','S','H2SO4'], tools:['spoon','book','heat','gas','burn','filter'], dur:1000, s1:5,
  orders:[ o(4,'O2',1,{pname:'oxygen gas (heat potassium permanganate)'}),
           o(6,'MnO2',1,{pname:'manganese dioxide (solid residue — dissolve & filter)'}),
           o(5,'O2',3,{pname:'oxygen gas (KClO₃ + filtered MnO₂ catalyst)'}),
           o(1,'CuO',2,{pname:'copper(II) oxide (burn Cu in your O₂!)'}),
           o(8,'CuSO4',1,{pname:'copper(II) sulfate (your CuO + H₂SO₄)'}),
           o(3,'MgO',2,{pname:'magnesium oxide (burn Mg in your oxygen)'}),
           o(9,'SO2',1,{pname:'sulfur dioxide (burn sulfur)'}),
           o(0,'Fe3O4',1,{pname:'magnetic iron oxide (burn iron)'}) ]},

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
 rxall:   {n:'Master Chemist',       d:'Record every reaction in your notebook'},
 d1:      {n:'First Day',            d:'Complete your very first workday'},
 gas1:    {n:'First Gas Caught',     d:'Collect a gas in the gas bottle'},
 filter1: {n:'Apprentice Filterer',  d:'Filter your first precipitate'},
 quy1:    {n:'Litmus Detective',     d:'Use litmus paper for the first time'},
 star3:   {n:'Shining Star',         d:'Earn 3 stars on any day'},
 week1:   {n:'Perfect Week I',       d:'Earn 3 stars on every day of Week 1'},
 week2:   {n:'Perfect Week II',      d:'Earn 3 stars on every day of Week 2'},
 week3:   {n:'Perfect Week III',     d:'Earn 3 stars on every day of Week 3'},
 week4:   {n:'Perfect Week IV',      d:'Earn 3 stars on every day of Week 4'},
 all28:   {n:'Graduated',            d:'Complete all 31 days'},   // legacy key all28 kept for older saves
 serve10: {n:'Busy Helper',          d:'Serve 10 orders'},
 serve50: {n:'Golden Assistant',     d:'Serve 50 orders'},
 oops:    {n:'Oops, Wrong Order!',   d:'Deliver the wrong item once (it happens to everyone)'},
 clean:   {n:'Spotless Hands',       d:'Finish a full day with zero wrong deliveries'},
 master:  {n:'Young Chemist',        d:'Earn 3 stars on the Chemistry Fair day'},
 burn1:   {n:'Fire in a Bottle',     d:'Burn a substance in a gas jar using the combustion spoon'},
 hard1:   {n:'Measured Precision',   d:'Earn at least 1 star on any day in Hard Mode'},
 hard3:   {n:'Stoichiometry Wizard', d:'Earn 3 stars in Hard Mode on 5 different days'},
 egg:     {n:'Secret Molecule',      d:'Build an off-prompt compound in the formula builder (Day 4)'}
};


const TOOLNAMES = {spoon:'Stir', book:'Notebook', quy:'Litmus', gas:'Gas bottle', heat:'Burner', filter:'Funnel', elec:'Electrolysis', burn:'Spoon'};
const TOOLSYM   = {spoon:'sym-stirrod', book:'sym-notebook', quy:'sym-litmusbox', gas:'sym-gasbottle', heat:'sym-lamp', filter:'sym-funnel', elec:'sym-electro', burn:'sym-burnspoon'};

/* ---- chemical facts (hover 5s); generated content, see scratchpad/chem-facts.js ---- */
const CHEM_FACTS = {
 'H2O': "Water is the only substance on Earth that occurs naturally as a solid, liquid, and gas.",
 'NaCl': "Table salt is sodium chloride, which helps your body balance fluids and send nerve signals.",
 'C12H22O11': "When heated, table sugar (sucrose) melts and turns into brown, sweet-smelling caramel.",
 'HCl': "Your stomach produces hydrochloric acid to digest food and kill harmful bacteria.",
 'H2SO4': "Concentrated sulfuric acid is so thirsty for water that it instantly chars sugar and paper black.",
 'HNO3': "Nitric acid dissolves most metals and is used to make fertilizers and explosives.",
 'H3PO4': "Phosphoric acid gives many fizzy soft drinks their mildly tangy flavor.",
 'NaOH': "Caustic soda is used to make soap and unclog drains because it breaks down grease quickly.",
 'KOH': "Potassium hydroxide is also used for soap-making, usually producing softer liquid soaps than NaOH.",
 'Ca(OH)2': "Limewater is used to test for CO₂ gas because it turns milky white when the gas bubbles through.",
 'Na': "Sodium metal is soft enough to cut with a knife and reacts violently when it touches water.",
 'K': "Potassium reacts with water even more violently than sodium — it can burst into flame right away.",
 'Mg': "Magnesium burns with a dazzling white light, making it useful in fireworks and vintage camera flashes.",
 'Al': "Aluminum is light yet durable; a thin oxide layer shields it from rusting like iron.",
 'Zn': "Zinc is often coated onto steel to make galvanized sheets that resist rust.",
 'Fe': "Iron is the most widely used metal on Earth and also carries oxygen in our blood as hemoglobin.",
 'Cu': "Copper conducts electricity so well that it is used inside the wiring of almost every appliance.",
 'Ag': "Silver is the best electrical conductor of all metals — even better than copper and gold.",
 'S': "Sulfur has a bright yellow color and burns to produce pungent, irritating SO₂ gas.",
 'P': "Red phosphorus is safer than white phosphorus and is coated on matchbox striking strips.",
 'C': "Diamond and graphite are both pure carbon, differing only in how their atoms are arranged.",
 'O2': "Oxygen makes up about 21% of air and is essential for both breathing and combustion.",
 'H2': "Hydrogen is the lightest gas of all and burns cleanly, forming only water with oxygen.",
 'CO2': "Plants absorb carbon dioxide for photosynthesis, and it also gives sodas their fizz.",
 'SO2': "Sulfur dioxide causes acid rain and is a major source of air pollution.",
 'KCl': "Potassium chloride is the main ingredient in many potash fertilizers for crops.",
 'Ca(NO3)2': "Calcium nitrate fertilizer supplies both nitrogen and calcium, keeping fruits and veggies firm.",
 'CaCl2': "Calcium chloride absorbs moisture eagerly, so it is used to dry air and de-ice winter roads.",
 'MgCl2': "Magnesium chloride is extracted from seawater and used as a coagulant to make tofu.",
 'AlCl3': "Aluminum chloride is used as a catalyst in many organic chemistry reactions.",
 'ZnCl2': "Zinc chloride absorbs water strongly and is used as a flux to clean metal surfaces during soldering.",
 'FeCl2': "Iron(II) chloride is pale green and easily oxidizes to iron(III) when left in open air.",
 'FeCl3': "Iron(III) chloride is yellow-brown and widely used to treat and clarify wastewater.",
 'CuCl2': "Copper(II) chloride is bright blue-green and is used to create green flames in fireworks.",
 'BaCl2': "Barium chloride is toxic to humans, yet useful in the lab to test for sulfate ions.",
 'Na2SO4': "Sodium sulfate is used in manufacturing laundry detergents and glass.",
 'K2SO4': "Potassium sulfate is a chlorine-free fertilizer ideal for chloride-sensitive crops.",
 'MgSO4': "Epsom salt is magnesium sulfate, dissolved in warm baths to help relax sore muscles.",
 'ZnSO4': "Zinc sulfate is used as a micronutrient fertilizer for zinc-deficient soil.",
 'FeSO4': "Iron(II) sulfate is used in iron supplements to treat anemia.",
 'CuSO4': "Copper sulfate forms a vivid blue solution used to make antifungal sprays for plants.",
 'BaSO4': "Barium sulfate does not dissolve in stomach acid, making it safe for digestive X-ray scans.",
 'NaNO3': "Sodium nitrate, known as Chile saltpeter, is used in fertilizers and meat curing.",
 'AgNO3': "Silver nitrate is used to make mirrors because metallic silver coats glass evenly.",
 'Cu(NO3)2': "Copper(II) nitrate is blue and releases reddish-brown NO₂ gas when strongly heated.",
 'AgCl': "Silver chloride is a white insoluble precipitate that darkens to gray when exposed to light.",
 'Na2CO3': "Washing soda softens hard water and is a key raw material in glassmaking.",
 'NaHCO3': "Baking soda releases CO₂ gas when heated or mixed with acid, making cakes rise.",
 'CaCO3': "Limestone, eggshells, and seashells are all calcium carbonate — the stuff of cave stalactites.",
 'BaCO3': "Barium carbonate is toxic to rodents and has been used in rat poison.",
 'MgO': "Magnesium oxide resists extreme heat, so it lines the inside of furnaces and kilns.",
 'CuO': "Black copper(II) oxide turns back into shiny red copper metal when heated with hydrogen.",
 'ZnO': "Zinc oxide is a white powder commonly found in sunscreen and baby rash creams.",
 'Fe2O3': "Iron(III) oxide is the main compound that gives rust its reddish-brown color.",
 'Fe3O4': "Magnetic iron oxide (magnetite) is naturally magnetic and was used in the earliest compasses.",
 'FeO': "Iron(II) oxide is a black powder that slowly oxidizes to iron(III) oxide in air.",
 'CaO': "Quicklime reacts vigorously with water, releasing lots of heat to form slaked lime.",
 'Na2O': "Sodium oxide reacts immediately with water to form the strong alkali sodium hydroxide.",
 'P2O5': "Phosphorus pentoxide absorbs water fiercely and serves as a powerful lab drying agent.",
 'Cu(OH)2': "Copper(II) hydroxide is a bright blue precipitate that turns black (CuO) when heated.",
 'Fe(OH)3': "Iron(III) hydroxide is the reddish-brown sludge often seen when iron-rich water sits in air.",
 'Fe(OH)2': "Iron(II) hydroxide is greenish-white and gradually turns reddish-brown as air oxidizes it.",
 'Cl2': "Chlorine is a toxic, pungent yellow-green gas — yet it disinfects our drinking water supply.",
 'N2': "Nitrogen makes up about 78% of air and is unreactive, so it keeps snack bags crisp and fresh.",
 'NH3': "Ammonia gas has a sharp, pungent smell, dissolves readily in water, and is used to make urea fertilizer.",
 'NH4Cl': "Ammonium chloride (sal ammoniac) is used as a flux when soldering tin and copper.",
 'KMnO4': "Potassium permanganate is deep purple and used to clean wounds and disinfect water.",
 'K2MnO4': "Dark green potassium manganate forms as an intermediate when heating potassium permanganate for oxygen.",
 'MnO2': "Manganese dioxide acts as a catalyst that speeds up the breakdown of H₂O₂ into oxygen.",
 'Br2': "Bromine is the only nonmetal that is liquid at room temperature; labs use dilute bromine water because its vapor is toxic.",
 'HBr': "Hydrobromic acid is even stronger than hydrochloric acid and is used to make bromides for medicine and film.",
 'Ba(OH)2': "Barium hydroxide is a soluble base of barium that turns milky with CO₂ just like limewater.",
 'BaBr2': "Barium bromide dissolves easily in water and was once used to purify radium by co-crystallization."
};
