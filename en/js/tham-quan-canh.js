/* =====================================================================
   ĐI THỰC TẾ — CẢNH. Hai cách dựng (chọn trong TRIPS, js/tham-quan.js):
     • man — từng màn tĩnh riêng, đổi màn qua một nhịp trắng (TQ_MAN). Ngày 13 nhà Bà Tư dùng cách này: không chữ trong
       cảnh, gần như không chuyển động, chỉ vật đang được nói tới mới có nét mực.
     • bo  — một bộ cảnh liền vẽ kiểu hình cắt, máy quay trượt tới điểm nhìn trong TQ_NHIN: [x, y, độ phóng] (điểm (x, y)
       đặt vào (TQ_FX, TQ_FY) của khung 1280×720). Ngày 27 khu công nghiệp còn dùng cách này:
       cổng, chốt bảo vệ → lò vôi, hố tôi vôi → lò cao, lò thổi thép → xưởng điện phân nhôm.
   Kịch bản gọi màn / điểm nhìn bằng ~tên ở đầu câu. Lớp .tq-chieu, .tq-den của bộ cảnh hiện dần ở cảnh có chieu:true.
   Hình cắt lò cao (TQ_CAT) ở cuối file.
   ===================================================================== */
'use strict';

const TQ_INK = '#3b3025';
const TQ_FX = 640, TQ_FY = 300;
const TQ_NHIN = {
  kcn: {
    toan:[1650, 326, .42], chieuve:[2900, 320, .44],
    cong:[560, 330, .95], mu:[892, 414, 2.0],
    lovoi:[1720, 300, .95], nung:[1760, 300, 1.8], dayvoi:[1880, 430, 1.6], hovoi:[2110, 470, 1.6],
    locao:[2810, 262, .7], gionong:[2380, 300, 1.1], gang:[3050, 430, 1.6], thep:[3262, 330, 1.4],
    dienphan:[4170, 330, .92], bauxit:[3690, 430, 1.6], be:[4240, 404, 1.6], cucduong:[4240, 376, 2.2], lon:[4686, 410, 1.7]
  }
};

/* ---- nét & hình dùng chung ---- */
const tqS = (w = 3) => `stroke="${TQ_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const TQ_FONT = 'font-family="Itim, Patrick Hand, sans-serif"';
const tqT = (x, y, t, sz = 14, more = '', col = TQ_INK) => `<text x="${x}" y="${y}" ${TQ_FONT} font-size="${sz}" fill="${col}" ${more}>${t}</text>`;
const tqR = (x, y, w, h, fill, sw = 2.2, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${sw ? tqS(sw) : ''} ${more}/>`;
// bóng: mảng mực mờ phía khuất nắng (nắng chiếu từ trên, bên trái)
const tqB = (d, a = .13) => `<path d="${d}" fill="${TQ_INK}" opacity="${a}"/>`;
// mặt cắt (tường, sàn, vỏ lò bị bổ ra): màu vật liệu + gạch chéo
const tqCat = (x, y, w, h, fill = '#e2cfa6') => tqR(x, y, w, h, fill, 0) + tqR(x, y, w, h, 'url(#tqh-cat)', 0) + tqR(x, y, w, h, 'none', 2.2);
// ống: viền mực rồi lõi màu
const tqOng = (d, w, col, more = '') => `<path d="${d}" fill="none" stroke="${TQ_INK}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>`
  + `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
// nhãn chữ trên tấm bảng nhỏ
const tqNhan = (x, y, t, sz = 13) => { const w = Math.round(t.length*sz*.54 + 16);
  return tqR(x - w/2, y - sz - 5, w, sz + 11, '#fffdf5', 1.5, 'rx="3"') + tqT(x, y, t, sz, 'text-anchor="middle"'); };
// bảng tên cắm cọc
const tqSign = (x, y, t, w = t.length*11 + 24) => `<g><path d="M${x},${y+30} L${x},${y+70}" ${tqS(4)}/>`
  + tqR(x - w/2, y, w, 32, '#fffdf5', 2.5, 'rx="4"') + tqT(x, y + 22, t, 18, 'text-anchor="middle"') + '</g>';
const tqRnd = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
// cụm khói: mỗi búi ba vòng tròn, bay lệch lên và nở ra; các búi nối đuôi nhau
const tqSmoke = (x, y, n = 3, col = '#e9e4da') => Array.from({length:n}, (_, k) =>
  `<g class="tqsmoke" style="animation-delay:${-k*6/n}s"><circle cx="${x}" cy="${y}" r="16" fill="${col}" ${tqS(2)}/>`
  + `<circle cx="${x+14}" cy="${y-8}" r="12" fill="${col}" ${tqS(2)}/><circle cx="${x-12}" cy="${y-6}" r="10" fill="${col}" ${tqS(2)}/></g>`).join('');
// mây trôi chậm
const tqMay = (x, y, k = 1) => `<g class="tqdrift" style="animation-duration:${60 + x % 40}s"><path transform="translate(${x},${y}) scale(${k})" `
  + `d="M0,0 Q2,-22 28,-18 Q40,-42 68,-30 Q88,-44 104,-22 Q128,-22 126,0 Z" fill="#fbf8ef" stroke="${TQ_INK}" stroke-opacity=".5" stroke-width="1.8" stroke-linejoin="round"/></g>`;
// trời: sáng (luôn có) + chiều (lớp .tq-chieu hiện dần đè lên)
const tqDefs = (sang, chieu) => `<defs>
  <linearGradient id="tqh-troi" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="480"><stop offset="0" stop-color="${sang[0]}"/><stop offset=".72" stop-color="${sang[1]}"/><stop offset="1" stop-color="${sang[2]}"/></linearGradient>
  <linearGradient id="tqh-chieu" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="480"><stop offset="0" stop-color="${chieu[0]}"/><stop offset=".6" stop-color="${chieu[1]}"/><stop offset="1" stop-color="${chieu[2]}"/></linearGradient>
  <linearGradient id="tqh-be" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8c869"/><stop offset="1" stop-color="#ec7a38"/></linearGradient>
  <linearGradient id="tqh-nung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3a54c"/><stop offset=".5" stop-color="#f8cf72"/><stop offset="1" stop-color="#f09a45"/></linearGradient>
  <pattern id="tqh-cat" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L0,9" stroke="${TQ_INK}" stroke-width="1.3" opacity=".3"/></pattern>
  <pattern id="tqh-luoi" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0,0 L14,0 M0,0 L0,14" stroke="#77736b" stroke-width="1.5" fill="none"/></pattern>
  <radialGradient id="tqh-muoi"><stop offset="0" stop-color="${TQ_INK}" stop-opacity=".5"/><stop offset=".6" stop-color="${TQ_INK}" stop-opacity=".22"/><stop offset="1" stop-color="${TQ_INK}" stop-opacity="0"/></radialGradient>
  <radialGradient id="tqh-den"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>
</defs>`;
const tqTroi = (W, mat, matChieu) => `<rect x="-4000" y="-3000" width="${W + 8000}" height="3520" fill="url(#tqh-troi)"/>`
  + `<circle cx="${mat[0]}" cy="${mat[1]}" r="38" fill="#f8d77e" ${tqS(2)}/>`
  + `<g class="tq-chieu"><rect x="-4000" y="-3000" width="${W + 8000}" height="3520" fill="url(#tqh-chieu)"/>`
  + `<circle cx="${matChieu[0]}" cy="${matChieu[1]}" r="64" fill="#f6a45e" ${tqS(2)}/></g>`;
// nắng chiều phủ lên mọi thứ (nhân màu), đặt sau cùng
const tqNangChieu = W => `<g class="tq-chieu" style="mix-blend-mode:multiply"><rect x="-4000" y="-3000" width="${W + 8000}" height="7000" fill="#ef9a5c" opacity=".26"/></g>`;
// đất bị cắt: hai lớp đất, sỏi lấm tấm, đường cắt ở mặt trên
const tqDat = (W, R, top, c1, c2) => {
  let d = `M-4000,${top + 130}`;
  for(let x = -3800; x <= W + 4000; x += 200) d += ` Q${x - 100},${top + 112 + R()*36} ${x},${top + 126 + R()*14}`;
  let s = tqR(-4000, top, W + 8000, 3200, c1, 0) + `<path d="${d} L${W + 4000},${top + 3200} L-4000,${top + 3200} Z" fill="${c2}"/>`;
  for(let k = 0; k < W/45; k++) s += `<ellipse cx="${Math.round(R()*W)}" cy="${Math.round(top + 18 + R()*260)}" rx="${(3 + R()*6).toFixed(1)}" ry="${(2 + R()*3).toFixed(1)}" fill="#5e4632" opacity=".45"/>`;
  return s + `<path d="M-4000,${top} L${W + 4000},${top}" ${tqS(2.2)}/>`;
};
// xe buýt đưa đón (nhìn ngang, mũi xe bên phải)
const tqBus = (x, y) => `<g>${tqR(x, y, 300, 96, '#e8b84b', 3, 'rx="18"')}
  <rect x="${x}" y="${y+62}" width="300" height="12" fill="#d9634f" opacity=".85"/>
  ${[0,1,2,3].map(k => tqR(x+18+k*58, y+14, 46, 36, '#cfe3e6', 2, 'rx="5"')).join('')}
  ${tqR(x+254, y+14, 34, 58, '#cfe3e6', 2, 'rx="5"')}
  ${[66, 236].map(dx => `<circle cx="${x+dx}" cy="${y+96}" r="20" fill="#4a4238" ${tqS(3)}/><circle cx="${x+dx}" cy="${y+96}" r="7" fill="#b9ab92"/>`).join('')}
  ${[0,1,2,3].map(k => `<rect class="tq-den" style="transition-delay:${.4 + k*.2}s" x="${x+18+k*58}" y="${y+14}" width="46" height="36" rx="5" fill="#ffd98a"/>`).join('')}</g>`;
/* =====================  NHÀ BÀ TƯ — TỪNG MÀN (ngày 13)  =====================
   Mỗi chỗ một màn tĩnh 1280×720 (TQ_MAN.nha), đổi màn bằng một nhịp trắng (showTrip). Luật vẽ:
     • không chữ trong cảnh — chữ chỉ ở bảng ghi và thẻ thoại;
     • gần như không chuyển động (hơi nước, lửa… đều đứng yên);
     • CHỈ vật câu thoại đang nói tới mới có nét mực (tqK); mọi thứ khác là mảng màu, phân khối bằng sáng / tối.
   Khung chừa chỗ: Bà Tư đứng trái (đầu bà thấp, khoảng y > 300), giáo sư đứng phải (x > 880), thẻ thoại che dưới y 500,
   bảng ghi có thể hiện ở giữa phía trên (y < 140) — nên vật chính đặt ở giữa, khoảng x 400–880, y 160–490. */
const tqK = (w = 2.6) => tqS(w);
const tqMan = inner => `<svg viewBox="0 0 1280 720" overflow="visible" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const tqRf = (x, y, w, h, fill, more = '') => tqR(x, y, w, h, fill, 0, more);
const tqP = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
// trời: dải chuyển màu từ đỉnh xuống chân trời (y 480)
const tqTroiMan = (id, a, b, c) => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-300" x2="0" y2="480"><stop offset="0" stop-color="${a}"/>`
  + `<stop offset=".68" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect x="-700" y="-500" width="2680" height="1000" fill="url(#${id})"/>`;
// gạch men: ô sáng trên nền ron, không nét
const tqGach = (id, x, y, w, h, o, mat, ron) => `<defs><pattern id="${id}" x="${x}" y="${y}" width="${o}" height="${o}" patternUnits="userSpaceOnUse">`
  + `<rect width="${o}" height="${o}" fill="${ron}"/><rect x="1.6" y="1.6" width="${o - 3.2}" height="${o - 3.2}" rx="2" fill="${mat}"/></pattern></defs>`
  + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
const tqMayMan = (x, y, k = 1, c = '#fbf8f0') => tqP(`M${x},${y} q${4*k},${-26*k} ${32*k},${-20*k} q${14*k},${-26*k} ${44*k},${-14*k} q${24*k},${-12*k} ${38*k},${12*k} q${26*k},${0} ${24*k},${22*k} Z`, c);
// bóng mờ / quầng sáng
const tqQuang = (id, col, a = .8) => `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${a}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>`;
// hàng rào tre: nan dựng, hai thanh ngang buộc
const tqRaoTre = (y0, y1) => Array.from({length:104}, (_, k) => { const x = -700 + k*26;
    return tqRf(x, y0 + (k % 3)*4, 18, y1 - y0 - (k % 3)*4, k % 2 ? '#d6be78' : '#ccb36c') + tqRf(x, y0 + 40 + (k % 4)*14, 18, 3, '#b89f5c'); }).join('')
  + tqRf(-700, y0 + 28, 2680, 9, '#b39a58') + tqRf(-700, y1 - 34, 2680, 9, '#b39a58');
// nhà phố phía sau (mảng nhạt, không nét): [x, rộng, cao, màu]
const tqPhoXa = (list, mai, cuaSo, sang) => list.map(([x, w, h, c]) => {
  const y = 470 - h;
  let s = tqRf(x, y, w, h, c) + tqRf(x - 3, y - 8, w + 6, 8, c);
  for(let f = 0; f < Math.floor((h - 50)/76); f++){
    s += tqRf(x + w*.24, y + 26 + f*76, w*.52, 28, cuaSo);
    if(sang && (x + f) % 3 !== 1) s += tqRf(x + w*.24, y + 26 + f*76, w*.52, 28, '#ffd98a');
  }
  if(w > 150) s += tqRf(x + w*.18, y - 32, w*.38, 18, mai, 'rx="9"') + tqRf(x + w*.22, y - 14, 4, 6, mai) + tqRf(x + w*.5, y - 14, 4, 6, mai);
  return s;
}).join('');

/* ---- màn 1: trước cổng nhà Bà Tư (sáng) — cũng là màn chiều về (chieu: trời chiều, nắng nhân màu, nhà lên đèn) ---- */
function tqManCong(chieu){
  const id = chieu ? 'tqc' : 'tqs';
  let s = chieu ? tqTroiMan(id + '-troi', '#6b6f9c', '#ec9e74', '#f8d6a0') : tqTroiMan(id + '-troi', '#a6d3de', '#e2eee6', '#f1ecdc');
  s += chieu ? `<circle cx="190" cy="380" r="74" fill="#f7a35f"/>` : `<circle cx="210" cy="92" r="72" fill="#fbefc4" opacity=".6"/><circle cx="210" cy="92" r="44" fill="#f9e08f"/>`;
  if(!chieu) s += tqMayMan(820, 86, 1.3) + tqMayMan(330, 168, .8);
  s += tqPhoXa([[-700, 260, 190, '#d6dacb'], [-430, 200, 230, '#dcd6c6'], [-220, 230, 160, '#d2d9d0'], [20, 180, 250, '#dad5c4'], [210, 240, 180, '#d6dacb'],
                [980, 220, 200, '#dcd6c6'], [1210, 180, 240, '#d2d9d0'], [1400, 260, 170, '#dad5c4'], [1670, 220, 220, '#d6dacb']], '#e6e9e6', '#c8cfc4', chieu);
  // cột điện bê tông và cụm công tơ
  s += tqP('M84,470 L92,30 L108,30 L116,470 Z', '#d3cec3') + tqP('M100,30 L108,30 L116,470 L100,470 Z', '#c6c0b4') + tqRf(40, 62, 120, 10, '#9a958c')
    + [[60, 230], [104, 238], [80, 280]].map(([x, y]) => tqRf(x, y, 32, 38, '#e2e4de', 'rx="3"') + tqRf(x + 7, y + 7, 18, 11, '#bcd6d8')).join('');
  // nhà Bà Tư: tường vôi vàng, mái ngói, cửa gỗ, hai cửa sổ chấn song có cánh sơn xanh
  s += tqRf(300, 300, 700, 170, '#f1d690') + tqRf(300, 438, 700, 32, '#dcb066')
    + tqP('M262,308 L1038,308 L952,210 L348,210 Z', '#c9654a') + [232, 254, 276, 296].map(y => tqRf(320 - (y - 210)*.4, y, 660 + (y - 210)*.8, 5, '#b4563e')).join('')
    + tqRf(342, 202, 616, 12, '#a84d37', 'rx="4"') + tqRf(300, 308, 700, 20, '#e0bf6f')
    + [596, 626, 656].map(x => tqRf(x, 334, 22, 22, '#ecdcb4') + `<circle cx="${x + 11}" cy="345" r="6" fill="#c9b07a"/>`).join('')
    + tqRf(570, 364, 140, 104, '#a5744a') + tqRf(638, 364, 4, 104, '#8a5f3b')
    + [[582, 376], [652, 376], [582, 422], [652, 422]].map(([x, y]) => tqRf(x, y, 46, 36, '#976842')).join('') + tqRf(560, 462, 160, 8, '#d2bf99')
    + [392, 768].map(x => tqRf(x - 28, 348, 28, 84, '#6f9a8a') + tqRf(x + 120, 348, 28, 84, '#6f9a8a')
        + [0, 1, 2, 3, 4].map(k => tqRf(x - 24, 356 + k*15, 20, 4, '#5f8778') + tqRf(x + 124, 356 + k*15, 20, 4, '#5f8778')).join('')
        + tqRf(x, 344, 120, 92, '#8f6238') + tqRf(x + 8, 352, 104, 76, chieu ? '#ffd27a' : '#ece6d1')
        + [1, 2, 3, 4, 5].map(k => tqRf(x + 8 + k*17.3 - 2, 352, 4, 76, '#4a5248')).join('')).join('');
  // tường rào, trụ cổng, cổng sắt sơn xanh (nhìn qua song thấy cửa nhà)
  s += tqRf(-700, 404, 1170, 76, '#ece0c6') + tqRf(-700, 396, 1170, 12, '#ddcca8') + tqRf(810, 404, 1170, 76, '#ece0c6') + tqRf(810, 396, 1170, 12, '#ddcca8')
    + tqRf(-700, 466, 2680, 14, '#d9cbae')
    + [462, 768].map(x => tqRf(x, 300, 50, 180, '#ece0c6') + tqRf(x + 34, 300, 16, 180, '#dccfb2') + tqRf(x - 6, 288, 62, 16, '#ddcca8')).join('');
  const vom = x => 346 - 30*Math.sin(Math.PI*(x - 512)/256);
  s += Array.from({length:15}, (_, k) => { const x = 520 + k*16.6; return tqRf(x, vom(x), 5, 476 - vom(x), '#4f8a6a'); }).join('')
    + tqP('M512,346 Q640,286 768,346 L768,356 Q640,296 512,356 Z', '#4f8a6a') + tqRf(512, 404, 256, 7, '#4f8a6a') + tqRf(512, 466, 256, 8, '#4f8a6a') + tqRf(636, 330, 8, 146, '#4f8a6a');
  // hoa giấy leo trụ trái, trùm qua cổng
  const R = tqRnd(31);
  s += tqP('M452,480 C440,430 474,400 458,350 C446,320 470,300 462,284 L470,284 C478,300 456,320 466,350 C482,400 450,430 462,480 Z', '#7d5a35')
    + tqP('M420,330 Q426,250 520,232 Q620,214 720,232 Q820,252 846,326 Q820,300 780,304 Q730,292 680,300 L560,298 Q500,300 470,318 Q440,324 420,330 Z', '#6a9a52');
  for(let k = 0; k < 120; k++){
    const x = 432 + R()*404, top = 330 - 98*Math.sin(Math.PI*(x - 420)/426) + 6, y = top + R()*Math.max(4, 300 - top);
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + R()*5).toFixed(1)}" fill="${R() < .56 ? (chieu ? '#c03c78' : '#d8418a') : R() < .5 ? (chieu ? '#d9638f' : '#ec72a8') : '#557f41'}"/>`;
  }
  for(let k = 0; k < 18; k++){ const x = 400 + R()*80, y = 300 + R()*80; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3.5 + R()*3.5).toFixed(1)}" fill="${R() < .6 ? '#d8418a' : '#557f41'}"/>`; }
  // ngõ bê tông
  s += tqRf(-700, 480, 2680, 740, '#cfc8b8') + tqRf(-700, 480, 2680, 6, '#bdb5a5');
  if(chieu) s += `<g style="mix-blend-mode:multiply">${tqRf(-700, -500, 2680, 1720, '#e48a55', 'opacity=".26"')}</g>`
    + tqQuang('tqc-den', '#ffe3a0', .9) + `<circle cx="640" cy="326" r="110" fill="url(#tqc-den)"/><circle cx="640" cy="326" r="7" fill="#fff2c4"/>`
    + [392, 768].map(x => `<ellipse cx="${x + 60}" cy="390" rx="110" ry="70" fill="url(#tqc-den)" opacity=".55"/>`).join('');
  return tqMan(s);
}

/* ---- màn 2: góc bếp — hũ muối, hũ đường (đứng trên mặt bếp) và nồi chè trên bếp gas ---- */
function tqManGiaVi(){
  let s = tqRf(-700, -500, 2680, 1720, '#efe4c8') + tqRf(-700, -500, 2680, 540, '#e6d8b6')
    // cửa sổ bếp: tàu chuối nhà bên ngoài nắng sớm
    + tqRf(70, 70, 260, 196, '#a5744a') + tqRf(84, 84, 232, 168, '#dcefe8') + tqP('M84,196 Q150,120 230,140 Q280,152 316,120 L316,252 L84,252 Z', '#9cc675')
    + tqP('M120,252 Q170,190 250,200 Q290,206 316,190 L316,252 Z', '#86b765') + tqRf(197, 84, 6, 168, '#a5744a') + tqRf(60, 264, 280, 10, '#c9a979')
    // rổ nhựa treo tường bên phải
    + `<circle cx="1214" cy="92" r="44" fill="#77b36f"/><circle cx="1214" cy="92" r="30" fill="#6aa462"/>`
    + [[-14, -12], [8, -16], [16, 4], [-6, 10], [-18, 4], [2, -2]].map(([dx, dy]) => `<circle cx="${1214 + dx}" cy="${92 + dy}" r="3" fill="#4f8a4a"/>`).join('')
    + tqGach('tqg-gv', -700, 270, 2680, 150, 40, '#f7f4ec', '#e0d9c8')
    // mặt bếp, cánh tủ
    + tqRf(-700, 420, 2680, 18, '#e6dfcd') + tqRf(-700, 438, 2680, 8, '#c4ae86') + tqRf(-700, 446, 2680, 800, '#d1bd98')
    + [300, 480, 660, 840, 1020].map(x => tqRf(x, 470, 170, 240, '#c6b08a') + `<circle cx="${x + 154}" cy="486" r="5" fill="#ecd59a"/>`).join('');
  // bếp gas (nền) — họng dưới nồi lửa nhỏ
  s += tqRf(650, 400, 232, 20, '#3f3a36', 'rx="4"') + tqRf(656, 402, 220, 4, '#5a544e') + `<circle cx="672" cy="412" r="4.5" fill="#cfd3d7"/><circle cx="860" cy="412" r="4.5" fill="#cfd3d7"/>`
    + tqP('M738,400 Q742,390 748,396 Q754,386 760,396 Q766,386 772,396 Q778,390 782,400 Z', '#6fa3d9');
  // hơi nước bốc khỏi nồi (đứng yên)
  s += [[748, 286, 16], [770, 268, 13], [756, 246, 10], [778, 226, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" opacity=".75"/>`).join('');
  // nồi chè — vật chính
  s += tqR(688, 342, 14, 8, '#cfd3d7', 2.2) + tqR(828, 342, 14, 8, '#cfd3d7', 2.2) + tqR(700, 330, 130, 72, '#cfd3d7', 2.6, 'rx="6"')
    + tqRf(703, 346, 124, 4, '#b8bcc0') + tqB('M806,332 L827,332 L827,400 L806,400 Z', .12)
    + `<path d="M692,332 Q765,298 838,332 Z" fill="#dadee2" ${tqK()}/><circle cx="765" cy="311" r="6.5" fill="#4a4540" ${tqK(2)}/>`;
  // hũ muối (hạt trắng, nắp đỏ), hũ đường (hạt vàng ngà, nắp xanh) — vật chính
  const hu = (x, ruot, hat, nap, napB) => `<rect x="${x}" y="308" width="90" height="112" rx="12" fill="#e7f1f1" ${tqK()}/>`
    + tqP(`M${x + 6},346 Q${x + 45},326 ${x + 84},346 L${x + 84},406 Q${x + 84},414 ${x + 76},414 L${x + 14},414 Q${x + 6},414 ${x + 6},406 Z`, ruot)
    + [[16, 352], [30, 344], [46, 340], [62, 346], [74, 356], [22, 372], [40, 364], [58, 370], [70, 384], [18, 396], [36, 388], [52, 398], [66, 404], [28, 408]]
        .map(([dx, y]) => tqRf(x + dx, y, 5, 5, hat, `transform="rotate(45 ${x + dx + 2.5} ${y + 2.5})"`)).join('')
    + `<rect x="${x - 4}" y="294" width="98" height="20" rx="6" fill="${nap}" ${tqK()}/>` + tqRf(x - 1, 306, 92, 5, napB)
    + tqRf(x + 12, 322, 7, 84, '#ffffff', 'rx="3.5" opacity=".75"');
  s += hu(414, '#fbfbf7', '#dcdbd2', '#d9483a', '#b93a2e') + hu(526, '#f1e3c2', '#d8c49a', '#3f7fc0', '#33689e');
  return tqMan(s);
}

/* ---- màn 3: bếp gas — lửa xanh, chảo dầu, cái vung treo; vệt bồ hóng đen trên tường ---- */
function tqManBepGa(){
  let s = tqRf(-700, -500, 2680, 1720, '#e8dcbe')
    // vệt bồ hóng loang trên tường (góc bếp than cũ): ba lớp màu phẳng, đậm dần về chỗ khói bốc lên
    + tqP('M40,214 Q20,150 70,110 Q60,40 130,20 Q170,-40 250,-20 Q330,-60 380,10 Q450,40 430,110 Q470,160 440,214 Z', '#dccfb0')
    + tqP('M90,214 Q76,160 120,128 Q116,70 170,52 Q210,8 268,30 Q330,14 352,70 Q392,110 372,160 Q394,190 384,214 Z', '#c8b997')
    + tqP('M150,214 Q140,174 172,150 Q170,104 214,92 Q248,66 286,92 Q322,104 318,146 Q336,178 326,214 Z', '#ae9e7f')
    + tqGach('tqg-ga', -700, 214, 2680, 206, 56, '#f6f3ea', '#ddd5c2')
    + tqRf(-700, 420, 2680, 20, '#e6dfcd') + tqRf(-700, 440, 2680, 8, '#c4ae86') + tqRf(-700, 448, 2680, 800, '#d1bd98')
    // thanh treo đồ, muôi và sạn (nền)
    + tqRf(500, 214, 360, 8, '#9a958c') + tqRf(778, 222, 4, 14, '#7d776d') + tqRf(824, 222, 4, 14, '#7d776d')
    + tqP('M776,236 L784,236 L784,318 Q798,322 796,340 Q780,352 766,340 Q764,322 776,318 Z', '#b9bdc1')
    + tqP('M822,236 L830,236 L830,312 L842,312 L842,348 L810,348 L810,312 L822,312 Z', '#b9bdc1');
  // cái vung treo — vật chính
  s += tqRf(578, 222, 4, 16, '#7d776d') + `<circle cx="580" cy="296" r="58" fill="#d4d8dc" ${tqK()}/><circle cx="580" cy="296" r="40" fill="#c4c9ce"/>`
    + tqRf(552, 272, 18, 46, '#e4e7ea', 'rx="9" opacity=".7"') + `<circle cx="580" cy="296" r="10" fill="#4a4540" ${tqK(2)}/>`;
  // bếp gas — vật chính: thân, núm vặn, họng trái đang cháy lửa xanh, họng phải có chảo dầu
  s += `<rect x="420" y="376" width="440" height="44" rx="8" fill="#3f3a36" ${tqK()}/>` + tqRf(428, 380, 424, 6, '#5c5650')
    + [452, 828].map(x => `<circle cx="${x}" cy="404" r="8" fill="#cfd3d7" ${tqK(1.8)}/>`).join('')
    + [508, 520, 570, 582].map(x => tqRf(x, 362, 5, 16, '#2a2622')).join('')
    + `<ellipse cx="545" cy="377" rx="40" ry="8" fill="#2a2622" ${tqK(2)}/>`
    + `<path d="M499,376 Q506,338 518,358 Q526,316 538,350 Q545,300 552,350 Q564,316 572,358 Q584,338 591,376 Z" fill="#5d9ad6" ${tqK(2.2)}/>`
    + tqP('M514,376 Q522,350 534,364 Q545,334 556,364 Q568,350 576,376 Z', '#a9d2f0') + tqP('M528,376 Q538,362 545,368 Q552,362 562,376 Z', '#e2f2fb');
  // chảo dầu ăn
  s += `<path d="M812,350 L904,326 L908,338 L816,362 Z" fill="#3a3633" ${tqK(2)}/>` + tqR(866, 328, 42, 14, '#8a5a32', 2.2, 'transform="rotate(-14 887 335)"')
    + `<path d="M655,352 Q662,376 676,378 Q735,392 794,378 Q808,376 815,352 Z" fill="#3a3633" ${tqK()}/>`
    + `<ellipse cx="735" cy="352" rx="80" ry="16" fill="#4a4540" ${tqK(2.2)}/><ellipse cx="735" cy="354" rx="67" ry="11" fill="#e8b84b"/>`
    + `<ellipse cx="710" cy="351" rx="20" ry="4" fill="#f6d78a"/>`;
  return tqMan(s);
}

/* ---- màn 4: thớt tròn, con dao sắt để ướt qua đêm — lốm đốm gỉ, còn vài giọt nước ---- */
function tqManDao(){
  let s = tqGach('tqg-dao', -700, -500, 2680, 820, 48, '#f6f3ea', '#ddd5c2')
    + tqP('M-700,-500 L120,-500 L420,320 L-700,320 Z', '#ffffff', 'opacity=".28"')
    + tqRf(-700, 300, 2680, 920, '#e6dfcd') + tqP('M180,300 L470,300 L660,520 L330,520 Z', '#f4efe0', 'opacity=".8"')
    // chai dầu ăn, bát nước (nền)
    + tqP('M300,300 L300,214 Q300,200 312,194 L312,174 L328,174 L328,194 Q340,200 340,214 L340,300 Z', '#f0c94e') + tqRf(310, 164, 20, 12, '#d9483a') + tqRf(300, 240, 40, 22, '#f6f1e2')
;
  // thớt tròn gỗ (nền) + con dao: cả cụm lệch trái 56 px cho cán dao khỏi khuất sau giáo sư
  s += '<g transform="translate(-56,0)">' + tqP('M430,420 L430,446 A210,72 0 0 0 850,446 L850,420 Z', '#6e4b2c') + `<ellipse cx="640" cy="420" rx="210" ry="72" fill="#e6c38a"/>`
    + `<ellipse cx="640" cy="420" rx="150" ry="51" fill="#dcb67a"/><ellipse cx="640" cy="420" rx="102" ry="34" fill="#e6c38a"/><ellipse cx="640" cy="420" rx="50" ry="16" fill="#dcb67a"/>`
    + `<ellipse cx="640" cy="434" rx="150" ry="22" fill="#c98b55" opacity=".35"/>`;
  // con dao — vật chính: lưỡi thép, chuôi gỗ, đốm gỉ nâu cam, giọt nước
  s += `<path d="M468,446 Q560,402 772,384 L776,420 Q612,432 468,446 Z" fill="#cfd4d8" ${tqK()}/>`
    + tqP('M480,442 Q610,428 774,414 L775,420 Q612,432 480,444 Z', '#e9ecef')
    + `<path d="M772,382 L902,366 Q910,366 910,374 L910,398 Q910,406 902,406 L776,420 Z" fill="#5b3e24" ${tqK()}/>`
    + `<circle cx="814" cy="390" r="4.5" fill="#cfd3d7"/><circle cx="864" cy="386" r="4.5" fill="#cfd3d7"/>`
    + [[520, 432, 7, 4], [552, 424, 10, 5], [590, 418, 6, 3.5], [622, 414, 12, 5], [664, 410, 8, 4], [700, 404, 11, 5], [738, 398, 7, 4], [606, 428, 5, 2.5], [690, 420, 6, 3], [748, 412, 5, 2.5]]
        .map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${rx > 9 ? '#9c5530' : '#b5683d'}"/>`).join('')
    + [[572, 411], [652, 402], [726, 393]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.5" fill="#dff0f8"/><circle cx="${x - 1.5}" cy="${y - 1}" r="1.3" fill="#ffffff"/>`).join('')
    + [[880, 440], [905, 452], [455, 458]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#d7e9ef"/>`).join('') + '</g>';
  return tqMan(s);
}

/* ---- màn 5: góc giặt giũ — chai nước tẩy bồn cầu, găng tay cao su, vòi nước bằng sắt ---- */
function tqManTayBon(){
  let s = tqRf(-700, -500, 2680, 1720, '#eef0e6') + tqGach('tqg-tb', -700, 150, 2680, 330, 44, '#d3e8e4', '#b9d6d1')
    + tqRf(-700, 480, 2680, 740, '#c9dcd7')
    // bình nóng lạnh, bồn cầu (trái), máy giặt (phải) — nền
    + tqRf(80, 40, 220, 96, '#f6f6f2', 'rx="22"') + tqRf(250, 40, 50, 96, '#e7e7e1', 'rx="22"') + `<circle cx="112" cy="76" r="5" fill="#d9483a"/>` + tqRf(140, 136, 8, 40, '#c9cdd2') + tqRf(232, 136, 8, 40, '#c9cdd2')
    + tqRf(206, 330, 76, 110, '#f6f4ee', 'rx="6"') + tqP('M110,436 L290,436 L290,456 Q272,490 240,492 L238,520 L180,520 L182,490 Q118,478 110,456 Z', '#f6f4ee')
    + tqP('M256,330 L282,330 L282,440 L256,440 Z', '#e4e2da')
    + tqRf(930, 330, 190, 190, '#f6f6f2', 'rx="8"') + tqRf(930, 316, 190, 22, '#e4e4de', 'rx="6"') + tqRf(1090, 338, 30, 182, '#e6e6df');
  // kệ nhựa, chai nước giặt (nền)
  s += tqRf(470, 310, 350, 10, '#f2f0ea') + tqRf(490, 320, 10, 22, '#e2e0d8') + tqRf(790, 320, 10, 22, '#e2e0d8')
    + tqRf(612, 250, 50, 60, '#8fc96f', 'rx="7"') + tqRf(624, 238, 26, 14, '#f4f1e8', 'rx="3"');
  // chai nước tẩy bồn cầu (vòi cong, nhãn cảnh báo hình thoi đỏ) — vật chính
  s += `<path d="M520,230 L522,204 L562,184 L569,196 L538,212 L538,230 Z" fill="#3f7fc0" ${tqK(2.2)}/>` + tqR(558, 178, 14, 11, '#d9483a', 2, 'transform="rotate(-27 565 184)"')
    + `<rect x="500" y="226" width="80" height="84" rx="12" fill="#3f7fc0" ${tqK()}/>` + tqRf(510, 244, 60, 52, '#f4f1e8', 'rx="5"')
    + tqP('M540,250 L555,270 L540,290 L525,270 Z', '#d9483a') + tqP('M540,262 L547,270 L540,278 L533,270 Z', '#f4f1e8')
    + tqB('M562,228 Q580,228 580,240 L580,298 Q580,310 568,310 L562,310 Z', .15);
  // găng tay cao su vàng treo móc — vật chính
  s += tqRf(717, 206, 6, 14, '#7d776d')
    + `<path d="M704,220 L736,220 L740,268 L748,300 L740,304 L732,282 L731,310 L723,312 L720,286 L716,310 L708,308 L709,282 L702,300 L695,296 L702,266 Z" fill="#f1c84b" ${tqK(2.2)}/>`
    + tqRf(704, 220, 32, 12, '#e0b33a');
  // vòi nước bằng sắt — vật chính (phóng 1,35 quanh chỗ gắn tường); vệt gỉ chảy xuống gạch
  s += '<g transform="translate(600,392) scale(1.35) translate(-600,-392)">' + tqP('M626,402 Q632,440 624,480 L640,480 Q644,440 640,402 Z', '#c98b55', 'opacity=".45"')
    + `<circle cx="600" cy="392" r="14" fill="#8f8a82" ${tqK(2.2)}/>` + `<rect x="600" y="383" width="62" height="18" rx="4" fill="#8f8a82" ${tqK()}/>`
    + `<path d="M652,383 Q682,383 682,412 L668,412 Q668,398 652,398 Z" fill="#8f8a82" ${tqK()}/>`
    + `<rect x="616" y="364" width="9" height="20" fill="#8f8a82" ${tqK(2.2)}/><rect x="600" y="356" width="42" height="10" rx="3" fill="#8f8a82" ${tqK(2.2)}/>`
    + [[604, 390, 6], [612, 398, 4], [672, 408, 4.5], [660, 386, 3.5], [634, 360, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b5683d"/>`).join('') + '</g>';
  // xô nước dưới vòi (nền)
  s += tqP('M640,456 L770,456 L760,556 L650,556 Z', '#4f8fd0') + `<ellipse cx="705" cy="458" rx="65" ry="8" fill="#bfe2f0"/>` + tqP('M650,460 L650,556 L664,556 L656,460 Z', '#447dbb');
  return tqMan(s);
}

/* ---- màn 6: ghế nhựa thấp, gói muối Epsom, chậu nước ấm ngâm chân ---- */
function tqManEpsom(){
  let s = tqRf(-700, -500, 2680, 1720, '#eef0e6') + tqGach('tqg-ep', -700, 80, 2680, 330, 44, '#d3e8e4', '#b9d6d1')
    + tqGach('tqg-ep2', -700, 410, 2680, 820, 64, '#c9ddd8', '#b5ccc6')
    // ô cửa kính mờ (trái), khăn tắm vắt móc (phải) — nền
    + tqRf(90, 70, 200, 150, '#dfe7e4') + tqRf(102, 82, 176, 126, '#f3f6f4') + tqRf(187, 82, 6, 126, '#dfe7e4')
    + tqRf(362, 40, 8, 16, '#7d776d') + tqP('M322,56 L410,56 L414,236 L318,236 Z', '#f2c94a') + tqRf(318, 196, 96, 8, '#d9483a') + tqRf(318, 212, 96, 5, '#d9483a');
  // ghế nhựa đỏ thấp (nền)
  s += tqP('M440,410 L560,410 L572,490 L428,490 Z', '#d9483a') + tqP('M470,490 Q500,446 530,490 Z', '#a8362c') + tqRf(432, 400, 136, 14, '#e0564a', 'rx="4"');
  // chậu nước ấm (nền), vài hạt muối đang tan
  s += tqRf(594, 404, 232, 12, '#e57a6e', 'rx="5"') + tqP('M600,412 L820,412 L806,486 L614,486 Z', '#e0675a') + tqP('M600,412 L640,412 L644,486 L614,486 Z', '#d4584b')
    + `<ellipse cx="710" cy="412" rx="104" ry="9" fill="#bfe3ea"/>`
    + [[690, 411], [716, 413], [740, 410], [702, 414]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#ffffff"/>`).join('');
  // gói muối Epsom — vật chính: túi trắng, dải xanh, ô trong thấy hạt muối; vài hạt rơi trên mặt ghế
  s += `<path d="M450,402 L450,318 Q450,302 466,300 L526,300 Q542,302 542,318 L542,402 Z" fill="#f6f4ee" ${tqK()}/>`
    + tqRf(452, 304, 88, 12, '#e8e6de') + tqRf(452, 330, 88, 22, '#5b86b5')
    + `<ellipse cx="496" cy="378" rx="26" ry="14" fill="#e7eff2"/>`
    + [[484, 374], [494, 380], [504, 372], [510, 382], [490, 386]].map(([x, y]) => tqRf(x, y, 4, 4, '#ffffff', `transform="rotate(45 ${x + 2} ${y + 2})"`)).join('')
    + [[552, 404], [560, 402], [566, 405]].map(([x, y]) => tqRf(x, y, 4, 4, '#fbfbf7', `transform="rotate(45 ${x + 2} ${y + 2})"`)).join('');
  return tqMan(s);
}

/* ---- màn 7: vườn sau — luống rau còi vì đất chua, bao vôi bột đã mở ---- */
function tqManVuon(){
  let s = tqTroiMan('tqv-troi', '#a6d3de', '#e4efe2', '#eef0dc') + tqMayMan(860, 90, 1.1)
    + tqPhoXa([[-700, 240, 200, '#d6dacb'], [-420, 220, 170, '#dcd6c6'], [880, 220, 210, '#d2d9d0'], [1120, 240, 180, '#dad5c4'], [1380, 260, 220, '#d6dacb']], '#e6e9e6', '#c8cfc4', false)
    // chuối nhà bên (trái, cao hơn đầu Bà Tư)
    + tqP('M366,440 Q370,330 372,214 L388,214 Q390,330 394,440 Z', '#a8bf72')
    + [[230, 250], [262, 120], [390, 76], [520, 140], [540, 240]].map(([x, y], k) => { const mx = (380 + x)/2, my = (216 + y)/2 - 26, n = k % 2 ? 38 : 44;
        const L = Math.hypot(x - 380, y - 216), nx = -(y - 216)/L*n, ny = (x - 380)/L*n;
        return tqP(`M380,216 Q${mx + nx},${my + ny} ${x},${y} Q${mx - nx*.45},${my - ny*.45} 380,216 Z`, k % 2 ? '#86b465' : '#7aa95c'); }).join('')
    + tqRaoTre(300, 446)
    + tqRf(-700, 440, 2680, 780, '#8a6238') + tqRf(-700, 440, 2680, 10, '#7a5634');
  // luống rau: đất sẫm, rau nhỏ vàng úa, vôi rắc trắng lấm tấm
  s += tqP('M300,476 Q320,440 370,436 L910,436 Q960,440 980,476 Z', '#6e4b2c');
  for(let k = 0; k < 13; k++){ const x = 340 + k*50;
    s += [-1, 0, 1].map(d => tqP(`M${x},437 Q${x + d*12 - 5},420 ${x + d*9},${410 + Math.abs(d)*5} Q${x + d*12 + 5},420 ${x},437 Z`, k % 2 ? '#b9c25a' : '#a9b24e')).join(''); }
  const R = tqRnd(7);
  for(let k = 0; k < 50; k++) s += `<circle cx="${(330 + R()*620).toFixed(1)}" cy="${(434 - R()*10).toFixed(1)}" r="${(1.6 + R()*2).toFixed(1)}" fill="#fbfaf5"/>`;
  // bao tải dứa đựng vôi bột, miệng mở, gáo nhựa cắm trong — vật chính; vôi vương trên đất
  s += `<ellipse cx="640" cy="449" rx="96" ry="9" fill="#f6f4ec"/>`
    + `<defs><clipPath id="tqv-bao"><path d="M574,448 Q562,398 582,350 Q590,322 600,312 L680,312 Q692,322 700,350 Q720,398 708,448 Z"/></clipPath></defs>`
    + `<path d="M574,448 Q562,398 582,350 Q590,322 600,312 L680,312 Q692,322 700,350 Q720,398 708,448 Z" fill="#f3f0e6" ${tqK()}/>`
    + `<g clip-path="url(#tqv-bao)">${tqP('M672,312 Q700,330 712,380 Q722,420 712,452 L676,452 Q690,400 672,312 Z', '#e2dccb')}${tqRf(560, 404, 160, 10, '#5b86b5')}`
    + `${tqP('M606,360 Q620,392 612,432 L618,432 Q628,392 612,360 Z', '#e7e2d3')}</g>`
    + `<path d="M574,448 Q562,398 582,350 Q590,322 600,312 L680,312 Q692,322 700,350 Q720,398 708,448 Z" fill="none" ${tqK()}/>`
    // đống vôi bột nhô khỏi miệng bao, gáo nhựa cắm vào, mép bao vén xuống nhăn nhúm
    + `<path d="M598,318 Q608,290 634,282 Q664,280 682,318 Z" fill="#fdfcf8" ${tqK(2.2)}/>`
    + `<path d="M652,292 L690,266" ${tqK(5)}/><path d="M652,292 L690,266" stroke="#e98a3a" stroke-width="2.4" stroke-linecap="round"/>`
    + `<path d="M630,300 L658,296 L656,280 L632,283 Z" fill="#e98a3a" ${tqK(2.2)}/>` + tqP('M612,304 Q630,294 644,300 Q634,306 612,304 Z', '#fdfcf8')
    + `<path d="M584,320 Q594,305 610,312 Q624,301 640,310 Q656,301 670,312 Q685,304 696,320 Q692,333 677,328 Q660,337 640,330 Q620,337 603,328 Q588,333 584,320 Z" fill="#e9e4d5" ${tqK(2.2)}/>`;
  return tqMan(s);
}

/* ---- màn 8: cây chanh trĩu quả ---- */
function tqManChanh(){
  let s = tqTroiMan('tqch-troi', '#a6d3de', '#e4efe2', '#eef0dc') + tqMayMan(200, 110, 1)
    + tqPhoXa([[-700, 240, 180, '#d6dacb'], [-440, 200, 220, '#dcd6c6'], [920, 240, 190, '#d2d9d0'], [1180, 220, 230, '#dad5c4']], '#e6e9e6', '#c8cfc4', false)
    + tqRaoTre(340, 466) + tqRf(-700, 460, 2680, 760, '#8a6238') + tqRf(-700, 460, 2680, 10, '#7a5634')
    // lu nước (trái, nền)
    + tqP('M176,470 Q156,420 176,380 L288,380 Q308,420 288,470 Z', '#8a4b2a') + tqRf(180, 370, 104, 14, '#7a3f22', 'rx="5"') + tqP('M184,396 Q174,422 184,452 L192,452 Q184,422 192,396 Z', '#b3714a');
  // thân, cành, tán lá (nền)
  s += tqP('M626,474 Q630,420 632,360 Q600,320 586,290 L598,284 Q614,314 640,346 Q662,312 684,284 L696,292 Q670,328 650,364 Q652,420 656,474 Z', '#7d5a35')
    + [[560, 250, 92], [650, 196, 104], [742, 252, 92], [604, 322, 82], [700, 322, 82], [516, 318, 62], [786, 312, 62]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6f9a4f"/>`).join('')
    + [[612, 334, 60], [712, 336, 58], [774, 296, 46], [528, 300, 40]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5f8a44"/>`).join('')
    + [[600, 196, 52], [690, 160, 50], [540, 236, 40]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#80ad5c"/>`).join('');
  const R = tqRnd(19);
  for(let k = 0; k < 46; k++){ const a = R()*Math.PI*2, d = 30 + R()*150, x = 650 + Math.cos(a)*d*1.1, y = 262 + Math.sin(a)*d*.62;
    s += tqP(`M${x.toFixed(1)},${y.toFixed(1)} q7,-7 14,0 q-7,7 -14,0 Z`, R() < .5 ? '#4f7a39' : '#8dba67'); }
  // quả chanh — vật chính
  s += [[566, 226], [632, 182], [714, 210], [770, 262], [600, 290], [672, 300], [528, 300], [738, 330], [646, 236], [800, 220]].map(([x, y]) =>
      `<ellipse cx="${x}" cy="${y}" rx="17" ry="15" fill="#d6dc55" ${tqK(2.2)}/><ellipse cx="${x - 5}" cy="${y - 5}" rx="5" ry="3.5" fill="#eef1a0"/><path d="M${x + 13},${y - 9} l5,-4" ${tqK(2)}/>`).join('')
    + [[724, 468], [556, 472]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="14" fill="#d6dc55" ${tqK(2.2)}/><ellipse cx="${x - 5}" cy="${y - 5}" rx="5" ry="3.5" fill="#eef1a0"/>`).join('');
  return tqMan(s);
}

/* ---- màn 9: ngước lên trời — quả bóng bay đỏ mắc gió ---- */
function tqManBong(){
  let s = tqTroiMan('tqbo-troi', '#86c0d4', '#cfe5e6', '#e9efe2') + tqMayMan(170, 150, 1.4) + tqMayMan(960, 300, 1.1) + tqMayMan(1080, 90, .8)
    // mái nhà, tàu chuối, ngọn chanh ló ở dưới (nền)
    + tqP('M-700,470 L-700,420 L80,420 L80,400 L300,400 L300,430 L1020,430 L1020,392 L1980,392 L1980,470 Z', '#c9cbbd')
    + [[270, 380], [360, 286], [480, 300], [580, 400]].map(([x, y], k) => { const mx = (420 + x)/2, my = (470 + y)/2, d = k < 2 ? -1 : 1;
        return tqP(`M420,470 Q${mx + d*58},${my - 52} ${x},${y} Q${mx - d*22},${my + 30} 420,470 Z`, k % 2 ? '#86b465' : '#7aa95c'); }).join('')
    + [[880, 440, 70], [960, 420, 80], [1040, 450, 70]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6f9a4f"/>`).join('')
    + tqRf(-700, 470, 2680, 760, '#b8bcae');
  // quả bóng bay đỏ — vật chính
  s += `<path d="M640,308 Q628,340 646,370 Q662,400 636,440" fill="none" ${tqK(1.8)}/>`
    + `<path d="M634,312 L646,312 L640,302 Z" fill="#d9483a" ${tqK(1.8)}/>`
    + `<ellipse cx="640" cy="248" rx="46" ry="56" fill="#d9483a" ${tqK()}/>` + `<ellipse cx="624" cy="226" rx="11" ry="18" fill="#ffffff" opacity=".55"/>`;
  return tqMan(s);
}

const TQ_MAN = {
  nha: {cong:() => tqManCong(false), giavi:tqManGiaVi, ga:tqManBepGa, dao:tqManDao, taybon:tqManTayBon, epsom:tqManEpsom,
        vuon:tqManVuon, chanh:tqManChanh, bong:tqManBong, chieuve:() => tqManCong(true)}
};

/* =====================  BỘ CẢNH 2: KHU CÔNG NGHIỆP (ngày 27)  =====================
   x 0–1200 cổng, chốt bảo vệ · 1200–2220 lò vôi, hố tôi vôi · 2220–3500 lò cao, lò thổi thép · 3540–4800 xưởng điện phân.
   Dọc lối đi có hai vạch vàng (giáo sư dặn "đi trong vạch vàng"). */
// xưởng xa phía sau: mái răng cưa, ống khói nhạt, cột điện cao thế
const tqXuongXa = (x0, x1, R, G = 480) => {
  const o = `stroke="${TQ_INK}" stroke-opacity=".35" stroke-width="1.6" stroke-linejoin="round"`;
  let s = '', x = x0;
  while(x < x1){
    const w = Math.round(170 + R()*220), h = Math.round(60 + R()*80), base = G - 30, n = Math.max(2, Math.round(w/60)), tw = w/n;
    let roof = `M${x},${base - h}`;
    for(let k = 0; k < n; k++) roof += ` L${(x + k*tw).toFixed(1)},${base - h - 20} L${(x + (k + 1)*tw).toFixed(1)},${base - h}`;
    if(R() < .45){ const cx = Math.round(x + w*(.2 + R()*.6)), top = base - h - 90 - Math.round(R()*90);
      s += `<rect x="${cx}" y="${top}" width="18" height="${base - top}" fill="#dcd8cf" ${o}/>` + `<g opacity=".7">${tqSmoke(cx + 9, top - 14, 2, '#eeebe4')}</g>`; }
    s += `<path d="${roof} L${x + w},${G} L${x},${G} Z" fill="#d3d6cf" ${o}/>`;
    for(let k = 0; k < Math.floor((w - 20)/36); k++){
      s += `<rect x="${x + 14 + k*36}" y="${base - h + 18}" width="20" height="12" fill="#c4cbc6" ${o}/>`;
      if(R() < .4) s += `<rect class="tq-den" style="transition-delay:${(R()*2.4).toFixed(2)}s" x="${x + 14 + k*36}" y="${base - h + 18}" width="20" height="12" fill="#ffd98a"/>`;
    }
    x += w + 40 + Math.round(R()*160);
  }
  // cột điện cao thế và dây
  const cot = [-600, 900, 2400, 3900, 5400];
  cot.forEach(cx => { s += `<path d="M${cx - 28},${G - 20} L${cx - 6},80 L${cx + 6},80 L${cx + 28},${G - 20} M${cx - 22},${G - 100} L${cx + 22},${G - 100} M${cx - 16},300 L${cx + 16},300 M${cx - 11},200 L${cx + 11},200 M${cx - 40},112 L${cx + 40},112 M${cx - 30},146 L${cx + 30},146 M${cx - 22},${G - 100} L${cx + 16},300 M${cx + 22},${G - 100} L${cx - 16},300 M${cx - 16},300 L${cx + 11},200 M${cx + 16},300 L${cx - 11},200" fill="none" ${o}/>`; });
  for(let k = 0; k < cot.length - 1; k++) [112, 146].forEach(y => { [-40, 40].forEach(d => {
    s += `<path d="M${cot[k] + d},${y} Q${(cot[k] + cot[k + 1])/2},${y + 60} ${cot[k + 1] + d},${y}" fill="none" stroke="${TQ_INK}" stroke-opacity=".3" stroke-width="1.2"/>`; }); });
  return s;
};
function tqBoKcn(){
  const R = tqRnd(27), W = 4900, G = 480;
  let s = tqDefs(['#a6c4cf', '#dde6e1', '#efe7d4'], ['#55628f', '#e39a70', '#f6d29c']) + tqTroi(W, [3380, 40], [1500, 390])
    + tqMay(600, 50, 1.2) + tqMay(1900, 20, 1) + tqMay(3000, 60, 1.3) + tqMay(4300, 30, 1)
    + tqXuongXa(-1700, W + 1700, R)
    + tqDat(W, R, 500, '#a58c6a', '#937a5a');
  // móng bê tông dưới các xưởng
  s += tqCat(1636, 500, 248, 48, '#cfcac0') + tqCat(2240, 500, 260, 40, '#cfcac0') + tqCat(2680, 500, 290, 70, '#cfcac0') + tqCat(3540, 500, 1264, 30, '#cfcac0');
  // đường nhựa ngoài cổng, sân bê tông trong khu (chừa miệng hố tôi vôi), hai vạch vàng lối đi bộ
  s += tqR(-4000, G, 4300, 20, '#6b6762', 2) + tqR(-4000, G + 8, 4300, 3, '#f3ead6', 0, 'opacity=".8"')
    + tqR(300, G, 1730, 20, '#c9c4b8', 2) + tqR(2200, G, W + 4000 - 2200, 20, '#c9c4b8', 2)
    + `<path d="M300,486 L2030,486 M2200,486 L${W},486 M300,494 L2030,494 M2200,494 L${W},494" stroke="#e8b42a" stroke-width="3"/>`;

  /* ---- CỔNG ---- */
  s += tqBus(-40, 364)
    + [300, 640].map(x => tqR(x, 262, 40, 218, '#e6dcc6', 2.2) + tqB(`M${x + 28},262 L${x + 40},262 L${x + 40},${G} L${x + 28},${G} Z`)).join('')
    + tqR(276, 212, 428, 54, '#2f6f73', 2.6, 'rx="6"') + tqT(490, 247, 'CHEMICAL INDUSTRIAL PARK', 22, 'text-anchor="middle"', '#fffdf5')
    + `<path d="M352,266 L352,272 M628,266 L628,272" ${tqS(1.4)}/>` + tqR(344, 272, 292, 28, '#c9483a', 2) + tqT(490, 291, 'SAFETY FIRST — PREVENT ACCIDENTS', 12, 'text-anchor="middle"', '#f6d27a')
    // barie đang nâng
    + `<g transform="rotate(-82 699 428)">${tqR(699, 423, 230, 11, '#fffdf5', 2)}${Array.from({length:5}, (_, k) => tqR(719 + k*42, 423.8, 21, 9.4, '#d9483a', 0)).join('')}</g>`
    + tqR(688, 420, 22, 60, '#e8b42a', 2) + [432, 452].map(y => tqR(688, y, 22, 8, '#3b3025', 0)).join('');
  // chốt bảo vệ
  s += tqR(724, 352, 110, 128, '#eceae3', 2.2) + tqB(`M810,352 L834,352 L834,${G} L810,${G} Z`) + tqR(714, 340, 130, 14, '#2f6f73', 2)
    + tqR(738, 382, 82, 40, '#bfe0e4', 1.8) + `<path d="M779,382 L779,422" ${tqS(1.6)}/>` + tqR(752, 360, 54, 14, '#fffdf5', 1.2) + tqT(779, 371, 'SECURITY', 8.5, 'text-anchor="middle"')
    + `<rect class="tq-den" x="738" y="382" width="82" height="40" fill="#ffd98a"/>`;
  // giá mũ bảo hộ, biển "bắt buộc đội mũ" (tròn xanh)
  const mu = (x, y) => `<path d="M${x - 14},${y} Q${x - 14},${y - 20} ${x},${y - 21} Q${x + 14},${y - 20} ${x + 14},${y} Z" fill="#f2c230" ${tqS(1.8)}/>`
    + `<path d="M${x},${y - 20} L${x},${y - 3}" stroke="#d29f1c" stroke-width="2.4"/><path d="M${x - 18},${y} L${x + 18},${y}" ${tqS(3)}/>`;
  s += tqR(848, 404, 5, 76, '#8f8a82', 1.4) + tqR(931, 404, 5, 76, '#8f8a82', 1.4) + tqR(844, 404, 96, 6, '#8f8a82', 1.6) + tqR(844, 444, 96, 6, '#8f8a82', 1.6)
    + mu(866, 404) + mu(892, 404) + mu(918, 404) + mu(872, 444) + mu(908, 444)
    + `<path d="M892,385 L892,404" ${tqS(2)}/><circle cx="892" cy="368" r="16" fill="#2f6fb0" ${tqS(1.8)}/>`
    + `<path d="M883,373 Q883,360 892,359 Q901,360 901,373 Z M880,373 L904,373" fill="#ffffff" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>`;
  // hàng rào
  s += tqR(950, 430, 262, 50, '#d2cfc6', 2) + `<path d="M950,384 L1212,384" ${tqS(2)}/>` + Array.from({length:19}, (_, k) => `<path d="M${956 + k*14},384 L${956 + k*14},430" ${tqS(1.4)}/>`).join('');

  /* ---- LÒ VÔI ĐỨNG ---- */
  // đống đá vôi
  const da = [];
  for(let k = 0; k < 30; k++){ const t = R(); da.push([1236 + R()*176, 476 - t*t*86, 12 + R()*12]); }
  da.sort((a, b) => a[1] - b[1]);
  s += da.map(([x, y, r]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*.7).toFixed(1)}" fill="${['#bdb7ab', '#aea89c', '#c8c2b6'][Math.floor(R()*3)]}" ${tqS(1.6)}/>`).join('')
    + tqSign(1300, 320, 'Limestone CaCO₃');
  // băng chuyền chở đá lên miệng lò (đá chạy dọc băng)
  const bx0 = 1386, by0 = 466, bx1 = 1716, by1 = 112;
  s += [.33, .66].map(t => { const x = bx0 + (bx1 - bx0)*t, y = by0 + (by1 - by0)*t; return tqOng(`M${x},${y + 6} L${x},${G}`, 4, '#8f8a82'); }).join('')
    + tqOng(`M${bx0},${by0} L${bx1},${by1}`, 12, '#6e5232')
    + Array.from({length:12}, (_, k) => { const t = (k + .5)/12; return `<circle cx="${(bx0 + (bx1 - bx0)*t).toFixed(1)}" cy="${(by0 + (by1 - by0)*t).toFixed(1)}" r="2.6" fill="#c9cdd2"/>`; }).join('')
    + Array.from({length:6}, (_, k) => `<g class="tqmove" style="--t:9s;--d:${-k*1.5}s;--dx:${bx1 - bx0}px;--dy:${by1 - by0}px"><ellipse cx="${bx0 - 7}" cy="${by0 - 12}" rx="10" ry="8" fill="#bdb7ab" ${tqS(1.5)}/></g>`).join('');
  // thân lò bổ dọc: hai mặt cắt vỏ gạch, lòng lò ba vùng — sấy đá (trên), nung ~900 °C (giữa), vôi sống nguội dần (dưới)
  s += `<defs><clipPath id="tqk-long"><path d="M1680,472 L1702,178 L1818,178 L1840,472 Z"/></clipPath></defs>`
    + `<path d="M1646,${G} L1676,164 L1844,164 L1874,${G} Z" fill="#c9845a" ${tqS(2.6)}/><path d="M1646,${G} L1676,164 L1844,164 L1874,${G} Z" fill="url(#tqh-cat)"/>`
    + `<path d="M1680,472 L1702,178 L1818,178 L1840,472 Z" fill="#e8cfa6" ${tqS(2)}/>`;
  let long = tqR(1670, 262, 180, 92, 'url(#tqh-nung)', 0, 'class="tqglow"');
  for(let y = 186; y < 262; y += 15) for(let x = 1700 + (y % 2)*8; x < 1830; x += 19)
    long += `<ellipse cx="${(x + R()*6).toFixed(1)}" cy="${(y + R()*4).toFixed(1)}" rx="${(8 + R()*3).toFixed(1)}" ry="${(6 + R()*2).toFixed(1)}" fill="${R() < .5 ? '#bdb7ab' : '#aea89c'}" ${tqS(1.2)}/>`;
  for(let y = 276; y < 352; y += 17) for(let x = 1696 + (y % 2)*9; x < 1834; x += 21)
    long += `<ellipse cx="${(x + R()*6).toFixed(1)}" cy="${(y + R()*4).toFixed(1)}" rx="${(8 + R()*3).toFixed(1)}" ry="${(6 + R()*2).toFixed(1)}" fill="${R() < .5 ? '#ec8240' : '#f2a650'}" ${tqS(1.1)} opacity=".9"/>`;
  long += [1712, 1748, 1786, 1818].map((x, k) => `<path class="tqglow" style="animation-delay:${-k*.35}s" d="M${x - 10},350 Q${x - 6},318 ${x},300 Q${x + 6},318 ${x + 10},350 Z" fill="#fbd66a" opacity=".85"/>`).join('');
  for(let y = 362; y < 472; y += 14) for(let x = 1690 + (y % 2)*8; x < 1842; x += 18)
    long += `<ellipse cx="${(x + R()*5).toFixed(1)}" cy="${(y + R()*4).toFixed(1)}" rx="${(8 + R()*3).toFixed(1)}" ry="${(6 + R()*2).toFixed(1)}" fill="${R() < .5 ? '#f7f4ec' : '#ebe6d8'}" ${tqS(1.2)}/>`;
  long += [[1730, 0], [1780, -2.2], [1756, -3.8]].map(([x, d]) => `<g class="tqrise" style="--t:4.6s;--d:${d}s;--dy:-80px"><circle cx="${x}" cy="258" r="11" fill="#ece7dd" ${tqS(1.3)}/>${tqT(x, 261.5, 'CO₂', 8.5, 'text-anchor="middle" font-weight="bold"')}</g>`).join('');
  s += `<g clip-path="url(#tqk-long)">${long}</g>` + `<path d="M1680,472 L1702,178 L1818,178 L1840,472" fill="none" ${tqS(2)}/>`
    + `<path d="M1660,${G} L1860,${G}" ${tqS(2.4)}/>` + tqNhan(1606, 306, '~900 °C', 13);
  // sàn trên đỉnh lò, phễu nạp đá, ống khói
  s += tqR(1800, 36, 26, 118, '#e6dcc6', 2.2) + tqR(1800, 36, 26, 12, '#d9634f', 2) + tqR(1800, 66, 26, 8, '#d9634f', 1.6) + tqSmoke(1813, 22, 4)
    + tqR(1662, 152, 196, 12, '#8f8a82', 2) + `<path d="M1662,152 L1662,128 L1858,128 L1858,152 M1662,138 L1858,138" fill="none" ${tqS(1.4)}/>`
    + `<path d="M1724,152 L1702,116 L1790,116 L1770,152 Z" fill="#a97c4b" ${tqS(2)}/>`;
  // cửa tháo vôi ở đáy lò, đống vôi sống, xe rùa, xẻng
  s += `<path d="M1838,452 L1878,452 L1890,470" fill="none" ${tqS(2.6)}/>`;
  const voi = [];
  for(let k = 0; k < 24; k++){ const t = R(); voi.push([1888 + R()*84, 477 - t*t*60, 9 + R()*7]); }
  voi.sort((a, b) => a[1] - b[1]);
  s += voi.map(([x, y, r]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*.72).toFixed(1)}" fill="${R() < .5 ? '#f7f4ec' : '#ece7da'}" ${tqS(1.4)}/>`).join('')
    + tqOng(`M1950,476 L1942,400`, 3, '#a97c4b') + `<path d="M1936,404 L1948,402 L1950,388 L1938,386 Z" fill="#8f8a82" ${tqS(1.4)}/>`
    + `<circle cx="2018" cy="468" r="12" fill="#3f3a36" ${tqS(2)}/><circle cx="2018" cy="468" r="4" fill="#9a958c"/>` + tqOng(`M1976,450 L1962,436 M1996,462 L1994,${G}`, 3, '#8f8a82')
    + `<path d="M1972,436 L2028,436 L2020,460 L1984,460 Z" fill="#3f7fc0" ${tqS(2)}/>`
    + [[1986, 432], [1998, 428], [2010, 432], [2018, 430]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#f7f4ec" ${tqS(1.2)}/>`).join('')
    + tqSign(1950, 350, 'Quicklime CaO');
  // hố tôi vôi: hố xây gạch âm dưới đất, vôi tôi trắng đục sủi bọt, hơi nóng bốc lên; biển cảnh báo
  s += tqR(2040, 488, 150, 82, '#f4f1e8', 0) + tqR(2040, 480, 150, 8, '#e9e4d8', 0)
    + `<path d="M2040,488 Q2070,484 2100,488 T2160,488 T2190,488" fill="none" ${tqS(1.6)}/>`
    + `<path d="M2052,512 q20,-6 40,0 t40,0 M2070,536 q20,-6 40,0 t40,0 M2056,556 q22,-5 44,0" fill="none" stroke="#d9d4c6" stroke-width="2"/>`
    + [[2060, 0], [2088, -.5], [2116, -1.1], [2146, -.3], [2172, -.8], [2102, -1.4]].map(([x, d]) => `<circle class="tqpop" style="--d:${d}s" cx="${x}" cy="489" r="4.5" fill="#fbfaf6" ${tqS(1.2)}/>`).join('')
    + tqCat(2028, 470, 12, 112, '#c9845a') + tqCat(2190, 470, 12, 112, '#c9845a') + tqCat(2028, 570, 174, 12, '#c9845a')
    + tqSmoke(2084, 462, 3, '#f7f4ec') + tqSmoke(2150, 466, 3, '#f7f4ec')
    + `<path d="M2222,${G} L2222,404" ${tqS(3)}/><path d="M2222,362 L2242,396 L2202,396 Z" fill="#f2c230" ${tqS(2)}/>` + tqT(2222, 392, '!', 18, 'text-anchor="middle" font-weight="bold"')
    + tqR(2192, 402, 60, 16, '#fffdf5', 1.4) + tqT(2222, 414, 'LIME PIT', 9.5, 'text-anchor="middle"', '#c9483a');

  /* ---- LÒ CAO ---- */
  // ba tháp gió nóng, ống gió nóng chính chạy sang vành ống quanh bụng lò
  s += [2252, 2334, 2416].map(x => `<path d="M${x},${G} L${x},190 Q${x + 35},126 ${x + 70},190 L${x + 70},${G} Z" fill="#c4bdb0" ${tqS(2.4)}/>`
      + tqB(`M${x + 48},150 Q${x + 66},170 ${x + 70},190 L${x + 70},${G} L${x + 48},${G} Z`)
      + [250, 330, 410].map(y => `<path d="M${x},${y} L${x + 70},${y}" ${tqS(1.3)} opacity=".4"/>`).join('')
      + `<path d="M${x + 12},${G} L${x + 12},300 M${x + 22},${G} L${x + 22},300" stroke="${TQ_INK}" stroke-width="1.2" opacity=".5"/>`).join('')
    + tqOng(`M2262,250 L2640,250 Q2668,250 2678,284 L2690,330`, 12, '#a29a8e') + tqNhan(2373, 222, 'hot-blast stoves', 12.5);
  // đường dốc xe goòng (giàn thép) và xe goòng chạy lên xuống
  s += [.3, .62].map(t => { const x = 2540 + 240*t, y = 480 - 388*t; return tqOng(`M${x + 6},${y + 14} L${x + 6},${G}`, 4, '#8f8a82'); }).join('')
    + `<path d="M2540,${G} L2780,92 M2556,${G} L2796,92" fill="none" ${tqS(2.6)}/>`
    + Array.from({length:12}, (_, k) => { const t = k/12, t2 = (k + .5)/12; return `<path d="M${2540 + 240*t + 8},${480 - 388*t} L${2556 + 240*t2 + 8},${480 - 388*t2 + 26}" ${tqS(1.2)} opacity=".6"/>`; }).join('')
    + `<g class="tqskip" style="--dx:212px;--dy:-342px"><g transform="translate(2562,446) rotate(-58)">${tqR(-22, -28, 44, 26, '#6e5232', 2)}<path d="M-18,-28 L-12,-34 L4,-36 L16,-30 L20,-28 Z" fill="#4a3a2a" ${tqS(1.2)}/></g></g>`;
  // thân lò cao: vỏ thép, các đai, lỗ quan sát đỏ rực, vành ống gió, ống thoát khí trên đỉnh
  const xl = y => 2748 - (y - 128)*58/206, xr = y => 2892 + (y - 128)*58/206;
  s += `<path d="M2716,${G} L2716,404 L2690,334 L2748,128 L2768,98 L2872,98 L2892,128 L2950,334 L2924,404 L2924,${G} Z" fill="#8f8a82" ${tqS(2.6)}/>`
    + tqB(`M2870,98 L2872,98 L2892,128 L2950,334 L2924,404 L2924,${G} L2884,${G} L2884,334 L2870,128 Z`, .14)
    + [170, 215, 260, 305].map(y => `<path d="M${xl(y).toFixed(1)},${y} L${xr(y).toFixed(1)},${y}" ${tqS(1.4)} opacity=".45"/>`).join('')
    + [2770, 2820, 2870].map(x => `<path d="M${x},140 L${x},320" stroke="${TQ_INK}" stroke-width="1" opacity=".25"/>`).join('')
    + `<path d="M2780,98 L2792,70 L2848,70 L2860,98 Z" fill="#a29a8e" ${tqS(2.2)}/>` + tqOng(`M2820,70 L2820,4`, 16, '#a29a8e') + tqSmoke(2820, -12, 3, '#d9d2c4')
    + tqOng(`M2676,330 L2964,330`, 10, '#a29a8e') + [2706, 2934].map(x => tqOng(`M${x},336 L${x + (x < 2800 ? 12 : -12)},362`, 5, '#a29a8e')).join('')
    + [[2722, 366], [2918, 366], [2760, 392], [2880, 392]].map(([x, y], k) => `<circle class="tqglow" style="animation-delay:${-k*.3}s" cx="${x}" cy="${y}" r="5.5" fill="#f6a04a" ${tqS(1.4)}/>`).join('');
  // lỗ ra gang, máng gang lỏng, thùng rót trên xe goòng, tia lửa
  s += tqR(2918, 412, 14, 16, '#f39a3a', 1.6, 'class="tqglow"') + tqOng(`M2930,421 Q2980,423 3024,428`, 7, '#f39a3a', 'class="tqglow"')
    + `<path d="M3024,428 Q3040,428 3050,438" fill="none" stroke="#f6b04a" stroke-width="6" stroke-linecap="round" class="tqglow"/>`
    + `<path d="M3026,436 L3104,436 L3096,470 L3034,470 Z" fill="#5b4a3a" ${tqS(2.2)}/><ellipse cx="3065" cy="436" rx="39" ry="6" fill="#f6b04a" class="tqglow" ${tqS(1.8)}/>`
    + tqR(3020, 470, 92, 6, '#3f3a36', 1.6) + [3036, 3096].map(x => `<circle cx="${x}" cy="476" r="5.5" fill="#57514b" ${tqS(1.4)}/>`).join('')
    + [[3060, 424], [3080, 416], [3046, 418], [3092, 428], [3070, 408]].map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="3" fill="#f6d27a" class="tqspark" style="animation-delay:${k*.3}s"/>`).join('')
    + tqNhan(3112, 398, 'molten iron', 12.5);
  // lò thổi oxi luyện thép: ống thổi oxi cắm từ trên xuống, lửa và tia lửa phụt ra miệng lò
  s += tqR(3166, 360, 18, 120, '#6b6560', 2) + tqR(3338, 360, 18, 120, '#6b6560', 2) + tqR(3182, 368, 158, 14, '#8f8a82', 2)
    + `<path d="M3204,472 Q3188,420 3206,370 L3228,306 L3294,306 L3316,370 Q3334,420 3318,472 Q3261,486 3204,472 Z" fill="#7d7a74" ${tqS(2.4)}/>`
    + tqB(`M3280,306 L3294,306 L3316,370 Q3334,420 3318,472 Q3300,476 3290,477 Q3306,420 3280,306 Z`, .14) + tqR(3182, 368, 158, 14, '#8f8a82', 2)
    + `<path class="tqglow" d="M3230,306 Q3234,268 3248,280 Q3254,236 3262,272 Q3272,244 3277,282 Q3288,266 3292,306 Z" fill="#f6b04a" ${tqS(1.6)}/>`
    + `<path d="M3244,306 Q3250,286 3258,294 Q3264,276 3270,296 Q3276,288 3280,306 Z" fill="#fbe08a"/>`
    + tqR(3257, 110, 8, 186, '#c9cdd2', 1.6) + tqR(3244, 100, 34, 16, '#8f8a82', 1.6) + tqOng(`M3278,108 Q3320,108 3330,160 L3340,190`, 3, '#5f93b8')
    + Array.from({length:9}, (_, k) => `<circle cx="${3236 + R()*52}" cy="${268 + R()*28}" r="2.6" fill="#f6d27a" class="tqspark" style="animation-delay:${(k*.17).toFixed(2)}s"/>`).join('')
    + tqNhan(3330, 230, 'O₂ lance', 12.5);
  // thép thành phẩm: chồng thép chữ I nhìn từ đầu thanh
  const I = (x, y) => `<path d="M${x},${y} h24 v5 h-9 v14 h9 v5 h-24 v-5 h9 v-14 h-9 Z" fill="#8f8a82" ${tqS(1.4)}/>`;
  s += [0, 1, 2, 3].map(k => I(3380 + k*26, 456)).join('') + [0, 1, 2].map(k => I(3393 + k*26, 432)).join('') + I(3406, 408);

  /* ---- XƯỞNG ĐIỆN PHÂN NHÔM ---- */
  // tường xa có dãy cửa kính cao, vì kèo, mái tôn, cửa trời thoát khói nóng
  const mai = x => x < 4184 ? 198 - (x - 3530)*62/654 : 136 + (x - 4184)*62/630;
  s += `<path d="M3564,${G} L3564,${mai(3564).toFixed(1)} L4184,136 L4780,${mai(4780).toFixed(1)} L4780,${G} Z" fill="#e3ddd0" ${tqS(2.2)}/>`
    + Array.from({length:9}, (_, k) => `<path d="M${3688 + k*124},${mai(3688 + k*124).toFixed(1)} L${3688 + k*124},${G}" stroke="${TQ_INK}" stroke-width="1.2" opacity=".25"/>`).join('')
    + Array.from({length:16}, (_, k) => { const x = 3592 + k*72; return tqR(x, 220, 54, 46, '#cfe3e6', 1.6) + `<path d="M${x + 27},220 L${x + 27},266" ${tqS(1.1)}/>`
        + `<rect class="tq-den" style="transition-delay:${(k*.12).toFixed(2)}s" x="${x}" y="220" width="54" height="46" fill="#ffd98a"/>`; }).join('')
    + tqR(3564, 436, 1216, 44, '#cfc7b7', 1.6) + tqB(`M3564,${mai(3564).toFixed(1)} L4184,136 L4780,${mai(4780).toFixed(1)} L4780,${(mai(4780) + 26).toFixed(1)} L4184,162 L3564,${(mai(3564) + 26).toFixed(1)} Z`, .08);
  s += tqR(4120, 100, 128, 26, '#a9b9bd', 2) + [4136, 4160, 4184, 4208, 4232].map(x => `<path d="M${x},106 L${x + 12},120" ${tqS(1.4)}/>`).join('')
    + `<path d="M4108,102 L4184,90 L4260,102 Z" fill="#a9b9bd" ${tqS(2)}/>` + `<g opacity=".8">${tqSmoke(4184, 76, 3, '#efeae2')}</g>`
    + `<path d="M3528,186 L4184,124 L4818,186 L4818,198 L4184,136 L3528,198 Z" fill="#a9b9bd" ${tqS(2.2)}/>`
    + `<path d="M3564,214 L4780,214" ${tqS(2.6)}/>`
    + Array.from({length:16}, (_, k) => { const x0 = 3564 + k*76, x1 = x0 + 38, x2 = x0 + 76;
        return `<path d="M${x0},214 L${x1},${mai(x1).toFixed(1)} L${x2},214" fill="none" stroke="${TQ_INK}" stroke-width="1.4" opacity=".6"/>`; }).join('')
    + tqCat(3540, 194, 24, 286, '#d4d0c7') + tqCat(4780, 194, 24, 286, '#d4d0c7') + tqR(3564, 226, 1216, 8, '#8f8a82', 1.6);
  // quặng bôxit đỏ nâu, bao jumbo nhôm oxit trắng như bột mì
  const bx = [];
  for(let k = 0; k < 18; k++){ const t = R(); bx.push([3582 + R()*72, 477 - t*t*48, 9 + R()*7]); }
  bx.sort((a, b) => a[1] - b[1]);
  s += bx.map(([x, y, r]) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r*.72).toFixed(1)}" fill="${['#a9553a', '#94472f', '#b8664a'][Math.floor(R()*3)]}" ${tqS(1.4)}/>`).join('')
    + tqNhan(3618, 410, 'bauxite', 13)
    + `<ellipse cx="3730" cy="478" rx="70" ry="5" fill="#fbfaf5"/>`
    + [3672, 3736].map(x => `<path d="M${x},${G} L${x},400 Q${x},392 ${x + 8},392 L${x + 50},392 Q${x + 58},392 ${x + 58},400 L${x + 58},${G} Z" fill="#f4f1e8" ${tqS(2)}/>`
        + `<path d="M${x + 6},392 Q${x + 10},380 ${x + 16},392 M${x + 42},392 Q${x + 48},380 ${x + 52},392" fill="none" ${tqS(1.6)}/>`
        + tqT(x + 29, 440, 'Al₂O₃', 14, 'text-anchor="middle"') + tqB(`M${x + 44},392 L${x + 50},392 Q${x + 58},392 ${x + 58},400 L${x + 58},${G} L${x + 44},${G} Z`, .1)).join('');
  // cầu trục đang cẩu một khối cực dương mới đi thay
  s += `<g class="tqcrane">${tqR(3820, 234, 220, 20, '#e8b42a', 2)}${[3820, 4024].map(x => tqR(x, 234, 16, 20, 'url(#tqh-cat)', 0)).join('')}`
    + tqR(3906, 254, 40, 14, '#d29f1c', 1.8) + `<path d="M3926,268 L3926,284" ${tqS(1.6)}/><path d="M3920,284 Q3926,292 3932,284" fill="none" ${tqS(2)}/>`
    + tqR(3922, 286, 8, 22, '#c9cdd2', 1.4) + tqR(3904, 308, 44, 32, '#3a3633', 1.8) + '</g>';
  // bể điện phân 1 (đậy kín): vỏ thép, nắp chụp, khe đỏ rực, cần cực dương lên thanh dẫn
  s += tqR(3810, 380, 240, 100, '#6b6f73', 2.2) + tqB(`M4020,380 L4050,380 L4050,${G} L4020,${G} Z`)
    + `<path d="M3810,380 L3830,344 L4030,344 L4050,380 Z" fill="#9aa0a5" ${tqS(2)}/><path class="tqglow" d="M3816,380 L4044,380" stroke="#f39a3a" stroke-width="3"/>`
    + [3870, 3930, 3990].map(x => tqR(x - 3, 306, 6, 38, '#c9cdd2', 1.2)).join('') + tqR(3820, 296, 220, 12, '#b5683d', 2)
    + tqR(3796, 440, 14, 8, '#8f8a82', 1.4) + tqR(4050, 440, 14, 8, '#8f8a82', 1.4);
  // dòng điện nối tiếp: cực âm bể 1 → thanh dẫn → cực dương bể 2 (vạch vàng chạy)
  s += tqOng(`M4062,444 L4066,444 L4066,298 L4100,298`, 6, '#b5683d') + `<path class="tqflow" d="M4062,444 L4066,444 L4066,298 L4100,298" fill="none" stroke="#f6d27a" stroke-width="2.4"/>`;
  // bể điện phân 2 bổ đôi: vỏ thép, gạch chịu lửa, khối than cực âm ở đáy, nhôm lỏng, criolit + Al₂O₃ nóng chảy,
  // lớp vỏ cứng phủ mặt, ba khối than cực dương nhúng vào; bọt khí sủi lên quanh cực dương
  s += tqCat(4080, 352, 14, 128, '#6b6f73') + tqCat(4386, 352, 14, 128, '#6b6f73') + tqCat(4080, 466, 320, 14, '#6b6f73')
    + tqCat(4094, 360, 12, 106, '#d8b48a') + tqCat(4374, 360, 12, 106, '#d8b48a') + tqCat(4094, 452, 292, 14, '#d8b48a')
    + tqR(4106, 432, 268, 20, '#2f2c2a', 1.8) + tqR(4060, 438, 46, 8, '#8f8a82', 1.4) + tqR(4374, 438, 46, 8, '#8f8a82', 1.4)
    + tqR(4106, 414, 268, 18, '#cfd3d7', 1.6) + `<path d="M4116,419 L4200,419 M4250,421 L4330,421" stroke="#ffffff" stroke-width="2" opacity=".7"/>` + tqT(4128, 428.5, 'molten aluminum', 10.5)
    + tqR(4106, 378, 268, 36, 'url(#tqh-be)', 1.6, 'class="tqglow"')
    + `<path d="M4106,378 L4106,368 q10,-6 22,-1 q12,-6 24,0 q14,-6 26,0 q12,-5 24,0 q14,-6 26,0 q12,-6 24,0 q14,-5 26,0 q12,-6 24,0 q14,-6 26,0 q10,-5 20,0 L4374,378 Z" fill="#e9e4da" ${tqS(1.6)}/>`
    + [4126, 4210, 4294].map(x => [[-3, 0], [64, -.6], [30, -1.1]].map(([dx, d], j) =>
        `<circle class="tqrise" style="--t:1.5s;--d:${d - (x % 7)*.1}s;--dy:-22px" cx="${x + dx}" cy="${j === 2 ? 410 : 404}" r="${j === 2 ? 3.5 : 4.5}" fill="#fbe3b4" ${tqS(1)}/>`).join('')).join('')
    + [4126, 4210, 4294].map(x => tqR(x + 27, 304, 6, 40, '#c9cdd2', 1.4) + tqR(x, 340, 60, 56, '#3a3633', 2) + tqB(`M${x + 44},340 L${x + 60},340 L${x + 60},396 L${x + 44},396 Z`, .2)).join('')
    + tqR(4100, 292, 280, 12, '#b5683d', 2)
    + tqNhan(4240, 280, '+ carbon anode', 12) + tqT(4240, 446.5, '− cathode: carbon tank lining', 10.5, 'text-anchor="middle"', '#f3efe2');
  // nhôm thỏi xếp chồng, lồng lon nhôm chờ tái chế
  s += Array.from({length:4}, (_, r) => [0, 1].map(k => { const x = 4490 + k*48 + (r % 2)*10, y = 476 - r*13;
      return `<path d="M${x},${y} L${x + 44},${y} L${x + 40},${y - 12} L${x + 4},${y - 12} Z" fill="#d4d8dc" ${tqS(1.3)}/>`; }).join('')).join('');
  let lon = '';
  for(let k = 0; k < 34; k++){ const x = 4612 + R()*144, y = 388 + R()*84, a = Math.round(R()*180);
    lon += `<rect x="${(x - 10).toFixed(1)}" y="${(y - 4).toFixed(1)}" width="20" height="8" rx="3" fill="${['#d9483a', '#3f7fc0', '#5f9a4f', '#c9cdd2', '#f2c94a'][Math.floor(R()*5)]}" ${tqS(1.1)} transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  s += tqR(4602, 374, 168, 106, '#e9e4da', 0) + lon + tqR(4602, 374, 168, 106, 'url(#tqh-luoi)', 0) + tqR(4602, 374, 168, 106, 'none', 2.2)
    + [4602, 4686, 4770].map(x => `<path d="M${x},374 L${x},${G}" ${tqS(2.2)}/>`).join('')
    + tqR(4614, 340, 144, 26, '#2f8f5f', 1.8, 'rx="4"')
    + `<path d="M4628,360 L4634,348 L4640,360 Z M4630,360 L4640,360" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>`
    + tqT(4700, 358, 'RECYCLE · AL CANS', 9.5, 'text-anchor="middle"', '#ffffff');

  s += tqNangChieu(W);
  return `<svg width="${W}" height="720" viewBox="0 0 ${W} 720" overflow="visible" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
const TQ_BO = {kcn: tqBoKcn};

/* =====================  HÌNH CẮT CHUYỂN ĐỘNG  =====================
   Bảng 600×440 phủ giữa màn khi cảnh có hinhcat. Lò cao: quặng (đỏ nâu), than cốc (đen), đá vôi (xám) rơi dần từ đỉnh;
   khí CO bốc lên từ chỗ than cháy, gặp quặng thì thành CO₂ bay ra đỉnh; gió nóng thổi vào hai bên; giọt sắt nhỏ xuống
   đáy thành gang, xỉ nổi trên gang, gang chảy ra ngoài. Hạt chuyển động bằng CSS (tqfall / tqrise, style.css) với
   --t thời gian, --d độ trễ (âm để mở ra là đã đang chạy), --dy quãng đường. Mỗi vùng trong TQ_VUNG có một chú thích
   (.cz) và một vòng khoanh (.czr) mang data-z — câu thoại #vùng làm sáng đúng vùng đó (showTrip). */
const TQ_VUNG = ['nap', 'chay', 'co', 'khu', 'gang', 'voi', 'xi'];
const TQ_CAT = {
  blast: () => {
    const F = TQ_FONT;
    const T = (x, y, t, sz, b, anchor) => `<text x="${x}" y="${y}" ${F} font-size="${sz}"${b ? ' font-weight="bold"' : ''}${anchor ? ' text-anchor="' + anchor + '"' : ''} fill="${TQ_INK}">${t}</text>`;
    // chú thích: hộp 172×40 ở cột trái (x 10) hoặc phải (x 418), đường dẫn tới điểm (px, py) trong lò
    const note = (z, side, y, title, eq, px, py) => {
      const x = side === 'L' ? 10 : 418, ax = side === 'L' ? x + 172 : x;
      return `<g class="cz" data-z="${z}"><path d="M${ax},${y + 20} L${px},${py}" fill="none" ${tqS(1.5)}/><circle cx="${px}" cy="${py}" r="3.5" fill="${TQ_INK}"/>`
        + `<rect x="${x}" y="${y}" width="172" height="40" rx="5" fill="#fffdf5" ${tqS(2)}/>` + T(x + 8, y + 16, title, 12, true) + T(x + 8, y + 33, eq, 12.5) + '</g>';
    };
    const ring = (z, cy, rx, ry) => `<ellipse class="czr" data-z="${z}" cx="300" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#d9634f" stroke-width="3" stroke-dasharray="8 6"/>`;
    const anim = (t, d, dy) => `style="--t:${t}s;--d:${d}s;--dy:${dy}px"`;
    // hạt nạp liệu rơi từ đỉnh (y 62) xuống chỗ lò phình (y ~300) rồi tan: [x, loại, giây, trễ]; q quặng, c than cốc, v đá vôi
    const fall = [[262,'q',9,0],[300,'c',8,-1.5],[338,'v',10,-3],[280,'q',9.5,-4.5],[322,'c',8.5,-6],[270,'v',9,-7.2],
                  [312,'q',8,-2.4],[342,'c',9,-5.3],[290,'v',10,-8.1],[330,'q',9,-.8],[256,'c',9.5,-3.7],[305,'q',8.8,-6.9]];
    const grain = (x, k) => k === 'q' ? `<circle cx="${x}" cy="62" r="7" fill="#9b4a2f" ${tqS(1.5)}/>`
      : k === 'c' ? `<path d="M${x-7},62 L${x-2},55 L${x+6},57 L${x+7},64 L${x},69 L${x-6},67 Z" fill="#3b3025"/>`
      : `<rect x="${x-5}" y="57" width="10" height="9" rx="2" fill="#d8d2c6" ${tqS(1.5)}/>`;
    // khí bốc lên: CO từ chỗ than cháy lên tới vùng khử, CO₂ từ vùng khử ra đỉnh — [x, chữ, y đầu, quãng, giây, trễ]
    const gas = [[272,'CO',318,-150,5,0],[328,'CO',318,-150,5.5,-2],[300,'CO',318,-150,6,-3.8],[286,'CO',318,-150,5.2,-1.2],
                 [282,'CO₂',196,-140,5,-.6],[318,'CO₂',196,-140,5.5,-3.2],[300,'CO₂',196,-140,4.6,-1.9]];
    const bubble = ([x, t, y, dy, s, d]) => `<g class="tqrise" ${anim(s, d, dy)}><circle cx="${x}" cy="${y}" r="12" fill="${t === 'CO' ? '#dceff1' : '#ece7dd'}" ${tqS(1.5)}/>`
      + T(x, y + 4, t, 10, true, 'middle') + '</g>';
    // giọt sắt nhỏ từ vùng nóng chảy xuống đáy: [x, trễ]
    const drip = [[250,0],[290,-.6],[330,-1.1],[270,-1.5],[350,-.3],[310,-.9]].map(([x, d]) =>
      `<path class="tqfall" ${anim(1.8, d, 70)} d="M${x},300 Q${x+4},306 ${x},310 Q${x-4},306 ${x},300 Z" fill="#e5532d"/>`).join('');
    return `<svg viewBox="0 0 600 440" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="tqcut-hot" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="400">
        <stop offset="0" stop-color="#f1e4c6"/><stop offset=".55" stop-color="#f6c27a"/><stop offset="1" stop-color="#ef7d3c"/></linearGradient>
        <clipPath id="tqcut-in"><path d="M245,50 L355,50 L405,250 L380,320 L380,400 L220,400 L220,320 L195,250 Z"/></clipPath></defs>
      <rect x="2" y="2" width="596" height="436" rx="10" fill="#fffdf5" ${tqS(3)}/>
      ${T(14, 26, 'Blast furnace cutaway', 15, true)}
      <path d="M262,40 L248,16 L352,16 L338,40" fill="#a97c4b" ${tqS(2.5)}/>
      <path d="M231,40 L369,40 L419,250 L394,320 L394,410 L206,410 L206,320 L181,250 Z" fill="#c9845a" ${tqS(3)}/>
      <path d="M245,50 L355,50 L405,250 L380,320 L380,400 L220,400 L220,320 L195,250 Z" fill="url(#tqcut-hot)" ${tqS(2.5)}/>
      <g clip-path="url(#tqcut-in)">
        ${fall.map(([x, k, s, d]) => `<g class="tqfall" ${anim(s, d, 238)}>${grain(x, k)}</g>`).join('')}
        ${gas.map(bubble).join('')}
        ${drip}
        <path d="M220,362 Q260,356 300,362 T380,362 L380,380 L220,380 Z" fill="#d9a24a" ${tqS(2)}/>
        <rect x="220" y="380" width="160" height="22" fill="#e5532d" class="tqglow"/>
        ${T(300, 375, 'slag', 11, true, 'middle')}${T(300, 396, 'molten iron', 11, true, 'middle')}
      </g>
      <path d="M186,333 L222,333" stroke="${TQ_INK}" stroke-width="14" stroke-linecap="round"/><path d="M186,333 L222,333" stroke="#a29a8e" stroke-width="8" stroke-linecap="round"/>
      <path d="M414,333 L378,333" stroke="${TQ_INK}" stroke-width="14" stroke-linecap="round"/><path d="M414,333 L378,333" stroke="#a29a8e" stroke-width="8" stroke-linecap="round"/>
      <path d="M226,333 L262,333 M374,333 L338,333" class="tqflow" stroke="#d9634f" stroke-width="3" fill="none"/>
      <path d="M380,392 L410,392 Q418,392 418,402 L418,432" fill="none" stroke="${TQ_INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M380,392 L410,392 Q418,392 418,402 L418,432" fill="none" stroke="#f39a3a" stroke-width="5" stroke-linecap="round" class="tqglow"/>
      ${ring('nap', 66, 62, 20)}${ring('khu', 196, 88, 36)}${ring('voi', 234, 92, 26)}${ring('co', 290, 98, 24)}
      ${ring('chay', 333, 92, 16)}${ring('xi', 371, 88, 12)}${ring('gang', 391, 88, 12)}
      ${note('nap', 'R', 40, 'Top feed hopper', 'ore · coke · limestone', 338, 62)}
      ${note('khu', 'R', 150, 'Reduction zone', 'Fe₂O₃ + 3CO → 2Fe + 3CO₂', 380, 196)}
      ${note('xi', 'R', 300, 'Slag formation', 'CaO + SiO₂ → CaSiO₃', 376, 370)}
      ${note('voi', 'L', 150, 'Limestone breaks down', 'CaCO₃ → CaO + CO₂', 220, 232)}
      ${note('co', 'L', 222, 'CO gas formed', 'CO₂ + C → 2CO', 214, 288)}
      ${note('chay', 'L', 296, 'Coke burns · hot blast', 'C + O₂ → CO₂', 222, 333)}
      ${note('gang', 'L', 372, 'Molten iron at base', 'Fe + 2–5% C', 226, 391)}
    </svg>`;
  },
};
