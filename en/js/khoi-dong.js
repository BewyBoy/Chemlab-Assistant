/* =====================================================================
   KHỞI ĐỘNG — tự kiểm tra dữ liệu (mở bằng #dev), gắn kho SVG vào trang, vào menu.
   Phải là file nạp CUỐI CÙNG.
   ===================================================================== */
'use strict';

/* =====================  SELF-CHECK & BOOT  ===================== */
// ponytail: dev-time sanity check — every order must be reachable from that day's shelf
if(DEBUG){
  console.assert(DAYS.length === 31, 'DAYS phải đủ 31 ngày');
  console.assert(CUSTOMERS.length === 10, 'CUSTOMERS phải đúng 10 khách');
  console.assert(LICH.ngay.length === DAYS.length && DAYS.every(d => d.t), 'js/lich.js: cần đúng một mô tả cho mỗi ngày');
  console.assert(LICH.ngan.length === DAYS.length && DAYS.every(d => d.tn && d.tn.split(' ').length <= 3), 'js/lich.js: cần một tên ngắn (tối đa 3 tiếng) cho mỗi ngày');
  // ngày đi thực tế ghi null; ngày để trống (rest) không có bài giảng
  console.assert(BAI_GIANG.length === DAYS.length && BAI_GIANG.every((d, k) => DAYS[k].trip ? d === null : DAYS[k].rest || (d && d.length)),
    'js/bai-giang.js: cần đúng một bài giảng (ít nhất một câu) cho mỗi ngày; ngày đi thực tế ghi null');
  console.assert(LICH.sticker.length === DAYS.length && LICH.sticker.every(f => STICKERS[f] || (() => { try { return molHTML(f, 60, 50, 1).length > 50; } catch(e){ return false; } })()),
    'js/lich.js: cần đúng một sticker vẽ được cho mỗi ngày');
  DAYS.filter(d => d.trip).forEach(d => console.assert(TRIPS[d.trip], 'ngày đi thực tế trỏ tới chuyến không có: ' + d.trip));
  // bài giảng chế độ khó: ngày có thật, có câu; ngày minigame phải có bài khó riêng (day.hard) thì mới có gì mới để giảng
  Object.keys(BAI_GIANG_KHO).forEach(k => { const d = DAYS[k - 1];
    console.assert(d && !d.trip && !d.rest && BAI_GIANG_KHO[k].length && (!d.mg || d.hard), 'js/bai-giang.js: BAI_GIANG_KHO ngày ' + k + ' không dùng được'); });
  // ngày có phần thêm của chế độ khó (day.kho) thì kiểm cả bản khó (withHard, du-lieu.js) như một ngày riêng
  DAYS.flatMap((d, i) => d.kho ? [[d, i], [withHard(d), i]] : [[d, i]]).forEach(([day, i]) => {
    if(day.mg || day.trip || day.rest) return;
    const have = new Set(day.chems);          // bao đóng: pha ra được gì từ kệ của ngày đó
    for(let grew = true; grew;){ grew = false;
      for(const r of REACTIONS)
        if(Object.keys(r.rg).every(f => have.has(f)))
          Object.keys(r.pr).forEach(f => { if(!have.has(f)){ have.add(f); grew = true; } });
    }
    // bao đóng KHÔNG tính phản ứng cháy: đơn nào chỉ ra được bằng đốt thì ngày đó phải có muôi + lọ khí
    const noBurn = new Set(day.chems);
    for(let grew = true; grew;){ grew = false;
      for(const r of REACTIONS)
        if(!r.burn && Object.keys(r.rg).every(f => noBurn.has(f)))
          Object.keys(r.pr).forEach(f => { if(!noBurn.has(f)){ noBurn.add(f); grew = true; } });
    }
    day.orders.forEach(od => {
      console.assert(Number.isInteger(od.who) && od.who >= 0 && od.who < CUSTOMERS.length, 'Ngày '+(i+1)+': khách lạ '+od.who);
      console.assert(CHEMS[od.chem], 'Ngày '+(i+1)+': chất lạ '+od.chem);
      console.assert(have.has(od.chem), 'Ngày '+(i+1)+': đơn '+od.chem+' KHÔNG điều chế được!');
      const br = burnRoute(day, od);
      if(!noBurn.has(od.chem)) console.assert(day.tools.includes('burn') && day.tools.includes('gas'), 'Ngày '+(i+1)+': '+od.chem+' chỉ ra được bằng đốt — cần muôi đốt + lọ khí');
      if(CHEMS[od.chem] && CHEMS[od.chem].s === 'k') console.assert(day.tools.includes('gas'), 'Ngày '+(i+1)+': cần bình thu khí cho '+od.chem);
      if(CHEMS[od.chem] && isPrecip(od.chem) && !br) console.assert(day.tools.includes('filter'), 'Ngày '+(i+1)+': cần phễu lọc cho '+od.chem);
    });
  });
  // luật điểm (js/diem.js): lượt hoàn hảo chậm nhất vẫn 3 sao; mốc 3 sao trên mốc 2 sao
  for(let n = 1; n <= 60; n++){
    const lim = starLimits(n, n, n);
    console.assert((PTS_OK + PTS_PERFECT)*n >= lim[2] && lim[2] > lim[1], 'js/diem.js: mốc 3 sao lệch khi có '+n+' phần');
  }
  console.assert(REACTIONS.length === 521 && RX_GROUPS.length === RX_NOTES.length, 'sổ tay: số phản ứng / ghi chú nhóm lệch');
  REACTIONS.forEach((r,k) => {   // thẻ phản ứng ghép bi theo nguyên tố — phương trình nào lệch là lộ ngay
    const side = o => { const c = {}; Object.keys(o).forEach(f => { const a = atomCounts(f); Object.keys(a).forEach(e => c[e] = (c[e]||0) + a[e]*o[f]); }); return c; };
    const L = side(r.rg), R = side(r.pr);
    console.assert(Object.keys(L).concat(Object.keys(R)).every(e => L[e] === R[e]), 'Phản ứng #'+k+' chưa cân bằng: '+eqStr(r));
    Object.keys(L).forEach(e => console.assert(ATOM_STYLE[e] && ATOM[e], 'thiếu màu bi / nguyên tử khối cho '+e));
  });
  REACTIONS.forEach((r,k) => {
    Object.keys(r.rg).concat(Object.keys(r.pr)).forEach(f => console.assert(CHEMS[f], 'Phản ứng #'+k+': chất lạ '+f));
    // quy ước SGK: đốt / đun / điện phân không ghi ↓; tag chỉ ghi cho chất có mặt trong phản ứng
    console.assert(!(r.burn || r.heat || r.elec) || !eqStr(r).includes('↓'), 'Phản ứng #'+k+': ↓ chỉ dành cho kết tủa trong dung dịch — '+eqStr(r));
    Object.keys(r.tag || {}).forEach(f => console.assert(r.rg[f] || (r.cat || []).includes(f), 'Phản ứng #'+k+': tag cho chất lạ '+f));
    // nung khô: phải đun, và không chất tham gia nào là nước / dung dịch (cốc có chất lỏng thì phản ứng không bao giờ chạy)
    console.assert(!r.dry || (r.heat && Object.keys(r.rg).every(f => CHEMS[f].s === 'r' || CHEMS[f].s === 'k')), 'Phản ứng #'+k+': dry cần heat và chỉ chất rắn / khí — '+eqStr(r));
  });
  const eqOf = (rg, pr) => eqStr(REACTIONS.find(r => Object.keys(r.rg).join() === rg && Object.keys(r.pr).join() === pr));
  console.assert(eqOf('CO2,Ca(OH)2', 'CaCO3,H2O').includes('CaCO₃↓') && !eqOf('S,O2', 'SO2').includes('↑')
    && eqOf('CaCO3', 'CaO,CO2') === 'CaCO₃ —t°→ CaO + CO₂↑', 'ký hiệu ↑ / ↓ lệch quy ước SGK');
  // mô hình bi–que của minigame phân loại: đủ nguyên tử theo công thức, mỗi nguyên tử đúng số "tay" (hoá trị)
  const VAL = {H:1, O:2, Na:1, K:1, Cl:1, Ca:2, Cu:2, Fe:3, C:4};
  Object.keys(MOL_2D).forEach(f => {
    const m = MOL_2D[f], cnt = {}, arms = m.a.map(() => 0), want = atomCounts(f);
    m.a.forEach(([e]) => cnt[e] = (cnt[e]||0) + 1);
    m.b.forEach(([i, j, o]) => { arms[i] += o||1; arms[j] += o||1; });
    console.assert(Object.keys(want).length === Object.keys(cnt).length && Object.keys(want).every(e => want[e] === cnt[e]), 'MOL_2D '+f+': số nguyên tử lệch công thức');
    m.a.forEach(([e], k) => { const v = m.v && m.v[k] !== undefined ? m.v[k] : VAL[e];
      console.assert(v === undefined || arms[k] === v, 'MOL_2D '+f+': '+e+' #'+k+' có '+arms[k]+' tay, cần '+v); });
    const g = molGeom(f);                    // rút khe hở MOL_GAP xong, không hai bi nào được chồng lên nhau
    g.atoms.forEach((p, a) => g.atoms.forEach((q, b) => { if(b > a)
      console.assert(Math.hypot(p.x - q.x, p.y - q.y) >= p.r + q.r - .01, 'MOL_2D '+f+': bi #'+a+' và #'+b+' chồng nhau'); }));
  });
  DAYS.filter(d => d.mg === 'bins').forEach(d => d.items.forEach(([f]) =>
    console.assert(MOL_2D[f] || molAtoms(f).length === 1, 'minigame phân loại: thiếu mô hình bi–que cho '+f)));
  // thẻ phản ứng vẽ mọi chất theo công thức cấu tạo (molGeom): chất nào chưa có mô hình thì chỉ còn chùm bi — lộ ngay
  [...new Set(REACTIONS.flatMap(r => Object.keys(r.rg).concat(Object.keys(r.pr))))].forEach(f =>
    console.assert(MOL_2D[f] || vlModel(f, MOL_VALS), 'thẻ phản ứng: thiếu mô hình cấu tạo cho '+f));
  // tạo ion (ngày 3, chế độ khó): nguyên tố nhóm A có bóng, ion ra cấu hình khí hiếm, số chấm sau khi nhường / nhận nằm
  // trong 0–8 (Lewis vẽ tối đa 8 chấm); vẽ đủ các lớp nên tối đa 4 lớp (vòng ngoài cùng vừa khít khu vực) và lớp cuối
  // trong e.sh đúng là số electron lớp ngoài
  DAYS.filter(d => d.mg === 'bins' && d.hard).forEach(d => {
    const H = d.hard;
    console.assert(H.story && H.note && H.time > 0, 'tạo ion: thiếu lời dặn / thời gian chế độ khó');
    H.pools.forEach(([n, list]) => {
      console.assert(n <= list.length, 'tạo ion: bốc '+n+' câu từ nhóm chỉ có '+list.length);
      list.forEach(s => { const e = PT_BY[s], I = e && ptIon(e), k = e && ptOuter(e) - I.q;
        console.assert(e && ATOM_STYLE[s] && ptMain(e) && e.k !== 'g' && I.gas && k >= 0 && k <= 8, 'tạo ion: '+s+' thiếu dữ liệu / không ra ion bền');
        console.assert(e && e.sh.length <= 4 && e.sh[e.sh.length - 1] === ptOuter(e), 'tạo ion: '+s+' quá 4 lớp / lớp ngoài lệch'); });
    });
  });
  // lập công thức theo hoá trị: mô hình đáp án (và easter egg) dựng được, mỗi bóng đúng số tay theo hoá trị dùng trong
  // câu, đủ bóng theo công thức, không hai bóng nào sát tới mức sticker dính vào nhau; hoá trị tô đậm phải có trong bảng
  const vlCheck = (f, lay, vals, over) => {          // over: số tay của nút ngoại lệ (chất bí mật)
    console.assert(lay, 'hoá trị: chưa có kiểu xếp cho '+f);
    if(!lay) return;
    const arms = lay.nodes.map(() => 0), cnt = {}, want = atomCounts(f);
    lay.bonds.forEach(([p, q, o]) => { arms[p] += o; arms[q] += o; });
    (lay.free || []).forEach(([p]) => arms[p]++);
    lay.nodes.forEach((nd, k) => { cnt[nd.el] = (cnt[nd.el]||0) + 1;
      const need = over && over[k] !== undefined ? over[k] : vals[nd.el];
      console.assert(arms[k] === need, 'hoá trị '+f+': '+nd.el+' #'+k+' có '+arms[k]+' tay, cần '+need); });
    console.assert(same(cnt, want), 'hoá trị '+f+': số bóng lệch công thức');
    lay.nodes.forEach((p, s) => lay.nodes.forEach((q, t) => { if(t > s)
      console.assert(Math.hypot(p.x - q.x, p.y - q.y) >= atomR(p.el) + atomR(q.el) + 2*STICKER, 'hoá trị '+f+': bóng #'+s+' và #'+t+' quá sát'); }));
  };
  const same = (a, b) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(e => a[e] === b[e]);
  const vlAll = [];
  // sổ chất của chơi tự do = mọi câu trong pools + freeExtra (vlBook), nên kiểm tra luôn cả những chất thêm
  DAYS.filter(d => d.mg === 'valence').forEach(d => {
    d.pools.forEach(([n, list]) => console.assert(n <= list.length, 'hoá trị: bốc '+n+' câu từ nhóm chỉ có '+list.length));
    vlBook(d).forEach(q => {
      console.assert(!vlAll.some(c => same(c, atomCounts(q.f))), 'sổ chất: '+q.f+' trùng số nguyên tử với chất khác');
      vlAll.push(atomCounts(q.f));
      console.assert(Object.values(atomCounts(q.f)).reduce((s, n) => s + n, 0) <= VL_MAX, 'sổ chất: '+q.f+' cần nhiều bóng hơn bàn chứa được');
      console.assert(q.name && Object.keys(q.vals).every(e => EL_VN[e] && ATOM_STYLE[e] && (VL_VALS[e]||[]).includes(q.vals[e])), 'hoá trị: thiếu dữ liệu cho '+q.f);
      vlCheck(q.f, vlLayout(q), q.vals);
    });
    // chế độ khó (sơ đồ Lewis): đủ dữ liệu từng nguyên tố, công thức tối giản; có kim loại thì số electron kim loại nhường
    // khớp số electron phi kim cần nhận, toàn phi kim thì số electron còn thiếu chẵn (mỗi cặp dùng chung bù 2) và đủ nối
    // mọi bóng thành một cụm
    const H = d.hard;
    console.assert(H && H.story && H.note && H.time > 0, 'sơ đồ Lewis: thiếu lời dặn / thời gian chế độ khó');
    H.pools.forEach(([n, list]) => {
      console.assert(n <= list.length, 'sơ đồ Lewis: bốc '+n+' câu từ nhóm chỉ có '+list.length);
      list.forEach(([f, name]) => {
        const c = atomCounts(f), els = Object.keys(c), tot = els.reduce((s, e) => s + c[e], 0);
        console.assert(name && tot <= VL_MAX && els.every(e => LW_E[e] && EL_VN[e] && ATOM_STYLE[e]), 'sơ đồ Lewis: thiếu dữ liệu cho '+f);
        console.assert(els.length === 1 || els.reduce((g, e) => gcd(g, c[e]), 0) === 1, 'sơ đồ Lewis: '+f+' chưa tối giản');
        const give = els.filter(e => LW_METAL.includes(e)).reduce((s, e) => s + c[e]*LW_E[e], 0);
        const need = els.filter(e => !LW_METAL.includes(e)).reduce((s, e) => s + c[e]*(lwNeed(e) - LW_E[e]), 0);
        console.assert(give ? give === need : need % 2 === 0 && need >= 2*(tot - 1), 'sơ đồ Lewis: '+f+' không ghép đủ electron được');
      });
    });
  });
  // gốc: số tay mỗi X = 2·(O đôi) + (O–H) + (O neo của X đó) + (O cầu nối); chất vẽ tay (hữu cơ tới 2 C) cũng phải đúng hoá trị
  Object.keys(VL_RAD).forEach(R => { const rd = VL_RAD[R];
    if(rd.X) console.assert(2*rd.dbl + (rd.oh||0) + (rd.bridge ? rd.v/2 + 1 : rd.v) === rd.xv && VL_VALS[rd.X].includes(rd.xv), 'gốc '+R+': số tay của '+rd.X+' lệch hoá trị'); });
  const BASE = {H:1, O:2, C:4, N:3, S:6, Na:1, Ca:2};
  Object.keys(VL_MOL).forEach(f => {
    console.assert(!vlAll.some(c => same(c, atomCounts(f))) && (atomCounts(f).C || 0) <= 2, 'chất vẽ tay '+f+' trùng sổ chất hoặc quá 2 C');
    vlAll.push(atomCounts(f));
    vlCheck(f, handLayout(VL_MOL[f]), BASE, VL_MOL[f].v);
  });
  Object.keys(VL_EGG).forEach(f => {
    console.assert(!vlAll.some(c => same(c, atomCounts(f))), 'chất bí mật '+f+' trùng số nguyên tử với một chất trong sổ');
    vlAll.push(atomCounts(f));                       // hai chất bí mật cũng không được trùng nhau
    vlCheck(f, eggLayout(f), BASE, VL_EGG[f].v);
  });
  // đơn chất (chỉ khám phá): đúng số tay, không trùng chất nào; chất không tồn tại (VL_GONE) cũng không được trùng chất có thật
  Object.keys(VL_ELEM).forEach(f => {
    const el = Object.keys(atomCounts(f))[0];
    console.assert(Object.keys(atomCounts(f)).length === 1 && !vlAll.some(c => same(c, atomCounts(f))), 'đơn chất '+f+' trùng chất khác hoặc không phải một nguyên tố');
    vlAll.push(atomCounts(f));
    vlCheck(f, handLayout(VL_ELEM[f]), {[el]:VL_ELEM[f].arms});
  });
  Object.keys(VL_GONE).forEach(f => console.assert(!vlAll.some(c => same(c, atomCounts(f))), 'chất không tồn tại '+f+' lại trùng một chất có thật'));
  // xác định chất: mỗi bộ 3 lọ phải phân biệt được — hai mẫu khác nhau thì khác ít nhất một ô trong sổ ghi chép
  DAYS.filter(d => d.mg === 'identify').forEach(d => {
    const st = idStations(d);
    d.reagents.forEach(r => console.assert(TESTS[r], 'xác định chất: chưa có thuốc thử '+r+' trong TESTS'));
    d.sets.forEach(set => {
      set.forEach(f => console.assert(CHEMS[f] && (d.gas ? CHEMS[f].s === 'k' : TESTS.quy.on[f]),
        'xác định chất: '+f+' thiếu trong CHEMS, ' + (d.gas ? 'không phải chất khí' : 'chưa có dòng quỳ')));
      const sig = set.map(f => st.map(r => TESTS[r] ? testOf(r, f).t : '').join('|'));
      console.assert(new Set(sig).size === set.length, 'xác định chất: bộ '+set.join(', ')+' không phân biệt được');
    });
  });
  // chuỗi phản ứng: đáp án đi tới đích theo REACTIONS; bố cục và vùng thả (cs0–cs2) chỉ đủ cho 2–3 mũi tên
  DAYS.filter(d => d.mg === 'chain').forEach(d => d.chains.forEach(ch => {
    const tag = 'chuỗi ' + ch.start + ' → ' + ch.target;
    [ch.start, ch.target].concat(ch.ans, ch.more).forEach(f => console.assert(CHEMS[f], tag + ': chất lạ ' + f));
    console.assert(ch.ans.length >= 2 && ch.ans.length <= 3, tag + ': cần 2–3 mũi tên');
    console.assert(chainWalk(ch.start, ch.ans, ch.target), tag + ': đáp án không đi tới đích');
  }));
  // cân bằng phương trình: mỗi đề khớp đúng MỘT phản ứng, hệ số không quá BAL_BIG (đáp án vẽ đủ từng phân tử, không phải
  // ghi "n ×") và đã tối giản,
  // mỗi nhóm đủ đề để bốc
  DAYS.filter(d => d.mg === 'balance').forEach(d => d.pools.forEach(([n, list]) => {
    console.assert(list.length >= n, 'cân bằng: nhóm đề ít hơn ' + n + ' câu');
    list.forEach(s => {
      const m = balRxs(s);
      console.assert(m.length === 1, 'cân bằng: "' + s + '" khớp ' + m.length + ' phản ứng');
      if(!m.length) return;
      const k = Object.values(m[0].rg).concat(Object.values(m[0].pr));
      console.assert(Math.max(...k) <= BAL_BIG && k.reduce(gcd) === 1, 'cân bằng: hệ số của "' + s + '" quá lớn / chưa tối giản');
      // mọi chất đều vẽ được bi–que (MOL_2D hoặc mô hình ngày 4), đủ nguyên tử theo công thức, bi không chồng nhau
      Object.keys(m[0].rg).concat(Object.keys(m[0].pr)).forEach(f => {
        const g = molGeom(f), want = atomCounts(f), n = {};
        g.atoms.forEach(a => n[a.el] = (n[a.el] || 0) + 1);
        console.assert(MOL_2D[f] || vlModel(f), 'cân bằng: chưa có mô hình bi–que cho ' + f);
        console.assert(Object.keys(want).every(e => want[e] === n[e]) && g.atoms.length === Object.values(want).reduce((a, b) => a + b),
          'cân bằng: mô hình ' + f + ' lệch số nguyên tử');
        g.atoms.forEach((p, a) => g.atoms.forEach((q, b) => { if(b > a)
          console.assert(Math.hypot(p.x - q.x, p.y - q.y) >= p.r + q.r - .01, 'cân bằng: mô hình ' + f + ' có bi chồng nhau'); }));
      });
    });
  }));
  // bảng tuần hoàn: đủ 118 số hiệu (90 ô vì hai họ gộp), không trùng ô, nguyên tử khối khớp ATOM; đề sinh ra luôn có đáp
  // án, phương án không trùng nhau, ô được tô khi giải đều có thật
  console.assert(PT.length === 90 && Object.keys(PT_Z).length === 88 && PT_Z[118].s === 'Og', 'bảng tuần hoàn: lệch số hiệu');
  console.assert(new Set(PT.map(e => e.p + '-' + e.c)).size === PT.length, 'bảng tuần hoàn: hai ô trùng chỗ');
  Object.keys(ATOM).forEach(e => console.assert(PT_BY[e] && PT_BY[e].m === ATOM[e], 'bảng tuần hoàn: nguyên tử khối ' + e + ' lệch ATOM'));
  Object.keys(PT_RAD).forEach(e => console.assert(PT_BY[e] && ptMain(PT_BY[e]) && PT_BY[e].k !== 'g', 'PT_RAD: ' + e + ' không phải nhóm A / là khí hiếm'));
  // lớp electron: tổng = Z; nhóm A có số lớp = chu kì và lớp ngoài = số thứ tự nhóm (He: 2); nhóm B cũng số lớp = chu kì
  // trừ Pd (4 lớp ở chu kì 5). Độ âm điện: khí hiếm không ghi, mọi nguyên tố khác tới Z = 88 đều có
  PT.filter(e => !e.fam).forEach(e => {
    console.assert(e.sh.reduce((a, n) => a + n, 0) === e.z && e.sh.every(n => n > 0), 'lớp electron ' + e.s + ': tổng lệch Z');
    console.assert(e.sh.length === e.p || e.s === 'Pd', 'lớp electron ' + e.s + ': số lớp khác chu kì');
    if(ptMain(e) && e.z <= 88) console.assert(e.sh[e.sh.length - 1] === (e.s === 'He' ? 2 : ptOuter(e)), 'lớp electron ' + e.s + ': lớp ngoài lệch nhóm');
    console.assert(e.k === 'g' ? e.en === null : (e.en !== null) === (e.z <= 88), 'độ âm điện ' + e.s + ': thiếu / thừa');
    // cấu hình: tổng số mũ = Z, không phân lớp nào quá sức chứa (s 2, p 6, d 10, f 14), xếp theo lớp; phần viết gọn [Ar]…
    // phải là nguyên cấu hình của khí hiếm đó nằm trong cấu hình nguyên tố
    console.assert(e.cfg.reduce((a, x) => a + x[2], 0) === e.z && e.cfg.every(([n, l, k]) => l < n && k > 0 && k <= 4*l + 2)
      && e.cfg.every((x, j) => !j || e.cfg[j - 1][0] < x[0] || e.cfg[j - 1][1] < x[1]), 'cấu hình electron ' + e.s + ': sai');
    const core = PT_CORE[e.p] && PT_BY[PT_CORE[e.p]];
    if(core) console.assert(core.cfg.every(c => e.cfg.some(x => x[0] === c[0] && x[1] === c[1] && x[2] === c[2])), 'cấu hình electron ' + e.s + ': không chứa [' + core.s + ']');
  });
  console.assert(ptCfgHTML(PT_BY.O) === '1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>4</sup>' && ptCfgHTML(PT_BY.Na) === '[Ne] 3s<sup>1</sup>'
    && ptCfgHTML(PT_BY.Fe) === '[Ar] 3d<sup>6</sup> 4s<sup>2</sup>'
    && ptCfgHTML(PT_BY.Cu) === '[Ar] 3d<sup>10</sup> 4s<sup>1</sup>' && ptCfgHTML(PT_BY.Pd) === '[Kr] 4d<sup>10</sup>', 'cấu hình electron: O / Na / Fe / Cu / Pd viết sai');
  // độ âm điện lớn nhất / nhỏ nhất (enMax) đúng như lời giải: chu kì 2–5 lớn nhất ở nhóm VIIA, nhỏ nhất ở IA; nhóm A lớn nhất ở trên cùng
  [2, 3, 4, 5].forEach(p => { const L = PT.filter(x => x.en && x.p === p).sort((a, b) => b.en - a.en);
    console.assert(L[0].c === 17 && L[L.length - 1].c === 1 && L[0].en > L[1].en && L[L.length - 2].en > L[L.length - 1].en, 'độ âm điện chu kì ' + p + ': lệch quy luật'); });
  [1, 2, 13, 14, 15, 16, 17].forEach(c => { const L = PT.filter(x => x.en && x.c === c).sort((a, b) => b.en - a.en);
    console.assert(L[0].p === Math.min(...L.map(x => x.p)) && L[0].en > L[1].en, 'độ âm điện nhóm ' + PT_GROUP[c - 1] + ': lệch quy luật'); });
  DAYS.filter(d => d.mg === 'ptable').forEach(d => {
    const H = Object.assign({}, d, d.hard);
    console.assert(d.hard && d.hard.story && d.hard.note, 'bảng tuần hoàn: thiếu lời dặn chế độ khó');
    H.neutron.forEach(s => console.assert(PT_BY[s] && Number.isInteger(PT_BY[s].m), 'neutron: nguyên tử khối ' + s + ' không nguyên'));
    H.ion.forEach(s => { const e = PT_BY[s];
      console.assert(e && ptMain(e) && e.k !== 'g' && ptIon(e).gas, 'ion: ' + s + ' không ra cấu hình khí hiếm'); });
    const B = ptBonds(H);
    B.forEach(b => console.assert(b.els.length <= 2 && b.els.every(s => PT_BY[s].en)
      && Math.abs(b.d - .4) >= .05 && Math.abs(b.d - 1.7) >= .05, 'liên kết ' + b.f + ': không đủ số liệu hoặc Δχ sát ngưỡng'));
    [0, 1, 2].forEach(c => console.assert(B.some(b => b.cls === c), 'liên kết: thiếu loại ' + c));
    d.pool.forEach(s => console.assert(PT_BY[s] && typeof PT_BY[s].m === 'number', 'bảng tuần hoàn: nguyên tố lạ trong pool ' + s));
    d.mr.forEach(f => console.assert(Object.keys(atomCounts(f)).every(e => ATOM[e]), 'phân tử khối: thiếu nguyên tử khối cho ' + f));
    d.rounds.concat(H.rounds).forEach(([n, kinds]) => kinds.forEach(k => console.assert(PT_Q[k], 'bảng tuần hoàn: chưa có dạng câu ' + k)));
    for(let t = 0; t < 300; t++) ptQuiz(t % 2 ? H : d).forEach(q => {
      const tag = 'bảng tuần hoàn (' + q.kind + '): ';
      if(q.pick) console.assert(q.pick.length && q.pick.every(s => PT_BY[s]), tag + 'câu chọn ô không có đáp án');
      else {
        console.assert(q.opts.length >= 2 && q.opts[q.ans], tag + 'thiếu phương án / đáp án — ' + q.q);
        console.assert(new Set(q.opts.map(o => o.t)).size === q.opts.length, tag + 'trùng phương án — ' + q.q);
      }
      console.assert(q.why && q.show.every(s => PT_BY[s]), tag + 'thiếu lời giải / ô tô sai');
    });
  });
  // các chuyến đi thực tế (js/tham-quan.js): màn / bộ cảnh và điểm nhìn có thật, câu hỏi đủ lời khen / giải thích, người nói có trong TQ_NGUOI
  Object.values(TRIPS).forEach(t => {
    console.assert(t.man ? TQ_MAN[t.man] : TQ_BO[t.bo] && TQ_NHIN[t.bo], 'đi thực tế: chuyến trỏ tới cảnh không có: ' + (t.man || t.bo));
    console.assert(t.loi.some(sc => sc.loi.some(x => typeof x !== 'string')), 'đi thực tế: chuyến không có câu hỏi nào để chấm sao');
    const NH = (t.man ? TQ_MAN[t.man] : TQ_NHIN[t.bo]) || {};
    t.loi.forEach(sc => {
      console.assert(NH[sc.nen] && sc.ten && sc.loi.length && (!sc.hinhcat || TQ_CAT[sc.hinhcat]), 'tham quan: cảnh "' + sc.ten + '" thiếu chỗ nhìn / lời / hình cắt');
      sc.loi.forEach(x => {
        const L = tqLine(x, 0);
        console.assert(!L.v || NH[L.v], 'tham quan: ~' + L.v + ' không có trong TQ_NHIN.' + t.bo);
        if(typeof x === 'string'){
          console.assert(TQ_NGUOI[L.ai], 'tham quan: người nói lạ ' + x.slice(0, 20));
          console.assert(!L.z || (sc.hinhcat && TQ_VUNG.includes(L.z)), 'tham quan: #' + L.z + ' không có trên hình cắt của cảnh "' + sc.ten + '"'); }
        else console.assert(x.hoi && x.chon.length >= 2 && x.khen && x.giai, 'tham quan: câu hỏi thiếu phần — ' + x.hoi);
      });
    });
  });
  // chế độ khó: tính khối lượng mol từ công thức (cả dấu ngoặc)
  console.assert(molarMass('NaCl') === 58.5, 'Mr NaCl');
  console.assert(molarMass('Ca(OH)2') === 74, 'Mr Ca(OH)2');
  console.assert(molarMass('CuSO4') === 160, 'Mr CuSO4');
  console.assert(molarMass('C12H22O11') === 342, 'Mr saccarozơ');
  console.assert(molarMass('Cu(NO3)2') === 188, 'Mr Cu(NO3)2 (dấu ngoặc)');
  // chuyện riêng (!): từ tuần 2 (minDay >= 8), khách có mặt ở ngày đó, đồ upsell điều chế được, mọi nhánh nút nối hợp lệ
  if(typeof CHUYEN_RIENG !== 'undefined'){
    CHUYEN_RIENG.forEach(q => {
      const d = DAYS[q.minDay - 1];
      console.assert(q.minDay >= 8 && d && !d.mg && !d.trip && d.orders.some(od => od.who === q.who),
        'chuyện riêng ' + q.id + ': minDay ' + q.minDay + ' không hợp lệ hoặc không có khách');
      const have = d && dayHave(d);
      const checkGraph = (g, tag) => {
        console.assert(g && g.startNode && g.nodes && g.nodes[g.startNode], tag + ': thiếu startNode');
        Object.entries(g.nodes).forEach(([k, nd]) => {
          if(nd.next) console.assert(g.nodes[nd.next], tag + '·' + k + ': next lạ ' + nd.next);
          (nd.choices || []).forEach(c => console.assert(g.nodes[c.next], tag + '·' + k + ': choice.next lạ ' + c.next));
          if(nd.upsell && have) nd.upsell.chems.forEach(f =>
            console.assert(have.has(f), tag + '·' + k + ': upsell ' + f + ' không có ở ngày ' + q.minDay));
        });
      };
      checkGraph(q.visit1, 'chuyện riêng ' + q.id + ' L1');
      Object.entries(q.visit2.byBranch).forEach(([b, g]) => checkGraph(g, 'chuyện riêng ' + q.id + ' L2/' + b));
    });
  }
}
/* Dev mode lúc chạy: gõ "benben1304" để bật, nhấn Esc 3 lần liên tiếp để tắt. */
function setDev(on){
  if(DEBUG === on) return;
  DEBUG = on;
  if(G.querySelector('.calsheet')) showMap();   // đang ở lịch thì vẽ lại cho mở/khoá ngày; không đụng ca đang chơi
  else if(G.querySelector('.menu, #bplay')) showMenu();
  else if(on && lab && lab.otag && !lab.quest && lab.day && lab.day.orders && lab.day.orders[lab.oi] && typeof questOnCustomer === 'function')
    questOnCustomer(lab.day.orders[lab.oi]);
}
(function(){
  const CODE = 'benben1304';
  let typed = '', escs = 0;
  addEventListener('keydown', e => {
    if(e.key === 'Escape'){ if(DEBUG && ++escs >= 3){ escs = 0; setDev(false); } return; }
    escs = 0;                                     // phím khác chen vào thì đếm Esc lại từ đầu
    if(e.key.length !== 1 || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    typed = (typed + e.key.toLowerCase()).slice(-CODE.length);
    if(typed === CODE){ typed = ''; setDev(true); }
  });
})();
// Esc: tạm nghỉ ở mọi màn chơi — bàn thí nghiệm, minigame (nút ⏸ #bpause), đi thực tế (.tqscene._pause, tham-quan.js);
// thẻ Tạm nghỉ đang mở thì Esc là Tiếp tục. Thẻ / sổ khác đang mở thì để phím Esc của chính nó lo (đóng sổ tay…)
addEventListener('keydown', e => {
  if(e.key !== 'Escape' || e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
  const resume = G.querySelector('.pauseov:not(.under) #presume');
  if(resume){ e.preventDefault(); resume.click(); return; }
  if(G.querySelector('.overlay')) return;
  const b = G.querySelector('#bpause'), tq = G.querySelector('.tqscene');
  if(b){ e.preventDefault(); b.click(); }
  else if(tq && tq._pause){ e.preventDefault(); tq._pause(); }
});
// rời tab / tắt màn hình giữa ca: tự mở thẻ Tạm nghỉ, không thì đồng hồ khách và đồng hồ câu vẫn chạy, quay lại khách
// đã bỏ đi. Ở bàn thí nghiệm có lớp phủ khác mà đồng hồ vẫn chạy thì vẫn dừng; ở minigame lớp phủ nào cũng giữ đồng hồ
document.addEventListener('visibilitychange', () => {
  SFX.sleep(document.hidden);
  const b = document.hidden && G.querySelector('#bpause');
  if(b && ((lab && lab.timer) || !G.querySelector('.overlay'))) b.click();
});
document.body.insertAdjacentHTML('afterbegin',
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + SVG_DEFS + SVG_DEFS_3D + (typeof SVG_DEFS_MARKER !== 'undefined' ? SVG_DEFS_MARKER : '') + '</defs></svg>');
fit();
/* Mở game: (1) màn đen + logo studio BewyBoy chạy hiệu ứng rồi TỰ TẮT; chạm sớm thì tắt luôn. (2) Màn tiêu đề:
   ảnh menu nhưng chưa có nút, chỉ một dòng "Nhấn START để bắt đầu" ở dưới; chạm / bấm phím thì các nút hiện ra.
   Cú chạm ấy cũng là cú chạm đầu tiên mà trình duyệt đòi để phát tiếng (SFX.unlock). Chế độ dev (#dev) bỏ qua cả hai.
   Logo: assets/logo-mo-dau.svg (bản halftone) tự chạy hiệu ứng bằng CSS bên trong file: oval bật ra, nhân vật trồi lên
   rồi chớp mắt, xong trong ~1,8 s. File sinh từ Blender/logo/tao_logo.py --game, đừng sửa tay.
   Màn đen nằm sẵn trong index.html (hiện ngay lúc script còn tải); thiếu thì dựng lại ở đây. Màn đen đứng trống
   SPLASH_DELAY tính từ lúc mở trang rồi logo mới hiện và chạy hiệu ứng (src gắn lúc đó — xem index.html).
   Tắt khi: logo đã đứng đủ SPLASH_MS tính từ lúc nó tải xong (= lúc hiệu ứng bắt đầu) VÀ ảnh menu đã tải xong —
   trên mạng chậm, không thì logo bị cắt giữa chừng và menu hiện ra còn trống. Chờ quá SPLASH_MAX thì vẫn mở. */
const SPLASH_LOGO = '<img class="splash-mark" data-src="assets/logo-mo-dau.svg" alt="" onload="this.dataset.t=performance.now()">';
const SPLASH_DELAY = 700;    // màn đen trống bao lâu (tính từ lúc mở trang) rồi logo mới hiện
const SPLASH_MS = 2800;      // hiệu ứng logo xong lúc ~1,8 s, đứng thêm một nhịp rồi màn đen tự mờ đi
const SPLASH_MAX = 6700;     // tính từ lúc script chạy xong: mạng quá chậm thì không bắt người chơi chờ ảnh menu mãi
function hideSplash(){
  const sp = document.querySelector('.splash:not(.out)');
  if(!sp) return;
  clearTimeout(sp._t);
  sp.classList.add('out');
  setTimeout(() => sp.remove(), 650);
}
function showSplash(){
  let sp = document.querySelector('.splash');
  if(!sp){
    sp = document.createElement('div');
    sp.className = 'splash'; sp.setAttribute('aria-hidden', 'true');
    sp.innerHTML = '<div class="splash-logo">' + SPLASH_LOGO + '</div>';
    document.body.appendChild(sp);
  }
  const img = sp.querySelector('img'), art = G.querySelector('.menu-pov');
  const loaded = el => new Promise(r => { el.addEventListener('load', r, {once:true}); el.addEventListener('error', r, {once:true}); });
  const artReady = el => {
    if(!el) return Promise.resolve();
    try {
      const d = el.contentDocument;
      if(d && d.readyState === 'complete' && d.documentElement && d.documentElement.nodeName.toLowerCase() === 'svg') return Promise.resolve();
    } catch(e){}
    return loaded(el);
  };
  // logo chưa có src (chưa hết SPLASH_DELAY) thì img.complete vẫn là true — phải đợi nó thật sự tải xong
  const has = img.getAttribute('src');
  const logo = (has && img.complete ? Promise.resolve() : loaded(img))
    .then(() => new Promise(r => setTimeout(r, SPLASH_MS - (performance.now() - (+img.dataset.t || performance.now())))));
  if(!has) setTimeout(() => { if(!img.getAttribute('src')) img.src = img.dataset.src; }, Math.max(0, SPLASH_DELAY - performance.now()));
  Promise.all([logo, artReady(art)]).then(hideSplash);
  sp._t = setTimeout(hideSplash, SPLASH_MAX);
}
function titleScreen(){
  const sc = G.querySelector('.menu-main') && G.querySelector('.menu-main').closest('.scene');
  if(!sc) return;
  sc.classList.add('titlemode');
  sc.insertAdjacentHTML('beforeend', '<div class="menu-press">Click anywhere or press any key to start</div>');
  const start = e => {
    if(e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab|Escape)$/.test(e.key)) return;
    if(e.type === 'keydown' && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    e.preventDefault(); e.stopPropagation();
    if(document.querySelector('.splash:not(.out)')){ hideSplash(); return; }   // còn màn đen: chạm sớm chỉ để tắt nó
    removeEventListener('pointerdown', start, true); removeEventListener('keydown', start, true);
    // cú bấm này không được rơi xuống nút vừa hiện ra dưới ngón tay
    const eat = ev => { ev.stopPropagation(); ev.preventDefault(); };
    addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 450);
    SFX.unlock(); SFX.page();
    sc.classList.remove('titlemode');
    const pr = sc.querySelector('.menu-press'); if(pr) pr.remove();
  };
  addEventListener('pointerdown', start, true); addEventListener('keydown', start, true);
}
if(location.hash.includes('intro')){
  const sp = document.querySelector('.splash'); if(sp) sp.remove();
  preloadIntroComic().then(() => showIntroComic());
} else {
  showMenu();
  if(!DEBUG){ titleScreen(); showSplash(); }
  else { const sp = document.querySelector('.splash'); if(sp) sp.remove(); }   // dev: bỏ màn đen có sẵn trong index.html
}
// lưu sẵn game để lần sau mất mạng vẫn chơi được (sw.js). Mở thẳng file trên máy (file://) hay trong iframe không cho
// phép thì thôi, game vẫn chạy bình thường.
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
