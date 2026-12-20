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

/* ---- FIELD TRIP 1: everyday chemistry at home (Day 13) — only uses substances learned on Days 1–12 ---- */
const THUC_TE_NHA = [
  {nen:'cong', ten:"Grandma Rose's House", loi:[
    ':) Today the lab is closed! We\'re visiting *Grandma Rose* — she\'s been inviting us over for ages.',
    '@ba :) Come on in, come on in! I hear you two mix chemicals all day. Tell me, do I have any chemicals in my house?',
    ':) Plenty, Grandma! Salt, sugar, lime, vinegar, even the air we breathe — everything around us is *matter*. Today my assistant will spot the very substances we\'ve worked with all week.',
  ]},
  {nen:'giavi', ten:'The Kitchen', loi:[
    '@ba This is my kitchen. This jar holds *table salt*, and that one holds *sugar*.',
    'Table salt is *NaCl*. It preserves fish and meat; a mild saltwater rinse even helps disinfect your mouth. || table salt = NaCl',
    'Sucrose dissolves in water to form a sugar *solution* — just like the very first day in our lab. || sugar = C₁₂H₂₂O₁₁',
    {hoi:'Grandma is dissolving sugar for sweet tea. Which method makes sugar *dissolve fastest*?',
     chon:['Heat it and stir well', 'Let it sit for a long time', 'Add way more sugar'],
     khen:':) Spot on! Heating and stirring bring sugar crystals into contact with more water, so they dissolve much faster.',
     giai:'Not quite. Heating and stirring dissolve sugar fastest because the crystals meet far more water molecules.'},
    '~ga @ba And look at this gas stove — such a bright blue flame!',
    'Gas *burns* by combining with *oxygen* in the air. A blue flame means plenty of oxygen; a yellow, smoky flame means *not enough oxygen*.',
    ':( Since fire needs oxygen, the way to put it out is to *cut off the oxygen*.',
    {hoi:'A pan of cooking oil catches fire. What should you do *first*?',
     chon:['Cover it tightly with a lid to cut off oxygen', 'Splash a scoop of water on it', 'Fan it hard to blow it out'],
     khen:':) Exactly! Covering the pan starves the flame of oxygen so it dies right away. Remember to turn off the stove too.',
     giai:'Never do that! Water makes burning oil splatter everywhere, and fanning adds more oxygen. Cover it tightly with a lid to cut off oxygen.'},
    '~dao @ba I left this iron knife wet overnight, and by morning it was spotted with brown rust.',
    'When iron meets *oxygen* and *moisture*, it rusts — rust is *iron oxide*. Wash, dry thoroughly, and wipe a little oil on it to keep it sharp. || iron + oxygen + water → rust',
  ]},
  {nen:'taybon', ten:'The Laundry Corner', loi:[
    '@ba I never touch this toilet cleaner without wearing gloves.',
    ':( Smart move, Grandma! Many toilet cleaners contain *hydrochloric acid*, HCl — great at removing stains, but it *burns skin* and *corrodes metal*. || HCl ; acids turn litmus paper red',
    {hoi:'Why shouldn\'t you let HCl toilet cleaner touch an iron faucet?',
     chon:['Acid corrodes iron and releases hydrogen gas', 'It will make the faucet too shiny', 'HCl makes the iron heavier'],
     khen:':) Nicely done! Just like in the lab: Fe + 2HCl → FeCl₂ + H₂↑ — the iron slowly eats away.',
     giai:'Not quite. Iron reacts with hydrochloric acid, corroding the metal and releasing hydrogen gas: Fe + 2HCl → FeCl₂ + H₂↑.'},
    '~epsom @ba And I soak my tired feet in warm water with these *Epsom salts*.',
    'Epsom salt is *magnesium sulfate*, MgSO₄ — the exact jar you stirred into water on Day 1! || Epsom salt = MgSO₄',
  ]},
  {nen:'vuon', ten:'The Backyard Garden', loi:[
    '@ba Let\'s step outside! My soil is too acidic and the veggies look stunted, so I sprinkle *garden lime*.',
    'Acidic soil contains *acids*. Lime is a *base*: when a base meets an acid, it *neutralizes* it — making the soil milder so plants thrive. || acidic soil (acid) + lime (base) → neutralized',
    {hoi:'Grandma sprinkles lime on acidic soil. How does the lime help?',
     chon:['Lime is a base, so it neutralizes excess acid in the soil', 'Lime is an acid that makes soil even sourer', 'It only turns the soil white for looks'],
     khen:':) Exactly! Bases neutralize acids — a reaction you\'ll see plenty more of in later chapters.',
     giai:'Not quite. Lime is a base, so it neutralizes the excess acid making the soil sour.'},
    ':( Remember: *quicklime* CaO releases *a ton of heat* when it touches water and can cause burns. Always wear gloves and stand back when slaking it. || CaO + H₂O → Ca(OH)₂',
    '~chanh @ba These lemons are so sour they make you pucker right up!',
    'A sour taste is a classic sign of an *acid*. Put a drop of lemon juice on litmus paper and see for yourself.',
    {hoi:'If you drop lemon juice onto purple litmus paper, what color does it turn?',
     chon:['Red', 'Blue', 'Stays purple'],
     khen:':) Right! Lemon juice is acidic, so litmus turns red. Soapy water is a base, so it turns litmus blue.',
     giai:'Not quite. Lemon juice contains acid, which turns litmus paper RED (bases turn it blue).'},
    '~bong @ba When I was young, fairs sold balloons filled with gas — let go and they zoomed right into the sky.',
    'Those floated because of *hydrogen* — the lightest gas of all. But hydrogen mixed with air *explodes* near a flame, so today balloons safely use *helium* instead.',
    {hoi:'Why is a hydrogen-filled balloon *dangerous* near open fire?',
     chon:['Hydrogen is flammable and explodes when mixed with air near fire', 'Hydrogen is too heavy and makes it sink', 'Hydrogen makes the balloon change color'],
     khen:':) Spot on! Just like in our lab: 2H₂ + O₂ —heat→ 2H₂O — and premixed with oxygen, it ignites with a loud bang.',
     giai:'Not quite. Hydrogen burns easily; mixed with oxygen in the air, a single spark sets off an explosion.'},
  ]},
  {nen:'chieuve', chieu:true, ten:'Heading Home', loi:[
    ':) See how it works? Salt, sugar, stove gas, rust, acid, lime, hydrogen — everyday life is full of chemistry.',
    'Knowing chemistry means *using things right* and *staying safe*: cover a grease fire, wear gloves with acids, and respect quicklime.',
    '@ba :) Take some fresh bread home with you two! Come visit again soon.',
    ':) Thank you, Grandma! Back to the lab — tomorrow\'s customers are waiting.',
  ]},
];

/* ---- FIELD TRIP 2: chemical industrial park (Day 27) ---- */
const THAM_QUAN = [
  {nen:'cong', ten:'Industrial Park Gate', loi:[
    '~toan :) Here we are! Welcome to the *industrial park*. The reactions we run in a beaker happen here by the *thousands of tons* every single day.',
    'Today we\'ll visit three plants, each making a key substance: *quicklime*, *iron & steel*, and *aluminum*. || Lime kiln → CaO ; Blast furnace → Fe ; Electrolysis → Al',
    '~mu :( Safety rules here are even stricter than in our lab: wear a *hard hat*, stay inside the yellow lines, and never touch anything hot.',
    '~cong @minh :) Welcome, Professor, and welcome, junior chemist! I\'m *Engineer Max*. I\'ll be your guide today.',
    '@minh Metals rarely sit pure in the ground. They hide inside *ores* as oxides or salts. Our job is to *separate the metal from its compound*.',
  ]},
  {nen:'lovoi', ten:'Plant 1 · Lime Kiln', loi:[
    '@minh This is a *vertical lime kiln*. A conveyor dumps limestone into the top while coal burns in the middle, heating it to about *900 °C*.',
    '~nung At that temperature, limestone undergoes *thermal decomposition*: one compound splits into two new substances. || CaCO₃ —heat→ CaO + CO₂',
    '~dayvoi @minh Solid quicklime CaO comes out the bottom. Carbon dioxide CO₂ rises out the stack — modern kilns *capture* much of it to protect the environment.',
    '~hovoi :( When quicklime hits water, it releases *massive heat* — hot enough to boil the water furiously! That\'s *slaking*. || CaO + H₂O → Ca(OH)₂',
    'Slaked lime Ca(OH)₂ goes into mortar, neutralizes acidic soil, and treats wastewater. One kiln supplies an entire construction site!',
    {hoi:'What happens when quicklime CaO meets water?', nhin:'hovoi',
     chon:['Releases intense heat and forms slaked lime Ca(OH)₂', 'Turns freezing cold', 'Nothing happens at all'],
     khen:':) Right! Slaking releases so much heat it boils the water — be careful not to get burned.',
     giai:'Not quite. CaO reacts vigorously with water, releasing intense heat to form slaked lime Ca(OH)₂.'},
    {hoi:'In a lime kiln, which substance is collected from the *bottom*?', nhin:'lovoi',
     chon:['CaO — quicklime', 'CaCO₃ — limestone', 'CO₂ — carbon dioxide'],
     khen:':) Correct! Solid CaO stays at the bottom while CO₂ escapes upward as a gas.',
     giai:'Not quite. CaCO₃ is what goes IN. After heating, solid CaO settles at the bottom and gaseous CO₂ rises out the chimney.'},
  ]},
  {nen:'locao', ten:'Plant 2 · Blast Furnace', loi:[
    '@minh Next up is the *blast furnace* — as tall as a ten-story building! Skip cars climb to the top and dump in *iron ore*, *coke*, and *limestone*. || iron ore Fe₂O₃ ; coke C ; limestone CaCO₃',
    '~gionong @minh Those tall round towers on the left are *hot-blast stoves*: they superheat air and blow it into the bottom of the furnace.',
  ]},
  // hinhcat: animated cutaway overlay centered on screen (TQ_CAT); #zone prefix highlights that zone & its callout
  {nen:'locao', hinhcat:'blast', ten:'Plant 2 · Inside the Blast Furnace', loi:[
    '#nap @minh Here\'s a *cutaway view*. Ore, coke, and limestone drop from the top and *move downward*; hot gases *rush upward*. Wherever they meet, reactions happen.',
    '#chay @minh Near the base, pipes blast in *hot air*. Coke burns fiercely here — temperatures soar close to *2000 °C*.',
    '#co As CO₂ rises through glowing red coke above, it gets converted into *carbon monoxide* CO.',
    '#khu :) Here\'s the real star: CO steals oxygen from the iron ore, freeing metallic iron! CO is the *reducing agent* — watch it rise right into the falling ore.',
    '#gang @minh Molten iron dissolves a little carbon and *drips* to the bottom as *pig iron*, containing about *2–5% carbon*.',
    '#voi What about limestone? The intense heat decomposes it into quicklime CaO and CO₂ — just like the lime kiln we saw earlier.',
    '#xi Then CaO combines with sandy impurities in the ore to form *slag*. Slag is lighter, so it *floats on top of the molten iron* and is tapped off separately.',
  ]},
  {nen:'thep', ten:'Plant 2 · Iron & Steel', loi:[
    '~gang @minh Liquid pig iron pours out the bottom into ladle cars. It\'s hard, but *brittle* — a sharp blow can crack it.',
    '~thep @minh To make *steel*, we blow oxygen into molten iron to burn off extra carbon until *less than 2%* remains. Steel is strong and tough — used for beams, rails, and bridges.',
    {hoi:'Inside the blast furnace, which substance *directly removes oxygen* from Fe₂O₃ to produce iron?', nhin:'locao',
     chon:['CO gas', 'O₂ gas', 'Limestone CaCO₃'],
     khen:':) Spot on! CO pulls oxygen away from Fe₂O₃ and turns into CO₂.',
     giai:'Not quite. O₂ burns the coke and limestone helps form slag. The gas that strips oxygen from iron ore is CO.'},
  ]},
  {nen:'dienphan', ten:'Plant 3 · Aluminum Electrolysis', loi:[
    '@minh Aluminum is *far more reactive* than iron — neither coke nor CO can pull oxygen from aluminum oxide. Here, we need *electricity*.',
    '~bauxit @minh Our raw material is *bauxite* ore, refined into pure aluminum oxide, Al₂O₃ — white as flour. || bauxite → Al₂O₃',
    '~be Pure Al₂O₃ melts above *2000 °C*, which wastes a fortune in energy! We mix in *cryolite* so it melts below *1000 °C*.',
    'Then a massive electric current passes through the molten mix. That\'s *molten-salt electrolysis*. || 2Al₂O₃ —electrolysis, cryolite→ 4Al + 3O₂',
    '~cucduong @minh Liquid aluminum pools at the *cathode (−)* lining the tank floor. Oxygen forms at the *carbon anodes (+)*, slowly burning them away — so we replace them every few weeks. || anode: C + O₂ —heat→ CO₂',
    '~lon :) Because it takes so much electricity, *recycling aluminum cans* saves roughly *95%* of the energy! Always toss cans in the recycling bin.',
    {hoi:'Why does *recycling* aluminum cans save so much energy?', nhin:'lon',
     chon:['It skips electrolyzing Al₂O₃ — the most power-hungry step', 'Cans magically turn into new aluminum', 'Recycled aluminum is lighter'],
     khen:':) Exactly! Cans are already pure metal, so we just melt them down — no electricity needed to strip off oxygen.',
     giai:'Not quite. Cans are already metal, so they only need melting down — skipping Al₂O₃ electrolysis, the step that uses the most power.'},
    {hoi:'Why *can\'t* we extract aluminum using CO gas like we do for iron?', nhin:'be',
     chon:['Aluminum is so reactive that CO cannot remove oxygen from Al₂O₃', 'Aluminum is too light and floats away', 'CO gas costs more than electricity'],
     khen:':) Brilliant! The more reactive a metal is, the tighter it grips oxygen — only electricity can break that bond.',
     giai:'Not quite. Aluminum is very reactive and clings tightly to oxygen; CO can\'t reduce Al₂O₃, so we have to use electricity.'},
  ]},
  {nen:'chieuve', chieu:true, ten:'On the Way Back', loi:[
    ':) What a day! Notice how all three plants run the exact same chemistry we know — just scaled up to be *enormous*.',
    'Three ways to extract substances: *thermal decomposition* of limestone, *reduction* of iron ore with CO, and *electrolysis* of molten aluminum oxide. || thermal decomp. → CaO ; CO reduction → Fe ; electrolysis → Al',
    'The *more reactive* a metal is, the harder it is to free from its compound — so it takes a stronger method.',
    '@minh :) Thanks for visiting! Become a chemical engineer someday and come work with us!',
    ':) Back to the lab now — plenty of customers will be waiting tomorrow!',
  ]},
];

/* ---- speakers: professor (default), Engineer Max (HD_CHARS[4]), Grandma Rose (customer 0, classic outfit) ---- */
const TQ_NGUOI = {prof:{ten:'Prof. Hoffmann', ben:'R', svg:() => profSVG('neutral')},
                  minh:{ten:'Engineer Max', ben:'L', svg:() => custSVG(3, 'neutral', 0)},
                  ba:{ten:'Grandma Rose', ben:'L', svg:() => custSVG(0, 'neutral', 0)}};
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
    <button class="btn vnskip">Back to Map ${ico('next')}</button></div>`;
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
      if(dayI != null) showResult(dayI, {total:nQ, correct, label:'Correct answers'});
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
    ov.innerHTML = `<div class="pausecard"><h2>Paused</h2>
      <div class="pausetitle">${dayI != null ? 'Day ' + (dayI + 1) + ' · ' + DAYS[dayI].t : 'Field Trip'}</div>
      <div class="pauserow">${pauseBtn('presume', 'play', 'Resume', ' main')}${pauseBtn('prestart', 'retry', 'Retry')}${pauseBtn('pmap', 'map', 'Back to Map')}</div>
      <div class="pausevol">${volSliders()}</div></div>`;
    G.appendChild(ov);
    bindVolSliders(ov);
    ov.querySelector('#presume').onclick = () => closeOv(ov);
    ov.querySelector('#prestart').onclick = () => go(() => showTrip(key, dayI));
    ov.querySelector('#pmap').onclick = () => go(showMap);
  };
}
