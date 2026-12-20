/* =====================================================================
   SIDE STORIES (!) — personal mini-arcs & hidden upsells from Week 2 onward.
   Loaded after js/phong-thi-nghiem.js and before js/che-do.js / js/khoi-dong.js.
   Each character's Visit 1 (!) starts at minDay (>= Day 8), and Visit 2 triggers
   automatically the next time you see them on a later day (dayNum > st.day).
   ===================================================================== */
'use strict';

const CHUYEN_RIENG = [
  {
    id: 'tu',
    who: 0,           // Grandma Rose · neighborhood baker
    minDay: 9,        // Week 2 (Day 9), everyday warmth
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'For over three weeks now, a young man has come in at five-thirty sharp every morning for two plain loaves of bread.', next: 't2' },
        t2: { exp: 'neutral', line: 'He sets exact change neatly on the tray, gives one quiet nod, and heads straight out without a word.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'I keep worrying — is my crust too dry, or is he carrying something heavy on his mind?',
          choices: [
            { label: 'Three weeks straight means he loves your bread; he\'s probably exhausted from a night shift.', next: 't4_respect', pick: 'respect' },
            { label: 'Slip a tiny note in his bag: "Fresh from the oven — hope this warms your morning."', next: 't4_note', pick: 'note' }
          ]
        },
        t4_respect: {
          exp: 'neutral',
          line: 'I figured he might be tired. It\'s just… I\'m so used to chatting with everyone that silence makes me fret.',
          choices: [
            { label: 'Giving him one quiet place where he doesn\'t have to make small talk is already a kindness.', next: 't5_respect' },
            { label: 'Just hand him the two warmest loaves with a smile — that says everything.', next: 't5_respect' }
          ]
        },
        t5_respect: { exp: 'happy', line: 'You\'re right, dear. That takes a load off my mind.', chatPts: 25, done: true },
        t4_note: { exp: 'happy', line: 'Oh, what a sweet idea — thoughtful without putting him on the spot!', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        respect: {
          startNode: 'u1',
          nodes: {
            u1: { exp: 'happy', line: 'Sweetheart, you won\'t believe what happened this morning!', next: 'u2' },
            u2: { exp: 'happy', line: 'That quiet young man leaned in and whispered: "I work the night shift at the foundry, too beat to talk. Best bread in town, ma\'am."', chatPts: 25, done: true }
          }
        },
        note: {
          startNode: 'u1',
          nodes: {
            u1: { exp: 'happy', line: 'Wait till you hear: he left a fresh tangerine on my counter with a little note — "Off the night shift. Thank you for keeping them warm."', next: 'u2' },
            u2: { exp: 'happy', line: 'Sweetest tangerine I\'ve had all year, dear.', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'hoa',
    who: 7,           // Hannah · jeweler
    minDay: 11,       // Week 2 (Day 11), heartfelt dilemma
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'This morning, sweet Mrs. Miller from down the block brought in a dented ring for me to reshape.', next: 't2' },
        t2: { exp: 'neutral', line: 'She says her late husband left her solid gold — but one glance tells me it\'s worn-out plated brass.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'She isn\'t selling it, yet at the door she asked, "Does it still hold value in a pinch?" I told her I\'d take a closer look… now I don\'t know what to say.',
          choices: [
            { label: 'Tell the plain truth: plated brass has no gold value.', next: 't4_truth', pick: 'truth' },
            { label: 'Call it a "vintage alloy" — skip harsh words like "fake."', next: 't4_alloy', pick: 'alloy' },
            { label: 'Gently check whether she\'s actually short on money right now.', next: 't4_probe', pick: 'probe' }
          ]
        },
        t4_truth: { exp: 'annoy', line: 'Honesty fits my job, sure… I just hate taking away a keepsake she leans on when she misses him.', next: 't5_end' },
        t4_alloy: { exp: 'happy', line: 'Smart phrasing. Much softer on the heart without telling a single lie.', next: 't5_end' },
        t4_probe: { exp: 'happy', line: 'Good call — I need to know if she\'s just curious or truly struggling with bills.', next: 't5_end' },
        t5_end: { exp: 'neutral', line: 'Thanks. She\'s stopping back this afternoon, and I\'ll choose my words carefully.', chatPts: 30, done: true }
      }
    },
    visit2: {
      byBranch: {
        truth: {
          startNode: 'v1',
          nodes: {
            v1: { exp: 'happy', line: 'I told her gently, and she actually laughed: "Oh, I knew! Back in \'75 we barely had two nickels for real gold."', next: 'v2' },
            v2: { exp: 'happy', line: 'She said every other shop dodged the question — I was the only one honest enough to tell her.', chatPts: 30, done: true }
          }
        },
        alloy: {
          startNode: 'v1',
          nodes: {
            v1: { exp: 'happy', line: 'When I said "vintage copper alloy," she lit up and told me he\'d machined that ring while repairing a harvester!', next: 'v2' },
            v2: { exp: 'happy', line: 'Honestly, turning spare tractor parts into a wedding band? Pretty impressive craftsmanship.', chatPts: 30, done: true }
          }
        },
        probe: {
          startNode: 'v1',
          nodes: {
            v1: { exp: 'happy', line: 'Turns out she isn\'t short on cash at all — she just worried her kids might argue over splitting an heirloom.', next: 'v2' },
            v2: { exp: 'happy', line: 'Well, mystery solved and family peace preserved!', chatPts: 30, done: true }
          }
        }
      }
    }
  },

  {
    id: 'ba',
    who: 1,           // Farmer Ben · local farmer
    minDay: 14,       // Week 2 (Day 14, HCl available)
    reqChems: ['HCl'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'While clearing brush along the drainage ditch this morning, I dug up an old tin box.', next: 't2' },
        t2: { exp: 'neutral', line: 'The lid\'s rusted solid, and when I shake it, something rattles inside.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'I thought about prying it with pliers, but I\'d hate to tear it — know a gentler way to beat the rust?',
          choices: [
            { label: 'Dab a touch of dilute HCl along the seam to dissolve the rust.', next: 't4_hcl', pick: 'hcl' },
            { label: 'Soak the rim in kerosene overnight and tap it gently.', next: 't4_oil', pick: 'oil' },
            { label: 'Ask the older folks around town if anyone remembers losing it.', next: 't4_ask', pick: 'ask' }
          ]
        },
        t4_hcl: {
          exp: 'neutral',
          line: 'What if there\'s old paper inside? Won\'t acid seep through and chew it up?',
          choices: [
            { label: 'Use a cotton swab on the outside edge only, holding the tin upside down.', next: 't5_hcl_ok' },
            { label: 'Good point — scrub the outer rim and soak in oil instead.', next: 't5_switch' }
          ]
        },
        t5_hcl_ok: {
          exp: 'happy',
          line: 'Holding it upside down keeps drops out of the seam — smart thinking! Thanks, kiddo!',
          upsell: { chems: ['HCl'], pts: 80, thanks: 'Wait, you poured me a splash of acid right now? Much obliged — I\'ll try it this afternoon!' },
          done: true
        },
        t5_switch: { exp: 'happy', line: 'Fair enough — taking an extra day beats ruining whatever\'s tucked inside.', chatPts: 25, done: true },
        t4_oil: { exp: 'happy', line: 'I\'ve got kerosene out in the shed. I\'ll give it an overnight soak tonight.', chatPts: 25, done: true },
        t4_ask: { exp: 'neutral', line: 'Good idea — could be somebody\'s keepsake. I\'ll ask around at the diner later.', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        hcl: {
          startNode: 'b1',
          nodes: {
            b1: { exp: 'happy', line: 'A dab of HCl cleared that rust right off! Inside were five glass marbles and a little iron whistle.', next: 'b2' },
            b2: {
              exp: 'happy',
              line: 'Plus a scrap of paper reading "Arthur – 1978." I walked it straight over to Grandpa Arthur\'s pond — guess what he did?',
              choices: [
                { label: 'Did he recognize it right away?', next: 'b3' },
                { label: 'I bet he was floored!', next: 'b3' }
              ]
            },
            b3: { exp: 'happy', line: 'Froze solid — then jokingly scolded me for wiping off forty years of "historical rust"!', chatPts: 25, done: true }
          }
        },
        oil: {
          startNode: 'b1',
          nodes: {
            b1: { exp: 'happy', line: 'Soaked it overnight and the lid popped clean off: marbles, a brass whistle, and a note — "Arthur – 1978."', next: 'b2' },
            b2: { exp: 'happy', line: 'Grandpa Arthur hid it skipping chores to play soccer. That whistle still tweets loud as ever!', chatPts: 25, done: true }
          }
        },
        ask: {
          startNode: 'b1',
          nodes: {
            b1: { exp: 'happy', line: 'Soon as I mentioned the ditch, Grandpa Arthur grinned and claimed that tin on the spot.', next: 'b2' },
            b2: { exp: 'happy', line: 'We cracked it open right on the porch — five marbles and his old pocket whistle!', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'na',
    who: 2,           // Lily · 8th-grade student
    minDay: 16,       // Week 3 (Day 16: CO2 + 2NaOH -> Na2CO3)
    reqChems: ['Na2CO3'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'My science club is setting up a summer treasure hunt!', next: 't2' },
        t2: { exp: 'annoy', line: 'I tried lemon-juice invisible ink over a candle, and I toasted half the clue to ashes! Ugh!', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Is there a way to reveal secret writing without waving open flame at paper?',
          choices: [
            { label: 'Write with dilute Na₂CO₃, then brush turmeric water over it to reveal reddish-brown letters.', next: 't4_chem', pick: 'chem' },
            { label: 'Stick with lemon juice, just warm it gently near a hot desk lamp.', next: 't4_lamp', pick: 'lamp' },
            { label: 'Use a periodic-table symbol cipher instead — zero fire needed.', next: 't4_ptable', pick: 'ptable' }
          ]
        },
        t4_chem: {
          exp: 'neutral',
          line: 'Whoa, cool! Once it dries, does it leave a visible mark on the page?',
          choices: [
            { label: 'Nope — dilute Na₂CO₃ dries completely clear until the turmeric reacts.', next: 't5_chem_ok' },
            { label: 'Red cabbage juice and vinegar work cleanly too — bright pink reveal!', next: 't5_chem_alt' }
          ]
        },
        t5_chem_ok: {
          exp: 'happy',
          line: 'No way! I\'m totally testing that with a cotton swab when I get home!',
          upsell: { chems: ['Na2CO3'], pts: 80, thanks: 'Wait — you\'re giving me a bit of Na₂CO₃ for the clues? Thank you so much!' },
          done: true
        },
        t5_chem_alt: { exp: 'happy', line: 'That sounds awesome! Thanks a ton!', chatPts: 25, done: true },
        t4_lamp: { exp: 'happy', line: 'Oh right, a bulb heats evenly without scorching! I\'ll retry it tonight!', chatPts: 25, done: true },
        t4_ptable: { exp: 'happy', line: 'Spelling hiding spots out of element symbols sounds super cool — thanks!', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        chem: {
          startNode: 'n1',
          nodes: {
            n1: { exp: 'happy', line: 'When I brushed turmeric over the blank sheet and reddish-brown letters popped out, everyone gasped like it was magic!', next: 'n2' },
            n2: { exp: 'happy', line: 'Our team cracked it first — now the other clubs keep begging for the formula!', chatPts: 25, done: true }
          }
        },
        lamp: {
          startNode: 'n1',
          nodes: {
            n1: { exp: 'happy', line: 'The desk lamp brought out neat brown letters without singeing a single corner!', next: 'n2' },
            n2: { exp: 'happy', line: 'Every single clue sheet survived in one piece!', chatPts: 25, done: true }
          }
        },
        ptable: {
          startNode: 'n1',
          nodes: {
            n1: { exp: 'happy', line: 'Guess who decoded the periodic-table clue fastest in the whole grade?', next: 'n2' },
            n2: { exp: 'happy', line: 'Toby! Usually he can\'t sit still, yet give him a treasure hunt and he read those symbols like lightning!', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'minh',
    who: 3,           // Max · construction worker
    minDay: 19,       // Week 3 (Day 19: CuSO4 & CaSO4 available)
    reqChems: ['CuSO4', 'CaSO4'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'My daughter\'s birthday is coming up next month.', next: 't2' },
        t2: { exp: 'neutral', line: 'Store toys feel too babyish for her now, and real jewelry costs an arm and a leg.', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'Got any ideas for something handmade and cool I could put together at home?',
          choices: [
            { label: 'Grow a sparkling blue CuSO₄ crystal for her desk.', next: 't4_cu', pick: 'cuso4' },
            { label: 'Cast a textured wall relief out of gypsum plaster (CaSO₄).', next: 't4_ca', pick: 'caso4' },
            { label: 'Drop by Hannah\'s jewelry shop and ask about affordable silver pieces.', next: 't4_hoa', pick: 'chihoa' }
          ]
        },
        t4_cu: {
          exp: 'neutral',
          line: 'Wait — isn\'t CuSO₄ garden fungicide? Is it safe to keep in a kid\'s room?',
          choices: [
            { label: 'Seal it tightly inside a thick glass display jar — eyes only, hands off.', next: 't5_cu_seal' },
            { label: 'If she\'s curious and handsy, swap in rock candy or alum crystals instead.', next: 't5_cu_alt' }
          ]
        },
        t5_cu_seal: {
          exp: 'happy',
          line: 'Fair enough — sealed glass looks slick too. I\'ll give it a shot this weekend.',
          upsell: { chems: ['CuSO4'], pts: 80, thanks: 'Wait, you\'ve got CuSO₄ ready to go? Man, that blue pops — appreciate it!' },
          done: true
        },
        t5_cu_alt: {
          exp: 'happy',
          line: 'Rock candy might actually score double points! Thanks for the tip.',
          chatPts: 25,
          done: true
        },
        t4_ca: {
          exp: 'happy',
          line: 'Plaster relief art? That\'s actually right up my alley — thanks!',
          upsell: { chems: ['CaSO4'], pts: 100, thanks: 'You filtered fresh gypsum powder for me already? Smooth as silk — this\'ll cast great!' },
          done: true
        },
        t4_hoa: {
          exp: 'neutral',
          line: 'Walking into a jewelry shop covered in cement dust feels kinda awkward, though…',
          choices: [
            { label: 'Clean up after your shift first and swing by relaxed.', next: 't5_hoa' }
          ]
        },
        t5_hoa: { exp: 'happy', line: 'Yeah, good call. I\'ll stop in tonight after a shower.', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        cuso4: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'neutral', line: 'That blue crystal took me two tries to nail down.', next: 'm2' },
            m2: {
              exp: 'happy',
              line: 'First batch I kept poking every night — total dud. Second batch I tucked on a high shelf for four days and boom, clear blue gem!',
              choices: [
                { label: 'Did your daughter love it?', next: 'm3' }
              ]
            },
            m3: { exp: 'happy', line: 'Won\'t stop showing it off to her friends! Haha!', chatPts: 25, done: true }
          }
        },
        caso4: {
          startNode: 'c1',
          nodes: {
            c1: { exp: 'happy', line: 'The gypsum cast came out super smooth — my sculpting skills, not so much.', next: 'c2' },
            c2: { exp: 'happy', line: 'She laughed and said next time I just buy the powder and let HER do the carving! Haha!', chatPts: 25, done: true }
          }
        },
        chihoa: {
          startNode: 'h1',
          nodes: {
            h1: { exp: 'neutral', line: 'Took your advice and visited Hannah\'s shop — turns out she\'s super down-to-earth.', next: 'h2' },
            h2: { exp: 'happy', line: 'She pulled out a tray of polished silver rings from under the counter. My daughter\'s gonna be thrilled!', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'sau',
    who: 5,           // Grandpa Arthur · fishpond keeper
    minDay: 21,       // Week 3 (Day 21: FeSO4 / FeCl2)
    reqChems: ['FeSO4', 'FeCl2'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'neutral', line: 'Last night over tea, I told my grandkids how old well water used to turn tea pitch black like ink.', next: 't2' },
        t2: {
          exp: 'annoy',
          line: 'They all burst out laughing and called it a tall tale — am I losing my marbles here?',
          choices: [
            { label: 'Iron in well water really does react with tea tannins and turn purple-black!', next: 't3_exp', pick: 'explain' },
            { label: 'Drop a tiny speck of FeSO₄ into tea and they\'ll see it turn black instantly.', next: 't3_demo', pick: 'demo' }
          ]
        },
        t3_exp: { exp: 'happy', line: 'Aha! Knew I remembered something about iron and tea from school — wait till they hear!', chatPts: 25, done: true },
        t3_demo: {
          exp: 'neutral',
          line: 'No kidding? Where am I supposed to get an iron salt to prove them wrong?',
          choices: [
            { label: 'Just a drop of dilute FeSO₄ or FeCl₂ does the trick cleanly.', next: 't4_demo_salt' },
            { label: 'Or soak a rusty nail in water for a couple days — same reaction!', next: 't4_demo_rust' }
          ]
        },
        t4_demo_salt: {
          exp: 'happy',
          line: 'I\'ll grab a bit soon — can\'t wait to see the looks on their faces.',
          upsell: { chems: ['FeSO4', 'FeCl2'], pts: 100, thanks: 'Hold on, you mixed me an iron salt right here? Oh, those kids are out of excuses tonight!' },
          done: true
        },
        t4_demo_rust: {
          exp: 'happy',
          line: 'Clever! Thanks, friend — I\'ll set up that nail tonight.',
          upsell: { chems: ['FeSO4', 'FeCl2'], pts: 100, thanks: 'Hold on, you mixed me an iron salt right here? Oh, those kids are out of excuses tonight!' },
          done: true
        }
      }
    },
    visit2: {
      byBranch: {
        explain: {
          startNode: 's1',
          nodes: {
            s1: { exp: 'happy', line: 'My oldest grandson looked up iron and tea online last night and went dead silent.', next: 's2' },
            s2: { exp: 'happy', line: 'I charged him a whole week of shoulder rubs as interest. Haha!', chatPts: 25, done: true }
          }
        },
        demo: {
          startNode: 's1',
          nodes: {
            s1: { exp: 'happy', line: 'One tiny drop of iron salt turned the whole teacup deep purple-black right before their eyes!', next: 's2' },
            s2: { exp: 'happy', line: 'Their jaws hit the floor — now the youngest won\'t stop begging for more kitchen science tricks!', chatPts: 25, done: true }
          }
        }
      }
    }
  },

  {
    id: 'mai',
    who: 9,           // Ms. Maya · dessert café owner
    minDay: 22,       // Week 4 (Day 22: NaHCO3)
    reqChems: ['NaHCO3'],
    visit1: {
      startNode: 't1',
      nodes: {
        t1: { exp: 'annoy', line: 'I nearly marched a whole basket of butterfly pea flowers right back to the farmer\'s market this morning!', next: 't2' },
        t2: { exp: 'annoy', line: 'They brewed a gorgeous deep blue — then one squeeze of lemon turned the glass glowing magenta!', next: 't3' },
        t3: {
          exp: 'neutral',
          line: 'You work with chemicals all day — did someone sneak artificial dye onto those petals?',
          choices: [
            { label: 'Not at all! Natural pigments shift color with pH, just like litmus paper.', next: 't4_ph', pick: 'ph' },
            { label: 'Add a tiny pinch of baking soda (NaHCO₃) and it shifts teal-emerald too!', next: 't4_soda', pick: 'soda' },
            { label: 'They\'re 100% real — let customers squeeze the lemon tableside for the show!', next: 't4_table', pick: 'table' }
          ]
        },
        t4_ph: { exp: 'happy', line: 'Oh, thank goodness I asked you first — I almost chewed out a poor flower farmer for nothing!', chatPts: 25, done: true },
        t4_soda: {
          exp: 'neutral',
          line: 'Ooh… wait! Won\'t baking soda make iced tea taste weirdly soapy?',
          choices: [
            { label: 'Just a microscopic pinch, balanced with simple syrup, keeps it silky smooth.', next: 't5_soda_ok' }
          ]
        },
        t5_soda_ok: {
          exp: 'happy',
          line: 'Seriously? Thanks, sweetie — I\'m testing a batch behind the counter at lunch!',
          upsell: { chems: ['NaHCO3'], pts: 80, thanks: 'Wait, you\'re handing me NaHCO₃ too? Saves me a grocery run — you\'re the best!' },
          done: true
        },
        t4_table: { exp: 'happy', line: 'Oh, genius! The afternoon students will go crazy for color-changing drinks!', chatPts: 25, done: true }
      }
    },
    visit2: {
      byBranch: {
        ph: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'happy', line: '"All-Natural Color-Changing Lemonade Tea" — pretty catchy menu sign, right?', next: 'm2' },
            m2: { exp: 'happy', line: 'Every single table was packed with students today! Hee-hee!', chatPts: 25, done: true }
          }
        },
        soda: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'happy', line: 'Just a speck of NaHCO₃ gave me three vivid layers with zero soapy taste!', next: 'm2' },
            m2: { exp: 'happy', line: 'It\'s our new house special — swing by after your shift for a free "Three-Layer Tea"!', chatPts: 25, done: true }
          }
        },
        table: {
          startNode: 'm1',
          nodes: {
            m1: { exp: 'happy', line: 'Every table pulled out phones to film the lemon squeeze, and the next booth ordered one right away!', next: 'm2' },
            m2: { exp: 'happy', line: 'I literally ran out of lemons by three o\'clock!', chatPts: 25, done: true }
          }
        }
      }
    }
  }
];

const REPLY_OUT_MS = 230;
function questSetUI(badgeShow, nextShow, choices){
  const badge = G.querySelector('#qbadge');
  if(badge){
    if(badgeShow === 'ask'){ badge.textContent = '!'; badge.hidden = false; }
    else badge.hidden = true;
  }
  const spn = G.querySelector('#spnext');
  if(spn) spn.hidden = !nextShow;

  const bar = G.querySelector('#replybar');
  if(!bar) return;
  if(lab) clearTimeout(lab._replyT);
  const seq = lab ? (lab._replySeq = (lab._replySeq || 0) + 1) : 0;

  if(!choices || !choices.length){
    if(bar.children.length && !bar.classList.contains('hidden')){
      bar.classList.remove('entering');
      bar.classList.add('leaving');
      const clearNow = () => {
        if(lab && lab._replySeq !== seq) return;
        bar.classList.remove('leaving', 'entering');
        bar.classList.add('hidden');
        bar.innerHTML = '';
      };
      if(lab) lab._replyT = setTimeout(clearNow, REPLY_OUT_MS);
      else setTimeout(clearNow, REPLY_OUT_MS);
    } else {
      bar.classList.remove('leaving', 'entering');
      bar.classList.add('hidden');
      bar.innerHTML = '';
    }
    return;
  }

  bar.classList.toggle('cols-2', choices.length === 4);
  bar.innerHTML = choices.map((c, idx) =>
    '<button type="button" class="replybtn" data-idx="' + idx + '" style="--i:' + idx + '">' + c.label + '</button>'
  ).join('');
  bar.classList.remove('hidden', 'leaving');
  bar.classList.add('entering');
  void bar.offsetWidth;
  requestAnimationFrame(() => {
    if(lab && lab._replySeq !== seq) return;
    bar.classList.remove('entering');
  });
  bar.querySelectorAll('.replybtn').forEach(btn => {
    btn.onclick = () => questPickChoice(choices[+btn.dataset.idx], btn);
  });
}

function questScheduleExpReset(){
  if(!lab) return;
  clearTimeout(lab._expT);
  const wait = Math.max(1200, (lab.sayEnd || 0) - Date.now() + 900);
  lab._expT = setTimeout(() => {
    if(lab && lab.quest && lab.quest.mode !== 'leaving') setExp('neutral');
  }, wait);
}

function questOnCustomer(od){
  if(!lab) return;
  clearTimeout(lab._expT);
  clearTimeout(lab._replyT);
  lab._replySeq = (lab._replySeq || 0) + 1;
  lab.quest = null;
  const bar = G.querySelector('#replybar');
  if(bar){ bar.classList.remove('leaving', 'entering'); bar.classList.add('hidden'); bar.innerHTML = ''; }
  questSetUI(null, false, null);
  if(lab.day.free && !DEBUG) return;

  const def = CHUYEN_RIENG.find(q => q.who === od.who);
  if(!def) return;
  const dayNum = lab.i + 1;
  const st = (save.quests && save.quests[def.id]) || null;

  let visit = 0, branch = null;
  if(!st){
    if(!DEBUG){
      if(dayNum < def.minDay) return;
      if(def.reqChems){
        const have = dayHave(lab.day);
        if(!def.reqChems.every(f => have.has(f))) return;
      }
    }
    visit = 1;
  } else if(st.step === 1 && (DEBUG ? !(lab._questShiftDone && lab._questShiftDone.has(def.id)) : dayNum > st.day)){
    visit = 2;
    branch = st.branch;
  } else {
    return;
  }

  lab.quest = {
    def,
    visit,
    branch,
    mode: 'idle',
    nodeKey: null,
    upsell: null,
    upsellDone: false,
    chatAwarded: false
  };
  questSetUI('ask', false, null);
}

function questOpen(){
  if(!lab || !lab.quest || lab.quest.mode !== 'idle') return;
  const q = lab.quest;
  const spec = q.visit === 1 ? q.def.visit1 : q.def.visit2.byBranch[q.branch];
  if(!spec) return;
  q.mode = 'talking';
  questSetUI(null, false, null);
  SFX.talk();
  questShowNode(spec.startNode);
}

function questShowNode(key){
  if(!lab || !lab.quest) return;
  const q = lab.quest;
  const spec = q.visit === 1 ? q.def.visit1 : q.def.visit2.byBranch[q.branch];
  const node = spec && spec.nodes[key];
  if(!node) return;
  q.nodeKey = key;
  setExp(node.exp || 'neutral');
  custSay(node.line);

  if(node.upsell && !q.upsell){
    q.upsell = Object.assign({}, node.upsell);
    q.upsellDone = false;
  }
  if(node.chatPts && !q.chatAwarded){
    q.chatAwarded = true;
    const pts = typeof runExtra === 'function' ? runExtra(node.chatPts) : 0;
    if(pts && typeof hudPop === 'function'){
      hudPop(G.querySelector('#tleft'), '+' + pts + '<small>side story</small>', 'run-plus');
    }
  }

  if(node.done){
    q.mode = 'done';
    if(!lab._questShiftDone) lab._questShiftDone = new Set();
    lab._questShiftDone.add(q.def.id);
    if(!save.quests) save.quests = {};
    save.quests[q.def.id] = {
      step: q.visit,
      branch: q.branch || Object.keys(q.def.visit2.byBranch)[0],
      day: lab.i + 1
    };
    persist();
    questSetUI(null, false, null);
    questScheduleExpReset();
  } else if(node.choices && node.choices.length){
    questSetUI(null, false, node.choices);
  } else {
    questSetUI(null, !!node.next, null);
  }
}

function questPickChoice(choice, btn){
  if(!lab || !lab.quest) return;
  const q = lab.quest, bar = G.querySelector('#replybar');
  if(bar && bar.classList.contains('leaving')) return;
  if(choice.pick && q.visit === 1) q.branch = choice.pick;
  SFX.talk();
  clearTimeout(lab._replyT);
  const seq = (lab._replySeq = (lab._replySeq || 0) + 1);
  if(btn) btn.classList.add('picked');
  if(bar && bar.children.length){
    bar.classList.remove('entering');
    bar.classList.add('leaving');
    lab._replyT = setTimeout(() => {
      if(!lab || lab.quest !== q || lab._replySeq !== seq) return;
      bar.classList.remove('leaving');
      bar.classList.add('hidden');
      bar.innerHTML = '';
      questShowNode(choice.next);
    }, REPLY_OUT_MS);
    return;
  }
  questShowNode(choice.next);
}

function questBadgeClick(){
  if(!lab || !lab.otag || G.querySelector('#speech.hush')) return;
  finishSay();
  if(lab.quest && lab.quest.mode === 'idle') questOpen();
}

function questClick(){
  if(!lab || !lab.quest) return false;
  const q = lab.quest;
  if(q.mode === 'idle'){
    questOpen();
    return true;
  }
  if(q.mode === 'talking'){
    const spec = q.visit === 1 ? q.def.visit1 : q.def.visit2.byBranch[q.branch];
    const node = spec && spec.nodes[q.nodeKey];
    if(node && node.next && !(node.choices && node.choices.length)){
      SFX.talk();
      questShowNode(node.next);
    }
    return true;
  }
  return false;
}

function questMatchUpsell(cont, up){
  const keys = Object.keys(cont).filter(f => cont[f] > 0);
  if(!keys.length) return null;
  const match = up.chems.find(f => cont[f] > 0);
  if(!match) return null;
  if(lab.sel === 'beaker' && tot(lab.undissolved) > 0){
    return { ok: false, text: REASON_LINES['chua-khuay'] };
  }
  if(CHEMS[match].s === 'k' && lab.sel !== 'gas'){
    return { ok: false, text: REASON_LINES[lab.big ? 'lop-khi' : 'vat-dung-khi'] };
  }
  if(isPrecip(match) && lab.sel !== 'solid' && !keys.every(f => CHEMS[f].s === 'r')){
    return { ok: false, text: REASON_LINES[lab.big ? 'lop-ran' : 'vat-dung-ran'] };
  }
  const others = keys.filter(f => f !== match && f !== 'H2O');
  if(others.length){
    return { ok: false, text: fillLine(REASON_LINES['lan-chat'], { list: others.map(sub).join(', ') }) };
  }
  return { ok: true, chem: match };
}

function questCheckUpsell(cont, part, od){
  if(!lab || !lab.quest || !lab.quest.upsell || lab.quest.upsellDone) return null;
  const q = lab.quest, up = q.upsell, c = CUSTOMERS[od.who];
  const u = questMatchUpsell(cont, up);
  if(!u) return null;

  if(u.ok){
    if(part) part.take();
    else if(lab.sel === 'beaker'){ lab.mix = {}; lab.dac = {}; lab.firstPour = null; lab.waterIn = false; lab.steam = false; lab.elecW = 0; }
    else if(lab.sel === 'gas') lab.gas = {}; else lab.solid = {};
    q.upsellDone = true;
    const pts = typeof runExtra === 'function' ? runExtra(up.pts) : 0;
    if(pts && typeof hudPop === 'function'){
      hudPop(G.querySelector('#tleft'), '+' + pts + '<small>side story</small>', 'run-plus');
    }
    setExp('happy');
    ghostFX({ chem: u.chem });
    SFX.coin(); setTimeout(SFX.clink, 150);
    updateBeaker();
    custSay(up.thanks);
    questScheduleExpReset();
    return 'handled';
  }

  if(checkServe(cont, od) === true) return null;
  custSay(capSent(fillLine(pickLine(COMPLAIN), { A: c[2], r: fillLine(u.text, { A: c[2] }) + '!' })));
  setExp('annoy');
  SFX.err();
  const cu = G.querySelector('#custwalk'), nt = G.querySelector('#speech');
  [cu, nt].forEach(el => { el.classList.remove('shaken'); void el.offsetWidth; el.classList.add('shaken'); });
  setTimeout(() => { if(lab && lab.quest && lab.quest.mode !== 'leaving') setExp('neutral'); }, 1800);
  return 'error';
}

function questOnMainServe(c){
  if(!lab) return null;
  clearTimeout(lab._expT);
  questSetUI(null, false, null);
  const q = lab.quest;
  if(!q) return null;
  const interrupted = q.mode === 'idle' || q.mode === 'talking';
  q.mode = 'leaving';
  if(interrupted && typeof EARLY_BYE_LINES !== 'undefined' && EARLY_BYE_LINES.length){
    return fillLine(pickLine(EARLY_BYE_LINES), { A: c[2] });
  }
  return null;
}

function questOnLeave(){
  if(!lab) return;
  clearTimeout(lab._expT);
  questSetUI(null, false, null);
  lab.quest = null;
}

addEventListener('keydown', e => {
  if(!lab || !lab.quest || G.querySelector('.overlay') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if(['1', '2', '3', '4'].includes(e.key)){
    const btn = G.querySelector('#replybar .replybtn[data-idx="' + (+e.key - 1) + '"]');
    if(btn && !G.querySelector('#replybar.hidden, #replybar.leaving, #replybar.entering')) btn.click();
  }
});
