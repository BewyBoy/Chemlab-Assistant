/* =====================================================================
   PHÒNG THÍ NGHIỆM — bàn phối cảnh, kéo–thả, động cơ phản ứng, điện phân, đốt trong lọ khí,
   an toàn, hiệu ứng trong cốc, khách hàng và chấm đơn.
   ===================================================================== */
'use strict';

/* =====================  LAB DAY  ===================== */
let lab = null;
const tot = obj => Object.values(obj).reduce((a,b)=>a+b,0);

/* =====================================================================
   BÀN PHỐI CẢNH. Mặt bàn là hình thang nông: mép xa hẹp & cao, mép gần rộng & thấp.
   Bàn được XẾP TRONG 3D trước (Blender/ban_lam_viec.py → LAYOUT3D trong do-hoa-3d.js): camera ở đó khớp
   đúng hình thang dưới đây, nên mỗi chỗ trên bàn 3D rơi đúng một điểm (x,y) màn hình, kèm ppm = số px
   cho 1 m ở chỗ ấy. Giữa bàn là THẢM LÀM VIỆC, dụng cụ cất hai bên; thứ gì lắp lên thảm được vẽ to x1.5.
   Hình dụng cụ là T3D (1 đơn vị viewBox = 1 mm), đặt theo một điểm neo của nó (đáy, miệng, vòng giá…).
   ===================================================================== */
const CX = 658;                        // tâm vùng bàn (336..980)
const FAR_Y = 430, NEAR_Y = 636;       // bàn nông: sâu ~200px
const FAR_H = 255, NEAR_H = 318;       // nửa bề rộng tương ứng
const yOf     = t => FAR_Y + (NEAR_Y - FAR_Y) * t;
const halfOf  = t => FAR_H + (NEAR_H - FAR_H) * t;
const xOf     = (u,t) => CX + u * halfOf(t);
const scaleOf = t => 0.82 + 0.22 * t;  // dải hẹp: hình & chữ ở xa vẫn rõ
const VP_Y    = FAR_Y - (FAR_H * (NEAR_Y - FAR_Y)) / (NEAR_H - FAR_H);   // điểm tụ
const L3 = LAYOUT3D, WORK = L3.size.tool;          // WORK: lắp lên thảm thì to thêm chừng này (x1.5)
const BKP = L3.beaker, BT = BKP.t;                 // chân cốc, giữa thảm
const KB = BKP.ppm / 1000 * L3.size.beaker;        // px / đơn vị T3D của cốc chính (cốc 400 mL)
const KW = BKP.ppm / 1000 * WORK;                  // … của dụng cụ lắp ngay tại cốc
const KH = BKP.ppm / 1000 * L3.size.hood;          // … của chuông thu khí (vừa miệng cốc)
const kAt = q => q.ppm / 1000 * WORK;              // … của khung / dụng cụ lắp ở chỗ q trên thảm
const zAt = y => 4 + Math.round((y - FAR_Y) / (NEAR_Y - FAR_Y) * 40);   // gần người hơn thì nằm trên
const ZB = zAt(BKP.y) + 4;                         // z của cốc; mọi bộ lắp xếp lớp quanh số này
// hộp màn hình (trái, trên, rộng, cao) của hình id khi điểm neo an của nó nằm ở (x,y), cỡ k px/đơn vị
const artBox = (id, an, x, y, k) => ({l: x - T3D[id].a[an][0]*k, t: y - T3D[id].a[an][1]*k, w: T3D[id].w*k, h: T3D[id].h*k});
// điểm neo an của hình id trên màn hình, khi hình nằm trong hộp b
const anchorIn = (id, an, b) => ({x: b.l + T3D[id].a[an][0]*b.w/T3D[id].w, y: b.t + T3D[id].a[an][1]*b.h/T3D[id].h});
const boxCss = b => 'left:'+b.l.toFixed(1)+'px;top:'+b.t.toFixed(1)+'px;width:'+b.w.toFixed(1)+'px;height:'+b.h.toFixed(1)+'px;';
// đun thì cốc được nhấc đặt lên lưới kiềng: đúng chiều cao lưới của kiềng (kiềng cũng vẽ x1.5)
const LIFT = (T3D['sym-tripod'].a.base[1] - T3D['sym-tripod'].a.gauze[1]) * KW;
const SIDE = 0.8;   // đồ đặt ngoài thảm làm việc vẽ nhỏ đi 20% cho đỡ rối mắt; lên thảm thì to bằng bộ lắp
// px trên 1 m tại một độ sâu y của bàn: phối cảnh nên tăng tuyến tính theo y (nội suy giữa cốc và chỗ cất đũa)
const ppmAt = y => { const a = L3.beaker, b = L3.slots.rod; return a.ppm + (y - a.y) * (b.ppm - a.ppm) / (b.y - a.y); };
/* Chỗ cốc đang đứng: giữa thảm; chỗ người chơi kéo cốc ra đặt ngoài thảm (lab.bkPark); hay — lúc đèn cồn vào
   giữa thảm hơ muôi — chỗ cất của đèn (ĐỔI CHỖ). Ngoài thảm thì cốc vẽ cỡ như đồ đang cất. */
const beakerSpot = () => {
  const p = lab && (lab.bkPark || (lab.lampUnder && L3.slots.heat));
  return p ? {x: p.x, y: p.y, k: ppmAt(p.y) / 1000 * L3.size.beaker / WORK * SIDE, away: true} : {x: BKP.x, y: BKP.y, k: KB, away: false};
};
const beakerBoxAt = lifted => { const s = beakerSpot(); return artBox('sym-beaker', 'base', s.x, s.y - (lifted && !s.away ? LIFT : 0), s.k); };
// một điểm (vx,vy) trong viewBox của cốc → màn hình, tính cả lúc cốc đang nằm trên kiềng hay đang đổi chỗ
const beakerPt = (vx, vy) => { const b = beakerBoxAt(lab && lab.heaterOn), k = b.w / BK.w; return {x: b.l + vx*k, y: b.t + vy*k}; };
// điểm (x,y) có nằm trên thảm làm việc không
const inMat = (x, y) => { const q = L3.mat; let w = false;
  for(let i = 0, j = q.length - 1; i < q.length; j = i++)
    if((q[i][1] > y) !== (q[j][1] > y) && x < q[i][0] + (y - q[i][1]) * (q[j][0] - q[i][0]) / (q[j][1] - q[i][1])) w = !w;
  return w; };
let TOOLPOS = {};                      // chỗ cất từng dụng cụ cạnh thảm: {x, y, k, z}

/* Dụng cụ là VẬT TRÊN BÀN, mỗi thứ một chỗ cất riêng ở hai bên thảm (L3.slots).
   symbol: dáng lúc dùng (lắp vào bộ, cầm trên tay); cat: dáng lúc cất; an: điểm neo của hình cất đặt
   đúng chỗ cất. "Khuấy" gộp đũa thuỷ tinh + nút thìa cũ — cả hai vốn làm đúng một việc. */
const TOOLBOX = {
  rod:    {label:'Stirring Rod',     symbol:'sym-stirrod',   cat:'sym-stirrod-cat',   drag:'rod',    shw:0.4},
  heat:   {label:'Spirit Lamp',      symbol:'sym-lamp',      cat:'sym-lamp-cat',      drag:'lamp',   dz:'flame'},
  burn:   {label:'Combustion Spoon', symbol:'sym-burnspoon', cat:'sym-burnspoon-cat', drag:'ladle',  dz:'ladle', shw:0.4},
  elec:   {label:'Electrolysis Unit',symbol:'sym-electro',   cat:'sym-electro-cat',   drag:'elec'},
  gas:    {label:'Gas Jar',          symbol:'sym-gasbottle', cat:'sym-gasbottle', an:'bottom', drag:'gas', style:'--gasop:0;--stopop:0'},
  filter: {label:'Filter Funnel',    symbol:'sym-funnel',    cat:'sym-funnel-cat',    drag:'funnel', dz:'funnel'}   // kéo cốc lên phễu = lọc
  // 'spoon' của ngày cũ đã gộp vào rod; bồn rửa là trạm riêng, không nằm trên bàn.
  // Muôi đốt và bộ điện phân CHUNG một chỗ cất (giữa bên trái): chưa ngày nào dùng cả hai.
};
const TOOL_ORDER = ['heat','burn','elec','gas','filter'];

/* mặt bàn + mặt trước, thớ gỗ hội tụ về điểm tụ. Bàn kéo dài sang trái để khách đứng sau mép xa ở cột bên trái nhận
   hàng trên khay (TRAY_SVG). Cạnh trái cũng chụm về điểm tụ như cạnh phải; góc sau bên trái nằm BENCH_FAR_L px tính từ
   mép trái màn (−BX) — ngay dưới vai trái khách — nên góc trước rơi ra ngoài mép màn một chút, cạnh trái vẫn thấy.
   BX đổi khi đổi cỡ cửa sổ: fit() vẽ lại bàn. */
const BENCH_FAR_L = -16;
/* Bàn thí nghiệm có chiều sâu.
   Ánh sáng: đèn trần phía trước–trên–trái (cùng hướng bóng của dụng cụ).
   · Mặt bàn lát ván gỗ ngang theo phối cảnh + vân gỗ uốn lượn & mắt gỗ nhẹ; mép trước bo tròn có đường sáng.
   · Gầm bàn chia khoang, mỗi khoang một kiểu: tủ cánh bên trái, một cột ngăn kéo, HỐC BÀN ngay dưới thảm làm việc
     (chỗ để chân, tối sâu, thấy hai vách trong), và một ngăn tủ để ngỏ bên phải có kệ, sách, hộp, lọ. */
function benchSVG(){
  const f = (NEAR_Y - FAR_Y) / (NEAR_Y - VP_Y);
  const xl0 = BENCH_FAR_L - BX, xr0 = xOf(1,0), xl1 = (xl0 - CX*f) / (1 - f), xr1 = xOf(1,1);
  const top = xl0+','+FAR_Y+' '+xr0+','+FAR_Y+' '+xr1+','+NEAR_Y+' '+xl1+','+NEAR_Y;
  // mặt bàn: các tấm ván gỗ ngang theo phối cảnh + vân gỗ uốn lượn + mắt gỗ nhẹ
  const GX0 = -480, GX1 = 1400, GSTEP = 230;
  const plankTs = [0, 0.22, 0.46, 0.72, 1.0];
  let grain = '';
  const grainPath = (y0, amp, phase, sw, op, col) => {
    let d = 'M' + GX0 + ',' + y0.toFixed(1);
    for(let x = GX0, i = 0; x < GX1; x += GSTEP, i++){
      const s = ((i + phase) % 2 ? 1 : -1) * amp;
      d += ' Q' + (x + GSTEP*0.5) + ',' + (y0 + s).toFixed(1) + ' ' + (x + GSTEP) + ',' + y0.toFixed(1);
    }
    return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-linecap="round" opacity="'+op+'"/>';
  };
  for(let p = 0; p < plankTs.length - 1; p++){
    const t0 = plankTs[p], t1 = plankTs[p + 1];
    const yTop = yOf(t0), yBot = yOf(t1), h = yBot - yTop;
    grain += '<rect x="'+GX0+'" y="'+yTop.toFixed(1)+'" width="'+(GX1 - GX0)+'" height="'+h.toFixed(1)+'" fill="'+(p % 2 ? '#f3cf9c' : '#b57f45')+'" opacity="'+(p % 2 ? '.065' : '.075')+'"/>';
    const sw = (1.05 + p * 0.22).toFixed(2);
    [0.24, 0.52, 0.78].forEach((r, gi) => {
      grain += grainPath(yTop + h * r, 2.2 + p * 0.75 + gi * 0.4, p + gi, sw, (0.14 + gi * 0.025).toFixed(2), '#754d26');
    });
    grain += grainPath(yTop + h * 0.38, 2.0 + p * 0.6, p + 1, '1.1', '.14', '#f7daaa');
    if(p > 0){
      grain += '<line x1="'+GX0+'" y1="'+yTop.toFixed(1)+'" x2="'+GX1+'" y2="'+yTop.toFixed(1)+'" stroke="#6e4b28" stroke-width="1.5" opacity=".22"/>'
            +  '<line x1="'+GX0+'" y1="'+(yTop + 1.4).toFixed(1)+'" x2="'+GX1+'" y2="'+(yTop + 1.4).toFixed(1)+'" stroke="#fbe2b8" stroke-width="1.1" opacity=".26"/>';
    }
  }
  // vài mắt gỗ dẹt theo góc nhìn nghiêng ở hai bên thảm
  [[195, 0.35, 22, 2.8], [398, 0.61, 18, 2.4], [468, 0.14, 15, 1.9], [858, 0.36, 17, 2.3], [888, 0.84, 21, 2.9]].forEach(([kx, kt, rx, ry]) => {
    const ky = yOf(kt);
    grain += '<g opacity=".17">'
          +    '<ellipse cx="'+kx+'" cy="'+ky.toFixed(1)+'" rx="'+(rx*0.42).toFixed(1)+'" ry="'+(ry*0.52).toFixed(1)+'" fill="#754d26"/>'
          +    '<ellipse cx="'+kx+'" cy="'+ky.toFixed(1)+'" rx="'+rx+'" ry="'+ry.toFixed(1)+'" fill="none" stroke="#754d26" stroke-width="1.2"/>'
          +    '<path d="M'+(kx-rx*1.55).toFixed(1)+','+ky.toFixed(1)+' Q'+kx+','+(ky-ry*1.9).toFixed(1)+' '+(kx+rx*1.55).toFixed(1)+','+ky.toFixed(1)+'" fill="none" stroke="#754d26" stroke-width="1.1"/>'
          +  '</g>';
  });

  // ---- gầm bàn ----
  const LIP = NEAR_Y + 15, RAIL = LIP + 8, BOT = 1600, G2 = 9;     // mép bàn, nẹp ngang dưới mép, đáy: kéo sâu xuống cho màn cao hơn 16:9 (#screen cắt phần thừa)
  const mat = L3.mat.filter(p => p[1] > (FAR_Y + NEAR_Y)/2).map(p => p[0]);
  const hx0 = Math.min(...mat) + 4, hx1 = Math.max(...mat) - 4;   // hốc bàn: đúng bề ngang thảm làm việc
  // panel gỗ có gờ: sáng ở cạnh trên–trái, tối ở cạnh dưới–phải (viền cùng tông)
  const panel = (x, y, w, h, fill = 'url(#bdrawer)') => {
    const st = fill === 'url(#bdoorin)' ? '#745332' : '#7e5c3a';
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+fill+'" stroke="'+st+'" stroke-width="2"/>'
      + '<path d="M'+(x+2.5)+','+(y+h-2)+' L'+(x+2.5)+','+(y+2.5)+' L'+(x+w-2)+','+(y+2.5)+'" fill="none" stroke="#e3bd88" stroke-width="2" opacity=".7"/>'
      + '<path d="M'+(x+w-2.5)+','+(y+3)+' L'+(x+w-2.5)+','+(y+h-2.5)+' L'+(x+3)+','+(y+h-2.5)+'" fill="none" stroke="#5e4126" stroke-width="2" opacity=".55"/>';
  };
  const pull = (cx, y, w = 34) => '<rect x="'+(cx - w/2 + 2)+'" y="'+(y + 3)+'" width="'+w+'" height="7" rx="3.5" fill="#00000040"/>'
    + '<rect x="'+(cx - w/2)+'" y="'+y+'" width="'+w+'" height="7" rx="3.5" fill="url(#bbrass)" stroke="#a7863a" stroke-width="1.4"/>';
  const knob = (cx, cy) => '<circle cx="'+(cx + 2)+'" cy="'+(cy + 3)+'" r="5" fill="#00000040"/>'
    + '<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="url(#bbrass)" stroke="#a7863a" stroke-width="1.4"/><circle cx="'+(cx - 1.5)+'" cy="'+(cy - 1.5)+'" r="1.5" fill="#fff6d0"/>';
  let under = '';
  // cột ngăn kéo sát bên trái hốc bàn
  const dw = 132, dx = hx0 - G2 - dw;
  for(let y = RAIL + 2; y < BOT - 64; y += 68){ under += panel(dx, y, dw, 64) + pull(dx + dw/2, y + 16); }   // ngăn cao 64: hai ngăn cũ gộp một
  // tủ cánh: phần còn lại bên trái, chia cánh rộng chừng 190 px, núm lùi vào trong cánh
  const lx0 = xl1 + G2, lx1 = dx - G2, nd = Math.max(1, Math.round((lx1 - lx0) / 190)), dWd = (lx1 - lx0 - G2*(nd - 1)) / nd;
  for(let i = 0; i < nd; i++){
    const x = lx0 + i*(dWd + G2);
    under += panel(x, RAIL + 2, dWd, BOT) + panel(x + 12, RAIL + 14, dWd - 24, BOT, 'url(#bdoorin)') + knob(i % 2 ? x + 26 : x + dWd - 26, RAIL + 42);
  }
  // hốc bàn: tối sâu, thấy hai vách trong chụm vào giữa và vách sau sáng hơn chút
  const hd = 16;   // độ sâu nhìn thấy của vách trong
  under += '<rect x="'+hx0+'" y="'+RAIL+'" width="'+(hx1 - hx0)+'" height="'+(BOT - RAIL)+'" fill="url(#bhole)"/>'
    + '<polygon points="'+hx0+','+RAIL+' '+(hx0 + hd)+','+(RAIL + 8)+' '+(hx0 + hd)+','+BOT+' '+hx0+','+BOT+'" fill="#6e4c2b" opacity=".85"/>'
    + '<polygon points="'+hx1+','+RAIL+' '+(hx1 - hd)+','+(RAIL + 8)+' '+(hx1 - hd)+','+BOT+' '+hx1+','+BOT+'" fill="#4a3420" opacity=".85"/>'
    + '<rect x="'+(hx0 + hd)+'" y="'+(RAIL + 8)+'" width="'+(hx1 - hx0 - 2*hd)+'" height="'+(BOT - RAIL)+'" fill="url(#bholeback)"/>'
    + '<path d="M'+hx0+','+BOT+' L'+hx0+','+RAIL+' L'+hx1+','+RAIL+' L'+hx1+','+BOT+'" fill="none" stroke="#4a3420" stroke-width="2.5"/>';
  // ngăn tủ để ngỏ bên phải: khung, lòng tủ có bóng, một tầng kệ với sách, hộp, lọ
  const ox0 = hx1 + G2, ox1 = xr1 - G2, ow = ox1 - ox0, SH = RAIL + 44;
  const books = [['#c4553f', '#9b4332', 10, 30], ['#5f8fbf', '#4b7197', 8, 27], ['#7aa95c', '#608649', 12, 32], ['#e8b84b', '#b7913b', 9, 25]];
  let shelfItems = '', bx = ox0 + 14;
  books.forEach(([c, st, w, h], k) => {
    const lean = k === 3 ? ' transform="rotate(14 '+(bx + w)+' '+SH+')"' : '';
    shelfItems += '<rect x="'+bx+'" y="'+(SH - h)+'" width="'+w+'" height="'+h+'" rx="1.5" fill="'+c+'" stroke="'+st+'" stroke-width="1.4"'+lean+'/>'
      + '<line x1="'+(bx + 2)+'" y1="'+(SH - h + 6)+'" x2="'+(bx + w - 2)+'" y2="'+(SH - h + 6)+'" stroke="#fff6d8" stroke-width="1.2" opacity=".7"'+lean+'/>';
    bx += w + 1;
  });
  const boxX = ox0 + ow*0.48;
  shelfItems += '<rect x="'+boxX+'" y="'+(SH - 20)+'" width="40" height="20" rx="2" fill="#d8c29a" stroke="#ab997a" stroke-width="1.4"/>'
    + '<rect x="'+(boxX + 12)+'" y="'+(SH - 15)+'" width="16" height="8" fill="#fffdf5" stroke="#c9c8c2" stroke-width="1"/>'
    + '<path d="M'+(ox1 - 30)+','+SH+' L'+(ox1 - 30)+','+(SH - 18)+' Q'+(ox1 - 30)+','+(SH - 24)+' '+(ox1 - 25)+','+(SH - 26)+' L'+(ox1 - 25)+','+(SH - 32)+' L'+(ox1 - 17)+','+(SH - 32)+' L'+(ox1 - 17)+','+(SH - 26)+' Q'+(ox1 - 12)+','+(SH - 24)+' '+(ox1 - 12)+','+(SH - 18)+' L'+(ox1 - 12)+','+SH+' Z" fill="#e6f2f4" stroke="#b6bfc1" stroke-width="1.4"/>'
    + '<rect x="'+(ox1 - 29)+'" y="'+(SH - 12)+'" width="16" height="11" fill="#9fd3e6" opacity=".8"/>';
  under += '<rect x="'+ox0+'" y="'+RAIL+'" width="'+ow+'" height="'+(BOT - RAIL)+'" fill="url(#bopen)" stroke="#6d4d2c" stroke-width="2.5"/>'
    + '<rect x="'+ox0+'" y="'+RAIL+'" width="'+ow+'" height="12" fill="url(#bunder)"/>'
    + shelfItems
    + '<rect x="'+ox0+'" y="'+SH+'" width="'+ow+'" height="7" fill="url(#blip)" stroke="#926f48" stroke-width="1.6"/>'
    + '<rect x="'+ox0+'" y="'+(SH + 7)+'" width="'+ow+'" height="10" fill="url(#bunder)"/>'
    // các tầng kệ trống bên dưới, cách đều, tới tận đáy
    + Array.from({length: Math.floor((BOT - SH) / 74)}, (_, k) => SH + 74*(k + 1)).map(y =>
        '<rect x="'+ox0+'" y="'+y+'" width="'+ow+'" height="7" fill="url(#blip)" stroke="#926f48" stroke-width="1.6"/>'
      + '<rect x="'+ox0+'" y="'+(y + 7)+'" width="'+ow+'" height="10" fill="url(#bunder)"/>').join('');

  return '<svg id="benchsvg" viewBox="0 0 1280 720" overflow="visible">'
    + '<defs>'
    +   '<linearGradient id="btop" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#d8ac77"/><stop offset="100%" stop-color="#b8874f"/></linearGradient>'
    +   '<linearGradient id="blip" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e9c08a"/><stop offset="35%" stop-color="#b98d5b"/><stop offset="100%" stop-color="#7a5430"/></linearGradient>'
    +   '<linearGradient id="bfront" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#8a6238"/><stop offset="100%" stop-color="#5e4126"/></linearGradient>'
    +   '<linearGradient id="bunder" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#1e140a" stop-opacity=".55"/><stop offset="100%" stop-color="#1e140a" stop-opacity="0"/></linearGradient>'
    +   '<linearGradient id="bdrawer" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#b48655"/><stop offset="60%" stop-color="#a0754a"/><stop offset="100%" stop-color="#8a6238"/></linearGradient>'
    +   '<linearGradient id="bdoorin" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#a77b4c"/><stop offset="100%" stop-color="#93693f"/></linearGradient>'
    +   '<linearGradient id="bhole" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#1e140a"/><stop offset="100%" stop-color="#3a2817"/></linearGradient>'
    +   '<linearGradient id="bholeback" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#2a1c0f"/><stop offset="100%" stop-color="#4a3420"/></linearGradient>'
    +   '<linearGradient id="bopen" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#6e4c2b"/><stop offset="100%" stop-color="#8a6238"/></linearGradient>'
    +   '<linearGradient id="bbrass" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#f3d98b"/><stop offset="55%" stop-color="#d4a94a"/><stop offset="100%" stop-color="#9c7426"/></linearGradient>'
    +   '<clipPath id="btopclip"><polygon points="'+top+'"/></clipPath>'
    + '</defs>'
    // gầm bàn: nền khung, các khoang, nẹp ngang ngay dưới mép bàn
    + '<path d="M'+xl1+','+NEAR_Y+' L'+xr1+','+NEAR_Y+' L'+xr1+','+BOT+' L'+xl1+','+BOT+' Z" fill="url(#bfront)"/>'
    + under
    + '<rect x="'+xl1+'" y="'+LIP+'" width="'+(xr1 - xl1)+'" height="'+(RAIL - LIP)+'" fill="#8a6238" stroke="#6d4d2c" stroke-width="2"/>'
    + '<rect x="'+xl1+'" y="'+RAIL+'" width="'+(xr1 - xl1)+'" height="7" fill="url(#bunder)" opacity=".7"/>'
    // mặt bàn: vân gỗ ghép theo phối cảnh
    + '<polygon points="'+top+'" fill="url(#btop)"/>'
    + '<g clip-path="url(#btopclip)">' + grain + '</g>'
    // mép trước bo tròn: dải cạnh dày + đường sáng ngay mép
    + '<path d="M'+xl1+','+NEAR_Y+' L'+xr1+','+NEAR_Y+' L'+xr1+','+LIP+' L'+xl1+','+LIP+' Z" fill="url(#blip)"/>'
    + '<line x1="'+(xl1+2)+'" y1="'+(NEAR_Y+2.5)+'" x2="'+(xr1-2)+'" y2="'+(NEAR_Y+2.5)+'" stroke="#fbe2b8" stroke-width="2" opacity=".85"/>'
    // cạnh phải bàn: thấy chút bề dày
    + '<polygon points="'+xr0+','+FAR_Y+' '+(xr0+3)+','+(FAR_Y+8)+' '+(xr1+4)+','+LIP+' '+xr1+','+LIP+' '+xr1+','+NEAR_Y+'" fill="#7a5430"/>'
    // viền mặt bàn cùng tông gỗ
    + '<g stroke="#94683b" stroke-width="2.4" stroke-linecap="round">'
    +   '<line x1="'+xl0+'" y1="'+FAR_Y+'" x2="'+xr0+'" y2="'+FAR_Y+'"/>'
    +   '<line x1="'+xl0+'" y1="'+FAR_Y+'" x2="'+xl1+'" y2="'+NEAR_Y+'"/>'
    +   '<line x1="'+xr0+'" y1="'+FAR_Y+'" x2="'+xr1+'" y2="'+NEAR_Y+'"/>'
    +   '<line x1="'+xl1+'" y1="'+NEAR_Y+'" x2="'+xr1+'" y2="'+NEAR_Y+'"/>'
    +   '<line x1="'+xl1+'" y1="'+LIP+'" x2="'+(xr1+4)+'" y2="'+LIP+'" stroke-width="3"/>'
    + '</g>'
    + matSVG()
    + '</svg>';
}

function matSVG(){
  const q = L3.mat, c = q.reduce((a, p) => [a[0] + p[0]/4, a[1] + p[1]/4], [0, 0]);
  const pts = k => q.map(p => (p[0] + (c[0] - p[0])*k).toFixed(1) + ',' + (p[1] + (c[1] - p[1])*k*1.6).toFixed(1)).join(' ');
  return '<polygon points="' + pts(0) + '" fill="#5fa9a6" stroke="#4b8683" stroke-width="3" stroke-linejoin="round"/>'
       + '<polygon points="' + pts(0.055) + '" fill="#eef4f0" stroke="#8ec2bf" stroke-width="2" stroke-linejoin="round"/>';
}

/* Quầy đá bồn rửa bên phải (#sinkcountersvg), ghép khít cạnh phải #benchsvg (913,430 -> 976,636) */
function sinkCounterSVG(){
  const xl0 = 915, xr0 = 1700, xl1 = 978, xr1 = 1700;
  const fy = 430, ny = 636, lip = 651, rail = 659, bot = 1600;
  const topPts = `${xl0},${fy} ${xr0},${fy} ${xr1},${ny} ${xl1},${ny}`;
  const dx1 = 986, dw = 136, gap = 8, dx2 = dx1 + dw + gap;
  const door = (x, w, knobX) => ''
    + '<rect x="'+x+'" y="'+(rail+2)+'" width="'+w+'" height="'+bot+'" rx="3" fill="url(#psc-drawer)" stroke="#7d5b3a" stroke-width="2"/>'
    + '<path d="M'+(x+2.5)+','+(rail+300)+' L'+(x+2.5)+','+(rail+4.5)+' L'+(x+w-2)+','+(rail+4.5)+'" fill="none" stroke="#e3bd88" stroke-width="2" opacity=".7"/>'
    + '<rect x="'+(x+11)+'" y="'+(rail+13)+'" width="'+(w-22)+'" height="'+bot+'" rx="3" fill="url(#psc-doorin)" stroke="#735231" stroke-width="2"/>'
    + '<circle cx="'+(knobX+2)+'" cy="'+(rail+43)+'" r="4.5" fill="#00000040"/>'
    + '<circle cx="'+knobX+'" cy="'+(rail+40)+'" r="4.5" fill="url(#psc-brass)" stroke="#a5843a" stroke-width="1.4"/>'
    + '<circle cx="'+(knobX-1.4)+'" cy="'+(rail+38.6)+'" r="1.4" fill="#fff6d0"/>';

  return '<svg id="sinkcountersvg" viewBox="0 0 1280 720" overflow="visible" aria-hidden="true">'
    + '<defs>'
    +   '<linearGradient id="psc-top" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e8eceb"/><stop offset="100%" stop-color="#d2d9db"/></linearGradient>'
    +   '<linearGradient id="psc-lip" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#eef2f3"/><stop offset="40%" stop-color="#bec8cb"/><stop offset="100%" stop-color="#8c999f"/></linearGradient>'
    +   '<linearGradient id="psc-front" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#8a6238"/><stop offset="100%" stop-color="#5e4126"/></linearGradient>'
    +   '<linearGradient id="psc-drawer" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#b48655"/><stop offset="60%" stop-color="#a0754a"/><stop offset="100%" stop-color="#8a6238"/></linearGradient>'
    +   '<linearGradient id="psc-doorin" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#a77b4c"/><stop offset="100%" stop-color="#93693f"/></linearGradient>'
    +   '<linearGradient id="psc-under" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#1e140a" stop-opacity=".55"/><stop offset="100%" stop-color="#1e140a" stop-opacity="0"/></linearGradient>'
    +   '<linearGradient id="psc-brass" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#f3d98b"/><stop offset="55%" stop-color="#d4a94a"/><stop offset="100%" stop-color="#9c7426"/></linearGradient>'
    + '</defs>'
    + '<rect x="'+xl1+'" y="'+ny+'" width="'+(xr1 - xl1)+'" height="'+(bot - ny)+'" fill="url(#psc-front)"/>'
    + door(dx1, dw, dx1 + dw - 24)
    + door(dx2, 220, dx2 + 24)
    + '<rect x="'+xl1+'" y="'+lip+'" width="'+(xr1 - xl1)+'" height="'+(rail - lip)+'" fill="#8a6238" stroke="#6c4c2c" stroke-width="2"/>'
    + '<rect x="'+xl1+'" y="'+rail+'" width="'+(xr1 - xl1)+'" height="7" fill="url(#psc-under)" opacity=".7"/>'
    + '<polygon points="'+topPts+'" fill="url(#psc-top)"/>'
    + '<polygon points="'+xl0+','+fy+' '+(xl0+10)+','+fy+' '+(xl1+12)+','+ny+' '+xl1+','+ny+'" fill="#3b3025" opacity=".08"/>'
    + '<rect x="'+xl0+'" y="'+fy+'" width="'+(xr0 - xl0)+'" height="8" fill="#3b3025" opacity=".06"/>'
    + '<rect x="'+xl1+'" y="'+ny+'" width="'+(xr1 - xl1)+'" height="'+(lip - ny)+'" fill="url(#psc-lip)"/>'
    + '<line x1="'+(xl1+2)+'" y1="'+(ny+2.5)+'" x2="'+xr1+'" y2="'+(ny+2.5)+'" stroke="#ffffff" stroke-width="2" opacity=".75"/>'
    + '<path class="psc-top-edge" d="M'+xr0+','+fy+' L'+xl0+','+fy+' L'+xl1+','+ny+' L'+xr1+','+ny+' M'+xl1+','+lip+' L'+xr1+','+lip+'" fill="none" stroke="#9ca8ad" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
    + '</svg>';
}

/* Tường bên trong quầy pha chế: tường sơn kem, ốp gỗ chân tường liền mạch, bảng ghim gỗ (giữa),
   mảng gạch men sau bồn rửa cạnh bàn bên phải (x = 966..1700), và sàn gỗ bên dưới. Toạ độ khớp .wall (y = 64). */
function wallBgSVG(){
  let ribs = '';
  for(let x = -400; x <= 1680; x += 48)
    ribs += '<line x1="'+x+'" y1="-360" x2="'+x+'" y2="278" stroke="#8a6238" stroke-width="1" opacity=".055"/>';
  let planks = '';
  for(let x = -408; x <= 1680; x += 36){
    planks += '<line x1="'+x+'" y1="279" x2="'+x+'" y2="366" stroke="#6e4c2b" stroke-width="1.3" opacity=".28"/>'
            + '<line x1="'+(x+1.5)+'" y1="279" x2="'+(x+1.5)+'" y2="366" stroke="#f7ddb0" stroke-width="1" opacity=".24"/>';
  }
  let tiles = '';
  for(let x = 982; x <= 1690; x += 17)
    tiles += '<line x1="'+x+'" y1="268" x2="'+x+'" y2="366" stroke="#8ca3a8" stroke-width="1" opacity=".38"/>';
  for(let y = 285; y < 366; y += 17)
    tiles += '<line x1="966" y1="'+y+'" x2="1700" y2="'+y+'" stroke="#8ca3a8" stroke-width="1" opacity=".38"/>';
  const corkDots = [
    [548,128,1.5],[572,140,1.2],[602,126,1.6],[638,136,1.3],[674,128,1.5],[706,138,1.2],
    [556,174,1.3],[592,188,1.6],[628,176,1.2],[662,190,1.5],[698,174,1.3],[718,196,1.5],
    [546,220,1.4],[584,230,1.2],[622,222,1.6],[658,232,1.3],[692,220,1.5],[716,232,1.2]
  ].map(([cx,cy,r]) => '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#8a6238" opacity=".25"/>').join('');
  const floorLines = [420, 480, 548, 624, 710, 806]
    .map(y => '<line x1="-420" y1="'+y+'" x2="1700" y2="'+y+'" stroke="#6e4c2b" stroke-width="1.4" opacity=".16"/>').join('');
  return '<svg class="wall-bg" viewBox="0 0 1280 720" overflow="visible" aria-hidden="true">'
    + '<defs>'
    +   '<linearGradient id="wbg-plaster" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#f5edd9"/><stop offset="65%" stop-color="#ede1c7"/><stop offset="100%" stop-color="#e5d6b8"/></linearGradient>'
    +   '<linearGradient id="wbg-wainscot" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#d5ad79"/><stop offset="55%" stop-color="#c49660"/><stop offset="100%" stop-color="#b2824c"/></linearGradient>'
    +   '<linearGradient id="wbg-rail" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e6c08a"/><stop offset="55%" stop-color="#b88953"/><stop offset="100%" stop-color="#8a6238"/></linearGradient>'
    +   '<linearGradient id="wbg-floor" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#cbb693"/><stop offset="100%" stop-color="#b59d78"/></linearGradient>'
    +   '<linearGradient id="wbg-tile" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#f5f3ea"/><stop offset="100%" stop-color="#e4eceb"/></linearGradient>'
    +   '<linearGradient id="wbg-depth" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#3b3025" stop-opacity="0"/><stop offset="100%" stop-color="#3b3025" stop-opacity=".1"/></linearGradient>'
    + '</defs>'
    // nền tường thạch cao ấm + vân dọc rất nhẹ
    + '<rect x="-420" y="-360" width="2120" height="726" fill="url(#wbg-plaster)"/>'
    + ribs
    // chân tường ốp gỗ + nẹp phào ngang
    + '<rect x="-420" y="278" width="2120" height="88" fill="url(#wbg-wainscot)"/>'
    + planks
    + '<rect x="-420" y="344" width="2120" height="22" fill="url(#wbg-depth)"/>'
    + '<line x1="-420" y1="366" x2="1700" y2="366" stroke="#946c42" stroke-width="2" opacity=".45"/>'
    // phào gỗ chạy ngang ở y = 268..279
    + '<rect x="-420" y="279" width="2120" height="7" fill="#3b3025" opacity=".12"/>'
    + '<rect x="-420" y="268" width="2120" height="11" fill="url(#wbg-rail)" stroke="#916c42" stroke-width="2.2"/>'
    + '<line x1="-420" y1="270" x2="1700" y2="270" stroke="#fbe3b8" stroke-width="1.5" opacity=".75"/>'
    // mảng gạch men sau bồn rửa cạnh bàn bên phải (mép trên bằng đúng phào gỗ y = 268)
    + '<rect x="966" y="268" width="734" height="98" rx="2" fill="url(#wbg-tile)" stroke="#b4baba" stroke-width="2"/>'
    + tiles
    + '<rect x="965" y="268" width="735" height="5" rx="1.5" fill="#dfe8ea" stroke="#b0b7b9" stroke-width="1.6"/>'
    // bảng ghim gỗ giữa tường (Vùng B: chỗ ghim Giấy nhớ)
    + '<rect x="529" y="112" width="212" height="144" rx="5" fill="#3b3025" opacity=".16"/>'
    + '<rect x="526" y="108" width="212" height="144" rx="5" fill="#b88852" stroke="#916b41" stroke-width="2.2"/>'
    + '<rect x="534" y="116" width="196" height="128" rx="2" fill="#d9b98a" stroke="#b69b74" stroke-width="1.4"/>'
    + corkDots
    + '<g opacity=".55">'
    +   '<rect x="702" y="124" width="22" height="22" rx="1.5" fill="#fff7d4" stroke="#d6cfb2" stroke-width="1" transform="rotate(4 713 135)"/>'
    +   '<circle cx="713" cy="126" r="2" fill="#d9634f" stroke="#ab4e3e" stroke-width=".8"/>'
    +   '<rect x="542" y="218" width="24" height="18" rx="1.5" fill="#eef4f0" stroke="#c8cdca" stroke-width="1" transform="rotate(-3 554 227)"/>'
    +   '<circle cx="554" cy="220" r="2" fill="#6f9ec9" stroke="#587d9f" stroke-width=".8"/>'
    + '</g>'
    // sàn nhà & len chân tường phía dưới
    + '<rect x="-420" y="366" width="2120" height="584" fill="url(#wbg-floor)"/>'
    + floorLines
    + '<rect x="-420" y="366" width="2120" height="16" fill="#8a6238" stroke="#6d4d2c" stroke-width="2"/>'
    + '</svg>';
}

/* Cảnh hành lang văn phòng bên ngoài cửa sổ quầy giao hàng (296×234): hành lang kín gọn sạch (không ghế chờ, không cửa sổ trời) —
   bên trái đặt chậu trầu bà lá xẻ trồng trong nhà trên kệ gỗ thấp; bên phải treo duy nhất một bảng task công việc. */
function counterWindowOutSVG(){
  const seams = [24, 54, 84, 114, 152, 188, 224, 258, 286]
    .map(x => '<line x1="'+x+'" y1="154" x2="'+x+'" y2="195" stroke="#a89f8d" stroke-width="1.1" opacity=".22"/>').join('');
  // mạch gạch lát hành lang hội tụ nhẹ về tâm xa (148, 115)
  const tileJoints = [34, 82, 132, 184, 236, 286].map(bx => {
    const tx = 148 + (bx - 148) * (203 - 115) / (234 - 115);
    return '<line x1="'+tx.toFixed(1)+'" y1="203" x2="'+bx+'" y2="234" stroke="#a89f8d" stroke-width="1.2" opacity=".28"/>';
  }).join('');
  return '<svg class="win-out-svg" viewBox="0 0 296 234" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'
    + '<defs>'
    +   '<linearGradient id="wo-ceil" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e5dfd2"/><stop offset="100%" stop-color="#d5cebe"/></linearGradient>'
    +   '<linearGradient id="wo-wall" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e5e8df"/><stop offset="100%" stop-color="#d9dfd3"/></linearGradient>'
    +   '<linearGradient id="wo-dado" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#d3cbb9"/><stop offset="100%" stop-color="#c4ba9f"/></linearGradient>'
    +   '<linearGradient id="wo-floor" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#d8cebc"/><stop offset="100%" stop-color="#c6baa3"/></linearGradient>'
    +   '<linearGradient id="wo-ceramic" x1="0" y1="0" x2="1" y2="0">'
    +     '<stop offset="0%" stop-color="#f6f0e2"/><stop offset="55%" stop-color="#ebe1cb"/><stop offset="100%" stop-color="#d9cbb0"/></linearGradient>'
    +   '<linearGradient id="wo-pot" x1="0" y1="0" x2="1" y2="0">'
    +     '<stop offset="0%" stop-color="#d48661"/><stop offset="55%" stop-color="#b86845"/><stop offset="100%" stop-color="#964f33"/></linearGradient>'
    + '</defs>'
    + '<g class="counter-art">'
    // tường hành lang & trần
    + '<rect x="0" y="20" width="296" height="184" fill="url(#wo-wall)"/>'
    + '<rect x="0" y="0" width="296" height="22" fill="url(#wo-ceil)"/>'
    + '<rect x="-2" y="20" width="300" height="5" fill="#c7beaa" stroke="#9d9686" stroke-width="1.6"/>'
    // đèn trần hành lang + quầng sáng ấm dịu
    + '<ellipse cx="148" cy="46" rx="58" ry="30" fill="#fff7dc" opacity=".28"/>'
    + '<rect x="132" y="3" width="32" height="5" rx="2" fill="#8a6238" stroke="#6d4d2c" stroke-width="1.5"/>'
    + '<path d="M135,8 Q148,19 161,8 Z" fill="#fffaf0" stroke="#c9c6be" stroke-width="1.5"/>'
    // phần ốp chân tường hành lang + phào ngang + len chân tường
    + '<rect x="0" y="152" width="296" height="44" fill="url(#wo-dado)"/>'
    + seams
    + '<rect x="-2" y="148" width="300" height="6" fill="#c2b69c" stroke="#99907b" stroke-width="1.5"/>'
    + '<rect x="-2" y="195" width="300" height="9" fill="#9c7b56" stroke="#7b6144" stroke-width="1.6"/>'
    // duy nhất một bảng task công việc (3 cột thẻ việc) bên phải hành lang
    + '<g>'
    +   '<rect x="202" y="50" width="80" height="74" rx="3" fill="#3b3025" opacity=".12"/>'
    +   '<rect x="200" y="48" width="80" height="74" rx="3" fill="#b68c5c" stroke="#906f49" stroke-width="1.6"/>'
    +   '<rect x="205" y="53" width="70" height="64" rx="1.5" fill="#ede4ce" stroke="#8a6238" stroke-width="1"/>'
    +   '<rect x="208" y="56" width="64" height="7" rx="1" fill="#dcd1b6"/>'
    +   '<line x1="212" y1="59.5" x2="230" y2="59.5" stroke="#a89f8d" stroke-width="1.4" opacity=".6"/>'
    +   '<line x1="234" y1="59.5" x2="250" y2="59.5" stroke="#a89f8d" stroke-width="1.4" opacity=".45"/>'
    +   '<line x1="229" y1="65" x2="229" y2="114" stroke="#c4b89b" stroke-width="1" stroke-dasharray="2 2"/>'
    +   '<line x1="251" y1="65" x2="251" y2="114" stroke="#c4b89b" stroke-width="1" stroke-dasharray="2 2"/>'
    +   '<rect x="209" y="67" width="18" height="16" rx="1" fill="#f7e7b4" stroke="#cfc297" stroke-width=".9"/>'
    +   '<line x1="212" y1="73" x2="224" y2="73" stroke="#a89f8d" stroke-width="1.1" opacity=".65"/>'
    +   '<line x1="212" y1="77" x2="221" y2="77" stroke="#a89f8d" stroke-width="1" opacity=".45"/>'
    +   '<circle cx="218" cy="67" r="1.8" fill="#d9634f" stroke="#ab4e3e" stroke-width=".7"/>'
    +   '<rect x="209" y="87" width="18" height="17" rx="1" fill="#fffdf5" stroke="#d6d5ce" stroke-width=".9"/>'
    +   '<line x1="212" y1="93" x2="224" y2="93" stroke="#a89f8d" stroke-width="1.1" opacity=".6"/>'
    +   '<line x1="212" y1="97" x2="222" y2="97" stroke="#a89f8d" stroke-width="1" opacity=".4"/>'
    +   '<circle cx="218" cy="87" r="1.8" fill="#e8b84b" stroke="#b7913b" stroke-width=".7"/>'
    +   '<rect x="231" y="68" width="18" height="19" rx="1" fill="#dbe8ea" stroke="#b8c3c5" stroke-width=".9"/>'
    +   '<line x1="234" y1="74" x2="246" y2="74" stroke="#6f9ec9" stroke-width="1.2" opacity=".7"/>'
    +   '<line x1="234" y1="78" x2="244" y2="78" stroke="#a89f8d" stroke-width="1" opacity=".45"/>'
    +   '<line x1="234" y1="82" x2="245" y2="82" stroke="#a89f8d" stroke-width="1" opacity=".4"/>'
    +   '<circle cx="240" cy="68" r="1.8" fill="#6f9ec9" stroke="#587d9f" stroke-width=".7"/>'
    +   '<rect x="231" y="91" width="18" height="15" rx="1" fill="#fffdf5" stroke="#d6d5ce" stroke-width=".9"/>'
    +   '<line x1="234" y1="97" x2="246" y2="97" stroke="#a89f8d" stroke-width="1.1" opacity=".55"/>'
    +   '<circle cx="240" cy="91" r="1.8" fill="#d9634f" stroke="#ab4e3e" stroke-width=".7"/>'
    +   '<rect x="253" y="67" width="18" height="16" rx="1" fill="#d8ecd0" stroke="#b5c6af" stroke-width=".9"/>'
    +   '<path d="M256,75 L258.5,77.5 L264,72" fill="none" stroke="#5b8c47" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
    +   '<circle cx="262" cy="67" r="1.8" fill="#7aa95c" stroke="#608649" stroke-width=".7"/>'
    +   '<rect x="253" y="88" width="18" height="15" rx="1" fill="#fffdf5" stroke="#d6d5ce" stroke-width=".9"/>'
    +   '<path d="M256,95.5 L258.5,98 L264,92.5" fill="none" stroke="#5b8c47" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'
    +   '<circle cx="262" cy="88" r="1.8" fill="#e8b84b" stroke="#b7913b" stroke-width=".7"/>'
    + '</g>'
    // nền gạch lát hành lang
    + '<rect x="-2" y="203" width="300" height="33" fill="url(#wo-floor)" stroke="#9c9381" stroke-width="1.6"/>'
    + '<line x1="-2" y1="218" x2="298" y2="218" stroke="#a89f8d" stroke-width="1.2" opacity=".32"/>'
    + tileJoints
    // chậu cây trầu bà lá xẻ (Monstera) chậu cao đặt sàn phía trước cành cây (bỏ ghế đẩu)
    + '<ellipse cx="55" cy="209.5" rx="22" ry="3" fill="#5e5140" opacity=".22"/>'
    // cuống lá xanh mảnh vươn từ sau miệng chậu cao
    + '<path d="M50,160 Q41,131 28,116 M53.5,160 Q46,119 40,86 M56.5,160 Q60,116 68,84 M60,160 Q72,132 86,118 M55,158 Q54,132 54,114" fill="none" stroke="#4d7a44" stroke-width="2.8" stroke-linecap="round"/>'
    // các lá trầu bà xẻ thuỳ xếp lớp tự nhiên
    + '<g>'
    +   '<path d="M44,104 C31,105 21,98 18,89 L30,89 L18,84 C18,75 24,69 31,66 L36,77 L34,64 C42,61 52,65 56,74 L46,81 L58,79 C60,90 54,102 44,104 Z" fill="#467342" stroke="#375b34" stroke-width="1.6" stroke-linejoin="round"/>'
    +   '<path d="M62,104 C54,99 50,89 53,79 L64,83 L55,73 C59,64 69,60 77,63 L72,76 L81,66 C88,70 91,78 90,87 L78,87 L89,92 C85,101 73,107 62,104 Z" fill="#467342" stroke="#375b34" stroke-width="1.6" stroke-linejoin="round"/>'
    +   '<path d="M43,120 C42,109 32,102 22,105 L28,116 L17,111 C11,118 11,129 17,136 L27,128 L19,140 C27,147 38,146 44,137 L34,130 L45,132 C46,127 45,123 43,120 Z" fill="#609654" stroke="#4c7742" stroke-width="1.6" stroke-linejoin="round"/>'
    +   '<path d="M66,118 C67,108 77,101 87,104 L81,115 L92,110 C98,117 98,128 92,135 L82,127 L90,139 C82,146 71,145 65,136 L75,129 L64,131 C63,126 64,122 66,118 Z" fill="#609654" stroke="#4c7742" stroke-width="1.6" stroke-linejoin="round"/>'
    +   '<path d="M54,104 C43,104 35,112 35,122 L46,122 L35,128 C37,138 45,144 54,146 C64,144 72,138 74,128 L63,122 L74,122 C74,112 66,104 54,104 Z" fill="#7cb267" stroke="#628d51" stroke-width="1.6" stroke-linejoin="round"/>'
    // gân lá sáng nhẹ giúp nhận diện rõ phiến lá trầu bà
    +   '<path d="M44,101 Q38,85 38,71 M63,101 Q69,85 73,70 M41,122 Q29,122 18,126 M68,120 Q80,120 91,124 M54,112 L54,139 M48,120 L54,124 L60,120 M47,131 L54,134 L61,131" fill="none" stroke="#b5de9c" stroke-width="1.2" stroke-linecap="round" opacity=".62"/>'
    + '</g>'
    // chậu gốm kem cao đặt phía trước che gốc cành cây
    + '<path d="M31.5,153 Q55,150.5 78.5,153 L74.5,209 Q55,212 35.5,209 Z" fill="url(#wo-ceramic)" stroke="#bab2a0" stroke-width="1.8" stroke-linejoin="round"/>'
    + '<path d="M65,152.5 L78.5,153 L74.5,209 L63,210.5 Z" fill="#dfd5bf" opacity=".48"/>'
    + '<path d="M30,151.5 Q55,149.2 80,151.5 L79.2,157.2 Q55,155 30.8,157.2 Z" fill="#f5eee0" stroke="#bab2a0" stroke-width="1.7" stroke-linejoin="round"/>'
    + '</g></svg>';
}

/* Khung cửa sổ giao hàng nhìn từ trong quầy (nằm TRÊN nhân vật): hốc tường tạo chiều sâu, cửa kính trượt mở lên,
   biển treo "QUẦY GIAO HÀNG", bệ gỗ nhô ra có chuông gọi phục vụ nhỏ bên phải. */
function counterWindowFrameSVG(){
  return '<svg class="win-frame-svg" viewBox="0 0 340 310" overflow="visible" aria-hidden="true">'
    + '<defs>'
    +   '<linearGradient id="wf-woodV" x1="0" y1="0" x2="1" y2="0">'
    +     '<stop offset="0%" stop-color="#d5a76e"/><stop offset="50%" stop-color="#be8d55"/><stop offset="100%" stop-color="#a87a48"/></linearGradient>'
    +   '<linearGradient id="wf-woodH" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e1b881"/><stop offset="55%" stop-color="#bf8f57"/><stop offset="100%" stop-color="#9c6e3d"/></linearGradient>'
    +   '<linearGradient id="wf-sill" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#e7c18c"/><stop offset="100%" stop-color="#d1a166"/></linearGradient>'
    +   '<linearGradient id="wf-sillfront" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#ad7e4b"/><stop offset="100%" stop-color="#845c33"/></linearGradient>'
    +   '<linearGradient id="wf-brass" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#f5dc88"/><stop offset="55%" stop-color="#d4a94a"/><stop offset="100%" stop-color="#9e7424"/></linearGradient>'
    + '</defs>'
    + '<g class="counter-art">'
    // bóng đổ nhẹ của khung lên tường
    + '<path d="M11,46 H335 V294 H11 Z M25,60 V290 H321 V60 Z" fill="#3b3025" fill-rule="evenodd" opacity=".16"/>'
    // má hốc tường (chiều sâu ngăn cách trong quầy và hành lang) + rãnh trượt kính
    + '<rect x="22" y="56" width="8" height="230" fill="#8f6539" stroke="#71502d" stroke-width="1.6"/>'
    + '<line x1="26" y1="58" x2="26" y2="284" stroke="#75502c" stroke-width="1.6"/>'
    + '<rect x="310" y="56" width="8" height="230" fill="#ba8b56" stroke="#936e44" stroke-width="1.6"/>'
    + '<line x1="314" y1="58" x2="314" y2="284" stroke="#6e4c2b" stroke-width="1.6"/>'
    + '<rect x="22" y="56" width="296" height="7" fill="#3b3025" opacity=".3"/>'
    // cánh cửa kính đẩy lên cao (ở y = 56..87 → trên đầu mọi nhân vật)
    + '<rect x="28" y="56" width="284" height="24" fill="#d9eef3" fill-opacity=".22"/>'
    + '<path d="M46,77 L62,59 M56,77 L67,64 M206,77 L222,59 M216,77 L227,64" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".55"/>'
    + '<rect x="167" y="56" width="6" height="24" fill="#b88953" stroke="#916c42" stroke-width="1.6"/>'
    + '<rect x="24" y="78" width="292" height="9" rx="1.5" fill="url(#wf-woodH)" stroke="#977145" stroke-width="2"/>'
    + '<line x1="27" y1="80" x2="313" y2="80" stroke="#fbe3b8" stroke-width="1.2" opacity=".75"/>'
    + '<rect x="156" y="80" width="28" height="5" rx="2.5" fill="url(#wf-brass)" stroke="#a7863a" stroke-width="1.4"/>'
    // khung gỗ ngoài (rỗng giữa bằng evenodd) + đường ghép góc
    + '<path d="M8,42 H332 V290 H8 Z M22,56 V286 H318 V56 Z" fill="url(#wf-woodV)" fill-rule="evenodd" stroke="#966f43" stroke-width="2.6" stroke-linejoin="round"/>'
    + '<path d="M8,42 L22,56 M332,42 L318,56" stroke="#8c6138" stroke-width="1.8" opacity=".45"/>'
    + '<path d="M21,285 V55 H319" fill="none" stroke="#fbe3b8" stroke-width="1.3" opacity=".55"/>'
    // phào đỉnh khung
    + '<rect x="2" y="37" width="336" height="10" rx="2" fill="url(#wf-woodH)" stroke="#977145" stroke-width="2.4"/>'
    + '<line x1="5" y1="39.5" x2="335" y2="39.5" stroke="#fbe3b8" stroke-width="1.3" opacity=".8"/>'
    // biển treo "QUẦY GIAO HÀNG"
    + '<line x1="112" y1="0" x2="112" y2="10" stroke="#7a5632" stroke-width="2.5" stroke-linecap="round"/>'
    + '<line x1="228" y1="0" x2="228" y2="10" stroke="#7a5632" stroke-width="2.5" stroke-linecap="round"/>'
    + '<rect x="76" y="8" width="188" height="28" rx="5" fill="#b88852" stroke="#916b41" stroke-width="2.2"/>'
    + '<rect x="81" y="12" width="178" height="20" rx="3" fill="#fffdf5" stroke="#c9bca3" stroke-width="1.2"/>'
    + '<text x="170" y="26.5" text-anchor="middle" font-family="Itim, Patrick Hand, sans-serif" font-size="13.5" font-weight="bold" fill="#634729" letter-spacing="0.5" opacity="0.94">SERVICE COUNTER</text>'
    // bệ cửa sổ nhô ra thành gờ giao dịch + bóng đổ xuống mặt bàn
    + '<rect x="6" y="301" width="328" height="8" rx="3" fill="#3b3025" opacity=".18"/>'
    + '<rect x="4" y="291" width="332" height="11" rx="2" fill="url(#wf-sillfront)" stroke="#684928" stroke-width="2.4"/>'
    + '<path d="M2,285 H338 L336,292 H4 Z" fill="url(#wf-sill)" stroke="#a57f51" stroke-width="2.4" stroke-linejoin="round"/>'
    + '<line x1="5" y1="286.5" x2="335" y2="286.5" stroke="#fbe3b8" stroke-width="1.4" opacity=".85"/>'
    // chuông bàn nhỏ ở góc phải bệ cửa sổ
    + '<rect x="304" y="281" width="22" height="4" rx="1.5" fill="#6e4c2b" stroke="#573c22" stroke-width="1.5"/>'
    + '<path d="M306,281 Q306,269 315,269 Q324,269 324,281 Z" fill="url(#wf-brass)" stroke="#a7863a" stroke-width="1.6"/>'
    + '<line x1="315" y1="269" x2="315" y2="266" stroke="#856019" stroke-width="1.8" stroke-linecap="round"/>'
    + '<circle cx="315" cy="265" r="2" fill="url(#wf-brass)" stroke="#a7863a" stroke-width="1.3"/>'
    + '<path d="M310,275 Q311,272 314,271" fill="none" stroke="#fffdf5" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>'
    + '</g></svg>';
}

/* Bồn rửa phối cảnh ở bên phải cạnh bàn (đặt trên quầy đá #sinkcountersvg):
   chỉ giữ nét viền ngoài (#3b3025), bên trong tách lớp bằng mảng màu phẳng không viền, 1 vòi cổ ngỗng thường, chai xà phòng và tia nước bắn khi đổ bỏ (--splash). */
function sinkSVG(){
  return '<svg id="sinksvg" class="sink-svg" viewBox="0 0 316 222" width="316" height="222" aria-hidden="true">'
    + '<defs>'
    +   '<linearGradient id="ss-deck" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#edf3f5"/><stop offset="100%" stop-color="#d2dde1"/></linearGradient>'
    +   '<linearGradient id="ss-apron" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#aab9c0"/><stop offset="100%" stop-color="#84969f"/></linearGradient>'
    +   '<linearGradient id="ss-back" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#899ea8"/><stop offset="100%" stop-color="#a5b7c0"/></linearGradient>'
    +   '<linearGradient id="ss-floor" x1="0" y1="0" x2="0" y2="1">'
    +     '<stop offset="0%" stop-color="#b9c8cf"/><stop offset="100%" stop-color="#d8e2e6"/></linearGradient>'
    +   '<linearGradient id="ss-chrome" x1="0" y1="0" x2="1" y2="0">'
    +     '<stop offset="0%" stop-color="#f2f6f8"/><stop offset="55%" stop-color="#b7c4cb"/><stop offset="100%" stop-color="#7f8f97"/></linearGradient>'
    +   '<linearGradient id="ss-soap" x1="0" y1="0" x2="1" y2="0">'
    +     '<stop offset="0%" stop-color="#9dd4c9"/><stop offset="100%" stop-color="#6faea2"/></linearGradient>'
    + '</defs>'
    // bóng đổ nhẹ xuống mặt đá bên dưới mép bồn
    + '<polygon points="46,184 309,184 313,195 50,195" fill="#3b3025" opacity=".16"/>'
    // LỚP 1: CHỈ VẼ VIỀN NGOÀI TỔNG THỂ (#3b3025)
    + '<path d="M8,61 Q8,59 11,59 H236 Q239,59 240,62 L308,180 V188 Q308,191 304,191 H50 Q47,191 46,188 V180 L8,66 Z" fill="url(#ss-deck)" stroke="#3b3025" stroke-width="5.6" stroke-linejoin="round"/>'
    // chai xà phòng (outer stroke)
    + '<rect x="18" y="45" width="22" height="24" rx="5" fill="url(#ss-soap)" stroke="#3b3025" stroke-width="4.6"/>'
    + '<rect x="25" y="39" width="8" height="7" rx="1.5" fill="#d4dee3" stroke="#3b3025" stroke-width="4.6"/>'
    + '<path d="M29,39 V33 H41" fill="none" stroke="#3b3025" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>'
    // vòi đơn cổ ngỗng thường (outer stroke — không tay vặn nóng/lạnh)
    + '<rect x="112" y="55" width="22" height="10" rx="3" fill="#9fb0b8" stroke="#3b3025" stroke-width="4.8"/>'
    + '<path d="M123,58 L123,29 Q123,13 139,15 Q153,17 153,33 L153,42" fill="none" stroke="#3b3025" stroke-width="11.2" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<rect x="148" y="40" width="10" height="6" rx="2" fill="#9fb0b8" stroke="#3b3025" stroke-width="4.4"/>'
    // LỚP 2: TOÀN BỘ MẢNG MÀU BÊN TRONG KHÔNG VIỀN TỐI
    + '<polygon points="8,59 238,59 240,66 10,66" fill="#f3f7f8"/>'
    + '<polygon points="10,66 240,66 308,180 46,180" fill="url(#ss-deck)"/>'
    + '<path d="M46,180 H308 V188 Q308,191 304,191 H50 Q46,191 46,188 Z" fill="url(#ss-apron)"/>'
    + '<line x1="51" y1="182" x2="303" y2="182" stroke="#ffffff" stroke-width="1.6" opacity=".72"/>'
    // lòng chậu inox lõm xuống theo phối cảnh 37° (converge về điểm tụ bàn, 0 nét viền tối)
    + '<polygon points="28,75 224,75 220,97 34,97" fill="url(#ss-back)"/>'
    + '<polygon points="28,75 34,97 62,167 56,167" fill="#7c919c"/>'
    + '<polygon points="224,75 220,97 272,167 282,167" fill="#a9bbc4"/>'
    + '<polygon points="34,97 220,97 272,167 62,167" fill="url(#ss-floor)"/>'
    + '<line x1="72" y1="160" x2="108" y2="160" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>'
    // lỗ thoát nước phối cảnh (không viền tối)
    + '<ellipse cx="152" cy="132" rx="16" ry="7" fill="#82949d"/>'
    + '<ellipse cx="152" cy="132.4" rx="11" ry="4.5" fill="#4f5d64"/>'
    + '<line x1="141" y1="132.4" x2="163" y2="132.4" stroke="#b8c6cd" stroke-width="1.5" opacity=".88"/>'
    + '<line x1="152" y1="127.9" x2="152" y2="136.9" stroke="#b8c6cd" stroke-width="1.5" opacity=".88"/>'
    // chai xà phòng góc sau trái
    + '<rect x="25" y="39" width="8" height="7" rx="1.5" fill="#d4dee3"/>'
    + '<path d="M29,39 V33 H41" fill="none" stroke="#c3cfd5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<rect x="18" y="45" width="22" height="24" rx="5" fill="url(#ss-soap)"/>'
    + '<rect x="22" y="53" width="14" height="8" rx="1.5" fill="#fffdf5" opacity=".92"/>'
    // vòi cổ ngỗng đơn
    + '<rect x="112" y="55" width="22" height="10" rx="3" fill="url(#ss-chrome)"/>'
    + '<path d="M123,58 L123,29 Q123,13 139,15 Q153,17 153,33 L153,42" fill="none" stroke="url(#ss-chrome)" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<path d="M121,54 L121,29 Q121,17 134,16" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity=".78"/>'
    + '<rect x="148" y="40" width="10" height="6" rx="2" fill="#9fb0b8"/>'
    // tia nước bắn lên khi đổ bỏ (--splash)
    + '<g style="opacity:var(--splash,0)">'
    +   '<path d="M142,124 Q133,108 124,102" stroke="#6f9ec9" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>'
    +   '<path d="M152,121 Q152,102 152,93" stroke="#6f9ec9" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>'
    +   '<path d="M162,124 Q171,108 180,102" stroke="#6f9ec9" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>'
    +   '<circle cx="122" cy="99" r="3.6" fill="#6f9ec9" fill-opacity=".8"/>'
    +   '<circle cx="152" cy="89" r="4" fill="#6f9ec9" fill-opacity=".8"/>'
    +   '<circle cx="182" cy="99" r="3.6" fill="#6f9ec9" fill-opacity=".8"/>'
    +   '<circle cx="136" cy="94" r="2.6" fill="#6f9ec9" fill-opacity=".7"/>'
    +   '<circle cx="168" cy="94" r="2.6" fill="#6f9ec9" fill-opacity=".7"/>'
    +   '<circle cx="152" cy="106" r="2.2" fill="#ffffff" fill-opacity=".85"/>'
    + '</g>'
    + '</svg>';
}


/* bồn rửa của chế độ cốc to: nhìn từ trên xuống, hơi nghiêng (thấy dải thành sau của lòng chậu, thân vòi đứng).
   Cùng bảng màu, nét mực và tia nước --splash với sinkSVG; id sinksvg để dumpBeaker / dumpPhase bắn nước như cũ. */
function sinkTopSVG(){
  const ink = '#3b3025';
  // giọt / vệt nước bắn ra quanh lỗ thoát (184,96) khi đổ bỏ
  const splash = [[-34, -16], [-40, 8], [-20, -30], [26, -28], [40, -10], [36, 14], [-6, -36], [10, 26]].map(([dx, dy], k) =>
    '<path d="M' + (184 + dx*.45) + ',' + (96 + dy*.45) + ' L' + (184 + dx) + ',' + (96 + dy) + '" stroke="#6f9ec9" stroke-width="3" stroke-linecap="round" opacity=".8"/>'
    + '<circle cx="' + (184 + dx*1.18) + '" cy="' + (96 + dy*1.18) + '" r="' + (k % 3 ? 2.6 : 3.4) + '" fill="#6f9ec9" fill-opacity=".85"/>').join('');
  return '<svg id="sinksvg" class="sink-svg sink-top" viewBox="0 0 340 150" width="340" height="150" aria-hidden="true">'
    + '<defs>'
    +   '<linearGradient id="st-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f6f8"/><stop offset="1" stop-color="#cdd8dd"/></linearGradient>'
    +   '<linearGradient id="st-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f949e"/><stop offset="1" stop-color="#a3b5be"/></linearGradient>'
    +   '<radialGradient id="st-floor" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="#e3ebee"/><stop offset="1" stop-color="#b6c5cc"/></radialGradient>'
    +   '<linearGradient id="st-chrome" gradientUnits="userSpaceOnUse" x1="179" y1="0" x2="189" y2="0"><stop offset="0" stop-color="#f2f6f8"/><stop offset=".55" stop-color="#b7c4cb"/><stop offset="1" stop-color="#7f8f97"/></linearGradient>'
    +   '<linearGradient id="st-soap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9dd4c9"/><stop offset="1" stop-color="#6faea2"/></linearGradient>'
    +   '<clipPath id="st-bowl"><rect x="58" y="38" width="252" height="98" rx="16"/></clipPath>'
    + '</defs>'
    // khối chậu inox gắn vào mặt quầy: gờ sau rộng để vòi và xà phòng
    + '<rect x="40" y="6" width="288" height="140" rx="18" fill="url(#st-rim)" stroke="' + ink + '" stroke-width="5"/>'
    + '<path d="M50,13 L318,13" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>'
    // lòng chậu: dải thành sau (thấy được vì hơi nghiêng), hai thành bên hẹp, đáy sáng dần ra giữa
    + '<g clip-path="url(#st-bowl)">'
    +   '<rect x="58" y="38" width="252" height="98" fill="url(#st-floor)"/>'
    +   '<path d="M58,38 L310,38 L310,58 Q296,56 292,60 L76,60 Q72,56 58,58 Z" fill="url(#st-back)"/>'
    +   '<path d="M58,58 Q72,56 76,60 L72,136 L58,136 Z" fill="#8fa3ad" opacity=".75"/>'
    +   '<path d="M310,58 Q296,56 292,60 L296,136 L310,136 Z" fill="#c3d0d6" opacity=".85"/>'
    +   '<path d="M92,124 L140,124" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>'
    +   '<path d="M232,76 Q262,78 276,96" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>'
    + '</g>'
    + '<rect x="58" y="38" width="252" height="98" rx="16" fill="none" stroke="#8fa3ad" stroke-width="3"/>'
    // lỗ thoát nước giữa đáy chậu
    + '<ellipse cx="184" cy="96" rx="15" ry="12" fill="#82949d" stroke="#6b7c85" stroke-width="2"/>'
    + '<ellipse cx="184" cy="96" rx="10" ry="8" fill="#4f5d64"/>'
    + '<path d="M174,96 L194,96 M184,88 L184,104 M177,90.5 L191,101.5 M191,90.5 L177,101.5" stroke="#b8c6cd" stroke-width="1.5" opacity=".85"/>'
    // chai xà phòng trên gờ sau, nhìn từ trên: thân, cổ bơm, vòi bơm
    + '<rect x="58" y="10" width="26" height="22" rx="6" fill="url(#st-soap)" stroke="#5b968a" stroke-width="2.5"/>'
    + '<rect x="63" y="15" width="16" height="9" rx="1.5" fill="#fffdf5" opacity=".9"/>'
    + '<path d="M76,12 L88,12" stroke="#9aa9b0" stroke-width="5" stroke-linecap="round"/><path d="M76,12 L88,12" stroke="#d4dee3" stroke-width="2" stroke-linecap="round"/>'
    + '<circle cx="71" cy="12" r="5" fill="#d4dee3" stroke="#9aa9b0" stroke-width="2"/>'
    // miếng bọt biển trên gờ sau bên phải: mặt cước xanh trên, lớp mút vàng lộ ra phía trước
    + '<rect x="272" y="12" width="40" height="20" rx="4" fill="#f4cf5e" stroke="#cfa53c" stroke-width="2.5"/>'
    + '<rect x="272" y="12" width="40" height="12" rx="4" fill="#6fa65a" stroke="#4f8640" stroke-width="2.5"/>'
    // vòi cổ ngỗng: đế tròn trên gờ sau, thân đứng ngắn, cổ vươn ra phía trước trên lòng chậu, đầu vòi
    + '<ellipse cx="184" cy="24" rx="15" ry="10" fill="#9fb0b8" stroke="#7f8f97" stroke-width="2.5"/>'
    + '<path d="M198,22 L222,17" stroke="#7f8f97" stroke-width="8" stroke-linecap="round"/><path d="M198,22 L222,17" stroke="#c9d4d9" stroke-width="4" stroke-linecap="round"/>'
    + '<path d="M184,10 L184,62" fill="none" stroke="#7f8f97" stroke-width="13" stroke-linecap="round"/>'
    + '<path d="M184,10 L184,62" fill="none" stroke="url(#st-chrome)" stroke-width="9" stroke-linecap="round"/>'
    + '<path d="M181.5,12 L181.5,56" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>'
    + '<ellipse cx="184" cy="64" rx="6.5" ry="4.5" fill="#5f6f77" stroke="#56656c" stroke-width="1.5"/>'
    // tia nước bắn ra khi đổ bỏ (--splash)
    + '<g style="opacity:var(--splash,0)">'
    +   '<ellipse cx="184" cy="96" rx="30" ry="22" fill="none" stroke="#6f9ec9" stroke-width="2.5" opacity=".6"/>' + splash
    + '</g>'
    + '</svg>';
}

/* đặt một vật ĐỨNG trên bàn tại (u,t). art co theo phối cảnh, over (nhãn) thì không */
function place(o){
  const x = xOf(o.u,o.t), y = yOf(o.t), sc = scaleOf(o.t);
  const sw = o.w*sc, sh = o.h*sc;
  return '<div class="shadow'+(o.scls?' '+o.scls:'')+'" style="left:'+x+'px;top:'+(y-2)+'px;width:'+(sw*0.80)+'px;height:'+(sw*0.18)+'px"></div>'
    + '<div class="item'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+(o.dz?' data-dz="'+o.dz+'"':'')
    + (o.title?' aria-label="'+o.title+'"':'')
    + ' style="left:'+(x-sw/2)+'px;top:'+(y-sh)+'px;width:'+sw+'px;height:'+sh+'px;'
    + 'z-index:'+(4 + Math.round(o.t*40) + (o.z||0))+'">'
    + '<div style="width:'+o.w+'px;height:'+o.h+'px;transform:scale('+sc+');transform-origin:0 0">' + o.art + '</div>'
    + (o.over||'') + '</div>';
}
/* đặt một hình T3D: điểm neo an rơi đúng (x,y), cỡ k px/đơn vị. art: hình dựng sẵn thay cho symbol (cái cốc).
   Hình vẽ kín hộp (100%), nên đổi chỗ / đổi cỡ chỉ cần đổi hộp của .item (moveTool). */
function place3(o){
  const b = artBox(o.sid, o.an, o.x, o.y, o.k);
  const sh = o.shadow === false ? '' : '<div class="shadow' + (o.scls ? ' ' + o.scls : '') + '"' + (o.id ? ' id="sh_' + o.id + '"' : '')
    + ' style="left:' + o.x + 'px;top:' + (o.y - 2) + 'px;width:' + (b.w*(o.shw || 0.7)).toFixed(1) + 'px;height:' + (b.w*(o.shw || 0.7)*0.23).toFixed(1) + 'px"></div>';
  const art = o.art || sym(o.sid, '100%', '100%', o.style || '').replace('<svg ', '<svg ' + (o.svgId ? 'id="' + o.svgId + '" ' : ''));
  return sh + '<div class="item' + (o.cls ? ' ' + o.cls : '') + '"' + (o.id ? ' id="' + o.id + '"' : '') + (o.dz ? ' data-dz="' + o.dz + '"' : '')
    + (o.title ? ' aria-label="' + o.title + '"' : '') + ' data-sid="' + o.sid + '" style="' + boxCss(b) + 'z-index:' + o.z + '">'
    + art + (o.over || '') + '</div>';
}
/* hộp bao của cốc trên màn hình — mọi hiệu ứng rót/bọt/vòng khuấy neo theo đây */
function beakerBox(){
  if(lab && lab.big){ const g = bigGeo(); return {cx:g.x, w:BIG_CUP.w, top:g.mouth - 4, bot:g.floor + 8}; }
  const it = G.querySelector('#beakerItem'), gr = G.getBoundingClientRect();
  if(!it) return {cx:CX, w:120, top:300, bot:500};
  const r = it.getBoundingClientRect(), sc = gr.width/1280;
  return {cx:(r.left + r.width/2 - gr.left)/sc, w:r.width/sc,
          top:(r.top - gr.top)/sc, bot:(r.bottom - gr.top)/sc};
}


/* container art per chemical state */
const TRAY_METALS = ['Fe','Cu','Zn','Mg','Al','Ag'];
function contSym(f){
  f = baseChem(f);
  const c = CHEMS[f];
  if(f === 'Na') return 'sym-metal-na';
  if(TRAY_METALS.includes(f)) return 'sym-metal-' + f.toLowerCase();
  if(c.s === 'k') return 'sym-canister';
  if(c.s === 'd' || c.s === 'l') return 'sym-bottle-liquid';
  return 'sym-jar-powder';
}
// Drag-ghost under the cursor: spoon of powder for solids, pipette of liquid for solutions;
// metals & gas keep their container (a spoonful of sodium / a pipette of gas makes no sense).
function chemDragTool(f){
  f = baseChem(f);
  const cs = contSym(f), col = CHEMS[f].c;
  if(cs === 'sym-jar-powder')    return {html: sym('sym-spoon',80,80,'--lc:'+col+';--spop:1'), w:80, h:80};
  if(cs === 'sym-bottle-liquid') return {html: sym('sym-pipette',42,150,'--lc:'+col),        w:42, h:150};
  return {html: sym(cs,58,80,'--lc:'+col+';--lc2:#00000022'), w:58, h:80};
}
function stripeCol(f){
  f = baseChem(f);
  const c = CHEMS[f];
  if(c.a) return '#d9634f';
  if(c.b) return '#6f9ec9';
  if(f === 'Na' || TRAY_METALS.includes(f)) return '#8a8d90';
  if(c.s === 'k') return '#f2efe6';
  if(c.s === 'r' && c.sol) return '#e8b84b';
  return '#c9bfa8';
}

/* =====================  DRAG & DROP MANAGER  ===================== */
// types: chem (cabinet bottle), beaker, gas (collection bottle), dish (filtered solids — thả vào cốc = cho chất rắn lại vào cốc),
// lamp (heater), ladle (muôi đốt), funnel (filter), mgcard / mgdrop / mglabel / vlatom / vlmove (minigame, via opts.onDrop)
// Ngày có muôi đốt: bình khí kiêm LỌ KHÍ (zone 'jar'), đèn cồn là chỗ hơ lửa (zone 'flame').
const DZ_ACCEPT = {
  rod:   [], // never dropped — stirring happens during the drag, then it snaps home
  chem:  ['beaker','jar','ladle'],
  ladle: ['flame','jar','sink','mat'],   // thả vào thảm = treo muôi lên giá
  beaker:['cust','sink','mat','bench','funnel'],   // mặt bàn ngoài thảm = đặt cốc ra đó; thảm = đưa về giữa; phễu = lọc
  gas:   ['beaker','mat','cust','sink'],
  dish:  ['cust','sink','beaker'],   // cốc = trút chất rắn trên đĩa lại vào cốc (nung khô, hoà vào axit…)
  lamp:  ['beaker','mat'],
  elec:  ['beaker','mat'],
  funnel:['beaker','mat'],
  lid:   ['beaker'],   // nắp của cốc to (Cài đặt → "Cốc phóng to"): đậy cốc = thu khí
  mgcard:['bin0','bin1','bin2','bin3'],
  mgdrop:['quy','rg0','rg1','rg2','rg3'],     // xác định chất: ống nhỏ giọt mẫu → giấy quỳ / cốc thuốc thử
  mglabel:['jar0','jar1','jar2','tray'],      // xác định chất: nhãn → lọ mất nhãn / khay nhãn
  vlatom: ['vbuild'],                         // hoá trị: bi từ khay → khu vực tạo chất
  vlmove: ['vbuild'],                         // hoá trị: dời bi trong khu vực (thả ra ngoài = bỏ bi)
  chflask:['cs0','cs1','cs2'],                // chuỗi phản ứng: bình trong khay → ô trên mũi tên
  chlbl:  ['cs0','cs1','cs2'],                // chuỗi phản ứng: dời nhãn sang ô khác (thả ra ngoài = gỡ nhãn)
  balmol: ['bzone'],                          // cân bằng: chất trong dải → thêm một phân tử vào khay phản ứng
  balout: ['bzone']                           // cân bằng: phân tử trong khay (thả ra ngoài khay = bớt phân tử đó)
};
let drag = null;
function gameXY(e){
  const r = gameRect(), s = r.width/1280;
  return {x:(e.clientX-r.left)/s, y:(e.clientY-r.top)/s};
}
function dragify(el, type, opts){
  // opts.touchAction 'pan-y': lọ trong tủ — vuốt dọc thì tủ cuộn, kéo ngang sang bàn mới là nhấc lọ
  // opts.enabled(): false thì không nhấc được (vật vẫn nhận rê chuột — vd. bong bóng hoá trị ở minigame hoá trị)
  el.style.touchAction = opts.touchAction || 'none';
  el.style.cursor = 'grab';
  el.addEventListener('pointerdown', e => {
    if(e.button !== 0 || drag) return;
    if(lab && lab.timer === null) return; // paused
    if(opts.enabled && !opts.enabled()) return;
    const p = gameXY(e);
    // ngón tay: vật nổi lên TRÊN đầu ngón (lift, px game) để không che chỗ thả; chỗ thả tính theo vật, không theo ngón.
    // Nâng vừa đủ thấy (tối đa 56) — trước nâng 60% chiều cao hình kéo, vật cao bay xa khỏi ngón, không với tới đáy cốc.
    // opts.lift: vật tự chọn độ nâng
    const lift = e.pointerType === 'mouse' ? 0 : opts.lift !== undefined ? opts.lift : Math.min(opts.h*0.5 + 16, 56);
    drag = {type, el, opts, sx:p.x, sy:p.y, x:p.x, y:p.y, tilt:0, ghost:null, lift};
    clearTutHand();
    e.preventDefault();
  });
}
// điểm thả trên màn hình: ngay con trỏ chuột, hoặc giữa vật đang nổi trên ngón tay
function dropPt(e, d){
  const k = gameRect().width/1280;
  return [e.clientX, e.clientY - d.lift*k];
}
/* Trên bàn phối cảnh các vật CHỒNG LÊN NHAU (đèn thò dưới cốc, bình úp trên miệng cốc),
   nên elementFromPoint hay trả về dụng cụ đang cắm vào cốc chứ không phải cốc.
   Không thấy vùng nào thì thử lại xem điểm đó có nằm trong hộp của cốc không. */
/* Khay giao hàng nới rộng ra (TRAY_FEATHER, px của màn 1280×720 — trái, trên, phải, dưới): thả hụt một chút, nhất là
   thả sớm ở phía người chơi (bên phải / bên dưới khay, phía bàn) vẫn tính là giao. Chỉ nhường cho các vùng thật sự
   khác (cốc, bồn rửa, thảm…); mặt bàn trống (bench) thì khay được ưu tiên */
const TRAY_FEATHER = [26, 30, 110, 80];
function nearTray(clientX, clientY){
  const t = G.querySelector('[data-dz="cust"]'); if(!t) return null;
  const r = t.getBoundingClientRect(), k = gameRect().width/1280, [l, u, rt, d] = TRAY_FEATHER;
  return clientX >= r.left - l*k && clientX <= r.right + rt*k && clientY >= r.top - u*k && clientY <= r.bottom + d*k ? t : null;
}
function zoneAt(clientX, clientY, type){
  const acc = DZ_ACCEPT[type]||[];
  const hit = document.elementFromPoint(clientX, clientY);
  const zEl = hit && hit.closest ? hit.closest('[data-dz]') : null;
  // vùng không nhận loại này (vd. đèn cồn đang chui dưới cốc) thì đừng che mất cái cốc phía sau
  if(zEl && acc.includes(zEl.dataset.dz) && zEl.dataset.dz !== 'bench') return zEl;
  if(acc.includes('cust')){ const t = nearTray(clientX, clientY); if(t) return t; }
  if(zEl && acc.includes(zEl.dataset.dz)) return zEl;
  if(!acc.includes('beaker')) return zEl;
  const bk = G.querySelector('#beakerItem');
  if(!bk) return zEl;
  const r = bk.getBoundingClientRect();
  return (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) ? bk : zEl;
}
// rê chuột / bút / ngón tay có thể bắn 120–240 sự kiện mỗi giây: chỉ giữ sự kiện mới nhất, xử lý một lần mỗi khung hình
let dragEv = null;
function dragMove(e){
  if(!drag) return;
  if(!dragEv) requestAnimationFrame(() => { const ev = dragEv; dragEv = null; if(ev) dragStep(ev); });
  dragEv = e;
}
function dragStep(e){
  if(!drag) return;
  const p = gameXY(e);
  if(!drag.ghost){
    if(Math.hypot(p.x-drag.sx, p.y-drag.sy) < 7) return; // click vs drag threshold
    const g = document.createElement('div');
    g.className = 'dragghost';
    g.innerHTML = drag.opts.ghostHTML();
    G.appendChild(g);
    drag.ghost = g;
    drag.el.classList.add('draggingsrc');
    (DZ_ACCEPT[drag.type]||[]).forEach(z => {
      const t = G.querySelector('[data-dz="'+z+'"]');
      if(t) t.classList.add('dropready');
    });
    SFX.clink();
  }
  const dx = p.x - drag.x, dist = Math.hypot(dx, p.y - drag.y);
  drag.x = p.x; drag.y = p.y;
  drag.tilt = Math.max(-12, Math.min(12, drag.tilt*.75 + dx*.7)); // lag/tilt follow
  if(drag.type === 'rod') stirMove({x:p.x, y:p.y - drag.lift}, dist);
  if(drag.opts.onMove) drag.opts.onMove({x:p.x, y:p.y - drag.lift}, dropPt(e, drag));   // vd. cốc to: đổi vật đựng
  const hz = zoneAt(...dropPt(e, drag), drag.type);
  const hot = hz && (DZ_ACCEPT[drag.type]||[]).includes(hz.dataset.dz) ? hz : null;
  if(hot !== drag.hot){ if(drag.hot) drag.hot.classList.remove('drophot'); if(hot) hot.classList.add('drophot'); drag.hot = hot; }
  // vị trí bằng translate (GPU), không bằng left/top — left/top đổi là trình duyệt dàn trang lại mỗi lần rê
  drag.ghost.style.translate = (p.x - drag.opts.w/2) + 'px ' + (p.y - drag.lift - drag.opts.h/2) + 'px';
  // dụng cụ đưa vào vùng thảm thì to lên đúng cỡ nó sẽ có khi lắp vào bộ (x1.5 cỡ thật; đồ đang cất chỉ x0.8)
  const big = drag.opts.grow && inMat(p.x, p.y - drag.lift) ? drag.opts.grow : 1;   // grow: hệ số tới cỡ lắp
  drag.ghost.style.transform = 'rotate('+drag.tilt.toFixed(1)+'deg) scale('+(1.05*big).toFixed(2)+')';
}
function dragEnd(e){
  if(!drag) return;
  dragEv = null;
  const d = drag; drag = null;
  G.querySelectorAll('.dropready,.drophot').forEach(t => t.classList.remove('dropready','drophot'));
  d.el.classList.remove('draggingsrc');
  if(!d.ghost){
    if(d.opts.onClick) d.opts.onClick();
    return;
  }
  const g = d.ghost;
  const zEl = zoneAt(...dropPt(e, d), d.type);
  const zname = zEl ? zEl.dataset.dz : null;
  if(zname && (DZ_ACCEPT[d.type]||[]).includes(zname)){
    g.remove();
    if(d.opts.onDrop) d.opts.onDrop(zname, e, dropPt(e, d));
    else dropAction(d.type, zname, d.opts.data);
  } else {
    const [lx, ly] = dropPt(e, d);
    if(d.opts.onLoose && d.opts.onLoose({clientX:lx, clientY:ly})){ g.remove(); return; } // e.g. undocking lamp/gas
    // thả hàng trượt ra ngoài khay (vẫn ở phía khách): nói cho biết phải thả vào đâu, đừng chỉ bật về im lặng
    if(lab && (DZ_ACCEPT[d.type]||[]).includes('cust') && gameXY({clientX:lx, clientY:ly}).x < 360) notify(PROF_LAB.thaKhay);
    g.style.transition = 'translate .38s cubic-bezier(.3,1.5,.5,1), transform .38s';
    g.style.translate = (d.sx - d.opts.w/2) + 'px ' + (d.sy - d.opts.h/2) + 'px';
    g.style.transform = 'rotate(0deg) scale(1)';
    setTimeout(()=>g.remove(), 400);
  }
  setTimeout(updateTutHand, 0);
}
addEventListener('pointermove', dragMove);
addEventListener('pointerup', dragEnd);
addEventListener('pointercancel', () => {
  if(!drag) return;
  if(drag.ghost) drag.ghost.remove();
  drag.el.classList.remove('draggingsrc');
  G.querySelectorAll('.dropready').forEach(t => t.classList.remove('dropready'));
  drag = null;
  setTimeout(updateTutHand, 0);
});
function dropAction(type, zone, data){
  if(!lab) return;
  if(type === 'chem'){ pourChem(data, zone); return; }
  if(type === 'ladle'){
    if(zone === 'mat'){ mountSpoon(true); if(!ladleFuel().length) toast('Spoon mounted on the stand — drop a solid from the cabinet onto the spoon, then drag the <b>Spirit Lamp</b> onto the mat to heat it.'); }
    else if(zone === 'flame'){ mountSpoon(true); lampUnder(true); }   // thả muôi vào đèn = treo muôi + gọi đèn vào dưới
    else if(zone === 'jar') burnInJar();
    else dumpLadle();
    return;
  }
  if(type === 'beaker'){
    if(zone === 'cust'){ lab.sel = 'beaker'; serve(); } else dumpBeaker();
    return;
  }
  if(type === 'gas'){
    if(zone === 'beaker' && tot(lab.gas) > 0) pourGas();
    else if(zone === 'beaker' || zone === 'mat'){ if(!lab.catcher) setCatch(true); }
    else if(zone === 'cust'){ lab.sel = 'gas'; serve(); }
    else { lab.gas = {}; SFX.splash(); toast('Emptied the Gas Jar into the Sink.'); updateBeaker(); }
    return;
  }
  if(type === 'dish'){
    if(zone === 'cust'){ lab.sel = 'solid'; serve(); }
    else if(zone === 'beaker') dishToBeaker();
    else { lab.solid = {}; SFX.splash(); toast('Dumped the filter dish into the Sink.'); updateBeaker(); }
    return;
  }
  // muôi đang treo trên giá (có chất) thì đèn vào thảm là để HƠ MUÔI, không phải đun cốc
  if(type === 'lamp'){ if(spoonUp()) lampUnder(true); else setHeat(true); return; }
  if(type === 'elec'){ setElec(true); return; }
  // phễu: lắp lên giá; phễu đang lắp mà kéo vào cốc nữa thì lọc
  if(type === 'funnel'){ if(zone === 'beaker' && lab.filterOn) useFilter(); else setFilter(true); return; }
}

/* ladle/ladleLit: chất trên muôi đốt & đã bén lửa chưa. hard: ca này chơi chế độ khó
   (chốt lúc mở tiệm — đổi cài đặt giữa ca không làm lệch cách chấm). dur: thời lượng ca.
   An toàn: goggles (đã đeo kính & găng), hood (tủ hút đang bật), hoodDay (hôm nay có thể sinh
   khí độc), safety (số lỗi an toàn), firstPour/waterIn (để bắt lỗi rót nước vào axit).
   Luật an toàn chỉ áp ở CHẾ ĐỘ KHÓ: chế độ thường coi như đã đeo đồ bảo hộ, không có tủ hút, không trừ sao;
   rót nước vào axit thì giáo sư vẫn giảng (kiến thức), chỉ không tính lỗi. */
function newLab(i, day){
  const big = bigBeakerOn(), hard = hardOn(), dur = hard ? Math.round(day.dur * 1.5) : day.free ? day.dur : Math.round(day.dur * EASY_TIME);   // EASY_TIME: diem.js
  return {i, day, hard, dur, mix:{}, undissolved:{}, dissolveTotal:0, gas:{}, solid:{}, ladle:{}, ladleLit:false,
          heaterOn:false, elecOn:false, catcher:big && day.tools.includes('gas'),   // cốc to: ngày có khí thì nắp đậy sẵn
          lampUnder:false, spoonOn:false, bkPark:null, bkAuto:false, sel:'beaker',
          time:dur, oi:0, served:0, wrong:0, waste:0, timer:null, lastColor:'', magicDose:1,
          otime:0, odur:0, waitStage:0, miss:0, lastWhy:'',
          goggles:!hard, hood:false, hoodDay:hard && [...dayHave(day)].some(f => TOXIC.includes(f)),
          safety:0, safeHits:{}, firstPour:null, waterIn:false, dac:{},
          ele:{cat:{}, an:{}},   // cốc to + điện phân: chất đã dồn về cực âm (catot) / cực dương (anot), tách nhau nhờ màng ngăn
          big};    // cốc to: mặc định; dev mode tắt được trong Cài đặt
}
function startLab(i){
  SFX.music(themeOf(i));
  // chơi lại ngày đã qua (đã có sao): cùng các đơn nhưng khách đến theo thứ tự khác — lượt sau phải nhớ CÁCH làm,
  // không phải nhớ thứ tự. Lần đầu (và ngày 1, ngày hướng dẫn) giữ đúng thứ tự đã soạn
  const won = (hardOn() ? save.starsHard : save.stars)[i + 1] >= 1;
  // chế độ khó: ngày nào có phần thêm (day.kho — kệ, dụng cụ, đơn riêng) thì nối vào (withHard, du-lieu.js)
  const base = hardOn() ? withHard(DAYS[i]) : DAYS[i];
  const day = won && i > 0 ? Object.assign({}, base, {orders:shuffle(base.orders)}) : base;
  lab = newLab(i, day);
  runStart();   // điểm nhanh lấy từ vòng đồng hồ chờ của từng khách (serve), không cần đồng hồ riêng
  renderLab();
  toolIntro(startCurtain);   // ngày có dụng cụ mới: màn giới thiệu trước; đồng hồ ca bật khi màn "Bắt đầu" sáng lại
}
/* =====================  DỤNG CỤ MỚI  =====================
   Ngày đầu tiên một dụng cụ có trên bàn (cốc to), ngay đầu ca — trước màn "Bắt đầu" — là một màn ngắn về nó: lớp phủ TRONG
   MỜ ngay trên bàn thí nghiệm, các dải sáng phát quang toả ra từ giữa (quay rất chậm), dụng cụ — đúng hình của nó trong game
   — ở giữa, có quầng sáng, phập phồng chậm và nhẹ; tên + một dòng cách dùng ở dưới. Bấm là sang dụng cụ tiếp theo, hết thì
   vào ca. Mỗi dụng cụ chỉ giới thiệu một lần (save.toolSeen). Chỉ đũa khuấy, đèn cồn và máy điện phân có màn này (thìa &
   pipet ma thuật, nắp thì không). when(lab): ca này có dụng cụ đó trên bàn; size: khung hình (px game). */
const TIN_LAMP = '<svg viewBox="0 -12 106 134" aria-hidden="true"><use href="#sym-lamp"/>'   // đèn cồn gốc, đầu bấc có lửa
  + '<path d="M53,43 C37,35 39,12 53,-8 C67,12 69,35 53,43 Z" fill="#ffb347" stroke="#d9634f" stroke-width="3.5" stroke-linejoin="round"/>'
  + '<path d="M53,39 C45,33 46,20 53,8 C60,20 61,33 53,39 Z" fill="#fff1a8"/></svg>';
// máy điện phân: nguồn một chiều — hộp có màn số, núm vặn, hai cọc nối dây (− đen, + đỏ). Là hàm: BIG_INK khai báo ở dưới
const tinPsu = () => '<svg viewBox="0 0 84 60" aria-hidden="true">'
  + '<rect x="18" y="5" width="12" height="13" rx="3" fill="#4a4a4a" stroke="' + BIG_INK + '" stroke-width="2.5"/>'
  + '<rect x="54" y="5" width="12" height="13" rx="3" fill="#d9634f" stroke="' + BIG_INK + '" stroke-width="2.5"/>'
  + '<rect x="4" y="15" width="76" height="41" rx="7" fill="#e9dfc9" stroke="' + BIG_INK + '" stroke-width="4"/>'
  + '<rect x="11" y="23" width="40" height="18" rx="3" fill="#36493f" stroke="' + BIG_INK + '" stroke-width="2.5"/>'
  + '<text x="31" y="37" text-anchor="middle" font-family="Itim, sans-serif" font-size="13" fill="#c9f2cf">6 V</text>'
  + '<circle cx="65" cy="33" r="8" fill="#f4cf5e" stroke="' + BIG_INK + '" stroke-width="2.5"/><path d="M65,33 L65,26" stroke="' + BIG_INK + '" stroke-width="2.5" stroke-linecap="round"/>'
  + '<text x="24" y="52" text-anchor="middle" font-family="Itim, sans-serif" font-size="11" fill="' + BIG_INK + '">−</text>'
  + '<text x="60" y="52" text-anchor="middle" font-family="Itim, sans-serif" font-size="11" fill="' + BIG_INK + '">+</text></svg>';
const TOOL_INTRO = [
  {k:'rod',  when: L => true,                         size:[160, 208], art: () => BIG_ART.rod,
   name:'Stirring Rod',       line:'Drag the rod into the beaker and stir in circles — solids only dissolve when stirred.'},
  {k:'heat', when: L => L.day.tools.includes('heat'), size:[190, 240], art: () => TIN_LAMP,
   name:'Spirit Lamp',        line:'Click the flame on the bench to heat the beaker; click again to turn it off.'},
  {k:'elec', when: L => L.day.tools.includes('elec'), size:[290, 207], art: tinPsu,
   name:'Electrolysis Unit',  line:'Drag the lightning bolt into the beaker to insert the electrodes, then press the battery button to electrolyze.'}
];
// dải sáng: 12 hình nêm rộng toả từ giữa (nửa góc mở 7–11,5°, giữa hai dải vẫn còn khe), độ rộng / độ sáng lệch nhau (mỗi dụng cụ một kiểu), tô gradient
// sáng ở giữa nhạt dần
function tinRays(seed){
  let x = 7 + seed * 131;
  const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  let out = '';
  for(let k = 0, n = 12; k < n; k++){
    const a = (k + rnd() * .3 - .15) / n * 2 * Math.PI, w = .12 + rnd() * .08;
    const pt = t => (Math.cos(t) * 1000).toFixed(1) + ',' + (Math.sin(t) * 1000).toFixed(1);
    out += '<polygon points="0,0 ' + pt(a - w) + ' ' + pt(a + w) + '" opacity="' + (.4 + rnd() * .6).toFixed(2) + '"/>';
  }
  return out;
}
// đầu ca: giới thiệu lần lượt các dụng cụ mới chưa giới thiệu, xong thì done() (màn "Bắt đầu" → đồng hồ ca chạy)
function toolIntro(done){
  const seen = save.toolSeen || (save.toolSeen = {});
  const list = lab && lab.big ? TOOL_INTRO.filter(t => !seen[t.k] && t.when(lab)) : [];
  if(!list.length) return done();
  const ov = document.createElement('div');
  ov.className = 'tintro';
  G.appendChild(ov);
  let n = 0;
  const show = () => {
    const t = list[n];
    seen[t.k] = 1; persist();
    ov.innerHTML = '<svg class="tin-bg" viewBox="-640 -360 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'
      // màu sáng pha thêm 20% trắng; phần sáng đặc ở tâm to gấp rưỡi (quầng r 405, lõi sáng của dải tới .48); độ sáng
      // (stop-opacity) giảm 40% so với bản đầu
      + '<radialGradient id="tinray" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="700">'
      +   '<stop offset="0" stop-color="#fff8de" stop-opacity=".57"/><stop offset=".48" stop-color="#ffe9ae" stop-opacity=".3"/>'
      +   '<stop offset="1" stop-color="#ffdc89" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="tinglow" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="405">'
      +   '<stop offset="0" stop-color="#fff9e6" stop-opacity=".54"/><stop offset=".55" stop-color="#ffecb9" stop-opacity=".21"/>'
      +   '<stop offset="1" stop-color="#ffecb9" stop-opacity="0"/></radialGradient>'
      + '<filter id="tinblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs>'
      // tâm dải sáng đứng yên ở giữa (ngay sau dụng cụ); cả chùm chỉ lắc qua lại rất chậm ±5° (54 giây một vòng) quanh đúng tâm đó — xoay bằng
      // animateTransform của SVG (tâm xoay 0,0 trong hệ toạ độ của chùm), không dùng CSS transform-origin
      + '<g><g class="tin-rays" fill="url(#tinray)" filter="url(#tinblur)">' + tinRays(TOOL_INTRO.indexOf(t))
      + (BIG_CALM ? '' : '<animateTransform attributeName="transform" type="rotate" values="-5 0 0;5 0 0;-5 0 0" keyTimes="0;.5;1"'
        + ' calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="54s" repeatCount="indefinite"/>') + '</g>'
      + '<circle class="tin-glow" r="405" fill="url(#tinglow)"/></g></svg>'
      + '<div class="tin-obj" style="width:' + t.size[0] + 'px;height:' + t.size[1] + 'px">' + t.art() + '</div>'
      + '<div class="tin-txt"><small>New Tool</small><b>' + t.name + '</b><p>' + t.line + '</p><i>Click to continue</i></div>';
    ov.classList.remove('swap'); void ov.offsetWidth; ov.classList.add('swap');
    SFX.tinkle();
  };
  ov.onclick = () => {
    SFX.page();
    if(++n < list.length) return show();
    ov.onclick = null; ov.classList.add('out');
    setTimeout(() => { ov.remove(); done(); }, 260);
  };
  show();
}

/* Kệ ca tự do xếp theo nhóm: Nước → Kim loại → Phi kim → Oxit → Axit → Bazơ → Muối → chất khác (đường).
   Nhóm suy ra từ công thức và cờ a / b trong CHEMS, nên thêm chất mới vào kệ ngày nào nó cũng tự vào đúng nhóm.
   Trong nhóm: kim loại, oxit, bazơ, muối theo dãy hoạt động của kim loại (K Na Ca Ba Mg Al Zn Fe … Cu Ag);
   axit loãng trước, axit đặc sau (cùng thứ tự HCl, H₂SO₄, HNO₃); còn lại giữ thứ tự xuất hiện trong chiến dịch. */
// 0 nước · 1 kim loại · 2 phi kim · 3 oxit · 4 axit · 5 bazơ · 6 muối · 7 khác
function shelfGroup(f){
  const c = CHEMS[f], el = Object.keys(atomCounts(f));
  if(f === 'H2O') return 0;
  if(el.length === 1) return FREE_METALS.has(el[0]) ? 1 : 2;
  if(c.a) return 4;
  if(c.b) return 5;
  if(el.length === 2 && el.includes('O')) return 3;
  return metalOf(f) || f.startsWith('NH4') ? 6 : 7;
}
function freeShelfOrder(chems){
  const ACT = [...FREE_METALS];   // FREE_METALS ghi đúng thứ tự dãy hoạt động
  const act = f => { const i = ACT.indexOf(metalOf(f)); return i < 0 ? ACT.length : i; };
  const key = f => { const b = baseChem(f), g = shelfGroup(b);
    return [g, g === 4 ? +(f !== b) : act(b), chems.indexOf(b)]; };
  const ks = new Map(chems.map(f => [f, key(f)]));
  return chems.slice().sort((x, y) => { const a = ks.get(x), b = ks.get(y); return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; });
}

/* ---- free-play (post day 28): full shelf, endless random campaign orders ---- */
function startFree(){
  SFX.music(3);
  const labDays = DAYS.filter(d => !d.mg && !d.trip && !d.rest);
  // K không nằm trên kệ ngày nào, nên trước đây các phản ứng của K / K₂O không bao giờ làm được (sổ tay không thể đủ)
  // lọ axit đặc chỉ có ở ca tự do (kệ chiến dịch là axit loãng); KClO₃ để điều chế oxi với xúc tác MnO₂;
  // HNO₃ loãng: từ khi bỏ bài "Axit mạnh: H₂SO₄ & HNO₃" không ngày nào bày nó trên kệ nữa
  const chems = freeShelfOrder([...new Set(labDays.flatMap(d => withHard(d).chems).concat(['K', 'KClO3', 'HNO3', ...Object.keys(CONC_SHELF)]))]);
  const pool = labDays.flatMap(d => d.orders);
  // ponytail: orders sampled from the 28-day campaign — always solvable with the union shelf
  const freeOrder = () => { const od = Object.assign({}, pick(pool)); delete od.line; return od; };
  const day = {t:'Free Play', free:true, freeOrder, chems,
               tools:['spoon','quy','book','gas','heat','burn','filter','elec'],
               dur:540, s1:0, orders:Array.from({length:6}, freeOrder)};
  lab = newLab(-1, day);
  runStart();
  renderLab();
  startCurtain();
  notify('Full shelf unlocked with all '+chems.length+' chemicals — endless customers, experiment freely!');
}
/* Kết thúc ca tự do: thẻ tổng kết như ngày thường — số đơn, kỷ lục, phản ứng mới vào sổ tay. Sao ở đây chỉ để vui
   (3 / 6 / 10 đơn), không ghi vào lịch: ca tự do có một mục tiêu để phá thay vì chơi mãi không đích */
const FREE_STARS = [3, 6, 10];
function endFree(title){   // title: ca dừng giữa chừng (axit bắn ra) thì ghi lý do lên thẻ
  const n = lab.served, nr = lab.newRx || 0;
  lab = null;
  const rec = n > (save.freeBest || 0);
  if(rec){ save.freeBest = n; persist(); }
  resultCard({day:'Free Play', name:title || 'Free Play Shift', lim:FREE_STARS, rec:rec && n > 0,
    rows:[{l:'Orders completed', v:n, add:1}, {l:'New reactions logged in Notebook', v:nr, plus:1}],
    total:{l:'ORDERS', best:rec && n ? null : save.freeBest || 0},
    cheer:FREE_STARS.join(' / ') + ' orders earn 1 / 2 / 3 stars — go beat your record!',
    btns:resBtn('bmap', 'map', 'Map') + resBtn('bretry', 'retry', 'New Shift', ' main')});
  G.querySelector('#bretry').onclick = () => go(startFree);
  G.querySelector('#bmap').onclick = () => go(showMap);
}
function finishLab(timeUp){
  if(!lab) return; // serve-timeout and timer can race — first one wins
  if(typeof questOnLeave === 'function') questOnLeave();
  clearInterval(lab.timer);
  const i = lab.i, st = {served:lab.served, wrong:lab.wrong, hard:lab.hard,
                         safety:lab.safety};
  lab = null;
  // hết giờ giữa chừng: chữ "Hết giờ!" rơi xuống một nhịp, để không ai tưởng game tự nhảy sang màn khác
  if(timeUp){
    const b = document.createElement('div'); b.className = 'timeup'; b.innerHTML = '<b>' + PROF_LAB.hetGio + '</b>';
    G.appendChild(b); SFX.bell();
    setTimeout(() => { b.remove(); showResult(i, st); }, 1400);
    return;
  }
  showResult(i, st);   // thẻ kết quả nảy lên ngay trên bàn thí nghiệm vừa đứng hình
}

function lerpHex(a, b, t){
  const p = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  const [r1,g1,b1] = p(a), [r2,g2,b2] = p(b);
  const c = v => Math.round(v).toString(16).padStart(2,'0');
  return '#' + c(r1+(r2-r1)*t) + c(g1+(g2-g1)*t) + c(b1+(b2-b1)*t);
}

function labTick(){
  if(!lab) return; // an orphaned interval must never outlive the day
  lab.time--;
  const frac = lab.time/lab.dur, p = 1-frac;
  const bar = G.querySelector('.timerbar>div');
  if(bar){ bar.style.transform = 'scaleX('+frac+')'; bar.style.background = frac>.5?'var(--green)':frac>.2?'var(--accent)':'var(--red)'; }
  const tl = G.querySelector('#tleft');
  if(tl) tl.textContent = Math.floor(lab.time/60)+':'+String(lab.time%60).padStart(2,'0');
  // vòng đếm ngược ở góc bóng thoại — đồng hồ chờ của riêng khách hiện tại
  if(lab.odur > 0 && lab.otime > 0 && !G.querySelector('#custwalk.walking')) lab.otime--;   // đang bước vào thì chưa tính giờ chờ
  const ofrac = lab.odur > 0 ? lab.otime/lab.odur : 1;
  const ring = G.querySelector('.on-ring circle.fg');
  if(ring){ ring.style.strokeDashoffset = 88*(1-ofrac); ring.style.stroke = ofrac>.2?'var(--green)':'var(--red)'; }
  // khách sốt ruột: mỗi mốc nói một câu, giọng theo tính cách (WAIT_LINES trong loi-thoai.js)
  if(lab.odur > 0 && typeof WAIT_LINES !== 'undefined' && !(lab.quest && lab.quest.mode === 'talking')){
    const stage = ofrac <= .3 ? 2 : ofrac <= .6 ? 1 : 0;
    if(stage > lab.waitStage){
      lab.waitStage = stage;
      const lines = WAIT_LINES[lab.day.orders[lab.oi].who];
      if(lines && lines.length) custSay(lines[(stage-1) % lines.length]);
    }
  }
  // wall clock (8:00 -> 17:00) and window daylight
  const hours = 8 + 9*p;
  const wallw = G.querySelector('#winsvg');
  if(wallw){
    wallw.style.setProperty('--sky', p<.5 ? lerpHex('#bfe3f2','#cfe9f7',p*2) : lerpHex('#cfe9f7','#f0b871',(p-.5)*2));
    wallw.style.setProperty('--sun', lerpHex('#e8b84b','#d9634f',p));
  }
  const ck = G.querySelector('#clocksvg');
  if(ck){ ck.style.setProperty('--ckh', ((hours%12)*30)+'deg'); ck.style.setProperty('--ckm', ((hours*60)%60*6)+'deg'); }
  if(lab.heaterOn){
    // đun KHÔNG làm chất rắn tan: chất chưa tan dưới đáy chỉ tan khi khuấy bằng đũa (dissolveStep từ stirMove / stirOnce)
    runReactions();   // điện phân không tự chạy — xem electrolyse()
    if(lab.time % 3 === 0 && Object.keys(lab.mix).some(f => CHEMS[f].s === 'l' || CHEMS[f].s === 'd')) SFX.boil();   // cốc đang sôi lục bục
  }
  if(lab.time <= 0){ if(lab.day.free) lab.time = lab.dur; else { finishLab(true); return; } } // free play: the day just starts over
  if(lab.odur > 0 && lab.otime <= 0) customerLeaves();
}

function customerLeaves(){ // hết giờ chờ: khách bỏ đi, hàng đợi chạy tiếp (không tính là giao sai)
  if(!lab) return;
  if(typeof questOnLeave === 'function') questOnLeave();
  lab.odur = 0;
  runMiss();
  const od = lab.day.orders[lab.oi], c = CUSTOMERS[od.who];
  lab.otag = null;
  custSay((typeof LEAVE_LINES !== 'undefined' && LEAVE_LINES[od.who]) || fillLine(LEAVE_LINE, {ten:c[0]}));
  setExp('neutral');
  SFX.err();
  notify('Customer walked off — missed order "' + (od.pname || CHEMS[od.chem].n) + '".');
  lab.oi++;
  if(lab.day.free) lab.day.orders.push(lab.day.freeOrder());
  custLeave();
}

// trình duyệt điện thoại chỉ cho phát tiếng sau cú chạm đầu tiên — mở khoá âm thanh lúc đó
['pointerdown','touchend','keydown'].forEach(ev => addEventListener(ev, () => SFX.unlock(), {once:true, capture:true}));
/* Đồ trang trí: KHÔNG nhãn, KHÔNG bấm được — bàn ngày 1 đỡ trống mà không đẻ ra
   hệ dụng cụ thứ hai. Giá đỡ vòng + giá ống nghiệm đứng lùi về mép xa. */
function benchDressing(){
  return place({u:-0.66, t:0.05, w:146, h:94, z:-3, cls:'deco', art:sym('sym-tuberack',146,94)})
       + place({u:-0.34, t:0.02, w:52, h:70, z:-3, cls:'deco', art:sym('sym-erlenmeyer',52,70,'--lc:#bcd6b4')})
       ;
}
/* Mỗi dụng cụ nằm ở chỗ cất riêng hai bên thảm (xếp trong 3D, L3.slots): thứ hay dùng ở mép gần, thứ ít dùng
   lùi về sau. Ngày nào không có dụng cụ đó thì chỗ của nó để trống — chỗ của các thứ khác không xê dịch. */
function benchTools(day){
  const list = ['rod'].concat(TOOL_ORDER.filter(t => day.tools.includes(t)));
  TOOLPOS = {};
  return list.map(key => {
    const tl = TOOLBOX[key], sl = L3.slots[key];
    const sx = key === 'filter' ? 498 : key === 'gas' ? 414 : sl.x;
    // đồ cất ngoài thảm nhỏ đi 20%; riêng bình khí ngày có muôi đốt (kiêm LỌ KHÍ để đốt) to hơn 20% cho dễ thả muôi vào
    const big = key === 'gas' && day.tools.includes('burn') ? 1.2 : 1;
    const q = TOOLPOS[key] = {x:sx, y:sl.y, k:sl.ppm/1000*SIDE*big, z:zAt(sl.y) + 20};
    // có muôi đốt thì bình khí kiêm lọ khí (thả bình O₂/Cl₂ vào để nạp, thả muôi đang cháy vào để đốt)
    const dz = key === 'gas' ? (day.tools.includes('burn') ? 'jar' : undefined)
             : key === 'heat' ? (day.tools.includes('burn') ? tl.dz : undefined) : tl.dz;
    return place3({sid:tl.cat, an:tl.an || 'rest', x:q.x, y:q.y, k:q.k, z:q.z, id:'tool_'+key, svgId:'sv_'+key, shw:tl.shw,
                   style:tl.style, cls:'grab', dz, title:tl.label});   // không còn tag tên, cũng không chú thích khi rê chuột (chỉ aria-label)
  }).join('');
}

/* Tủ hoá chất (style.css: --shc số cột, --shk cỡ lọ, --shf cỡ chữ nhãn, 1 = cỡ chuẩn). Tối đa SHELF_MAX_COLS lọ một
   hàng — nhiều hơn thì lọ bé quá, khó nhìn và khó kéo. Đo bề rộng chữ các nhãn một lần (ở cỡ chuẩn), rồi thử 3 rồi 4 lọ
   một hàng: mỗi số cột tính cỡ chữ cho nhãn dài thường gặp (bách phân vị 90 — Ca(OH)₂, Na₂SO₄…) lọt bề ngang ô, rồi tìm
   cỡ lọ lớn nhất (tối đa 3/số cột, không dưới SHELF_MIN_K) mà mọi hàng còn lọt chiều cao tủ. Vẫn không vừa (ca tự do bày
   cả kệ) thì để SHELF_MAX_COLS lọ một hàng ở cỡ đủ và cho lòng tủ CUỘN dọc (.shgrid.scroll; vuốt dọc trên lọ cũng cuộn).
   Nhãn nào dài hơn hẳn (C₁₂H₂₂O₁₁) thì tự thu nhỏ riêng cho lọt ô. Xếp xong thì đặt ván kệ dưới từng hàng lọ */
const SHELF_MIN_FONT = 6;   // px (màn 1280×720) cho nhãn thường; nhãn dài hơn hẳn thu riêng, tới SHELF_MIN_LONG
const SHELF_MIN_LONG = 5.5;
const SHELF_MAX_COLS = 4, SHELF_MIN_K = .6;
function fitShelf(){
  const g = G.querySelector('.shgrid'); if(!g) return;
  g.querySelectorAll('.shboard').forEach(b => b.remove());
  g.classList.remove('scroll');
  const set = (c, k, f) => { g.style.setProperty('--shc', c); g.style.setProperty('--shk', k.toFixed(3)); g.style.setProperty('--shf', f.toFixed(3)); };
  set(3, 1, 1);
  const fs = [...g.querySelectorAll('.cc-tag .f')];
  fs.forEach(t => t.style.fontSize = '');
  const base = fs.length ? parseFloat(getComputedStyle(fs[0]).fontSize) : 13;
  const ws = fs.map(t => t.scrollWidth).sort((a, b) => a - b), text = Math.max(1, ws[Math.floor(.9*(ws.length - 1))] || 1);
  const cs = getComputedStyle(g);
  const inner = g.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  // lề trong + viền của nhãn, lề của ô lọ (không co theo cỡ chữ) và chút hở
  const tg = g.querySelector('.cc-tag'), ts = tg && getComputedStyle(tg), ps = tg && getComputedStyle(tg.parentNode);
  const pad = ts ? parseFloat(ts.paddingLeft) + parseFloat(ts.paddingRight) + 2*parseFloat(ts.borderLeftWidth)
                 + parseFloat(ps.paddingLeft) + parseFloat(ps.paddingRight) + 3 : 16;
  const tall = () => g.scrollHeight > g.clientHeight + 1;
  const fontAt = c => { const cell = (inner - (c - 1)*parseFloat(cs.columnGap)*3/c)/c - pad; return Math.min(1, cell/text); };
  let best = null;
  for(let c = 3; c <= SHELF_MAX_COLS; c++){
    const k0 = 3/c, f = fontAt(c);
    if(c > 3 && f*base < SHELF_MIN_FONT) break;  // thêm cột nữa thì nhãn nhỏ quá
    set(c, k0, f);
    if(!tall()){ best = {c, k:k0, f}; break; }
    let lo = SHELF_MIN_K, hi = k0;               // cỡ lọ lớn nhất còn vừa chiều cao: chia đôi
    set(c, lo, f);
    if(tall()) continue;                          // nhỏ nhất cho phép rồi vẫn tràn: thử thêm cột
    for(let n = 0; n < 6; n++){ const m = (lo + hi)/2; set(c, m, f); if(tall()) hi = m; else lo = m; }
    if(!best || lo > best.k) best = {c, k:lo, f};
  }
  if(!best){                                      // không cách nào vừa: đủ cỡ, nhiều nhất SHELF_MAX_COLS lọ một hàng, cuộn dọc
    const c = SHELF_MAX_COLS;
    best = {c, k:3/c, f:fontAt(c), scroll:true};
    g.classList.add('scroll');
  }
  set(best.c, best.k, best.f);
  fs.forEach(t => {                              // nhãn dài hơn hẳn: thu riêng cho lọt ô
    const room = t.parentNode.clientWidth - parseFloat(getComputedStyle(t.parentNode).paddingLeft)*2, w = t.scrollWidth;
    if(w > room) t.style.fontSize = Math.max(SHELF_MIN_LONG, parseFloat(getComputedStyle(t).fontSize)*room/w).toFixed(2) + 'px';
  });
  if(best.scroll) g.scrollTop = 0;
  shelfBoards();
}
addEventListener('resize', () => setTimeout(() => { if(lab && G.querySelector('.shgrid')) fitShelf(); }, 80));   // màn cao hơn thì tủ dài ra
function shelfBoards(){
  const g = G.querySelector('.shgrid'); if(!g) return;
  g.querySelectorAll('.shboard').forEach(b => b.remove());
  const rows = [...new Set([...g.querySelectorAll('.chem')].map(c => c.offsetTop + c.offsetHeight))].sort((a, b) => a - b);
  if(!rows.length) return;
  if(rows.length === 1 && rows[0] + 114 < g.clientHeight - 16){
    rows.push(rows[0] + 114);   // tủ chỉ có 1 hàng lọ: vẫn giữ ván ngăn 2 cho cân đối
  }
  g.insertAdjacentHTML('beforeend', rows.map(y => '<i class="shboard" style="top:' + (y - 11) + 'px"></i>').join(''));
}
/* =====================  CỐC TO (Cài đặt → "Cốc phóng to", lab.big)  =====================
   Kiểu app "một cái cốc một màn hình": cột giữa, từ dưới bảng HUD tới đáy màn, thành một KHUNG TRUYỆN TRANH cắt dán — nền màu
   tường, mép bàn ngang, cốc 400 mL vẽ phẳng nhìn thẳng (đáy bo tròn, có miệng rót) ngồi trên mép bàn; dụng cụ vẽ phẳng trên mặt
   bàn: đũa khuấy, đèn cồn (hình ngọn lửa; đun: cốc nhấc lên kiềng, đèn chui vào dưới), NẮP, nguồn điện phân (hình tia sét).
   Bấm dụng cụ = dùng / thôi dùng, hoặc kéo vào cốc;
   bấm nắp đang đậy hay đèn dưới cốc là tháo ra.
   Không còn bình thu khí, phễu lọc, đĩa lọc: chất trong cốc tách thành ba LỚP theo trạng thái (bigPhases) — khí (đậy nắp thì khí
   sinh ra ở lại trong cốc, vẫn phản ứng tiếp được; mở nắp là bay hết), lỏng (nước + chất tan), rắn (kết tủa, chất chưa tan, chất
   rắn trong cốc khô). Kéo một lớp sang khay khách = giao lớp đó, sang bồn rửa = đổ lớp đó. Chất CÙNG LỚP trộn lẫn vào nhau nên
   phải cho đúng tỉ lệ: checkServe vẫn bắt "lẫn chất", "nhiều / ít quá" như cũ.
   Bàn phối cảnh vẫn chạy ngầm phía sau (ẩn bằng .bigmode): luật hoá học giữ nguyên, khung chỉ VẼ trạng thái lab (syncBig,
   paintBig) và gọi đúng các hàm cũ (setHeat, setCatch…). Hiệu ứng rót / sủi bọt / kết tủa / phương trình / vòng khuấy neo theo
   beakerGeo() và beakerBox(), nên hai hàm đó trả hình học cốc to (bigGeo) là đủ.
   Đốt: ĐÈN CỒN thay muôi đốt + lọ khí — đậy nắp, cho O₂ / Cl₂ và chất cần đốt vào cốc khô rồi đun: đun một lúc thì chất
   rắn nóng đỏ rồi bén lửa (bigHeatBurn; chất cháy mạnh như Mg bén gần như ngay, than / sắt phải đun lâu).
   Kéo một lớp ra khỏi khung thì nó nằm trong vật đựng: khí → bình khí, rắn / lỏng → lọ đựng mẫu.
   Mặt nước phẳng lặng, rót / khuấy / sủi / đốt thì gợn rồi lặng dần (bigSlosh).
   Điện phân: kéo NGUỒN ĐIỆN PHÂN trên bàn vào cốc — hai điện cực cắm xuống (catot − bên trái, anot + bên phải), giữa cốc
   là MÀNG NGĂN. Bấm nút pin điện phân dưới cốc: ion chạy về hai cực, chất sinh ra nằm riêng ở cực của nó (lab.ele) — khí
   bên trên cực, kim loại bám vào điện cực, kiềm / axit tan quanh điện cực — kéo từng chất ra giao hoặc đổ. Màng ngăn giữ
   chúng không trộn lại với nhau (Cl₂ không gặp NaOH); rút nguồn ra thì hai ngăn hoà lại vào dung dịch (eleMerge). */
/* Màn chia ba cột dọc bằng nhau 1:1:1 theo bề ngang thật của màn (cả phần dư BX hai bên): trái quầy khách + khay giao,
   GIỮA khung cốc to, phải tủ hoá chất (3/4 trên) + bồn rửa (1/4 dưới) — tủ và bồn dời chỗ, đổi cỡ trong style.css
   (.scene.bigmode, cùng công thức theo --bx). bigFitCalc() đặt l / w của khung theo BX hiện tại. */
const BIGP = {l:427, t:64, w:426, h:656, table:498};   // khung (toạ độ màn hình); table: mép bàn, y trong khung
const BIG_RIB = 72;   // khoảng cách vân dọc tường khung giữa (cột trái 48) — đổi thì đổi cả .bp-ribs trong style.css
const BIG_H = 360, BIG_LIFT = 72, BIG_R = 34;            // cốc cao; đun thì nhấc lên chừng này (lên lưới kiềng); bán kính góc đáy
const BIG_CUP = {x:78, w:270};                           // cốc: mép trái trong khung, bề rộng (giữa khung)
const bigTop = () => BIGP.table - 6 - BIG_H - (lab.heaterOn ? BIG_LIFT : 0);   // mép trên thân cốc, trong khung
// dụng cụ trên mặt bàn: đáy chung (BIG_ROW); [chỗ, dụng cụ của ngày] — chỉ dụng cụ hôm nay có, chia đều bề ngang khung.
// Đũa khuấy bên trái, đèn cồn và nguồn điện phân ở giữa, nắp ngoài cùng bên phải (mở nắp ra là nắp bay về đó)
const BIG_ROW = 640, BIG_TOOLS = [['rod'], ['heat', 'heat'], ['elec', 'elec'], ['lid', 'gas']], BIG_SLOT = {};   // BIG_SLOT: tâm x từng chỗ
let bigBX = null;   // BX lúc dựng khung lần cuối
// khung giữa = 1/3 bề ngang màn; cốc ở giữa khung, chỗ dụng cụ giãn theo bề rộng khung
function bigFitCalc(){
  const third = (1280 + 2*BX) / 3;
  BIGP.l = Math.round(third - BX); BIGP.w = Math.round(third);
  BIG_CUP.x = Math.round((BIGP.w - BIG_CUP.w) / 2);
  const keys = BIG_TOOLS.filter(([, t]) => !t || (lab && lab.day.tools.includes(t))).map(([k]) => k);
  Object.keys(BIG_SLOT).forEach(k => delete BIG_SLOT[k]);
  keys.forEach((k, i) => BIG_SLOT[k] = Math.round(BIGP.w * (i + .5) / keys.length));
  bigBX = BX;
}
// kính & găng bám góc trái khung; công tắc tủ hút bám góc phải
function bigWallPos(){
  [['#goggles', 6], ['#hoodsw', -63]].forEach(([q, d]) => {
    const el = G.querySelector(q); if(el) el.style.left = (d > 0 ? BIGP.l + d : BIGP.l + BIGP.w + d) + 'px'; });
}
// đổi cỡ màn giữa ca (xoay máy, kéo cửa sổ): dựng lại khung theo bề ngang mới, giữ nguyên chất trong cốc
function bigRefit(){
  const P = G.querySelector('#bigpanel'); if(!P || BX === bigBX) return;
  bigFitCalc();
  P.outerHTML = bigPanelHTML();
  if(lab) lab.tutKey = null;
  bigWallPos(); bigBindings(); updateBeaker();
}
// lòng cốc (toạ độ thân cốc): đáy trong, và chiều cao ứng với mức đầy nhất của thang cũ (196) — mặt nước / lớp rắn tính theo đây
const BIG_FLOOR = BIG_H - 7, BIG_FILL = BIG_H - 7 - 26;
// ---- ba lớp chất ----
const PH_NAME = {gas:'gas', liquid:'liquid', solid:'solid'}, PH_SEL = {gas:'gas', liquid:'beaker', solid:'solid'};
// cốc có chất lỏng: cả khi đang điện phân mà dung dịch chỉ còn ở hai cực (kiềm / axit sinh ra, nước rót vào đã hết)
const bigWet = () => Object.keys(lab.mix).some(f => lab.mix[f] > 0 && (CHEMS[f].s === 'l' || CHEMS[f].s === 'd'))
  || (!!lab.ele && ['cat', 'an'].some(s => tot(elePh(s, 'liquid')) > 0));
// chất f trong lab.mix thuộc lớp nào: chất rắn tan mà cốc khô thì vẫn là chất rắn; có nước thì nó tan vào lớp lỏng
const bigPhaseOf = (f, wet) => CHEMS[f].s === 'k' ? 'gas' : isPrecip(f) || (CHEMS[f].s === 'r' && !wet) ? 'solid' : 'liquid';
function bigPhases(){
  const P = {gas:{}, liquid:{}, solid:{}}, wet = bigWet(), und = lab.undissolved;
  Object.keys(lab.mix).forEach(f => { if(lab.mix[f] > 0) P[bigPhaseOf(f, wet)][f] = lab.mix[f]; });
  Object.keys(und).forEach(f => { if(und[f] > 0) P.solid[f] = RQ((P.solid[f] || 0) + und[f]); });   // chưa tan: nằm dưới đáy
  return P;
}
// màu của một lớp: chất nhiều nhất (lớp lỏng bỏ qua nước — nước trong thì màu nước); khí: khí có màu (Cl₂, NO₂) lẫn với khí
// không màu thì vẫn thấy màu của nó
const bigColor = (p, ph) => { let best = null;
  const tinted = ph === 'gas' && Object.keys(p).some(f => p[f] > 0 && !lightHex(CHEMS[f].c));
  Object.keys(p).forEach(f => { if(ph === 'liquid' && f === 'H2O') return; if(tinted && lightHex(CHEMS[f].c)) return;
    if(!best || p[f] > p[best]) best = f; });
  const c = best ? CHEMS[best].c : ph === 'liquid' ? '#cfe6f2' : '#ddd';
  return ph === 'gas' && lightHex(c) ? '#a9bcc6' : c; };   // khí không màu (H₂, O₂…): xám xanh nhạt cho còn thấy
// lấy hết một lớp ra khỏi cốc (giao xong / đổ bồn)
function bigTake(ph){
  const wet = bigWet();
  Object.keys(lab.mix).forEach(f => { if(bigPhaseOf(f, wet) === ph) delete lab.mix[f]; });
  if(ph === 'solid'){ lab.undissolved = {}; lab.dissolveTotal = 0; }
  if(ph === 'liquid'){ lab.dac = {}; lab.waterIn = false; lab.steam = false; lab.elecW = 0; }
  if(!tot(lab.mix) && !tot(lab.undissolved)) lab.firstPour = null;
  lab.lastWhy = '';
}
// ph: một lớp của cốc ('gas' | 'liquid' | 'solid') hoặc chất ở một cực khi điện phân ('cat:gas', 'an:liquid', …)
const heldPh = h => h.includes(':') ? h.split(':')[1] : h;
const heldCont = h => h.includes(':') ? eleCont(...h.split(':')) : bigPhases()[h];
function servePhase(ph){
  if(ph.includes(':')){ const [s, p] = ph.split(':'); serve({cont:eleCont(s, p), sel:PH_SEL[p], take:() => eleTakeAll(s, p)}); return; }
  serve({cont:bigPhases()[ph], sel:PH_SEL[ph], take:() => bigTake(ph)});
}
function dumpPhase(ph){
  if(!tot(heldCont(ph))) return;
  const cell = ph.includes(':') ? ph.split(':') : null;
  if(cell) eleTakeAll(...cell); else bigTake(ph);
  const sk = G.querySelector('#sinksvg');
  if(sk){ sk.style.setProperty('--splash', 1); setTimeout(() => sk.style.setProperty('--splash', 0), 800); }
  SFX.splash(); toast('Poured the ' + (cell ? PH_NAME[cell[1]] + ' at the ' + ELE_NAME[cell[0]] : PH_NAME[ph] + ' layer') + ' into the Sink.');
  updateBeaker();
}
/* ---- ĐIỆN PHÂN TRONG CỐC TO: màng ngăn, chất dồn về hai cực ----
   Chất sinh ra ở cực âm (catot, bị khử): khí H₂, kim loại, kiềm (Na⁺ kéo về catot, nước bị khử thành H₂ + OH⁻). Ở cực dương
   (anot, bị oxi hoá): khí O₂, Cl₂ và axit (nước bị oxi hoá thành O₂ + H⁺). Mỗi cực giữ chất của nó ở lab.ele[cat / an].
   Vẽ như mọi chất trong cốc to: khí là đám khí trong nửa cốc của cực đó, chất tan (NaOH, H₂SO₄) nằm trong dung dịch của ngăn
   đó (nửa cốc đổi màu), kim loại bám vào điện cực. Dung dịch của một ngăn = dung dịch chung (lab.mix) + chất tan của cực đó. */
const ELE_NAME = {cat:'cathode', an:'anode'};
const BIG_EL = {cat:.27, an:.73}, BIG_EL_BOT = BIG_FLOOR - 46;   // tâm x điện cực (phần bề ngang cốc), đáy điện cực
const elecSide = f => f === 'H2' || CHEMS[f].b || (CHEMS[f].s === 'r' && !CHEMS[f].sol) ? 'cat' : 'an';
const elePhOf = f => CHEMS[f].s === 'k' ? 'gas' : isPrecip(f) ? 'solid' : 'liquid';
// chất ở một cực theo lớp: khí (bên trên cực), rắn (bám vào điện cực), lỏng (tan quanh điện cực)
function elePh(s, ph){
  const o = {}, E = (lab.ele || {})[s] || {};
  Object.keys(E).forEach(f => { if(E[f] > 0 && elePhOf(f) === ph) o[f] = E[f]; });
  return o;
}
function eleTake(s, ph){ Object.keys(lab.ele[s]).forEach(f => { if(elePhOf(f) === ph) delete lab.ele[s][f]; }); lab.lastWhy = ''; }
// thứ cầm được ở một cực: khí / kim loại của riêng cực đó; dung dịch thì là dung dịch chung cộng chất tan của cực đó
function eleCont(s, ph){
  if(ph !== 'liquid') return elePh(s, ph);
  const o = Object.assign({}, bigPhases().liquid), e = elePh(s, 'liquid');
  Object.keys(e).forEach(f => o[f] = RQ((o[f] || 0) + e[f]));
  return o;
}
function eleTakeAll(s, ph){ eleTake(s, ph); if(ph === 'liquid') bigTake('liquid'); }
// rút nguồn: hai ngăn hoà lại vào dung dịch chung (chạy phản ứng như thường); khí mà cốc không đậy nắp thì bay mất
function eleMerge(){
  const gone = [];
  let any = false;
  ['cat', 'an'].forEach(s => Object.keys(lab.ele[s]).forEach(f => { const q = lab.ele[s][f]; if(!(q > 0)) return;
    if(CHEMS[f].s === 'k' && !lab.catcher){ gone.push(f); return; }
    lab.mix[f] = RQ((lab.mix[f] || 0) + q); any = true; }));
  lab.ele = {cat:{}, an:{}}; lab.eleShown = {};
  if(gone.length){ bigGasOut(bigColor(Object.fromEntries(gone.map(f => [f, 1])), 'gas'), 'top');
    notify('Electrodes removed — ' + [...new Set(gone)].map(sub).join(', ') + ' gas escaped (beaker had no Lid).'); }
  if(any){ const more = []; runReactions(more); if(more.length) eqPop(more); }
}
// ion chạy về hai cực: chấm màu của chất sắp sinh ra ở cực đó bơi từ khắp dung dịch tới điện cực rồi tan vào; chất khí thì
// sau đó sủi bọt dọc điện cực lên mặt nước. Chỉ là hình (SVG + WAAPI), không đụng tới số liệu
function bigIons(r){
  const cup = G.querySelector('#bigBeaker'), g = cup && cup.querySelector('#bp-ions'); if(!g || BIG_CALM) return;
  const W = BIG_CUP.w, NS = 'http://www.w3.org/2000/svg', surf = lab.bbL ? BIG_FLOOR - lab.bbL*BIG_FILL : BIG_FLOOR - 60;
  const dot = (x, y, rad, col) => { const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); c.setAttribute('r', rad); c.setAttribute('fill', col);
    c.setAttribute('stroke', BIG_INK); c.setAttribute('stroke-width', 1.5); g.appendChild(c); return c; };
  const gone = a => a.finished.then(() => a.effect.target.remove(), () => a.effect.target.remove());
  ['cat', 'an'].forEach(s => {
    const x = W*BIG_EL[s], side = s === 'cat' ? 9 : -9;
    Object.keys(r.pr).filter(f => elecSide(f) === s).forEach((f, pi) => {
      const col = bigColor({[f]:1}, elePhOf(f) === 'gas' ? 'gas' : 'solid');
      for(let k = 0; k < 7; k++){
        const x0 = 16 + Math.random()*(W - 32), y0 = surf + 14 + Math.random()*Math.max(10, BIG_FLOOR - surf - 28);
        const y1 = Math.max(surf + 12, Math.min(BIG_EL_BOT - 4, y0 + (Math.random() - .5)*70)), to = 'translate(' + (x + side - x0).toFixed(1) + 'px,' + (y1 - y0).toFixed(1) + 'px)';
        gone(dot(x0, y0, 5, col).animate([{transform:'translate(0,0)', opacity:0}, {opacity:1, offset:.15}, {transform:to, opacity:1, offset:.85}, {transform:to, opacity:0}],
          {duration:950 + Math.random()*300, delay:k*70 + pi*140, easing:BIG_EASE_OUT, fill:'both'}));
      }
      if(elePhOf(f) === 'gas') for(let k = 0; k < 7; k++){
        const y0 = BIG_EL_BOT - 10 - Math.random()*Math.max(10, BIG_EL_BOT - surf - 40);
        gone(dot(x + side*1.1, y0, 3.5, '#fffdf5').animate([{transform:'translate(0,0)', opacity:0}, {opacity:.9, offset:.2}, {transform:'translate(0,' + (surf - y0 - 6).toFixed(1) + 'px)', opacity:0}],
          {duration:700, delay:850 + k*110, easing:'ease-in', fill:'both'}));
      }
    });
  });
}
// vẽ chất ở từng cực (gọi từ paintBig; surf: mặt chất lỏng hoặc null, gh: chiều cao phần khí trên mặt chất lỏng):
// khí → đám khí trong nửa cốc của cực đó (bigCloudBox, như mọi khí trong cốc to); chất tan → nửa cốc đó đổi màu theo dung
// dịch của ngăn; kim loại → lớp bám quanh điện cực. Chất tan / kim loại mới về thì hiện sau một nhịp cho ion kịp bơi tới
function bigCellPaint(cup, surf, gh){
  if(!cup.querySelector('[data-cell]')) return;
  const on = !!lab.elecOn, wet = surf != null;
  lab.eleShown = lab.eleShown || {};
  const late = (el, key, n) => { el.style.transitionDelay = n > (lab.eleShown[key] || 0) + 1e-6 ? '.8s' : '0s'; lab.eleShown[key] = n; };
  ['cat', 'an'].forEach(s => {
    const g = elePh(s, 'gas'), ng = tot(g);
    bigCloudBox(cup.querySelector('.bp-ecl[data-side="' + s + '"]'), ng, bigColor(g, 'gas'), gh, 'bottom');
    const gr = cup.querySelector('[data-cell="' + s + ':gas"]');
    gr.setAttribute('height', Math.max(0, gh).toFixed(1)); gr.style.pointerEvents = on && ng ? 'auto' : 'none';
    const lq = cup.querySelector('[data-cell="' + s + ':liquid"]'), nl = tot(elePh(s, 'liquid'));
    late(lq, s + 'l', nl);
    lq.style.opacity = nl && wet ? 1 : 0; lq.style.pointerEvents = on && wet && nl ? 'auto' : 'none';
    if(wet){ lq.setAttribute('y', (surf + 3).toFixed(1)); lq.setAttribute('height', Math.max(0, BIG_FLOOR + 6 - surf).toFixed(1)); }
    if(nl) lq.setAttribute('fill', bigColor(eleCont(s, 'liquid'), 'liquid'));
    const sd = elePh(s, 'solid'), ns = tot(sd), sg = cup.querySelector('[data-cell="' + s + ':solid"]');
    late(sg, s + 's', ns);
    sg.style.opacity = ns ? 1 : 0; sg.style.pointerEvents = ns ? 'auto' : 'none';
    if(ns){ sg.querySelector('.bp-cs').setAttribute('fill', bigColor(sd, 'solid'));
      // bám từ đầu dưới điện cực lên, dày theo lượng (không lên quá mặt nước)
      const y0 = Math.max(wet ? surf + 16 : 120, BIG_EL_BOT + 8 - Math.min(170, 46 + ns*34)), h = BIG_EL_BOT + 8 - y0;
      sg.querySelectorAll('rect').forEach(rc => { rc.setAttribute('y', y0.toFixed(1)); rc.setAttribute('height', Math.max(0, h).toFixed(1)); }); }
  });
}
// cốc không đậy nắp: khí trong cốc bay ra hết (mở nắp, hay rót / tạo khí khi chưa đậy); from: khí bốc lên từ đâu (bigGasOut)
function bigVent(why, from = 'all'){
  const ks = Object.keys(lab.mix).filter(f => CHEMS[f].s === 'k' && lab.mix[f] > 0);
  if(!ks.length) return;
  bigGasOut(bigColor(Object.fromEntries(ks.map(f => [f, lab.mix[f]])), 'gas'), from);
  ks.forEach(f => delete lab.mix[f]);
  notify(why + ' — ' + ks.map(sub).join(', ') + ' gas escaped.');
}
/* ---- Khí trong cốc to: đám khí mềm như mô phỏng ----
   Mỗi cụm là một vệt tròn loang màu khí (radial-gradient, không dùng bộ lọc làm mờ); mọi chuyển động chỉ là transform /
   opacity của phần tử HTML nên card đồ hoạ tự chạy, máy không phải vẽ lại cốc mỗi khung hình (xem sw / SMIL cũ: lag).
   Khí VÀO (lab.gasFrom: 'top' rót ở miệng cốc, 'bottom' phản ứng sinh ra ở mặt chất lỏng): một cụm đặc hiện ở chỗ đó, nở to
   và loang ra lấp chỗ trống dưới nắp, rồi cả đám cuộn nhẹ mãi. Khí THOÁT (bigGasOut): các cụm bốc khỏi miệng cốc, tan dần.
   BIG_PUFFS: [x %, y % của phần khí, rộng px, độ đậm, kiểu cuộn 1..3] — cụm đầu là lớp sương nền phủ cả phần khí (đám khí
   liền một khối), rồi các cụm to chồng lên nhau, vài cụm nhỏ đậm cho đám khí có chỗ dày chỗ mỏng. */
const BIG_PUFFS = [[50, 50, 460, .55, 2],
                   [22, 16, 230, .7, 1], [62, 12, 250, .65, 3], [84, 40, 210, .7, 2], [30, 46, 260, .7, 2], [70, 64, 240, .7, 1],
                   [18, 80, 220, .65, 3], [55, 88, 250, .65, 2],
                   [42, 30, 140, .85, 3], [78, 26, 120, .8, 1], [36, 68, 140, .85, 1], [62, 42, 120, .8, 2]];
const bigPuffHTML = (x, y, w, o, d, k) => '<i class="bp-pf" style="left:' + x + '%;top:' + y + '%;width:' + w + 'px;height:' + Math.round(w*.78) + 'px">'
  + '<i class="bp-pfa"><i class="bp-pfb d' + d + '" style="opacity:' + o + ';animation-duration:' + (7 + (k*37 % 50)/10).toFixed(1) + 's;animation-delay:-'
  + (k*1.7 % 9).toFixed(1) + 's"></i></i></i>';
const BIG_EASE_OUT = 'cubic-bezier(.2,.75,.3,1)';
// chỗ khí vào / thoát, trong toạ độ phần khí (gốc ở mép trái trên của lòng cốc, cao gh)
const bigInlet = (from, w, gh) => from === 'top' ? [w/2, 14] : [w/2 + (Math.random() - .5)*w*.5, Math.max(14, gh - 10)];
// cả đám khí mới: từng cụm bắt đầu nhỏ, đặc ở chỗ khí vào rồi bung ra chỗ của nó — đặc rồi loãng dần, như khí khuếch tán
function bigCloudIn(box, from, gh){
  const w = box.offsetWidth, [ix, iy] = bigInlet(from, w, gh);
  box.querySelectorAll('.bp-pf').forEach((pf, k) => {
    const x = parseFloat(pf.style.left)/100*w, y = parseFloat(pf.style.top)/100*gh;
    pf.firstChild.getAnimations().forEach(a => a.cancel());   // bỏ dáng còn giữ lại từ lần khí thoát trước (fill forwards)
    pf.firstChild.animate([{transform:'translate(' + (ix - x).toFixed(0) + 'px,' + (iy - y).toFixed(0) + 'px) scale(.15)', opacity:0},
                           {opacity:1, offset:.08}, {transform:'none', opacity:1}],
      {duration:1600 + k*110 + Math.random()*500, delay:k*40, easing:BIG_EASE_OUT, fill:'backwards'});
  });
}
// thêm khí vào đám đang có: vài cụm đặc nở từ chỗ khí vào, loang rồi hoà vào đám (tự gỡ khi xong)
function bigInflow(box, from, gh){
  const w = box.offsetWidth, [ix, iy] = bigInlet(from, w, gh);
  for(let k = 0; k < 4; k++){
    const tx = w*(.15 + Math.random()*.7), ty = gh*(.15 + Math.random()*.7), sz = 120 + Math.random()*70;
    box.insertAdjacentHTML('beforeend', bigPuffHTML((tx/w*100).toFixed(1), (ty/Math.max(gh, 1)*100).toFixed(1), Math.round(sz), .75, 1 + k % 3, k + 3));
    const pf = box.lastElementChild; pf.classList.add('tmp');
    pf.firstChild.animate([{transform:'translate(' + (ix - tx).toFixed(0) + 'px,' + (iy - ty).toFixed(0) + 'px) scale(.15)', opacity:0},
                           {opacity:1, offset:.2}, {transform:'none', opacity:0}],
      {duration:1900 + Math.random()*600, delay:k*90, easing:BIG_EASE_OUT, fill:'both'}).onfinish = () => pf.remove();
  }
}
/* khí thoát khỏi cốc: from 'all' = cả đám đang nằm dưới nắp (mở nắp), 'top' = rót vào miệng cốc chưa đậy, 'bottom' = phản ứng
   sinh ra ở mặt chất lỏng mà chưa đậy. Hai phần nối nhau:
   (1) trong lòng cốc — còn bị cắt theo thành cốc: khí dâng lên miệng cốc ('all': cả đám đang có; 'bottom': làn khí từ mặt nước);
   (2) trên miệng cốc — không cắt: từng cụm nhỏ bốc lên, nở ra, tan hết trước khi chạm mép trên khung. */
function bigGasOut(col, from){
  const cup = G.querySelector('#bigBeaker'); if(!cup || BIG_CALM) return;
  const cl = cup.querySelector('.bp-cloud'), box = cl && cl.querySelector('.bp-cloudin:not(.bp-ecl)'); if(!box) return;
  const w = cl.offsetWidth, gh = box.offsetHeight || cl.offsetHeight, rise = Math.min(90, bigTop() - 60);
  const layer = (parent, before) => { const d = document.createElement('div'); d.className = 'bp-cloudout';
    d.style.cssText = 'left:' + (parent === cl ? 0 : cl.style.left) + ';top:' + (parent === cl ? 0 : cl.style.top) + ';width:' + w + 'px;height:' + gh + 'px;color:' + col;
    parent.insertBefore(d, before || null); return d; };
  const puff = (d, x, y, sz, k) => { d.insertAdjacentHTML('beforeend', bigPuffHTML((x/w*100).toFixed(1), (y/Math.max(gh, 1)*100).toFixed(1), Math.round(sz), .75, 1 + k % 3, k));
    return d.lastElementChild.firstChild; };
  const done = (d, runs) => Promise.allSettled(runs.map(a => a.finished)).then(() => d.remove());   // gỡ khi các cụm đã tan hết
  // (1) trong lòng cốc
  let lag = 0;
  if(from === 'all'){
    // đám dưới nắp dâng lên, cụm trên ra trước; cả khối mờ dần theo (.vent: mờ chậm hơn thường)
    box.classList.add('vent'); setTimeout(() => box.classList.remove('vent'), 1500);
    box.querySelectorAll('.bp-pf.tmp').forEach(e => e.remove());   // cụm tạm của lần thêm khí còn đang loang
    box.querySelectorAll('.bp-pf').forEach(pf => { const y = parseFloat(pf.style.top)/100*gh;
      pf.firstChild.getAnimations().forEach(a => a.cancel());
      pf.firstChild.animate([{transform:'none'}, {transform:'translateY(' + (-(y + 90)).toFixed(0) + 'px) scale(1.15)'}],
        {duration:700 + y*2.2, easing:'cubic-bezier(.45,0,.6,1)', fill:'forwards'}); });
    lag = 150;
  } else if(from === 'bottom'){
    const d = layer(cl), runs = [];
    for(let k = 0; k < 5; k++){ const x = w*(.25 + Math.random()*.5), sz = 90 + Math.random()*40;
      runs.push(puff(d, x, gh - 12, sz, k).animate([{transform:'scale(.3)', opacity:0}, {opacity:.9, offset:.15},
        {transform:'translateY(' + (-(gh + 40)).toFixed(0) + 'px) scale(1.4)', opacity:.6}],
        {duration:900 + gh*1.5, delay:k*70, easing:'cubic-bezier(.35,0,.6,1)', fill:'both'})); }
    done(d, runs);
    lag = 350 + gh*1.2;   // làn khí lên tới miệng cốc thì mới bốc ra
  }
  // (2) trên miệng cốc
  const d = layer(cup, cup.querySelector('.bp-front')), runs = [];
  for(let k = 0; k < 7; k++){ const x = w/2 + (k - 3)*22 + (Math.random() - .5)*14;
    runs.push(puff(d, x, 10, 100 + k*9, k).animate([{transform:'scale(.35)', opacity:0}, {opacity:.9, offset:.15},
      {transform:'translate(' + ((k - 3)*14 + (Math.random() - .5)*50).toFixed(0) + 'px,' + (-(rise + 10 + Math.random()*25)).toFixed(0) + 'px) scale(1.6)', opacity:0}],
      {duration:1500 + Math.random()*600, delay:lag + k*90, easing:'cubic-bezier(.3,.55,.4,1)', fill:'both'})); }
  done(d, runs);
}
// trạng thái khí → đám khí: cao đúng phần khí, màu khí, đậm theo lượng; lượng tăng thì chạy hiệu ứng khí vào
function bigCloud(cup, gas, col, gh){
  bigCloudBox(cup.querySelector('.bp-cloudin:not(.bp-ecl)'), gas, col, gh, lab.gasFrom || 'top');
  lab.gasFrom = null;
}
// một khung khí (.bp-cloudin): khí chung của cốc, hay khí ở một cực khi điện phân (.bp-ecl, nửa cốc)
function bigCloudBox(box, gas, col, gh, from){
  if(!box) return;
  // khí ở một cực nằm trong nửa cốc: cụm nhỏ lại cho còn ra dáng đám khí, không thành một mảng màu
  const sc = box.classList.contains('bp-ecl') ? .42 : 1;
  if(!box.firstChild) box.innerHTML = BIG_PUFFS.map(([x, y, w, o, d], k) => bigPuffHTML(x, y, Math.round(w*sc), o, d, k)).join('');
  const prev = box._gas || 0, more = gas > prev + 1e-6 && !BIG_CALM && gh > 20, fresh = more && prev <= 0;
  box._gas = gas;
  // khí mới: cả đám hiện đủ đậm ngay (từng cụm tự hiện dần ở chỗ khí vào) — không mờ dần cả khối, không đổi màu từ xám
  if(fresh){ box.classList.add('in'); setTimeout(() => box.classList.remove('in'), 700); }
  box.style.height = gh.toFixed(1) + 'px';
  if(gas) box.style.color = col;   // hết khí: giữ màu cũ cho đám khí mờ đi đúng màu (bigColor của lớp rỗng là xám)
  // khí có màu (Cl₂, NO₂) đậm như ảnh mô phỏng; khí không màu (bigColor trả xám xanh) chỉ là làn sương nhạt cho còn thấy
  const tint = col !== '#a9bcc6';
  box.style.opacity = gas ? (tint ? Math.min(1, .8 + gas*.1) : Math.min(.5, .32 + gas*.08)).toFixed(2) : 0;
  if(more){ if(fresh) bigCloudIn(box, from, gh); else bigInflow(box, from, gh); }
}
// hình học cốc to trên màn hình — cùng dạng beakerGeo(): tâm, miệng, đáy lòng cốc, nửa bề rộng lòng, mặt chất lỏng / chất rắn
function bigGeo(){
  const c = BIG_CUP, top = BIGP.t + bigTop(), floor = top + BIG_FLOOR;
  return {x: BIGP.l + c.x + c.w/2, mouth: top + 4, floor, rx: c.w/2 - 16, ry: 5,
          surf: lab.bbL ? floor - lab.bbL * BIG_FILL : null, solid: floor - (lab.bbS || 0) * BIG_FILL, z: 56};
}
const inBig = p => { const g = bigGeo(); return Math.abs(p.x - g.x) < g.rx + 8 && p.y > g.mouth && p.y < g.floor; };
const BIG_INK = '#3b3025', BIG_GL = '#eef8fa';
// nắp kính phẳng: tấm đậy rộng w (thò ra hai bên miệng cốc), núm cầm ở giữa; gốc toạ độ ở giữa mép dưới tấm đậy
const bigLidArt = w => '<rect x="' + (-w/2 - 12) + '" y="-18" width="' + (w + 24) + '" height="16" rx="8" fill="' + BIG_GL + '" stroke="' + BIG_INK + '" stroke-width="4"/>'
  + '<path d="M' + (-w/2) + ',-12 L' + (w/2 - 30) + ',-12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>'
  + '<path d="M-22,-17 L-16,-34 Q0,-40 16,-34 L22,-17 Z" fill="' + BIG_GL + '" stroke="' + BIG_INK + '" stroke-width="4" stroke-linejoin="round"/>';
const BIG_ART = {
  // đũa khuấy nằm trên bàn: nghiêng ~54° (xoay 30° ngược chiều kim đồng hồ so với bản cũ ~24°), cùng độ dài
  rod:  '<svg viewBox="0 0 67 87" aria-hidden="true"><path d="M8.0,79.2 L59.3,8.0" stroke="' + BIG_INK + '" stroke-width="9" stroke-linecap="round"/><path d="M8.0,79.2 L59.3,8.0" stroke="' + BIG_GL + '" stroke-width="4.5" stroke-linecap="round"/></svg>',
  rodV: '<svg width="18" height="160" viewBox="0 0 18 160" aria-hidden="true"><path d="M9,6 L9,154" stroke="' + BIG_INK + '" stroke-width="9" stroke-linecap="round"/><path d="M9,6 L9,154" stroke="' + BIG_GL + '" stroke-width="4.5" stroke-linecap="round"/></svg>',
  // đèn cồn: biểu tượng NGỌN LỬA ba chỏm (trái thấp, giữa cao nhất, phải vừa), ba lớp đỏ cam · cam · vàng, nét mực như mọi
  // dụng cụ trên bàn
  heat: '<svg viewBox="0 0 60 76" aria-hidden="true">'
    + '<path d="M30,73 C14,73 6,62 6,49 C6,40 9,33 12,23 C15,29 18,33 21,35 C21,24 25,13 31,2 C37,13 40,22 40,32 C43,29 46,25 49,18 C53,29 54,40 54,49 C54,62 46,73 30,73 Z" fill="#f07a3a" stroke="' + BIG_INK + '" stroke-width="4" stroke-linejoin="round"/>'
    + '<path d="M30,68 C20,68 13.5,61 13.5,52 C13.5,46 15.5,41 17.5,36 C19.5,40 22,43 25,44 C25,36 27.5,28 31,20 C35,28 37,35 36.5,42 C39,40 41,37 43,33 C45.5,40 46.5,46 46.5,52 C46.5,61 40,68 30,68 Z" fill="#ffb347"/>'
    + '<path d="M30,66 C24,66 21,61 21,56 C21,51 24,48 26,44 C28,48 30,50 32,47 C36,50 39,54 39,57 C39,62 35,66 30,66 Z" fill="#fff1a8"/></svg>',
  lid:  '<svg viewBox="-62 -44 124 46" aria-hidden="true">' + bigLidArt(96) + '</svg>',
  // nguồn điện phân: biểu tượng TIA SÉT vàng (cùng dáng tia sét trên nút pin điện phân), vẽ nét mực
  elec: '<svg viewBox="0 0 50 76" aria-hidden="true">'
    + '<path d="M31,4 L6,42 L22,42 L17,72 L44,30 L28,30 Z" fill="#f4cf5e" stroke="' + BIG_INK + '" stroke-width="4" stroke-linejoin="round"/>'
    + '<path d="M27,12 L13,35" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/></svg>'
};
// hình một lớp chất đang cầm trên tay (kéo ra khỏi cốc): giọt lỏng, đám khí, đụn chất rắn — tô màu của lớp
const BIG_BLOB = {
  liquid: [70, 84, c => '<path d="M35,5 C35,5 9,40 9,57 A26,26 0 0 0 61,57 C61,40 35,5 35,5 Z" fill="' + c + '" stroke="' + BIG_INK + '" stroke-width="3.5" stroke-linejoin="round"/>'
    + '<path d="M22,52 Q22,40 30,30" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>'],
  gas: [96, 66, c => '<path d="M22,56 A16,16 0 0 1 18,25 A20,20 0 0 1 54,15 A19,19 0 0 1 83,31 A13,13 0 0 1 79,56 Z" fill="' + c + '" fill-opacity=".75" stroke="' + BIG_INK + '" stroke-width="3.5" stroke-linejoin="round"/>'
    + '<path d="M24,54 A14,14 0 0 1 20,27 A18,18 0 0 1 54,17 A17,17 0 0 1 81,32 A11,11 0 0 1 78,54 Z" fill="url(#bpgas)"/>'
    + '<path d="M30,26 A12,12 0 0 1 46,20" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>'],
  solid: [88, 54, c => '<path d="M6,50 Q12,24 28,27 Q36,9 52,17 Q70,10 74,29 Q86,33 82,50 Z" fill="' + c + '" stroke="' + BIG_INK + '" stroke-width="3.5" stroke-linejoin="round"/>'
    + '<path d="M8,49 Q13,26 28,29 Q36,12 52,19 Q69,13 73,30 Q84,34 80,49 Z" fill="url(#bpgrain)"/>']
};
const bigBlobSVG = (ph, col) => { const [w, h, art] = BIG_BLOB[ph];
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" overflow="visible" aria-hidden="true">' + art(col) + '</svg>'; };
// mặt lớp chất rắn lắng ở đáy cốc to: gợn lổn nhổn, luôn đủ 12 đoạn để `d` chuyển mượt khi dày lên / mỏng đi
const bigSedPath = (W, y) => { let d = 'M0,' + (BIG_H + 4) + ' L0,' + y.toFixed(1);
  for(let i = 0; i < 12; i++){ const x0 = W*i/12, x1 = W*(i + 1)/12;
    d += ' Q' + ((x0 + x1)/2).toFixed(1) + ',' + (y - (i % 3 === 1 ? 7 : 3)).toFixed(1) + ' ' + x1.toFixed(1) + ',' + y.toFixed(1); }
  return d + ' L' + W + ',' + (BIG_H + 4) + ' Z'; };
// ---- mặt nước: phẳng lặng; có gì khuấy động (rót, khuấy, sủi bọt, đốt) thì gợn sóng rồi lặng dần ----
// sóng sin biên độ A (0 = phẳng), lệch pha ph, bước sóng 60; body: cả khối nước bên dưới mặt
const bigWave = (W, A, ph, body) => { let d = '';
  for(let x = -10; x <= W + 10; x += 10) d += (d ? ' L' : 'M') + x + ',' + (A * Math.sin(x / 60 * 2*Math.PI + ph)).toFixed(2);
  return body ? d + ' L' + (W + 10) + ',' + (BIG_H + 20) + ' L-10,' + (BIG_H + 20) + ' Z' : d; };
const BIG_CALM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// khuấy động mặt nước (a: biên độ, đơn vị viewBox cốc ≈ px): sóng tắt dần theo hàm mũ; đang đun thì sôi lăn tăn mãi
function bigSlosh(a){
  const L = lab; if(!L || !L.big || BIG_CALM) return;
  L.bbA = Math.max(L.bbA || 0, a);
  if(L.bbRaf) return;
  let last = performance.now();
  const step = now => {
    if(lab !== L){ L.bbRaf = 0; return; }   // sang ca khác: vòng này thôi
    const dt = Math.min(.1, (now - last) / 1000), rest = L.heaterOn && bigWet() ? 1.2 : 0;
    last = now;
    if(L.timer !== null){ L.bbA = rest + (L.bbA - rest) * Math.exp(-dt / .7); L.bbPh = (L.bbPh || 0) + dt * 4; }   // tạm nghỉ: sóng đứng yên
    const done = !rest && L.bbA < .05;
    if(done) L.bbA = 0;
    const g = G.querySelector('#bp-liqg');
    if(g){ const W = BIG_CUP.w, line = bigWave(W, L.bbA, L.bbPh || 0);
      g.querySelector('.bp-lf').setAttribute('d', bigWave(W, L.bbA, L.bbPh || 0, true));
      g.querySelector('.bp-lw').setAttribute('d', line); g.querySelector('.bp-li').setAttribute('d', line); }
    L.bbRaf = done || !g ? 0 : requestAnimationFrame(step);
  };
  L.bbRaf = requestAnimationFrame(step);
}
// ---- ĐỐT BẰNG ĐÈN CỒN: cốc khô có chất cháy được và khí O₂ / Cl₂ (đậy nắp) — đun một lúc thì chất rắn nóng đỏ rồi bén lửa ----
const BURN_GAS = ['O2', 'Cl2'];   // khí duy trì sự cháy
// phải đun bao lâu (giây) chất mới bén lửa: chất cháy mạnh (Mg, kim loại kiềm, photpho) gần như bén ngay,
// than, sắt, đồng… phải đun lâu
const IGNITE_S = {Mg:.22, Na:.22, K:.22, P:.6, S:1.9, Al:2.6, Zn:2.6, C12H22O11:2.6, C:3, Fe:3, Cu:3};
const igniteS = f => IGNITE_S[f] || 2.25;
// đốm nóng đỏ ở mặt lớp rắn đang đun, to dần theo k (0..1); bigEmber(null): tắt
function bigEmber(x, y, k){
  let e = G.querySelector('.bp-ember');
  if(x === null){ if(e) e.remove(); return; }
  if(!e){ e = document.createElement('div'); e.className = 'bp-ember'; G.appendChild(e); }
  e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--k', k.toFixed(2));
}
// phản ứng cháy chạy được ngay lúc này: chất rắn khô trong cốc + khí O₂ / Cl₂ trong lớp khí
function bigBurnRx(){
  const P = bigPhases(), has = (box, f) => (box[f] || 0) > 0.009;
  return REACTIONS.find(r => r.burn && Object.keys(r.rg).some(f => CHEMS[f].s !== 'k')
    && Object.keys(r.rg).every(f => CHEMS[f].s === 'k' ? has(P.gas, f) : has(P.solid, f)));
}
// chất rắn bén lửa: chạy hết các phản ứng cháy được (hết chất cháy hay hết khí thì lửa tắt), lửa liếm mặt lớp rắn
function bigBurn(){
  const mix = lab.mix, und = lab.undissolved, fired = [], obs = [];
  let fuel = null;
  for(let pass = 0; pass < 4; pass++){
    const r = bigBurnRx(); if(!r) break;
    Object.keys(r.rg).forEach(f => { if(und[f] > 0){   // chất rắn khô còn nằm ở lab.undissolved: dồn vào mix cho phản ứng lấy
      mix[f] = RQ((mix[f] || 0) + und[f]); lab.dissolveTotal = Math.max(0, RQ(lab.dissolveTotal - und[f])); delete und[f]; } });
    fuel = fuel || Object.keys(r.rg).find(f => CHEMS[f].s !== 'k');
    const n = Math.min(...Object.keys(r.rg).map(f => (mix[f] || 0) / r.rg[f]));
    fired.push(applyReaction(r, n, null, true));   // cháy nóng: nước sinh ra bay thành hơi
    if(r.obs) obs.push(r.obs);
  }
  if(!fired.length) return;
  unlockAch('burn1');
  const cup = G.querySelector('#bigBeaker'), fire = cup && cup.querySelector('#bp-fire');
  if(fire){ fire.style.setProperty('--fc', FLAME_COL[fuel] || '#ffb347'); fire.classList.remove('on'); void fire.getBoundingClientRect(); fire.classList.add('on');
    clearTimeout(lab.fireT); lab.fireT = setTimeout(() => fire.classList.remove('on'), 1800); }
  SFX.roar(); if(fuel === 'Fe') SFX.crackle();
  bigSlosh(2);
  runReactions();   // sản phẩm cháy có thể phản ứng tiếp với thứ còn trong cốc
  eqPop(fired);
  if(obs.length) notify('<i>' + obs.join(' ') + '</i>');
  updateBeaker();
}
// đang đun cốc to: mỗi 0,1 giây xem cốc có cháy được không (cốc khô, có chất rắn cháy được và khí O₂ / Cl₂ ở lớp khí). Cháy
// được thì đếm giờ, đốm nóng đỏ giữa mặt lớp rắn to dần; đủ lâu (BIG_WARM: cốc còn đang nhấc lên kiềng + igniteS của chất
// khó cháy nhất) thì bén lửa. Cốc ướt, mở nắp mất khí, hết chất cháy: đếm lại từ đầu. Tạm nghỉ: đứng yên.
const BIG_WARM = .6;
function bigHeatBurn(on){
  const L = lab;
  clearInterval(L.burnT); L.burnT = 0; L.burnHold = 0; bigEmber(null);
  if(!on) return;
  L.burnT = setInterval(() => {
    if(lab !== L || !L.heaterOn){ clearInterval(L.burnT); L.burnT = 0; bigEmber(null); return; }
    if(L.timer === null) return;
    const r = !bigWet() && bigBurnRx();
    if(!r){ L.burnHold = 0; bigEmber(null); return; }
    const need = BIG_WARM + Math.max(...Object.keys(r.rg).filter(f => CHEMS[f].s !== 'k').map(igniteS));
    L.burnHold += .1;
    bigEmber(BIGP.l + BIG_CUP.x + BIG_CUP.w/2, BIGP.t + bigTop() + BIG_FLOOR - (L.bbS || 0)*BIG_FILL + 4, Math.min(1, L.burnHold / need));
    if(L.burnHold < need) return;
    L.burnHold = 0; bigEmber(null);
    bigBurn();
  }, 100);
}
// vật đựng khi kéo một lớp chất ra khỏi khung: khí vào bình khí (canister), chất rắn / lỏng vào lọ đựng mẫu
const BIG_BOX = {gas:[50, 84], jar:[56, 74]};
function bigContainerSVG(kind, col){
  if(kind === 'gas') return '<svg width="50" height="84" viewBox="0 0 50 84" aria-hidden="true">'
    + '<rect x="14" y="1" width="22" height="5" rx="2" fill="#9a9da3" stroke="' + BIG_INK + '" stroke-width="2"/>'
    + '<rect x="20" y="5" width="10" height="11" rx="2" fill="#b8bcc2" stroke="' + BIG_INK + '" stroke-width="2.5"/>'
    + '<path d="M8,31 Q8,15 25,15 Q42,15 42,31 L42,76 Q42,82 36,82 L14,82 Q8,82 8,76 Z" fill="#c8d4da" stroke="' + BIG_INK + '" stroke-width="3"/>'
    + '<rect x="8" y="44" width="34" height="17" fill="' + col + '" stroke="' + BIG_INK + '" stroke-width="2"/><rect x="9" y="45" width="32" height="15" fill="url(#bpgas)"/>'
    + '<path d="M14,30 L14,72" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>';
  const solid = kind === 'solid';
  return '<svg width="56" height="74" viewBox="0 0 56 74" aria-hidden="true"><defs><clipPath id="bxclip"><rect x="8" y="14" width="40" height="56" rx="7"/></clipPath></defs>'
    + '<rect x="6" y="12" width="44" height="60" rx="9" fill="' + BIG_GL + '" stroke="' + BIG_INK + '" stroke-width="3"/>'
    + '<g clip-path="url(#bxclip)">' + (solid
      ? '<path d="M6,72 L6,52 Q14,44 22,48 Q30,41 38,47 Q46,44 50,50 L50,72 Z" fill="' + col + '" stroke="' + BIG_INK + '" stroke-width="2" stroke-opacity=".5"/>'
        + '<path d="M6,72 L6,52 Q14,44 22,48 Q30,41 38,47 Q46,44 50,50 L50,72 Z" fill="url(#bpgrain)"/>'
      : '<rect x="6" y="38" width="44" height="40" fill="' + col + '" opacity=".85"/><path d="M8,38 L48,38" stroke="#fff" stroke-width="2.5" opacity=".6"/>') + '</g>'
    + '<rect x="11" y="18" width="34" height="11" rx="2" fill="#fffdf5" stroke="' + BIG_INK + '" stroke-width="1.5"/>'
    + '<rect x="9" y="2" width="38" height="12" rx="3" fill="#6f9ec9" stroke="' + BIG_INK + '" stroke-width="3"/>'
    + '<path d="M17,4 L17,12 M24,4 L24,12 M31,4 L31,12 M38,4 L38,12" stroke="' + BIG_INK + '" stroke-width="1.5" opacity=".45"/></svg>';
}
// cốc to vẽ phẳng, toạ độ thân cốc 0..W × 0..BIG_H: thành thẳng, hai góc đáy bo tròn, vành miệng loe nhẹ, miệng rót bên trái.
// Phần trên thân cốc là chỗ của nắp.
function bigCupSVG(W){
  const H = BIG_H, R = BIG_R, cx = W/2, i = 7, E = lab && lab.day.tools.includes('elec');
  const outer = 'M0,20 L0,' + (H - R) + ' Q0,' + H + ' ' + R + ',' + H + ' L' + (W - R) + ',' + H + ' Q' + W + ',' + H + ' ' + W + ',' + (H - R)
    + ' L' + W + ',4 Q' + W + ',-3 ' + (W + 7) + ',-4 L8,-4 Q-6,-5 -22,-15 Q-12,3 0,20 Z';
  const inner = 'M' + i + ',8 L' + i + ',' + (H - R) + ' Q' + i + ',' + (H - i) + ' ' + R + ',' + (H - i) + ' L' + (W - R) + ',' + (H - i)
    + ' Q' + (W - i) + ',' + (H - i) + ' ' + (W - i) + ',' + (H - R) + ' L' + (W - i) + ',8 Z';
  let marks = '';   // vạch chia mỗi 50 mL, ghi số ở 100 / 200 / 300
  for(let k = 1; k <= 7; k++){ const y = BIG_FLOOR - k*BIG_FILL/8, long = k % 2 === 0;
    marks += '<path d="M' + (W - (long ? 54 : 34)) + ',' + y.toFixed(1) + ' L' + (W - 14) + ',' + y.toFixed(1) + '" stroke="' + BIG_INK + '" stroke-width="3" stroke-linecap="round" opacity=".55"/>'
      + (long ? '<text class="bp-ml" x="' + (W - 60) + '" y="' + (y + 5).toFixed(1) + '" text-anchor="end">' + k*50 + '</text>' : ''); }
  const drops = [[16, 44], [24, 70], [W - 20, 52], [W - 30, 82], [W - 18, 104]].map(([x, y]) =>
    '<path d="M' + x + ',' + y + ' q-3,5 0,9 q3,-4 0,-9 Z" fill="#fff" stroke="' + BIG_INK + '" stroke-width="1.5" opacity=".8"/>').join('');
  const wisps = [-60, 0, 60].map((dx, k) => '<path class="bp-wisp" style="animation-delay:' + (k*.5) + 's" d="M' + (cx + dx) + ',-16 q-9,-14 0,-28 q9,-14 0,-28" fill="none" stroke="' + BIG_INK + '" stroke-width="3" stroke-linecap="round" opacity=".35"/>').join('');
  // lửa cháy trên mặt lớp rắn khi chất bén lửa (bigBurn); màu lửa theo chất cháy (--fc)
  const fire = [[.14, 26, 10], [.32, 38, 13], [.5, 44, 15], [.68, 34, 12], [.86, 24, 9]].map(([u, h, w], k) => { const x = W*u;
    return '<g class="bp-flame" style="animation-delay:-' + (k*.13).toFixed(2) + 's"><path d="M' + x + ',0 C' + (x - w) + ',' + (-h*.3) + ' ' + (x - w*.6) + ',' + (-h*.75) + ' ' + x + ',' + (-h)
      + ' C' + (x + w*.6) + ',' + (-h*.75) + ' ' + (x + w) + ',' + (-h*.3) + ' ' + x + ',0 Z" fill="var(--fc,#ffb347)" stroke="#d9634f" stroke-width="2.5" stroke-linejoin="round"/>'
      + '<path d="M' + x + ',-2 C' + (x - w*.45) + ',' + (-h*.25) + ' ' + (x - w*.3) + ',' + (-h*.5) + ' ' + x + ',' + (-h*.62)
      + ' C' + (x + w*.3) + ',' + (-h*.5) + ' ' + (x + w*.45) + ',' + (-h*.25) + ' ' + x + ',-2 Z" fill="#fff1a8"/></g>'; }).join('');
  /* Hai lớp SVG chồng khít (1 đơn vị viewBox = 1px của .bp-cup, gốc toạ độ lệch 30, 56): lớp SAU là thân cốc + ba lớp chất,
     lớp TRƯỚC là giọt đọng, vệt sáng, vạch chia, viền, nắp. Đám khí (.bp-cloud, HTML) kẹp ở giữa — khí nằm trong thuỷ tinh,
     sau vạch và vệt sáng. Lớp trước không bắt chuột (trừ nắp đang đậy): bấm xuyên xuống lớp sau như khi còn một SVG. */
  const vb = '<svg class="bp-svg" width="100%" height="100%" viewBox="-30 -56 ' + (W + 44) + ' ' + (H + 62) + '" aria-hidden="true">';
  return vb + '<defs>'
    + '<clipPath id="bpclip"><path d="' + inner + '"/></clipPath>'
    // kết cấu chất rắn: hạt lổn nhổn sáng / tối (không phải chấm tram), phủ lên màu của lớp rắn — dùng chung cho lọ đựng mẫu
    + '<pattern id="bpgrain" width="22" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">'
    +   '<path d="M2,5 L6,2.5 L9.5,5 L8,9 L3,9 Z" fill="#000" opacity=".16"/><path d="M12,1.5 L16,.5 L18.5,3.5 L15.5,6 L12.5,5 Z" fill="#fff" opacity=".4"/>'
    +   '<path d="M13.5,9.5 L18.5,8.5 L21,12.5 L17,15 L13,13 Z" fill="#000" opacity=".13"/><path d="M3.5,11.5 L7,10.5 L8.5,13.5 L5,15 Z" fill="#fff" opacity=".35"/>'
    +   '<path d="M9,6 L11,5.5 L11.5,7.5 L9.5,8 Z" fill="#000" opacity=".2"/></pattern>'
    // kết cấu chất khí: làn khí xoắn và hạt li ti (nét mực mờ + vệt sáng), trôi ngang chậm khi trong cốc có khí
    + '<pattern id="bpgas" width="96" height="74" patternUnits="userSpaceOnUse">'
    +   '<g fill="none" stroke-linecap="round">'
    +     '<path d="M8,48 q3,-12 14,-9 q8,3 4,11 q-4,6 -10,1" stroke="' + BIG_INK + '" stroke-width="2" opacity=".24"/>'
    +     '<path d="M9,46 q3,-10 12,-8" stroke="#fff" stroke-width="2.2" opacity=".9"/>'
    +     '<path d="M56,16 q2,-8 10,-6 q5,2 2,7 q-3,4 -7,1" stroke="' + BIG_INK + '" stroke-width="1.7" opacity=".2"/>'
    +     '<path d="M57,14 q2,-6 8,-5" stroke="#fff" stroke-width="1.8" opacity=".85"/>'
    +     '<path d="M50,58 q9,-5 18,0 q7,4 12,0" stroke="#fff" stroke-width="1.8" opacity=".7"/></g>'
    +   '<circle cx="34" cy="20" r="2.2" fill="#fff" opacity=".85"/><circle cx="84" cy="38" r="1.6" fill="#fff" opacity=".75"/>'
    +   '<circle cx="30" cy="66" r="1.3" fill="' + BIG_INK + '" opacity=".2"/><circle cx="76" cy="66" r="1.2" fill="#fff" opacity=".7"/></pattern></defs>'
    + '<path d="' + outer + '" fill="' + BIG_GL + '" fill-opacity=".45"/>'
    + '<g clip-path="url(#bpclip)">'
    // lớp khí (dưới nắp, trên mặt chất lỏng / lớp rắn): ô trong suốt chỉ để bấm cầm lớp khí — hình là đám khí .bp-cloud
    +   '<g id="bp-gasg" class="bp-ph" data-ph="gas" style="pointer-events:none;opacity:0"><rect id="bp-gasr" x="0" y="8" width="' + W + '" height="0" fill="#000" fill-opacity="0"/></g>'
    // lớp lỏng: khối nước trượt lên xuống theo mực nước; mặt nước phẳng lặng, rót / khuấy / sủi thì gợn rồi lặng dần (bigSlosh)
    +   '<g id="bp-liqg" class="bp-ph" data-ph="liquid" style="transform:translateY(' + (H + 6) + 'px);opacity:0;pointer-events:none">'
    +     '<path class="bp-lf" d="' + bigWave(W, 0, 0, true) + '" fill="#cfe6f2"/>'
    +     '<path class="bp-lw" d="' + bigWave(W, 0, 0) + '" transform="translate(0,4)" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>'
    +     '<path class="bp-li" d="' + bigWave(W, 0, 0) + '" fill="none" stroke="' + BIG_INK + '" stroke-width="2.5" opacity=".45"/></g>'
    // lớp rắn: vẽ SAU lớp lỏng để bấm vào đáy cốc là cầm được chất rắn
    +   '<g id="bp-sedg" class="bp-ph" data-ph="solid" style="pointer-events:none">'
    +     '<path id="bp-sed" d="' + bigSedPath(W, H + 4) + '" fill="#ddd" stroke="' + BIG_INK + '" stroke-width="2.5" stroke-opacity=".5"/>'
    +     '<path id="bp-sedtex" d="' + bigSedPath(W, H + 4) + '" fill="url(#bpgrain)"/></g>'
    + (E ? bigCellSVG(W, 'back') : '')
    +   '<g id="bp-fire" pointer-events="none">' + fire + '</g>'
    +   '<g id="bp-swirl" pointer-events="none"></g>'   // vệt đổi màu loang: không được che lớp chất đang bấm
    + '</g>' + (E ? bigCellSVG(W, 'rods') : '') + '</svg>'
    // đám khí: khung cắt theo lòng cốc (thành thẳng, hai góc đáy bo), bên trong cao đúng phần khí (bigCloud)
    + '<div class="bp-cloud" style="left:' + (30 + i) + 'px;top:' + (56 + 8) + 'px;width:' + (W - 2*i) + 'px;height:' + (H - i - 8) + 'px">'
    +   '<div class="bp-cloudin"></div>'
    // điện phân: khí ở mỗi cực là một đám khí trong nửa cốc của cực đó, hai bên màng ngăn
    +   (E ? '<div class="bp-cloudin bp-ecl" data-side="cat" style="right:auto;width:' + (W/2 - i - 3) + 'px"></div>'
           + '<div class="bp-cloudin bp-ecl" data-side="an" style="left:' + (W/2 - i + 3) + 'px"></div>' : '') + '</div>'
    + vb.replace('class="bp-svg"', 'class="bp-svg bp-front"')
    + '<g id="bp-drops" opacity="0" pointer-events="none">' + drops + '</g>'
    + '<rect x="15" y="26" width="10" height="' + (H - 110) + '" rx="5" fill="#fff" opacity=".75" pointer-events="none"/>'
    + '<rect x="31" y="36" width="4" height="' + (H - 170) + '" rx="2" fill="#fff" opacity=".55" pointer-events="none"/>'
    + '<g pointer-events="none">' + marks + '</g>'
    + '<path class="bp-out" d="' + outer + '" fill="none" stroke="' + BIG_INK + '" stroke-width="5" stroke-linejoin="round"/>'
    + '<path d="M3,5 L' + (W - 2) + ',5" stroke="' + BIG_INK + '" stroke-width="2.5" opacity=".4"/>'
    + '<g id="bp-steam" class="bp-part">' + wisps + '</g>'
    + '<g id="bp-lidg" class="bp-part"><g transform="translate(' + cx + ',-3)">' + bigLidArt(W) + '</g></g>'
    + '</svg>';
}
/* điện phân (bigCupSVG): 'back' — trong lòng cốc: màng ngăn (vạch đứt giữa cốc), dung dịch của từng ngăn (nửa cốc tô màu theo
   chất tan sinh ra ở cực đó, cũng là chỗ bấm cầm dung dịch ngăn đó), chỗ bấm cầm khí ở từng cực (hình khí là .bp-ecl), lớp ion
   đang bơi; 'rods' — ngoài khung cắt (thò lên khỏi miệng cốc): hai điện cực có mũ −/+ và chữ catot / anot, rồi lớp kim loại
   bám quanh điện cực. Màng ngăn và điện cực chỉ hiện khi đang cắm nguồn (.bigpanel.elec, style.css) */
function bigCellSVG(W, part){
  const half = s => s === 'cat' ? [0, W/2 - 2] : [W/2 + 2, W/2 - 2];   // [x, rộng] nửa cốc của mỗi cực
  if(part === 'back') return '<g id="bp-memb" pointer-events="none"><rect x="' + (W/2 - 4) + '" y="22" width="8" height="' + (BIG_FLOOR - 22) + '" fill="#fffdf5" opacity=".5"/>'
      + '<path d="M' + W/2 + ',22 L' + W/2 + ',' + BIG_FLOOR + '" stroke="' + BIG_INK + '" stroke-width="3" stroke-dasharray="9 7" opacity=".6"/></g>'
    + ['cat', 'an'].map(s => { const [x, w] = half(s);
      return '<rect class="bp-cell bp-cliq" data-cell="' + s + ':liquid" x="' + x + '" y="0" width="' + w + '" height="0" fill="#cfe6f2" fill-opacity=".7" style="opacity:0;pointer-events:none"/>'
        + '<rect class="bp-cell" data-cell="' + s + ':gas" x="' + x + '" y="8" width="' + w + '" height="0" fill="#000" fill-opacity="0" style="pointer-events:none"/>'; }).join('')
    + '<g id="bp-ions" pointer-events="none"></g>';
  const rod = s => { const x = W*BIG_EL[s], neg = s === 'cat', d = 'M' + x + ',-40 L' + x + ',' + BIG_EL_BOT;
    return '<path d="' + d + '" stroke="' + BIG_INK + '" stroke-width="15" stroke-linecap="round"/><path d="' + d + '" stroke="#6b7079" stroke-width="9" stroke-linecap="round"/>'
      + '<path d="M' + (x - 2) + ',-34 L' + (x - 2) + ',' + (BIG_EL_BOT - 6) + '" stroke="#fff" stroke-width="2" opacity=".35"/>'
      + '<circle cx="' + x + '" cy="-46" r="13" fill="' + (neg ? '#4a4a4a' : '#d9634f') + '" stroke="' + BIG_INK + '" stroke-width="3"/>'
      + '<text x="' + x + '" y="-39.5" text-anchor="middle" font-family="Itim, sans-serif" font-size="21" font-weight="bold" fill="#fff">' + (neg ? '−' : '+') + '</text>'
      + '<text x="' + x + '" y="-66" text-anchor="middle" font-family="Itim, sans-serif" font-size="14" fill="' + BIG_INK + '">' + (neg ? 'cathode' : 'anode') + '</text>'; };
  return '<g id="bp-elec" pointer-events="none">' + rod('cat') + rod('an') + '</g>'
    + ['cat', 'an'].map(s => { const x = W*BIG_EL[s];
      return '<g class="bp-cell" data-cell="' + s + ':solid" style="opacity:0;pointer-events:none">'
        + '<rect class="bp-cs" x="' + (x - 15) + '" y="0" width="30" height="0" rx="10" fill="#ccc" stroke="' + BIG_INK + '" stroke-width="2.5"/>'
        + '<rect x="' + (x - 15) + '" y="0" width="30" height="0" rx="10" fill="url(#bpgrain)"/></g>'; }).join('');
}
// đun: kiềng (lưới amiăng ngay dưới đáy cốc lúc nhấc) + đèn cồn mở nắp, lửa liếm lưới; toạ độ trong khung
function bigHeatSVG(cx){
  const g = BIGP.table - 6 - BIG_LIFT, T = BIGP.table, LB = T + 16, LK = (LB - g - 2) / 101.5;   // LB: đáy đèn trên mặt bàn; LK: cỡ đèn (đáy → đầu lửa 101.5 đơn vị)
  const leg = (x1, x2, front) => '<path d="M' + x1 + ',' + (g + 9) + ' L' + x2 + ',' + T + '" stroke="' + BIG_INK + '" stroke-width="' + (front ? 9 : 7) + '" stroke-linecap="round"/>'
    + '<path d="M' + x1 + ',' + (g + 9) + ' L' + x2 + ',' + T + '" stroke="' + (front ? '#9a9da3' : '#7d8086') + '" stroke-width="' + (front ? 4 : 3) + '" stroke-linecap="round"/>';
  let hatch = '';
  for(let x = cx - 140; x < cx + 145; x += 12) hatch += '<path d="M' + x + ',' + (g + 2) + ' l5,7" stroke="' + BIG_INK + '" stroke-width="1.2" opacity=".35"/>';
  return '<svg class="bp-heat" width="' + BIGP.w + '" height="' + BIGP.h + '" viewBox="0 0 ' + BIGP.w + ' ' + BIGP.h + '" aria-hidden="true">'
    + leg(cx, cx, false)
    // đèn cồn gốc (sym-lamp, mở nắp, lửa bật): gốc đáy đèn đặt trên mặt bàn, đầu ngọn lửa chạm lưới kiềng
    + '<use class="bp-lamp" href="#sym-lamp" x="' + (cx - 53*LK).toFixed(1) + '" y="' + (LB - 106.5*LK).toFixed(1) + '" width="' + (106*LK).toFixed(1)
    +   '" height="' + (136*LK).toFixed(1) + '" style="--flame:1"/>'   // lửa chỉ lay khi đang đun (.bigpanel.heat .bp-lamp, style.css)
    + '<rect x="' + (cx - 150) + '" y="' + g + '" width="300" height="10" rx="3" fill="#d9d2c3" stroke="' + BIG_INK + '" stroke-width="3.5"/>' + hatch
    + leg(cx - 118, cx - 150, true) + leg(cx + 118, cx + 150, true)
    + '</svg>';
}
/* Bấm nắp: nắp BAY giữa miệng cốc và chỗ của nó trên bàn (ngoài cùng bên phải) — mở thì nhấc khỏi cốc, vòng lên rồi đáp
   xuống bàn; đậy thì ngược lại. Lúc bay, nắp trên cốc và nắp trên bàn cùng ẩn (.lidfly), chỉ có bản bay; tới nơi thì nắp
   thật hiện ngay chỗ đó (không chạy transition, không chớp). Kéo nắp thả vào cốc thì không bay: nắp đã ở trên cốc rồi. */
const BIG_LID_S = 86/124;   // cỡ hình nắp trên bàn: khung 86 × 34, viewBox rộng 124 (BIG_ART.lid)
function bigLidClick(on){ bigLidFly(on); setCatch(on); }
function bigLidFly(on){
  const P = G.querySelector('#bigpanel'), L = lab;
  if(!P || BIG_CALM || BIG_SLOT.lid === undefined || !!L.catcher === on) return;
  const W = BIG_CUP.w, S = BIG_LID_S;
  const cup = {x: BIG_CUP.x + W/2, y: bigTop() - 3, w: W, s: 1};                         // gốc nắp: giữa mép dưới tấm đậy
  const home = {x: BIG_SLOT.lid, y: BIG_ROW - 34 + (34 - 46*S)/2 + 44*S, w: 96, s: S};   // nắp nằm trên bàn
  const [a, b] = on ? [home, cup] : [cup, home];
  const old = P.querySelector('.bp-lidfly'); if(old) old.remove();
  P.insertAdjacentHTML('beforeend', '<svg class="bp-lidfly" width="' + BIGP.w + '" height="' + BIGP.h + '" viewBox="0 0 ' + BIGP.w + ' ' + BIGP.h + '" aria-hidden="true"><g></g></svg>');
  const fl = P.lastElementChild, g = fl.firstChild, t0 = performance.now(), T = 460;
  P.classList.add('lidfly');
  const ease = t => t < .5 ? 2*t*t : 1 - 2*(1 - t)*(1 - t);
  const step = now => {
    const t = Math.min(1, (now - t0) / T), e = ease(t), m = (k, f = e) => a[k] + (b[k] - a[k]) * f;
    // mở: sang ngang và thu nhỏ sớm (nhấc khỏi cốc, dạt sang phải rồi mới hạ xuống bàn — nắp nhỏ lại kịp nên không lấn sang
    // cột tủ); đậy: ngược lại, lên cao rồi mới dạt vào và to ra trên miệng cốc
    const fx = on ? t*t*t : 1 - (1 - t)*(1 - t)*(1 - t);
    g.setAttribute('transform', 'translate(' + m('x', fx).toFixed(1) + ',' + (m('y') - 80*Math.sin(Math.PI*t)).toFixed(1) + ') scale(' + m('s', fx).toFixed(3) + ')');
    g.innerHTML = bigLidArt(m('w', fx));
    if(t < 1 && lab === L && fl.isConnected){ requestAnimationFrame(step); return; }
    // tới nơi: nắp thật hiện ngay, tắt transition một nhịp cho khỏi mờ dần / rơi lại
    const real = [P.querySelector('#bp-lidg'), P.querySelector('#bpt_lid')].filter(Boolean);
    real.forEach(el => el.style.transition = 'none');
    P.classList.remove('lidfly'); void P.getBoundingClientRect();
    real.forEach(el => el.style.transition = '');
    fl.remove();
  };
  step(t0);
}
function bigPanelHTML(){
  const {w, h, table} = BIGP, c = BIG_CUP, W = c.w, cx = c.x + W/2, has = t => lab.day.tools.includes(t);
  const tool = (key, title, tw, th) => '<div class="bp-tool" id="bpt_' + key + '" aria-label="' + title + '" style="left:' + (BIG_SLOT[key] - tw/2) + 'px;top:'
    + (BIG_ROW - th) + 'px;width:' + tw + 'px;height:' + th + 'px">' + BIG_ART[key] + '</div>';
  let grain = '';   // vân gỗ mặt bàn
  [[table + 22, 3, 0], [table + 62, 4, 1], [table + 112, 5, 0]].forEach(([y, a, ph]) => { let d = 'M-20,' + y;
    for(let x = -20, i = ph; x < w + 20; x += 110, i++) d += ' q55,' + (i % 2 ? a : -a) + ' 110,0';
    grain += '<path d="' + d + '" fill="none" stroke="#754d26" stroke-width="1.4" opacity=".16"/>'; });
  const bg = '<svg class="bp-bg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><defs>'
    + '<linearGradient id="bpwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5edd9"/><stop offset=".65" stop-color="#ede1c7"/><stop offset="1" stop-color="#e5d6b8"/></linearGradient>'
    + '<linearGradient id="bptable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8ac77"/><stop offset="1" stop-color="#b8874f"/></linearGradient></defs>'
    + '<rect width="' + w + '" height="' + table + '" fill="url(#bpwall)"/>'
    + '<rect y="' + table + '" width="' + w + '" height="' + (h - table) + '" fill="url(#bptable)"/>'
    + [40, 88, 146].map(d => '<path d="M0,' + (table + d) + ' L' + w + ',' + (table + d) + '" stroke="#6e4b28" stroke-width="1.5" opacity=".22"/>').join('') + grain
    + '<path d="M0,' + table + ' L' + w + ',' + table + '" stroke="' + BIG_INK + '" stroke-width="4"/>'
    + '<path d="M0,' + (table + 4) + ' L' + w + ',' + (table + 4) + '" stroke="#f4d3a1" stroke-width="2" opacity=".7"/>'
    // không viền khung: chỉ hai vạch đen dọc chia ba cột (CSS kéo dài lên tới đáy thanh HUD, xuống tới đáy màn)
    + '<path d="M1.5,0 V' + h + ' M' + (w - 1.5) + ',0 V' + h + '" stroke="' + BIG_INK + '" stroke-width="3"/></svg>';
  // dựng sẵn đúng trạng thái (nắp đậy sẵn từ đầu ca, dựng lại khung giữa ca): khỏi chạy transition nắp rơi / dụng cụ mờ dần
  const st = [['heat', lab.heaterOn], ['lid', lab.catcher], ['elec', lab.elecOn]].filter(([, on]) => on).map(([c]) => ' ' + c).join('');
  return '<div class="bigpanel' + st + '" id="bigpanel" style="left:' + BIGP.l + 'px;top:' + BIGP.t + 'px;width:' + w + 'px;height:' + h + 'px">' + bg
    // vân dọc của tường như cột trái (wallBgSVG: cách 48, đậm .055) nhưng thưa hơn và nhạt hơn; dãy vân đối xứng, hai vân ngoài
    // cùng cách vạch đen chia cột ít nhất nửa khoảng (không dính thành vạch đôi). Một lớp chạy từ đáy thanh HUD (màn cao hơn 16:9)
    // xuống tới mép bàn nên liền một mạch
    + '<div class="bp-ribs" style="height:calc(var(--by) + ' + table + 'px);background-position-x:' + (((w - 6) % BIG_RIB + BIG_RIB) / 2).toFixed(1) + 'px"></div>'
    + '<div class="bp-trim"></div>'   // gờ gỗ đầu cột, cùng kiểu gờ tường cột trái và nóc tủ cột phải (style.css)
    + (has('heat') ? bigHeatSVG(cx) : '')
    + '<div class="bp-cup" id="bigBeaker" data-dz="beaker" style="left:' + (c.x - 30) + 'px;top:' + (table - 6 - BIG_H - 56) + 'px;width:' + (W + 44) + 'px;height:' + (BIG_H + 62) + 'px">'
    +   bigCupSVG(W) + '</div>'
    + tool('rod', 'Stirring Rod — click to stir, or drag into the beaker and stir in circles', 56, 72)
    + (has('heat') ? tool('heat', 'Spirit Lamp — click (or drag to the beaker) to heat; click again to turn off', 58, 74) : '')
    + (has('gas') ? tool('lid', 'Lid — keeps gas trapped in the beaker; removing the lid releases the gas', 86, 34) : '')
    + (has('elec') ? tool('elec', 'Electrolysis Power Supply — drag to the beaker to insert both electrodes and the membrane; click again to remove', 50, 74) : '')
    + '</div>';
}
// gắn kéo–thả / bấm cho khung (gọi sau khi renderLab dựng xong bàn)
function bigBindings(){
  const P = G.querySelector('#bigpanel'); if(!P) return;
  const cup = P.querySelector('#bigBeaker'), bgw = BK.w*KB*0.8, bgh = BK.h*KB*0.8;
  cup.style.setProperty('--lift', -BIG_LIFT + 'px');   // .bp-cup.hot nhấc đúng chừng này (CSS)
  /* Một chỗ bấm, ba thứ để cầm: bấm trúng một LỚP chất thì cầm lớp đó (khay khách = giao lớp đó, bồn = đổ lớp đó);
     bấm thành cốc thì cầm cả cốc; bấm nắp đang đậy thì mở nắp. Bắt lúc pointerdown (pha capture, chạy trước dragify) để đổi
     hình đang cầm và cỡ của nó cho đúng thứ vừa nhấc. */
  let held = null, lidHit = false;
  /* Kéo một lớp ra khỏi khung (vùng làm việc) thì nó vào vật đựng: khí vào bình khí, chất rắn / lỏng vào lọ đựng mẫu;
     đưa ngược vào khung thì lại là giọt / đám khí / đụn chất như lúc vừa nhấc */
  const opts = {w:bgw, h:bgh,
    onMove: p => { if(!held || !drag || !drag.ghost) return;
      const out = p.x < BIGP.l || p.x > BIGP.l + BIGP.w || p.y < BIGP.t - BY;
      if(out === !!opts.boxed) return;
      opts.boxed = out;
      const ph = heldPh(held), col = bigColor(heldCont(held), ph);
      [opts.w, opts.h] = out ? BIG_BOX[ph === 'gas' ? 'gas' : 'jar'] : BIG_BLOB[ph];
      drag.ghost.innerHTML = out ? bigContainerSVG(ph, col) : bigBlobSVG(ph, col); },
    ghostHTML: () => held ? bigBlobSVG(heldPh(held), bigColor(heldCont(held), heldPh(held)))
                          : G.querySelector('#beakersvg').outerHTML.replace('width="100%" height="100%"', 'width="'+bgw+'" height="'+bgh+'"'),
    onDrop: zone => { if(zone !== 'cust' && zone !== 'sink') return;
      if(!held) dropAction('beaker', zone);                     // cả cốc: khay khách = giao, bồn rửa = đổ hết
      else if(zone === 'cust') servePhase(held); else dumpPhase(held); },
    onClick: () => { if(lidHit) bigLidClick(false); }};
  cup.addEventListener('pointerdown', e => {
    const t = e.target.closest ? e.target : null;
    lidHit = !!(t && t.closest('#bp-lidg'));
    // chất ở một cực (điện phân) nằm trên các lớp chung: bấm trúng nó thì cầm nó
    const cell = t && t.closest('[data-cell]'), ph = t && t.closest('[data-ph]');
    held = cell ? cell.dataset.cell : ph ? ph.dataset.ph : null;
    cup.querySelectorAll('.bp-cell.held').forEach(c => c.classList.remove('held'));
    if(cell) cell.classList.add('held');
    [opts.w, opts.h] = held ? BIG_BLOB[heldPh(held)] : [bgw, bgh];
    cup.dataset.held = held || '';   // CSS: cầm một lớp thì chỉ lớp đó mờ đi, cốc vẫn rõ
    opts.boxed = false;
  }, true);
  dragify(cup, 'beaker', opts);
  const tl = (key, type, o) => { const el = P.querySelector('#bpt_' + key); if(!el) return;
    dragify(el, type, Object.assign({w:parseFloat(el.style.width), h:parseFloat(el.style.height), ghostHTML: () => el.innerHTML}, o)); };
  tl('rod', 'rod', {w:18, h:160, ghostHTML: () => BIG_ART.rodV, onClick: stirOnce});
  tl('heat', 'lamp', {onClick: () => lab.heaterOn ? setHeat(false) : dropAction('lamp', 'beaker'),
                      onLoose: () => { if(lab.heaterOn){ setHeat(false); return true; } return false; }});
  tl('lid', 'lid', {onClick: () => bigLidClick(!lab.catcher), onDrop: () => setCatch(true)});
  tl('elec', 'elec', {onClick: () => setElec(!lab.elecOn), onDrop: () => setElec(true)});
  const lamp = P.querySelector('.bp-lamp'); if(lamp) lamp.addEventListener('click', () => setHeat(false));
  syncBig();
}
// trạng thái lab → khung: đun (cốc nhấc lên kiềng), nắp, hơi nước
function syncBig(){
  const P = G.querySelector('#bigpanel'); if(!P || !lab) return;
  P.classList.toggle('heat', !!lab.heaterOn); P.classList.toggle('lid', !!lab.catcher); P.classList.toggle('elec', !!lab.elecOn);
  P.classList.toggle('steam', !!lab.heaterOn && (bigWet() || !!lab.steam));
  P.querySelector('#bigBeaker').classList.toggle('hot', !!lab.heaterOn);
  if(lab.heaterOn && bigWet()) bigSlosh(1.2);   // nước đang đun: sôi lăn tăn tới khi tắt đèn
}
// chất trong cốc → cốc to: lớp rắn, lớp lỏng gợn sóng, lớp khí dưới nắp, hơi nước đọng, vệt đổi màu loang
function paintBig(){
  const cup = G.querySelector('#bigBeaker'); if(!cup) return;
  const W = BIG_CUP.w, P = bigPhases(), pre = tot(P.solid), gas = tot(P.gas);
  const eleLiq = ['cat', 'an'].reduce((v, s) => { const e = elePh(s, 'liquid'); return v + Object.keys(e).reduce((u, f) => u + liqVol(f, e[f]), 0); }, 0);
  const liq = Object.keys(P.liquid).reduce((v, f) => v + liqVol(f, P.liquid[f]), 0) + eleLiq;   // chất rắn tan vào gần như không làm nước dâng; điện phân: cả chất tan ở hai cực
  const lc = bigColor(P.liquid, 'liquid'), clear = !Object.keys(P.liquid).some(f => f !== 'H2O');
  // cùng thang mức với cốc trên thảm (cao 196): lớp rắn dày theo lượng, mặt nước luôn nằm trên mặt lớp rắn
  const PH = pre ? Math.min(7 + pre*8, 54) : 0, HL = liq ? Math.max(Math.min(30 + liq*15, 196), PH + 3) : 0;
  lab.bbL = HL/196; lab.bbS = PH/196;
  const ys = BIG_FLOOR - lab.bbL*BIG_FILL, yp = BIG_FLOOR - lab.bbS*BIG_FILL;
  const lg = cup.querySelector('#bp-liqg');
  lg.style.transform = 'translateY(' + (liq ? ys : BIG_H + 6).toFixed(1) + 'px)';
  lg.style.opacity = liq ? (clear ? .6 : .82) : 0; lg.style.pointerEvents = liq ? 'auto' : 'none';
  cup.querySelector('.bp-lf').style.fill = lc;
  const sd = 'path("' + bigSedPath(W, pre ? yp : BIG_H + 4) + '")';
  cup.querySelector('#bp-sed').style.d = sd; cup.querySelector('#bp-sedtex').style.d = sd;
  cup.querySelector('#bp-sed').style.fill = bigColor(P.solid, 'solid');
  cup.querySelector('#bp-sedg').style.pointerEvents = pre ? 'auto' : 'none';
  // lớp khí: từ dưới miệng cốc xuống tới mặt nước (hay mặt lớp rắn, đáy cốc)
  const gg = cup.querySelector('#bp-gasg'), gb = (liq ? ys - 3 : pre ? yp - 5 : BIG_FLOOR), gh = Math.max(0, gb - 8);
  gg.style.opacity = gas ? 1 : 0; gg.style.pointerEvents = gas ? 'auto' : 'none';
  cup.querySelector('#bp-gasr').setAttribute('height', gh.toFixed(1));   // ô bấm cầm lớp khí
  bigCloud(cup, gas, bigColor(P.gas, 'gas'), gh);                         // hình: đám khí mềm, khí vào thì loang ra
  cup.querySelector('#bp-fire').style.transform = 'translateY(' + (pre ? yp - 2 : BIG_FLOOR).toFixed(1) + 'px)';
  cup.querySelector('#bp-drops').setAttribute('opacity', lab.heaterOn && (liq || lab.steam) ? 1 : 0);
  bigCellPaint(cup, liq ? ys : null, gh);   // điện phân: chất ở hai cực
  if(liq && lc !== lab.bbColor && lab.bbColor){
    const sw = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    sw.setAttribute('cx', W/2); sw.setAttribute('cy', ((ys + BIG_FLOOR)/2).toFixed(1)); sw.setAttribute('r', (W*.12).toFixed(1));
    sw.setAttribute('class', 'bkswirl'); sw.style.fill = lc;
    cup.querySelector('#bp-swirl').appendChild(sw); setTimeout(() => sw.remove(), 950);
  }
  lab.bbColor = liq ? lc : '';
  syncBig();
}
// một nhát khuấy (bấm đũa): còn chất chưa tan thì tan thêm (cốc có nước mới tan), không thì lắc cốc cho phản ứng chạy
function stirOnce(){
  if(tot(lab.undissolved) > 0){
    if(!bigWet()){
      SFX.clink(); wiggleBeaker();
      (autoCoach() ? notify : toast)('The beaker is dry — add <b>water</b> before stirring to dissolve it!');
      return;
    }
    dissolveStep(1);
    return;
  }
  wiggleBeaker(); SFX.pour(); if(!runReactions()) explainNoRx(); updateBeaker();
}
// lời dặn dụng cụ khi dùng cốc to (thay TOOL_TIP của bàn thường)
const BIG_TIP = {
  heat:   'New: <b>Spirit Lamp</b> (the flame on the bench). Click (or drag to the beaker) to heat — the beaker lifts onto the tripod. Click again to turn off.',
  gas:    'New: <b>Lid</b> — already <b>placed</b> on the beaker, so any gas poured in or generated stays trapped as a <b>gas layer</b>. Click the lid to open it (gas escapes, lid moves to the bench); click the lid on the bench to put it back on.',
  filter: 'No filter needed: precipitates settle as a <b>solid layer</b> at the bottom of the beaker. Drag the solid layer to the customer, or drag the liquid layer to the Sink to keep the solid.',
  burn:   'New: <b>Combustion with Spirit Lamp</b>. Put the Lid on, add O₂ (or Cl₂) gas and the substance to burn into a dry beaker, then click the <b>Spirit Lamp</b> to heat — it glows red-hot and <b>ignites</b> (carbon and iron take longer to heat).',
  elec:   'New: <b>Electrolysis Power Supply</b> (the lightning bolt on the bench). Drag it to the beaker: two electrodes dip in (<b>cathode −</b> left, <b>anode +</b> right) with a <b>membrane</b> between them. Press the <b>electrolyze</b> battery button under the beaker: solutes decompose first, then water (up to 0.1 mol). Products gather at each electrode: gases on top, metals plated on the electrode, alkalis / acids dissolved in that compartment. Drag each product out to serve. Removing the supply mixes both sides back together.'
};
const BIG_HINT = 'Drag bottles from the <b>Chemical Cabinet</b> into the beaker to pour. Drag the <b>gas / liquid / solid layer</b> to the customer\'s tray to serve, or to the <b>Sink</b> to dump.';
// gợi ý bước kế tiếp khi dùng cốc to: giao theo lớp, khí cần nắp, nung khô thì đổ lớp lỏng đi
function bigCoachText(){
  const day = lab.day, od = day.orders[lab.oi];
  if(!od || !CHEMS[od.chem]) return BIG_HINT;
  const t = od.chem, c = CHEMS[t];
  const want = c.s === 'k' ? 'gas' : isPrecip(t) || (c.s === 'r' && !od.water) ? 'solid' : 'liquid', ph = PH_NAME[want];
  const P = bigPhases(), keep = lab.sel; lab.sel = PH_SEL[want];
  const res = checkServe(P[want], od); lab.sel = keep;
  if(res === true) return 'Ready! Drag the <b>' + ph + ' layer</b> in the beaker onto the tray in front of the customer.';
  for(const s of ['cat', 'an']){   // điện phân: đúng hàng đang nằm ở một cực
    lab.sel = PH_SEL[want]; const ok = checkServe(eleCont(s, want), od) === true; lab.sel = keep;
    if(ok) return 'Ready! Drag <b>' + sub(t) + '</b> from the <b>' + ELE_NAME[s] + '</b> onto the tray in front of the customer.';
  }
  if(!lab.goggles) return 'Before handling chemicals: click <b>Goggles &amp; Gloves</b> to put on safety gear.';
  if(lab.hoodDay && !lab.hood) return 'Toxic gases (Cl₂, SO₂, NH₃) may be produced today — click the <b>Fume Hood</b> to switch it on first.';
  const er = day.tools.includes('elec') && REACTIONS.some(r => r.elec && r.pr[t]);   // đơn này điện phân ra được
  if(lab.elecOn && (elecNext() || {}).dead)
    return 'Water has reached its electrolysis limit (0.1 mol) — the solution <b>no longer conducts electricity</b>. Empty the beaker to restart, or add more solute.';
  if((er || lab.elecOn) && elecLive())
    return lab.elecOn ? 'Press the <b>electrolyze</b> battery button below the beaker — products gather at both electrodes; drag the right product out to serve. Add exactly as much solute as you need.'
                      : 'Drag the <b>Electrolysis Power Supply</b> (lightning bolt on the bench) into the beaker — both electrodes dip in with a <b>membrane</b> between them.';
  if((P[want][t] || 0) > 0 && tot(lab.undissolved) === 0)
    return 'You have <b>' + sub(t) + '</b> in the ' + ph + ' layer, but ' + res.text + '. Substances in the same ' + ph + ' phase mix together — use the right ratio, '
      + 'or drag the ' + ph + ' layer to the <b>Sink</b> to redo it.';
  const made = want === 'gas' && /\(.*\+/.test(od.pname || '');
  const at = f => (lab.mix[f] || 0) + (lab.undissolved[f] || 0);
  const br = burnRoute(day, od);   // phải ĐỐT: nắp → khí O₂ / Cl₂ → chất cháy (cốc khô) → đun bằng đèn cồn
  if(br){
    const g = Object.keys(br.rg).find(f => CHEMS[f].s === 'k'), fu = Object.keys(br.rg).find(f => f !== g);
    if(!lab.catcher) return 'This order requires <b>COMBUSTION</b>. Place the <b>Lid</b> on the beaker first so ' + sub(g) + ' gas stays inside.';
    if(!((P.gas[g] || 0) > 0)) return 'Add <b>' + sub(g) + '</b> gas to the beaker: ' + (day.chems.includes(g) ? 'drag the ' + sub(g) + ' tank from the cabinet into the lidded beaker.'
                                                                              : 'generate ' + sub(g) + ' right inside the lidded beaker.');
    if(!(at(fu) > 0)) return sub(g) + ' gas is ready in the beaker. Now add <b>' + sub(fu) + '</b> from the cabinet into the beaker.';
    if(bigWet()) return sub(fu) + ' won\'t burn under water — drag the <b>liquid layer</b> to the Sink first.';
    if(!lab.heaterOn) return 'Click the <b>Spirit Lamp</b> (flame on the bench) to heat — <b>' + sub(fu) + '</b> will glow red-hot and ignite in ' + sub(g) + '.';
    return 'Heating — wait for <b>' + sub(fu) + '</b> to glow red-hot and catch fire' + (igniteS(fu) >= .75 ? ' (this one takes a little longer to ignite)' : '') + '.';
  }
  if(want === 'gas' && !lab.catcher && !er) return 'The customer wants a <b>gas</b>: click the <b>Lid</b> on the bench to cover the beaker first so the gas stays inside.';
  if(!made && day.chems.includes(t) && !(at(t) > 0)) return 'Start by dragging the <b>' + sub(t) + '</b> bottle from the right cabinet into the beaker.';
  if(od.water && !(lab.mix.H2O > 0) && day.chems.includes('H2O'))
    return 'The customer asked for a <b>solution</b>, not a dry solid — add the <b>Water</b> bottle to the beaker.';
  // NUNG KHÔ: chất rắn phải nằm trong cốc không có nước — kéo lớp lỏng ra bồn, chất rắn ở lại đáy cốc
  const dr = !(at(t) > 0) && REACTIONS.find(r => r.dry && r.pr[t] && Object.keys(r.rg).every(f => dayHave(day).has(f))
    && Object.keys(r.rg).some(f => CHEMS[f].s === 'r' && at(f) > 0));
  if(dr){
    const s = '<b>' + Object.keys(dr.rg).filter(f => CHEMS[f].s === 'r').map(sub).join(' + ') + '</b>';
    if(bigWet()) return s + ' must be heated <b>dry</b> — drag the <b>liquid layer</b> to the Sink (the solid stays at the bottom), then heat.';
    const gs = Object.keys(dr.rg).filter(f => CHEMS[f].s === 'k' && !(at(f) > 0));
    if(gs.length) return 'Still missing <b>' + gs.map(sub).join(', ') + '</b> gas in the beaker — '
      + (lab.catcher ? 'generate or pour that gas into the lidded beaker.' : 'put the <b>Lid</b> on first, then generate or pour the gas in.');
    if(!lab.heaterOn) return 'The beaker is dry — click the <b>Spirit Lamp</b> to heat ' + s + '.';
  }
  if(tot(lab.undissolved) > 0) return 'There is still undissolved solid at the bottom — drag the <b>Stirring Rod</b> into the beaker and stir in circles.';
  if(!tot(lab.mix)) return 'The beaker is empty — drag chemicals from the <b>right cabinet</b> into the beaker to begin.';
  const why = whyNoReaction();
  if(why) return '<b>Prof. Hoffmann:</b> ' + why;
  return 'No <b>' + sub(t) + '</b> yet. Try adding another reagent from the cabinet' + (day.tools.includes('heat') ? ', or click the <b>Spirit Lamp</b> to heat' : '') + '.';
}
function renderLab(){
  const day = lab.day;
  const has = t => day.tools.includes(t);
  const big = lab.big;   // cốc to: khung giữa màn (bigPanelHTML), tủ + bồn rửa cột phải; kính, tủ hút thu nhỏ ở hai góc khung
  if(big) bigFitCalc();
  const shelfHtml = day.chems.map(f => { const c = CHEMS[baseChem(f)], dac = f !== baseChem(f);
    // chế độ khó: lọ dung dịch ghi rõ nồng độ — phải biết Cₘ mới tính được thể tích cần đong
    const cm = lab.hard && SOL_CM[f] ? ' <small class="cm">'+fmt(SOL_CM[f],2)+'M</small>' : '';
    // nhãn lọ chỉ ghi công thức, không ghi tên chất — trò phải tự nhận ra chất qua công thức
    return '<div class="chem" data-f="'+f+'">' +
      '<div class="cc-tag" style="--stripe:'+stripeCol(f)+'"><span class="f">'+sub(baseChem(f))+(dac ? ' <small class="dac">conc.</small>' : '')+cm+'</span></div>' +
      sym(contSym(f),60,84,'--lc:'+c.c+';--lc2:#00000022') +
      '</div>'; }).join('');
  
  const hasMagicTools = magicOn();
  const doseSelectorHtml = hasMagicTools ? `
    <div class="dose-selector" style="display:flex;align-items:center;justify-content:center;gap:6px;margin:0 0 6px 0;background:#fffdf5;border:1.2px solid var(--ink);border-radius:4.8px;padding:3px 8px;font-size:13.5px;font-family:var(--fh)">
      <button class="btn dose-btn" id="dose-dec" style="min-width:28px;padding:0 8px;font-size:16px;height:26px;line-height:22px">−</button>
      <span id="dose-val" style="font-weight:bold;width:68px;text-align:center;display:inline-block">${amt(lab.magicDose)}</span>
      <button class="btn dose-btn" id="dose-inc" style="min-width:28px;padding:0 8px;font-size:16px;height:26px;line-height:22px">+</button>
    </div>
  ` : '';

  const gogglesHtml = lab.hard ? `<div class="wallitem safetyhook${big ? ' bpw' : ''}" id="goggles" style="left:${big ? BIGP.l + 6 : day.free ? 534 : 874}px;top:${big ? 172 : day.free ? 134 : 34}px">${sym('sym-goggles',92,64)}<div class="wallcap">Goggles &amp; Gloves</div></div>` : '';
  const hoodHtml = lab.hoodDay ? `<div class="wallitem hoodsw${big ? ' bpw' : ''}" id="hoodsw" style="left:${big ? BIGP.l + BIGP.w - 63 : day.free ? 634 : 872}px;top:${big ? 172 : day.free ? 132 : 152}px">${HOOD_SVG}<div class="wallcap">Fume Hood: off</div></div>` : '';

  G.innerHTML = `<div class="scene${big ? ' bigmode' : ''}" style="padding:0">
    <div class="hudboard">${sym('sym-benchtex',1240,52,'position:absolute;left:20px;top:6px;width:calc(100% - 40px);opacity:.4;pointer-events:none')}
      <span class="hud-title">${day.free ? 'Day 1 · Free Play' : 'Day '+(lab.i+1)}${lab.hard ? ' · <span style="color:#a8331f">hard</span>' : ''}</span>
      <div class="timerbar"><div style="width:100%"></div></div>
      <span class="hudstat" id="tleft">${Math.floor(lab.time/60)}:${String(lab.time%60).padStart(2,'0')}</span>
      <div style="flex:1"></div>
      ${lab.hard ? `<button class="btn" id="bhbook" style="padding:5px 12px">${ico('book')} Formulas</button>` : ''}
      <button class="btn icobtn" id="bmute">${ico(SFX.isMuted()?'mute':'sound')}</button>
      ${day.free ? '' : `<button class="btn icobtn" id="bhint" aria-label="Hint">${ico('book')}</button>`}
      <button class="btn icobtn" id="bpause">${ico('pause')}</button>
    </div>
    <div class="wall">
      <div class="wall-toptrim"></div>
      ${wallBgSVG()}
      ${big ? '' : `<div class="wallitem" style="left:400px;top:18px">${sym('sym-poster-periodic',104,134)}</div>`}
      <div class="wallitem" style="left:590px;top:14px"><svg id="clocksvg" width="84" height="84"><use href="#sym-clock"/></svg></div>
      ${day.free || big ? '' : `<div class="wallitem" style="left:${lab.hard ? 758 : 798}px;top:${lab.hard ? 18 : 20}px">${sym('sym-poster-safety',104,134)}</div>`}
      ${gogglesHtml}
      ${hoodHtml}
      ${day.free ? '<div class="wallitem freenote" id="freenote"><h4>Currently in beaker</h4><div id="freenote-body"></div></div>' : ''}
    </div>
    ${benchSVG()}
    ${big ? '' : sinkCounterSVG()}
    ${big ? bigPanelHTML() : ''}
    ${big ? '' : '<svg class="matzone" viewBox="0 0 1280 720"><polygon data-dz="bench" class="benchzone" points="' + [0, 1, 3, 2].map(i => L3.bench.corners[i].join(',')).join(' ') + '"/><polygon data-dz="mat" points="' + L3.mat.map(q => q.join(',')).join(' ') + '"/></svg>'}
    <div class="custcol">
      <div class="win-out">${counterWindowOutSVG()}</div>
      <div class="custzone" id="cust"><div class="custwalk away" id="custwalk"></div></div>
      <div class="win-frame">${counterWindowFrameSVG()}</div>
      <div class="speech hush" id="speech"><button type="button" class="qbadge" id="qbadge" aria-label="Side chat" hidden>!</button><svg class="on-ring" width="30" height="30" viewBox="0 0 34 34"><circle class="bg" cx="17" cy="17" r="14"/><circle class="fg" cx="17" cy="17" r="14" stroke-dasharray="88" stroke-dashoffset="0"/></svg>
        <div id="sptext"></div><span class="sp-next" id="spnext" hidden>▾</span><div class="sp-order" id="sporder" hidden></div></div>
      ${TRAY_SVG}
    </div>
    <div class="replybar hidden" id="replybar" aria-label="Reply choices"></div>
    ${big ? '<div class="bigsinkbg" aria-hidden="true"></div>' : ''}
    <div class="sinkstation" data-dz="sink" aria-label="Sink">${big ? sinkTopSVG() : sinkSVG()}</div>
    ${big ? '' : place3({sid:'sym-tripod', an:'base', x:BKP.x, y:BKP.y, k:KW, z:ZB-1, id:'tripod', cls:'tripod', scls:'gated tri-sh'})}
    ${!big && has('gas') ? place3({sid:'sym-ringstand', an:'base', ...L3.dock.gasStand, k:kAt(L3.dock.gasStand), z:zAt(L3.dock.gasStand.y), id:'gasstand', cls:'rig', scls:'gated rig-sh'}) : ''}
    ${!big && (has('filter') || has('burn')) ? place3({sid:'sym-filterstand', an:'base', ...L3.dock.filterStand, k:kAt(L3.dock.filterStand), z:zAt(L3.dock.filterStand.y), id:'filterstand', cls:'rig', scls:'gated fs-sh'})
      + '<svg class="rig ringfront" id="fsring" viewBox="0 0 1280 720"><path id="fsringline" fill="none" stroke="#3b3025"/><path id="fsringcore" fill="none" stroke="#6b6e73"/></svg>' : ''}
    ${!big && has('gas') ? '<div class="rig gashood" id="gashood">'+sym('sym-gashood','100%','100%')+'</div>' : ''}
    ${!big && has('gas') ? '<svg class="rig gastube" id="gastube" viewBox="0 0 1280 720"><path id="gastubeline" fill="none" stroke="#3b3025" stroke-width="10" stroke-linecap="round"/><path id="gastubecore" fill="none" stroke="#f3f1e8" stroke-width="5.5" stroke-linecap="round"/></svg>' : ''}
    ${place3({sid:'sym-beaker', an:'base', x:BKP.x, y:BKP.y, k:KB, z:ZB, id:'beakerItem', dz:'beaker', cls:'grab', art:BEAKER_SVG})}
    ${big ? '' : benchTools(day)}
    <div id="dishHost"></div>
    ${has('elec') ? '<div class="elecpanel" id="elecpanel"></div>' : ''}
    <div class="shelf" aria-label="Chemical Cabinet"><div class="shtop"></div>${doseSelectorHtml}<div class="shgrid">${shelfHtml}</div></div>
  </div>`;
  // buttons
  G.querySelector('#bpause').onclick = pauseLab;
  G.querySelector('#qbadge').onclick = e => { e.stopPropagation(); if(typeof questBadgeClick === 'function') questBadgeClick(); };
  G.querySelector('#speech').onclick = custChat;
  G.querySelector('#cust').onclick = custChat;
  G.querySelector('#bmute').onclick = e => { const m = SFX.toggle(); e.currentTarget.innerHTML = ico(m?'mute':'sound'); };
  const hb = G.querySelector('#bhbook'); if(hb) hb.onclick = showHardBook;
  const bh = G.querySelector('#bhint'); if(bh) bh.onclick = () => { SFX.talk(); showHint(); };
  const gg = G.querySelector('#goggles'); if(gg) gg.onclick = () => { if(lab.goggles) return; wearGoggles(); toast('Goggles &amp; Gloves on — safety first!'); };
  const hs = G.querySelector('#hoodsw'); if(hs) hs.onclick = () => setHood(!lab.hood);
  // hoá chất trong tủ
  G.querySelectorAll('.chem').forEach(c => { const gt = chemDragTool(c.dataset.f);
    dragify(c, 'chem', {
      data: c.dataset.f, w:gt.w, h:gt.h, touchAction:'pan-y',   // tủ cuộn được: vuốt dọc trên lọ là cuộn tủ
      ghostHTML: () => gt.html,
      // bấm cũng rót — đường tắt: cho vào vật đang ở giữa thảm (muôi đốt đang treo trên giá, không thì cốc).
      // Chất không hợp muôi (lỏng, khí) thì pourChem nói rõ phải cho vào đâu
      onClick: () => pourChem(c.dataset.f, spoonUp() ? 'ladle' : 'beaker')
    }); });
  fitShelf();   // xếp mọi lọ vừa lòng tủ + ván kệ theo hàng; phông chữ nạp xong làm nhãn cao thấp khác đi thì xếp lại
  if(document.fonts) document.fonts.ready.then(() => { if(lab) fitShelf(); });
  const bgw = BK.w*KB*0.8, bgh = BK.h*KB*0.8;
  dragify(G.querySelector('#beakerItem'), 'beaker', {w:bgw, h:bgh,
    ghostHTML: () => G.querySelector('#beakersvg').outerHTML.replace('width="100%" height="100%"', 'width="'+bgw+'" height="'+bgh+'"'),
    // mặt bàn ngoài thảm: đặt cốc ra đúng chỗ thả (đáy cốc = đáy hình đang cầm); thảm: đưa cốc về giữa
    onDrop: (zone, e, pt) => zone === 'bench' ? parkBeaker(pt, bgh * (BK.bot / BK.h - 0.5))
                           : zone === 'mat' ? parkBeaker(null)
                           : zone === 'funnel' ? (lab.filterOn ? useFilter() : setFilter(true))   // rót cốc qua phễu
                           : dropAction('beaker', zone)});
  // dụng cụ trên bàn: mỗi thứ một ô, ai cũng có nhãn
  const overBeaker = e => { const bk = G.querySelector('#beakerItem'); if(!bk || !e) return false;
    const r = bk.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  const LOOSE = {
    lamp: () => { if(lab.lampUnder){ lampUnder(false); return true; } if(lab.heaterOn){ setHeat(false); return true; } return false; },
    elec: () => { if(lab.elecOn){ setElec(false); return true; } return false; },
    gas:  () => { if(lab.catcher){ setCatch(false); return true; } return false; },
    funnel: () => { if(lab.filterOn){ setFilter(false); return true; } return false; },
    // nhúng muôi vào cốc: không đốt trong cốc — nói rõ lý do thay vì lặng lẽ bật về
    ladle: e => { // thả lên cốc đang ở giữa thảm cũng là vào vùng làm việc: treo muôi lên giá (muôi đang cháy thì không)
                  if(overBeaker(e) && !lab.ladleLit && !beakerSpot().away){ mountSpoon(true); return true; }
                  if(lab.spoonOn && !ladleFuel().length){ mountSpoon(false); return true; }   // muôi trống kéo ra ngoài: tháo xuống
                  if(overBeaker(e)){ SFX.err(); notify('Don\'t burn in the beaker! Move the lit spoon into the <b>Gas Jar</b> (filled with O₂ or Cl₂).'); } return false; }
  };
  Object.keys(TOOLPOS).forEach(key => {
    const tl = TOOLBOX[key], el = G.querySelector('#tool_'+key);
    if(!el) return;
    if(!tl.drag){                                  // quỳ & sổ tay chỉ bấm
      el.onclick = useLitmus;
      el.style.cursor = 'pointer';
      return;
    }
    const k = TOOLPOS[key].k, gw = T3D[tl.symbol].w*k, gh = T3D[tl.symbol].h*k;
    dragify(el, tl.drag, {
      w:gw, h:gh, grow:WORK / SIDE,
      // trên tay là dáng dùng (đũa dựng đứng, phễu ngửa, đèn mở nắp) và mang theo trạng thái (chất trên muôi, khí trong bình)
      ghostHTML: () => sym(tl.symbol, gw, gh, G.querySelector('#sv_'+key).getAttribute('style') || ''),
      onLoose: LOOSE[tl.drag],
      // đũa: bấm một cái = khuấy một nhát, thay cho nút "Khuấy" cũ
      onClick: key === 'rod' ? stirOnce : key === 'burn' ? (() => notify(ladleHint())) : undefined
    });
  });
  syncLadle();
  layoutRigs();
  if(big) bigBindings();
  
  if(hasMagicTools){
    const dec = G.querySelector('#dose-dec');
    if(dec) dec.onclick = () => { lab.magicDose = Math.max(0.5, lab.magicDose - 0.5); G.querySelector('#dose-val').textContent = amt(lab.magicDose); };
    const inc = G.querySelector('#dose-inc');
    if(inc) inc.onclick = () => { lab.magicDose = Math.min(10, lab.magicDose + 0.5); G.querySelector('#dose-val').textContent = amt(lab.magicDose); };
  }

  custAfter(FIRST_CUST_MS);   // khách đầu tiên chưa vào ngay: đợi ca chạy được một lúc
  updateBeaker();
}

function pauseLab(){
  if(!lab || !lab.timer) return;
  clearInterval(lab.timer); lab.timer = null;
  const ov = document.createElement('div');
  ov.className = 'overlay pauseov';
  const free = lab.day.free;
  const hasEqs = !free && dayEqs(lab.day).length;
  const hasLesson = !free && BAI_GIANG[lab.i];
  ov.innerHTML = `<div class="pausecard"><h2>Paused</h2>
    <div class="pausetitle">${free ? LICH.tuDo : 'Day ' + (lab.i + 1) + ' · ' + lab.day.t}</div>
    <div class="pauserow">${pauseBtn('presume', 'play', 'Resume', ' main')}${pauseBtn('prestart', 'retry', 'Restart')}${pauseBtn('pmap', 'map', free ? 'End Shift' : 'Map')}</div>
    ${hasLesson ? `<button class="btn" id="plesson">${ico('book')} Review Lesson</button>` : ''}
    ${hasEqs ? `<button class="btn" id="pnote">${ico('note')} Balance Sheet</button>` : ''}
    <div class="pausevol">${volSliders()}</div></div>`;
  G.appendChild(ov);
  bindVolSliders(ov);
  // bài giảng phủ lên ca đang dừng; đóng lại thì thẻ Tạm nghỉ hiện ra như cũ
  if(hasLesson) ov.querySelector('#plesson').onclick = () => { ov.classList.add('under'); showLesson(lab.i, () => ov.classList.remove('under')); };
  if(hasEqs) ov.querySelector('#pnote').onclick = () => { ov.classList.add('under'); balanceSheet(lab.i, () => ov.classList.remove('under')); };
  ov.querySelector('#presume').onclick = () =>   // thẻ trượt xuống xong mới chạy lại đồng hồ
    closeOv(ov, () => { if(lab && lab.timer === null) lab.timer = setInterval(labTick, 1000); });
  ov.querySelector('#prestart').onclick = () => { const i = lab.i; lab = null; go(free ? startFree : ()=>playDay(i)); };
  ov.querySelector('#pmap').onclick = () => {
    if(free) return endFree();   // số đơn đã ghi dần trong serve(); ở đây chỉ tổng kết ca
    lab = null; go(showMap);
  };
}

/* ---- reaction engine: limiting reagent reacts fully, fractional extents allowed ---- */
const RQ = v => Math.round(v*1000)/1000; // quantize doses to 0.001 (=0.0001 mol) to kill float dust
/* Thứ tự khi nhiều phản ứng cùng chạy được trong cốc:
   1. cờ last (phan-ung.js) luôn xếp sau cùng
   2. phản ứng trao đổi ion / trung hoà trước, phản ứng của KIM LOẠI ĐƠN CHẤT (đẩy kim loại khỏi muối, kim loại + axit)
      sau — ion gặp nhau là kết tủa ngay, kim loại thì phải ăn mòn dần. VD cốc có NaCl, Cu, AgNO₃: ra AgCl↓ trước,
      không phải Cu đẩy Ag
   3. còn lại: phản ứng đòi nhiều phân tử hơn trước (H₂SO₄ + 2NaOH ra muối trung hoà, không dừng ở muối axit) */
const FREE_METALS = new Set(['K','Na','Ca','Ba','Mg','Al','Zn','Fe','Pb','Cu','Hg','Ag']);
const usesMetal = r => Object.keys(r.rg).some(f => FREE_METALS.has(f)) ? 1 : 0;
// phản ứng ngược đúng chiều của r (CaCO₃ —t°→ CaO + CO₂ và CaO + CO₂ → CaCO₃): trong MỘT lần chạy không cho cặp này
// đảo qua đảo lại, kẻo kết quả tuỳ vào số lượt chẵn hay lẻ
const rxSig = (a, b) => Object.keys(a).sort().join('+') + '>' + Object.keys(b).sort().join('+');
let RX_REV = null;
function rxReverse(r){
  if(!RX_REV){ const by = new Map(REACTIONS.map(x => [rxSig(x.rg, x.pr), x])); RX_REV = new Map(REACTIONS.map(x => [x, by.get(rxSig(x.pr, x.rg))])); }
  return RX_REV.get(r);
}
// mỗi lượt cho chất hạn chế của một phản ứng hết sạch, nên chuỗi luôn dừng; 24 lượt là đủ cho cốc "đổ đủ thứ"
// (trước đây 5 lượt: cốc nhiều chất bị dừng giữa chuỗi, phải đợi lần rót sau mới chạy tiếp)
const RX_PASSES = 24;
// tag {X:'đặc'} / {X:'loãng'} trên phương trình là ĐIỀU KIỆN: X phải có phần đặc / phần loãng trong cốc (kể cả X là xúc tác)
const rxTagged = (r, f, t) => !!(r.tag && r.tag[f] === t);
const concOK = r => Object.keys(r.tag || {}).every(f => r.tag[f] === 'đặc' ? concOf(f) > 0.009 : r.tag[f] === 'loãng' ? diluteOf(f) > 0.009 : true);
const rxAvail = (r, f) => rxTagged(r, f, 'đặc') ? concOf(f) : rxTagged(r, f, 'loãng') ? diluteOf(f) : (lab.mix[f] || 0);
function runReactions(collect){
  const mix = lab.mix, fired = [];
  const hasLiquid = () => Object.keys(mix).some(f => mix[f] > 0 && (CHEMS[f].s === 'l' || CHEMS[f].s === 'd'));
  // Không còn "oxi chùa" từ không khí: phản ứng cháy (burn) không bao giờ chạy trong cốc,
  // phải làm bằng muôi đốt trong lọ khí — xem burnInJar().
  // H₂SO₄ đặc háo nước: than hoá cả đường còn ở dạng rắn, không cần khuấy cho tan trước
  if(concOf('H2SO4') > 0.009 && lab.undissolved.C12H22O11 > 0){
    const q = lab.undissolved.C12H22O11; delete lab.undissolved.C12H22O11;
    mix.C12H22O11 = RQ((mix.C12H22O11 || 0) + q); lab.dissolveTotal = Math.max(0, RQ(lab.dissolveTotal - q));
  }
  // cốc KHÔ (không nước, không dung dịch): chất rắn tan như KMnO₄, NaHCO₃ nằm dưới đáy (lab.undissolved) không có gì
  // để tan vào, nó chỉ là chất rắn — phản ứng cần đun lấy luôn phần đó để nung
  const und = lab.undissolved;
  const dryHave = (r, f) => r.heat && !hasLiquid() ? (und[f] || 0) : 0;
  const ran = new Set();
  for(let pass=0; pass<RX_PASSES; pass++){
    const cands = REACTIONS.filter(r => {
      if(r.elec || r.burn) return false;   // điện phân chỉ chạy khi người chơi bấm, xem electrolyse()
      if(ran.has(rxReverse(r))) return false;
      if(r.heat && !lab.heaterOn) return false;
      if(r.dry && hasLiquid()) return false;   // nung chất rắn KHÔ: cốc còn nước / dung dịch thì đun mãi cũng không ra
      if(r.cat && !r.cat.every(f => (mix[f]||0) > 0)) return false;   // xúc tác phải có mặt
      if(!concOK(r)) return false;                                       // axit phải đặc / loãng đúng như phương trình ghi
      return Object.keys(r.rg).every(f => {
        if(f === 'H2O' && hasLiquid()) return true; // nước dung môi coi như dư
        return (mix[f]||0) + dryHave(r, f) > 0;
      });
    });
    if(!cands.length) break;
    cands.sort((a,b) => (a.last||0)-(b.last||0) || usesMetal(a) - usesMetal(b) || tot(b.rg) - tot(a.rg));   // thứ tự: xem trên
    const r = cands[0];
    ran.add(r);
    // chất rắn khô dưới đáy: cho phản ứng mượn, phần dư trả lại đáy cốc
    const lent = Object.keys(r.rg).filter(f => dryHave(r, f) > 0);
    lent.forEach(f => { mix[f] = RQ((mix[f]||0) + und[f]); lab.dissolveTotal = Math.max(0, RQ(lab.dissolveTotal - und[f])); delete und[f]; });
    const n = Math.min(...Object.keys(r.rg).map(f => {
      if(f === 'H2O' && hasLiquid()) return Infinity;
      return rxAvail(r, f)/r.rg[f];
    })); // fractional extent — limiting reagent runs out
    fired.push(applyReaction(r, n, f => f === 'H2O' && hasLiquid(), r.dry));
    lent.forEach(f => { if(mix[f] > 0){ und[f] = mix[f]; lab.dissolveTotal = RQ(lab.dissolveTotal + mix[f]); delete mix[f]; } });
    // phần đặc: phản ứng cần axit đặc thì trừ vào phần đặc; phản ứng khác lấy phần loãng trước
    Object.keys(r.rg).forEach(f => { if(lab.dac[f] === undefined) return;
      if(r.tag && r.tag[f] === 'đặc') lab.dac[f] = RQ(lab.dac[f] - r.rg[f]*n);
      lab.dac[f] = Math.min(lab.dac[f], mix[f] || 0); });
    concCheck();   // nước sinh ra làm axit loãng dần
  }
  if(collect){ fired.forEach(x => collect.push(x)); return fired.length; }
  if(fired.length){
    eqPop(fired);
    // khí sinh ra mà chưa có bình hứng: nói rõ vì sao, đây là lỗi hay gặp nhất mà trước đây người chơi không được biết
    if(fired.some(x => x.includes('escaped')) && lab.day.tools.includes('gas')) notify(profLine(lab.big ? PROF_LAB.khiBayMatNap : PROF_LAB.khiBayMat));
  }
  return fired.length;
}
// phương trình vừa chạy không còn nổi trên miệng cốc (như mọi thông báo nổi khác, xem notify trong giao-dien.js);
// phản ứng vẫn được ghi vào Sổ tay (learnRx). Giữ hàm cho các chỗ gọi
function eqPop(lines){}
/* Sổ tay ghi lại phản ứng NGƯỜI CHƠI ĐÃ TỰ CHẠY — mở ở màn hình chính, xem như
   những gì đã học được. Không hiện trong màn chơi nữa: đang bán hàng thì phải nhớ,
   không được giở phao. Phản ứng mới chỉ lặng lẽ vào sổ (thẻ tổng kết cuối ca đếm số mới),
   không bật thẻ phản ứng giữa ca — thẻ chỉ mở khi bấm một dòng trong Sổ tay. */
function learnRx(r){
  const i = REACTIONS.indexOf(r);
  if(i < 0 || save.rx.includes(i)) return;
  save.rx.push(i); persist();
  if(lab) lab.newRx = (lab.newRx || 0) + 1;
  if(save.rx.length === REACTIONS.length) unlockAch('rxall');
}
/* Sổ tay: cuốn sổ bìa cứng xanh mòng két (cùng màu nút Sổ tay ở menu), ruy băng đỏ, giấy kẻ ngang có lề đỏ như vở học trò;
   cùng khung lật trang với Sổ công thức (.hbook: hai trang mở, góc trang cong, phím ← →).
   Trang 1: nhãn vở, tiến độ, phản ứng vừa ghi, chú thích ký hiệu. Rồi MỤC LỤC (bấm → lật tới nhóm đó). Rồi mỗi NHÓM phản ứng
   (RX_GROUPS) bắt đầu ở một trang mới: tên nhóm, lời thầy ghi (RX_NOTES), từng phương trình đã gặp (bấm → thẻ phản ứng), dòng
   "còn N chưa gặp". Nhóm dài tràn sang trang sau, đầu trang ghi "(tiếp)"; nhóm chưa gặp phản ứng nào chỉ nằm trong mục lục.
   Chia trang bằng cách ĐO chiều cao thật từng khối trong một trang ẩn cùng cỡ (phương trình dài xuống dòng vẫn không tràn);
   mọi khối cao bội số 28px — đúng một dòng kẻ của giấy. */
let rxBookSpread = 0;   // mở lại đúng hai trang đang đọc
const RXB_TAGS = [['dry', 'dry heat', 'kho'], ['heat', 'heat', 'dun'], ['burn', 'burn', 'dot'], ['elec', 'electrolyze', 'dp']];
const rxbTags = r => RXB_TAGS.filter(([k]) => r[k] && !(k === 'heat' && r.dry)).map(([, t, c]) => '<i class="rxb-tag ' + c + '">' + t + '</i>').join('');
const rxbLine = i => { const r = REACTIONS[i], fx = fxOf(r);
  return '<div class="rxb-eq" data-rx="' + i + '"><span class="rxb-f">' + eqStr(r) + '</span>' + rxbTags(r)
    + (fx ? '<span class="rxb-fx">' + fx + '</span>' : '') + '</div>'; };
function showRxBook(){
  const done = new Set(save.rx), N = REACTIONS.length;
  const groups = RX_GROUPS.map((g, k) => { const to = k + 1 < RX_GROUPS.length ? RX_GROUPS[k + 1].i : N, seen = [];
    for(let i = g.i; i < to; i++) if(done.has(i)) seen.push(i);
    return {k, t:g.t, total:to - g.i, seen}; });
  const pct = Math.round(save.rx.length / N * 100), recent = save.rx.slice(-3).reverse();
  // ---- các phần của sổ: mỗi phần bắt đầu ở trang mới; cont = đầu trang khi phần đó tràn sang trang sau ----
  const intro = {cont:'', blocks:[
    '<div class="rxb-label"><b>Chemistry Notebook</b></div>',
    '<div class="rxb-prog"><span>Logged <b>' + save.rx.length + '/' + N + '</b> reactions</span><span class="rxb-bar"><i style="width:' + pct + '%"></i></span></div>',
    '<div class="rxb-sub">Recently logged</div>',
    ...(recent.length ? recent.map(rxbLine) : ['<div class="rxb-lock">Nothing logged yet — perform a reaction during a shift and it\'s saved here automatically.</div>']),
    '<div class="rxb-legend">' + RXB_TAGS.map(([, t, c]) => '<i class="rxb-tag ' + c + '">' + t + '</i>').join('') + '<span>conditions</span></div>',
    '<div class="rxb-hint">Click a line to open its reaction card.</div>']};
  const toc = {cont:'<div class="rxb-cont">Contents (cont.)</div>', blocks:['<div class="rxb-h"><span class="rxb-ht"><span>Contents</span></span></div>',
    ...groups.map(g => '<div class="rxb-toc' + (g.seen.length ? '' : ' off') + '"' + (g.seen.length ? ' data-go="' + g.k + '"' : '') + '>'
      + '<span class="t">' + g.t + '</span><span class="d"></span><span class="n">' + g.seen.length + '/' + g.total + '</span>'
      + '<span class="p" data-pk="' + g.k + '">' + (g.seen.length ? '' : ico('lock', 13)) + '</span></div>')]};
  const secs = groups.filter(g => g.seen.length).map(g => ({k:g.k, cont:'<div class="rxb-cont">' + g.t + ' (cont.)</div>', blocks:[
    '<div class="rxb-h"><span class="rxb-ht"><span>' + g.t + '</span></span><span class="rxb-hn">' + g.seen.length + '/' + g.total + '</span>'
      + (g.seen.length === g.total ? '<span class="rxb-stamp">done</span>' : '') + '</div>',
    '<div class="rxb-note">“' + RX_NOTES[g.k] + '”</div>',
    ...g.seen.map(rxbLine),
    ...(g.seen.length < g.total ? ['<div class="rxb-lock">' + ico('lock', 13) + ' ' + (g.total - g.seen.length) + ' reactions left to discover</div>'] : [])]}));
  // ---- khung sổ ----
  let keyHandler = null;
  const cleanup = () => { if(keyHandler){ removeEventListener('keydown', keyHandler); keyHandler = null; } };
  const ov = modal('<div class="hb-cover"><i class="rxb-ribbon"></i><div class="hb-paper">'
    + '<div class="hb-spread" id="rxbBody"><div class="rxb-page"></div><div class="rxb-page"></div></div>'
    + '<button type="button" class="hb-curl prev" id="rxbprev" aria-label="Previous page">' + hbCurlSVG('prev') + '</button>'
    + '<button type="button" class="hb-curl next" id="rxbnext" aria-label="Next page">' + hbCurlSVG('next') + '</button>'
    + '</div></div>', cleanup, 'hbook rxbook');
  const paper = ov.querySelector('.hb-paper'), body = ov.querySelector('#rxbBody');
  // ---- chia trang: đo từng khối trong một trang ẩn cùng bề rộng ----
  const meas = document.createElement('div');
  meas.className = 'rxb-page rxb-meas'; meas.style.width = body.firstChild.offsetWidth + 'px';
  paper.appendChild(meas);
  const H = body.firstChild.offsetHeight, pages = [], startOf = {};
  [intro, toc, ...secs].forEach(s => {
    meas.innerHTML = s.cont + s.blocks.join('');   // mỗi khối là đúng một phần tử gốc
    const hs = [...meas.children].map(e => e.offsetHeight), hc = s.cont ? hs.shift() : 0;
    let cur = [], used = 0;
    pages.push(cur);
    if(s.k !== undefined) startOf[s.k] = pages.length - 1;
    s.blocks.forEach((b, j) => {
      if(used + hs[j] > H && used > hc){ cur = s.cont ? [s.cont] : []; pages.push(cur); used = hc; }   // tràn: sang trang mới
      cur.push(b); used += hs[j];
    });
  });
  meas.remove();
  const spreads = Math.ceil(pages.length / 2);
  const pageHTML = n => n < pages.length ? '<div class="rxb-page">' + pages[n].join('') + '<span class="rxb-pn">' + (n + 1) + '</span></div>' : '<div class="rxb-page"></div>';
  // ---- lật trang ----
  const show = (s, dir) => {
    rxBookSpread = Math.max(0, Math.min(spreads - 1, s));
    body.innerHTML = pageHTML(rxBookSpread*2) + pageHTML(rxBookSpread*2 + 1);
    body.querySelectorAll('.p[data-pk]').forEach(e => { if(startOf[e.dataset.pk] !== undefined) e.textContent = startOf[e.dataset.pk] + 1; });
    if(dir){ body.classList.remove('turn-next', 'turn-prev'); void body.offsetWidth; body.classList.add(dir > 0 ? 'turn-next' : 'turn-prev'); SFX.page(); }
    ov.querySelector('#rxbprev').hidden = rxBookSpread === 0;
    ov.querySelector('#rxbnext').hidden = rxBookSpread >= spreads - 1;
  };
  const turn = d => { if(rxBookSpread + d >= 0 && rxBookSpread + d < spreads) show(rxBookSpread + d, d); };
  ov.querySelector('#rxbprev').onclick = () => turn(-1);
  ov.querySelector('#rxbnext').onclick = () => turn(1);
  body.addEventListener('click', e => {
    const eq = e.target.closest('.rxb-eq[data-rx]'); if(eq) return showRxCard(REACTIONS[+eq.dataset.rx]);
    const go = e.target.closest('.rxb-toc[data-go]'); if(go){ const s = Math.floor(startOf[go.dataset.go] / 2); if(s !== rxBookSpread) show(s, s > rxBookSpread ? 1 : -1); }
  });
  // vuốt ngang trên giấy (màn cảm ứng) cũng lật trang
  let sx = null;
  paper.addEventListener('pointerdown', e => { sx = e.clientX; });
  paper.addEventListener('pointerup', e => { if(sx !== null && Math.abs(e.clientX - sx) > 70) turn(e.clientX < sx ? 1 : -1); sx = null; });
  keyHandler = e => {
    if(!ov.isConnected) return cleanup();
    if(G.querySelector('.rxcard')) return;   // đang xem thẻ phản ứng: phím thuộc về thẻ
    if(e.key === 'ArrowLeft'){ e.preventDefault(); turn(-1); }
    else if(e.key === 'ArrowRight'){ e.preventDefault(); turn(1); }
    else if(e.key === 'Escape'){ e.preventDefault(); ov.querySelector('#mclose').click(); }
  };
  addEventListener('keydown', keyHandler);
  show(rxBookSpread, 0);
}

/* Áp dụng MỘT phản ứng với mức độ n. skip(f) = chất coi như có sẵn không tốn
   (nước dung môi). steam: nung khô — nước sinh ra bay thành hơi (đọng thành giọt trên thành cốc), không ở lại cốc.
   Dùng chung cho phản ứng tự phát và điện phân. */
function applyReaction(r, n, skip, steam){
  const mix = lab.mix;
  learnRx(r);
  Object.keys(r.rg).forEach(f => {
    if(skip && skip(f)) return;
    mix[f] = RQ(mix[f] - r.rg[f]*n);
    if(mix[f] < 0.01) delete mix[f];
  });
  let gasNote = '';
  Object.keys(r.pr).forEach(f => {
    const q = r.pr[f]*n;
    if(CHEMS[f].s === 'k'){
      spawnBubbles();
      toxicCheck(f);
      if(r.vent && r.vent.includes(f)) gasNote += ' — '+sub(f)+' bubbled off at the anode and escaped!';
      else if(lab.catcher && lab.big){ mix[f] = RQ((mix[f]||0) + q); lab.gasFrom = 'bottom'; unlockAch('gas1'); gasNote = ' — '+sub(f)+' trapped inside the beaker (lid on)'; }   // cốc to: khí dưới nắp vẫn phản ứng tiếp được; đám khí loang lên từ mặt chất lỏng
      else if(lab.catcher){ lab.gas[f] = RQ((lab.gas[f]||0) + q); unlockAch('gas1'); gasNote = ' — collected '+sub(f)+' in the Gas Jar!'; }
      else { gasNote = ' — '+sub(f)+' gas escaped!'; if(lab.big) bigGasOut(bigColor({[f]:q}, 'gas'), 'bottom'); }   // cốc to chưa đậy: khí bốc khỏi miệng cốc
    } else if(steam && f === 'H2O'){
      lab.steam = true;
      gasNote += ' — water evaporated as steam';
    } else {
      mix[f] = RQ((mix[f]||0) + q);
      if(isPrecip(f)) spawnFall(CHEMS[f].c);
    }
  });
  const boom = r.rg.H2 && (r.rg.O2 || r.rg.Cl2);   // hỗn hợp hiđro gặp lửa thì nổ "bụp", toả nhiệt thì xèo
  if(boom) SFX.bang(); else if(r.exo) SFX.sizzle();
  if(r.exo || boom){ const b = G.querySelector('#beakerItem'); b.classList.remove('glowing'); void b.offsetWidth; b.classList.add('glowing'); }
  return eqStr(r)+gasNote;
}

/* =====================  ĐIỆN PHÂN THEO THỨ TỰ  =====================
   Bấm "điện phân" là điện phân như thật, theo thứ tự: chất tan nào bị điện phân TRƯỚC nước (Cu²⁺ ở cực âm, Cl⁻ ở cực dương:
   CuCl₂, CuSO₄, NaCl…) thì bị tách HẾT trước — muối cho kim loại bám catot (Cu²⁺) trước, rồi tới các chất còn lại. Hết chất
   tan rồi, lần bấm sau mới tới nước, và nước chỉ điện phân được tối đa ELEC_WATER (0,1 mol): không còn chất tan thì dung
   dịch không còn dẫn điện, bấm tiếp là không chạy và giáo sư nói lý do. lab.elecW: lượng nước đã điện phân kể từ lúc hết
   chất tan — đổ cốc, lấy hay giao phần dung dịch thì tính lại. Không còn chọn số mol: muốn bao nhiêu sản phẩm thì cho đúng
   bấy nhiêu chất tan vào cốc. */
const ELEC_WATER = 1;                                // liều (0,1 mol) nước điện phân được khi không còn chất tan
const elecMain = r => Object.keys(r.rg)[0];          // chất chính bị tách
const elecIsWater = r => Object.keys(r.rg).length === 1 && !!r.rg.H2O;
const elecRank = r => Object.keys(r.pr).some(isPrecip) ? 0 : 1;   // kim loại bám catot (Cu²⁺) bị khử trước
/* Nước là dung môi: cốc còn dung dịch (chất 'd' như H₂SO₄ sinh ra lúc điện phân CuSO₄, hay kiềm / axit đang nằm ở hai cực)
   thì trong đó vẫn có nước, dù phần nước rót vào đã bị điện phân hết — nên cho thêm CuSO₄ vào là điện phân tiếp được.
   Lúc đó nước không giới hạn phản ứng nữa; phần nước rót vào còn bao nhiêu thì trừ bấy nhiêu. */
const elecAq = () => Object.keys(lab.mix).some(f => f !== 'H2O' && lab.mix[f] > 0.009 && CHEMS[f].s === 'd')
  || (!!lab.big && ['cat', 'an'].some(s => tot(elePh(s, 'liquid')) > 0));
const elecHas = f => f === 'H2O' && elecAq() ? Infinity : (lab.mix[f] || 0);
const elecList = () => REACTIONS
  .map((r,i) => ({r,i}))
  .filter(x => x.r.elec && Object.keys(x.r.rg).every(f => elecHas(f) > 0.009));
const elecSolutes = () => elecList().filter(x => !elecIsWater(x.r)).sort((a, b) => elecRank(a.r) - elecRank(b.r) || a.i - b.i);
// lần bấm tới làm gì: {sol} tách hết các chất tan · {water, left} điện phân nước (còn left liều) · {dead} hết dẫn điện · null cốc trống
function elecNext(){
  const sol = elecSolutes(); if(sol.length) return {sol};
  const w = elecList().find(x => elecIsWater(x.r)); if(!w) return null;
  const left = RQ(ELEC_WATER - (lab.elecW || 0));
  return left > 0.004 ? {water:w, left} : {dead:true};
}
const ELEC_DEAD = 'Cannot electrolyze further: <b>the solution no longer conducts electricity</b>. Solutes decompose first, then water can only be electrolyzed up to 0.1 mol. Add more solute to continue.';
const elecLive = () => { const n = elecNext(); return !!n && !n.dead; };   // bấm điện phân lúc này có chạy không
function renderElecPanel(){
  const p = G.querySelector('#elecpanel'); if(!p) return;
  if(!lab || !lab.elecOn){ p.classList.remove('up'); p.innerHTML = ''; return; }
  p.classList.add('up');
  if(lab.big){   // cốc to: trên mặt bàn trong khung giữa, ngay dưới giữa cốc
    const cx = BIGP.l + BIG_CUP.x + BIG_CUP.w/2;
    p.style.left = (cx - 150) + 'px'; p.style.right = 'auto'; p.style.width = '300px';
    p.style.top = (BIGP.t + BIGP.table + 6) + 'px'; p.style.textAlign = 'center'; }
  // chỉ có nút pin, không ghi chữ. Sửa tại chỗ, không dựng lại nút: nút đang chạy hiệu ứng (tia điện / lắc) thì vẫn chạy
  // tiếp khi cốc vẽ lại. Cốc trống hay dung dịch hết dẫn điện: pin xám (bấm thì lắc, giáo sư nói lý do)
  let row = p.querySelector('.eprow');
  if(!row){ p.innerHTML = '<span class="eprow">' + ELEC_BATT + '</span>'; row = p.querySelector('.eprow');
    row.querySelector('.epgo').onclick = elecRun; }
  const nx = elecNext();
  row.classList.toggle('dead', !nx || !!nx.dead);
}
/* nút điện phân: cục pin nằm ngang — đầu − xám như mũ catot, đầu + đỏ như mũ anot, núm cực dương thò ra bên phải,
   thân pin có tia sét và chữ. Bấm chạy: tia điện chạy dọc thân pin từ − sang +; dung dịch hết dẫn điện: pin xám, bấm thì lắc */
const ELEC_BATT = '<button class="epgo batt" aria-label="Electrolyze">'
  + '<span class="bt-end bt-neg">−</span>'
  + '<span class="bt-mid"><svg class="bt-bolt" viewBox="0 0 14 20" aria-hidden="true"><path d="M8.5,1 L2,11 L6.5,11 L5,19 L12,8 L7.5,8 Z"/></svg>electrolyze</span>'
  + '<span class="bt-end bt-pos">+</span><span class="bt-cap"></span></button>';
function elecBattFX(cls){   // chạy lại hiệu ứng của nút pin (zap / nope) dù đang chạy dở
  const b = G.querySelector('#elecpanel .batt'); if(!b) return;
  b.classList.remove('zap', 'nope'); void b.offsetWidth; b.classList.add(cls);
  clearTimeout(b._fx); b._fx = setTimeout(() => b.classList.remove(cls), 900);
}
// một lần bấm điện phân: tách hết các chất tan (theo thứ tự), hoặc — khi chỉ còn nước — tối đa phần nước còn được
function elecRun(){
  if(!lab || !lab.elecOn) return;
  const nx = elecNext();
  if(!nx){ SFX.err(); elecBattFX('nope'); notify('The beaker is empty — pour in a solution or water first.'); return; }
  if(nx.dead){ SFX.err(); elecBattFX('nope'); notify(profLine(ELEC_DEAD)); return; }
  const lines = [], ran = [];
  if(nx.sol){
    for(let k = 0; k < 8; k++){ const s = elecSolutes()[0]; if(!s || !electrolyse(s.i, Infinity, lines)) break; ran.push(s.r); }
    lab.elecW = 0;   // vừa hết chất tan: từ giờ nước còn điện phân được ELEC_WATER
  } else if(electrolyse(nx.water.i, nx.left, lines)) ran.push(nx.water.r);
  if(!ran.length) return;
  const zap = G.querySelector('#sv_elec');
  if(zap){ zap.style.setProperty('--zap', 1); setTimeout(() => zap.style.setProperty('--zap', lab && lab.elecOn ? 1 : 0), 700); }
  SFX.zap();
  eqPop(lines);
  updateBeaker();
  elecBattFX('zap');
  if(lab.big){ ran.forEach(bigIons); bigSlosh(1.6); }   // sau updateBeaker: ion bơi trong mực nước mới (nước bị điện phân hụt đi)
}
/* Chạy một phản ứng điện phân: tách tối đa `units` (đơn vị 0,1 mol) chất chính, không vượt quá thứ có trong cốc. Phương
   trình (và phản ứng kéo theo) ghi vào lines. Trả về true nếu có chạy. */
function electrolyse(i, units, lines){
  const r = REACTIONS[i], main = elecMain(r);
  const n = RQ(Math.min(units / r.rg[main], ...Object.keys(r.rg).map(f => elecHas(f) / r.rg[f])));
  if(!(n > 0.004)) return false;
  if(elecIsWater(r)) lab.elecW = RQ((lab.elecW || 0) + r.rg.H2O*n);
  if(lab.big){   // cốc to: màng ngăn giữ chất sinh ra ở cực của nó (lab.ele) — khí cũng giữ lại, không thoát (vent) như bàn thường
    learnRx(r);
    Object.keys(r.rg).forEach(f => { lab.mix[f] = RQ((lab.mix[f] || 0) - r.rg[f]*n); if(lab.mix[f] < 0.01) delete lab.mix[f]; });
    Object.keys(r.pr).forEach(f => { const s = elecSide(f); lab.ele[s][f] = RQ((lab.ele[s][f] || 0) + r.pr[f]*n);
      if(CHEMS[f].s === 'k') toxicCheck(f); });
    const side = s => Object.keys(r.pr).filter(f => elecSide(f) === s).map(sub).join(', ');
    lines.push(eqStr(r) + ' — cathode: ' + side('cat') + ' · anode: ' + side('an'));
    runReactions(lines);
    return true;
  }
  lines.push(applyReaction(r, n, f => f === 'H2O' && !lab.mix.H2O));   // nước nằm trong dung dịch: không có phần nước rót vào để trừ
  runReactions(lines);                 // phản ứng kéo theo (không cần điện) chạy tiếp
  return true;
}

/* =====================  RÓT HOÁ CHẤT  =====================
   Một lọ trong tủ thả được vào CỐC (rót), vào MUÔI ĐỐT (chất rắn để đốt) hoặc vào
   LỌ KHÍ (nạp O₂/Cl₂). Chế độ khó hỏi gam / ml / lít trước khi rót — xem askDose(). */
const JAR_GASES = ['O2','Cl2'];   // lọ chỉ nạp sẵn khí để ĐỐT; khí khác phải tự điều chế rồi hứng
function pourChem(f0, where){
  const f = baseChem(f0), conc = f !== f0, c = CHEMS[f];   // lọ 'X@đặc' (ca tự do): vẫn là chất X, chỉ là đặc
  if(where === 'jar' && !JAR_GASES.includes(f)){
    SFX.err();
    notify(c.s === 'k' ? 'The Gas Jar can only be pre-filled with <b>O₂</b> or <b>Cl₂</b> for combustion. Generate other gases and collect them with the gas collector.'
                      : 'The Gas Jar only holds <b>gases</b>. Place solids to burn in the <b>Combustion Spoon</b>, and pour everything else into the beaker.');
    return;
  }
  if(where === 'ladle' && c.s !== 'r'){
    SFX.err();
    notify('The Combustion Spoon only holds <b>solids</b>. ' + (JAR_GASES.includes(f) ? 'Fill the <b>Gas Jar</b> with '+sub(f)+' gas instead.' : 'Pour this into the beaker instead.'));
    return;
  }
  pourSafety(f);
  askDose(f, dose => where === 'jar' ? fillJar(f, dose) : where === 'ladle' ? loadLadle(f, dose) : addChem(f, dose, conc));
}
// thìa & pipet ma thuật (chọn lượng đong mỗi lần rót): có sẵn từ ngày 2 và ở ca tự do; chế độ khó tự cân đong nên không có
const magicOn = () => !!lab && !lab.hard && (lab.i >= 1 || !!lab.day.free);
const baseDose = () => magicOn() ? lab.magicDose : 1;

/* ---- axit đặc trong cốc ----
   lab.dac[X] = lượng X đang ĐẶC (≤ lab.mix[X]); phần còn lại của X là loãng. Rót lọ đặc thì không kèm nước. Nước trong
   cốc (rót vào, hay do phản ứng sinh ra) làm axit loãng dần: khi tỉ lệ khối lượng axit / (axit + nước) xuống dưới
   CONC_MIN (du-lieu.js) thì cả phần đặc thành loãng. Phản ứng tiêu thụ X lấy phần loãng trước, trừ phản ứng cần X đặc. */
const concOf = f => Math.min((lab.dac && lab.dac[f]) || 0, lab.mix[f] || 0);
const diluteOf = f => Math.max(0, (lab.mix[f] || 0) - concOf(f));
function concCheck(){
  if(!lab.dac) lab.dac = {};
  for(const f of Object.keys(lab.dac)){
    const a = lab.mix[f] || 0, d = Math.min(lab.dac[f], a);
    if(d <= 0.009){ delete lab.dac[f]; continue; }
    lab.dac[f] = RQ(d);
    const ma = a*molarMass(f), mw = (lab.mix.H2O || 0)*18;
    if(ma/(ma + mw) < (CONC_MIN[f] || .5)){ delete lab.dac[f]; toast(sub(f) + ' has been diluted'); }
  }
}
/* Rót NƯỚC (hay dung dịch — trong đó cũng là nước) vào cốc đang có axit ĐẶC: nước sôi bùng lên, axit bắn ra.
   Ca dừng ngay. Axit đặc chỉ có ở ca tự do (lọ 'X@đặc'), nên chiến dịch vẫn theo luật an toàn cũ. */
function acidSplash(acid, water){
  if(!lab || lab.ending) return;
  lab.ending = true; clearInterval(lab.timer); lab.timer = null;   // đồng hồ đứng: kéo–thả cũng bị chặn
  SFX.bang();
  const b = G.querySelector('#beakerItem'); if(b){ b.classList.remove('glowing'); void b.offsetWidth; b.classList.add('glowing'); }
  const bx = beakerBox(), col = CHEMS[acid].c;
  for(let k = 0; k < 14; k++){   // giọt axit văng ra hai bên miệng cốc
    const d = document.createElement('i'); d.className = 'acidsplash';
    const ang = -Math.PI/2 + (Math.random() - .5)*2.2, dist = 60 + Math.random()*110;
    d.style.cssText = `left:${bx.cx + (Math.random() - .5)*60}px;top:${bx.top + 8}px;background:${col};`
      + `--dx:${Math.cos(ang)*dist}px;--dy:${Math.sin(ang)*dist}px;animation-delay:${Math.random()*.15}s`;
    G.appendChild(d); d.onanimationend = () => d.remove();
  }
  notify(profLine(fillLine(PROF_LAB.axitBan, {acid:sub(acid), nuoc:water === 'H2O' ? 'water' : sub(water) + ' solution'})));
  setTimeout(() => { if(!lab) return; lab.day.free ? endFree(PROF_LAB.axitBanTieuDe) : finishLab(); }, 2200);
}
function addChem(f, dose, conc){
  // nước vào axit đặc: bắn axit, dừng ca
  const strong = Object.keys(lab.dac || {}).find(a => concOf(a) > 0.009);
  if(strong && !conc && (f === 'H2O' || CHEMS[f].s === 'd')){ pourFX(f); acidSplash(strong, f); return; }
  // quy tắc pha axit: cốc bắt đầu bằng H₂SO₄ mà chưa có nước thì không được rót nước vào sau
  if(f === 'H2O' && lab.firstPour === 'H2SO4' && !lab.waterIn)
    safetyHit('axit-nuoc', PROF_SAFETY['axit-nuoc']);
  if(!tot(lab.mix) && !tot(lab.undissolved)) lab.firstPour = f;
  if(f === 'H2O') lab.waterIn = true;
  toxicCheck(f);
  pourFX(f);
  if(SLOW_DISSOLVE.includes(f)){ // settles at the bottom: no reactions, no serving until stirred in
    lab.undissolved[f] = RQ((lab.undissolved[f]||0) + dose);
    lab.dissolveTotal = RQ(lab.dissolveTotal + dose);
    // cốc khô thì chưa có gì để tan vào — đừng bảo khuấy (ngày 30: thuốc tím để khô mà nung ra oxi)
    const wet = bigWet();
    (lab.toldSlow ? toast : notify)(doseStr(f, dose) + ' ' + sub(f) + (wet ? ' — dissolves slowly! Drag the <b>Stirring Rod</b> into the beaker and stir in circles.'
      : ' sits dry at the bottom. Add <b>water</b> first, then stir in circles with the <b>Stirring Rod</b> to dissolve it.'));
    lab.toldSlow = true;
    updateBeaker();
    return;
  }
  lab.mix[f] = RQ((lab.mix[f]||0) + dose);
  if(CHEMS[f].s === 'k') lab.gasFrom = 'top';                              // cốc to: đám khí loang ra từ miệng cốc
  if(conc) lab.dac[f] = RQ((lab.dac[f]||0) + dose);                       // axit đặc: không kèm nước
  else if(CHEMS[f].s === 'd') lab.mix.H2O = RQ((lab.mix.H2O||0) + dose); // dung dịch nào cũng mang theo nước
  concCheck();
  const fired = runReactions();
  if(!fired) explainNoRx(f);
  if(lab.big && !lab.catcher) bigVent('Beaker has no lid', 'top');   // cốc to: khí rót vào mà không phản ứng hết thì bay ra (bốc ngay ở miệng cốc)
  updateBeaker();
}

/* =====================  ĐỐT TRONG LỌ KHÍ  =====================
   Đốt thật không bỏ chất vào cốc rồi đun. Ba bước như SGK:
     1. nạp O₂ / Cl₂ vào lọ khí (ngày có muôi đốt thì bình thu khí kiêm lọ khí)
     2. thả chất rắn vào muôi đốt (muôi treo lên giá), kéo đèn cồn vào dưới muôi cho bén lửa
     3. đưa muôi đang cháy vào lọ → phản ứng có cờ burn trong phan-ung.js
   Sản phẩm khí ở lại trong lọ (giao nguyên lọ), sản phẩm rắn gạt ra đĩa, hơi nước đọng thành lọ. */
const FLAME_COL = {Mg:'#ffffff', Al:'#ffffff', Fe:'#ffc46b', S:'#6f8ff0', P:'#fff1c9', C:'#ff7a3a',
                   Cu:'#ff9a52', Zn:'#d6efb0', Na:'#ffd23f', K:'#c79bff', C12H22O11:'#ffa64d'};
const ladleFuel = () => Object.keys(lab.ladle).filter(f => lab.ladle[f] > 0);
function fillJar(f, dose){
  toxicCheck(f);
  lab.gas[f] = RQ((lab.gas[f]||0) + dose);
  SFX.pour();
  toast('Filled the Gas Jar with ' + doseStr(f, dose) + ' ' + sub(f) + '.');
  updateBeaker();
}
/* BỘ ĐỐT: kéo muôi vào thảm — hoặc thả chất rắn vào muôi — là muôi TREO lên giá giữa thảm (lab.spoonOn; vòng giá
   đỡ đĩa chặn, chén muôi thòng xuống); các bộ khác đang chiếm miệng cốc tháo ra. Kéo đèn cồn vào thảm thì đèn ĐỔI
   CHỖ với cốc: đèn vào giữa, ngay dưới muôi, cốc sang chỗ cất của đèn; ngọn lửa liếm chén muôi, muôi có chất thì một
   nhịp sau bén lửa. Kéo đèn ra khỏi thảm là trả chỗ; kéo muôi TRỐNG ra khỏi thảm là tháo muôi xuống;
   đổ chất trên muôi vào bồn thì muôi, đèn, cốc tự về chỗ cũ; đốt xong thì mọi thứ đứng yên (muôi trống kéo ra là tháo). */
const spoonUp = () => !!TOOLPOS.burn && !!lab.spoonOn;
const SPOON_BUSY = 'The spoon is mounted over the mat — finish burning, or drag it to the <b>Sink</b> to dump it, before attaching another setup.';
function mountSpoon(on){
  if(!TOOLPOS.burn || !!lab.spoonOn === on) return;
  if(on){
    if(lab.heaterOn) setHeat(false);
    if(lab.catcher) setCatch(false);
    if(lab.filterOn) setFilter(false);
    if(lab.elecOn) setElec(false);
    // muôi treo giữa thảm thì cốc tự lùi ra ngoài — sang đúng chỗ cất của muôi (vừa trống); tháo muôi thì cốc về
    if(!lab.bkPark){ const s = L3.slots.burn; lab.bkPark = {x: s.x, y: s.y}; lab.bkAuto = true; }
    lab.spoonOn = true;
  } else releaseSpoon();
  if(!on){ lab.ladleLit = false; syncLadle(); }
  layoutRigs(); SFX.clink(); updateBeaker();
}
// muôi rời giá (tháo xuống, đốt hết, đổ bồn): cốc bị muôi đẩy ra thì quay về giữa thảm
function releaseSpoon(){
  lab.spoonOn = false;
  if(lab.bkAuto){ lab.bkPark = null; lab.bkAuto = false; }
}
function loadLadle(f, dose){
  lab.ladle[f] = RQ((lab.ladle[f]||0) + dose);
  mountSpoon(true);
  SFX.grain();
  toast('Placed ' + doseStr(f, dose) + ' ' + sub(f) + ' on the Combustion Spoon — mounted on the stand.'
        + (lab.ladleLit || lab.lampUnder ? '' : ' Now drag the <b>Spirit Lamp</b> onto the mat to heat the spoon.'));
  syncLadle(); layoutRigs(); armIgnite(); updateCoach();
}
function lampUnder(on){
  if(on && !spoonUp()){ SFX.err(); toast('The spoon isn\'t mounted yet — drag the <b>Combustion Spoon</b> onto the mat (or drop a solid onto it) first.'); return; }
  if(!!lab.lampUnder === on) return;
  lab.lampUnder = on;
  if(!on && lab.ladleLit){ lab.ladleLit = false; syncLadle(); }   // rút đèn ra: chất chưa kịp đưa vào lọ thì tắt
  layoutRigs();
  SFX.clink(); if(on) SFX.ignite();
  armIgnite(); updateCoach();
}
// đèn đang ở dưới muôi có chất mà muôi chưa cháy → một nhịp sau thì bén (cả khi muôi vừa từ lọ quay về giá)
function armIgnite(){
  clearTimeout(lab.ignT);
  if(lab.lampUnder && spoonUp() && ladleFuel().length && !lab.ladleLit) lab.ignT = setTimeout(igniteLadle, 700);
}
function igniteLadle(){
  if(!lab || !lab.lampUnder || lab.ladleLit || !spoonUp() || !ladleFuel().length) return;
  lab.ladleLit = true;
  SFX.ignite();
  notify(ladleFuel().map(sub).join(', ') + ' on the spoon has ignited — drag the spoon into the <b>Gas Jar</b>!');
  syncLadle(); updateCoach();
}
function dumpLadle(){
  if(!ladleFuel().length){ toast('The spoon is empty.'); return; }
  lab.ladle = {}; lab.ladleLit = false; releaseSpoon();   // đổ bồn xong muôi về chỗ cất
  SFX.splash(); toast('Dumped the spoon contents into the Sink.');
  syncLadle(); layoutRigs(); updateCoach();
}
function burnInJar(){
  const fuel = ladleFuel();
  if(!fuel.length){ SFX.err(); notify('The spoon is empty — drop a solid from the cabinet onto it first.'); return; }
  if(!lab.ladleLit){ SFX.err(); notify('The solid isn\'t lit yet — drag the <b>Spirit Lamp</b> onto the mat under the spoon to ignite it first.'); return; }
  const gases = Object.keys(lab.gas).filter(f => lab.gas[f] > 0);
  if(!gases.length){
    SFX.err(); lab.ladleLit = false; syncLadle(); armIgnite();   // muôi về giá, đèn còn dưới thì bén lại
    notify('The jar is empty — trace oxygen ran out instantly and the flame died. Fill the jar with <b>O₂</b> or <b>Cl₂</b> first!');
    return;
  }
  const amtIn = f => CHEMS[f].s === 'k' ? (lab.gas[f]||0) : (lab.ladle[f]||0);
  const fired = [], obs = [];
  let solids = false;
  for(let pass = 0; pass < 4; pass++){
    const r = REACTIONS.find(r => r.burn && Object.keys(r.rg).every(f => amtIn(f) > 0));
    if(!r) break;
    const n = Math.min(...Object.keys(r.rg).map(f => amtIn(f) / r.rg[f]));
    learnRx(r);
    Object.keys(r.rg).forEach(f => {
      const box = CHEMS[f].s === 'k' ? lab.gas : lab.ladle;
      box[f] = RQ(box[f] - r.rg[f]*n);
      if(box[f] < 0.01) delete box[f];
    });
    Object.keys(r.pr).forEach(f => {
      const q = RQ(r.pr[f]*n);
      if(CHEMS[f].s === 'k'){ lab.gas[f] = RQ((lab.gas[f]||0) + q); toxicCheck(f); }  // khí ở lại trong lọ
      else if(f !== 'H2O'){ lab.solid[f] = RQ((lab.solid[f]||0) + q); solids = true; } // hơi nước đọng thành lọ
    });
    fired.push(eqStr(r));
    if(r.obs) obs.push(r.obs);
  }
  if(!fired.length){
    SFX.err(); lab.ladleLit = false; syncLadle(); armIgnite();   // muôi về giá, đèn còn dưới thì bén lại
    const ox = gases.filter(f => JAR_GASES.includes(f));
    notify(fuel.map(sub).join(', ') + (ox.length ? ' cannot burn in ' + ox.map(sub).join(', ') + '.'
                                                : ' will not burn in ' + gases.map(sub).join(', ') + ' — the jar needs <b>O₂</b> or <b>Cl₂</b>.')
          + ' Flame extinguished.');
    return;
  }
  unlockAch('burn1');
  burnFX(fuel[0]);
  SFX.roar(); if(fuel[0] === 'Fe') SFX.crackle();
  const left = ladleFuel();
  // đốt xong muôi vẫn treo trên giá, cốc vẫn đứng ngoài: không tự đổi chỗ — người chơi tự kéo muôi trống ra khỏi thảm
  lab.ladleLit = false;   // hết chất cháy, hoặc hết khí trong lọ → lửa tắt (còn chất thì muôi về giá, hơ lại)
  eqPop(fired);
  const seen = [obs.length ? '<i>' + obs.join(' ') + '</i>' : '', solids ? 'Solid product transferred from the spoon to the <b>filter dish</b>.' : '',
    left.length ? 'The jar ran out of gas and the flame went out — ' + left.map(sub).join(', ') + ' left on the spoon.' : ''].filter(Boolean);
  if(seen.length) notify(seen.join('<br>'));
  syncLadle();
  updateBeaker();
}
function burnFX(f){
  const jar = G.querySelector('#tool_gas'), sp = G.querySelector('#tool_burn');
  if(!jar) return;
  const gr = G.getBoundingClientRect(), s = gr.width/1280, r = jar.getBoundingClientRect();
  const cx = (r.left + r.width/2 - gr.left)/s, cy = (r.top + r.height*0.5 - gr.top)/s;
  if(sp){   // muôi dựng đứng thò vào lọ một nhịp: nắp muôi đậy đúng miệng lọ, rồi về giá (còn chất) hoặc về chỗ cất
    const jb = {l: parseFloat(jar.style.left), t: parseFloat(jar.style.top), w: parseFloat(jar.style.width), h: parseFloat(jar.style.height)};
    const js = jar.dataset.sid || 'sym-gasbottle', rim = anchorIn(js, 'rim', jb);   // bình có thể đang cất hay đang lắp trên giá
    moveTool('burn', 'sym-burnspoon', 'disc', rim.x, rim.y, jb.w / T3D[js].w, (parseInt(jar.style.zIndex) || 40) + 2);
    setTimeout(() => { if(lab){ layoutRigs(); armIgnite(); } }, 1300);
  }
  const col = FLAME_COL[f] || '#ffb347';
  const fx = document.createElement('div');
  fx.className = 'burnfx';
  fx.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;--fc:' + col;
  G.appendChild(fx); setTimeout(() => fx.remove(), 1500);
  // sắt toé hoa lửa, photpho/kim loại cháy toả khói trắng, còn lại vài tia nhỏ
  const smoke = ['P','Mg','Al','Zn','Na','K'].includes(f), n = f === 'Fe' ? 16 : 8;
  for(let k = 0; k < n; k++){
    const p = document.createElement('div');
    p.className = smoke ? 'burnsmoke' : 'burnspark';
    const a = Math.random()*Math.PI*2, d = 26 + Math.random()*(f === 'Fe' ? 52 : 26);
    p.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;--dx:' + (Math.cos(a)*d).toFixed(0) + 'px;--dy:'
      + (Math.sin(a)*d - (smoke ? 34 : 0)).toFixed(0) + 'px;--fc:' + col + ';animation-delay:' + (Math.random()*.25).toFixed(2) + 's';
    G.appendChild(p); setTimeout(() => p.remove(), 1500);
  }
}
function syncLadle(){
  if(lab && lab.day.free) renderFreeNote();   // muôi đổi thì giấy nhớ ca tự do ghi lại
  const sv = G.querySelector('#sv_burn'); if(!sv || !lab) return;
  const fuel = ladleFuel(), lit = lab.ladleLit && fuel.length > 0;
  sv.style.setProperty('--fuel', fuel.length ? 1 : 0);
  if(fuel.length) sv.style.setProperty('--lc', CHEMS[fuel[0]].c);
  setFx(sv, 'flame', lit ? 1 : 0);
  sv.style.setProperty('--fc', FLAME_COL[fuel[0]] || '#ffb347');
  const it = G.querySelector('#tool_burn');
  if(it){
    it.classList.toggle('lit', lit);
    it.setAttribute('aria-label', 'Combustion Spoon' + (fuel.length ? ' · ' + fuel.join(', ') : ''));
  }
}
function ladleHint(){
  if(!ladleFuel().length) return '<b>Combustion Spoon</b>: drag it onto the mat (or drop a solid onto it) to mount it → drag the <b>Spirit Lamp</b> onto the mat to heat the spoon → drag the lit spoon into the <b>Gas Jar</b> (filled with O₂ / Cl₂).';
  if(!lab.ladleLit) return 'Drag the <b>Spirit Lamp</b> onto the mat — it swaps with the beaker and heats the spoon until it ignites.';
  return 'The spoon is lit — drag it into the <b>Gas Jar</b> (filled with O₂ / Cl₂)!';
}

/* =====================  VÌ SAO KHÔNG PHẢN ỨNG?  =====================
   Cốc im re thì giáo sư nói LÝ DO (đốt nhầm chỗ, thiếu nhiệt, dãy hoạt động, chất không tan…)
   thay vì để trò thử bừa. focus = chất vừa rót: chỉ nói lý do có dính tới chất đó. */
const ACTIVITY = ['K','Na','Mg','Al','Zn','Fe','H','Cu','Ag'];
const METALS = ACTIVITY.filter(m => m !== 'H');
const metalOf = f => (f.match(/^(K|Na|Mg|Al|Zn|Fe|Cu|Ag|Ca|Ba|Mn)(?![a-z])/) || [])[1];
function whyNoReaction(focus){
  const mix = lab.mix, tools = lab.day.tools;
  const has = f => (mix[f]||0) > 0.009;
  const here = Object.keys(mix).filter(has), rest = here.filter(f => f !== 'H2O');
  const liquid = here.some(f => CHEMS[f].s === 'l' || CHEMS[f].s === 'd');
  const lies = f => (lab.undissolved[f]||0) > 0.009;   // chất rắn tan còn nằm dưới đáy, chưa khuấy
  // cốc khô: chất rắn chưa tan dưới đáy (KMnO₄…) vẫn nung được — như runReactions
  const ready = r => Object.keys(r.rg).every(f => has(f) || (f === 'H2O' && liquid) || (r.heat && !liquid && lies(f)));
  const hit = inv => !focus || inv.includes(focus);
  // câu nói lấy từ PROF_NO_RX (loi-thoai.js)
  const say = (k, v) => fillLine(PROF_NO_RX[k], v || {});
  for(const r of REACTIONS) if(r.burn && Object.keys(r.rg).every(f => has(f) || lies(f))){
    const g = Object.keys(r.rg).find(f => CHEMS[f].s === 'k'), fu = Object.keys(r.rg).find(f => f !== g), v = {fuel:sub(fu), gas:sub(g)};
    if(!hit([g, fu])) continue;
    // cốc to: đun cốc khô bằng đèn cồn là chất rắn bén lửa (bigHeatBurn)
    if(lab.big) return say(!tools.includes('heat') ? 'khong-den' : liquid ? 'dot-uot' : lab.heaterOn ? 'dot-dang-dun' : 'dot-den-con', v);
    return say(!tools.includes('burn') ? 'khong-muoi' : 'dot-sai-cho', v);
  }
  // đang đun mà chất cần NUNG KHÔ (dry) còn lẫn trong nước / dung dịch: nói cách tách ra, đừng để trò đun suông
  if(lab.heaterOn && liquid){
    const wet = here.filter(f => CHEMS[f].s === 'l' || CHEMS[f].s === 'd');
    const r = REACTIONS.find(r => r.dry && Object.keys(r.rg).every(f => has(f) || lies(f)) && (!r.cat || r.cat.every(has)));
    if(r && hit(Object.keys(r.rg).concat(wet))){
      const rs = Object.keys(r.rg).filter(f => CHEMS[f].s === 'r');
      return say(tools.includes('filter') && rs.every(isPrecip) ? 'can-kho-loc' : 'can-kho', {list:rs.map(sub).join(', ')});
    }
  }
  // Al, Fe trong H₂SO₄ / HNO₃ đặc nguội: thụ động — nói rõ, đừng chỉ bảo "cần nhiệt"
  if(!lab.heaterOn) for(const a of ['H2SO4','HNO3']) if(concOf(a) > 0.009) for(const m of ['Al','Fe'])
    if(has(m) && hit([m, a])) return say('thu-dong', {m, acid:sub(a)});
  if(!lab.heaterOn && tools.includes('heat')){
    const r = REACTIONS.find(r => r.heat && !(r.dry && liquid) && ready(r) && (!r.cat || r.cat.every(has)) && concOK(r));
    if(r && hit(Object.keys(r.rg))) return say('thieu-nhiet');
  }
  // đủ chất, đủ nhiệt, đúng nồng độ nhưng thiếu chất xúc tác (KClO₃ cần MnO₂)
  for(const r of REACTIONS) if(r.cat && !r.elec && !r.burn && !(r.dry && liquid) && ready(r) && !r.cat.every(has) && concOK(r) && (!r.heat || lab.heaterOn)){
    const c = r.cat.find(f => !has(f));
    if(hit(Object.keys(r.rg))) return say('thieu-xt', {cat:sub(c)});
  }
  // đủ chất, đủ nhiệt nhưng axit đang loãng mà phương trình cần axit đặc
  for(const r of REACTIONS) if(!r.elec && !r.burn && ready(r) && (!r.cat || r.cat.every(has)) && !concOK(r) && (!r.heat || lab.heaterOn)){
    const a = Object.keys(r.tag).find(f => r.tag[f] === 'đặc' && !(concOf(f) > 0.009));
    if(a && hit(Object.keys(r.rg).concat(r.cat || []))) return say('can-dac', {acid:sub(a)});
  }
  const metals = METALS.filter(has);
  for(const a of ['HCl','H2SO4']) if(has(a)) for(const m of metals)
    if(ACTIVITY.indexOf(m) > ACTIVITY.indexOf('H') && hit([m, a]))
      return say('sau-hidro', {m, acid:sub(a)});
  const salts = rest.filter(f => !METALS.includes(f) && CHEMS[f].s === 'r' && CHEMS[f].sol && METALS.includes(metalOf(f)));
  for(const m of metals) for(const s of salts){
    const sm = metalOf(s);
    if(m !== sm && ACTIVITY.indexOf(m) > ACTIVITY.indexOf(sm) && hit([m, s]))
      return say('yeu-hon', {m, sm, salt:sub(s)});
  }
  if(has('H2O') && rest.length && rest.every(f => metals.includes(f)) && hit(rest.concat('H2O')))
    return say('kl-nuoc', {list:rest.join(', ')});
  if(has('H2O') && rest.length && rest.every(isPrecip) && hit(rest.concat('H2O')))
    return say('khong-tan', {list:rest.map(sub).join(', ')});
  const sol = rest.filter(f => CHEMS[f].s === 'r' && CHEMS[f].sol && (metalOf(f) || f.startsWith('NH4')));   // muối thật, không tính đường
  if(sol.length >= 2 && sol.length === rest.length && hit(sol))
    return say('trao-doi', {list:sol.map(sub).join(' and ')});
  return null;
}
// nói một lần cho mỗi lý do mới — rót tiếp cùng một lỗi thì không lải nhải
function explainNoRx(focus){
  const why = whyNoReaction(focus);
  if(!why || why === lab.lastWhy) return;
  lab.lastWhy = why;
  setTimeout(() => { if(lab) notify('<b>Prof. Hoffmann:</b> ' + why); }, 350);
}

/* =====================  AN TOÀN PHÒNG THÍ NGHIỆM  =====================
   Ba thói quen KHTN 8 dạy, giờ thành luật chơi: đeo kính & găng trước khi lấy hoá chất,
   bật tủ hút khi làm với khí độc, pha axit thì rót AXIT vào NƯỚC. Phạm lỗi thì giáo sư nhắc,
   làm hộ cho an toàn, và ca đó mất sao thứ ba. Ngày đầu tiên chỉ nhắc, không trừ. */
const TOXIC = ['Cl2','SO2','NH3','NO2','NO','CO'];
// tủ hút vẽ thẳng (không qua <use>) để CSS quay được cánh quạt khi bật
const HOOD_SVG = '<svg width="96" height="66" viewBox="0 0 100 70">'
  + '<rect x="4" y="4" width="92" height="62" rx="8" fill="#e8e0cc" stroke="#3b3025" stroke-width="3"/>'
  + '<path d="M10,12 L58,12 M10,58 L58,58" stroke="#3b3025" stroke-width="1.5" opacity=".3"/>'
  + '<circle cx="34" cy="35" r="22" fill="#fffdf5" stroke="#3b3025" stroke-width="2.5"/>'
  + '<g class="fanblades">' + [0,120,240].map(a => '<path transform="rotate(' + a + ' 34 35)" d="M34,35 Q27,20 35,14 Q44,20 34,35 Z" fill="#9fb8c8" stroke="#3b3025" stroke-width="2" stroke-linejoin="round"/>').join('') + '</g>'
  + '<circle cx="34" cy="35" r="4" fill="#3b3025"/>'
  + '<rect x="68" y="16" width="18" height="38" rx="5" fill="#fffdf5" stroke="#3b3025" stroke-width="2.5"/>'
  + '<rect class="knob" x="70" y="36" width="14" height="16" rx="3" stroke="#3b3025" stroke-width="2"/></svg>';
/* khay to trên phần bàn kéo dài sang trái, trước mặt khách (#custtray: hàng giao trượt tới đây). Khay nằm trong cột
   khách nên theo cột khi màn rộng hơn 16:9; style.css neo nó theo bàn (y 440 → 580 trên màn 1280×720).
   Vẽ theo cùng điểm tụ với bàn (x ≈ CX, y ≈ VP_Y): ở bên trái nên mép sau lệch hẳn sang phải, thấy mặt bên phải.
   Khay là chỗ DUY NHẤT để giao hàng (data-dz="cust"): chỉ các mảng vẽ của khay bắt chuột, phần trống của svg thì không.
   .tray-dz là viền nét đứt quanh khay, chỉ hiện lúc đang kéo cốc / bình khí / đĩa lọc */
const TRAY_SVG = '<svg class="traysvg" viewBox="0 0 340 140">'
  + '<path d="M38,126 L292,126 L330,22 L106,22 Z" fill="#3b3025" opacity=".14"/>'
  + '<g id="custtray" data-dz="cust">'
  + '<path d="M282,118 L321,15 L321,25 L282,129 Z" fill="#95a1ab" stroke="#83909b" stroke-width="1.6" stroke-linejoin="round"/>'
  + '<path d="M32,118 L282,118 L282,129 L32,129 Z" fill="#a9b4bd" stroke="#83909b" stroke-width="1.6" stroke-linejoin="round"/>'
  + '<path d="M98,15 L321,15 L282,118 L32,118 Z" fill="#cfd6dc" stroke="#96a2ac" stroke-width="1.6" stroke-linejoin="round"/>'
  + '<path d="M110,24 L306,24 L272,108 L48,108 Z" fill="#e7ecf0" stroke="#aeb9c2" stroke-width="1.8" stroke-linejoin="round" opacity=".92"/>'
  + '<path d="M122,32 L200,32 M66,98 L100,98" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>'
  + '<path d="M98,15 H321 V25 L282,129 H32 V118 Z" fill="none" stroke="#3b3025" stroke-width="3" stroke-linejoin="round"/>'
  + '<path class="tray-dz" d="M90,6 L334,6 L291,137 L22,137 Z"/>'
  + '</g></svg>';
function safetyHit(code, msg){
  if(lab.safeHits[code]) return;        // mỗi loại lỗi chỉ tính một lần trong ca
  lab.safeHits[code] = 1;
  if(!lab.hard){ notify('<b>Prof. Hoffmann:</b> ' + msg); return; }   // chế độ thường: chỉ giảng, không tính lỗi
  const warnOnly = lab.i === 0;         // ngày đầu: chỉ nhắc cho quen, không trừ sao
  if(!warnOnly){ lab.safety++; runMiss(); }
  SFX.err();
  notify('<b>Prof. Hoffmann:</b> ' + msg + ' <i>' + (warnOnly ? PROF_SAFETY.nhacThoi : PROF_SAFETY.truSao) + '</i>');
}
function wearGoggles(){
  if(lab.goggles) return;
  lab.goggles = true;
  const el = G.querySelector('#goggles');
  if(el){ el.classList.add('worn'); el.querySelector('.wallcap').textContent = 'Goggles & Gloves on'; }
  SFX.clink();
  updateCoach();
}
function setHood(on){
  lab.hood = on;
  const el = G.querySelector('#hoodsw');
  if(el){ el.classList.toggle('on', on); el.querySelector('.wallcap').textContent = 'Fume Hood: ' + (on ? 'ON' : 'off'); }
  if(on) SFX.ignite(); else SFX.clink();
  updateCoach();
}
// khí độc vừa xuất hiện (rót ra, nạp vào lọ, hay phản ứng sinh ra) mà tủ hút còn tắt
function toxicCheck(f){
  if(!TOXIC.includes(f) || lab.hood) return;
  safetyHit('tu-hut', fillLine(PROF_SAFETY['tu-hut'], {f:sub(f)}));
  setHood(true);
}
// trước khi rót chất đầu tiên vào cốc / pha thêm nước
function pourSafety(f){
  if(!lab.goggles){
    safetyHit('kinh', PROF_SAFETY['kinh']);
    wearGoggles();
  }
}

/* ---- pouring animation (visual only; logic already applied) ----
   Neo theo beakerBox(): cốc giờ trôi theo phối cảnh và nhấc lên khi đun,
   nên toạ độ cứng như bản bàn phẳng cũ sẽ rót trượt ra ngoài. */
/* Hình học cốc trên màn hình LÚC NÀY (giữa thảm, nhấc trên kiềng, hay đang đặt bên ngoài): tâm miệng, bán kính lòng cốc,
   mặt chất lỏng (null nếu cốc khô), mặt lớp chất rắn, đáy. Mọi hiệu ứng rót / sủi bọt / kết tủa rơi neo theo đây,
   không theo hộp hình (hộp có cả miệng đổ nên tâm hộp lệch khỏi tâm cốc). */
function beakerGeo(){
  if(lab && lab.big) return bigGeo();   // cốc to: hiệu ứng neo theo cốc trong khung
  const b = beakerBoxAt(lab && lab.heaterOn), k = b.w / BK.w, at = vy => b.t + vy*k;
  const bk = G.querySelector('#beakerItem');
  return {x: b.l + BK.cx*k, mouth: at(BK.top), floor: at(BK.bot), rx: BK.rx*k, ry: BK.ry*k,
          surf: lab && lab.bkH ? at(BK.bot - lab.bkH) : null, solid: at(BK.bot - (lab && lab.bkPH || 0)),
          z: (bk && parseInt(bk.style.zIndex)) || ZB};
}
function pourFX(f){
  const c = CHEMS[f], cs = contSym(f), q = beakerGeo(), m = q.mouth;
  const isPip = (cs === 'sym-bottle-liquid'), isSpoon = (cs === 'sym-jar-powder');
  const land = q.surf !== null ? q.surf : q.solid;   // chất rơi tới mặt chất lỏng; cốc khô thì tới đáy / mặt chất rắn
  setTimeout(() => bigSlosh(isPip ? 4.5 : 3), 350);   // cốc to: chất rơi xuống mặt nước làm gợn sóng
  const g = document.createElement('div');
  g.className = 'pourghost' + (isPip ? ' ppip' : isSpoon ? ' pspoon' : '');
  g.style.zIndex = q.z + 3;
  if(isPip){        // ống nhỏ giọt: đầu ống (đáy hình 34×120) chúc ngay trên tâm miệng cốc
    g.style.left = (q.x - 17) + 'px'; g.style.top = (m - 126) + 'px';
    g.innerHTML = sym('sym-pipette',34,120,'--lc:'+c.c);
  } else if(isSpoon){ // thìa bột: lòng thìa (điểm xoay 24% 96%) ngay trên miệng cốc, nghiêng đổ vào giữa
    g.style.left = (q.x - 72*0.24 - 6) + 'px'; g.style.top = (m - 72*0.96 - 8) + 'px';
    g.innerHTML = sym('sym-spoon',72,72,'--lc:'+c.c+';--spop:1');
  } else {          // kim loại / khí giữ nguyên vật đựng; điểm xoay (80% 90%) bên phải miệng, miệng lọ ngả vào giữa
    g.style.left = (q.x + 36 - 58*0.8) + 'px'; g.style.top = (m - 10 - 80*0.9) + 'px';
    g.innerHTML = sym(cs,58,80,'--lc:'+c.c+';--lc2:#00000022');
  }
  G.appendChild(g);
  if(isPip){        // dòng chảy từ đầu ống xuống ĐÚNG mặt chất lỏng, chạm mặt thì gợn vòng
    const st = document.createElement('div');
    st.className = 'stream';
    st.style.cssText = 'left:' + (q.x - 3.5) + 'px;top:' + (m - 6) + 'px;background:' + c.c + ';z-index:' + (q.z + 2)
      + ';--len:' + Math.max(8, land - m + 6).toFixed(0) + 'px';
    G.appendChild(st); setTimeout(()=>st.remove(), 850);
    if(q.surf !== null){
      const rp = document.createElement('div');
      rp.className = 'ripple';
      rp.style.cssText = 'left:' + q.x + 'px;top:' + land + 'px;width:' + (q.rx*1.3).toFixed(0) + 'px;height:' + (q.ry*1.3).toFixed(0)
        + 'px;z-index:' + (q.z + 2);
      G.appendChild(rp); setTimeout(()=>rp.remove(), 900);
    }
    SFX.pour();
  } else {          // hạt rơi từ miệng xuống mặt chất lỏng / đáy, rải trong lòng cốc
    for(let k=0;k<7;k++){
      const gr = document.createElement('div');
      gr.className = 'grain';
      gr.style.cssText = 'left:' + (q.x + (Math.random()*2 - 1)*q.rx*0.35) + 'px;top:' + (m - 4 + Math.random()*6) + 'px;background:' + c.c
        + ';border:1px solid #3b302566;z-index:' + (q.z + 2) + ';--fall:' + Math.max(6, land - m).toFixed(0) + 'px;animation-delay:' + (Math.random()*.35) + 's';
      G.appendChild(gr); setTimeout(()=>gr.remove(), 1000);
    }
    SFX.grain();
  }
  setTimeout(()=>g.remove(), 900);
}

/* ---- beaker visuals ---- */
/* Giấy nhớ ca tự do: ghi đúng những hạt đang có. Chất điện li đã tan (axit, kiềm, muối tan) phân li thành ION TỰ DO,
   cộng dồn theo từng loại ion (NaCl + Na₂SO₄ → một dòng Na⁺); kết tủa, chất chưa tan, nước, đường, khí giữ nguyên
   công thức hợp chất. Thêm bình khí, đĩa lọc, muôi đốt nếu có. Chỉ ghi công thức và lượng — không tên, không nhãn. */
const ION_Z = {Cl:-1, Br:-1, ClO:-1, ClO3:-1, AlO2:-1, NO3:-1, HCO3:-1, OH:-1, MnO4:null, SO4:-2, CO3:-2, SO3:-2, PO4:-3};
const CAT_Z = {H:1, Na:1, K:1, NH4:1, Ag:1, Ca:2, Ba:2, Mg:2, Zn:2, Cu:2, Mn:2, Al:3, Fe:null};
const ION_COL = {'Cu2+':'#4f9fd8', 'Fe2+':'#bcd6b4', 'Fe3+':'#d9a86a', 'Mn2+':'#f3dfe0', 'MnO4-':'#8a3d9e', 'MnO42-':'#3e7d4a'};
// công thức → {cat, zc, nc, an, za, na} nếu là axit / bazơ / muối của các ion trên, không thì null
function ionParts(f){
  for(const an of Object.keys(ION_Z).sort((a, b) => b.length - a.length)){
    const m = new RegExp('^(?:\\((NH4)\\)(\\d+)|(NH4|[A-Z][a-z]?)(\\d*))(?:\\(' + an + '\\)(\\d+)|' + an + '(\\d*))$').exec(f);
    if(!m) continue;
    const cat = m[1] || m[3]; if(!(cat in CAT_Z) || (cat === 'H' && an === 'OH')) continue;
    const nc = +(m[2] || m[4] || 1), na = +(m[5] || m[6] || 1);
    let zc = CAT_Z[cat], za = ION_Z[an];
    if(za === null) za = -zc*nc/na; if(zc === null) zc = -za*na/nc;
    return {cat, zc, nc, an, za, na};
  }
  return null;
}
const WEAK_ACIDS = [];   // axit rất yếu (gần như không phân li) thì thêm vào đây để ghi dạng phân tử
const dissolves = f => f !== 'H2O' && f !== 'C12H22O11' && !WEAK_ACIDS.includes(f) && (CHEMS[f].sol || CHEMS[f].s === 'd') && ionParts(f);
const ionHTML = (base, z) => sub(base) + '<sup>' + (Math.abs(z) > 1 ? Math.abs(z) : '') + (z > 0 ? '+' : '−') + '</sup>';
function renderFreeNote(){
  const host = G.querySelector('#freenote-body'); if(!host) return;
  const n10 = v => v/10;
  const qty = (v, base) => lab.hard && base !== 'H2O' ? fmt(n10(v)*molarMass(base), 2) + ' g' : amt(v);
  const row = (html, v, base, col) => `<div class="fn-row"><i class="fn-sw" style="background:${col || 'transparent'}"></i>`
    + `<b>${html}</b><span class="fn-q">${qty(v, base)}</span></div>`;
  const list = o => Object.keys(o).filter(f => o[f] > 0);
  // cốc: gom ion từ mọi chất điện li đã tan
  const ions = new Map(), mols = [];
  list(lab.mix).forEach(f => {
    const p = dissolves(f);
    if(!p){ mols.push(f); return; }
    const c = concOf(f), v = lab.mix[f] - c;          // axit đặc gần như không phân li: ghi dạng phân tử
    if(c > 0.009) mols.push(f + '@đặc');
    if(v <= 0.009) return;
    [[p.cat, p.zc, p.nc], [p.an, p.za, p.na]].forEach(([base, z, k]) => {
      const key = base + (Math.abs(z) > 1 ? Math.abs(z) : '') + (z > 0 ? '+' : '-');
      const o = ions.get(key) || {base, z, v:0}; o.v += v*k; ions.set(key, o);
    });
  });
  const ionRows = [...ions.entries()].sort((a, b) => (b[1].z > 0) - (a[1].z > 0) || b[1].v - a[1].v)
    .map(([key, o]) => row(ionHTML(o.base, o.z), RQ(o.v), o.base, ION_COL[key]));
  const molAmt = f => f.endsWith('@đặc') ? concOf(baseChem(f)) : lab.mix[f];
  mols.sort((a, b) => (a === 'H2O') - (b === 'H2O') || molAmt(b) - molAmt(a));
  const molRows = mols.map(f => { const b = baseChem(f); return row(sub(b) + (b !== f ? ' (conc.)' : ''), molAmt(f), b, CHEMS[b].c); }).concat(list(lab.undissolved).map(f => row(sub(f), lab.undissolved[f], f, CHEMS[f].c)));
  const plain = o => list(o).map(f => row(sub(f), o[f], f, CHEMS[f].c)).join('');
  const sec = (title, rows) => rows ? '<div class="fn-sec">' + title + '</div>' + rows : '';
  const cup = ionRows.join('') + (ionRows.length && molRows.length ? '<hr class="fn-hr">' : '') + molRows.join('');
  const html = sec('Beaker', cup) + sec('Gas Jar', plain(lab.gas)) + sec('Filter Dish', plain(lab.solid)) + sec('Combustion Spoon', plain(lab.ladle));
  host.innerHTML = html || '<div class="fn-empty">Beaker empty</div>';
}
/* thể tích chất lỏng trong cốc (cùng đơn vị lượng chất): nước, chất lỏng, dung dịch tính đủ; chất rắn TAN vào chỉ làm nước
   dâng chút xíu — khuấy tan muối, đường mà mực nước dâng vọt lên là sai thực tế */
const liqVol = (f, v) => CHEMS[f].s === 'r' ? v * .1 : v;
// màu quá nhạt (gần trắng): khí không màu, chất rắn trắng…
const lightHex = c => { const m = /^#([0-9a-f]{6})$/i.exec(c); if(!m) return false; const n = parseInt(m[1], 16);
  return .299*(n >> 16) + .587*(n >> 8 & 255) + .114*(n & 255) > 225; };
function updateBeaker(){
  if(lab.day.free) renderFreeNote();
  const mix = lab.mix, ud = lab.undissolved;
  let liq = 0, pre = 0, liqColor = '#cfe6f2', preColor = '#ddd', preMax = 0, colMax = 0;
  Object.keys(mix).forEach(f => {
    if(isPrecip(f)){ pre += mix[f]; if(mix[f] > preMax){ preMax = mix[f]; preColor = CHEMS[f].c; } }
    else {
      liq += liqVol(f, mix[f]);
      if(f !== 'H2O' && mix[f] > colMax){ colMax = mix[f]; liqColor = CHEMS[f].c; }
    }
  });
  Object.keys(ud).forEach(f => { pre += ud[f]; if(ud[f] > preMax){ preMax = ud[f]; preColor = CHEMS[f].c; } }); // undissolved settles like sediment
  const zone = G.querySelector('#beakerItem');
  const lq = G.querySelector('#bk-liquid'), men = G.querySelector('#bk-meniscus');
  const pr = G.querySelector('#bk-precip'), tex = G.querySelector('#bk-precip-tex');
  // thang mức cũ (cốc cao 196) quy ra cốc 3D (đơn vị viewBox của sym-beaker)
  const f = BK.hMax/196;
  const PH = pre ? Math.min(7 + pre*8, 54)*f : 0;
  // mặt nước luôn nằm trên mặt lớp chất rắn (ít nước mà nhiều cặn thì chỉ còn lớp nước mỏng phủ trên)
  const H = liq ? Math.max(Math.min(30 + liq*15, 196)*f, PH + 3) : 0, y = BK.bot - H;
  // cột nước = hình trụ từ elip mặt nước (nửa sau) xuống elip mặt chất rắn / đáy cốc (nửa trước)
  const yS = BK.bot - PH, L = BK.cx - BK.rx, R = BK.cx + BK.rx, arc = ' A' + BK.rx + ',' + BK.ry + ' 0 0 1 ';
  if(liq) lq.style.d = 'path("M' + L + ',' + y + arc + R + ',' + y + ' L' + R + ',' + yS + arc + L + ',' + yS + ' Z")';
  lq.setAttribute('opacity', liq ? (colMax ? 0.8 : 0.55) : 0);   // nước trong thì trong hơn: thấy rõ cặn bên dưới
  lq.style.fill = liqColor;
  men.setAttribute('transform', 'translate(0,'+y+')');
  men.setAttribute('opacity', liq ? 1 : 0);
  lab.bkH = H; lab.bkPH = PH;                            // beakerGeo(): rót / bọt / kết tủa rơi tới đúng mặt
  pr.setAttribute('y', BK.bot-PH); pr.setAttribute('height', PH ? PH + BK.ry : 0);
  pr.style.fill = preColor;
  const ps = G.querySelector('#bk-precip-surf');         // mặt trên lớp chất rắn: elip, sáng hơn thân lớp một chút
  if(ps){ ps.setAttribute('transform', 'translate(0,'+(BK.bot-PH)+')'); ps.setAttribute('opacity', pre ? 1 : 0);
          if(/^#[0-9a-f]{6}$/i.test(preColor)) ps.style.fill = lerpHex(preColor, '#ffffff', .18); }
  tex.setAttribute('opacity', pre ? 1 : 0);
  tex.setAttribute('transform', 'translate(0,'+(-Math.max(0, PH-4))+')'); // hạt lấm tấm nằm trên mặt kết tủa
  const dr = G.querySelector('#bk-drops');
  if(dr) dr.setAttribute('opacity', lab.heaterOn && (liq || lab.steam) ? 1 : 0);   // nung khô: hơi nước đọng thành giọt trên thành cốc
  // đổi màu: vệt màu mới loang ra từ giữa khối chất lỏng, TRONG lòng cốc (nhóm bk-swirl nằm dưới bkclip)
  const swg = G.querySelector('#bk-swirl');
  if(swg && liq && liqColor !== lab.lastColor && lab.lastColor){
    const sw = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    sw.setAttribute('cx', BK.cx); sw.setAttribute('cy', BK.bot - H/2); sw.setAttribute('r', BK.rx*0.25);
    sw.setAttribute('class', 'bkswirl'); sw.style.fill = liqColor;
    swg.appendChild(sw); setTimeout(()=>sw.remove(), 950);
  }
  if(lab.big) paintBig();
  lab.lastColor = liq ? liqColor : '';
  const gs = G.querySelector('#sv_gas');
  if(gs){ const full = tot(lab.gas) ? 1 : 0;
          setFx(gs, 'gasop', full); gs.style.setProperty('--stopop', full); }
  const gj = G.querySelector('#tool_gas');   // bình kiêm lọ khí: rê chuột thấy đang chứa khí gì
  if(gj){ const ks = Object.keys(lab.gas).filter(f => lab.gas[f] > 0);
          gj.setAttribute('aria-label', 'Gas Jar' + (ks.length ? ' · ' + ks.join(', ') : '')); }
  if(lab.elecOn) renderElecPanel();
  updateCoach();
  syncDish();
  // ngày 1 (và lần đầu giao khí / rắn): khay sáng xanh + bàn tay hướng dẫn kéo tới chỗ cần thiết
  updateTutHand();
}
function clearTutHand(){
  G.querySelectorAll('#tuthand, #tuttrail, #tutzone').forEach(el => el.remove());
  G.querySelectorAll('.tut-hi').forEach(el => el.classList.remove('tut-hi'));
  if(lab) lab.tutKey = null;
}
function tutBox(el){
  if(!el) return null;
  const r = gameRect(), s = r.width/1280, b = el.getBoundingClientRect();
  if(!b.width && !b.height) return null;
  return {l:(b.left - r.left)/s, t:(b.top - r.top)/s, w:b.width/s, h:b.height/s};
}
const tutCenter = el => { const bx = tutBox(el); return bx && {x:bx.l + bx.w/2, y:bx.t + bx.h/2}; };
function computeTutStep(){
  if(!lab || lab.ending || lab.hard || lab.day.free || drag || !lab.otag || !G.querySelector('#custwalk:not(.walking):not(.away)')) return null;
  const od = lab.day.orders[lab.oi], ready = readyVessel(), q = beakerGeo(), trayPt = tutCenter(G.querySelector('#custtray'));
  if(!od || !trayPt) return null;
  const tut = save.tutSeen || (save.tutSeen = {});
  if(lab.i === 0 && !save.stars[1] && !tut.day1){
    if(ready){
      const ph = ready.includes(':') ? ready.split(':')[1] : (ready === 'beaker' ? 'liquid' : ready);
      const liqTop = q.surf !== null ? q.surf : q.mouth;
      const from = lab.big ? {x:q.x, y:(liqTop + q.solid)/2} : tutCenter(G.querySelector('#beakerItem'));
      const zone = lab.big && q.surf !== null ? {l:q.x - q.rx, t:q.surf, w:q.rx*2, h:Math.max(32, q.solid - q.surf)} : null;
      return from ? {key:'day1-serve-' + ph, from, to:trayPt, zone, readyTray:true} : null;
    }
    const wet = lab.big ? bigWet() : (lab.mix.H2O || 0) > 0.009;
    if(tot(lab.undissolved) > 0 && wet){
      const rod = G.querySelector(lab.big ? '#bpt_rod' : '#tool_rod');
      const from = tutCenter(rod);
      return from ? {key:'day1-stir', from, to:{x:q.x, y:(q.mouth + q.floor)/2}, hiEl:rod} : null;
    }
    const hasChem = ((lab.mix[od.chem] || 0) + (lab.undissolved[od.chem] || 0)) > 0.009;
    const hasWater = (lab.mix.H2O || 0) > 0.009;
    const target = !hasChem ? od.chem : (od.water && !hasWater ? 'H2O' : null);
    if(target){
      const ch = G.querySelector('.chem[data-f="' + target + '"]');
      const from = tutCenter(ch);
      return from ? {key:'day1-pour-' + target, from, to:{x:q.x, y:(q.mouth + q.floor)/2}, hiEl:ch} : null;
    }
  }
  if(ready){
    const ph = ready.includes(':') ? ready.split(':')[1] : (ready === 'beaker' ? 'liquid' : ready);
    if((ph === 'gas' && !tut.gas) || (ph === 'solid' && !tut.solid)){
      if(lab.big){
        if(ready === 'gas' || ready === 'cat:gas' || ready === 'an:gas'){
          const side = ready.includes(':') ? ready.split(':')[0] : null;
          const l = side === 'an' ? q.x + 2 : q.x - q.rx, w = side ? q.rx - 2 : q.rx*2;
          const yTop = q.mouth + 6, yBot = q.surf !== null ? q.surf - 4 : (lab.bbS ? q.solid - 6 : q.floor - 4);
          const h = Math.max(40, yBot - yTop);
          return {key:'first-' + ready, from:{x:l + w/2, y:yTop + h/2}, to:trayPt, zone:{l, t:yTop, w, h}, readyTray:true};
        }
        if(ready === 'cat:solid' || ready === 'an:solid'){
          const bx = tutBox(G.querySelector('[data-cell="' + ready + '"]'));
          return bx ? {key:'first-' + ready, from:{x:bx.l + bx.w/2, y:bx.t + bx.h/2}, to:trayPt, zone:bx, readyTray:true} : null;
        }
        if(ready === 'solid'){
          const yBot = q.floor, yTop = Math.min(q.solid - 6, yBot - 28), h = Math.max(28, yBot - yTop);
          const l = q.x - q.rx, w = q.rx*2;
          return {key:'first-' + ready, from:{x:q.x, y:yTop + h/2}, to:trayPt, zone:{l, t:yTop, w, h}, readyTray:true};
        }
      } else {
        const el = G.querySelector(ph === 'gas' ? '#tool_gas' : '#dishEl');
        const bx = tutBox(el);
        return bx ? {key:'first-' + ready, from:{x:bx.l + bx.w/2, y:bx.t + bx.h/2}, to:trayPt, zone:bx, hiEl:el, readyTray:true} : null;
      }
    }
  }
  return null;
}
function updateTutHand(){
  const step = computeTutStep();
  const tr = G.querySelector('#custtray');
  if(tr) tr.classList.toggle('ready', !!((step && step.readyTray) || (autoCoach() && readyVessel())));
  if(!step){ clearTutHand(); return; }
  if(lab.tutKey === step.key && G.querySelector('#tuthand')) return;
  clearTutHand();
  lab.tutKey = step.key;
  const host = G.querySelector('.scene') || G;
  if(step.hiEl) step.hiEl.classList.add('tut-hi');
  if(step.zone){
    const z = document.createElement('div');
    z.className = 'tutzone'; z.id = 'tutzone';
    z.style.cssText = 'left:' + step.zone.l.toFixed(1) + 'px;top:' + step.zone.t.toFixed(1)
      + 'px;width:' + step.zone.w.toFixed(1) + 'px;height:' + step.zone.h.toFixed(1) + 'px';
    host.appendChild(z);
  }
  const mx = (step.from.x + step.to.x)/2, my = Math.min(step.from.y, step.to.y) - 42;
  const trSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  trSvg.setAttribute('class', 'tuttrail'); trSvg.setAttribute('id', 'tuttrail'); trSvg.setAttribute('viewBox', '0 0 1280 720');
  trSvg.innerHTML = '<path d="M' + step.from.x.toFixed(1) + ',' + step.from.y.toFixed(1)
    + ' Q' + mx.toFixed(1) + ',' + Math.max(24, my).toFixed(1) + ' ' + step.to.x.toFixed(1) + ',' + step.to.y.toFixed(1) + '"/>';
  host.appendChild(trSvg);
  const h = document.createElement('div');
  h.className = 'tuthand'; h.id = 'tuthand'; h.innerHTML = ico('hand', 52);
  h.style.setProperty('--x0', step.from.x.toFixed(1) + 'px');
  h.style.setProperty('--y0', step.from.y.toFixed(1) + 'px');
  h.style.setProperty('--x1', step.to.x.toFixed(1) + 'px');
  h.style.setProperty('--y1', step.to.y.toFixed(1) + 'px');
  host.appendChild(h);
}
// bình nào (cốc / bình khí / đĩa lọc) đang chứa đúng hàng của khách hiện tại, không có thì null
function readyVessel(){
  const od = lab.day.orders[lab.oi]; if(!od || !lab.otag) return null;
  if(lab.big){   // cốc to: lớp nào (lỏng / rắn / khí) đang đúng hàng
    const P = bigPhases(), keep = lab.sel; let hit = null;
    for(const ph of ['liquid', 'solid', 'gas']){ lab.sel = PH_SEL[ph]; if(checkServe(P[ph], od) === true){ hit = ph; break; } }
    for(const s of hit ? [] : ['cat', 'an']) for(const ph of ['liquid', 'solid', 'gas']){
      lab.sel = PH_SEL[ph]; if(!hit && checkServe(eleCont(s, ph), od) === true) hit = s + ':' + ph; }
    lab.sel = keep; return hit;
  }
  const keep = lab.sel; let hit = null;
  for(const [sel, box] of [['beaker', lab.mix], ['gas', lab.gas], ['solid', lab.solid]]){
    lab.sel = sel; if(checkServe(box, od) === true){ hit = sel; break; }
  }
  lab.sel = keep; return hit;
}
/* Đĩa thuỷ tinh chỉ TỒN TẠI khi đang có chất rắn trên nó (lọc ra, hoặc gạt từ muôi), ở góc trước bên phải thảm. */
function syncDish(){
  const host = G.querySelector('#dishHost'); if(!host) return;
  const ks = Object.keys(lab.solid).filter(f => lab.solid[f] > 0);
  if(!ks.length){ host.innerHTML = ''; return; }
  if(!host.querySelector('#dishEl')){
    const d = L3.dock.dish, k = kAt(d), w = T3D['sym-dish'].w*k, h = T3D['sym-dish'].h*k;
    host.innerHTML = place3({sid:'sym-dish', an:'base', x:d.x, y:d.y, k, z:zAt(d.y) + 20, id:'dishEl', svgId:'sv_dish', cls:'grab',
                             style:'--sop:1', title:'Filter dish'});
    dragify(host.querySelector('#dishEl'), 'dish', {w, h,
      ghostHTML: () => G.querySelector('#sv_dish').outerHTML.replace('width="100%" height="100%"', 'width="'+w+'" height="'+h+'"')});
  }
  G.querySelector('#sv_dish').style.setProperty('--lc', CHEMS[ks[0]].c);
}
// sủi bọt: bọt sinh TRONG khối chất lỏng, nổi lên tới mặt thì vỡ; vài vệt khí bay lên khỏi mặt
function spawnBubbles(){
  const q = beakerGeo(), top = q.surf !== null ? q.surf : q.mouth, deep = Math.max(10, q.solid - top);
  for(let k=0; k<6; k++){
    const b = document.createElement('div');
    b.className = 'bubble';
    const sz = 5 + Math.random()*7, y0 = top + 6 + Math.random()*(deep - 10);
    b.style.cssText = 'width:'+sz+'px;height:'+sz+'px;left:'+(q.x - sz/2 + (Math.random()*2 - 1)*q.rx*0.7)+'px;'
      + 'top:'+y0+'px;z-index:'+(q.z + 2)+';--rise:'+(y0 - top + sz/2).toFixed(0)+'px;animation-delay:'+(Math.random()*.4)+'s';
    G.appendChild(b); setTimeout(()=>b.remove(), 1700);
  }
  for(let k=0; k<3; k++){
    const l = document.createElement('div');
    l.className = 'fizzline';
    l.style.cssText = 'left:'+(q.x + (Math.random()*2 - 1)*q.rx*0.6)+'px;top:'+(top - 10)+'px;z-index:'+(q.z + 2)+';animation-delay:'+(Math.random()*.3)+'s';
    G.appendChild(l); setTimeout(()=>l.remove(), 1100);
  }
  bigSlosh(2.2);   // cốc to: sủi bọt làm mặt nước gợn
  SFX.fizz();
}
// kết tủa: hạt hiện ra trong khối chất lỏng rồi lắng xuống mặt lớp chất rắn ở đáy
function spawnFall(color){
  const q = beakerGeo(), top = q.surf !== null ? q.surf : q.mouth;
  SFX.tinkle();
  for(let k=0; k<5; k++){
    const f = document.createElement('div');
    f.className = 'fall';
    const y0 = top + 4 + Math.random()*Math.max(4, (q.solid - top)*0.4);
    f.style.cssText = 'background:'+color+';border:1px solid var(--ink);z-index:'+(q.z + 2)+';left:'
      + (q.x - 3.5 + (Math.random()*2 - 1)*q.rx*0.7)+'px;top:'+y0+'px;--drop:'+Math.max(4, q.solid - y0 - 4).toFixed(0)+'px;animation-delay:'+(Math.random()*.3)+'s';
    G.appendChild(f); setTimeout(()=>f.remove(), 1400);
  }
}
// cốc chỉ lắc khi KHUẤY (bấm đũa / rê đũa trong lòng cốc) — rót, rút lại, axit bắn đều không lắc
function wiggleBeaker(){
  bigSlosh(4);   // cốc to: khuấy là nước sóng sánh rồi lặng dần
  const b = G.querySelector(lab && lab.big ? '#bigBeaker' : '#beakerItem'); if(!b) return;
  b.classList.remove('shaken'); void b.offsetWidth; b.classList.add('shaken');
}

/* ---- dụng cụ cắm vào cốc: trượt vật từ ô của nó tới chỗ cốc ----
   place() ghi z-index thẳng vào inline style, nên lúc tháo ra phải TRẢ LẠI đúng số cũ.
   Xoá trắng (style.zIndex='') là vật tụt xuống z:auto và chui ra sau mặt bàn — mất tiêu. */
/* Đặt cốc ra ngoài thảm (pt: điểm thả trên màn hình, dy: từ giữa hình đang cầm xuống đáy cốc) hoặc đưa về giữa thảm (pt null).
   Cốc rời thảm thì các bộ đang lắp vào cốc tháo ra; lắp bộ mới (đun, thu khí, lọc, điện phân) thì cốc tự về giữa. */
function parkBeaker(pt, dy){
  if(!pt){
    if(!lab.bkPark) return;
    if(lab.lampUnder){ SFX.err(); toast('The Spirit Lamp is heating the spoon on the mat — move the lamp aside before returning the beaker.'); return; }
    lab.bkPark = null; lab.bkAuto = false;
  } else {
    const r = G.getBoundingClientRect(), s = r.width / 1280;
    if(lab.heaterOn) setHeat(false);
    if(lab.catcher) setCatch(false);
    if(lab.filterOn) setFilter(false);
    if(lab.elecOn) setElec(false);
    lab.bkPark = {x: (pt[0] - r.left) / s, y: Math.max(FAR_Y + 12, Math.min(NEAR_Y - 6, (pt[1] - r.top) / s + dy))};
    lab.bkAuto = false;   // người chơi tự đặt: tháo muôi xong cốc vẫn ở đó
  }
  layoutRigs(); SFX.clink(); updateBeaker();
}
const unpark = () => { lab.bkPark = null; lab.bkAuto = false; };   // bộ lắp nào cũng cần cốc ở giữa thảm
function dockZ(el, z){
  if(el.dataset.z0 === undefined) el.dataset.z0 = el.style.zIndex || '';
  el.style.zIndex = z;
}
function undockZ(el){ el.style.zIndex = el.dataset.z0 || ''; }

/* ---- BỘ LẮP TRÊN THẢM ----
   Thả dụng cụ vào thảm (hoặc thẳng vào cốc) là LẮP: nó bay từ chỗ cất tới đúng chỗ làm việc, đổi sang dáng
   dùng và to lên x1.5; khung giữ bộ ấy cần (kiềng, giá sắt) tự dựng lên. Kéo nó ra khỏi thảm là tháo.
   Mọi vị trí tính lại ở MỘT chỗ (layoutRigs), nên cốc nhấc lên kiềng thì chuông, điện cực… bám theo. */
function moveTool(key, sid, an, x, y, k, z){
  const it = G.querySelector('#tool_'+key), home = TOOLPOS[key]; if(!it || !home) return;
  const b = artBox(sid, an, x, y, k);
  it.style.left = b.l.toFixed(1)+'px'; it.style.top = b.t.toFixed(1)+'px';
  it.style.width = b.w.toFixed(1)+'px'; it.style.height = b.h.toFixed(1)+'px';
  it.style.zIndex = z;
  if(it.dataset.sid !== sid){ it.querySelector('svg use').setAttribute('href', '#'+sid); it.dataset.sid = sid; }
  const away = sid !== TOOLBOX[key].cat || x !== home.x || y !== home.y;
  it.classList.toggle('docked', away);
  const sh = G.querySelector('#sh_tool_'+key); if(sh) sh.classList.toggle('away', away);
}
function homeTool(key){
  const tl = TOOLBOX[key], q = TOOLPOS[key]; if(!q) return;
  moveTool(key, tl.cat, tl.an || 'rest', q.x, q.y, q.k, q.z);
  if(key === 'heat'){ const sv = G.querySelector('#sv_heat'); if(sv) setFx(sv, 'flame', 0); }
}
function layoutRigs(){
  if(!lab) return;
  const hung = spoonUp();
  if(lab.lampUnder && !hung) lab.lampUnder = false;   // muôi đã tháo / về chỗ: đèn về chỗ, cốc về giữa thảm
  if(lab.big){ syncBig(); return; }
  const bk = G.querySelector('#beakerItem');
  if(bk){
    bk.style.setProperty('--lift', (-LIFT)+'px'); bk.classList.toggle('hot', !!lab.heaterOn);
    // cốc ở giữa thảm, hay đang đứng ngoài thảm (người chơi đặt ra / đổi chỗ với đèn) — hộp trượt tới đó và co lại
    const q = beakerSpot(), away = q.away, b = beakerBoxAt(false);
    bk.style.left = b.l.toFixed(1)+'px'; bk.style.top = b.t.toFixed(1)+'px';
    bk.style.width = b.w.toFixed(1)+'px'; bk.style.height = b.h.toFixed(1)+'px';
    bk.style.zIndex = away ? zAt(q.y) + 20 : ZB;
    const sh = G.querySelector('#sh_beakerItem');
    if(sh){ const w = b.w*0.7; sh.style.left = q.x+'px'; sh.style.top = (q.y-2)+'px'; sh.style.width = w.toFixed(1)+'px'; sh.style.height = (w*0.23).toFixed(1)+'px'; }
  }
  G.querySelectorAll('#tripod,.tri-sh').forEach(e => e.classList.toggle('up', !!lab.heaterOn));
  const rim = anchorIn('sym-beaker', 'rim', beakerBoxAt(lab.heaterOn));   // tâm miệng cốc trên màn hình
  // đun: đèn mở nắp chui vào giữa ba chân kiềng, dưới cốc. Hơ muôi: đèn vào đúng chỗ đó (không kiềng), dưới muôi
  if(TOOLPOS.heat){
    if(lab.heaterOn || lab.lampUnder){
      moveTool('heat', 'sym-lamp', 'base', BKP.x, BKP.y, KW, ZB - 2);
      const sv = G.querySelector('#sv_heat'); if(sv) setFx(sv, 'flame', 1);
    } else homeTool('heat');
  }
  // điện phân: thanh gác ngang miệng cốc, hai điện cực nhúng vào lòng cốc
  if(TOOLPOS.elec){ if(lab.elecOn) moveTool('elec', 'sym-electro', 'rest', rim.x, rim.y, KW, ZB + 8); else homeTool('elec'); }
  // giá sắt bên trái thảm, vòng giá xoay ra giữa thảm: giữ phễu lọc trên miệng cốc, hoặc muôi đốt có chất
  // (đĩa chặn gác trên vòng, chén muôi thòng xuống — đúng tầm ngọn lửa khi đèn vào dưới)
  if(TOOLPOS.filter || TOOLPOS.burn){
    const fs = L3.dock.filterStand, k = kAt(fs);
    const ring = anchorIn('sym-filterstand', 'ring', artBox('sym-filterstand', 'base', fs.x, fs.y, k));
    if(TOOLPOS.filter){ if(lab.filterOn) moveTool('filter', 'sym-funnel', 'seat', ring.x, ring.y, k, ZB + 8); else homeTool('filter'); }
    if(TOOLPOS.burn){ if(hung) moveTool('burn', 'sym-burnspoon', 'disc', ring.x, ring.y, k, ZB + 8); else homeTool('burn'); }
    G.querySelectorAll('#filterstand,.fs-sh,#fsring').forEach(e => e.classList.toggle('up', !!lab.filterOn || hung));
    // nửa TRƯỚC của vòng giá vẽ lại ĐÈ LÊN phễu / cán muôi (nửa sau vẫn nằm trong hình giá, phía sau): nhìn ra là
    // phễu ngồi TRONG vòng, muôi xỏ QUA vòng. Vòng nằm ngang nên hiện thành elip ry = rx·SIN_E.
    const fr = G.querySelector('#fsring');
    if(fr){
      const R = T3D['sym-filterstand'].r, rx = R.ring * k, ry = rx * SIN_E, w = 2 * R.tube * k;
      const d = 'M' + (ring.x - rx).toFixed(1) + ',' + ring.y.toFixed(1) + ' A' + rx.toFixed(1) + ',' + ry.toFixed(1) + ' 0 0 0 '
              + (ring.x + rx).toFixed(1) + ',' + ring.y.toFixed(1);
      [['#fsringline', w + 3], ['#fsringcore', w]].forEach(([s, sw]) => { const p = fr.querySelector(s); p.setAttribute('d', d); p.setAttribute('stroke-width', sw.toFixed(1)); });
      fr.style.zIndex = ZB + 9;
    }
  }
  // thu khí: chuông chụp miệng cốc → ống dẫn → ống mềm thòng dưới đáy bình; giá sắt dựng ngay chỗ cất bình
  // (sau bên phải), vòng giá quay về phía cốc, đáy thân bình (điểm neo mid) ngồi trong vòng
  if(TOOLPOS.gas){
    const gs = L3.dock.gasStand, k = kAt(gs);
    const ring = anchorIn('sym-ringstand', 'ring', artBox('sym-ringstand', 'base', gs.x, gs.y, k));
    if(lab.catcher) moveTool('gas', 'sym-gasbottle-rig', 'mid', ring.x, ring.y, k, zAt(gs.y) + 1); else homeTool('gas');
    G.querySelectorAll('#gasstand,#gashood,#gastube,.rig-sh').forEach(e => e.classList.toggle('up', !!lab.catcher));
    const hood = G.querySelector('#gashood');
    if(hood){
      const hb = artBox('sym-gashood', 'rim', rim.x, rim.y, KH);
      hood.style.cssText = boxCss(hb) + 'z-index:' + (ZB + 6);
      const n = anchorIn('sym-gashood', 'neck', hb), c = anchorIn('sym-gasbottle-rig', 'nozzle', artBox('sym-gasbottle-rig', 'mid', ring.x, ring.y, k));
      // ống đi lên khỏi cổ chuông, vắt sang phải, võng xuống dưới vòng giá rồi cắm ngược lên vòi đáy bình
      const d = 'M' + n.x.toFixed(1) + ',' + n.y.toFixed(1) + ' C' + (n.x + 40).toFixed(1) + ',' + (n.y - 60).toFixed(1) + ' '
              + c.x.toFixed(1) + ',' + (c.y + 70).toFixed(1) + ' ' + c.x.toFixed(1) + ',' + c.y.toFixed(1);
      G.querySelectorAll('#gastubeline,#gastubecore').forEach(e => e.setAttribute('d', d));
      const tb = G.querySelector('#gastube'); if(tb) tb.style.zIndex = ZB + 7;   // ống vắt qua trước cốc và chuông
    }
  }
  if(lab.big) syncBig();   // cốc to: vẽ lại đèn / nắp / phễu trong khung
}
/* Bật đèn = dựng cả BỘ ĐUN: kiềng mọc lên, cốc được nhấc đặt LÊN lưới amiăng, đèn chui vào giữa ba chân. */
function setHeat(on){
  if(lab.heaterOn === on) return;
  if(on && spoonUp()){ toast(SPOON_BUSY); return; }
  if(on) unpark();
  if(on && lab.filterOn) setFilter(false);   // không lọc trong lúc đun
  lab.heaterOn = on;
  if(lab.big) bigHeatBurn(on);               // cốc to: đun cốc khô có chất cháy + O₂ / Cl₂ thì chất đó bén lửa
  if(!on) lab.steam = false;                 // tắt lửa: hết hơi nước bốc lên thành cốc
  layoutRigs();
  const sv = G.querySelector('#sv_heat'); if(sv) setFx(sv, 'flame', on ? 1 : 0);
  SFX.clink(); if(on) SFX.ignite();
  if(on && !runReactions()) explainNoRx();
  updateBeaker();
}
/* điện phân: thanh điện cực gác lên miệng cốc */
function setElec(on){
  if(lab.elecOn === on) return;
  if(on && spoonUp()){ toast(SPOON_BUSY); return; }
  if(on) unpark();
  if(on && lab.filterOn) setFilter(false);   // phễu và thanh điện cực cùng cần miệng cốc
  lab.elecOn = on;
  if(!on && lab.big) eleMerge();   // cốc to: rút điện cực và màng ngăn — chất ở hai cực hoà lại vào dung dịch
  layoutRigs();
  const sv = G.querySelector('#sv_elec'); if(sv) sv.style.setProperty('--zap', on ? 1 : 0);
  SFX.clink();
  renderElecPanel();
  updateBeaker();
}
/* Dựng BỘ THU KHÍ. Khí đi một chiều: chuông chụp miệng cốc → cổ hẹp → ống dẫn → vào bình đứng trong giá. */
function setCatch(on){
  if(lab.catcher === on) return;
  if(on && spoonUp()){ toast(SPOON_BUSY); return; }
  if(on) unpark();
  if(on && lab.filterOn) setFilter(false);   // chuông và phễu cùng cần miệng cốc
  lab.catcher = on;
  if(!on && lab.big) bigVent('Lid opened');   // cốc to: khí nằm dưới nắp, mở ra là bay hết
  layoutRigs();
  SFX.clink();
  updateBeaker();
}
/* Dựng BỘ LỌC: giá sắt bên trái thảm, vòng giá giữ phễu trên miệng cốc; kết tủa ở lại giấy lọc, chuyển sang đĩa.
   Lắp được cả khi chưa có kết tủa; lọc lúc lắp (nếu có kết tủa), hoặc sau đó kéo cốc lên phễu / phễu vào cốc. */
function setFilter(on){
  if(!!lab.filterOn === on) return;
  if(on){
    if(spoonUp()){ toast(SPOON_BUSY); return; }   // muôi và phễu cùng cần vòng giá
    if(lab.heaterOn){ toast('The beaker is heating — pull the Spirit Lamp away to cool it before filtering.'); return; }
    unpark();
    if(lab.catcher) setCatch(false);
    if(lab.elecOn) setElec(false);
  }
  lab.filterOn = on;
  layoutRigs();
  SFX.clink();
  if(on){
    if(Object.keys(lab.mix).some(isPrecip)) setTimeout(() => { if(lab && lab.filterOn) useFilter(); }, 450);   // giá dựng xong, phễu vào vòng rồi mới chảy
    else toast('Funnel mounted on the stand. Once the beaker has a precipitate, drag the <b>beaker</b> onto the funnel (or the funnel onto the beaker) to filter.');
  }
}
function useFilter(){
  const moved = Object.keys(lab.mix).filter(isPrecip);
  if(!moved.length){ notify('No precipitate in the beaker to filter.'); return; }
  const fn = G.querySelector('#sv_filter');
  if(fn){ setFx(fn, 'dripop', 1); setTimeout(()=>setFx(fn, 'dripop', 0), 1400); }
  SFX.pour();
  moved.forEach(f => { lab.solid[f] = (lab.solid[f]||0) + lab.mix[f]; delete lab.mix[f]; });
  unlockAch('filter1');
  toast('Filtered ' + moved.map(sub).join(', ') + ' onto the dish.');
  updateBeaker();
}
/* Kéo ĐĨA LỌC vào cốc: trút chất rắn trên đĩa lại vào cốc. Đây là cách nung một kết tủa cho đúng — lọc Cu(OH)₂ ra
   đĩa, giao hoặc đổ phần nước lọc, rồi trút Cu(OH)₂ vào cốc mà đun — được CuO không lẫn muối tan. Cũng dùng để hoà
   chất rắn đã lọc sạch vào axit mới. Chất rắn tan (nếu có) lắng xuống đáy như lúc rót từ tủ, phải khuấy mới tan. */
function dishToBeaker(){
  const ks = Object.keys(lab.solid).filter(f => lab.solid[f] > 0);
  if(!ks.length) return;
  ks.forEach(f => {
    const q = RQ(lab.solid[f]);
    if(SLOW_DISSOLVE.includes(f)){ lab.undissolved[f] = RQ((lab.undissolved[f]||0) + q); lab.dissolveTotal = RQ(lab.dissolveTotal + q); }
    else lab.mix[f] = RQ((lab.mix[f]||0) + q);
  });
  lab.solid = {};
  pourFX(ks[0]);
  const wet = Object.keys(lab.mix).some(f => CHEMS[f].s === 'l' || CHEMS[f].s === 'd');
  toast('Transferred ' + ks.map(sub).join(', ') + ' from the filter dish into the ' + (wet ? 'beaker.' : 'dry beaker.'));
  if(!runReactions()) explainNoRx(ks[0]);
  updateBeaker();
}
/* ---- glass-rod stirring: move the rod around inside the beaker to dissolve slow solids ---- */
function stirMove(p, dist){
  if(!lab || tot(lab.undissolved) <= 0) return;
  const bz = G.querySelector('#beakerItem'); if(!bz) return;
  const gr = G.getBoundingClientRect(), s = gr.width/1280, r = bz.getBoundingClientRect();
  // đũa phải đi vòng tròn TRONG lòng cốc mới ăn — ra ngoài thì không tính (cốc to: trong lòng cốc to)
  const cx = (r.left + r.width/2 - gr.left)/s, cy = (r.top + r.height*0.55 - gr.top)/s;
  if(lab.big ? !inBig(p) : Math.hypot(p.x-cx, p.y-cy) > 95) return;
  if(!bigWet()){
    if(!drag.dryWarned){
      drag.dryWarned = true;
      SFX.clink(); wiggleBeaker();
      (autoCoach() ? notify : toast)('The beaker is dry — add <b>water</b> before stirring to dissolve it!');
    }
    return;
  }
  drag.stir = (drag.stir||0) + dist;
  if(drag.stir < 240) return; // one dissolve step per ~240px of stirring motion
  drag.stir = 0;
  dissolveStep();
}
// take: lượng tan mỗi bước (khuấy 0,5). quiet: tan âm thầm, không lắc cốc, không tiếng rót
function dissolveStep(take = 0.5, quiet = false){
  if(!quiet && !bigWet()) return;
  const f = Object.keys(lab.undissolved)[0];
  if(!f) return;
  take = Math.min(take, lab.undissolved[f]);
  lab.undissolved[f] = RQ(lab.undissolved[f] - take);
  if(lab.undissolved[f] <= 0) delete lab.undissolved[f];
  lab.mix[f] = RQ((lab.mix[f]||0) + take);
  if(!quiet){ wiggleBeaker(); SFX.pour(); }
  runReactions();
  if(tot(lab.undissolved) <= 0){ lab.dissolveTotal = 0; (autoCoach() ? notify : toast)('Fully dissolved — solution is uniform!'); }
  updateBeaker(); // after the reset, so the ring deactivates in the same frame the last bit dissolves
}

function dumpBeaker(){
  lab.mix = {}; lab.dac = {}; lab.undissolved = {}; lab.dissolveTotal = 0; lab.lastWhy = ''; lab.firstPour = null; lab.waterIn = false; lab.steam = false;
  lab.ele = {cat:{}, an:{}}; lab.eleShown = {}; lab.elecW = 0;
  const sk = G.querySelector('#sinksvg');
  if(sk){ sk.style.setProperty('--splash', 1); setTimeout(()=>sk.style.setProperty('--splash', 0), 800); }
  SFX.splash();
  toast('Dumped out.');
  updateBeaker();
}
function pourGas(){
  if(!tot(lab.gas)){ toast('The Gas Jar is empty.'); return; }
  Object.keys(lab.gas).forEach(f => { lab.mix[f] = (lab.mix[f]||0) + lab.gas[f]; });
  lab.gas = {};
  toast('Poured gas from the jar into the beaker.');
  SFX.pour();
  runReactions(); updateBeaker();
}
function useLitmus(){
  unlockAch('quy1');
  const acid = Object.keys(lab.mix).some(f => CHEMS[f].a);
  const base = Object.keys(lab.mix).some(f => CHEMS[f].b);
  const res = acid && base ? 'Both acid and base present — litmus turns blotchy red/blue!'
    : acid ? 'Litmus paper turns <b style="color:#d9634f">RED</b> — there is ACID in the beaker.'
    : base ? 'Litmus paper turns <b style="color:#6f9ec9">BLUE</b> — there is BASE in the beaker.'
    : 'Litmus paper <b style="color:#9b7bb8">does NOT change color</b> — no acid or base.';
  toast(res);
}

/* ---- customers & serving ---- */
function orderLine(od, oi, alt){
  const c = CUSTOMERS[od.who];
  const uses = USE_LINES[od.chem];
  const tpl = alt || od.line || (uses ? uses[(od.who + oi) % uses.length] : ORDER_TPL[(od.who + oi) % ORDER_TPL.length]);
  const nm = sayName(od.pname || CHEMS[od.chem].n);
  const line = tpl.replace(/\{A\}/g, c[2]).replace('{q}', qtyStr(od.chem, od.n))
            .replace(/\{name\}|\{f\}/g, nm[0].toLowerCase() + nm.slice(1));   // {f} cũ (nếu còn) cũng đọc thành tên
  return line[0].toUpperCase() + line.slice(1);   // câu mở đầu bằng {A} ("chị cần gấp…") vẫn viết hoa chữ đầu
}
/* Tên chất trong lời khách: bỏ mọi phần "(…)" đứng sau dấu cách — gợi ý cách làm "(nung Cu(OH)₂)", "(đốt sắt trong
   oxi)", màu "(đen)", tên khác "(natri clorua)"… — bỏ trọn cả khi trong ngoặc có ngoặc lồng (Cu(OH)₂). Trước đây chỉ bỏ
   được ngoặc cuối không lồng nên "(nung Cu(OH)₂)" lọt vào lời khách. Giữ nguyên "(II)" viết liền trong tên: đồng(II) oxit. */
function sayName(s){
  let out = '', depth = 0;
  for(let k = 0; k < s.length; k++){
    const ch = s[k];
    if(depth){ depth += ch === '(' ? 1 : ch === ')' ? -1 : 0; continue; }
    if(ch === '(' && s[k - 1] === ' '){ depth = 1; continue; }
    out += ch;
  }
  return out.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
}
/* Ngày đầu tiên mỗi dụng cụ xuất hiện — để nhắc cách dùng ngay trong màn. */
// Ngày có muôi đốt, đèn cồn chỉ để hơ muôi và bình thu khí chỉ làm lọ khí (mẹo muôi đốt đã nói) —
// mẹo "đun cốc" và "hứng khí" để dành tới ngày đầu tiên thực sự phải đun cốc / hứng khí từ cốc.
const TOOL_FIRST = (() => { const m = {rod:0};
  DAYS.forEach((d,i) => (d.tools||[]).forEach(t => {
    if(m[t] === undefined && !((t === 'gas' || t === 'heat') && d.tools.includes('burn'))) m[t] = i; }));
  return m; })();
const TOOL_TIP = {
  rod:    '<b>Stirring Rod</b> on the bench: drag it into the beaker and <b>stir in circles</b> until sparingly soluble solids dissolve.',
  heat:   'New: <b>Spirit Lamp</b>. Drag it under the beaker — a tripod rises to support it. Pull it away to turn off.',
  gas:    'New: <b>Gas Jar</b>. Drag it over the beaker mouth <b>before</b> a gas-forming reaction, or the gas escapes.',
  filter: 'New: <b>Filter Funnel</b>. Drag it onto the beaker (or drag the beaker onto the funnel) to collect precipitate on a dish, then drag the <b>filter dish</b> to the customer.',
  elec:   'New: <b>Electrolysis Unit</b>. Drag it onto the beaker, then press the <b>electrolyze</b> battery button at the bench edge: solutes decompose first, then water (up to 0.1 mol).',
  burn:   'New: <b>Combustion Spoon</b>. Drop O₂ into the <b>Gas Jar</b> → drop a solid onto the spoon (it mounts on the stand) → drag the <b>Spirit Lamp</b> onto the mat to heat the spoon → drag the lit spoon into the Gas Jar.'
};
/* Đơn này có phải làm bằng muôi đốt không? Có phản ứng cháy ra đúng chất đó từ những gì
   điều chế được hôm nay. Nếu cũng có đường khác ngay trên kệ thì chỉ coi là "đốt" khi phiếu
   ghi rõ (vd. "nhôm clorua (đốt trong clo)") — còn lại để trò tự chọn đường. */
// những chất điều chế được hôm nay — chỉ tính phản ứng làm được bằng dụng cụ có trên bàn
function dayHave(day){
  if(day._have) return day._have;
  const have = new Set(day.chems), t = day.tools;
  const can = r => (!r.heat || t.includes('heat')) && (!r.elec || t.includes('elec')) && (!r.burn || t.includes('burn'));
  for(let grew = true; grew;){ grew = false;
    for(const r of REACTIONS)
      if(can(r) && Object.keys(r.rg).every(f => have.has(f)))
        Object.keys(r.pr).forEach(f => { if(!have.has(f)){ have.add(f); grew = true; } });
  }
  return (day._have = have);
}
function burnRoute(day, od){
  if(!day.tools.includes('burn')) return null;
  const have = dayHave(day);
  const r = REACTIONS.find(r => r.burn && r.pr[od.chem] && Object.keys(r.rg).every(f => have.has(f)));
  if(!r) return null;
  const direct = REACTIONS.some(x => !x.burn && x.pr[od.chem] && Object.keys(x.rg).every(f => day.chems.includes(f)));
  return direct && !/burn|combust|ignite/i.test(od.pname || '') ? null : r;
}
const HINT_BASE = 'Drag bottles from the <b>Chemical Cabinet</b> into the beaker to pour. Drag the <b>beaker / gas jar / filter dish</b> to the customer to serve, or to the <b>Sink</b> on the right to dump.';

/* Câu chỉ dẫn đổi theo thứ CÒN THIẾU trong cốc, nên nó luôn nói bước kế tiếp
   chứ không phải một câu chung chung. Sửa đúng lỗi cũ: ngày 1 khách hỏi DUNG DỊCH
   mà bàn tay hướng dẫn chỉ dạy rót một chất rồi bê sang khách. */
function coachText(){
  if(!lab.otag) return lab.big ? BIG_HINT : HINT_BASE;   // chưa có khách ở quầy: chỉ nhắc cách dùng chung
  if(lab.big) return bigCoachText();   // cốc to: giao theo lớp khí / lỏng / rắn, khí cần nắp
  const day = lab.day, od = day.orders[lab.oi];
  if(!od) return HINT_BASE;
  const t = od.chem, c = CHEMS[t];
  if(!c) return HINT_BASE;
  const br = burnRoute(day, od);   // đốt thì sản phẩm rắn ra đĩa, khí ở lại trong lọ
  const want = c.s === 'k' ? 'gas' : (isPrecip(t) || br) ? 'solid' : 'beaker';
  const box  = want === 'gas' ? lab.gas : want === 'solid' ? lab.solid : lab.mix;
  const keep = lab.sel; lab.sel = want;
  const res  = checkServe(box, od);
  let ok = res === true ? want : null;
  // chất rắn nung khô nằm một mình trong cốc (CuO, Cu…): giao thẳng cả cốc
  if(!ok && want === 'solid'){ lab.sel = 'beaker'; if(checkServe(lab.mix, od) === true) ok = 'beaker'; }
  lab.sel = keep;
  if(ok)
    return 'Ready! Drag the <b>' + (ok === 'gas' ? 'Gas Jar' : ok === 'solid' ? 'filter dish' : 'beaker')
         + '</b> over to the customer to serve.';
  // an toàn trước, pha chế sau
  if(!lab.goggles) return 'Before handling chemicals: click <b>Goggles &amp; Gloves</b> on the wall to put on safety gear.';
  if(lab.hoodDay && !lab.hood) return 'Toxic gases (Cl₂, SO₂, NH₃) may be produced today — click the <b>Fume Hood</b> on the wall to turn it on first.';
  if(br){   // thứ tự đúng ba bước đốt: nạp khí → chất lên muôi → hơ lửa → đưa vào lọ
    const g = Object.keys(br.rg).find(f => CHEMS[f].s === 'k'), fu = Object.keys(br.rg).find(f => f !== g);
    if((box[t]||0) > 0) return 'You have <b>' + sub(t) + '</b>, but ' + res.text + '. If the ratio is off, dump it in the <b>Sink</b> and try again.';
    if(!((lab.gas[g]||0) > 0)) return 'This order requires <b>COMBUSTION</b>. First fill the jar: '
      + (day.chems.includes(g) ? 'drag the <b>' + sub(g) + '</b> tank from the cabinet into the <b>Gas Jar</b>.'
                               : 'generate <b>' + sub(g) + '</b> and collect it in the <b>Gas Jar</b>.');
    if(!((lab.ladle[fu]||0) > 0)) return 'The jar has ' + sub(g) + '. Now drop <b>' + sub(fu) + '</b> from the cabinet onto the <b>Combustion Spoon</b>.';
    if(!lab.ladleLit) return 'The spoon is mounted on the stand — drag the <b>Spirit Lamp</b> onto the mat under it to ignite ' + sub(fu) + '.';
    return 'The spoon is lit — drag it into the <b>Gas Jar</b> (' + sub(g) + ')!';
  }
  // thứ tự nhắc đúng thứ tự thao tác: chất tan → nước → khuấy → dụng cụ → giao
  // đơn khí có ghi cách điều chế ("khí hiđro (Zn + axit)"): đừng gợi ý rót thẳng lọ khí trên kệ vào cốc
  const made = want === 'gas' && /\(.*\+/.test(od.pname || '');
  if(!made && day.chems.includes(t) && !((lab.mix[t]||0) > 0 || (box[t]||0) > 0 || (lab.undissolved[t]||0) > 0))
    return 'Start by dragging the <b>' + sub(t) + '</b> bottle from the right cabinet into the beaker.';
  if(od.water && !(lab.mix.H2O > 0) && day.chems.includes('H2O'))
    return 'The customer asked for a <b>solution</b>, not a dry solid — add the <b>Water</b> bottle to the beaker.';
  // NUNG KHÔ (dry, phan-ung.js): Cu(OH)₂ → CuO, CaCO₃ → CaO, KMnO₄ → O₂… — chất rắn phải nằm trong cốc không có nước.
  // Chỉ dẫn theo chỗ chất rắn đang nằm: lẫn trong dung dịch → lọc ra đĩa → dọn cốc → trút đĩa vào cốc khô → đun
  const at = f => (lab.mix[f]||0) + (lab.undissolved[f]||0);
  const dr = !((lab.mix[t]||0) > 0) && REACTIONS.find(r => r.dry && r.pr[t] && Object.keys(r.rg).every(f => dayHave(day).has(f))
    && Object.keys(r.rg).some(f => CHEMS[f].s === 'r' && at(f) + (lab.solid[f]||0) > 0));
  if(dr){
    const rs = Object.keys(dr.rg).filter(f => CHEMS[f].s === 'r'), s = '<b>' + rs.map(sub).join(' + ') + '</b>';
    const wet = Object.keys(lab.mix).some(f => lab.mix[f] > 0 && (CHEMS[f].s === 'l' || CHEMS[f].s === 'd'));
    if(rs.some(f => (lab.solid[f]||0) > 0))
      return wet ? s + ' is on the filter dish. The beaker still has liquid — serve it if needed or dump it in the <b>Sink</b> — then drag the <b>filter dish</b> into the dry beaker.'
                 : 'Drag the <b>filter dish</b> into the beaker to drop ' + s + ' into the dry beaker, then heat.';
    if(wet) return rs.every(isPrecip) && day.tools.includes('filter')
      ? s + ' must be heated <b>dry</b>' + (lab.heaterOn ? ' — pull the Spirit Lamp away, then' : ':') + ' drag the <b>Filter Funnel</b> onto the beaker to filter it onto a dish first.'
      : s + ' must be heated <b>dry</b> — dump the beaker into the <b>Sink</b>, add ' + s + ' to an empty dry beaker (no water), and heat.';
    if(want === 'gas' && !lab.catcher) return 'The customer wants a <b>gas</b>: drag the <b>Gas Jar</b> onto the beaker mouth first so the gas doesn\'t escape.';
    if(!lab.heaterOn && Object.keys(dr.rg).every(f => at(f) > 0)) return 'The beaker is dry — drag the <b>Spirit Lamp</b> under the beaker to heat ' + s + '.';
  }
  if(tot(lab.undissolved) > 0) return 'There is still undissolved solid at the bottom — drag the <b>Stirring Rod</b> into the beaker and stir in circles.';
  if(want === 'gas' && !lab.catcher)  return 'The customer wants a <b>gas</b>: drag the <b>Gas Jar</b> onto the beaker mouth first so the gas doesn\'t escape.';
  if(!tot(lab.mix) && !tot(lab.undissolved))
    return 'The beaker is empty — drag chemicals from the <b>right cabinet</b> into the beaker to begin.';
  if(day.tools.includes('elec') && !lab.elecOn)
    return 'Drag the <b>Electrolysis Unit</b> into the beaker, then press the <b>electrolyze</b> battery button at the bench edge.';
  if(lab.elecOn && (elecNext() || {}).dead)
    return 'Water has reached its electrolysis limit (0.1 mol) — the solution <b>no longer conducts electricity</b>. Empty the beaker to restart, or add more solute.';
  if(lab.elecOn && elecLive())
    return 'Press the <b>electrolyze</b> battery button at the bench edge. Add exactly as much solute as you need.';
  if(want === 'solid' && (lab.mix[t]||0) > 0){
    // bã rắn sau khi nung khô (MnO₂ lẫn K₂MnO₄): hoà phần tan vào nước trước rồi mới lọc
    const sol = Object.keys(lab.mix).filter(f => f !== t && lab.mix[f] > 0 && CHEMS[f].sol);
    if(sol.length && !Object.keys(lab.mix).some(f => CHEMS[f].s === 'l' || CHEMS[f].s === 'd'))
      return '<b>' + sub(t) + '</b> is still mixed with ' + sol.map(sub).join(', ') + ' — add <b>water</b> to dissolve the soluble part, then drag the <b>Filter Funnel</b> onto the beaker to filter out ' + sub(t) + '.';
    return 'The precipitate is ready in the beaker — drag the <b>Filter Funnel</b> onto the beaker to filter it onto a dish.';
  }
  // cốc im re: giáo sư nói lý do nếu đoán ra được (đốt nhầm chỗ, dãy hoạt động, chất không tan…)
  const why = whyNoReaction();
  if(why) return '<b>Prof. Hoffmann:</b> ' + why;
  // hết gợi ý cụ thể: nhắc chung, không đoán bừa là phải đun hay phải trộn gì
  return 'No <b>' + sub(t) + '</b> yet. Try adding another reagent from the cabinet'
       + (day.tools.includes('heat') ? ', or drag the <b>Spirit Lamp</b> under the beaker' : '') + '.';
}
/* Gợi ý bước kế tiếp (coachText). Không còn thông báo nổi nào: giáo sư chỉ nói khi người chơi bấm nút Gợi ý (biểu tượng
   cuốn sách trên thanh trên cùng, bấm lúc nào cũng được, không mất điểm) — giáo sư Hoffmann nhô lên ở góc dưới bên trái và
   nói trong bóng thoại, chữ hiện dần như khách nói. Lần bấm đầu của ngày có dụng cụ mới: giới thiệu dụng cụ đó trước.
   Chế độ khó: mỗi lần giao sai mở thêm một bậc gợi ý tính toán (hardHint, che-do.js). Bấm vào giáo sư / bóng thoại (hoặc
   để yên một lúc) thì giáo sư lui xuống. */
const profLine = t => /^<b>Prof\. Hoffmann:/.test(t) ? t : '<b>Prof. Hoffmann:</b> ' + t;
const autoCoach = () => lab && lab.i === 0 && !lab.hard && !lab.day.free;
function showHint(){
  if(!lab || lab.ending) return;
  let tools = '';
  if(!lab.toolHinted){
    lab.toolHinted = true;
    tools = ['rod','heat','burn','gas','filter','elec'].filter(k => TOOL_FIRST[k] === lab.i && (k !== 'rod' || autoCoach()))
      .map(k => '<div class="newtool">' + ((lab.big && BIG_TIP[k]) || TOOL_TIP[k]) + '</div>').join('');
  }
  profSay(tools + coachText().replace(/^<b>Prof\. Hoffmann:<\/b>\s*/, '')
    + (lab.hard && lab.miss ? '<div class="hardhint">' + hardHint(lab.day.orders[lab.oi], lab.miss) + '</div>' : ''));
}
// di: ngày (chọn trang phục giáo sư) khi gọi ngoài bàn thí nghiệm — vd. nút Gợi ý của minigame xác định chất (idHint)
function profSay(html, di = lab && lab.i){
  let pp = G.querySelector('#profpop');
  if(!pp){
    G.insertAdjacentHTML('beforeend', '<div class="profpop" id="profpop"><div class="pp-fig">' + profSVG('happy', profSkinFor(di)) + '</div>'
      + '<div class="pp-bub"><div class="pp-name">Prof. Hoffmann</div>'
      + '<div class="pp-text"><div class="pp-ghost"></div><div class="pp-typed"></div></div></div></div>');
    pp = G.querySelector('#profpop');
    pp.onclick = profHush;
  }
  pp.querySelector('.pp-ghost').innerHTML = html;   // bản ẩn giữ đúng cỡ bóng thoại, chữ gõ dần không làm bóng nhảy
  profType(pp.querySelector('.pp-typed'), html);
  pp.classList.remove('talk'); void pp.offsetWidth; pp.classList.add('on', 'talk');
  clearTimeout(pp._t);
  pp._t = setTimeout(profHush, Math.min(15000, 5000 + html.replace(/<[^>]+>/g, '').length*55));
}
function profHush(){
  const pp = G.querySelector('#profpop'); if(!pp) return;
  clearTimeout(pp._t); clearInterval(pp.querySelector('.pp-typed')._ty); pp.classList.remove('on');
}
// chữ hiện dần (giữ nguyên thẻ <b>, xuống dòng…): làm rỗng từng đoạn chữ rồi điền lại vài ký tự mỗi nhịp
function profType(el, html){
  clearInterval(el._ty); el.innerHTML = html;
  const parts = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while(w.nextNode()) parts.push([w.currentNode, w.currentNode.nodeValue]);
  parts.forEach(([n]) => n.nodeValue = '');
  let i = 0, k = 0;
  el._ty = setInterval(() => {
    for(let s = 0; s < 2; s++){
      while(i < parts.length && k >= parts[i][1].length){ i++; k = 0; }
      if(i >= parts.length){ clearInterval(el._ty); return; }
      parts[i][0].nodeValue = parts[i][1].slice(0, ++k);
    }
  }, 20);
}
// trước đây giáo sư tự nhắc (ngày 1, dụng cụ mới) qua thông báo nổi — giờ chỉ nói khi bấm Gợi ý; giữ hàm cho các chỗ gọi
function updateCoach(){}

function nextCustomer(){
  const od = lab.day.orders[lab.oi];
  // mỗi khách có đồng hồ chờ riêng (vòng tròn ở góc bóng thoại): hết giờ thì bỏ đi,
  // nhờ vậy một đơn không pha được cũng không chặn cứng cả hàng đợi
  // backstop, không phải áp lực: gấp đôi phần chia đều, nên chơi bình thường gần như không bao giờ chạm
  lab.odur = Math.round((lab.day.free ? 180 : Math.max(120, Math.round(lab.day.dur / lab.day.orders.length * 2)))
    * (lab.hard ? 1.5 : 1) * (PATIENCE[od.who] || 1));
  lab.otime = lab.odur;
  lab.waitStage = 0;
  lab.miss = 0;      // bậc gợi ý chế độ khó tính riêng cho từng đơn
  // góc dưới bóng thoại: chỉ chất cần làm + lượng (chế độ khó đổi ra gam / lít). Không ghi tên hàng kèm gợi ý cách làm
  // ("khí hiđro (điện phân nước)") — cách làm chỉ hỏi được giáo sư qua nút Gợi ý
  const q = qtyStr(od.chem, od.n), f = sub(od.chem);
  lab.otag = {q, f};
  G.querySelector('#sporder').innerHTML = '<span class="on-swatch" style="background:' + CHEMS[od.chem].c + '"></span><b>' + q + '</b> · ' + f;
  // bấm bóng thoại: câu đặt hàng → chuyện riêng của khách → đặt lại kiểu khác → chuyện về chất → … rồi vòng lại
  const line = orderLine(od, lab.oi), chat = CHAT_LINES[od.who] || [];
  const alts = (USE_LINES[od.chem] || []).concat(ORDER_TPL).map(t => orderLine(od, lab.oi, t)).filter(s => s !== line);
  lab.talk = [line, chat[0], alts[(od.who + lab.oi) % alts.length], chat[1],
              CHEM_FACTS[od.chem] && fillLine(CHAT_FACT, {fact:CHEM_FACTS[od.chem]}), chat[2]].filter(Boolean);
  lab.talkI = 0;
  const sp = G.querySelector('#speech'), cw = G.querySelector('#custwalk');
  sp.classList.add('hush');                       // bóng thoại trống và ẩn cho tới khi khách đứng yên trước khay, nhìn thẳng
  custSay('', true);
  if(typeof questOnCustomer === 'function') questOnCustomer(od);
  cw.dataset.char = (typeof REWORK_CUST_IDS !== 'undefined' && REWORK_CUST_IDS[od.who]) || '';
  const sideHtml = typeof hasReworkSide === 'function' && hasReworkSide(od.who) ? custSideSVG(od.who, 'neutral') : '';
  cw.innerHTML = '<div class="cwin"><div class="wpose-slot">'
    + custTurnSVG(od.who, 'neutral')
    + custSVG(od.who, 'neutral')
    + sideHtml
    + '</div></div>';
  // không vội: khách dừng chân, quay mặt thẳng tức thì (không trượt rời từng bộ phận), đứng một nhịp rồi bóng thoại mới hiện
  const faceMs = 0;
  custWalk(cw, 'in', () => setTimeout(() => {
    if(!lab || !cw.isConnected || lab.day.orders[lab.oi] !== od || cw.classList.contains('turnout') || cw.classList.contains('away')) return;
    sp.classList.remove('hush'); custSay(line); updateTutHand();
  }, Math.max(SAY_DELAY, faceMs)));
  updateCoach();
  SFX.bell();
}
/* lời khách trong bóng thoại, GÕ RA từng chữ (instant: hiện ngay). Chữ chưa gõ vẫn chiếm chỗ (ẩn) nên bóng thoại có
   ngay cỡ cuối, không nhảy dòng. Dòng chất cần làm + lượng ở dưới (#sporder) LUÔN hiện khi đơn còn chờ (lab.otag),
   không gõ; giao xong / khách bỏ đi thì otag = null. lab.sayEnd: lúc câu gõ xong (custLeave đợi tới đó). */
const SAY_DELAY = 450, TYPE_MS = 30;            // khách đứng yên bao lâu thì nói · mỗi nhịp gõ 2 chữ (~65 chữ/giây)
function custSay(html, instant){
  const t = G.querySelector('#sptext'), tag = G.querySelector('#sporder');
  if(!t) return;
  clearInterval(t._type); t._type = null;
  t.innerHTML = html;
  tag.hidden = !(lab && lab.otag);
  const todo = [];
  if(!instant){
    const walk = n => [...n.childNodes].forEach(c => {
      if(c.nodeType !== 3) return walk(c);
      if(!c.textContent) return;
      const on = document.createElement('span'), off = document.createElement('span');
      off.className = 'ty-off'; off.textContent = c.textContent;
      c.replaceWith(on, off); todo.push([on, off]);
    });
    walk(t);
  }
  const n = todo.reduce((s, [, off]) => s + off.textContent.length, 0);
  if(lab) lab.sayEnd = Date.now() + Math.ceil(n / 2) * TYPE_MS;
  if(!n) return;
  // khách đang đứng yên mà bóng thoại còn ẩn (vd. giao hàng ngay lúc khách vừa dừng chân): câu mới thì hiện bóng thoại
  const sp = G.querySelector('#speech'), cw = G.querySelector('#custwalk');
  if(sp && cw && !cw.classList.contains('walking')) sp.classList.remove('hush');
  let i = 0;
  t._type = setInterval(() => {
    for(let s = 0; s < 2; s++){
      while(i < todo.length && !todo[i][1].textContent) i++;
      if(i >= todo.length){ clearInterval(t._type); t._type = null; return; }
      const [on, off] = todo[i];
      on.textContent += off.textContent[0]; off.textContent = off.textContent.slice(1);
    }
  }, TYPE_MS);
}
// câu đang gõ dở thì hiện hết ngay; trả về true nếu vừa làm vậy
function finishSay(){
  const t = G.querySelector('#sptext'); if(!t || !t._type) return false;
  clearInterval(t._type); t._type = null;
  t.querySelectorAll('.ty-off').forEach(o => { o.previousSibling.textContent += o.textContent; o.textContent = ''; });
  if(lab) lab.sayEnd = Date.now();
  return true;
}
// bấm vào bóng thoại lúc khách đang chờ hàng: câu đang gõ thì hiện hết; không thì khách nói câu kế trong lab.talk
function custChat(){
  if(!lab || !lab.otag || !lab.talk || G.querySelector('#speech.hush')) return;
  if(finishSay()) return;
  if(typeof questClick === 'function' && questClick()) return;
  lab.talkI = (lab.talkI + 1) % lab.talk.length;
  custSay(lab.talk[lab.talkI]);
  SFX.talk();
}
function setExp(exp){
  G.querySelectorAll('#cust .charsvg').forEach(sv => sv.setAttribute('data-exp', exp));
}
/* Khách đi bộ từ phải sang trái: 'in' = từ mép phải khung bước vào, dừng trước khay; 'out' = đi tiếp ra mép trái.
   WALK_VIEW '3/4': vào ở dáng 3/4 → tới khay thì quay mặt thẳng → xong việc thì xoay người (.turnout: qua dáng 3/4
   một nhịp TURN_MS) → nghiêng hẳn rồi bước ra. 'nghieng': nghiêng hẳn cả lúc vào lẫn ra.
   Lúc bước (.walking) có nhún nhẹ; xong thì gọi done. Mỗi lần gọi huỷ lượt đi trước còn dở. */
const WALK_MS = 1100, TURN_MS = 130, SIDE_EXIT_CHANCE = 1 / 50;
function custWalk(cw, dir, done){
  clearTimeout(cw._walk);
  const finish = () => { cw._walk = setTimeout(() => { cw.classList.remove('walking'); if(done) done(); }, WALK_MS); };
  if(dir === 'in'){
    const inn = cw.querySelector('.cwin') || cw;
    inn.style.transition = 'none';
    cw.className = 'custwalk walking from';
    void cw.offsetWidth;
    inn.style.transition = '';
    cw.classList.remove('from');
    finish();
  } else {
    // bóng thoại chỉ hiện lúc khách nhìn thẳng người chơi: khách vừa quay đi là tắt (lúc vào: xem nextCustomer)
    const sp = G.querySelector('#speech');
    if(sp) sp.classList.add('hush');
  }
  if(dir === 'in') return;
  const hasSide = !!cw.querySelector('.rework-char.pose-side');
  const useSide = hasSide && (window._forceSideExit === true || (window._forceSideExit !== false && Math.random() < SIDE_EXIT_CHANCE));
  if(useSide){
    cw.classList.add('turnout');                 // đứng tại chỗ xoay người sang 3/4…
    cw._walk = setTimeout(() => {                // …rồi nghiêng hẳn 90° và bước đi
      cw.classList.remove('turnout');
      cw.classList.add('walking', 'away', 'exit-side');
      finish();
    }, TURN_MS);
  } else {
    cw.classList.remove('exit-side');
    cw.classList.add('walking', 'away');
    finish();
  }
}
// khách xong việc (nhận hàng hoặc chờ lâu bỏ đi): nói hết câu chào, đứng thêm một nhịp cho thấy nét mặt; rồi bóng thoại
// tắt (ngay khi khách quay đi — custWalk) và khách mới đi ra. Hết khách thì đóng ca
const LEAVE_BEAT_MS = 900;
/* Nhịp khách: khách đầu tiên bước vào FIRST_CUST_MS sau khi đồng hồ ca chạy; khách sau bước vào ngẫu nhiên
   CUST_GAP_MS[0]…[1] sau khi khách trước đi khuất. Chỉ đếm lúc đồng hồ ca đang chạy (màn "Bắt đầu" chưa xong hay đang
   tạm nghỉ thì thời gian chờ đứng lại), nên không bao giờ có khách đứng đợi sau thẻ Tạm nghỉ. */
const FIRST_CUST_MS = 1500, CUST_GAP_MS = [1000, 2500];
function custAfter(ms){
  const L = lab;
  clearInterval(L.custT);
  L.custT = setInterval(() => {
    if(lab !== L){ clearInterval(L.custT); return; }   // ca đã đóng / sang ca khác
    if(!L.timer) return;
    if((ms -= 100) <= 0){ clearInterval(L.custT); nextCustomer(); }
  }, 100);
}
function custLeave(){
  const cw = G.querySelector('#custwalk'), next = lab.oi >= lab.day.orders.length ? finishLab
    : () => custAfter(CUST_GAP_MS[0] + Math.random()*(CUST_GAP_MS[1] - CUST_GAP_MS[0]));
  const wait = Math.max(LEAVE_BEAT_MS, (lab.sayEnd || 0) - Date.now() + 800);
  setTimeout(() => {
    if(!lab || !cw.isConnected) return;
    custWalk(cw, 'out', () => { if(lab) next(); });
  }, wait);
}
// giao được thì trả về true, không thì {key, text}: key là khoá REASON_LINES (loi-thoai.js), text là câu khách nói
function checkServe(cont, od){
  const no = (key, vars) => ({key, text:fillLine(REASON_LINES[key], vars || {})});
  if(lab.sel === 'beaker' && tot(lab.undissolved) > 0) return no('chua-khuay');
  const keys = Object.keys(cont).filter(f => cont[f] > 0);
  if(!keys.length) return no('trong');
  if(CHEMS[od.chem].s === 'k' && lab.sel !== 'gas') return no(lab.big ? 'lop-khi' : 'vat-dung-khi');
  if(isPrecip(od.chem) && lab.sel !== 'solid'){
    const onlySolids = keys.length > 0 && keys.every(f => CHEMS[f].s === 'r');
    if(!onlySolids) return no(lab.big ? 'lop-ran' : 'vat-dung-ran');
  }
  if(!(cont[od.chem] > 0)) return no('khong-co', {name:od.pname || CHEMS[od.chem].n});
  // chế độ khó tự cân đong nên cho lệch 5%: cả lượng hàng lẫn chút chất dư còn sót lại
  const tol = lab.hard ? Math.max(0.01, CONC_TOL * od.n) : 0.01;
  const others = keys.filter(f => f !== od.chem && f !== 'H2O' && !(lab.hard && cont[f] <= tol));
  if(others.length) return no('lan-chat', {list:others.map(sub).join(', ')});
  if(Math.abs(cont[od.chem] - od.n) > tol) return no(cont[od.chem] > od.n ? 'nhieu-qua' : 'it-qua', {q:qtyStr(od.chem, od.n)}); // epsilon: amounts are now fractional
  const hasWater = cont['H2O'] > 0 || Object.keys(cont).some(f => cont[f] > 0 && (CHEMS[f].s === 'l' || CHEMS[f].s === 'd'));
  if(od.water && !hasWater) return no('thieu-nuoc');
  return true;
}
function ghostFX(od){
  const gh = document.createElement('div');
  gh.className = 'ghostslide';
  const art = lab.big ? bigContainerSVG(lab.sel === 'gas' ? 'gas' : lab.sel === 'solid' ? 'solid' : 'liquid', CHEMS[od.chem].c)   // cốc to: bình khí / lọ đựng mẫu
            : lab.sel==='gas' ? sym('sym-gasbottle',54,76,'--gasop:1;--stopop:1;--gasoprun:running')
            : lab.sel==='solid' ? '<div class="dish" style="background:linear-gradient(transparent 40%,'+CHEMS[od.chem].c+' 40%)"></div>'
            : sym('sym-erlenmeyer',50,66,'--lc:'+(CHEMS[od.chem].c));
  gh.innerHTML = art;
  const bx = beakerBox(), gr = G.getBoundingClientRect(), tr = G.querySelector('#custtray').getBoundingClientRect(), sc = gr.width/1280;
  gh.style.left = (bx.cx - 26) + 'px'; gh.style.top = (bx.top + 30) + 'px';
  G.appendChild(gh);
  // hàng trượt sang đặt lên khay trước mặt khách
  const tx = (tr.left + tr.width/2 - gr.left)/sc - 26, ty = (tr.top + tr.height/2 - gr.top)/sc - 70;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ gh.style.left = tx + 'px'; gh.style.top = ty + 'px'; gh.style.opacity = .2; }));
  setTimeout(()=>gh.remove(), 800);
}
/* part (cốc to): giao MỘT lớp chất — {cont: chất của lớp, sel: kiểu vật đựng để chấm, take(): lấy lớp đó ra khỏi cốc} */
function serve(part){
  if(!G.querySelector('#custwalk:not(.walking):not(.away)')) return;   // khách đang đi vào / đi ra: chưa nhận hàng
  const od = lab.day.orders[lab.oi];
  const c = CUSTOMERS[od.who];
  if(part) lab.sel = part.sel;
  const cont = part ? part.cont : lab.sel === 'beaker' ? lab.mix : lab.sel === 'gas' ? lab.gas : lab.solid;
  if(typeof questCheckUpsell === 'function' && questCheckUpsell(cont, part, od)) return;
  const res = checkServe(cont, od);
  if(res === true){
    if(part) part.take();
    else if(lab.sel === 'beaker'){ lab.mix = {}; lab.dac = {}; lab.firstPour = null; lab.waterIn = false; lab.steam = false; lab.elecW = 0; }
    else if(lab.sel === 'gas') lab.gas = {}; else lab.solid = {};
    const earlyBye = typeof questOnMainServe === 'function' ? questOnMainServe(c) : null;
    runHit(lab.odur > 0 ? lab.otime/lab.odur : 0);   // nhanh: vòng chờ trên phiếu còn bao nhiêu
    lab.odur = 0; // tắt đồng hồ chờ trong lúc khách kế tiếp bước tới
    lab.lastWhy = '';
    lab.served++;
    lab.otag = null;
    save.tutSeen = save.tutSeen || {};
    if(lab.i === 0) save.tutSeen.day1 = 1;
    if(CHEMS[od.chem].s === 'k') save.tutSeen.gas = 1;
    if(isPrecip(od.chem) || (CHEMS[od.chem].s === 'r' && !od.water)) save.tutSeen.solid = 1;
    persist();
    clearTutHand();
    custSay(earlyBye || fillLine(pickLine(PRAISE), {A:c[2]}));
    setExp('happy');
    ghostFX(od);
    SFX.coin(); setTimeout(SFX.clink, 150);
    updateBeaker();
    lab.oi++;
    if(lab.day.free){
      lab.day.orders.push(lab.day.freeOrder()); // endless queue: refill one per serve
      // ghi ngay từng đơn: tắt tab giữa ca tự do không còn mất số đơn đã làm
      save.served++; persist();
      if(save.served >= 10) unlockAch('serve10');
      if(save.served >= 50) unlockAch('serve50');
    }
    custLeave();
  } else {
    // chế độ thường: lần giao sai đầu tiên trong ca không tính lỗi (không mất sao, không đứt chuỗi) — khách nói rõ sai
    // chỗ nào, nên lần đó là một lần "kiểm tra thử". Trước đây giao thử là cách duy nhất để biết đúng chưa, mà giao
    // thử thì mất sao thứ ba ngay, nên người chơi cứ sai là bấm chơi lại. Báo cáo cho thầy cô vẫn ghi lại lỗi.
    const grace = !lab.hard && !lab.graced;
    if(grace) lab.graced = true; else { lab.wrong++; runMiss(); }
    if(grace) setTimeout(() => { if(lab) notify(profLine(PROF_LAB.thaLoi)); }, 900);
    unlockAch('oops');
    custSay(capSent(fillLine(pickLine(COMPLAIN), {A:c[2], r:fillLine(res.text, {A:c[2]}) + '!'})));
    setExp('annoy');
    SFX.err();
    const cu = G.querySelector('#custwalk'), nt = G.querySelector('#speech');
    [cu, nt].forEach(el => { el.classList.remove('shaken'); void el.offsetWidth; el.classList.add('shaken'); });
    setTimeout(()=>setExp('neutral'), 1800);
    // chế độ khó: mỗi lần giao sai mở thêm một bậc gợi ý — công thức → khối lượng mol → lời giải
    if(lab.hard && lab.miss < 3){ lab.miss++; setTimeout(() => { if(lab) notify('<div class="hardhint">' + hardHint(od, lab.miss) + '</div>'); }, 900); }
  }
}
