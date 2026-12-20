// ============================================================
//  NPC DIALOGUE — Chemlab Assistant
//  Collects every line spoken by customers and Professor Hoffmann in the game.
//  Loaded first by index.html. Feel free to edit lines below and refresh to test.
//
//  Contents:
//    1. CUSTOMERS — orders, waiting, chatting, praise, complaints, leaving
//    2. PROFESSOR HOFFMANN — menu greeting, safety reminders, no-reaction hints, minigames
//    3. PROFESSOR DAY BRIEFS — briefing card shown before each shift (days 1 → 31)
//  (Chalkboard lectures at the start of each day live in js/bai-giang.js.)
//
//  Auto-filled placeholders (each section notes which ones it uses):
//    {q}    = ordered amount (e.g. 0.2 mol)
//    {name} = chemical name (e.g. table salt) — customer speech omits formulas
//             (shown on the ticket in the speech bubble corner) and strips "(…)" hints
//    {f}    = formula (e.g. NaCl) — used only in Professor's lines, never in orders
//  Text inside <b>...</b> renders bold.
//  Note: inside single-quoted strings, escape apostrophes as \'.
// ============================================================

// ======================= 1. CUSTOMERS =======================

/* ---- 5 general order templates used when a chemical has no custom USE_LINES entry ---- */
const ORDER_TPL = [
 'Could I get {q} of {name}, please?',
 'I\'d like {q} of {name}, if you don\'t mind!',
 'I need {q} of {name} right away!',
 'Word is your shop mixes the purest {name} — give me {q}, please!',
 'Today I\'m picking up {q} of {name}.'
];

/* ---- Real-world application lines: customers explain why they need the chemical ---- */
const USE_LINES = {
 'NaCl':     ['I\'m making pickling brine at home — could I get {q} of {name}?',
              'Give me {q} of {name} to gargle for a sore throat!'],
 'C12H22O11':['Could I have {q} of {name} for a batch of homemade lemonade?'],
 'NaHCO3':   ['I need {q} of {name} as leavening for a sponge cake!',
              'My stomach feels bloated — give me {q} of {name} for an antacid!'],
 'Na2CO3':   ['I\'ll take {q} of {name} — washing soda cuts right through grease!'],
 'CaO':      ['My fields are getting too acidic — give me {q} of {name} to sweeten the soil!'],
 'Ca(OH)2':  ['Could I get {q} of {name} to whitewash the barn walls?',
              'My pond water turned acidic — {q} of {name} will balance it right out!'],
 'CaCO3':    ['I need {q} of {name} — ground limestone makes great chalkboard chalk!'],
 'O2':       ['The clinic needs {q} of {name} for emergency breathing support!',
              'The koi are gasping for air — I need {q} of {name} to aerate the pond!'],
 'H2':       ['Give me {q} of {name} for the fair balloons — lighter than air!'],
 'CO2':      ['I\'m grabbing {q} of {name} to refill a fire extinguisher!',
              'Could I get {q} of {name} to carbonate some sparkling drinks?'],
 'N2':       ['I need {q} of {name} to flush chip bags so they stay crisp — totally inert!'],
 'Cl2':      ['The pool needs disinfecting — {q} of {name}, please. Careful, toxic gas!'],
 'NH3':      ['I need {q} of {name} to make nitrogen fertilizer for this season\'s crop!'],
 'NH4Cl':    ['My cornfield is starving for nitrogen — {q} of {name} for fertilizer!'],
 'HCl':      ['I need {q} of {name} to strip rust off iron before welding!'],
 'H2SO4':    ['My scooter battery ran dry — could I get {q} of {name}?'],
 'NaOH':     ['Give me {q} of {name} so I can make a fresh batch of soap!',
              'The kitchen drain is clogged solid — {q} of {name} to clear it out!'],
 'Fe':       ['I need {q} of {name} to forge a sturdy new garden hoe!'],
 'Al':       ['Give me {q} of {name} — light, tough, and perfect for cookware!'],
 'Cu':       ['We\'re rewiring the workshop — I need {q} of {name} for electrical wire!'],
 'Zn':       ['Could I get {q} of {name} to galvanize a tin roof against rust?'],
 'S':        ['I need {q} of {name} to vulcanize rubber for bike tires!'],
 'P':        ['Give me {q} of {name} for making match heads!'],
 'C':        ['Could I pick up {q} of {name} to fire up the brick oven?'],
 'CuSO4':    ['My orchard has blight — {q} of {name} to mix some fungicide!'],
 'KMnO4':    ['Could I get {q} of {name} to make a weak antiseptic wash?',
              'My fishpond needs {q} of {name} to disinfect the water!'],
 'AgNO3':    ['My shop coats mirrors and thermos flasks — I need {q} of {name}!'],
 'BaSO4':    ['I need {q} of {name} as a contrast drink for stomach X-rays at the clinic!'],
 'ZnO':      ['I need {q} of {name} for sunscreen and soothing skin ointment!'],
 'Fe2O3':    ['Give me {q} of {name} to mix rich rust-red protective paint!']
};

/* ---- 2 special lines for the Mole Day (Avogadro enthusiasts) ---- */
const SPECIAL_LINES = {
 avogadroThay: 'I need EXACTLY 0.3 mol of table salt — that\'s 1.8066×10²³ particles! If even one ion is missing, I\'ll know!',
 avogadroTro: 'We just learned Avogadro\'s number! Give me 0.1 mol of sugar — no need to count, I trust you: 6.022×10²² molecules is sweet enough!'
};

/* ---- Waiting lines ----
   Spoken when the customer's patience bar drops to ~60% and ~30%.
   Keys = index in CUSTOMERS. */
const WAIT_LINES = {
 0: [ // Grandma Rose · neighborhood baker — warm, gentle, unhurried
      'Take your time, dear. I\'m in no rush.',
      'My pie dough is still resting, so I can wait a little longer.'],
 1: [ // Farmer Ben · local farmer — hearty, patient, compares everything to farming
      'I can wait — out on the farm we wait whole weeks for rain.',
      'Do it carefully, kiddo. Rushing a batch only wastes good work.'],
 2: [ // Lily · 8th-grade student — curious, eager, loves taking notes
      'Excuse me, does this chemical go bad if you leave it out too long?',
      'Mind if I jot that down in my notebook? I\'ve got a quiz tomorrow.'],
 3: [ // Max · construction worker — practical, slightly hurried, hates waiting
      'Mind speeding it up a bit? The crew\'s waiting on me.',
      'Almost ready? I still have mortar to mix before noon.'],
 4: [ // Nurse Clara · clinic nurse — calm, caring, safety-minded
      'Stay calm — a mistake is way more dangerous than taking an extra second.',
      'Keep those goggles on, alright? Force of habit reminding everyone.'],
 5: [ // Grandpa Arthur · fishpond keeper — relaxed, wise, chatty
      'Let me tell you, my koi pond has never looked healthier than this year…',
      'Back in school I used to ace chemistry, though I\'ve forgotten half of it!'],
 6: [ // Toby · 8th-grade student — energetic, impatient, loves experiments
      'Aww, what\'s taking so long? I\'m getting hungry!',
      'Hurry up, I\'ve got soccer practice right after this!'],
 7: [ // Hannah · jeweler — detail-oriented, strict about exact amounts
      'I need the exact measurement, okay? I can spot if it\'s even slightly off.',
      'I don\'t mind waiting, just don\'t keep me waiting too long.'],
 8: [ // Mr. Owen · chemistry teacher — encouraging, likes quizzing gently
      'Go right ahead — I want to see how well you remember the lesson.',
      'No rushing. Balance the equation in your head first.'],
 9: [ // Ms. Maya · dessert café owner — cheerful, hospitable
      'No pressure at all, sweetheart. Take your time.',
      'Swing by the café after your shift — blueberry pie is on me!']
};

/* ---- Click the speech bubble: customer chats more. Cycles through these lines,
   interleaved with a rephrased order line and a fun fact (CHAT_FACT, {fact} from CHEM_FACTS).
   Keys = index in CUSTOMERS. ---- */
const CHAT_LINES = {
 0: ['My sourdough loaves sell out before nine every single morning!',
     'The brick oven gets scorching hot — I\'m fanning myself all afternoon.',
     'You\'re getting so sharp at chemistry! Stop by tomorrow for a warm cinnamon roll.'],
 1: ['The tomato crop came in great this year, all thanks to balanced fertilizer!',
     'When the soil turns acidic, I spread lime — bases neutralize acids. Covered that yet?',
     'Out in the sun all morning… sure beats weeding in the rain, though.'],
 2: ['I have a chemistry quiz tomorrow — got any tricks for balancing equations?',
     'My favorite part is watching litmus paper change color. It\'s like magic!',
     'When I grow up, I want to be a chemist just like Professor Hoffmann!'],
 3: ['The cement I pour every day starts out as roasted limestone, believe it or not.',
     'The site down the street is almost framed — slipped away for a quick supply run.',
     'Construction takes muscle, sure, but a little chemistry saves you a ton of trouble.'],
 4: ['At the clinic we sterilize every tool twice — clean hands, safe patients.',
     'Wash your hands before and after lab work. Best habit you can build!',
     'We\'ve got a packed schedule at the clinic today, so I\'ll have to head straight back.'],
 5: ['If oxygen dips in my pond, the koi rise to the surface right away.',
     'A light dusting of lime keeps the pond water crystal clear.',
     'I hooked a huge trout yesterday — maybe I\'ll bring some by next week!'],
 6: ['This is for my science club demo — wait till the whole class sees it fizz!',
     'Did you know 1 mol is 6.022 × 10²³ particles? More than every grain of sand on a beach!',
     'I wish I could apprentice at this lab after school like you do!'],
 7: ['Silver tarnishes dark after a while, so I\'m constantly polishing display trays.',
     'Gold barely reacts with anything — that\'s why a ring stays bright for decades.',
     'A couple took forever picking out wedding bands, so I ran over here on my break.'],
 8: ['I come here all the time for supplies for my eighth-grade lab demos.',
     'Remember: when balancing an equation, only change coefficients — never subscripts!',
     'Steady hands and careful math. You\'re doing remarkably well.'],
 9: ['My café\'s strawberry syrup is the talk of the whole block!',
     'Warm weather like this, sparkling lemonade sells out by lunchtime.',
     'Baking syrups and running a lab aren\'t so different: measure carefully every time!']
};
const CHAT_FACT = 'Fun fact: {fact}';

/* ---- Correct delivery praise ---- */
const PRAISE = [
 'Thank you! That\'s exactly what I needed!',
 'Spot on! Couldn\'t have asked for better!',
 'Nicely done! Thanks a bunch!',
 'Perfect — right on the mark!'
];

/* ---- Wrong delivery complaint; {r} = reason from REASON_LINES below ---- */
const COMPLAIN = [
 'Oh, that\'s not quite right! {r}',
 'Hmm, wrong batch… {r}',
 'I didn\'t order this! {r}',
 'Better double-check that: {r}'
];

/* ---- Delivery mistake reasons (plugged into {r} above; game appends '!').
   DO NOT rename keys — code selects lines by error type. ---- */
const REASON_LINES = {
 'chua-khuay':   'there\'s still undissolved solid in the beaker — stir it first',
 'trong':        'that container is completely empty',
 'vat-dung-khi': 'gases need to be delivered in a gas jar',
 'vat-dung-ran': 'solids need to be filtered onto a dish first',
 'lop-khi':      'for a gas, hand me the gas layer in the beaker',
 'lop-ran':      'I only need the solid layer — leave the liquid behind',
 'khong-co':     'I don\'t see any {name} in here',
 'lan-chat':     'it\'s contaminated with {list}',
 'nhieu-qua':    'I asked for exactly {q} — this is too much',
 'it-qua':       'I asked for exactly {q} — this is too little',
 'thieu-nuoc':   'this needs to be dissolved in water, not handed over dry'
};

/* ---- Timeout message. {ten} = customer name ---- */
const LEAVE_LINE = 'Oh no, {ten} got tired of waiting and left…';

/* ---- Individual farewell lines when a customer runs out of patience (keys = CUSTOMERS index) ---- */
const LEAVE_LINES = {
 0: 'Oh dear, look at the time — I have to get back to my oven. I\'ll stop by another day, sweetheart.',
 1: 'Sun\'s getting high and the fields won\'t wait. I\'ll swing back tomorrow, kiddo.',
 2: 'Uh-oh, first bell is about to ring! I\'ll come grab it after school!',
 3: 'The crew\'s calling me back — gotta run. I\'ll try again tomorrow!',
 4: 'The clinic just paged me. I\'ll come back when things quiet down.',
 5: 'Well, time got away from me — I have an errand to catch. See you next time!',
 6: 'Oh man, Mom\'s calling me home! You\'re way too slow today!',
 7: 'I have customers waiting at the jewelry shop. I\'ll stop by another time.',
 8: 'Almost time for third period. I\'ll come back another day.',
 9: 'My café rush is starting! I\'ll swing by once things calm down, dear!'
};

/* ---- Main order served before finishing/opening a side story (!) ---- */
const EARLY_BYE_LINES = [
 'Exactly what I needed! I\'m in a rush today, so let\'s finish our chat next time!',
 'Ah, perfect! I\'ll take this and run — we\'ll pick that story back up later.',
 'Spot on, thanks! Next time I drop by, I\'ll tell you the rest.'
];


// =================== 2. PROFESSOR HOFFMANN ===================

/* ---- Main menu speech bubble ---- */
const PROF_GREETING = 'Welcome back, assistant! Plenty of orders on the board today — let\'s open the lab!';

/* ---- Safety reminders. {f} = toxic gas formula.
   nhacThoi appends on day 1 (warning only), truSao appends from day 2 onward. ---- */
const PROF_SAFETY = {
 'kinh':      'Hold on! Always put on your <b>Goggles &amp; Gloves</b> before handling chemicals — a splash to the eye is no joke. I slipped them on for you.',
 'tu-hut':    '{f} is toxic! Whenever you work with poisonous gas, switch on the <b>Fume Hood</b> first. I turned it on for you.',
 'axit-nuoc': 'Backwards! To dilute sulfuric acid, slowly pour <b>ACID into WATER</b> — never water into acid, or it boils violently and splashes everywhere.',
 nhacThoi:    '(Just a warning today.)',
 truSao:      'Safety violation — that costs your third star this shift.'
};

/* ---- No-reaction hints. DO NOT rename keys.
   Placeholders: {fuel}, {gas}, {m}, {acid}, {sm}, {salt}, {list}, {cat} ---- */
const PROF_NO_RX = {
 'dot-sai-cho': 'COMBUSTION doesn\'t happen in a beaker: put <b>{fuel}</b> in the <b>Combustion Spoon</b>, heat it over the Spirit Lamp until it ignites, then lower it into a Gas Jar filled with <b>{gas}</b>.',
 'khong-muoi':  '{fuel} only burns when heated in {gas} — there\'s no Combustion Spoon available today.',
 'dot-den-con': '{fuel} and {gas} are together in the beaker, just unheated — click the <b>Spirit Lamp</b> to heat it until {fuel} glows and ignites.',
 'dot-dang-dun':'Heating {fuel} in {gas} — wait a moment until {fuel} turns red-hot and catches fire.',
 'dot-uot':     '{fuel} is submerged in water, so it\'ll never ignite — drag the <b>liquid layer</b> to the Sink to dry the beaker first.',
 'khong-den':   '{fuel} only burns when heated in {gas} — there\'s no Spirit Lamp available today.',
 'thieu-nhiet': 'Right ingredients, but this reaction needs <b>heat</b> — drag the <b>Spirit Lamp</b> under the beaker.',
 'sau-hidro':   '<b>{m}</b> sits below <b>H</b> in the reactivity series (K Na Mg Al Zn Fe <b>H</b> Cu Ag), so it cannot displace hydrogen from {acid}.',
 'yeu-hon':     '<b>{m}</b> is less reactive than <b>{sm}</b>, so it cannot displace {sm} from {salt}.',
 'kl-nuoc':     '<b>{list}</b> won\'t react with water at room temperature — only very reactive metals like K and Na do.',
 'khong-tan':   '<b>{list}</b> neither dissolves nor reacts with water.',
 'trao-doi':    'Two salts only exchange partners if they form a <b>precipitate</b> (or gas) — {list} just stay dissolved together.',
 'can-dac':     'This reaction requires <b>CONCENTRATED {acid}</b> — the acid in the beaker is dilute. You\'ll find concentrated {acid} on the shelf in Free Play.',
 'thieu-xt':    'Right ingredients and heat, but this reaction needs the catalyst <b>{cat}</b> — add a pinch of {cat} (catalysts aren\'t consumed).',
 'thu-dong':    '<b>{m}</b> is <b>passivated</b> in cold concentrated {acid}: a thin oxide coat blocks the reaction. You have to <b>heat</b> it to get it going.',
 'can-kho-loc': '<b>{list}</b> must be heated <b>DRY</b> — in water it only gets warm. Move the lamp aside, filter {list} onto a dish, serve or dump the filtrate, then drop the <b>filter dish</b> into a dry beaker and heat.',
 'can-kho':     '<b>{list}</b> must be heated <b>DRY</b> — in water it won\'t decompose. Empty the beaker into the Sink, add {list} to a dry beaker (no water), and heat.'
};

/* ---- In-lab reminders (bottom banner) ---- */
const PROF_LAB = {
 khiBayMat:     'The gas escaped! To capture it, attach the <b>Gas Collector</b> to the beaker <b>before</b> adding the gas-forming reagent.',
 khiBayMatNap:  'The gas escaped! Place the <b>Lid</b> on the beaker <b>before</b> reacting — that keeps the gas trapped inside.',
 thaKhay:       'To serve an order, drop the beaker (gas jar, or filter dish) onto the <b>Service Counter</b> tray in front of the customer.',
 thaLoi:        'Your first wrong delivery each shift is <b>forgiven</b> — check what the customer said, fix it, and try again. After this, a wrong delivery costs your third star.',
 hetGio:        'Time\'s up! Shop is closed',
 axitBan:       'STOP! You poured {nuoc} into <b>CONCENTRATED {acid}</b> — the water flashed to steam and sprayed acid everywhere. Shift aborted. Always pour <b>ACID slowly into WATER</b>, never the reverse.',
 axitBanTieuDe: 'Acid splash — shift halted!'
};

/* ---- Reaction Chain (day 31) and Equation Balancing minigames ---- */
const PROF_MG = {
 chuoiBatDau:    'Chain {i}/{n}: go from <b>{start}</b> to <b>{target}</b> — drag a reagent bottle onto each arrow slot.',
 chuoiSai:       'Not quite — the red slot is wrong. <b>−1 pt</b>. Try again!',
 chuoiHetDiem:   'Wrong, <b>−1 pt</b>. No points left on this chain — watch how I solve it!',
 chuoiDung:      'Correct! The whole chain clicks together.',
 chuoiDungNgay:  'Flawless — nailed it on the very first try!',
 chuoiDapAn:     'Here\'s the solution — study each link carefully!',
 canBangRutGon:  'Balanced, yes, but every coefficient is divisible by {g} — reduce to lowest terms!',
 canBangChua:    'Not balanced yet — {lech}',
 canBangHetDiem: 'Not balanced — {lech}. No points left on this one — watch me do it!',
 canBangLamMau:  'Here\'s how it balances — recount the molecules on each side!',
 canBangDatLai:  'Let me reset those molecule counts to the right ratio…'
};


// ============== 3. PROFESSOR DAY BRIEFS ==============
/* Briefing card shown before each shift. Keys = day (1 → 31).
   'N-kho' = brief when Hard Mode is enabled for day N.
   '24-cu' = archived original day 24 (reactivity series ordering minigame). */
const DAY_STORY = {
 1:
   'Welcome to my shop, assistant! I\'m Professor Hoffmann. Today you\'ll learn to mix SOLUTIONS: add a solute to the Beaker, then add water. Each tilt of a bottle pours exactly ONE SPOON — if a customer asks for 2 spoons, tilt twice. Sparingly soluble solids settle at the bottom — grab the STIRRING ROD beside the beaker and swirl until it dissolves!',
 2:
   'A MOLE is a chemist\'s "dozen": 1 mol = 6.022×10²³ particles! Yesterday\'s spoon was actually 0.1 mol — from now on, every tilt pours exactly 0.1 mol. If someone wants 0.3 mol, tilt 3 times. I\'m also lending you the Stirring Rod button to swirl the beaker quickly. Fair warning: a couple of number-obsessed regulars are stopping by today…',
 3:
   'An ATOM is the smallest unit of an element (Fe, Cu…). Atoms bond together to form MOLECULES. Molecules of one element are ELEMENTS (O₂, N₂…); molecules of two or more elements are COMPOUNDS (H₂O, CO₂…). Sort these cards into the right bins!',
 '3-kho':
   'HARD MODE: ION BUILDER! Today each prompt shows ONE atom with all its ELECTRON SHELLS: nucleus in the center, rings as shells, dots as electrons. Inner electrons are held tightly; only OUTERMOST (valence) electrons (big glowing dots, paired like a Lewis diagram) can be lost or gained. Every atom wants a stable noble-gas shell — 8 valence electrons (just 2 for the first shell, like He). METALS with 1, 2, or 3 outer electrons LOSE them all: click a dot (or drag it away) to knock it off and form a POSITIVE ION. NONMETALS with 5, 6, or 7 outer electrons GAIN enough to reach 8: click floating FREE ELECTRONS (or drag them onto the atom) to form a NEGATIVE ION. You decide whether to lose or gain — then click CHECK. 10 prompts in 150 seconds!',
 4:
   'VALENCE is how many "hands" an atom uses to hold onto others. A formula works when EVERY hand is held, none left dangling: Na has 1 hand, O has 2 → 2 Na hold 1 O to make Na₂O. Some elements have multiple valences (N goes from I to V!) — the prompt bolds the one to use. POLYATOMIC IONS (=SO₄, −NO₃…) and −OH act as single units too: the first few come pre-assembled, and from #4 onward you build them atom by atom. Drag spheres into the build zone and click CHECK. 90 seconds on the clock — move briskly! Finish early and use the bonus time for free builds.',
 '4-kho':
   'HARD MODE: LEWIS STRUCTURES! Each atom displays its VALENCE ELECTRONS as dots. Every atom wants 8 outer electrons like a noble gas (H only needs 2, like He). Two NONMETALS SHARE: drag from a lone glowing dot to a lone glowing dot on the other atom — they link into a bond line (one shared pair), a COVALENT BOND. Add more between the same pair for double or triple bonds. A METAL TRANSFERS: drag an electron dot from the metal onto the nonmetal — positive and negative ions attract to form an IONIC BOND (red dot marks the transferred electron). Only the compound name is given; figure out how many atoms you need. Click a bond to break it, or a red dot to return it. 8 prompts in 240 seconds!',
 5:
   'Yesterday you built formulas; today we combine them into CHEMICAL EQUATIONS. In a reaction, atoms are NEVER created or destroyed — old bonds break and atoms rearrange into new substances. So every element needs the exact same atom count BEFORE and AFTER the arrow. The number in front is the COEFFICIENT = molecule count. Drag the right number of molecules into the REACTION TRAY — reactants on the left, products on the right — then hit REACT. I\'ll count every atom. Remember: only change coefficients, never subscripts, and use the LOWEST whole-number ratio. 2 pts each; unbalanced loses 1 pt. Starting tomorrow, open PAUSE → BALANCING SHEET to practice that shift\'s equations!',
 6:
   'OXYGEN fuels combustion — metals and nonmetals burning in oxygen all form OXIDES. Metals: 2Mg + O₂ —Δ→ 2MgO burns blindingly bright; iron showers sparks into magnetic iron oxide, 3Fe + 2O₂ → Fe₃O₄. Nonmetals: carbon forms CO₂ gas right inside the jar — cap it to deliver; sulfur burns BLUE into pungent SO₂; phosphorus makes white P₂O₅ smoke that settles onto a dish. Copper, zinc, and aluminum burn too: black CuO, white powders for Zn and Al. Never burn inside a beaker — three steps with the COMBUSTION SPOON: fill the GAS JAR with O₂ → load the solid on the spoon and ignite over the SPIRIT LAMP → lower it swiftly into the jar. Yesterday\'s coefficients are your exact oxygen ratios: too little puts the flame out, too much leaves O₂ mixed in!',
 7:
   'End of Chapter 1! Mini-exam time: ten customers, ten substances to burn in oxygen — including SODIUM (golden flame) and POTASSIUM (violet flame). Use your balanced coefficients to measure oxygen accurately and count every mole. Breathe easy and take one order at a time — I\'m right behind the counter cheering you on.',
 8:
   'New chapter, new star: HYDROGEN — the lightest gas in the universe! Today you\'ll both MAKE it and USE it. Metal + acid → salt + H₂↑ (Zn + 2HCl → ZnCl₂ + H₂) — attach the GAS COLLECTOR BEFORE reacting, or the gas vanishes. There\'s no H₂ tank on the shelf today: to reduce an oxide, collect H₂ into a jar, pour it into a DRY beaker holding the oxide, and turn on the SPIRIT LAMP — CuO + H₂ —Δ→ Cu + H₂O (steam drifts off, pure metal remains). Dilute H₂SO₄ dissolves zinc, magnesium, and aluminum just like HCl.',
 9:
   'Today it\'s OXYGEN\'s turn — and there\'s no O₂ tank on the shelf! Heat potassium permanganate to release oxygen (2KMnO₄ —Δ→ K₂MnO₄ + MnO₂ + O₂↑); KClO₃ with a pinch of MnO₂ CATALYST does it too. Put the solid in a DRY beaker — NO water, or it won\'t decompose — attach the GAS COLLECTOR before heating, and then use that very O₂ jar to BURN sulfur, iron, and carbon!',
 10:
   'Three clear gas jars, all labels peeled off — which is HYDROGEN, which is OXYGEN, and which smothers fire? You can\'t tell by sight, so use a WOODEN SPLINT! A glowing splint REIGNITES in oxygen. A burning splint makes hydrogen ignite with a pale blue flame and a soft "pop." CO₂ (or SO₂) extinguishes the splint and turns LIMEWATER cloudy. Test every jar, watch carefully, and relabel them for me!',
 11:
   'NITROGEN makes up 78% of air, yet it\'s stubbornly inert! Force it to react with H₂ under heat: N₂ + 3H₂ ⇌ 2NH₃ — ammonia, backbone of modern fertilizer. Collect NH₃ and bubble it into acids to make AMMONIUM SALTS: "white smoke" NH₄Cl with HCl, NH₄NO₃ with HNO₃, (NH₄)₂SO₄ with H₂SO₄. Ammonium salts release pungent NH₃ again when mixed with caustic soda; hot NH₃ even reduces CuO just like hydrogen. Nitric acid HNO₃ also dissolves oxides into NITRATE salts.',
 12:
   'Meet the HALOGENS — literally "salt-formers"! Our representative today is chlorine gas Cl₂: yellow-green, toxic, fiercely reactive. Burn sodium on the spoon and lower it into a chlorine jar: 2Na + Cl₂ → 2NaCl (table salt from a poison gas — wild, right?). H₂ + Cl₂ are both gases: mix in a beaker and ignite → 2HCl. Bubble Cl₂ into limewater to make bleaching powder. Flip that Fume Hood on!',
 13:
   'Shop is closed today — FIELD TRIP! Grandma Rose invited us both over. You\'ll spot salt, sugar, lime, acid, oxygen… everything we\'ve been mixing all week, hiding right in a kitchen and garden. I\'ll quiz you along the way — answer right to earn stars!',
 14:
   'Chapter 2 skills check: metal + acid, reducing oxides with H₂, oxides + water (metal oxides → bases, nonmetal oxides → acids — check with litmus!), oxygen from potassium permanganate, and ammonia from N₂ + H₂. Ten multi-step orders, and you\'re more than ready!',
 15:
   'ACID = hydrogen + ACID ANION: −Cl (chloride), =SO₄ (sulfate), −NO₃ (nitrate). Acids react with metals → salt + H₂↑, and with basic oxides → salt + water. The salt\'s name tells you which acid you need! And remember the GOLDEN RULE: pour ACID slowly into WATER — never water into acid.',
 16:
   'Soluble BASES (alkalis) turn litmus blue; INSOLUBLE bases show gorgeous colors: sky-blue Cu(OH)₂ and rust-brown Fe(OH)₃. Want black CuO? Filter Cu(OH)₂ onto a dish, tip it into a DRY beaker, and heat over the Spirit Lamp — it decomposes right away! Blow CO₂ into limewater and it turns cloudy: alkalis react with acidic oxides too. Chemistry is a whole paintbox.',
 17:
   'The four big families of inorganic chemistry: OXIDES (element + oxygen), ACIDS (H + anion), BASES (metal + OH), and SALTS (metal + anion). Master these four baskets and everything clicks faster — drag each card into its family!',
 18:
   'ACID + BASE → SALT + WATER — NEUTRALIZATION! HCl meets NaOH and makes plain table salt NaCl. Every salt inherits its name from both parents: metal from the base, anion from the acid. Mix in exact proportions!',
 19:
   'Pour two crystal-clear solutions together — POOF! — snow-white precipitate: AgNO₃ + NaCl → AgCl↓ + NaNO₃. That\'s DOUBLE REPLACEMENT: two salts swap dance partners. Once you filter off the solid, the filtrate left in the beaker is sellable too — nothing goes to waste!',
 20:
   'ACIDS start with H and turn litmus RED. BASES carry OH and turn litmus BLUE. Neutral solutions stay PURPLE. What if two unlabeled bottles both turn red? Bring in precipitate tests: BaCl₂ turns white with =SO₄, AgNO₃ turns white with −Cl, and Na₂CO₃ fizzes with any acid. Test each mystery bottle, record the clues, and relabel them!',
 21:
   'Busy, picky crowd today — all tricky orders about acids, bases, and salts! Stay calm, read each ticket twice, and check your ratios. I\'ll be right behind you.',
 22:
   'Today we unlock the special cabinet: ALKALI METALS — sodium Na and potassium K! Soft enough to slice with a knife, light enough to float on water, and so reactive they must be STORED UNDER OIL. Drop one in water and it skitters and fizzes: 2Na + 2H₂O → 2NaOH + H₂↑. Burn them in gas jars for oxides or salts: 4Na + O₂ —Δ→ 2Na₂O, 2K + Cl₂ —Δ→ 2KCl. Attach the Gas Collector BEFORE dropping alkali metal in water, and use the Combustion Spoon — never touch them barehanded!',
 23:
   'Next up: ALKALINE EARTH METALS — magnesium Mg, calcium Ca, barium Ba — valence II, harder and calmer than alkalis. Magnesium burns like a firework: 2Mg + O₂ —Δ→ 2MgO. Quicklime plus water releases intense heat ("slaking"): CaO + H₂O → Ca(OH)₂. Barium hydroxide Ba(OH)₂ is a strong base: with sulfuric acid it drops snow-white BaSO₄↓. Remember to FILTER every precipitate onto a dish!',
 24:
   'Today we hang up the PERIODIC TABLE — the master map of every element! Each tile shows ATOMIC NUMBER Z (= protons = electrons), SYMBOL, and ATOMIC MASS. Each ROW is a PERIOD (= number of electron shells). Each COLUMN is a GROUP (main-group A elements share the same valence electron count). Color codes metals, nonmetals, and noble gases. Atomic size? Shrinks left→right across a period, grows top→bottom down a group. Click any tile to inspect it with the MAGNIFIER. 12 rapid-fire questions — let the table guide you!',
 '24-kho':
   'HARD MODE! No magnifier today — every stat sits right on the tile (check the enlarged Aluminum legend; on small screens tap a tile to zoom). The purple number is ELECTRONEGATIVITY χ — how strongly an atom pulls bonding electrons: rises left→right across a period, drops top→bottom down a group (ignoring noble gases). The bottom line is ELECTRON CONFIGURATION, like O: 1s² 2s² 2p⁴ (shell, subshell, electron count). From period 3 onward, [Ne] abbreviates the noble-gas core, so Na is [Ne] 3s¹. Atomic mass ≈ protons + neutrons. And electronegativity difference Δχ predicts bond type: ≥ 1.7 is IONIC, 0.4–1.69 is POLAR COVALENT, < 0.4 is NONPOLAR COVALENT. Look closely before answering!',
 '24-cu':
   'The town blacksmith needs armor — which metals stand tough and which corrode fast? "K-Na-Mg-Al-Zn-Fe-Cu-Ag" — the reactivity series! Higher metals displace lower metals from salt solutions. Order them from MOST REACTIVE to LEAST.',
 25:
   'ALUMINUM is light, strong, and everywhere — from saucepans to airplanes! Valence III makes equations a little tricky: 2Al + 6HCl → 2AlCl₃ + 3H₂. It sits above iron and copper, so it displaces both from salts. Alkalis drop fluffy white gelatinous Al(OH)₃ (heat it to get Al₂O₃). Best twist of all: both Al and Al(OH)₃ DISSOLVE IN CAUSTIC SODA — 2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑ (iron won\'t!). Attach the Gas Collector before dropping aluminum into caustic soda!',
 26:
   'IRON wears two faces: with HCl it stops at valence II (FeCl₂), yet burning in chlorine pushes it straight to valence III (FeCl₃, reddish-brown smoke)! In oxygen it yields Fe₃O₄. One metal, three personalities — that\'s iron.',
 27:
   'Second FIELD TRIP: the Industrial District! Engineer Marcus will walk us through a lime kiln, a blast furnace, and an aluminum smelter — the exact same reactions we run in our beaker, scaled up to thousands of tons a day. Tickets are on me. Pay close attention — pop quiz along the tour!',
 28:
   'Graduation day! The whole town turned out to cheer you on. Every shelf is open, every tool is ready. Show us everything you\'ve learned — and earn the title of CHEMLAB ASSISTANT! (Rumor has it three secret advanced days unlock after the festival…)',
 29:
   'Welcome to the Advanced Lab! Behold the ELECTROLYSIS rig — drag both electrodes into the Beaker. Electricity splits water into 2H₂↑ (cathode, collectible) + O₂↑ (anode, escapes). With CuCl₂, copper plates the cathode and chlorine bubbles at the anode! With CuSO₄ you\'re left with H₂SO₄; with brine and a membrane you get caustic soda NaOH! Order matters: electrolysis consumes ALL dissolved solute first, then water — and pure water barely conducts, stopping after at most 0.1 mol. Measure your solute carefully!',
 30:
   'Potassium permanganate KMnO₄ is a powerhouse oxidizer! To make OXYGEN, heat DRY crystals on high: 2KMnO₄ —Δ→ K₂MnO₄ + MnO₂ + O₂↑. Dissolve and filter the residue to recover black MnO₂ — reuse it to catalyze KClO₃ for even more oxygen! Fill jars to burn copper, magnesium, iron, and sulfur on the spoon; then dissolve black CuO in H₂SO₄ for a brilliant blue solution.',
 31:
   'The final gauntlet! Only the START and TARGET chemicals are shown — every middle step is hidden. Drag reagent bottles from the tray onto each arrow slot. When you fill them all, I\'ll grade the chain: get every link right to reveal the whole path; miss one and you lose a point! All 31 days come down to this. Ready, assistant?'
};
