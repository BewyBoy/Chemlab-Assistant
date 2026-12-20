/* =====================================================================
   LECTURES — Professor Hoffmann's visual-novel chalkboard lessons.
   Shown the FIRST time the player opens each day, before the shift starts.
   Editing the text here is all you need — no other file needs changes.

   Formatting guide:
     • Each day is an array [ ... ] of dialogue lines, in order from Day 1 to Day 31.
       Click or press Space to advance. Try to keep lines under ~200 characters.
     • *word*           → bold highlighter accent (for key terms).
     • Leading :)       → smiling professor;  leading :(  → serious (safety warning);
       no prefix        → neutral expression.
     • Append  || ...   → text after || is written on the CHALKBOARD and stays visible
       until a later line replaces it. Separate chalkboard lines with a semicolon  ;
     • Escape single quotes inside strings with \'.
     • Do not add or remove days: the game expects exactly 31 entries (Day 13 & 27 are null).
     • BAI_GIANG_KHO (bottom): Hard Mode lectures for days that introduce new Hard Mode
       concepts (grams/mL/L measuring, ions, Lewis structures, full periodic table).
   ===================================================================== */
'use strict';

const BAI_GIANG = [
  // 1 · First Day at the Shop
  [
    ':) Welcome! Before we open the doors, let\'s run through a quick lesson. Short and sweet, I promise.',
    'Today we mix *solutions*. A solution is a *homogeneous* mixture of a *solute* and a *solvent*. || solution = solute + solvent',
    'Water is the most familiar solvent. Table salt and sugar are solutes: once dissolved, you can\'t see the grains anymore.',
    'Each solid dissolves differently — that\'s *solubility*. Slow-dissolving solids settle on the bottom unless you stir.',
    '*Stirring*, *heating*, or *crushing* a solid helps it dissolve faster by exposing more particles to the water. || stir ; heat ; crush',
    'In this shop, each bottle tilt pours exactly *one spoon*. Tilt as many times as the order asks for. || 1 tilt = 1 spoon',
    ':) That\'s all! Let\'s see what our first customer needs.',
  ],
  // 2 · The Mole Concept
  [
    'Atoms and molecules are far too tiny to count one by one. So chemists count in *moles*.',
    '1 mol contains *6.022 × 10²³* particles. That enormous count is *Avogadro\'s number*. || 1 mol = 6.022 × 10²³ particles',
    'Just like "1 dozen" means 12 items: 1 mol of sugar holds 6.022 × 10²³ sugar molecules, and 1 mol of water holds the exact same count.',
    'The mass of 1 mol is its *molar mass* M, in g/mol. For example, M(NaCl) = 23 + 35.5 = 58.5 g/mol. || M(NaCl) = 58.5 g/mol',
    'To convert mass into moles, divide by M: 5.85 g of table salt is exactly 0.1 mol. || n = m / M',
    ':) Yesterday\'s spoon was actually 0.1 mol — from now on, each tilt pours exactly 0.1 mol. Just count along!',
  ],
  // 3 · Atoms vs. Molecules
  [
    'An *atom* is an incredibly tiny, electrically neutral particle made of a positive *nucleus* and a negative *electron cloud*.',
    'The nucleus holds positive *protons* and neutral *neutrons*. Protons equal electrons, so the atom stays neutral. || protons = electrons',
    'Atoms with the same proton count belong to the same *element*, each with its own symbol: Fe for iron, Cu for copper, O for oxygen.',
    'Atoms bond together into *molecules*, the smallest representative unit of a substance. Oxygen gas is two O atoms: O₂.',
    '*Elements* consist of one kind of atom (O₂, N₂, Fe…). *Compounds* combine two or more elements (H₂O, CO₂…). || element: O₂, N₂, Fe ; compound: H₂O, CO₂',
    'In metals like iron and copper, atoms pack tightly together, so a single *atom* represents the substance.',
  ],
  // 4 · Valence
  [
    '*Valence* tells us how many bonds an atom forms when linking with other atoms.',
    'We use hydrogen as our benchmark: H has valence I, and O always has valence II. Valence is written in Roman numerals. || H: I ; O: II',
    ':) *Valence rule*: in a compound AₓBᵧ, A\'s valence times x equals B\'s valence times y. || a · x = b · y',
    'For aluminum (III) and oxygen (II): III · x = II · y, so x = 2 and y = 3, giving Al₂O₃. || III · 2 = II · 3 → Al₂O₃',
    '*Polyatomic ions* have fixed valences too: −OH (I), −NO₃ (I), =SO₄ (II), =CO₃ (II), ≡PO₄ (III).',
    'Some elements have multiple valences: Fe is II or III, S is II, IV, or VI, and N spans I to V. Always check which one the prompt uses!',
  ],
  // 5 · Balancing Chemical Equations
  [
    'A *chemical reaction* transforms substances into new ones. Starting materials are *reactants*; new ones are *products*.',
    'Only the *bonds* between atoms rearrange. The number of atoms of each element stays completely unchanged.',
    'Therefore, total reactant mass equals total product mass: the *law of conservation of mass*. || m(reactants) = m(products)',
    'A *chemical equation* pairs formulas with *coefficients* in front. Hydrogen burning in oxygen: || 2H₂ + O₂ → 2H₂O',
    ':( Balancing means adding *coefficients* until both sides match. *Never change subscripts*: H₂O must stay H₂O!',
    ':) Tip: balance rarer elements first, save H and O for last, and always reduce to the *smallest* whole-number ratio.',
  ],
  // 6 · Oxygen with Metals & Nonmetals
  [
    '*Oxygen* is colorless, odorless, slightly soluble in water, and slightly denser than air. It makes up about 21% of air.',
    'Oxygen *supports combustion*: a glowing wooden splint bursts back into bright flame inside an oxygen jar.',
    'Metals burn in oxygen to form oxides. Magnesium burns with a blinding flash: || 2Mg + O₂ —Δ→ 2MgO',
    'Iron showers sparks like a firework, forming *iron(II,III) oxide* (magnetic iron oxide): || 3Fe + 2O₂ —Δ→ Fe₃O₄',
    'Copper, zinc, and aluminum burn too: copper turns black (CuO), while zinc and aluminum leave white powders. || 2Cu + O₂ —Δ→ 2CuO ; 2Zn + O₂ —Δ→ 2ZnO ; 4Al + 3O₂ —Δ→ 2Al₂O₃',
    'Nonmetals form oxides too: carbon makes CO₂ gas, sulfur burns blue to form SO₂, phosphorus yields white P₂O₅ smoke. || C + O₂ —Δ→ CO₂ ; S + O₂ —Δ→ SO₂ ; 4P + 5O₂ —Δ→ 2P₂O₅',
    'An *oxide* is a compound of two elements, one of which is oxygen. Remember this definition — you\'ll use it everywhere!',
  ],
  // 7 · Chapter 1 Review
  [
    ':) That wraps up Chapter 1! Let\'s do a lightning review before your mini-exam.',
    'Solutions combine a solute and a solvent. Stirring or heating speeds up dissolving.',
    '1 mol holds 6.022 × 10²³ particles. Divide mass by molar mass to get moles. || n = m / M',
    'Reactions rearrange bonds without creating or destroying atoms, so every equation must be balanced.',
    'Metals and nonmetals burning in oxygen always form oxides. || 2Mg + O₂ → 2MgO ; C + O₂ → CO₂',
    'Today brings two super-reactive metals: sodium burns yellow, potassium burns violet — both form oxides. || 4Na + O₂ —Δ→ 2Na₂O ; 4K + O₂ —Δ→ 2K₂O',
    ':) You\'ve got everything you need. Good luck!',
  ],
  // 8 · Hydrogen — Preparation & Reduction
  [
    '*Hydrogen* is the lightest gas of all: colorless, odorless, and barely soluble in water.',
    'In the lab, we make hydrogen by reacting a *metal* with an *acid* like HCl, giving a *salt* plus H₂. || metal + acid → salt + H₂↑ ; Zn + 2HCl → ZnCl₂ + H₂↑',
    'Only metals above H in the *reactivity series* displace hydrogen: Zn and Fe work; Cu doesn\'t. Iron gives iron(II) salts. || Fe + 2HCl → FeCl₂ + H₂↑',
    'Because H₂ barely dissolves in water, collect it by *water displacement* — or in an *inverted* jar since it\'s lighter than air.',
    'When heated, hydrogen strips oxygen from metal oxides: black CuO turns bright copper-red. That\'s *reduction*. || CuO + H₂ —Δ→ Cu + H₂O ; Fe₂O₃ + 3H₂ —Δ→ 2Fe + 3H₂O',
    ':( A mixture of hydrogen and oxygen *explodes* when lit. Always test hydrogen\'s purity before igniting it.',
    'Dilute sulfuric acid works too: zinc, magnesium, and aluminum dissolve to form sulfate salts. || Zn + H₂SO₄ → ZnSO₄ + H₂↑ ; 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂↑',
    ':) No H₂ tank on the shelf today: collect H₂ in a jar first, pour it into a dry beaker with the oxide, and heat!',
  ],
  // 9 · Oxygen — Preparation & Combustion
  [
    '*Oxygen* is colorless, odorless, slightly denser than air, and *supports combustion*: a glowing splint relights on contact.',
    'In the lab, we *heat* oxygen-rich solids that decompose easily, like potassium permanganate. Keep it *dry* — dissolved in water it won\'t release O₂. || 2KMnO₄ —Δ→ K₂MnO₄ + MnO₂ + O₂↑',
    'Potassium chlorate KClO₃ also releases O₂ when heated, much faster with a pinch of MnO₂. MnO₂ isn\'t used up — it\'s a *catalyst*. || 2KClO₃ —Δ, MnO₂→ 2KCl + 3O₂↑',
    'A reaction where one substance breaks down into two or more new ones is a *decomposition reaction*.',
    'O₂ barely dissolves in water (collect by *water displacement*) and is denser than air (collect in an *upright* jar).',
    'Substances burn much more fiercely in pure oxygen: sulfur glows bright blue, iron showers golden sparks. || S + O₂ —Δ→ SO₂ ; 3Fe + 2O₂ —Δ→ Fe₃O₄',
    ':) No O₂ tank on the shelf today — you\'ll be generating your own oxygen first!',
  ],
  // 10 · Mystery Gas Jars — Splint Detective
  [
    'Oxygen, hydrogen, and carbon dioxide are all *colorless*. Your eyes can\'t tell them apart — you have to *test* them.',
    'Oxygen *supports combustion*: a glowing wooden splint *relights*, and a burning splint flares brighter.',
    'Hydrogen *burns*: bring a lit splint to the mouth of the jar for a *pale blue* flame and a crisp little "pop." || 2H₂ + O₂ —Δ→ 2H₂O',
    'Carbon dioxide CO₂ and sulfur dioxide SO₂ neither burn nor support flame: a lit splint goes straight *out*.',
    'Bubble CO₂ into *limewater* and it turns *cloudy* from insoluble CaCO₃. SO₂ clouds limewater the same way. || CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O',
    ':) Each test narrows down the suspects. Run every clue before labeling — real detectives never guess!',
  ],
  // 11 · Nitrogen — Inert Yet Vital
  [
    '*Nitrogen* makes up ~78% of air. It\'s colorless, odorless, and does not support combustion.',
    'The two N atoms in N₂ share an ultra-strong bond, so nitrogen is nearly inert at room temperature.',
    'Under high heat, pressure, and a catalyst, nitrogen combines with hydrogen to form *ammonia*. || N₂ + 3H₂ ⇌ 2NH₃',
    'The double arrow ⇌ marks a *reversible reaction*: it proceeds in both directions simultaneously.',
    'Ammonia has a sharp odor, dissolves readily in water, and forms a weak base that turns litmus blue.',
    'NH₃ meets acids to form *ammonium salts* — key fertilizers. With HCl gas, it makes white NH₄Cl smoke! || NH₃ + HCl → NH₄Cl ; NH₃ + HNO₃ → NH₄NO₃ ; 2NH₃ + H₂SO₄ → (NH₄)₂SO₄',
    'Ammonium salts plus alkali release NH₃ gas again. Hot NH₃ can even reduce CuO just like hydrogen. || NH₄Cl + NaOH → NaCl + NH₃↑ + H₂O ; 2NH₃ + 3CuO —Δ→ 3Cu + N₂ + 3H₂O',
    ':) Nitric acid HNO₃ is a nitrogen compound too: it dissolves basic oxides into *nitrate* salts. || CaO + 2HNO₃ → Ca(NO₃)₂ + H₂O',
  ],
  // 12 · Halogens — Yellow-Green Chlorine
  [
    '*Halogens* are Group VIIA: F, Cl, Br, I. Their name literally means "salt-formers."',
    '*Chlorine* is a yellow-green, pungent, and *highly toxic* gas. || Cl₂',
    ':( Always switch on the *Fume Hood* when working with chlorine — never inhale it!',
    'Chlorine reacts fiercely with most metals to form chloride salts: Na, Mg, Zn, Fe, and Cu all burn in Cl₂. || 2Na + Cl₂ —Δ→ 2NaCl ; Cu + Cl₂ —Δ→ CuCl₂ ; 2Fe + 3Cl₂ —Δ→ 2FeCl₃',
    'Chlorine reacts with hydrogen under heat or light to form HCl gas, which dissolves into hydrochloric acid. || H₂ + Cl₂ —Δ→ 2HCl',
    ':) Chlorine partially dissolves in water for bleaching and disinfecting. Bubbled into limewater, it forms *bleaching powder*. || Cl₂ + Ca(OH)₂ → CaOCl₂ + H₂O',
  ],
  // 13 · Field Trip 1 — self-guided (js/tham-quan.js), no pre-lecture
  null,
  // 14 · Chapter 2 Review
  [
    ':) Quick Chapter 2 review: hydrogen, water, acids, and bases.',
    'Making hydrogen: metals above H react with acids to yield a salt and H₂. || Zn + 2HCl → ZnCl₂ + H₂↑',
    'Hydrogen reduces metal oxides when heated: black CuO becomes red Cu. || CuO + H₂ —Δ→ Cu + H₂O',
    'Basic oxides + water → bases; acidic oxides + water → acids. || CaO + H₂O → Ca(OH)₂ ; P₂O₅ + 3H₂O → 2H₃PO₄',
    'Basic oxides also dissolve in acids for salt + water. CuO in HCl turns bright blue-green. || CuO + 2HCl → CuCl₂ + H₂O',
    'Remember oxygen from potassium permanganate and ammonia from N₂ + H₂. || 2KMnO₄ —Δ→ K₂MnO₄ + MnO₂ + O₂↑ ; N₂ + 3H₂ ⇌ 2NH₃',
    'Litmus check: acids turn it red, bases turn it blue. Testing products is always smart.',
  ],
  // 15 · Properties of Acids
  [
    'Every acid pairs H with an acid anion, which gives all acids shared *chemical properties*.',
    'First, acids turn purple litmus paper red.',
    'Second, acids react with metals above H to produce a salt and hydrogen gas. || Fe + H₂SO₄ → FeSO₄ + H₂↑',
    'Third, acids react with basic oxides to form a salt and water. Rust Fe₂O₃ dissolves into iron(III) salts. || CuO + H₂SO₄ → CuSO₄ + H₂O ; Fe₂O₃ + 6HCl → 2FeCl₃ + 3H₂O',
    'Fourth, acids react with bases to give a salt and water — neutralization, coming up on Day 18.',
    ':( Golden rule for diluting sulfuric acid: *slowly pour acid into water*, never water into acid, or it boils and splashes violently!',
  ],
  // 16 · Properties of Bases
  [
    'Bases come in two types: *soluble bases* or *alkalis* (NaOH, KOH, Ca(OH)₂, Ba(OH)₂), and *insoluble bases* (Cu(OH)₂, Fe(OH)₃…).',
    'Alkali solutions turn litmus blue and colorless *phenolphthalein* bright *pink*.',
    'Alkalis react with salt solutions to precipitate insoluble bases. Cu(OH)₂ drops as sky-blue flakes: || CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
    'And Fe(OH)₃ precipitates as *rust-brown* flakes. || FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl',
    'Insoluble bases *decompose* when heated *dry* into oxide + water: filter the solid out first! || Cu(OH)₂ —Δ→ CuO + H₂O',
    ':) Alkalis also absorb acidic oxides: CO₂ turns limewater cloudy right away. || CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O ; CO₂ + 2NaOH → Na₂CO₃ + H₂O',
  ],
  // 17 · Classifying Compounds
  [
    'Today we sort inorganic compounds into four families: *oxides, acids, bases, and salts*.',
    '*Oxides*: two elements, one being oxygen (CaO, CO₂, Fe₂O₃). || oxide = element + O',
    '*Acids*: H plus an acid anion (HCl, H₂SO₄). *Bases*: a metal plus OH (NaOH, Cu(OH)₂). || acid = H + anion ; base = metal + OH',
    '*Salts*: a metal plus an acid anion (NaCl, CuSO₄, Na₂CO₃). || salt = metal + anion',
    ':( Watch out for sneaky H atoms! NaHCO₃ has H, yet starts with metal Na — it\'s still a *salt* (an acid salt).',
    ':) Spot the front and back of a formula and you\'ll know its family every time!',
  ],
  // 18 · Salts (1) — Neutralization
  [
    'When an acid meets a base, H combines with OH to form water. That\'s *neutralization*. || acid + base → salt + water',
    'The leftovers — metal from the base, anion from the acid — become the *salt*. || HCl + NaOH → NaCl + H₂O',
    'Naming is easy: metal + anion. NaCl is sodium chloride, K₂SO₄ is potassium sulfate, NaNO₃ is sodium nitrate.',
    'Exact ratios yield a neutral solution (litmus stays purple). Excess acid turns it red; excess base turns it blue.',
    ':) Even ordinary table salt can be crafted straight from an acid and a base!',
  ],
  // 19 · Salts (2) — Double Replacement & Precipitates
  [
    'In *double replacement*, two compounds swap partner ions to form two new compounds. || AB + CD → AD + CB',
    'Two salt solutions can trade partners: AgNO₃ plus NaCl forms snow-white AgCl precipitate! || AgNO₃ + NaCl → AgCl↓ + NaNO₃',
    ':( Remember the rule: double replacement only occurs if it creates a *precipitate*, a *gas*, or *water*.',
    'Another classic white precipitate: || BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl',
    'Carbonates precipitate easily too: Na₂CO₃ drops white CaCO₃ with CaCl₂. || Na₂CO₃ + CaCl₂ → CaCO₃↓ + 2NaCl',
    'Check the *solubility rules* to spot precipitates: AgCl, BaSO₄, and CaCO₃ are all insoluble.',
    ':) After filtering off the solid, the liquid filtrate still holds a dissolved salt. Nothing goes to waste!',
  ],
  // 20 · Acid or Base? — Litmus Detective
  [
    '*Acids* pair hydrogen with an acid anion (HCl, H₂SO₄, HNO₃).',
    '*Bases* pair a metal with *hydroxide* groups (−OH), like NaOH or Ca(OH)₂.',
    '*Litmus paper* is an indicator: acids turn it *red*, bases turn it *blue*, neutral stays purple. || acid → red ; base → blue ; neutral → purple',
    'To tell two acids apart, use precipitate tests: BaCl₂ clouds =SO₄, while AgNO₃ clouds −Cl. || BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl ; AgNO₃ + HCl → AgCl↓ + HNO₃',
    'Na₂CO₃ fizzes CO₂ bubbles whenever it touches an acid. || Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑',
    ':) Jot down every single test result. Great detectives take great notes!',
  ],
  // 21 · Chapter 3 Review
  [
    ':) Chapter 3 review: acids, bases, and salts.',
    'Acids + metals → salt + H₂; acids + basic oxides → salt + water.',
    'Acids + bases → salt + water. Remember H₂SO₄ needs twice as much NaOH! || H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O',
    'Alkalis + salts can form colored insoluble bases, like sky-blue Cu(OH)₂. || CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
    'Two salts react if they form a precipitate: AgCl and BaSO₄ are both white.',
    ':) Read each ticket, picture the equation, then pour!',
  ],
  // 22 · Alkali Metals — Sodium & Potassium
  [
    ':) Meet the *alkali metals*: sodium Na and potassium K. Each has just *1 outer electron*, easily lost — so both are *valence I*. || Na, K: valence I',
    'Soft enough to slice with a knife, shiny when fresh, light enough to float on water, and so reactive they\'re *stored under oil*.',
    ':( Never touch them barehanded or drop a big chunk in water. Use pea-sized bits and wear your goggles!',
    'In water they fizz violently with heat, producing an *alkali* (blue litmus) and *hydrogen*. Potassium is even fiercer! || 2Na + 2H₂O → 2NaOH + H₂↑ ; 2K + 2H₂O → 2KOH + H₂↑',
    'Burned in oxygen, Na glows yellow and K glows violet, forming *oxides* that dissolve into bases. || 4Na + O₂ —Δ→ 2Na₂O ; Na₂O + H₂O → 2NaOH',
    ':) Burned in chlorine gas, they form *salts*. Load Cl₂ in the jar, heat the metal on the spoon, and lower it in. || 2Na + Cl₂ —Δ→ 2NaCl ; 2K + Cl₂ —Δ→ 2KCl',
  ],
  // 23 · Alkaline Earth Metals — Mg, Ca, Ba
  [
    ':) The *alkaline earth metals*: magnesium Mg, calcium Ca, barium Ba. With *2 outer electrons*, they are *valence II* — harder and calmer than alkalis. || Mg, Ca, Ba: valence II',
    'Magnesium burns in oxygen with a dazzling white flame, leaving white *magnesium oxide*. It also fizzes H₂ in dilute acid. || 2Mg + O₂ —Δ→ 2MgO ; Mg + H₂SO₄ → MgSO₄ + H₂↑',
    ':( Never stare straight at burning magnesium — keep the jar back and goggles on.',
    'Calcium forms *quicklime* CaO. Adding water releases heavy heat ("slaking"), forming limewater Ca(OH)₂. || CaO + H₂O → Ca(OH)₂',
    '*Barium hydroxide* Ba(OH)₂ is a soluble base: sulfuric acid drops white BaSO₄ precipitate; HCl neutralizes into BaCl₂. || Ba(OH)₂ + H₂SO₄ → BaSO₄↓ + 2H₂O ; Ba(OH)₂ + 2HCl → BaCl₂ + 2H₂O',
    ':) Alkalis also precipitate magnesium as white Mg(OH)₂. Filter any precipitate onto a dish for clean delivery. || MgCl₂ + Ca(OH)₂ → Mg(OH)₂↓ + CaCl₂',
  ],
  // 24 · Periodic Table — Map of Elements
  [
    'The *periodic table* arranges elements by increasing *atomic number* Z (nuclear charge).',
    'Each tile lists atomic number, symbol, name, and atomic mass. Atomic number equals protons and electrons. || Z = protons = electrons',
    'A *period* is a horizontal row: every element in a period has the same number of *electron shells*. || period = shell count',
    'A *group* is a vertical column: main-group A elements share the same *valence electron* count, giving similar traits. || group A = outer electrons',
    'Moving left → right across a period: metallic character drops, nonmetallic rises, and atoms shrink.',
    'Moving top → bottom down a group A: metallic character rises and atoms grow larger.',
  ],
  // 25 · Aluminum — Everyday Wonder Metal
  [
    '*Aluminum* is light, silvery-white, and conducts heat and electricity well — perfect for pans, wires, and jets.',
    'Valence III creates neat 2:6:2:3 ratios with acid: || 2Al + 6HCl → 2AlCl₃ + 3H₂↑',
    'Sitting above iron and copper, aluminum displaces both metals from salt solutions. || 2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu ; 2Al + 3FeSO₄ → Al₂(SO₄)₃ + 3Fe',
    'In air, a thin, tough coat of *aluminum oxide* Al₂O₃ forms automatically, shielding it from deeper corrosion. || 4Al + 3O₂ → 2Al₂O₃',
    'Alkalis drop fluffy white gelatinous Al(OH)₃ from aluminum salts; heating it yields Al₂O₃. || AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl ; 2Al(OH)₃ —Δ→ Al₂O₃ + 3H₂O',
    ':) Special trick: both Al and Al(OH)₃ *dissolve in strong alkali* — iron can\'t do that! || 2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑ ; Al(OH)₃ + NaOH → NaAlO₂ + 2H₂O',
  ],
  // 26 · Iron — Valence II and III
  [
    '*Iron* is a silvery-gray metal that is *magnetic* — magnets snap right to it.',
    'Iron has two common valences: *II* and *III*. What it reacts with decides which one appears. || Fe(II) ; Fe(III)',
    'With dilute HCl or H₂SO₄, iron stops at valence II. || Fe + 2HCl → FeCl₂ + H₂↑',
    'With strong oxidizer chlorine gas, iron climbs straight to valence III. || 2Fe + 3Cl₂ —Δ→ 2FeCl₃',
    'Burned in oxygen, iron forms Fe₃O₄, which actually contains both iron(II) and iron(III).',
    'Iron is more reactive than copper, so it displaces copper from copper salts. || Fe + CuSO₄ → FeSO₄ + Cu',
    'With alkali, iron salts show two distinct precipitates: greenish-white Fe(II) and rust-brown Fe(III). Heating Fe(OH)₃ gives Fe₂O₃. || FeCl₂ + 2NaOH → Fe(OH)₂↓ + 2NaCl ; 2Fe(OH)₃ —Δ→ Fe₂O₃ + 3H₂O',
  ],
  // 27 · Field Trip 2 — self-guided (js/tham-quan.js), no pre-lecture
  null,
  // 28 · Grand Review — Chemistry Festival
  [
    ':) It\'s the big day! Let\'s review the entire journey in sixty seconds.',
    'Chapter 1: solutions, moles, valence, balancing equations, and oxygen.',
    'Chapter 2: hydrogen reduction, making H₂, water, and litmus testing.',
    'Chapter 3: acids, bases, salts, neutralization, and precipitate double replacement.',
    'Chapter 4: aluminum, iron, the periodic table, chlorine, nitrogen, and carbon.',
    'Every order uses tools you already know. Ask what family the target belongs to, then pick the reaction that gets there! || CO₂ + 2NaOH → Na₂CO₃ + H₂O',
  ],
  // 29 · Electrolysis — Splitting with Electricity
  [
    '*Electrolysis* uses direct current to drive a chemical reaction that wouldn\'t happen on its own.',
    'Current enters the solution through two electrodes: the negative *cathode* and positive *anode*. || cathode (−) ; anode (+)',
    'Electrolyzing water (with a trace of electrolyte) releases H₂ at the cathode and O₂ at the anode. || 2H₂O —elec→ 2H₂↑ + O₂↑',
    'Hydrogen volume is exactly double oxygen volume — matching the 2 : 1 equation ratio!',
    'In CuCl₂ solution, copper plates the cathode while chlorine bubbles at the anode. || CuCl₂ —elec→ Cu + Cl₂↑',
    'CuSO₄ leaves behind H₂SO₄; brine with a membrane produces caustic soda NaOH. || 2CuSO₄ + 2H₂O —elec→ 2Cu + O₂↑ + 2H₂SO₄ ; 2NaCl + 2H₂O —elec→ 2NaOH + H₂↑ + Cl₂↑',
    'Order matters: Cu²⁺ reduces before water, Cl⁻ oxidizes before water. All *solute reacts first*, then water — and pure water stops conducting! || solute first ; water second',
    ':) Industry uses electrolysis to produce aluminum, sodium, chlorine, caustic soda, and metal plating.',
  ],
  // 30 · Potassium Permanganate — Pocket Oxygen Factory
  [
    '*Potassium permanganate* KMnO₄ forms dark purple-black crystals that dissolve into violet antiseptic solutions.',
    'Heated dry, KMnO₄ *decomposes* to release pure oxygen gas — our classic lab prep. || 2KMnO₄ —Δ→ K₂MnO₄ + MnO₂ + O₂↑',
    '*Decomposition*: one substance splits into several. *Synthesis* does the reverse: several combine into one. || decomposition: A → B + C ; synthesis: A + B → C',
    'Denser than air, oxygen is collected *upright* (or by water displacement since it barely dissolves).',
    'Dissolve and filter the cooled residue to recover black MnO₂ — reuse it as a catalyst for KClO₃! || 2KClO₃ —Δ, MnO₂→ 2KCl + 3O₂↑',
    ':) Check with a glowing splint: if it relights, your jar is full. Burn copper inside, then dissolve black CuO in acid for vivid blue! || 2Cu + O₂ —Δ→ 2CuO ; CuO + H₂SO₄ → CuSO₄ + H₂O',
  ],
  // 31 · Reaction Chains — Connect the Links
  [
    ':) The final day! A *reaction chain* links reactions end-to-end: each step\'s product becomes the next step\'s reactant.',
    'Here\'s a classic copper chain: || Cu → CuO → CuCl₂ → Cu(OH)₂ → CuO',
    'Step by step: burn copper in oxygen, dissolve the oxide in acid, precipitate with alkali, and heat dry. || metal → oxide → salt → base → oxide',
    'Strategy: look at both sides of each arrow and ask "which family is this, and what reagent takes it to the next?"',
    'Going backward from a metal oxide to a pure metal needs a reducing agent like H₂ or C. || CuO + H₂ —Δ→ Cu + H₂O',
    ':) Thirty-one days down. I know you\'ve got this!',
  ],
];

/* Hard Mode lectures: keys are day numbers (1 → 31). Minigame days only appear here
   when Hard Mode adds new theory (Day 3 ions, Day 4 Lewis diagrams, Day 24 full periodic table). */
const BAI_GIANG_KHO = {
  // 2 · The Mole Concept — grams & liters on tickets
  2: [
    ':) Hard Mode! From now on, tickets list *grams* (solids) or *liters* (gases) instead of moles. You\'ll *weigh* and *measure* everything yourself.',
    'The bridge between grams and moles is *molar mass* M: sum the atomic mass of every atom in the formula. || M(NaCl) = 23 + 35.5 = 58.5 g/mol',
    'Subscripts multiply atomic masses first, then add. For sucrose: || M(C₁₂H₂₂O₁₁) = 12·12 + 22·1 + 11·16 = 342 g/mol',
    'Parentheses multiply the entire group inside: Ca(OH)₂ has 1 Ca, 2 O, and 2 H. || M(Ca(OH)₂) = 40 + 2·(16 + 1) = 74 g/mol',
    'The trio m, n, and M always link together — know two and find the third. || n = m / M ; m = n · M',
    'For example: 34.2 g sugar = 34.2 / 342 = 0.1 mol; 0.3 mol NaCl = 0.3 · 58.5 = 17.55 g. || 34.2 g sugar = 0.1 mol ; 0.3 mol NaCl = 17.55 g',
    ':) Today\'s orders are direct shelf chemicals — check the atomic mass chart under *Formulas* on the top bar. Within 5% passes!',
  ],
  // 3 · Ion Builder
  3: [
    'Hard Mode: let\'s look closer at the *electron cloud*. Electrons sit in *shells* around the nucleus: shell 1 holds up to 2, shell 2 holds up to 8. || shell 1: max 2 e ; shell 2: max 8 e',
    'Sodium has 11 electrons: 2 in shell 1, 8 in shell 2, and just 1 left in the outer shell. || Na (11 e): 2, 8, 1',
    'Inner electrons stay locked tightly to the nucleus. Only *valence (outermost) electrons* are lost or gained.',
    '*Noble gases* like Ne and Ar are super stable with 8 outer electrons (He has 2). Every other atom wants to match them. || noble-gas goal: 8 outer e (He: 2 e)',
    '*Metals* with 1, 2, or 3 outer electrons *lose* them all, becoming *positive ions*. || Na → Na⁺ + 1e ; Mg → Mg²⁺ + 2e',
    '*Nonmetals* with 5, 6, or 7 outer electrons *gain* enough to hit 8, becoming *negative ions*. || Cl + 1e → Cl⁻ ; O + 2e → O²⁻',
    'Ion charge equals electrons lost or gained: Al (3 outer) becomes Al³⁺; N (5 outer) gains 3 to become N³⁻. || Al³⁺ ; N³⁻',
    ':) Click or drag outer dots away to *lose*; click or drag free electrons in to *gain*. Decide yourself, then click Check!',
  ],
  // 4 · Lewis Structures & Bonding
  4: [
    'Hard Mode: see how atoms actually *bond* using *Lewis diagrams* — each dot around a symbol is one valence electron. || Lewis dot = 1 outer electron',
    'Every atom still aims for 8 outer electrons like a noble gas (H only needs 2, like He).',
    'Two *nonmetals* won\'t give up electrons, so they *share* a pair — a *covalent bond*, drawn as a single dash. || H − Cl ; H − O − H',
    ':) *Valence* is simply the number of shared pairs! H has valence I (one dash), O has valence II (two dashes).',
    'Two shared pairs form a *double bond*; three form a *triple bond*. N₂\'s triple bond makes it super stable. || O = C = O ; N ≡ N',
    'When a *metal* meets a nonmetal, electrons *transfer*: opposite ions attract into an *ionic bond*. || Na⁺ Cl⁻ ; Mg²⁺ O²⁻',
    'Electron counts dictate atom counts: Mg loses 2, each Cl takes 1, so we need two Cl atoms. || MgCl₂ = Mg²⁺ + 2Cl⁻',
    ':) Link glowing lone dots between nonmetals; drag metal dots onto nonmetals for ionic bonds. Only the compound name is shown!',
  ],
  // 6 · Gases & Stoichiometry
  6: [
    'Hard Mode: enter *gases*. Gases are too light to weigh easily, so we measure them by *volume* in liters.',
    'At the same temperature and pressure, 1 mol of any gas fills the same space. At *standard conditions* (25 °C, 1 bar), that\'s *24.79 L*. || 1 mol gas (25 °C, 1 bar) = 24.79 L ; V = n · 24.79',
    'So 0.1 mol O₂ and 0.1 mol CO₂ both occupy 2.479 L, even though CO₂ is much heavier. || 0.1 mol O₂ = 0.1 mol CO₂ = 2.479 L',
    'Key to *stoichiometry*: equation coefficients are exact mole ratios. || 2Mg + O₂ —Δ→ 2MgO ; 2 mol : 1 mol : 2 mol',
    'Order: 8 g MgO (M = 40 → 0.2 mol). By ratio, you need 0.2 mol Mg and 0.1 mol O₂. || 8 g MgO = 0.2 mol ; Mg: 4.8 g ; O₂: 2.479 L',
    'Three steps every time: target → moles → follow coefficients → grams (solids) or liters (gases). || moles → ratio → grams / liters',
    ':( Measure too much of one reactant and the leftover contaminates the product. Aim for *exact* ratios!',
  ],
  // 8 · Acid Solutions & Molarity
  8: [
    'Hard Mode: HCl on the shelf is a *solution*, not a solid — measure it with the *graduated cylinder* in mL.',
    'Labels list *molarity* Cₘ: moles of solute per liter of solution, written M. || Cₘ = n / V',
    'Today\'s HCl is *2M*: 2 mol per liter. To grab n moles, pour V = n / Cₘ liters. || V = n / Cₘ',
    ':( Convert liters to mL: 1 L = 1000 mL. So 0.2 mol HCl = 0.2 / 2 = 0.1 L = 100 mL. || 0.2 mol HCl = 0.1 L = 100 mL (2M)',
    'For 2.479 L H₂ (0.1 mol): grab 0.1 mol Zn and 0.2 mol HCl. || Zn + 2HCl → ZnCl₂ + H₂↑ ; Zn: 6.5 g ; HCl: 100 mL',
    ':) Tap *Formulas* on the top bar anytime to check today\'s bottle concentrations.',
  ],
  // 12 · Bromine & SO₂ — Pure HBr Prep
  12: [
    'Hard Mode unlocks three extras: *bromine water* Br₂ 0.2M (amber-brown), *SO₂* gas, and *Ba(OH)₂* 0.2M. Switch on the *Fume Hood* — SO₂ and Cl₂ are toxic!',
    'Bubble SO₂ into bromine water and the brown color fades away: SO₂ reduces bromine to hydrobromic acid HBr. || Br₂ + SO₂ + 2H₂O → 2HBr + H₂SO₄',
    'H₂SO₄ is mixed in too! Add *exact* Ba(OH)₂ to precipitate sulfate as BaSO₄↓ and filter it out, leaving pure HBr. || H₂SO₄ + Ba(OH)₂ → BaSO₄↓ + 2H₂O',
    'For 0.1 mol HBr (8.1 g): 0.05 mol Br₂ (250 mL of 0.2M) + 0.05 mol SO₂ (1.24 L) → makes 0.05 mol H₂SO₄, neutralized by 250 mL Ba(OH)₂ 0.2M. || M(HBr) = 81 ; 0.05 · 24.79 ≈ 1.24 L',
    ':( Excess Ba(OH)₂ neutralizes HBr into BaBr₂ and ruins the batch. Measure precisely!',
  ],
  // 18 · Exact Neutralization & Excess
  18: [
    'Hard Mode: HCl is *2M*, while NaOH and KOH are *1M*. Different molarities mean equal moles require different volumes.',
    'HCl and NaOH react 1 : 1 *by moles*. 0.1 mol HCl is 50 mL (2M), whereas 0.1 mol NaOH is 100 mL (1M). || HCl + NaOH → NaCl + H₂O ; 50 mL HCl 2M + 100 mL NaOH 1M',
    '*Stoichiometric* means both run out together. Any leftover is the *excess reactant*; the one that runs out first sets the yield. || limiting reactant → sets product amount',
    'Mix 0.2 mol HCl with 0.1 mol NaOH: only 0.1 mol reacts, leaving 0.1 mol HCl behind — litmus turns red! || 0.2 HCl + 0.1 NaOH → 0.1 NaCl + 0.1 HCl excess',
    ':( Contaminated batches get sent right back. Calculate first, pour second!',
  ],
  // 25 · Aluminum: Odd Ratios
  25: [
    'Hard Mode: aluminum\'s valence III creates trickier mole ratios — double-check every step.',
    'Read the coefficients: 2 mol Al needs 6 mol HCl and yields 3 mol H₂. || 2Al + 6HCl → 2AlCl₃ + 3H₂↑ ; 2 : 6 : 2 : 3',
    'Order: 7.437 L H₂ (7.437 / 24.79 = 0.3 mol). By 2:6:3 ratio, grab 0.2 mol Al and 0.6 mol HCl. || Al: 0.2 · 27 = 5.4 g ; HCl: 0.6 / 2 = 0.3 L = 300 mL',
    'Same with H₂SO₄: 2 mol Al needs 3 mol acid. For 34.2 g Al₂(SO₄)₃ (0.1 mol), take 0.2 mol Al and 0.3 mol H₂SO₄. || 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂↑ ; 1M: 300 mL',
    ':) Tip: jot down the target moles first, then multiply or divide one reagent at a time.',
  ],
  // 24 · Full Periodic Table
  24: [
    'Hard Mode: every tile now displays *electronegativity* χ (purple number) and *electron configuration* (bottom line). No magnifier this time!',
    'The nucleus holds protons and *neutrons*. Electrons weigh almost nothing, so atomic mass ≈ protons + neutrons. || atomic mass ≈ p + n ; Na: 23 = 11 + 12',
    '*Electron configuration* maps where electrons sit: number = *shell*, letter = *subshell*, superscript = count. || O: 1s² 2s² 2p⁴',
    'From period 3 onward, brackets abbreviate the matching noble-gas core. || Na: 1s² 2s² 2p⁶ 3s¹ = [Ne] 3s¹',
    '*Electronegativity* χ measures how strongly an atom pulls bonding electrons: rises left→right, drops top→bottom. Fluorine leads all! || across period: χ rises ; down group: χ drops',
    'The difference Δχ between two atoms predicts *bond type*. || Δχ ≥ 1.7: ionic ; 0.4 ≤ Δχ < 1.7: polar covalent ; Δχ < 0.4: nonpolar covalent',
    'Example — NaCl: 3.16 − 0.93 = 2.23 (ionic). HCl: 3.16 − 2.20 = 0.96 (polar covalent). Cl₂: Δχ = 0 (nonpolar).',
    ':) Metals lose easily, nonmetals gain easily to match noble gases. Inspect each tile carefully before answering!',
  ],
  // 11 · Gas Volume Ratios
  11: [
    'Hard Mode: N₂, H₂, and NH₃ are all *gases*, so you\'ll measure mostly in liters.',
    'At constant temperature and pressure, gas volume is proportional to moles — so coefficients are *volume ratios* too! || N₂ + 3H₂ ⇌ 2NH₃ ; 1 L : 3 L : 2 L',
    'Need 4.958 L NH₃? Take 2.479 L N₂ and 7.437 L H₂ — straight from the ratio, no mole conversion needed! || 2.479 L N₂ + 7.437 L H₂ → 4.958 L NH₃',
    ':) Real factories never reach 100% on reversible reactions. Here in our lab, assume full conversion.',
    'NH₃ plus 2M HCl yields NH₄Cl (M = 53.5). Order 5.35 g (0.1 mol): grab 2.479 L NH₃ and 50 mL HCl. || NH₃ + HCl → NH₄Cl ; 0.1 mol NH₄Cl = 5.35 g',
  ],
};
