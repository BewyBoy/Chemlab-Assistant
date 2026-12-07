/* =====================================================================
   BẢNG TRA — số liệu chép từ trang sau "Bảng hệ thống tuần hoàn các nguyên tố hoá học" (NXB ĐHQG Hà Nội, 2022):
     1. năng lượng liên kết trung bình Eb (kJ/mol)
     2. nhiệt tạo thành chuẩn ΔfH°298 (kJ/mol)
     3. oxit, hiđroxit ứng với hoá trị cao nhất của nguyên tố chu kì 2, 3
     4. bảng tính tan trong nước ở 20 °C
   rxData(r) (cuối file) gom các số này thành vài dòng ngắn cho thẻ phản ứng (showRxCard, che-do.js).
   Nạp sau phan-ung.js và du-lieu.js (cần CHEMS, sub).
   ===================================================================== */
'use strict';

/* ---------- 1. Năng lượng liên kết Eb (kJ/mol) ---------- */
const EB = {'F-F':159, 'Cl-Cl':243, 'Br-Br':193, 'I-I':151, 'H-F':569, 'H-Cl':432, 'H-Br':366, 'H-I':299, 'H-H':436,
            'C-C':346, 'C=C':612, 'C≡C':835, 'C-H':418, 'C=O':732, 'O=O':494, 'N≡N':945, 'N-H':386, 'O-H':459};
// các liên kết trong một phân tử (thể khí) — chỉ những phân tử tính được bằng bảng trên
const BONDS = {H2:{'H-H':1}, F2:{'F-F':1}, Cl2:{'Cl-Cl':1}, Br2:{'Br-Br':1}, I2:{'I-I':1}, HF:{'H-F':1}, HCl:{'H-Cl':1},
               HBr:{'H-Br':1}, HI:{'H-I':1}, O2:{'O=O':1}, N2:{'N≡N':1}, NH3:{'N-H':3}, H2O:{'O-H':2}, CH4:{'C-H':4},
               CO2:{'C=O':2}, C2H6:{'C-C':1, 'C-H':6}, C2H4:{'C=C':1, 'C-H':4}, C2H2:{'C≡C':1, 'C-H':2}};

/* ---------- 2. Nhiệt tạo thành chuẩn ΔfH°298 (kJ/mol) ----------
   Cột phải của bảng in lệch một dòng từ KOH(s) tới O₃(g) (KOH −825,5 là số của Fe₂O₃, NaOH −45,9 là của NH₃…):
   các số đó lấy theo giá trị chuẩn (ghi chú "sửa"). Đơn chất bền ở điều kiện chuẩn: ΔfH° = 0. */
const DHF = {
  'AgCl(s)':-127.0, 'BaCl2(s)':-806.1, 'BaSO4(s)':-1465.0, 'CaCl2(s)':-795.0, 'CaCO3(s)':-1206.9, 'CaO(s)':-635.1,
  'CH4(g)':-74.9, 'C2H6(g)':-84.7, 'C2H2(g)':227.0, 'CO(g)':-110.5, 'CO2(g)':-393.5, 'Ca(OH)2(s)':-986.1, 'HBr(g)':-36.3,
  'HCl(g)':-92.3, 'HI(g)':25.9, 'H2O(l)':-285.8, 'H2O(g)':-241.8, 'KCl(s)':-436.7,
  'KOH(s)':-424.7,     // sửa (bảng in −825,5)
  'Fe2O3(s)':-824.2,   // sửa (bảng in −411,1)
  'NaCl(s)':-411.1,    // sửa (bảng in −425,6)
  'NaOH(s)':-425.6,    // sửa (bảng in −45,9)
  'NH3(g)':-45.9,      // sửa (bảng in +143,0)
  'O3(g)':142.7,       // sửa (bảng in −393,5)
  'SO2(g)':-296.8, 'SO3(l)':-441.0
};
const DHF_ELEM = new Set(['Na', 'K', 'Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag', 'S', 'C', 'O2', 'H2', 'N2', 'Cl2']);

/* ---------- 3. Oxit, hiđroxit ứng với hoá trị cao nhất (chu kì 2, 3) ---------- */
const OXIT_CAO = {   // nguyên tố: [chu kì, nhóm, oxit, hiđroxit]
  Li:[2, 'IA', 'Li2O', 'LiOH'],   Be:[2, 'IIA', 'BeO', 'Be(OH)2'], B:[2, 'IIIA', 'B2O3', 'H3BO3'], C:[2, 'IVA', 'CO2', 'H2CO3'],
  N:[2, 'VA', 'N2O5', 'HNO3'],
  Na:[3, 'IA', 'Na2O', 'NaOH'],   Mg:[3, 'IIA', 'MgO', 'Mg(OH)2'], Al:[3, 'IIIA', 'Al2O3', 'Al(OH)3'], Si:[3, 'IVA', 'SiO2', 'H2SiO3'],
  P:[3, 'VA', 'P2O5', 'H3PO4'],   S:[3, 'VIA', 'SO3', 'H2SO4'],     Cl:[3, 'VIIA', 'Cl2O7', 'HClO4']
};

/* ---------- 4. Bảng tính tan (20 °C) ----------
   T tan (> 1 g/100 g nước) · I ít tan (< 1 g) · K không tan (< 0,01 g) · - phân huỷ / không tồn tại trong nước ·
   thêm ↑ = bay hơi hoặc dễ phân huỷ thành khí. '' = bảng để trống. Mỗi dòng theo thứ tự TAN_CAT. */
const TAN_CAT = ['H', 'Li', 'Na', 'K', 'NH4', 'Cu', 'Ag', 'Mg', 'Ca', 'Sr', 'Ba', 'Zn', 'Hg', 'Al', 'Sn', 'Pb', 'Cr', 'Mn', 'Fe2', 'Fe3'];
const TAN_ROWS = {
  I:      'T  T T T T - K T T T T T K T T K T K T -',
  Br:     'T↑ T T T T T K T T T T T I T T I T T T T',
  Cl:     'T↑ T T T T T K T T T T T T T T I T T T T',
  OH:     '.  T T T T K - K I I T K - K K K K K K K',
  NO3:    'T↑ T T T T T T T T T T T T T - T T T T T',
  O:      '.  T T T - K K K I T T K K K K I K K K K',
  PO4:    'T  K T T T K K K K K K K K K K K K K K K',
  SO4:    'T  T T T T T I T K K K T - T T K T T T T',
  CrO4:   'T  T T T T K K T I I K K K - - K T K - -',
  CO3:    'T↑ I T T T - K K K K K K - - - K - K K -',
  CH3COO: 'T↑ T T T T T T T T T T T T T - T - T T -',
  S:      'T↑ T T T T K K - T T T K K - K K - K K K',
  SO3:    'T↑ T T T T K K K K K K K K - - K - K K -',
  SiO3:   'K  T T T - - - K K K K K - K - K - K K K'
};
const TAN = {};
for(const an in TAN_ROWS) TAN[an] = Object.fromEntries(TAN_ROWS[an].trim().split(/\s+/).map((v, k) => [TAN_CAT[k], v === '.' ? '' : v]));
const ANION_Z = {I:1, Br:1, Cl:1, OH:1, NO3:1, CH3COO:1, O:2, SO4:2, CrO4:2, CO3:2, S:2, SO3:2, SiO3:2, PO4:3};
const TAN_TEN = {T:'tan', I:'ít tan', K:'không tan', '-':'không tồn tại trong nước'};

// tách công thức muối / bazơ / oxit thành {cat, an} theo đúng hoá trị (Fe²⁺ hay Fe³⁺); không tách được thì null
function ionPair(f){
  const grp = '(' + Object.keys(ANION_Z).sort((a, b) => b.length - a.length).join('|') + ')';
  const m = f.match(new RegExp('^(\\(NH4\\)|NH4|[A-Z][a-z]?)(\\d*)(?:\\(' + grp + '\\)(\\d+)|' + grp + '(\\d*))$'));
  if(!m) return null;
  const cat = m[1].replace(/[()]/g, ''), nc = +(m[2] || 1), an = m[3] || m[5], na = +(m[4] || m[6] || 1);
  if(an === 'O' && cat === 'H') return null;                     // H₂O không phải muối
  const z = ANION_Z[an] * na / nc;                                // điện tích cation
  const key = cat === 'Fe' ? 'Fe' + z : cat;
  if(!TAN_CAT.includes(key)) return null;
  const want = {H:1, Li:1, Na:1, K:1, NH4:1, Ag:1, Al:3, Cr:3, Fe2:2, Fe3:3}[key] || 2;
  return z === want ? {cat:key, an} : null;
}
// T / I / K / - (có thể kèm ↑) theo bảng tính tan; null nếu bảng không có
function tinhTan(f){ const p = ionPair(f); return p && TAN[p.an][p.cat] || null; }

/* ---------- gom cho thẻ phản ứng ---------- */
const fmtKJ = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v*10)/10).toString().replace('.', ',');

// ΔrH° tính từ ΔfH° khi MỌI chất đều có trong bảng ở đúng trạng thái của phản ứng; null nếu thiếu.
// Phản ứng trong dung dịch (có chất 'd') không tính: bảng chỉ có chất rắn, lỏng, khí nguyên chất.
function rxDeltaHf(r){
  const all = Object.keys(r.rg).concat(Object.keys(r.pr));
  const gasOnly = Object.keys(r.rg).every(f => CHEMS[f].s === 'k');   // H₂ + Cl₂ → HCl: HCl sinh ra là khí
  let sum = 0;
  for(const [side, sg] of [[r.rg, -1], [r.pr, 1]]) for(const f in side){
    let key;
    if(DHF_ELEM.has(f)) continue;
    if(f === 'H2O') key = r.dry ? 'H2O(g)' : 'H2O(l)';
    else if(CHEMS[f].s === 'k') key = f + '(g)';
    else if(CHEMS[f].s === 'd') key = gasOnly && CHEMS[f].a ? f + '(g)' : null;
    else if(f === 'SO3') key = 'SO3(l)';
    else key = f + '(s)';
    if(!key || !(key in DHF)) return null;
    sum += sg * side[f] * DHF[key];
  }
  // phản ứng có nước lỏng làm dung môi mà sản phẩm rắn lại tan (Na + H₂O …) đã bị loại ở trên vì sản phẩm là 'd'
  return all.some(f => !DHF_ELEM.has(f)) ? sum : null;
}
// ΔrH ước tính từ năng lượng liên kết: chỉ cho phản ứng giữa các phân tử khí có trong BONDS
function rxDeltaHb(r){
  const all = Object.keys(r.rg).concat(Object.keys(r.pr));
  // Eb là của phân tử khí: nước sinh ra ở thể lỏng (2H₂ + O₂ → 2H₂O(l)) thì không so được
  if(!all.every(f => BONDS[f]) || !Object.keys(r.rg).every(f => CHEMS[f].s === 'k') || (all.includes('H2O') && !r.dry)) return null;
  const eb = side => Object.keys(side).reduce((s, f) => s + side[f]*Object.entries(BONDS[f]).reduce((t, [b, n]) => t + n*EB[b], 0), 0);
  return eb(r.rg) - eb(r.pr);
}
// các dòng thông tin cho thẻ phản ứng: [{k:'nhãn', v:'nội dung'}]
function rxData(r){
  const out = [];
  const dh = rxDeltaHf(r), db = rxDeltaHb(r);
  if(dh != null || db != null){
    const v = dh != null ? dh : db;
    out.push({k:'Nhiệt phản ứng', v:'Δ<sub>r</sub>H°<sub>298</sub> ' + (dh != null ? '= ' : '≈ ') + fmtKJ(v) + ' kJ — '
      + (v < 0 ? 'toả nhiệt' : 'thu nhiệt') + (dh == null ? ' (ước tính từ năng lượng liên kết)' : '')
      + (dh != null && db != null ? ' · theo năng lượng liên kết ≈ ' + fmtKJ(db) + ' kJ' : '')});
  }
  const tan = [];
  Object.keys(r.pr).concat(Object.keys(r.rg)).forEach(f => {
    const t = tinhTan(f);
    if(t && !t.startsWith('T') && !tan.some(x => x.f === f)) tan.push({f, t});
  });
  if(tan.length) out.push({k:'Tính tan', v:tan.map(({f, t}) => sub(f) + ' ' + TAN_TEN[t[0]]).join(' · ')});
  // chỉ ghi khi phản ứng có OXIT cao nhất (H₂SO₄, NaOH… có mặt ở hàng trăm phản ứng, ghi hết thì rối)
  const cao = Object.keys(r.rg).concat(Object.keys(r.pr)).map(f => {
    const el = Object.keys(OXIT_CAO).find(e => OXIT_CAO[e][2] === f);
    if(!el) return '';
    const [ck, nh, , hy] = OXIT_CAO[el];
    return sub(f) + ' là oxit cao nhất của ' + el + ' (chu kì ' + ck + ', nhóm ' + nh + '), hiđroxit tương ứng ' + sub(hy);
  }).filter(Boolean);
  if(cao.length) out.push({k:'Hoá trị cao nhất', v:cao.join('; ')});
  return out;
}
