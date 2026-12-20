/* =====================================================================
   NHÂN VẬT BẢN MỚI (Da Gradient + Bút dạ vát Marker)
   Tách từ thu-nhan-vat-antialgorithm.html; nạp sau js/nhan-vat-xoay.js.
   Giáo sư Hoffmann chỉ dùng cho bài giảng / tham quan / thẻ phản ứng.
   ===================================================================== */
'use strict';

var SVG_DEFS_MARKER = [
  "<filter id=\"bf-marker-out\" x=\"-5%\" y=\"-4%\" width=\"110%\" height=\"108%\" color-interpolation-filters=\"sRGB\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\"0.052 0.014\" numOctaves=\"2\" seed=\"53\" result=\"ch\"/>\n<feDisplacementMap in=\"SourceGraphic\" in2=\"ch\" scale=\"1.25\" xChannelSelector=\"R\" yChannelSelector=\"G\" result=\"dm\"/>\n<feComponentTransfer in=\"dm\"><feFuncA type=\"linear\" slope=\"1.55\" intercept=\"-0.24\"/></feComponentTransfer>\n</filter>",
  "<filter id=\"bf-marker-in\" x=\"-5%\" y=\"-4%\" width=\"110%\" height=\"108%\" color-interpolation-filters=\"sRGB\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\"0.052 0.014\" numOctaves=\"2\" seed=\"53\" result=\"ch\"/>\n<feDisplacementMap in=\"SourceGraphic\" in2=\"ch\" scale=\"1.8\" xChannelSelector=\"R\" yChannelSelector=\"G\"/>\n</filter>",
  "<filter id=\"bf-marker-cnt\" x=\"-4%\" y=\"-4%\" width=\"108%\" height=\"108%\" color-interpolation-filters=\"sRGB\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\"0.058 0.018\" numOctaves=\"2\" seed=\"53\" result=\"ch\"/>\n<feDisplacementMap in=\"SourceGraphic\" in2=\"ch\" scale=\"1.15\" xChannelSelector=\"R\" yChannelSelector=\"G\"/>\n</filter>",
  "<filter id=\"bf-marker-eye\" filterUnits=\"userSpaceOnUse\" x=\"62\" y=\"76\" width=\"116\" height=\"62\" color-interpolation-filters=\"sRGB\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\"0.19 0.065\" numOctaves=\"2\" seed=\"97\" result=\"ch\"/>\n<feDisplacementMap in=\"SourceGraphic\" in2=\"ch\" scale=\"1.95\" xChannelSelector=\"R\" yChannelSelector=\"G\" result=\"dm\"/>\n<feComponentTransfer in=\"dm\"><feFuncA type=\"linear\" slope=\"2.8\" intercept=\"-0.72\"/></feComponentTransfer>\n</filter>"
].join('');

(function(){
  'use strict';

  function ovalPath(cx, cy, rx, ry, rotDeg, skew){
    const k = 0.5522847;
    const sk = skew || 0;
    const rad = (rotDeg || 0) * Math.PI / 180;
    const c = Math.cos(rad), s = Math.sin(rad);
    const rot = (x, y) => [+(cx + x*c - y*s).toFixed(1), +(cy + x*s + y*c).toFixed(1)];
    const p0 = rot(0, -ry);
    const a = rot(rx*k, -ry), b = rot(rx, -ry*k + sk), p1 = rot(rx, 0);
    const c1 = rot(rx, ry*k), c2 = rot(rx*k, ry), p2 = rot(0, ry + sk*0.3);
    const d1 = rot(-rx*k, ry), d2 = rot(-rx, ry*k), p3 = rot(-rx, 0);
    const e1 = rot(-rx, -ry*k - sk*0.5), e2 = rot(-rx*k, -ry);
    return `M${p0[0]},${p0[1]} C${a[0]},${a[1]} ${b[0]},${b[1]} ${p1[0]},${p1[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]} C${d1[0]},${d1[1]} ${d2[0]},${d2[1]} ${p3[0]},${p3[1]} C${e1[0]},${e1[1]} ${e2[0]},${e2[1]} ${p0[0]},${p0[1]} Z`;
  }

  const ORIG_SKIN_GRAD = {
    hoffmann: { stops: ['#f9e6d1', '#f0d0ac', '#e2b184'], face: [112.2, 99.3, 83.8] },
    batu:     { stops: ['#f9e6d1', '#f0d0ac', '#e2b184'], face: [112.2, 101.3, 83.8] },
    chuba:    { stops: ['#eec49e', '#d9a878', '#b9834f'], face: [112.2, 97.3, 83.8] },
    bena:     { stops: ['#fbe8d6', '#f5d3b3', '#e9b98c'], face: [112.3, 109.3, 78] },
    anhminh:  { stops: ['#f4d6ae', '#e3b98c', '#c99a68'], face: [112.2, 96.2, 83] },
    colan:    { stops: ['#f9e6d1', '#f0d0ac', '#e2b184'], face: [112.5, 95.8, 81] },
    ongsau:   { stops: ['#f6e2ca', '#ecc99f', '#cf9f6d'], face: [112.3, 97.3, 83] },
    banti:    { stops: ['#f9e2c8', '#eec9a1', '#d8a877'], face: [112.8, 103.1, 74] },
    chihoa:   { stops: ['#f9e6d1', '#f0d0ac', '#e2b184'], face: [112.3, 96.1, 83] },
    thaynam:  { stops: ['#f2dcc0', '#e3c39a', '#c49a6c'], face: [112.8, 97.8, 85] },
    comai:    { stops: ['#f9e6d1', '#f0d0ac', '#e2b184'], face: [112.2, 97.2, 82] }
  };

  function makeSkin(id, uid, skinMode, P){
    if(skinMode !== 'grad'){
      return {
        defs: '',
        faceFill: P.skinL,
        lidFill: P.skinM,
        partFill: P.skinM,
        handFill: P.skinL,
        neckShade: `fill="${P.skinD}"`,
        brimShade: op => op ? `fill="${P.skinM}" fill-opacity="${op}"` : `fill="${P.skinM}"`,
        blushPath: (cx, cy, rx, ry, rot, op) => `<path d="${ovalPath(cx, cy, rx, ry, rot, 0)}" fill="${P.blush}" fill-opacity="${op}" stroke="none"/>`,
        flatOnly: s => s
      };
    }
    const fullId = uid ? `${id}-${uid}` : id;
    const g = ORIG_SKIN_GRAD[id];
    const [s0, s1, s2] = g.stops;
    const [fcx, fcy, fr] = g.face;
    const defs = `<radialGradient id="face-grad-${fullId}" gradientUnits="userSpaceOnUse" cx="${fcx}" cy="${fcy}" r="${fr}">`
      + `<stop offset="0%" stop-color="${s0}"/><stop offset="62%" stop-color="${s1}"/><stop offset="100%" stop-color="${s2}"/></radialGradient>`
      + `<radialGradient id="skin-grad-${fullId}" cx="42%" cy="38%" r="70%">`
      + `<stop offset="0%" stop-color="${s0}"/><stop offset="62%" stop-color="${s1}"/><stop offset="100%" stop-color="${s2}"/></radialGradient>`
      + `<radialGradient id="blush-grad-${fullId}" cx="50%" cy="50%" r="50%">`
      + `<stop offset="0%" stop-color="#e88f72" stop-opacity="0.55"/><stop offset="100%" stop-color="#e88f72" stop-opacity="0"/></radialGradient>`;
    return {
      defs,
      faceFill: `url(#face-grad-${fullId})`,
      lidFill: `url(#face-grad-${fullId})`,
      partFill: `url(#skin-grad-${fullId})`,
      handFill: `url(#skin-grad-${fullId})`,
      neckShade: `fill="#5c3a1e" fill-opacity="0.15"`,
      brimShade: () => `fill="#5c3a1e" fill-opacity="0.16"`,
      blushPath: (cx, cy, rx, ry, rot) => `<path d="${ovalPath(cx, cy, +(rx*1.2).toFixed(1), +(ry*1.25).toFixed(1), rot, 0)}" fill="url(#blush-grad-${fullId})" stroke="none"/>`,
      flatOnly: () => ''
    };
  }

  function wrapTwoLayerSVG({ id, uid, skinMode = 'grad', extraDefs = '', viewBox, rootTransform, outerStrokeWidth = 4.65, overflowVisible = false, outerPaths, innerMarkup }){
    const fullId = uid ? `${id}-${uid}` : id;
    const clip = outerPaths.map(d => `<path d="${d}"/>`).join('');
    const ov = overflowVisible ? ' overflow="visible"' : '';
    return `<svg class="charsvg rework-char pose-front" data-char="${id}" id="rk-${fullId}" viewBox="${viewBox}" data-exp="neutral" data-skin="${skinMode}"${ov} xmlns="http://www.w3.org/2000/svg">`
      + `<defs><clipPath id="sil-clip-${fullId}" clipPathUnits="userSpaceOnUse">${clip}</clipPath>${extraDefs}</defs>`
      + `<g transform="${rootTransform}">`
      + `<g class="layer-outer-black" fill="#0d0b0a" stroke="#0d0b0a" stroke-width="${outerStrokeWidth}" stroke-linejoin="round" stroke-linecap="round">${clip}</g>`
      + `<g class="layer-inner-art" stroke-linecap="round" stroke-linejoin="round"><g clip-path="url(#sil-clip-${fullId})">${innerMarkup}</g></g>`
      + `</g></svg>`;
  }

  function makePoseSkin(id, pose, uid, skinMode, P, faceCircle){
    if(skinMode !== 'grad') return makeSkin(id, uid, skinMode, P);
    const fullId = uid ? `${id}-${pose}-${uid}` : `${id}-${pose}`;
    const g = ORIG_SKIN_GRAD[id];
    const [s0, s1, s2] = g.stops;
    const [fcx, fcy, fr] = faceCircle || g.face;
    const defs = `<radialGradient id="face-grad-${fullId}" gradientUnits="userSpaceOnUse" cx="${fcx}" cy="${fcy}" r="${fr}">`
      + `<stop offset="0%" stop-color="${s0}"/><stop offset="62%" stop-color="${s1}"/><stop offset="100%" stop-color="${s2}"/></radialGradient>`
      + `<radialGradient id="skin-grad-${fullId}" cx="42%" cy="38%" r="70%">`
      + `<stop offset="0%" stop-color="${s0}"/><stop offset="62%" stop-color="${s1}"/><stop offset="100%" stop-color="${s2}"/></radialGradient>`
      + `<radialGradient id="blush-grad-${fullId}" cx="50%" cy="50%" r="50%">`
      + `<stop offset="0%" stop-color="#e88f72" stop-opacity="0.55"/><stop offset="100%" stop-color="#e88f72" stop-opacity="0"/></radialGradient>`;
    return {
      defs,
      faceFill: `url(#face-grad-${fullId})`,
      lidFill: `url(#face-grad-${fullId})`,
      partFill: `url(#skin-grad-${fullId})`,
      handFill: `url(#skin-grad-${fullId})`,
      neckShade: `fill="#5c3a1e" fill-opacity="0.15"`,
      brimShade: () => `fill="#5c3a1e" fill-opacity="0.16"`,
      blushPath: (cx, cy, rx, ry, rot) => `<path d="${ovalPath(cx, cy, +(rx*1.2).toFixed(1), +(ry*1.25).toFixed(1), rot, 0)}" fill="url(#blush-grad-${fullId})" stroke="none"/>`,
      flatOnly: () => ''
    };
  }

  function rkJoint(px, py, cls, content, R = 460){
    if(!cls) return content;
    return `<g transform="translate(${px},${py})"><g class="${cls}"><rect x="${-R}" y="${-R}" width="${2*R}" height="${2*R}" fill="none" stroke="none"/><g transform="translate(${-px},${-py})">${content}</g></g></g>`;
  }

  function wrapPoseTwoLayerSVG({ id, pose, uid, skinMode = 'grad', extraDefs = '', viewBox, rootTransform, outerStrokeWidth = 4.9, overflowVisible = false, parts }){
    const fullId = uid ? `${id}-${pose}-${uid}` : `${id}-${pose}`;
    const clips = [];
    const outerChunks = [];
    const innerChunks = [];
    for(const part of parts){
      if(part.upperJoint){
        const uj = part.upperJoint, fj = part.foreJoint;
        const upClip = `pclip-${fullId}-${part.key}-up`, fgClip = `pclip-${fullId}-${part.key}-fg`;
        const upPaths = part.upperOuterPaths.map(d => `<path d="${d}"/>`).join('');
        const fgPaths = part.foreOuterPaths.map(d => `<path d="${d}"/>`).join('');
        if(part.clip !== false){
          clips.push(`<clipPath id="${upClip}" clipPathUnits="userSpaceOnUse">${upPaths}</clipPath>`);
          clips.push(`<clipPath id="${fgClip}" clipPathUnits="userSpaceOnUse">${fgPaths}</clipPath>`);
        }
        const upIn = part.clip !== false ? `<g clip-path="url(#${upClip})">${part.upperInner}</g>` : part.upperInner;
        const fgIn = part.clip !== false ? `<g clip-path="url(#${fgClip})">${part.foreInner}</g>` : part.foreInner;
        const foreFirst = !!part.foreBeforeUpper;
        const oCombined = foreFirst ? rkJoint(fj.x, fj.y, fj.cls, fgPaths, 300) + upPaths : upPaths + rkJoint(fj.x, fj.y, fj.cls, fgPaths, 300);
        const iCombined = foreFirst ? rkJoint(fj.x, fj.y, fj.cls, fgIn, 300) + upIn : upIn + rkJoint(fj.x, fj.y, fj.cls, fgIn, 300);
        outerChunks.push(rkJoint(uj.x, uj.y, uj.cls, oCombined, 460));
        innerChunks.push(rkJoint(uj.x, uj.y, uj.cls, iCombined, 460));
      } else {
        const pPaths = part.outerPaths.map(d => `<path d="${d}"/>`).join('');
        let inBody = part.innerMarkup;
        if(part.clip !== false && part.outerPaths.length){
          const clipId = `pclip-${fullId}-${part.key}`;
          clips.push(`<clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">${pPaths}</clipPath>`);
          inBody = `<g clip-path="url(#${clipId})">${part.innerMarkup}</g>`;
        }
        if(part.joint){
          outerChunks.push(rkJoint(part.joint.x, part.joint.y, part.joint.cls, pPaths, part.joint.r || 460));
          innerChunks.push(rkJoint(part.joint.x, part.joint.y, part.joint.cls, inBody, part.joint.r || 460));
        } else {
          outerChunks.push(pPaths);
          innerChunks.push(inBody);
        }
      }
    }
    const ov = overflowVisible ? ' overflow="visible"' : '';
    return `<svg class="charsvg rework-char pose-${pose}" data-char="${id}" id="rk-${fullId}" viewBox="${viewBox}" data-exp="neutral" data-skin="${skinMode}"${ov} xmlns="http://www.w3.org/2000/svg">`
      + `<defs>${clips.join('')}${extraDefs}</defs>`
      + `<g transform="${rootTransform}">`
      + `<g class="layer-outer-black" fill="#0d0b0a" stroke="#0d0b0a" stroke-width="${outerStrokeWidth}" stroke-linejoin="round" stroke-linecap="round">${outerChunks.join('')}</g>`
      + `<g class="layer-inner-art" stroke-linecap="round" stroke-linejoin="round">${innerChunks.join('')}</g>`
      + `</g></svg>`;
  }

  /* ============================================================================
     1. GIÁO SƯ HOFFMANN — Giữ form gốc profSVG (-12 0 304 468, translate(20,0))
        Adapt: tóc xù 3 khối + sớ tóc, áo gile xanh rêu + ve áo + túi bút/quỳ,
        cân lại kính r=16.5 cầu mũi 12px, mắt giữa tròng, mũi-ria-miệng thoáng.
     ============================================================================ */
  function buildHoffmannSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f6d5b8', skinM:'#ecc19c', skinD:'#d89e72', skinStr:'#b57650',
      blush:'#e8967d',
      hairL:'#f2f4f6', hairM:'#d4dbe2', hairD:'#b5bfca', hairStr:'#8b96a1',
      coatL:'#f7f3e8', coatM:'#e6decb', coatD:'#d4cab4', coatStr:'#afa38c',
      shirtL:'#fffdf6', shirtD:'#ede5d3',
      vestL:'#3b7872', vestD:'#2b5b56', vestStr:'#244f4a',
      bow:'#e3aa42', bowHi:'#f0bf5c', bowStr:'#9a6c1a',
      brass:'#dfae42', brassStr:'#916a1c',
      glassL:'#e3f1f5', glassD:'#cde3eb', glassStr:'#76a1ad',
      liqL:'#5cc47d', liqD:'#3d9658', liqHi:'#a1e8b4', liqStr:'#3b8c55',
      eyeInk:'#261a12', eyeCrease:'#5c3924', mouthStr:'#944c3e'
    };
    const S = makeSkin('hoffmann', uid, skinMode, P);

    const hairSil   = 'M56.387,106.937C43.054,72.271 56.183,42.079 85.787,33.787C88.362,12.3 136.226,14.062 153.019,28.376C179.951,15.951 204,44 204,76C208,98.667 204,118 192,134C190.667,114 184,100.667 172,94C176,111.333 174,126 166,138C156.667,123.333 146.667,114.667 136,112C138.667,125.333 136.667,136.667 130,146C119.333,134 108,128 96,128C98.667,140 96,150 88,158C74.667,148.667 67.333,135.333 66,118C56.667,124.667 50.667,134.667 48,148C38.667,134.667 36,120 40,104L56.387,106.937Z';
    const earLSil   = 'M68,104C57.5,102.5 53.5,107.5 55,118C56.5,127.5 61.5,131.5 71,130Z';
    const earRSil   = 'M172,104C182.5,102.5 186.5,107.5 185,118C183.5,127.5 178.5,131.5 169,130Z';
    const headSil   = 'M69,98 C66,71 83,57 120,56 C157,57 174,71 171,98 C174,121 169.5,139.5 160,152.5 C150,164.5 136,170 120,170 C104,170 90,164.5 80,152.5 C70.5,139.5 66,121 69,98 Z';
    const neckSil   = 'M105,154 Q106,172 102,188 Q120,198 138,188 Q134,172 135,154 Z';
    const collarSil = 'M102,180 L96,191 L120,198 L144,191 L138,180 Q120,189 102,180 Z';
    const torsoSil  = 'M96,184 C72,188 44,194 26,204 L34,252 L48,252 C52,276 56,296 58,314 C56,348 53,378 52,408 L188,408 C187,378 184,348 182,314 C184,296 188,276 192,252 L206,252 L214,204 C196,194 168,188 144,184 Q120,202 96,184 Z';
    const armLSil   = 'M40,214 L26,204 C12,216 10,242 11,274 C12,298 14,316 18,328 C24,339 46,338 66,330 L64,312 C52,312 46,308 45,296 C46,274 47,252 46,236 C45,226 43,218 40,214 Z';
    const handLSil  = 'M66,306 C75.333,308.667 84,307.333 92,302 C96,308.667 95.333,314.667 90,320 C82.139,323.93 75.003,324.602 68.59,322.015 C66.301,321.092 64.104,319.754 62,318 C60.667,312.667 62,308.667 66,306 Z';
    const flaskSil  = 'M72,260 L88,260 L88,270 L86,270 L86,284 L100,310 C102,316.667 99.333,320.667 92,322 L68,322 C60.667,320.667 58,316.667 60,310 L74,284 L74,270 L72,270 Z';
    const armRSil   = 'M200,214 L214,204 C228,216 230,240 229,268 C228,288 227,302 226,312 C229,334 226,366 218,398 Q206.5,404 195,396 C193,366 191,336 192,312 C191,292 190,272 191,252 C192,236 195,222 200,214 Z';
    const handRSil  = 'M216,395 C220,408 221,424 219,436 C217,446 213,452 208,452 C204,452 201,446 200,435 C199,428 198,424 197,420 C194,423 190,420 190,412 C191,405 194,399 197,394 Z';

    const outerPaths = [hairSil, earLSil, earRSil, headSil, neckSil, collarSil, torsoSil, armLSil, flaskSil, handLSil, armRSil, handRSil];

    const glassL = ovalPath(97, 104, 16.6, 16.2, 0, 0);
    const glassR = ovalPath(143, 104, 16.6, 16.2, 0, 0);

    const innerMarkup = `
      <!-- TÓC BẠC XÙ GỐC (3 mảng sáng/trung/bóng dưới + sớ tóc tĩnh điện) -->
      <path d="${hairSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M54,104 C44,72 58,44 86,34 C90,15 134,16 152,29 C177,18 199,43 200,72 C190,50 169,39 144,41 C124,33 101,34 86,46 C64,53 54,75 59,102 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M48,148 C53,134 59,124 66,118 C67,132 72,144 80,153 L74,116 C64,120 55,131 48,148 Z" fill="${P.hairD}" fill-opacity="0.7" stroke="none"/>
      <path d="M166,136 C172,122 174,109 172,94 C182,102 189,115 191,134 C198,125 201,112 200,100 C192,102 182,109 175,119 Z" fill="${P.hairD}" fill-opacity="0.7" stroke="none"/>
      <path d="M74,44 C82,50 86,57 88,63 M108,23 C114,32 117,41 118,50 M139,24 C138,34 136,44 134,53 M175,38 C168,46 162,53 158,60 M46,84 C54,81 61,81 68,84 M198,80 C189,78 182,80 175,83" fill="none" stroke="${P.hairStr}" stroke-width="1.6"/>
      <path d="M44,119 C49,113 55,109 62,108 M197,114 C192,107 186,102 179,98" fill="none" stroke="${P.hairStr}" stroke-width="1.4" opacity="0.8"/>

      <!-- ÁO BLOUSE THÂN GỐC + ÁO GILE LEN XANH RÊU + VE ÁO & TÚI BÚT -->
      <path d="${torsoSil}" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="2.1"/>
      <!-- Bóng khối 2 sườn thân áo blouse -->
      <path d="M48,250 C58,284 62,310 60,340 C58,366 56,386 55,408 L52,408 C53,378 56,348 58,314 C56,296 52,276 48,250 Z M192,250 C182,284 178,310 180,340 C182,366 184,386 185,408 L188,408 C187,378 184,348 182,314 C184,296 188,276 192,250 Z" fill="${P.coatD}" stroke="none"/>
      <path d="M168,191 C182,197 195,202 204,207 L190,262 L176,306 L186,406 L172,406 C173,364 175,326 172,292 C173,254 173,218 168,191 Z" fill="${P.coatM}" fill-opacity="0.55" stroke="none"/>
      <!-- Đường rã thân áo (princess seams) & nếp vải nhẹ -->
      <path d="M84,224 C81,278 78,338 77,406 M156,224 C159,278 162,338 163,406 M60,368 Q75,375 88,370 M152,370 Q168,376 183,368" fill="none" stroke="${P.coatStr}" stroke-width="1.5" opacity="0.65"/>

      <!-- Áo gile len xanh rêu cổ chữ V bên trong ve áo -->
      <path d="M98,186 L142,186 L144,230 L120,256 L96,230 Z" fill="${P.vestL}" stroke="${P.vestStr}" stroke-width="1.8"/>
      <path d="M124,186 L142,186 L144,230 L120,256 Z" fill="${P.vestD}" stroke="none"/>
      <path d="M104,196 L104,238 M112,199 L112,247 M120,201 L120,255 M128,199 L128,247 M136,196 L136,238" fill="none" stroke="${P.vestStr}" stroke-width="1.3" opacity="0.55"/>

      <!-- Nẹp cài cúc giữa thân + 3 cúc vàng đồng -->
      <path d="M117,256 L124,256 L124,408 L117,408 Z" fill="${P.coatM}" fill-opacity="0.5" stroke="none"/>
      <path d="M120,256 L120,408" fill="none" stroke="${P.coatStr}" stroke-width="1.8"/>
      <path d="${ovalPath(120, 276, 3.3, 3.3, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 314, 3.3, 3.3, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 352, 3.3, 3.3, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.4"/>

      <!-- Túi ngực phải + 2 bút (xanh, đỏ) + dải giấy quỳ vàng -->
      <path d="M161,206 L168,205 L170,224 L163,225 Z" fill="#fff3c2" stroke="${P.bowStr}" stroke-width="1.3"/>
      <path d="M148,224 L151,204 L155,205 L152,225 Z" fill="#4f83a8" stroke="#2c4f69" stroke-width="1.3"/>
      <path d="M155,224 L158,202 L162,203 L159,225 Z" fill="#cf5d49" stroke="#853022" stroke-width="1.3"/>
      <path d="M144,222 L173,222 L173,252 Q158.5,257 144,252 Z" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="1.7"/>
      <path d="M144,226 L173,226" fill="none" stroke="${P.coatStr}" stroke-width="1.3" opacity="0.75"/>

      <!-- Cổ + Cổ áo sơ mi trắng + Nơ vàng ochre + Ve áo blouse chữ V -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M105.5,165 Q120,175 134.5,165 L134.5,173 Q120,182 105.5,173 Z" ${S.neckShade} stroke="none"/>
      <path d="M102,180 Q120,189 138,180 L140,188 Q120,197 100,188 Z" fill="${P.shirtD}" stroke="${P.coatStr}" stroke-width="1.6"/>
      <path d="M102,180 L96,191 L107,201 L120,192 Q110,188 102,180 Z" fill="${P.shirtL}" stroke="${P.coatStr}" stroke-width="1.6"/>
      <path d="M138,180 L144,191 L133,201 L120,192 Q130,188 138,180 Z" fill="${P.shirtD}" stroke="${P.coatStr}" stroke-width="1.6"/>
      <!-- Ve áo blouse có khuyết cổ (notched lapels) -->
      <path d="M101,182 L85,197 L98,205 L86,217 L120,256 L109,198 Z" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="1.8"/>
      <path d="M139,182 L155,197 L142,205 L154,217 L120,256 L131,198 Z" fill="${P.coatM}" stroke="${P.coatStr}" stroke-width="1.8"/>
      <!-- Nơ vàng ochre -->
      <path d="M120,193 C111,188 105.5,188.5 103,195 C113,198.5 118.8,197.8 120,193 Z M120,193 C129,188 134.5,188.5 137,195 C127,198.5 121.2,197.8 120,193 Z" fill="${P.bow}" stroke="${P.bowStr}" stroke-width="1.7"/>
      <path d="${ovalPath(120, 193, 3.5, 3.5, 0, 0)}" fill="${P.bowHi}" stroke="${P.bowStr}" stroke-width="1.5"/>

      <!-- Cánh tay phải buông thẳng + cổ tay áo sơ mi + bàn tay phải -->
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M197,404 C198,411 198,416 197,420 M213,430 C213,439 213,446 214,450 M207,430 C207,440 207,447 208,451 M202,428 C202,437 202,444 203,448" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>
      <path d="${armRSil}" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="2"/>
      <path d="M196,220 C192,252 193,298 195,396 L204,399 C202,310 200,254 196,220 Z" fill="${P.coatM}" stroke="none"/>
      <path d="M214,264 C208,269 201,271 193,268 M205,312 Q198,316 192,312 M219,388 Q206.5,394 194.5,387" fill="none" stroke="${P.coatStr}" stroke-width="1.6" opacity="0.72"/>

      <!-- ĐẦU, TAI ĐỐI XỨNG & KHUÔN MẶT CÂN CHỈNH NGŨ QUAN -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M66,110 C62,113 61,117 63,122 M174,110 C178,113 179,117 177,122" fill="none" stroke="${P.skinStr}" stroke-width="1.6"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<!-- Bóng khối má phải & viền quai hàm + tómai mảnh hòa vào tóc -->
      <path d="M156,70 C168,83 171,104 167,128 C163,145 151,159 133,166 C146,157 156,142 159,122 C161,101 160,84 156,70 Z" fill="${P.skinM}" stroke="none"/>
      <path d="M74,118 C72,132 76,144 85,154 C75,150 70,142 69,130 C69,124 71,120 74,118 Z" fill="${P.skinM}" fill-opacity="0.65" stroke="none"/>`)}
      <path d="M70,82 C74,85 75,94 71,102 L68,100 C67,92 68,86 70,82 Z M170,82 C166,85 165,94 169,102 L172,100 C173,92 172,86 170,82 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.5"/>
      <!-- Má hồng nhẹ kiểu gouache -->
      ${S.blushPath(88, 128, 11, 7, 0, 0.34)}
      ${S.blushPath(152, 128, 11, 7, 0, 0.34)}
      <!-- Nếp nhăn trán nhẹ (đặt cao thoáng trên lông mày) -->
      <path d="M104,69 Q120,65 136,69 M107,74 Q120,71 133,74" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.52"/>

      <!-- Tròng kính tròn cân xứng cx=97 & 143, r=16.5 (cầu mũi rộng 12px) -->
      <path d="${glassL}" fill="${P.glassL}" fill-opacity="0.34" stroke="none"/>
      <path d="${glassR}" fill="${P.glassL}" fill-opacity="0.34" stroke="none"/>

      <!-- MẮT NẰM ĐÚNG TÂM TRÒNG KÍNH (cx=97 / 143, cy=104, bỏ spark trắng) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(97, 104, 3.5, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(143, 104, 3.5, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M89,110 Q97,113 104,110 M136,110 Q143,113 151,110" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.65"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M89,105 Q97,95 105,105" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M135,105 Q143,95 151,105" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M88,108 Q97,112 105,109 M135,109 Q143,112 152,108" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.65"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(97, 106, 3.4, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(143, 106, 3.4, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M88,97 L106,102 L106,105 L88,101 Z M152,97 L134,102 L134,105 L152,101 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M89,100 L106,104 M151,100 L134,104" fill="none" stroke="${P.eyeCrease}" stroke-width="2.4"/>
      </g>

      <!-- Phản quang kính chéo + gọng đồng thau 2 nét cùng màu -->
      <path d="M86,98 L98,88 L102,90 L89,102 Z M132,98 L144,88 L148,90 L135,102 Z" fill="#ffffff" fill-opacity="0.58" stroke="none"/>
      <path d="${glassL}" fill="none" stroke="${P.brassStr}" stroke-width="3.8"/>
      <path d="${glassL}" fill="none" stroke="${P.brass}" stroke-width="1.9"/>
      <path d="${glassR}" fill="none" stroke="${P.brassStr}" stroke-width="3.8"/>
      <path d="${glassR}" fill="none" stroke="${P.brass}" stroke-width="1.9"/>
      <path d="M113.5,102 Q120,97.5 126.5,102 M70,102 L80.5,101 M159.5,101 L170,102" fill="none" stroke="${P.brassStr}" stroke-width="2.9"/>
      <path d="M113.5,102 Q120,97.5 126.5,102" fill="none" stroke="${P.brass}" stroke-width="1.4"/>

      <!-- LÔNG MÀY BẠC RẬM (tách rõ khỏi vành kính) -->
      <g class="x-neutral">
        <path d="M80,84 C86,76 94,75 100,79 L104,75 C109,77 113,80 115,84 C112,87 104,88 96,86 C89,86 84,86 80,84 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.8"/>
        <path d="M160,84 C154,76 146,75 140,79 L136,75 C131,77 127,80 125,84 C128,87 136,88 144,86 C151,86 156,86 160,84 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.8"/>
        <path d="M90,81 L93,85 M100,80 L102,85 M140,80 L138,85 M150,81 L147,85" fill="none" stroke="${P.hairStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M79,80 C86,71 95,70 101,75 L104,71 C110,73 114,76 115,80 C111,83 103,83 96,81 C88,81 83,81 79,80 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.8"/>
        <path d="M161,80 C154,71 145,70 139,75 L136,71 C130,73 126,76 125,80 C129,83 137,83 144,81 C152,81 157,81 161,80 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.8"/>
      </g>
      <g class="x-annoy">
        <path d="M81,81 L115,90 L113,95 L80,86 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.8"/>
        <path d="M159,81 L125,90 L127,95 L160,86 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.8"/>
      </g>

      <!-- MŨI GỒ GỌN (y=110..132, hạ thoáng dưới cầu kính) -->
      <path d="M120,110 C117,118 114,123 112,127 C111.5,130.5 114.5,132.5 120,132.5 C125.5,132.5 128.5,130.5 128,127 C126,123 123,118 120,110" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M114,128.5 Q120,130.5 126,128.5" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <!-- MIỆNG SẠCH DƯỚI RIA (y=152..163) -->
      <g class="x-neutral">
        <path d="M107,152.5 Q120,157.5 133,152.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>
      <g class="x-happy">
        <path d="M104,148.5 C113,153.5 127,153.5 136,148.5 C134,161 127,164 120,164 C113,164 106,161 104,148.5 Z" fill="#c76654" stroke="${P.mouthStr}" stroke-width="2"/>
        <path d="M107,149.5 Q120,153.5 133,149.5 L131,153.5 Q120,156.5 109,153.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M107,157.5 Q120,150.5 133,157.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>

      <!-- RIA MÉP BẠC RẬM + SỚ TÓC (y=131.5..149.5) -->
      <path d="M120,131.5 C117,133.5 115,134.5 113,134.5 C102,130.5 93,132.5 87,138.5 C82,142.5 83,146.5 88,149.5 C95,152.5 102,150.5 109,144.5 C113.5,140.5 117,138.5 120,138.5 C123,138.5 126.5,140.5 131,144.5 C138,150.5 145,152.5 152,149.5 C157,146.5 158,142.5 153,138.5 C147,132.5 138,130.5 127,134.5 C125,134.5 123,133.5 120,131.5 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M86,143.5 C94,147.5 102,145.5 110,139.5 C115,136.5 118,135.5 120,135.5 C122,135.5 125,136.5 130,139.5 C138,145.5 146,147.5 154,143.5 C150,150.5 142,151.5 131,144.5 C126,139.5 122,138.5 120,138.5 C118,138.5 114,139.5 109,144.5 C98,151.5 90,150.5 86,143.5 Z" fill="${P.hairM}" stroke="none"/>
      <path d="M95,137.5 Q101,142.5 106,139.5 M145,137.5 Q139,142.5 134,139.5 M112,135.5 Q115,137.5 117,135.5 M128,135.5 Q125,137.5 123,135.5" fill="none" stroke="${P.hairStr}" stroke-width="1.3"/>

      <!-- CÁNH TAY TRÁI CO GẬP + BÌNH TAM GIÁC + BÀN TAY TRÁI -->
      <path d="${armLSil}" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="2.1"/>
      <path d="M43,222 C46,250 45,286 45,302 L65,314 L66,330 L34,335 C38,302 40,256 43,222 Z" fill="${P.coatM}" fill-opacity="0.72" stroke="none"/>
      <path d="M32,306 Q39,310 45,305 M57,312 Q60,321 59,331" fill="none" stroke="${P.coatStr}" stroke-width="1.6"/>
      <!-- Bình tam giác thuỷ tinh gouache + chất lỏng xanh ngọc -->
      <path d="M74,268 L74,284 L60,310 C58,316.7 60.7,320.7 68,322 L92,322 C99.3,320.7 102,316.7 100,310 L86,284 L86,268 Z" fill="${P.glassL}" stroke="${P.glassStr}" stroke-width="2"/>
      <path d="M82,269 L85,269 L85,285 L99,311 C100.5,316.5 98,320 91,321 L80,321 C88,315 89,305 83,290 Z" fill="${P.glassD}" stroke="none"/>
      <path d="M67.5,301 L91.5,301 C96,307.6 97.5,312.3 95.5,315 C84.8,319 74,319 63.5,315 C61.5,312.3 62.8,307.6 67.5,301 Z" fill="${P.liqL}" stroke="${P.liqStr}" stroke-width="1.6"/>
      <path d="M80,301 L91.5,301 C96,307.6 97.5,312.3 95.5,315 L81,317 C87,312 87,306 80,301 Z" fill="${P.liqD}" stroke="none"/>
      <path d="M67.5,301 L91.5,301" fill="none" stroke="${P.liqHi}" stroke-width="1.7"/>
      <path d="M75,279 L64,306 M70,309 L75,309 M69,314 L74,314" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>
      <path d="${ovalPath(78, 309, 2.0, 2.0, 0, 0)}" fill="#effaf2" stroke="${P.liqStr}" stroke-width="1.0"/>
      <path d="${ovalPath(84, 305, 1.4, 1.4, 0, 0)}" fill="#effaf2" stroke="${P.liqStr}" stroke-width="0.9"/>
      <path d="M88,262 L88,268 C88,269.1 87.1,270 86,270 L74,270 C72.9,270 72,269.1 72,268 L72,262 C72,260.9 72.9,260 74,260 L86,260 C87.1,260 88,260.9 88,262 Z" fill="#eef6f8" stroke="${P.glassStr}" stroke-width="2"/>
      <!-- Bàn tay trái nắm nhẹ phía dưới bình -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M66,311 C68.4,315 68.4,319.5 66,323 M74,311 C76.7,316.3 77,321 75,323.5 M82,309 C84.7,314.3 85,318.6 83,322" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>
    `;

    return wrapTwoLayerSVG({
      id: 'hoffmann',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-12 0 304 468',
      rootTransform: 'translate(20,0)',
      outerStrokeWidth: 4.65,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     2. BÀ TƯ · LÒ BÁNH MÌ — Giữ form gốc custSVG(0) (0 0 280 280)
        Adapt: tóc bob uốn 3 mảng + kẹp đồi mồi + khuyên vàng, áo bà ba đường raglan
        + cổ đứng + 3 cúc đồng;
        hạ mắt & kính về đúng giữa mặt (cy=110.5), nâng nụ cười (y=141), cân 2 tai.
     ============================================================================ */
  function buildBaTuSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f5d0b0', skinM:'#e7b58e', skinD:'#d2976e', skinStr:'#b57650',
      blush:'#eb9e8a',
      hairL:'#ece7dd', hairM:'#d8d1c5', hairD:'#bdb5a8', hairStr:'#8c847a',
      tort:'#c7712b', tortHi:'#ffd599', tortStr:'#7d4214',
      clothL:'#b392cc', clothM:'#9973b5', clothD:'#7d5899', clothStr:'#5e3e75',
      brass:'#dfae42', brassStr:'#916a1c',
      eyeInk:'#261a12', eyeCrease:'#5c3924', browStr:'#7a7268', mouthStr:'#9e4c42'
    };
    const S = makeSkin('batu', uid, skinMode, P);

    const hairBackSil  = 'M59,134 C47,128 45,112 52,98 C45,84 49,64 63,48 C78,34 98,28 120,28 C142,28 162,34 177,48 C191,64 195,84 188,98 C195,112 193,128 181,134 C172,138 164,134 161,124 L79,124 C76,134 68,138 59,134 Z';
    const hairFrontSil = 'M64,104 C58,72 78,40 120,38 C162,40 182,72 176,104 C169,84 154,68 134,58 C110,72 80,82 64,104 Z';
    const earLSil      = 'M69.5,107 C59.5,105.5 56,110.5 57.5,120.5 C59,129 64,132.5 72.5,131 Z';
    const earRSil      = 'M170.5,107 C180.5,105.5 184,110.5 182.5,120.5 C181,129 176,132.5 167.5,131 Z';
    const headSil      = 'M68.5,100 C66,73 83,59 120,58 C157,59 174,73 171.5,100 C174.5,122.5 170,141 160.5,154 C150,166 136,172.5 120,172.5 C104,172.5 90,166 79.5,154 C70,141 65.5,122.5 68.5,100 Z';
    const neckSil      = 'M107,156 Q108,169 105,182 Q120,189 135,182 Q132,169 133,156 Z';
    const bodySil      = 'M108,176 C85.333,181.333 68.667,191.333 58,206 C48.667,219.333 43.333,248.667 42,294 L198,294 C196.839,254.51 183.166,216.674 183.166,216.674 C183.166,216.674 180.284,208.808 179.081,207.089 C168.415,192.423 154.667,181.333 132,176 C124,181.333 116,181.333 108,176 Z';
    const armLSil      = 'M66.1,195.1 C66.1,195.1 43.1,228.2 46,254.5 C48.2,274.3 54.9,272.1 65.7,267.9 C68.5,248.5 71,215 80.7,200.4 C72.5,191.8 66.1,195.1 66.1,195.1 Z';
    const handLSil     = 'M51.8,267.6 C60.8,270.3 57.8,270.8 65.4,265.3 C69.6,271.5 73.8,276.6 68.3,282.1 C57.9,287 55.3,285.2 47.7,279 C46.3,274.1 47.7,270.3 51.8,267.6 Z';
    const armRSil      = 'M163.4,193.1 C178.9,203.1 189.3,237 188.9,249.8 C188.7,254.4 192.4,259.4 184.5,263.1 C180.6,264.9 174.4,261.9 170,263.7 C162.9,247.3 162.6,215.4 155.5,202.2 C162.6,194 158.9,201.2 163.4,193.1 Z';
    const handRSil     = 'M172.5,260 C179.5,263.4 182.3,262.6 187.2,259.3 C190.4,265.3 189.3,271 183.9,276.4 C176.4,279.7 172.4,280.4 167,274.3 C165.9,269.7 168.2,264 172.5,260 Z';

    const outerPaths = [hairBackSil, earLSil, earRSil, headSil, hairFrontSil, neckSil, bodySil, armLSil, handLSil, armRSil, handRSil];

    const glassL = ovalPath(99, 111.5, 15.2, 12.6, 0, 0);
    const glassR = ovalPath(141, 111.5, 15.2, 12.6, 0, 0);

    const innerMarkup = `
      <!-- TÓC BOB BẠC PHÍA SAU (3 tông giá trị + lọn uốn sóng mềm) -->
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M52,98 C47,82 51,63 63,48 C78,34 98,28 120,28 C142,28 162,34 177,48 C189,63 193,82 188,98 C179,84 165,74 148,72 L92,72 C75,74 61,84 52,98 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M49,118 C56,125 65,128 74,125 L79,124 C76,134 68,138 59,134 C51,130 47,124 49,118 Z M191,118 C184,125 175,128 166,125 L161,124 C164,134 172,138 181,134 C189,130 193,124 191,118 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M54,98 C59,103 63,109 63,118 M186,98 C181,103 177,109 177,118 M56,122 C62,127 69,128 74,124 M184,122 C178,127 171,128 166,124" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.8"/>

      <!-- THÂN ÁO BÀ BA TÍM HUẾ (đường rã raglan + nẹp cúc đồng + bóng 2 bên sườn) -->
      <path d="${bodySil}" fill="${P.clothL}" stroke="${P.clothStr}" stroke-width="2.1"/>
      <path d="M68,200 C74,230 75,262 72,294 L42,294 C44,248 49,219 58,206 C61,202 64,200 68,200 Z M172,200 C166,230 165,262 168,294 L198,294 C196,254 183,217 179,207 C177,203 175,201 172,200 Z" fill="${P.clothM}" fill-opacity="0.72" stroke="none"/>
      <path d="M180,208 C188,224 195,256 198,294 L184,294 C182,256 177,228 171,202 Z" fill="${P.clothD}" fill-opacity="0.6" stroke="none"/>
      <!-- Đường rap tay raglan đặc trưng áo bà ba -->
      <path d="M98,191 C86,214 78,242 74,274 M142,191 C154,214 162,242 166,274" fill="none" stroke="${P.clothStr}" stroke-width="1.7" opacity="0.78"/>
      <!-- Nẹp cài giữa & 3 cúc áo vàng đồng -->
      <path d="M117,198 L123,198 L123,292 L117,292 Z" fill="${P.clothD}" fill-opacity="0.45" stroke="none"/>
      <path d="M120,198 L120,292" fill="none" stroke="${P.clothStr}" stroke-width="1.6"/>
      <path d="${ovalPath(120, 214, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
      <path d="${ovalPath(120, 240, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
      <path d="${ovalPath(120, 266, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>

      <!-- HAI CÁNH TAY & BÀN TAY GỐC -->
      <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M54.2,272.5 C56.1,275.3 56.1,277.9 54.2,280.3 M60.4,272.5 C62.5,275.3 62.7,277.9 61.2,280.3 M175.4,264.6 C177.2,269.3 177.2,272.4 174.8,276.4 M182.2,264.6 C184,269.3 184,273.3 182.2,276.6" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      <path d="${armLSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
      <path d="M47,255 Q57,260 66,257" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.7"/>
      <path d="${armRSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
      <path d="M167,253 Q177,257 188,252" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.7"/>

      <!-- CỔ + CỔ ÁO ĐỨNG BÀ BA -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,165 Q120,173 133,165 L133,173 Q120,181 107,173 Z" ${S.neckShade} stroke="none"/>
      <path d="M120,180 C112,181.3 104.7,185.3 99,191 C104,198 113,201 120,199 L120,180 Z" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="1.8"/>
      <path d="M120,180 C128,181.3 135.3,185.3 141,191 C136,198 127,201 120,199 L120,180 Z" fill="${P.clothD}" stroke="${P.clothStr}" stroke-width="1.8"/>

      <!-- ĐẦU, TAI ĐỐI XỨNG + KHUYÊN VÀNG NHỎ & NGŨ QUAN CÂN CHỈNH -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M66.5,113 C62.5,115.5 62.5,120.5 65.5,124 M173.5,113 C177.5,115.5 177.5,120.5 174.5,124" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${ovalPath(64, 129.5, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
      <path d="${ovalPath(176, 129.5, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M156.5,73 C168.5,86 171.5,108 167.5,132 C163.5,148 150.5,162 133.5,169 C146.5,160 156.5,146 159.5,124 C161.5,104 160.5,86 156.5,73 Z" fill="${P.skinM}" stroke="none"/>`)}
      <!-- Má hồng ấm kiểu gouache -->
      ${S.blushPath(87, 132, 10.5, 6.8, -5, 0.45)}
      ${S.blushPath(153, 132, 10.5, 6.8, 5, 0.45)}
      <!-- Vết chân chim nhẹ & nếp cười ấm áp -->
      <path d="M81,111 Q83,115 81,119 M159,111 Q157,115 159,119 M97,137 Q94,143 96,148 M143,137 Q146,143 144,148 M113,158 Q120,161 127,158" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.6"/>

      <!-- Tròng kính lão -->
      <path d="${glassL}" fill="#e6f2f5" fill-opacity="0.26" stroke="none"/>
      <path d="${glassR}" fill="#e6f2f5" fill-opacity="0.26" stroke="none"/>

      <!-- MẮT HẠ VỀ TÂM KHUÔN MẶT (cx=99 / 141, cy=110.5, bỏ spark trắng) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(99, 110.5, 3.2, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 110.5, 3.2, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M92,116 Q99,118.5 105,116 M135,116 Q141,118.5 148,116" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.65"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M92,111.5 Q99,102.5 106,111.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.6"/>
        <path d="M134,111.5 Q141,102.5 148,111.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(99, 112.2, 3.1, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 112.2, 3.1, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M91,104.5 L107,109 L107,111.5 L91,107.5 Z M149,104.5 L133,109 L133,111.5 L149,107.5 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M92,107 L107,110.5 M148,107 L133,110.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <!-- Phản quang & Gọng kính lão mảnh vàng đồng (cy=111.5) -->
      <path d="M89,107 L99,99 L102,101 L91,110 Z M131,107 L141,99 L144,101 L133,110 Z" fill="#ffffff" fill-opacity="0.52" stroke="none"/>
      <path d="${glassL}" fill="none" stroke="${P.brassStr}" stroke-width="2.9"/>
      <path d="${glassL}" fill="none" stroke="${P.brass}" stroke-width="1.4"/>
      <path d="${glassR}" fill="none" stroke="${P.brassStr}" stroke-width="2.9"/>
      <path d="${glassR}" fill="none" stroke="${P.brass}" stroke-width="1.4"/>
      <path d="M114.2,110 Q120,107.2 125.8,110 M69,108 L83.8,109.5 M156.2,109.5 L171,108" fill="none" stroke="${P.brassStr}" stroke-width="2.3"/>

      <!-- Lông mày cong dịu dàng (y=91..95) -->
      <g class="x-neutral">
        <path d="M84,94 C93,88 103,88 112,92 C110,95 103,94 96,94 C90,94.5 86,96 84,94 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
        <path d="M156,94 C147,88 137,88 128,92 C130,95 137,94 144,94 C150,94.5 154,96 156,94 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
      </g>
      <g class="x-happy">
        <path d="M83,90 C93,83 103,84 112,88 C110,91 103,90 95,90 C89,90.5 85,92 83,90 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
        <path d="M157,90 C147,83 137,84 128,88 C130,91 137,90 145,90 C151,90.5 155,92 157,90 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
      </g>
      <g class="x-annoy">
        <path d="M85,91 L113,98 L111,102 L84,95 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
        <path d="M155,91 L127,98 L129,102 L156,95 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
      </g>

      <!-- Mũi nhỏ tròn hài hòa (y=117.5..136) -->
      <path d="M120,117.5 C117.5,123.5 115,128 113,131 C112.5,134 115,136 120,136 C125,136 127.5,134 127,131 C125,128 122.5,123.5 120,117.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M114.5,132.5 Q120,134.5 125.5,132.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <!-- NỤ CƯỜI NÂNG CÂN ĐỐI GIỮA MŨI & CẰM (y=143) -->
      <g class="x-neutral">
        <path d="M106,143 Q120,152 134,143" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>
      <g class="x-happy">
        <path d="M104,141 C112,147 128,147 136,141 C135,154 128,157.5 120,157.5 C112,157.5 105,154 104,141 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M107,142 Q120,147 133,142 L131,146 Q120,149 109,146 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M107,148.5 Q120,142 133,148.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>

      <!-- MÁI TÓC BẠC RẼ NGÔI TRÊN ĐỈNH + KẸP TÓC ĐỒI MỒI HỔ PHÁCH -->
      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M65,94 C63,68 84,43 120,40 C152,42 172,62 174,88 C163,72 149,62 134,57 C112,70 84,78 65,94 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M134,58 Q137,49 139,42 M77,68 Q101,53 129,56 M164,75 Q151,62 135,59 M69,84 Q91,73 114,66 M64,94 Q67,85 72,79 M176,94 Q173,85 168,79" fill="none" stroke="${P.hairStr}" stroke-width="1.5"/>
      <!-- Kẹp tóc đồi mồi bên ngôi tóc trái -->
      <g transform="rotate(-22 89 65)">
        <path d="M79,63 C84,59.5 94,59.5 99,62.5 L97,67.5 C92,66.5 84,67.5 79,66 Z" fill="${P.tort}" stroke="${P.tortStr}" stroke-width="1.4"/>
        <path d="M83,62.5 L87,65 M91,62.5 L94,65" fill="none" stroke="${P.tortHi}" stroke-width="1.4"/>
      </g>
    `;

    return wrapTwoLayerSVG({
      id: 'batu',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 280 280',
      rootTransform: 'matrix(0.98, 0, 0, 0.92, 42.32, 22.40)',
      outerStrokeWidth: 4.9,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     3. CHÚ BA · NÔNG DÂN — Giữ form gốc custSVG(1) (18 0 284 468)
        Adapt: nón lá gân khung & đường chắp lá + quai nón đỏ nâu, khăn rằn Nam Bộ
        sọc caro trắng ngà – xanh chàm rủ trước ngực áo bà ba nâu (có 2 túi dưới
        & cúc gáo dừa), hạ lông mày/mắt thoát bóng vành nón (y=90..108), nâng miệng
        & râu lún phún tự nhiên, cân lại 2 tai.
     ============================================================================ */
  function buildChuBaSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#e6ae7e', skinM:'#ce8f5c', skinD:'#b37242', skinStr:'#945b33',
      hair:'#3d2c22', hairHi:'#5c4436', hairStr:'#241811',
      hatL:'#f2dc9e', hatM:'#e4c47a', hatD:'#caa152', hatStr:'#96722d',
      strap:'#9e4434', strapStr:'#69281d',
      shirtL:'#9e7047', shirtM:'#855a36', shirtD:'#6b4627', shirtStr:'#4f3119',
      btn:'#52331a', btnStr:'#3b2210',
      khanW:'#f2ede2', khanWStr:'#aba290',
      khanB:'#385269', khanBMix:'#25384a',
      eyeInk:'#241a14', eyeCrease:'#5e351b', mouthStr:'#733822'
    };
    const S = makeSkin('chuba', uid, skinMode, P);

    const hatSil        = 'M30,68 C90,30.667 150,30.667 210,68 C212.667,72 211.333,74.667 206,76 L34,76 C28.667,74.667 27.333,72 30,68 Z';
    const hairSil       = 'M64,105 C61,93 62,80 67,73 L173,73 C178,80 179,93 176,105 L167,102 L73,102 Z';
    const earLSil       = 'M68,98 C58.5,96.5 55,101 56.5,111 C58,119.5 63,123 71,121.5 Z';
    const earRSil       = 'M172,98 C181.5,96.5 185,101 183.5,111 C182,119.5 177,123 169,121.5 Z';
    const headSil       = 'M68,96 C65,69 82,55 120,54 C158,55 175,69 172,96 C175,119 170.5,137 161,150.5 C150,162.5 136,168.5 120,168.5 C104,168.5 90,162.5 79,150.5 C69.5,137 65,119 68,96 Z';
    const neckSil       = 'M100,154 Q102,174 96,194 Q120,206 144,194 Q138,174 140,154 Z';
    const khanCollarSil = 'M82,182 C104,194 136,194 158,182 L160,194 L80,194 Z';
    const torsoSil      = 'M96,184 C72,188 44,194 26,204 L34,252 L48,252 C52,276 56,296 58,314 C56,348 53,378 52,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,252 L206,252 L214,204 C196,194 168,188 144,184 Q120,202 96,184 Z';
    const armLSil       = 'M40,214 L26,204 C12,216 10,240 11,268 C12,288 13,302 14,312 C11,334 14,366 22,398 Q33.5,404 45,396 C47,366 49,336 48,312 C49,292 50,272 49,252 C48,236 45,222 40,214 Z';
    const handLSil      = 'M24,395 C20,408 19,424 21,436 C23,446 27,452 32,452 C36,452 39,446 40,435 C41,428 42,424 43,420 C46,423 50,420 50,412 C49,405 46,399 43,394 Z';
    const armRSil       = 'M200,214 L214,204 C228,216 230,240 229,268 C228,288 227,302 226,312 C229,334 226,366 218,398 Q206.5,404 195,396 C193,366 191,336 192,312 C191,292 190,272 191,252 C192,236 195,222 200,214 Z';
    const handRSil      = 'M216,395 C220,408 221,424 219,436 C217,446 213,452 208,452 C204,452 201,446 200,435 C199,428 198,424 197,420 C194,423 190,420 190,412 C191,405 194,399 197,394 Z';

    const outerPaths = [hatSil, hairSil, earLSil, earRSil, headSil, neckSil, khanCollarSil, torsoSil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- CỔ + ÁO BÀ BA NÂU ĐẤT GỐC (nẹp khuy gáo dừa, 2 túi đắp dưới, đường may vai) -->
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M48,250 C58,284 62,310 60,340 C58,366 56,386 55,404 L52,404 C53,378 56,348 58,314 C56,296 52,276 48,250 Z M192,250 C182,284 178,310 180,340 C182,366 184,386 185,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,250 Z" fill="${P.shirtD}" fill-opacity="0.55" stroke="none"/>
      <path d="M168,191 C182,197 195,202 204,207 L190,262 L178,306 L186,404 L170,404 C172,356 173,310 172,272 C173,240 172,212 168,191 Z" fill="${P.shirtM}" fill-opacity="0.7" stroke="none"/>
      <!-- Cổ, đường gân áo + nẹp cúc & 2 túi đắp áo bà ba -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M101,164 Q120,175 139,164 L139,174 Q120,185 101,174 Z" ${S.neckShade} stroke="none"/>
      <!-- Cổ áo chữ V phanh nhẹ thấy phần ngực rám nắng -->
      <path d="M102,184 L120,214 L138,184 Z" fill="${S.handFill}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M120,182 C111.3,183.3 103.3,187.7 97,194 C102,201 112,204 120,202 L120,182 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M120,182 C128.7,183.3 136.7,187.7 143,194 C138,201 128,204 120,202 L120,182 Z" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <!-- Nẹp áo giữa & 4 khuy gáo dừa -->
      <path d="M117,214 L123,214 L123,404 L117,404 Z" fill="${P.shirtD}" fill-opacity="0.4" stroke="none"/>
      <path d="M120,214 L120,404" fill="none" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="${ovalPath(120, 250, 3.2, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 286, 3.2, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 322, 3.2, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 358, 3.2, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <!-- Hai túi đắp vạt dưới áo bà ba -->
      <path d="M64,332 L98,332 L98,376 Q81,384 64,376 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M142,332 L176,332 L176,376 Q159,384 142,376 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M64,337 L98,337 M142,337 L176,337 M74,394 Q92,399 108,395" fill="none" stroke="${P.shirtStr}" stroke-width="1.4" opacity="0.72"/>

      <!-- KHĂN RẰN NAM BỘ QUẤN CỔ & 2 VẠT CARO TRẮNG NGÀ / XANH CHÀM RỦ TRƯỚC NGỰC -->
      <!-- Vạt phải (dài hơn chút, nằm dưới) -->
      <path d="M116,197 L144,196 L146,292 L117,290 Z" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.7"/>
      <path d="M124,197 L124,290 M136,196 L137,291 M117,212 L144,212 M117,228 L144,228 M117,244 L145,244 M117,260 L145,260 M117,276 L146,276" fill="none" stroke="${P.khanB}" stroke-width="3.6" opacity="0.88"/>
      <path d="M122,210 L126,210 L126,214 L122,214 Z M134,210 L138,210 L138,214 L134,214 Z M122,226 L126,226 L126,230 L122,230 Z M134,226 L138,226 L138,230 L134,230 Z M122,242 L126,242 L126,246 L122,246 Z M135,242 L139,242 L139,246 L135,246 Z M122,258 L126,258 L126,262 L122,262 Z M135,258 L139,258 L139,262 L135,262 Z M122,274 L126,274 L126,278 L122,278 Z M135,274 L139,274 L139,278 L135,278 Z" fill="${P.khanBMix}" stroke="none"/>
      <path d="M120,290 L120,299 M126,291 L126,300 M132,291 L132,300 M138,292 L138,301 M143,292 L143,300" fill="none" stroke="${P.khanWStr}" stroke-width="1.6"/>
      <!-- Vạt trái (ngắn hơn chút, vắt đè nhẹ lên trên) -->
      <path d="M84,196 L112,198 L108,278 L80,275 Z" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.7"/>
      <path d="M92,197 L89,276 M103,198 L100,277 M83,212 L111,214 M82,228 L110,230 M82,244 L109,246 M81,260 L108,262" fill="none" stroke="${P.khanB}" stroke-width="3.6" opacity="0.9"/>
      <path d="M89,211 L93,211 L93,215 L89,215 Z M101,212 L105,212 L105,216 L101,216 Z M89,227 L93,227 L93,231 L89,231 Z M100,228 L104,228 L104,232 L100,232 Z M88,243 L92,243 L92,247 L88,247 Z M99,244 L103,244 L103,248 L99,248 Z M87,259 L91,259 L91,263 L87,263 Z M98,260 L102,260 L102,264 L98,264 Z" fill="${P.khanBMix}" stroke="none"/>
      <path d="M83,275 L82,284 M89,276 L88,285 M95,277 L94,286 M101,277 L100,286 M106,278 L105,286" fill="none" stroke="${P.khanWStr}" stroke-width="1.6"/>
      <!-- Vòng khăn rằn quấn quanh cổ áo -->
      <path d="M82,182 C104,193 136,193 158,182 C161,191 158,200 148,203 C129,211 111,211 92,203 C82,200 79,191 82,182 Z" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.8"/>
      <path d="M90,185 L88,201 M104,190 L102,206 M120,192 L120,208 M136,190 L138,206 M150,185 L152,201 M81,194 Q120,205 159,194" fill="none" stroke="${P.khanB}" stroke-width="3.8"/>

      <!-- HAI CÁNH TAY & BÀN TAY GỐC -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M43,404 C42,411 42,416 43,420 M27,430 C27,439 27,446 26,450 M33,430 C33,440 33,447 32,451 M38,428 C38,437 38,444 37,448 M197,404 C198,411 198,416 197,420 M213,430 C213,439 213,446 214,450 M207,430 C207,440 207,447 208,451 M202,428 C202,437 202,444 203,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${armLSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M44,220 C48,252 47,298 45,396 L38,399 C40,310 41,254 44,220 Z" fill="${P.shirtM}" fill-opacity="0.7" stroke="none"/>
      <path d="M36,312 Q42,316 48,312 M21,389 Q33.5,395 45.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>
      <path d="${armRSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M196,220 C192,252 193,298 195,396 L202,399 C200,310 199,254 196,220 Z" fill="${P.shirtM}" fill-opacity="0.75" stroke="none"/>
      <path d="M204,312 Q198,316 192,312 M219,389 Q206.5,395 194.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>

      <!-- TÓC MAI ĐẬM DƯỚI VÀNH NÓN + TAI CÂN + KHUÔN MẶT RÁM NẮNG -->
      <path d="${hairSil}" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M65,80 L71,78 M65,90 L70,90 M175,80 L169,78 M175,90 L170,90" fill="none" stroke="${P.hairHi}" stroke-width="1.4" opacity="0.7"/>
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M64,104 C60.5,107 60,112 62.5,116 M176,104 C179.5,107 180,112 177.5,116" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      <!-- Bóng khối má phải + bóng đổ vành nón lá lên trán (y=76..88) -->
      ${S.flatOnly(`<path d="M157,75 C169,88 172,109 168,132 C164,147 151,160 133,166 C146,157 156,143 159,123 C161,104 160,88 157,75 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M68,76 L172,76 L171,88 C142,83 98,83 69,88 Z" ${S.brimShade()} stroke="none"/>
      <!-- Quai nón đỏ nâu thanh mảnh ôm gò má + nút thắt dưới cằm -->
      <path d="M74,77 C76,112 86,146 110,161 C116,164 124,164 130,161 C154,146 164,112 166,77 L162.5,77 C160.5,109 151,143 127,158 C122.5,160.5 117.5,160.5 113,158 C89,143 79.5,109 77.5,77 Z" fill="${P.strap}" stroke="${P.strapStr}" stroke-width="1.1"/>
      <path d="${ovalPath(120, 162.5, 3.2, 2.4, 0, 0)}" fill="${P.strap}" stroke="${P.strapStr}" stroke-width="1.1"/>

      <!-- LÔNG MÀY RẬM HẠ XUỐNG DƯỚI BÓNG NÓN (y=90..96) -->
      <g class="x-neutral">
        <path d="M83,95 L98,90 L113,93 L111,97.5 L98,95 L84,99 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
        <path d="M157,95 L142,90 L127,93 L129,97.5 L142,95 L156,99 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
      </g>
      <g class="x-happy">
        <path d="M82,91 Q97,84 113,90 L111,94 Q97,89 84,94 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
        <path d="M158,91 Q143,84 127,90 L129,94 Q143,89 156,94 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
      </g>
      <g class="x-annoy">
        <path d="M83,91 L114,99 L112,103 L83,95 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
        <path d="M157,91 L126,99 L128,103 L157,95 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
      </g>

      <!-- MẮT NHEO NẮNG ẤM ÁP (cx=99 / 141, cy=107.5, bỏ spark trắng) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(99, 107.5, 3.7, 3.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 107.5, 3.7, 3.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M91,104 Q99,101 107,104 M133,104 Q141,101 149,104" fill="none" stroke="${P.eyeCrease}" stroke-width="1.8"/>
        <path d="M92,112 Q99,114 106,112 M134,112 Q141,114 148,112" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.7"/>
        <path d="M88,106 L82,104 M88,109 L83,111 M152,106 L158,104 M152,109 L157,111" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.75"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M91,108.5 Q99,100 107,108.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M133,108.5 Q141,100 149,108.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M87,107 L82,104 M153,107 L158,104" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(99, 109, 3.5, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 109, 3.5, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M91,102 L107,106 L107,109 L91,105 Z M149,102 L133,106 L133,109 L149,105 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M91,104 L107,108 M149,104 L133,108" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <!-- MŨI VỮNG CHÃI (y=113..135.5) -->
      <path d="M120,113 C117,121 113.5,126.5 110.5,130 C110,133.5 113.5,135.5 120,135.5 C126.5,135.5 130,133.5 129.5,130 C126.5,126.5 123,121 120,113" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M113,132 Q120,134.5 127,132" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <!-- MIỆNG NÂNG LÊN CÂN ĐỐI (y=142..147) -->
      <g class="x-neutral">
        <path d="M105,142 Q120,149 135,142" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/>
      </g>
      <g class="x-happy">
        <path d="M103,140 C113,145 127,145 137,140 C135,153.5 127,157 120,157 C113,157 105,153.5 103,140 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M106,141 Q120,146 134,141 L132,146 Q120,149 108,146 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M105,147.5 Q120,140 135,147.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/>
      </g>

      <!-- RÂU LÚN PHÚN ĐẶT THƯA TỰ NHIÊN QUANH QUAI HÀM & CẰM (thay hàng chấm tròn đều) -->
      <path d="M86,138 L88,140 M92,146 L94,148 M100,152 L102,154 M110,156 L112,158 M119,158 L121,159 M128,156 L130,158 M139,153 L141,151 M147,146 L149,148 M154,137 L155,139 M106,150 L108,151 M133,151 L135,150 M115,154 L117,155 M124,153 L126,155 M104,135 L106,136 M134,136 L136,135" fill="none" stroke="${P.hairHi}" stroke-width="1.6" opacity="0.72"/>

      <!-- NÓN LÁ GỐC VỚI NAN TRE, ĐƯỜNG CHẮP LÁ CỌ, VÀNH CẠP ĐÔI -->
      <path d="${hatSil}" fill="${P.hatM}" stroke="${P.hatStr}" stroke-width="2.1"/>
      <path d="M120,40 C150,40.5 180,52 210,68 C212.7,72 211.3,74.7 206,76 L120,76 Z" fill="${P.hatD}" stroke="none"/>
      <path d="M30,68 C60,49 90,40.5 120,40 L114,76 L34,76 C28.7,74.7 27.3,72 30,68 Z" fill="${P.hatL}" stroke="none"/>
      <!-- Vòng nan tre + rãnh chắp lá + vành cạp tre -->
      <path d="M62,56 Q120,47 178,56 M43,66 Q120,56 197,66" fill="none" stroke="${P.hatStr}" stroke-width="1.3" opacity="0.78"/>
      <path d="M120,41 L54,75 M120,41 L88,75 M120,41 L120,75 M120,41 L153,75 M120,41 L186,75" fill="none" stroke="${P.hatStr}" stroke-width="1.2" opacity="0.52"/>
      <path d="M31,72 C90,69 150,69 209,72" fill="none" stroke="${P.hatStr}" stroke-width="1.8"/>
      <path d="M113,42 Q120,39 127,42" fill="none" stroke="${P.hatStr}" stroke-width="1.8"/>
    `;

    return wrapTwoLayerSVG({
      id: 'chuba',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '18 0 284 468',
      rootTransform: 'matrix(0.95, 0, 0, 1, 46, 0)',
      outerStrokeWidth: 4.75,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     4. BÉ NA · HỌC SINH LỚP 8 — Giữ form gốc custSVG(2) (0 0 280 280)
        Adapt: tóc hai chùm + 3 tông hạt dẻ & nơ xếp ly, đồng phục cổ sen trắng,
        khăn quàng đỏ & bảng tên học sinh; cân lông mày – mắt chấm đặc bỏ spark trắng –
        mũi cúc áo & nụ cười nâng cân đối.
     ============================================================================ */
  function buildBeNaSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae1ca', skinM:'#efc09a', skinD:'#dba074', skinStr:'#b57650',
      blush:'#ef9a89',
      hairL:'#5c4a3e', hairM:'#42342b', hairD:'#2b211b', hairStr:'#231914',
      bowL:'#eb5e55', bowD:'#cf3f38', bowStr:'#8f241e',
      scarfL:'#e03e4f', scarfD:'#bd2838', scarfHi:'#ed5866', scarfStr:'#871925',
      blouseL:'#f4bfd0', blouseM:'#e69fb6', blouseD:'#cf7e99', blouseStr:'#9e546d',
      collarL:'#fffdf7', collarD:'#ebe4d4', collarStr:'#b5aa94',
      badgeB:'#4f83a8',
      eyeInk:'#221710', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#9e443d'
    };
    const S = makeSkin('bena', uid, skinMode, P);

    const hairBackSil  = 'M61,119.1 C53,87.9 70,51.2 120,49.4 C170,51.2 187,87.9 179,119.1 C175,128.3 169,126.5 167,119.1 L73,119.1 C71,126.5 65,128.3 61,119.1 Z';
    const pigtailLSil  = 'M60.5,95.3 C44.5,98 36.5,108.1 38.5,122.8 C39.5,132 45.5,137.5 56.5,138.4 C51.5,126.5 52.5,115.5 60.5,109.9 Z';
    const bowLSil      = 'M50.5,109.9 C45.5,107.2 44.5,104.4 48.5,100.8 C52.5,98 55.5,99.8 58.5,104.4 C61.5,99.8 64.5,98.9 68.5,102.6 C69.5,107.2 67.5,109.9 60.5,111.8 C56.5,112.7 53.5,111.8 50.5,109.9 Z';
    const pigtailRSil  = 'M179.5,95.3 C195.5,98 203.5,108.1 201.5,122.8 C200.5,132 194.5,137.5 183.5,138.4 C188.5,126.5 187.5,115.5 179.5,109.9 Z';
    const bowRSil      = 'M189.5,109.9 C194.5,107.2 195.5,104.4 191.5,100.8 C187.5,98 184.5,99.8 181.5,104.4 C178.5,99.8 175.5,98.9 171.5,102.6 C170.5,107.2 172.5,109.9 179.5,111.8 C183.5,112.7 186.5,111.8 189.5,109.9 Z';
    const earLSil      = 'M69.5,116 C60.5,114.5 57,119 58.5,128 C60,135.5 64.5,139 72,137.5 Z';
    const earRSil      = 'M170.5,116 C179.5,114.5 183,119 181.5,128 C180,135.5 175.5,139 168,137.5 Z';
    const headSil      = 'M68.5,108.1 C66,83.6 83,70.8 120,69.6 C157,70.8 174,83.6 171.5,108.1 C174.5,128.9 170,145.4 160.5,157.7 C150,168.7 136,174.5 120,174.5 C104,174.5 90,168.7 79.5,157.7 C70,145.4 65.5,128.9 68.5,108.1 Z';
    const hairFrontSil = 'M65,113.6 C59,82.4 76,54.9 120,53 C164,54.9 181,82.4 175,113.6 C171,102.6 168,95.3 165,90.7 C150,92.5 138,93.4 128,93.4 C126,88.8 125,86.1 124,86.1 C123,86.1 122,88.8 120,93.4 C104,93.4 88,92.5 75,90.7 C72,95.3 69,102.6 65,113.6 Z';
    const neckSil      = 'M107,163.2 Q108,175.1 105,188 Q120,194.4 135,188 Q132,175.1 133,163.2 Z';
    const collarSil    = 'M96,182 C104,189 114,191 120,190 C126,191 136,189 144,182 C150,186 152,193 145,198 C136,203 126,201 120,196 C114,201 104,203 95,198 C88,193 90,186 96,182 Z';
    const bodySil      = 'M108,185.2 C88,190.1 72.7,198.7 62,210.9 C51.3,223.1 46.7,248.8 48,288 L192,288 C193.3,248.8 188.7,223.1 178,210.9 C167.3,198.7 152,190.1 132,185.2 C125.3,188.9 118.7,188.9 112,185.2 L108,185.2 Z';
    const armLSil      = 'M65.3,209.8 C47.7,236.1 52.1,254.5 51.6,262.8 C52.8,272 51.8,280.1 71.9,268.5 C72,254.3 74.7,231.3 74.7,231.3 C74.7,231.3 67.6,217.7 65.3,209.8 Z';
    const handLSil     = 'M51.6,270.8 C58.9,272.9 65.6,271.8 71.8,267.7 C75.2,272.3 74.6,276.7 70.1,280.9 C61.7,284.5 54.4,284 48.2,279.3 C47.1,275.7 48.2,272.9 51.6,270.8 Z';
    const armRSil      = 'M175.9,209.8 C185.4,221.4 187.8,242 189.1,268.1 C189.1,271.2 180.7,272.7 171.6,268.1 C170.9,253.1 167.2,232.1 167.2,232.1 L175.9,209.8 Z';
    const handRSil     = 'M172,267.8 C178.5,270.9 184,270.9 188.5,267.8 C191.5,273.3 190.5,278.5 185.5,283.4 C178.5,286.5 172.5,285.2 167.5,279.7 C166.5,275.5 168,271.5 172,267.8 Z';

    const outerPaths = [pigtailLSil, pigtailRSil, hairBackSil, bowLSil, bowRSil, earLSil, earRSil, headSil, hairFrontSil, neckSil, collarSil, bodySil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- HAI CHÙM TÓC & NỀN TÓC SAU (3 tông nâu hạt dẻ + nếp sóng chải) -->
      <path d="${pigtailLSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M48.5,102 C42.5,110 42.5,122 50.5,132" fill="none" stroke="${P.hairL}" stroke-width="1.6" opacity="0.72"/>
      <path d="${pigtailRSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M191.5,102 C197.5,110 197.5,122 189.5,132" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.58"/>
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M67,115 C61,95 70,62 120,56 C170,62 179,95 173,115 L167,119 L73,119 Z" fill="${P.hairD}" stroke="none"/>
      <!-- Cặp nơ đỏ xếp ly giữ hai chùm tóc -->
      <path d="${bowLSil}" fill="${P.bowL}" stroke="${P.bowStr}" stroke-width="1.7"/>
      <path d="M50.5,104 L56.5,106 M63.5,104 L58.5,106" fill="none" stroke="${P.bowStr}" stroke-width="1.3"/>
      <path d="${ovalPath(58.5, 106, 2.8, 2.8, 0, 0)}" fill="${P.bowD}" stroke="${P.bowStr}" stroke-width="1.3"/>
      <path d="${bowRSil}" fill="${P.bowL}" stroke="${P.bowStr}" stroke-width="1.7"/>
      <path d="M189.5,104 L183.5,106 M176.5,104 L181.5,106" fill="none" stroke="${P.bowStr}" stroke-width="1.3"/>
      <path d="${ovalPath(181.5, 106, 2.8, 2.8, 0, 0)}" fill="${P.bowD}" stroke="${P.bowStr}" stroke-width="1.3"/>

      <!-- ÁO ĐỒNG PHỤC HỒNG PASTEL (khối đổ bóng sườn, đường may vai, nẹp 2 cúc xà cừ & bảng tên) -->
      <path d="${bodySil}" fill="${P.blouseL}" stroke="${P.blouseStr}" stroke-width="2.1"/>
      <path d="M74,203 C78,229 78,259 76,288 L48,288 C47,249 52,223 62,211 C66,207 70,204 74,203 Z M166,203 C162,229 162,259 164,288 L192,288 C193,249 188,223 178,211 C174,207 170,204 166,203 Z" fill="${P.blouseM}" stroke="none"/>
      <path d="M174,207 C185,221 190,247 192,288 L178,288 C177,255 174,226 168,204 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
      <!-- Đường rap tay bồng học sinh + nẹp cài cúc giữa -->
      <path d="M84,203 C79,218 76,232 75,244 M156,203 C161,218 164,232 165,244" fill="none" stroke="${P.blouseStr}" stroke-width="1.6" opacity="0.68"/>
      <path d="M117,204 L123,204 L123,288 L117,288 Z" fill="${P.blouseM}" fill-opacity="0.55" stroke="none"/>
      <path d="M120,204 L120,288" fill="none" stroke="${P.blouseStr}" stroke-width="1.5"/>
      <path d="${ovalPath(120, 244, 2.9, 2.9, 0, 0)}" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 268, 2.9, 2.9, 0, 0)}" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <!-- Bảng tên học sinh bên ngực phải -->
      <path d="M138,226 L160,226 L160,237 L138,237 Z" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <path d="M138,226 L160,226 L160,229.5 L138,229.5 Z" fill="${P.badgeB}" stroke="none"/>
      <path d="M142,233 L156,233" fill="none" stroke="${P.badgeB}" stroke-width="1.4" opacity="0.8"/>

      <!-- HAI CÁNH TAY & BÀN TAY GỐC -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M55,274 C56.8,277.3 56.8,280.2 55,282.7 M61.2,274 C63,277.3 63.2,280.2 61.8,282.7 M176,271.7 C177.5,275.8 177.2,279.5 175.2,282.7 M182.2,271.7 C183.7,275.8 183.7,279.2 182.2,282" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      <path d="${armLSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
      <path d="M52,257 Q61,262 71,259" fill="none" stroke="${P.blouseStr}" stroke-width="1.6"/>
      <path d="${armRSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
      <path d="M171,257 Q180,261 188,257" fill="none" stroke="${P.blouseStr}" stroke-width="1.6"/>

      <!-- CỔ, CỔ ÁO SEN TRẮNG & KHĂN QUÀNG ĐỎ ĐỘI VIÊN -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,171 Q120,178 133,171 L133,177 Q120,184 107,177 Z" ${S.neckShade} stroke="none"/>
      <!-- Cổ sen trắng tròn cân hai bên -->
      <path d="${collarSil}" fill="${P.collarL}" stroke="${P.collarStr}" stroke-width="1.7"/>
      <path d="M120,190 L120,196" fill="none" stroke="${P.collarStr}" stroke-width="1.4"/>
      <!-- Khăn quàng đỏ dệt gọn sau cổ sen + nút thắt chính giữa x=120 & hai tà khăn lệch tự nhiên -->
      <path d="M98,186 C112,193 128,193 142,186 L142,192 C128,199 112,199 98,192 Z" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M117,196 L106,224 L115,223 L122,198 Z" fill="${P.scarfL}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M124,196 L134,225 L125,224 L119,198 Z" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M114,191 Q120,187 126,191 L125,200 Q120,203 115,200 Z" fill="${P.scarfHi}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M117,193 L123,196" fill="none" stroke="${P.scarfStr}" stroke-width="1.2" opacity="0.7"/>

      <!-- ĐẦU, TAI CÂN & NGŨ QUAN HỌC SINH LỚP 8 -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M66.5,121 C63,123.5 63,128 65.5,131 M173.5,121 C177,123.5 177,128 174.5,131" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M156.5,84 C167.5,95 171.5,116 167.5,137 C163.5,152 150.5,165 133.5,171 C146.5,162 156.5,149 159.5,129 C161.5,110 160.5,95 156.5,84 Z" fill="${P.skinM}" stroke="none"/>`)}
      <!-- Má hồng trẻ trung gouache -->
      ${S.blushPath(86, 136.5, 10.5, 6.2, -5, 0.48)}
      ${S.blushPath(154, 136.5, 10.5, 6.2, 5, 0.48)}

      <!-- LÔNG MÀY HẠT ĐẬU BẦU CÁCH THOÁNG DƯỚI MÁI TÓC (y=98..103) -->
      <g class="x-neutral">
        <path d="M86,101 C92,95 104,95 111,100 C109,103.5 103,103.5 98,103.5 C92,103.5 88,103.5 86,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M154,101 C148,95 136,95 129,100 C131,103.5 137,103.5 142,103.5 C148,103.5 152,103.5 154,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-happy">
        <path d="M85,97 C92,90 104,91 111,96 C109,99.5 103,99.5 97,99.5 C91,99.5 87,99.5 85,97 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M155,97 C148,90 136,91 129,96 C131,99.5 137,99.5 143,99.5 C149,99.5 153,99.5 155,97 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-annoy">
        <path d="M87,98 L112,106 L110,110 L86,102 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M153,98 L128,106 L130,110 L154,102 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>

      <!-- MẮT TO CHẤM MỰC ĐẶC + 1 NÉT MI ĐUÔI (cx=98 / 142, cy=117.5, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(98, 117.5, 3.8, 5.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(142, 117.5, 3.8, 5.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M94,114.5 L89.5,110.5 M146,114.5 L150.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M90.5,118.5 Q98,109 105.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M134.5,118.5 Q142,109 149.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M92,115.5 L88,112 M148,115.5 L152,112" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(98, 119, 3.6, 4.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(142, 119, 3.6, 4.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M90,110.5 L106,115 L106,118 L90,114 Z M150,110.5 L134,115 L134,118 L150,114 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M91,113 L106,117 M149,113 L134,117" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <!-- MŨI CÚC ÁO GỌN NHẮN (y=127..141.5) -->
      <path d="M120,127 C117.5,132 115,135.5 113.5,137.5 C113,140 115.5,141.5 120,141.5 C124.5,141.5 127,140 126.5,137.5 C125,135.5 122.5,132 120,127" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M115,139 Q120,141 125,139" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <!-- MIỆNG TƯƠI TẮN NÂNG CÂN GIỮA MŨI & CẰM (y=149..160) -->
      <g class="x-neutral">
        <path d="M107,149 Q120,156 133,149" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>
      <g class="x-happy">
        <path d="M105,146 C113,152 127,152 135,146 C134,158.5 127,162.5 120,162.5 C113,162.5 106,158.5 105,146 Z" fill="#d96759" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M108,147 Q120,151 132,147 L130,151 Q120,154 110,151 Z" fill="#fffdf7" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M108,154.5 Q120,148 132,154.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>

      <!-- MÁI TÓC RẼ GIỮA ĐẶC TRƯNG CỦA BÉ NA (3 tông + ánh lọn tóc) -->
      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M65,104 C63,77 81,56 120,54.5 C159,56 177,77 175,104 C169,85 153,73 128,74 C112,74 85,79 65,104 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M81,69 C105,61 135,61 159,69 M75,80 Q99,74 117,84 M165,80 Q141,74 127,84" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.72"/>
    `;

    return wrapTwoLayerSVG({
      id: 'bena',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 280 280',
      rootTransform: 'matrix(0.9, 0, 0, 0.9, 51.6, 28)',
      outerStrokeWidth: 5.15,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     5. ANH MINH · THỢ XÂY — Giữ form gốc custSVG(3) (-22 0 284 468)
        Adapt: mũ bảo hộ vàng có gân sống giữa & lưỡi trai vểnh, áo bảo hộ xanh
        công nhân có dải phản quang vàng chanh, cổ áo thun lót + 2 túi hộp trước ngực
        giắt bút chì thợ mộc & thước thép; hạ lông mày thoát lưỡi trai, bỏ spark trắng.
     ============================================================================ */
  function buildAnhMinhSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#efc99c', skinM:'#daab79', skinD:'#be8a58', skinStr:'#945f32',
      blush:'#e29073',
      hairL:'#52443a', hairM:'#3b312a', hairD:'#29211b', hairStr:'#211914',
      hatL:'#fad355', hatM:'#eeb628', hatD:'#cf9315', hatStr:'#946608',
      shirtL:'#8eb8de', shirtM:'#709ec9', shirtD:'#547fa8', shirtStr:'#3c6082',
      teeL:'#e8e3d6', teeStr:'#969184',
      hiVis:'#e8f27e', hiVisHi:'#f7fae1', hiVisStr:'#8d9938',
      pencil:'#e37436', pencilStr:'#944115', ruler:'#c9cfd4', rulerStr:'#6e7780',
      snap:'#dce1e6', snapStr:'#5e6873',
      eyeInk:'#221812', eyeCrease:'#543219', mouthStr:'#7c3f24', veinStr:'#d9634f'
    };
    const S = makeSkin('anhminh', uid, skinMode, P);

    const hatDomeSil = 'M62,76 Q62,28 120,28 Q178,28 178,76 Z';
    const hatBrimSil = 'M62.5,72 L177.5,72 C181.1,72 184,74.9 184,78.5 C184,82.1 181.1,85 177.5,85 L62.5,85 C58.9,85 56,82.1 56,78.5 C56,74.9 58.9,72 62.5,72 Z';
    const hairSil    = 'M61,103.6 Q57,81.7 68,67.9 Q87,50 120,50 Q153,50 172,67.9 Q183,81.7 179,103.6 Q175,105.5 172,99.6 L68,99.6 Q65,105.5 61,103.6 Z';
    const earLSil    = 'M64,95.6 Q51,93.6 53,108.6 Q55,121.6 68,119.6 Z';
    const earRSil    = 'M176,95.6 Q189,93.6 187,108.6 Q185,121.6 172,119.6 Z';
    const headSil    = 'M68,95.6 Q64,56 120,54 Q176,56 172,95.6 Q178,131.3 165.5,151.1 Q152,165.5 120,165.5 Q88,165.5 74.5,151.1 Q62,131.3 68,95.6 Z';
    const neckSil    = 'M100,154 Q102,174 96,194 Q120,206 144,194 Q138,174 140,154 Z';
    const torsoSil   = 'M96,184 C72,188 44,194 26,204 L34,252 L48,252 C52,276 56,296 58,314 C56,348 53,378 52,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,252 L206,252 L214,204 C196,194 168,188 144,184 Q120,202 96,184 Z';
    const armLSil    = 'M40,214 L26,204 C12,216 10,240 11,268 C12,288 13,302 14,312 C11,334 14,366 22,398 Q33.5,404 45,396 C47,366 49,336 48,312 C49,292 50,272 49,252 C48,236 45,222 40,214 Z';
    const handLSil   = 'M24,395 C20,408 19,424 21,436 C23,446 27,452 32,452 C36,452 39,446 40,435 C41,428 42,424 43,420 C46,423 50,420 50,412 C49,405 46,399 43,394 Z';
    const armRSil    = 'M200,214 L214,204 C228,216 230,240 229,268 C228,288 227,302 226,312 C229,334 226,366 218,398 Q206.5,404 195,396 C193,366 191,336 192,312 C191,292 190,272 191,252 C192,236 195,222 200,214 Z';
    const handRSil   = 'M216,395 C220,408 221,424 219,436 C217,446 213,452 208,452 C204,452 201,446 200,435 C199,428 198,424 197,420 C194,423 190,420 190,412 C191,405 194,399 197,394 Z';

    const outerPaths = [hairSil, earLSil, earRSil, headSil, hatDomeSil, hatBrimSil, neckSil, torsoSil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- THÂN ÁO BẢO HỘ CÔNG TRÌNH XANH DƯƠNG + ÁO THUN LÓT TRONG + DẢI PHẢN QUANG + 2 TÚI HỘP -->
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M48,250 C58,284 62,310 60,340 C58,366 56,386 55,404 L52,404 C53,378 56,348 58,314 C56,296 52,276 48,250 Z M192,250 C182,284 178,310 180,340 C182,366 184,386 185,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,250 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M168,191 C182,197 195,202 204,207 L190,262 L178,306 L186,404 L170,404 C172,356 173,310 172,272 C173,240 172,212 168,191 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>

      <!-- Nẹp áo giữa có nút bấm kim loại + đường chần -->
      <path d="M116,208 L124,208 L124,404 L116,404 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 224, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>
      <path d="${ovalPath(120, 266, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>
      <path d="${ovalPath(120, 314, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>
      <path d="${ovalPath(120, 362, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>

      <!-- Dải phản quang bảo hộ vàng chanh ngang ngực & bụng -->
      <path d="M51,226 L116,228 L116,236 L52,234 Z M124,228 L189,226 L188,234 L124,236 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.3"/>
      <path d="M51.5,229 L116,231 M124,231 L188.5,229" fill="none" stroke="${P.hiVisHi}" stroke-width="1.8"/>
      <path d="M56,336 L116,336 L116,345 L55,345 Z M124,336 L184,336 L185,345 L124,345 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.3"/>
      <path d="M55.5,339.5 L116,339.5 M124,339.5 L184.5,339.5" fill="none" stroke="${P.hiVisHi}" stroke-width="1.8"/>

      <!-- Hai túi hộp bảo hộ có nắp khuy bấm; túi ngực trái giắt bút chì thợ mộc cam & thước thép -->
      <path d="M73,262 L73,245 L79,245 L79,262 Z" fill="${P.pencil}" stroke="${P.pencilStr}" stroke-width="1.3"/>
      <path d="M84,262 L84,242 L91,242 L91,262 Z" fill="${P.ruler}" stroke="${P.rulerStr}" stroke-width="1.3"/>
      <path d="M68,260 L102,260 L102,298 Q85,302 68,298 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="M67,260 L103,260 L101,271 L85,274 L69,271 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(85, 269, 2.3, 2.3, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.1"/>
      <path d="M138,260 L172,260 L172,298 Q155,302 138,298 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="M137,260 L173,260 L171,271 L155,274 L139,271 Z" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(155, 269, 2.3, 2.3, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.1"/>

      <!-- HAI CÁNH TAY ÁO BẢO HỘ + BĂNG PHẢN QUANG CỔ TAY + BÀN TAY -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M43,404 C42,411 42,416 43,420 M27,430 C27,439 27,446 26,450 M33,430 C33,440 33,447 32,451 M38,428 C38,437 38,444 37,448 M197,404 C198,411 198,416 197,420 M213,430 C213,439 213,446 214,450 M207,430 C207,440 207,447 208,451 M202,428 C202,437 202,444 203,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${armLSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M44,220 C48,252 47,298 45,396 L38,399 C40,310 41,254 44,220 Z" fill="${P.shirtM}" fill-opacity="0.7" stroke="none"/>
      <path d="M18,368 L47,366 L46,374 L19,376 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.2"/>
      <path d="M36,312 Q42,316 48,312 M21,389 Q33.5,395 45.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="${armRSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M196,220 C192,252 193,298 195,396 L202,399 C200,310 199,254 196,220 Z" fill="${P.shirtD}" fill-opacity="0.65" stroke="none"/>
      <path d="M193,366 L222,368 L221,376 L194,374 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.2"/>
      <path d="M204,312 Q198,316 192,312 M219,389 Q206.5,395 194.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6"/>

      <!-- CỔ, ÁO THUN LÓT CỔ TRÒN & VE CỔ ÁO BẢO HỘ -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M101,164 Q120,175 139,164 L139,174 Q120,185 101,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M95,184 Q120,201 145,184 L147,193 Q120,211 93,193 Z" fill="${P.teeL}" stroke="${P.teeStr}" stroke-width="1.7"/>
      <path d="M101,182 L120,206 L104,214 L88,195 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="M139,182 L120,206 L136,214 L152,195 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.7"/>

      <!-- TÓC NGẮN, TÓC MAI CÂN, TAI & KHUÔN MẶT RẮN RỎI -->
      <path d="${hairSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M62,102 C58.5,105 58.5,110 61,114 M178,102 C181.5,105 181.5,110 179,114" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      <!-- Bóng khối má phải + bóng đổ vành mũ bảo hộ ngang trán (y=84..91) -->
      ${S.flatOnly(`<path d="M158,75 C171,89 173,115 167,139 C162,154 149,162 131,164 C146,157 157,144 160,124 C162,104 161,88 158,75 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M67,83 L173,83 L172,92 Q120,88 68,92 Z" ${S.brimShade()} stroke="none"/>
      <!-- Tóc mai ôm thái dương hai bên gọn gàng -->
      <path d="M67,84 L76,84 L74,104 Q70,106 67,101 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.6"/>
      <path d="M173,84 L164,84 L166,104 Q170,106 173,101 Z" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="1.6"/>
      <!-- Má ửng rám nắng nhẹ -->
      ${S.blushPath(87, 132, 11.5, 7.2, 0, 0.32)}
      ${S.blushPath(153, 132, 11.5, 7.2, 0, 0.32)}

      <!-- LÔNG MÀY RẬM ĐẬM HẠ XUỐNG DƯỚI BÓNG LƯỠI TRAI (y=93..99) -->
      <g class="x-neutral">
        <path d="M76,94 L113,97 L111,103 L75,99 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M164,94 L127,97 L129,103 L165,99 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
      </g>
      <g class="x-happy">
        <path d="M76,90 L113,93 L111,99 L75,95 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M164,90 L127,93 L129,99 L165,95 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
      </g>
      <g class="x-annoy">
        <path d="M77,92 L114,101 L112,106 L76,97 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M163,92 L126,101 L128,106 L164,97 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M153,104 L156,98 L159,104 M160,106 L163,100" fill="none" stroke="${P.veinStr}" stroke-width="1.9"/>
      </g>

      <!-- MẮT NHEO TỈNH TÁO (cx=98 / 142, cy=109, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(98, 109, 3.5, 4.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(142, 109, 3.5, 4.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M90,105 Q98,102.5 106,105 M134,105 Q142,102.5 150,105" fill="none" stroke="${P.eyeCrease}" stroke-width="1.7"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M90,110 Q98,101.5 106,110" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M134,110 Q142,101.5 150,110" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(98, 110.5, 3.4, 3.6, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(142, 110.5, 3.4, 3.6, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M90,103 L106,107.5 L106,110 L90,106 Z M150,103 L134,107.5 L134,110 L150,106 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M90,105 L106,109 M150,105 L134,109" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <!-- MŨI RỘNG THẲNG (y=114..138.5) -->
      <path d="M120,114 C116.5,123 112.5,128.5 109.5,132 C108.5,136 112.5,138.5 120,138.5 C127.5,138.5 131.5,136 130.5,132 C127.5,128.5 123.5,123 120,114" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M112.5,134.5 Q120,137.5 127.5,134.5" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <!-- MIỆNG & NẾP CẰM (y=145..159) -->
      <g class="x-neutral">
        <path d="M105,145 Q120,151 135,145" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/>
      </g>
      <g class="x-happy">
        <path d="M103,142 C112,147 128,147 137,142 C135,155.5 128,159 120,159 C112,159 105,155.5 103,142 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M106,143 Q120,147 134,143 L132,148 Q120,151 108,148 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M105,151 Q120,143 135,151" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/>
      </g>
      <path d="M114,158.5 Q120,161.5 126,158.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.68"/>

      <!-- MŨ BẢO HỘ CÔNG TRƯỜNG VÀNG RỰC + GÂN ĐỈNH & VÀNH LƯỠI TRAI ĐÚC -->
      <path d="${hatDomeSil}" fill="${P.hatM}" stroke="${P.hatStr}" stroke-width="2.1"/>
      <path d="M64,72 Q66,31 114,29 L113,72 Z" fill="${P.hatL}" stroke="none"/>
      <path d="M126,29 Q176,31 178,74 L148,74 C146,54 140,39 126,29 Z" fill="${P.hatD}" stroke="none"/>
      <!-- Sống gân giữa + hai gân bên bảo hộ -->
      <path d="M113,29 v43 h14 v-43 q-7,-2 -14,0 z" fill="${P.hatL}" stroke="${P.hatStr}" stroke-width="1.6"/>
      <path d="M84,42 C80,52 78,61 78,70 M156,42 C160,52 162,61 162,70" fill="none" stroke="${P.hatStr}" stroke-width="1.4" opacity="0.68"/>
      <!-- Lưỡi trai đúc nổi + bóng cạnh dưới -->
      <path d="${hatBrimSil}" fill="${P.hatL}" stroke="${P.hatStr}" stroke-width="2"/>
      <path d="M62.5,80 L177.5,80 C180.5,80 182.8,81.2 183.4,82.5 C182.4,84 180.1,85 177.5,85 L62.5,85 C59.9,85 57.6,84 56.6,82.5 C57.2,81.2 59.5,80 62.5,80 Z" fill="${P.hatD}" fill-opacity="0.55" stroke="none"/>
    `;

    return wrapTwoLayerSVG({
      id: 'anhminh',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 468',
      rootTransform: 'matrix(1.07, 0, 0, 1.02, -8.4, -5.6)',
      outerStrokeWidth: 4.45,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     6. CÔ LAN · Y TÁ TRẠM XÁ — Giữ form gốc custSVG(4) (0 0 200 280, overflow visible)
        Adapt: tóc xõa ngang vai 3 tông mượt + kẹp tóc ngọc hà, blouse y tá xanh
        bạc hà cổ bẻ ngà + phù hiệu chữ thập đỏ, ống nghe y tế vắt liền cổ & mặt
        tròn bạc; cân kính chữ nhật bo góc + mắt chấm đặc bỏ spark trắng.
     ============================================================================ */
  function buildCoLanSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae4ce', skinM:'#efcca8', skinD:'#dfa97b', skinStr:'#b57650',
      blush:'#ec9c87',
      hairL:'#544339', hairM:'#3b2f28', hairD:'#251c17', hairStr:'#1f1612',
      clipL:'#dff5f2', clipStr:'#5b8f8a',
      scrubL:'#75c9c2', scrubM:'#56ada6', scrubD:'#3d8c86', scrubStr:'#2c6b66',
      lapelL:'#fbf8f0', lapelD:'#ece6d8', lapelStr:'#b0aba0',
      glassF:'#466369', glassHi:'#789ca3',
      tubeL:'#6f7985', tubeD:'#4b535c', tubeStr:'#2e343b',
      metalL:'#e3e7ea', metalM:'#bac2c9', metalD:'#8e979e', metalStr:'#555d66',
      cross:'#d9364a', crossStr:'#961f2e',
      eyeInk:'#221712', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a04c42',
      pantL:'#f0f4f3', pantM:'#dce4e2', pantD:'#c2cecb', pantStr:'#5b7674',
      boardL:'#8f6343', boardM:'#734c31', boardStr:'#5a3922', paperL:'#fbfcfa', paperStr:'#b5c2bf'
    };
    const S = makeSkin('colan', uid, skinMode, P);

    const hairBackSil   = 'M60,97.2 C50,57.9 74,30.4 120,30.4 C166,30.4 190,57.9 180,97.2 C184,126.7 182,156.2 174,179.8 C166,183.7 156,179.8 152,169.9 L88,169.9 C84,179.8 74,183.7 66,179.8 C58,156.2 56,126.7 60,97.2 Z';
    const hairFrontSil  = 'M65.5,97.2 C59.5,65.8 80,36.3 120,34.4 C160,36.3 180.5,65.8 174.5,97.2 C168.5,77.6 158,63.8 141,56 C116,67.8 84,73.7 65.5,97.2 Z';
    const earLSil       = 'M65,95.3 Q52,93.3 54,108.3 Q56,121.3 69,119.3 Z';
    const earRSil       = 'M175,95.3 Q188,93.3 186,108.3 Q184,121.3 171,119.3 Z';
    const headSil       = 'M69,95.3 Q65,55.5 120,54 Q175,55.5 171,95.3 Q174,127.5 159.5,147.5 Q145,164.5 120,164.5 Q95,164.5 80.5,147.5 Q66,127.5 69,95.3 Z';
    const neckSil       = 'M106,152 Q107.5,167 105,184 Q120,192 135,184 Q132.5,167 134,152 Z';
    const stethNeckSil  = 'M98,176 C92,182 90,192 92,204 L148,204 C150,192 148,182 142,176 Z';
    const bodySil       = 'M104,176 Q76,184 62,199 C59,215 66,240 74,268 C68,296 60,324 59,356 Q78,360 116,359 L120,352 L124,359 Q162,360 181,356 C180,324 172,296 166,268 C174,240 181,215 178,199 Q164,184 136,176 Q120,187 104,176 Z';
    const pantSil       = 'M70,350 L68,398 Q93,401 116,398 L120,362 L124,398 Q147,401 172,398 L170,350 Z';
    const armLSil       = 'M67,197 Q49,204 44,234 Q39,264 43,279 Q50,287 63,284 Q66,262 67,234 Q68,205 67,197 Z';
    const forearmLSil   = 'M44,278 Q46,298 63,306 Q77,311 89,306 Q93,302 91,297 Q85,293 74,295 Q64,292 61,279 Z';
    const boardSil      = 'M52,256 C52,253.5 54,252 56.5,252 L89.5,252 C92,252 94,253.5 94,256 L94,312 C94,314.5 92,316 89.5,316 L56.5,316 C54,316 52,314.5 52,312 Z';
    const handLSil      = 'M73,294 Q83,292 92,296 Q96,302 92,308 Q83,312 73,307 Q69,300 73,294 Z';
    const armRSil       = 'M172,197 Q190,203 196,234 Q200,264 198,298 Q186,302 175,297 Q175,264 170,232 Q166,204 172,197 Z';
    const handRSil      = 'M177,299 Q176,336 177,366 Q175,382 178,399 Q181,412 187,414 Q192,414 195,407 Q198,396 198,382 Q198,365 196,334 Q196,308 196,299 Z';

    const outerPaths = [hairBackSil, earLSil, earRSil, headSil, hairFrontSil, stethNeckSil, neckSil, pantSil, bodySil, armLSil, forearmLSil, boardSil, handLSil, armRSil, handRSil];

    const glassL = 'M90,95 L107,95 C110.9,95 114,98.1 114,102 L114,109 C114,112.9 110.9,116 107,116 L90,116 C86.1,116 83,112.9 83,109 L83,102 C83,98.1 86.1,95 90,95 Z';
    const glassR = 'M133,95 L150,95 C153.9,95 157,98.1 157,102 L157,109 C157,112.9 153.9,116 150,116 L133,116 C129.1,116 126,112.9 126,109 L126,102 C126,98.1 129.1,95 133,95 Z';

    const innerMarkup = `
      <!-- TÓC XÕA NGANG VAI (3 mảng nâu gỗ đậm + sớ tóc chải mượt hai bên) -->
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M71,108 L169,108 L172,176 C164,180 156,177 151,169 L89,169 C84,177 76,180 68,176 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M68,122 C66,144 68,164 72,177 M172,122 C174,144 172,164 168,177 M162,118 C164,142 162,162 159,175 M78,122 C76,142 78,162 81,174" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.72"/>

      <!-- QUẦN TÂY Y TÁ NGÀ & ÁO BLOUSE XANH BẠC HÀ CHIẾT EO THON -->
      <path d="${pantSil}" fill="${P.pantL}" stroke="${P.pantStr}" stroke-width="2"/>
      <path d="M120,354 L120,398 M71,354 L76,398 L68,398 L70,350 Z M169,354 L164,398 L172,398 L170,350 Z" fill="${P.pantM}" stroke="${P.pantStr}" stroke-width="1.4" opacity="0.65"/>
      <path d="${bodySil}" fill="${P.scrubL}" stroke="${P.scrubStr}" stroke-width="2.1"/>
      <path d="M72,196 C72,224 76,248 83,268 C78,298 73,328 71,357 L59,356 C61,324 68,296 74,268 C66,240 60,214 62,199 C65,197 68,196 72,196 Z M168,196 C168,224 164,248 157,268 C162,298 167,328 169,357 L181,356 C179,324 172,296 166,268 C174,240 180,214 178,199 C175,197 172,196 168,196 Z" fill="${P.scrubM}" stroke="none"/>
      <path d="M172,202 C179,220 174,244 166,268 C173,296 180,324 181,356 L166,357 C165,326 160,298 154,268 C162,244 166,222 164,199 Z" fill="${P.scrubD}" fill-opacity="0.52" stroke="none"/>
      <!-- Đường rã ngực chiết eo, nẹp 4 cúc ngọc, túi hông phải & bút y tế -->
      <path d="M92,212 C86,238 83,254 85,269 C83,296 79,326 77,354 M148,212 C154,238 157,254 155,269 C157,296 161,326 163,354 M120,202 L120,351" fill="none" stroke="${P.scrubStr}" stroke-width="1.5" opacity="0.65"/>
      <path d="${ovalPath(120, 224, 2.8, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 254, 2.8, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 284, 2.8, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 314, 2.8, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="M141,304 L169,304 L169,336 Q169,341 163,341 L147,341 Q141,341 141,336 Z" fill="${P.scrubM}" stroke="${P.scrubStr}" stroke-width="1.5"/>
      <path d="M141,308 L169,308" fill="none" stroke="${P.lapelL}" stroke-width="1.5" opacity="0.8"/>
      <path d="M161,294 L164,294 L164,305 L161,305 Z" fill="${P.metalL}" stroke="${P.metalStr}" stroke-width="1.1"/>

      <!-- Phù hiệu chữ thập đỏ trạm xá bên ngực phải -->
      <path d="M150,208 L167,208 C169.2,208 171,209.8 171,212 L171,225 C171,227.2 169.2,229 167,229 L150,229 C147.8,229 146,227.2 146,225 L146,212 C146,209.8 147.8,208 150,208 Z" fill="#ffffff" stroke="${P.scrubStr}" stroke-width="1.5"/>
      <path d="M156.5,213 L160.5,213 L160.5,216.5 L164,216.5 L164,220.5 L160.5,220.5 L160.5,224 L156.5,224 L156.5,220.5 L153,220.5 L153,216.5 L156.5,216.5 Z" fill="${P.cross}" stroke="${P.crossStr}" stroke-width="0.9"/>

      <!-- TAY PHẢI XUÔI TỰ NHIÊN & TAY TRÁI ÔM BẢNG KẸP HỒ SƠ Y TÁ -->
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M182,390 Q183,404 185,412 M188,391 Q189,405 190,411 M193,388 Q194,400 194,407 M178,378 Q182,386 181,394" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      <path d="${armRSil}" fill="${P.scrubM}" stroke="${P.scrubStr}" stroke-width="2"/>
      <path d="M175,291 Q186,295 198,291 L198,301 Q186,305 175,301 Z" fill="${P.lapelD}" stroke="${P.scrubStr}" stroke-width="1.5"/>

      <path d="${forearmLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${armLSil}" fill="${P.scrubL}" stroke="${P.scrubStr}" stroke-width="2"/>
      <path d="M42,272 Q53,277 64,273 L64,282 Q53,286 43,281 Z" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.5"/>
      <path d="${boardSil}" fill="${P.boardL}" stroke="${P.boardStr}" stroke-width="1.8"/>
      <path d="M87,252 L89.5,252 C92,252 94,253.5 94,256 L94,312 C94,314.5 92,316 89.5,316 L87,316 Z" fill="${P.boardM}" stroke="none"/>
      <path d="M57,258 L89,258 L89,309 L57,309 Z" fill="${P.paperL}" stroke="${P.paperStr}" stroke-width="1.1"/>
      <path d="M62,268 L84,268 M62,276 L82,276 M62,284 L79,284" fill="none" stroke="${P.scrubStr}" stroke-width="1.2" opacity="0.45"/>
      <path d="M65,251 L81,251 L80,259 L66,259 Z" fill="${P.metalM}" stroke="${P.metalStr}" stroke-width="1.2"/>
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M77,298 Q84,297 90,299 M76,303 Q83,302 89,304" fill="none" stroke="${P.skinStr}" stroke-width="1.2"/>

      <!-- CỔ, VE CỔ ÁO TRẮNG NGÀ & ỐNG NGHE Y TẾ -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,162 Q120,171 133,162 L133,169 Q120,177 107,169 Z" ${S.neckShade} stroke="none"/>
      <path d="M100,177 Q120,186 140,177 L120,202 Z" fill="${P.lapelL}" stroke="${P.lapelStr}" stroke-width="1.5"/>
      <path d="M100,180 L120,200 L106,214 Q90,206 88,192 Z" fill="${P.lapelL}" stroke="${P.lapelStr}" stroke-width="1.6"/>
      <path d="M140,180 L120,200 L134,214 Q150,206 152,192 Z" fill="${P.lapelD}" stroke="${P.lapelStr}" stroke-width="1.6"/>
      <!-- Ống nghe y tế vắt vòng quanh cổ -->
      <path d="M98,179 C89,192 89,213 102,225" fill="none" stroke="${P.tubeStr}" stroke-width="5.2"/>
      <path d="M98,179 C89,192 89,213 102,225" fill="none" stroke="${P.tubeL}" stroke-width="2.6"/>
      <path d="M142,179 C151,193 149,214 137,221 Q124,227 110,225" fill="none" stroke="${P.tubeStr}" stroke-width="5.2"/>
      <path d="M142,179 C151,193 149,214 137,221 Q124,227 110,225" fill="none" stroke="${P.tubeD}" stroke-width="2.6"/>
      <!-- Đầu ống nghe kim loại 2 vòng đồng tâm -->
      <path d="${ovalPath(106, 228, 7.2, 7.2, 0, 0)}" fill="${P.metalL}" stroke="${P.metalStr}" stroke-width="1.6"/>
      <path d="${ovalPath(106, 228, 4.4, 4.4, 0, 0)}" fill="${P.metalM}" stroke="${P.metalStr}" stroke-width="1.2"/>
      <path d="${ovalPath(106, 228, 1.9, 1.9, 0, 0)}" fill="${P.metalD}" stroke="none"/>

      <!-- ĐẦU, TAI CÂN & NGŨ QUAN CÔ Y TÁ HIỀN HẬU -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M63,102 C59.5,105 59.5,110 62,114 M177,102 C180.5,105 180.5,110 178,114" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M157,73 C169,86 172,108 168,129 C163,144 151,157 134,163 C147,154 157,141 160,122 C162,103 161,86 157,73 Z" fill="${P.skinM}" stroke="none"/>`)}
      <!-- Má hồng dịu kiểu gouache -->
      ${S.blushPath(87, 130, 10.5, 6.2, -4, 0.45)}
      ${S.blushPath(153, 130, 10.5, 6.2, 4, 0.45)}

      <!-- Tròng kính mảnh thanh lịch -->
      <path d="${glassL}" fill="#e6f4f5" fill-opacity="0.25" stroke="none"/>
      <path d="${glassR}" fill="#e6f4f5" fill-opacity="0.25" stroke="none"/>

      <!-- MẮT NỮ CHẤM MỰC ĐẶC + 1 NÉT MI MỀM (cx=98.5 / 141.5, cy=105.5, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(98.5, 105.5, 3.4, 4.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141.5, 105.5, 3.4, 4.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M94.8,102 L90.3,98.2 M145.2,102 L149.7,98.2" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M91.5,106.5 Q98.5,97.5 105.5,106.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M134.5,106.5 Q141.5,97.5 148.5,106.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M92.5,103.5 L88.5,100 M147.5,103.5 L151.5,100" fill="none" stroke="${P.eyeInk}" stroke-width="1.7"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(98.5, 107, 3.3, 4.2, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141.5, 107, 3.3, 4.2, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M90.5,99 L106.5,103.5 L106.5,106 L90.5,102 Z M149.5,99 L133.5,103.5 L133.5,106 L149.5,102 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M91.5,101 L106.5,105 M148.5,101 L133.5,105" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <!-- Phản quang kính chéo & Gọng kính thanh lịch màu xám ngọc (cy=95..116) -->
      <path d="M89,102 L97,96 L100,97 L91,105 Z M132,102 L140,96 L143,97 L134,105 Z" fill="#ffffff" fill-opacity="0.52" stroke="none"/>
      <path d="${glassL}" fill="none" stroke="${P.glassF}" stroke-width="2.2"/>
      <path d="${glassR}" fill="none" stroke="${P.glassF}" stroke-width="2.2"/>
      <path d="M114,104 L126,104 M66,101 Q74,97 83,100 M174,101 Q166,97 157,100" fill="none" stroke="${P.glassF}" stroke-width="2"/>
      <path d="M89,95.5 L108,95.5 M132,95.5 L151,95.5" fill="none" stroke="${P.glassHi}" stroke-width="1"/>

      <!-- LÔNG MÀY MẢNH THANH TÚ (y=86..90) -->
      <g class="x-neutral">
        <path d="M83,89 Q98,84 113,88 Q111,91 98,90 Q88,89.5 83,89 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M157,89 Q142,84 127,88 Q129,91 142,90 Q152,89.5 157,89 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M82,86 Q98,80 113,85 Q111,88 98,87 Q87,86.5 82,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M158,86 Q142,80 127,85 Q129,88 142,87 Q153,86.5 158,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-annoy">
        <path d="M83,87 L114,94 L112,97.5 L82,90.5 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M157,87 L126,94 L128,97.5 L158,90.5 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>

      <!-- MŨI THANH (y=115.5..134.5) & NỤ CƯỜI YÊN BÌNH (y=141..147) -->
      <path d="M120,115.5 C117.5,123 115,127.5 113.5,130.5 C113,133 115.5,134.5 120,134.5 C124.5,134.5 127,133 126.5,130.5 C125,127.5 122.5,123 120,115.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.7"/>
      <path d="M115,132 Q120,134 125,132" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral">
        <path d="M107,141 Q120,149 133,141" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/>
      </g>
      <g class="x-happy">
        <path d="M105,139 C113,145 127,145 135,139 C134,151.5 127,155.5 120,155.5 C113,155.5 106,151.5 105,139 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M108,140 Q120,144 132,140 L130,144 Q120,147 110,144 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M107,147 Q120,140 133,147" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/>
      </g>

      <!-- MÁI TÓC RẼ NGÔI LỆCH & KẸP TÓC NGỌC HÀ -->
      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M66.5,90 C64.5,62 85,37 120,35.5 C153,37 172,56 173.5,84 C162,67 150,58 140.5,55 C117,67 86,73 66.5,90 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M140.5,56 L145.5,45 M87,46 Q117,36 149,46 M133,54 Q110,62 87,70" fill="none" stroke="#7a6a5c" stroke-width="1.5" opacity="0.65"/>
      <!-- Kẹp tóc màu ngọc hà gọn bên thái dương trái -->
      <g transform="rotate(-18 92 63)">
        <path d="M84,61 L100,61 C101.3,61 102.4,62.1 102.4,63.4 C102.4,64.7 101.3,65.8 100,65.8 L84,65.8 C82.7,65.8 81.6,64.7 81.6,63.4 C81.6,62.1 82.7,61 84,61 Z" fill="${P.clipL}" stroke="${P.clipStr}" stroke-width="1.4"/>
      </g>
    `;

    return wrapTwoLayerSVG({
      id: 'colan',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 448',
      rootTransform: 'matrix(0.94, 0, 0, 0.99, 7.2, 2.8)',
      outerStrokeWidth: 4.8,
      overflowVisible: true,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     7. ÔNG SÁU · CHỦ AO CÁ — Giữ form gốc custSVG(5) (-22 0 284 468)
        Adapt: vầng trán hói ấm + chỏm tóc mai bạc 3 tông có sớ tóc, áo gi-lê
        xanh ô-liu khoác ngoài sơ mi trắng ngà dài tay (có măng-sét, 2 túi hộp,
        giấy đo pH ao cá & phù hiệu vải bố thêu cá chép xanh), cân mày rậm –
        mắt nhỏ nheo bỏ spark trắng – mũi củ tỏi & nụ cười nâng thoáng.
     ============================================================================ */
  function buildOngSauSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f3d8bc', skinM:'#e2ba8e', skinD:'#c48f5c', skinStr:'#966136',
      blush:'#e28a6c',
      hairL:'#f0eee6', hairM:'#c6c4ba', hairD:'#9c9a90', hairStr:'#6b6960',
      browL:'#8f8c82', browStr:'#57554d',
      shirtL:'#f7f2e4', shirtM:'#eae2ce', shirtD:'#d5cbb4', shirtStr:'#8c826d',
      vestL:'#869457', vestM:'#6e7c42', vestD:'#556130', vestStr:'#3e4821',
      horn:'#cfc09a', hornStr:'#6e5e3e',
      eyeInk:'#221812', eyeCrease:'#613a1f', mouthStr:'#7d4029', veinStr:'#d9634f'
    };
    const S = makeSkin('ongsau', uid, skinMode, P);

    const hairLSil   = 'M65.5,94 C61.5,84 63.5,74 69.5,70 C73.5,74 73.5,84 71.5,94 Z';
    const hairRSil   = 'M174.5,94 C178.5,84 176.5,74 170.5,70 C166.5,74 166.5,84 168.5,94 Z';
    const earLSil    = 'M64.5,92 Q51.5,90 53.5,105 Q55.5,118 68.5,116 Z';
    const earRSil    = 'M175.5,92 Q188.5,90 186.5,105 Q184.5,118 171.5,116 Z';
    const headSil    = 'M68.5,96 Q64.5,56 120,54 Q175.5,56 171.5,96 Q175.5,130 160.5,150 Q146,168.5 120,168.5 Q94,168.5 79.5,150 Q64.5,130 68.5,96 Z';
    const neckSil    = 'M100,154 Q102,174 96,194 Q120,206 144,194 Q138,174 140,154 Z';
    const collarSil  = 'M96,184 L99,177 Q120,189 141,177 L144,184 Q120,198 96,184 Z';
    const torsoSil   = 'M96,184 C72,188 44,194 26,204 L34,252 L48,252 C52,276 56,296 58,314 C56,348 53,378 52,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,252 L206,252 L214,204 C196,194 168,188 144,184 Q120,202 96,184 Z';
    const armLSil    = 'M40,214 L26,204 C12,216 10,240 11,268 C12,288 13,302 14,312 C11,334 14,366 22,398 Q33.5,404 45,396 C47,366 49,336 48,312 C49,292 50,272 49,252 C48,236 45,222 40,214 Z';
    const handLSil   = 'M24,395 C20,408 19,424 21,436 C23,446 27,452 32,452 C36,452 39,446 40,435 C41,428 42,424 43,420 C46,423 50,420 50,412 C49,405 46,399 43,394 Z';
    const armRSil    = 'M200,214 L214,204 C228,216 230,240 229,268 C228,288 227,302 226,312 C229,334 226,366 218,398 Q206.5,404 195,396 C193,366 191,336 192,312 C191,292 190,272 191,252 C192,236 195,222 200,214 Z';
    const handRSil   = 'M216,395 C220,408 221,424 219,436 C217,446 213,452 208,452 C204,452 201,446 200,435 C199,428 198,424 197,420 C194,423 190,420 190,412 C191,405 194,399 197,394 Z';

    const outerPaths = [hairLSil, hairRSil, earLSil, earRSil, headSil, neckSil, collarSil, torsoSil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- GI-LÊ XANH RÊU TRẦM GỌN SẠCH + ÁO ĐŨI CỔ TÀU NGÀ ẤM -->
      <path d="${torsoSil}" fill="${P.vestL}" stroke="${P.vestStr}" stroke-width="2.1"/>
      <path d="M48,250 C58,284 62,310 60,340 C58,366 56,386 55,404 L52,404 C53,378 56,348 58,314 C56,296 52,276 48,250 Z M192,250 C182,284 178,310 180,340 C182,366 184,386 185,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,250 Z" fill="${P.vestD}" fill-opacity="0.58" stroke="none"/>
      <path d="M120,240 L144,184 C168,188 196,194 214,204 L206,252 L192,252 C188,276 184,296 182,314 C184,348 187,378 188,404 L120,404 Z" fill="${P.vestM}" fill-opacity="0.68" stroke="none"/>
      <path d="M168,191 C182,197 195,202 204,207 L190,262 L178,306 L186,404 L170,404 C172,356 173,310 172,272 C173,240 172,212 168,191 Z" fill="${P.vestD}" fill-opacity="0.45" stroke="none"/>
      <!-- Nẹp cài giữa & 3 cúc sừng mờ -->
      <path d="M116.5,240 L123.5,240 L123.5,404 L116.5,404 Z" fill="${P.vestD}" fill-opacity="0.34" stroke="none"/>
      <path d="M120,240 L120,404" fill="none" stroke="${P.vestStr}" stroke-width="1.5" opacity="0.72"/>
      <path d="${ovalPath(120, 260, 3.2, 3.2, 0, 0)}" fill="${P.horn}" stroke="${P.hornStr}" stroke-width="1.35"/>
      <path d="${ovalPath(120, 304, 3.2, 3.2, 0, 0)}" fill="${P.horn}" stroke="${P.hornStr}" stroke-width="1.35"/>
      <path d="${ovalPath(120, 348, 3.2, 3.2, 0, 0)}" fill="${P.horn}" stroke="${P.hornStr}" stroke-width="1.35"/>
      <!-- Hai túi đáp phẳng miệng gọn phía dưới (bỏ nắp cúc, túi ngực, giấy pH & phù hiệu cá) -->
      <path d="M64,326 L100,326 L100,362 Q82,366 64,362 Z" fill="${P.vestL}" stroke="${P.vestStr}" stroke-width="1.6"/>
      <path d="M64,332 L100,332" fill="none" stroke="${P.vestStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="M140,326 L176,326 L176,362 Q158,366 140,362 Z" fill="${P.vestM}" stroke="${P.vestStr}" stroke-width="1.6"/>
      <path d="M140,332 L176,332" fill="none" stroke="${P.vestStr}" stroke-width="1.2" opacity="0.65"/>

      <!-- CỔ, ÁO ĐŨI CỔ TÀU NGÀ ẤM & NẸP VIỀN CHỮ V GI-LÊ -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M101,164 Q120,175 139,164 L139,174 Q120,185 101,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M96,184 Q120,198 144,184 L120,240 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M120,192 L144,184 L120,240 Z" fill="${P.shirtM}" fill-opacity="0.65" stroke="none"/>
      <path d="M120,193 L120,238" fill="none" stroke="${P.shirtStr}" stroke-width="1.3" opacity="0.65"/>
      <path d="${ovalPath(120, 209, 2.1, 2.1, 0, 0)}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.1"/>
      <path d="M96,184 L99,177 Q109,184 119.2,186.5 L118,194 Q106,191 96,184 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="M144,184 L141,177 Q131,184 120.8,186.5 L122,194 Q134,191 144,184 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="M91,185 L96,184 L120,240 L144,184 L149,185 L123.5,242 L116.5,242 Z" fill="${P.vestM}" stroke="${P.vestStr}" stroke-width="1.5"/>

      <!-- HAI CÁNH TAY ÁO ĐŨI DÀI TAY + VIỀN NÁCH GI-LÊ + MĂNG-SÉT GỌN + BÀN TAY -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M43,404 C42,411 42,416 43,420 M27,430 C27,439 27,446 26,450 M33,430 C33,440 33,447 32,451 M38,428 C38,437 38,444 37,448 M197,404 C198,411 198,416 197,420 M213,430 C213,439 213,446 214,450 M207,430 C207,440 207,447 208,451 M202,428 C202,437 202,444 203,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${armLSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M44,220 C48,252 47,298 45,396 L38,399 C40,310 41,254 44,220 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M36,312 Q42,316 48,312 M21,387 Q33.5,393 45.5,386 M22,395 Q33.5,401 45,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(27, 393.5, 2, 2, 0, 0)}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.1"/>
      <path d="M26,204 C36,218 43,234 49,252" fill="none" stroke="${P.vestStr}" stroke-width="2.4"/>
      <path d="${armRSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M196,220 C192,252 193,298 195,396 L202,399 C200,310 199,254 196,220 Z" fill="${P.shirtD}" fill-opacity="0.65" stroke="none"/>
      <path d="M204,312 Q198,316 192,312 M219,387 Q206.5,393 194.5,386 M218,395 Q206.5,401 195,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(213, 393.5, 2, 2, 0, 0)}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.1"/>
      <path d="M214,204 C204,218 197,234 191,252" fill="none" stroke="${P.vestStr}" stroke-width="2.4"/>

      <!-- CHỎM TÓC MAI BẠC 3 TÔNG + TAI CÂN + KHUÔN MẶT BẦU HỘI HỌA CỦA ÔNG SÁU -->
      <path d="${hairLSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.9"/>
      <path d="M66.5,77 L70.5,90 M64.5,84 L67.5,92" fill="none" stroke="${P.hairL}" stroke-width="1.4"/>
      <path d="${hairRSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.9"/>
      <path d="M173.5,77 L169.5,90 M175.5,84 L172.5,92" fill="none" stroke="${P.hairD}" stroke-width="1.4"/>
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M64.5,99 C61,102 61,107 63.5,111 M175.5,99 C179,102 179,107 176.5,111" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M156.5,71 C169.5,84 172.5,107 168.5,130 C163.5,147 151.5,160 133.5,166 C146.5,157 156.5,142 159.5,122 C161.5,101 160.5,84 156.5,71 Z" fill="${P.skinM}" stroke="none"/>
      <!-- Ánh sáng đỉnh đầu hói & hai nếp nhăn trán hiền hậu -->
      <path d="M98,62 Q115,57 132,61 Q122,64 103,64 Z" fill="#fae8d4" fill-opacity="0.72" stroke="none"/>`)}
      <path d="M94,69 Q120,62 146,69 M97,75 Q120,69 143,75" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.52"/>
      <path d="M76,107 C80,112 81,117 79,122 M164,107 C160,112 159,117 161,122" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.5"/>
      <!-- Má ửng ấm áp -->
      ${S.blushPath(88, 129, 12, 8, 0, 0.42)}
      ${S.blushPath(152, 129, 12, 8, 0, 0.42)}

      <!-- LÔNG MÀY RẬM BẠC PHƠ (y=83..91) -->
      <g class="x-neutral">
        <path d="M78,89 Q84,78 97,79 L100,75 Q110,78 115,84 Q111,89 97,88 Q85,87 78,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M162,89 Q156,78 143,79 L140,75 Q130,78 125,84 Q129,89 143,88 Q155,87 162,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-happy">
        <path d="M78,85 Q84,74 97,75 L100,71 Q110,74 115,80 Q111,85 97,84 Q85,83 78,85 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M162,85 Q156,74 143,75 L140,71 Q130,74 125,80 Q129,85 143,84 Q155,83 162,85 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-annoy">
        <path d="M79,84 L115,92 L113,97 L78,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M161,84 L125,92 L127,97 L162,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M153,99 L156,93 L159,99 M161,101 L164,95" fill="none" stroke="${P.veinStr}" stroke-width="1.9"/>
      </g>

      <!-- MẮT NHEO CÓ VẾT CHÂN CHIM (cx=98 / 142, cy=103.5, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(98, 103.5, 3.1, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(142, 103.5, 3.1, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M90,99.5 Q98,96.5 106,99.5 M134,99.5 Q142,96.5 150,99.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2"/>
        <path d="M92,104.5 L88,106.5 M92,107 L88.5,110 M148,104.5 L152,106.5 M148,107 L151.5,110" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.72"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M91,105 Q98,96.5 105,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M135,105 Q142,96.5 149,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M90,104.5 L86,106.5 M150,104.5 L154,106.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.72"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(98, 105, 3, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(142, 105, 3, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M90,97 L106,101.5 L106,104.5 L90,100.5 Z M150,97 L134,101.5 L134,104.5 L150,100.5 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M90.5,99.5 L106,103.5 M149.5,99.5 L134,103.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <!-- MŨI CỦ TỎI PHÚC HẬU (y=109..136) -->
      <path d="M120,109 C116.5,119.5 112.5,125 109.5,129 C108.5,133.5 112.5,136 120,136 C127.5,136 131.5,133.5 130.5,129 C127.5,125 123.5,119.5 120,109" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M113,132.5 Q120,135 127,132.5" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <!-- MIỆNG HÀO SẢNG NÂNG THOÁNG TRÊN CẰM (y=144.5..159.5) -->
      <g class="x-neutral">
        <path d="M105,144.5 Q120,151.5 135,144.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/>
      </g>
      <g class="x-happy">
        <path d="M103,142.5 C112,147.5 128,147.5 137,142.5 C135,156 128,159.5 120,159.5 C112,159.5 105,156 103,142.5 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M106,143.5 Q120,147.5 134,143.5 L132,148.5 Q120,151.5 108,148.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M105,150 Q120,142.5 135,150" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/>
      </g>
      <path d="M115,160.5 Q120,163 125,160.5" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.62"/>
    `;

    return wrapTwoLayerSVG({
      id: 'ongsau',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 468',
      rootTransform: 'matrix(0.98, 0, 0, 0.96, 2.4, 11.2)',
      outerStrokeWidth: 4.8,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     8. BẠN TÍ · HỌC SINH LỚP 8 — Giữ form gốc custSVG(6) (0 0 200 280, overflow visible)
        Adapt: mũ lưỡi trai vàng chần chỉ 3 tông + nút xanh dương, tóc mái lòa xòa
        dưới vành mũ, áo thun vàng học sinh có cổ bo, sọc tay xanh navy, huy hiệu
        lớp 8 & khăn quàng đỏ đội viên; cân mày tinh nghịch, mắt tròn to (bỏ spark),
        tàn nhang, mũi nút áo & nụ cười tươi.
     ============================================================================ */
  function buildBanTiSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae3ca', skinM:'#eec9a1', skinD:'#d8a877', skinStr:'#ad7546',
      blush:'#ec9682', freckle:'#b9834f',
      hairL:'#5c4e43', hairM:'#3d332c', hairD:'#261f1b', hairStr:'#1f1814',
      capL:'#f7e182', capM:'#eac34b', capD:'#cfa22c', capStr:'#946e12',
      btnB:'#6f9ec9', btnBStr:'#3b6991',
      shirtL:'#f5dd7c', shirtM:'#e8c34b', shirtD:'#c9a030', shirtStr:'#8f6d17',
      navy:'#396194', navyStr:'#234066',
      scarfL:'#eb5260', scarfM:'#d9364a', scarfD:'#bc2639', scarfStr:'#871725',
      eyeInk:'#221710', eyeCrease:'#54311d', browStr:'#2e2017', mouthStr:'#9e443d', veinStr:'#d9634f'
    };
    const S = makeSkin('banti', uid, skinMode, P);

    const capBtnSil      = ovalPath(120, 52.8, 3.9, 3.5, 0, 0);
    const capSil         = 'M62,85.9 Q68,51.5 120,51.5 Q172,51.5 178,85.9 Q180,93.1 172,94.9 L68,94.9 Q60,93.1 62,85.9 Z';
    const hairLSil       = 'M67,107.6 C65,98.5 67,89.5 73,85.9 L83,85.9 C78,94.9 76,102.1 74,109.4 Z';
    const hairRSil       = 'M173,107.6 C175,98.5 173,89.5 167,85.9 L157,85.9 C162,94.9 164,102.1 166,109.4 Z';
    const earLSil        = 'M66.5,107.6 Q53.5,105.6 55.5,120.6 Q57.5,133.6 70.5,131.6 Z';
    const earRSil        = 'M173.5,107.6 Q186.5,105.6 184.5,120.6 Q182.5,133.6 169.5,131.6 Z';
    const headSil        = 'M70,103.9 Q66,67.5 120,66 Q174,67.5 170,103.9 Q174,132 160.5,150 Q146,165 120,165 Q94,165 79.5,150 Q66,132 70,103.9 Z';
    const neckSil        = 'M106.5,152 Q108,167 105.5,184 Q120,192 134.5,184 Q132,167 133.5,152 Z';
    const scarfCollarSil = 'M98,179 Q120,190 142,179 L144,189 Q120,198 96,189 Z';
    const bodySil        = 'M100,178 Q66,186 50,208 Q36,228 34,292 L206,292 Q204,228 190,208 Q174,186 140,178 Q124,187 100,178 Z';
    const armLSil        = 'M56,196 Q34,206 32,242 Q31,258 36,270 Q40,278 50,277 Q58,276 61,268 Q64,232 66,210 Q64,196 56,197 Z';
    const handLSil       = 'M38,266 Q53,272 66,264 Q71,275 62,283 Q47,290 34,280 Q31,272 38,266 Z';
    const armRSil        = 'M184,196 Q206,206 208,242 Q209,258 204,270 Q200,278 190,277 Q182,276 179,268 Q176,232 174,210 Q176,196 184,197 Z';
    const handRSil       = 'M202,266 Q187,272 174,264 Q169,275 178,283 Q193,290 206,280 Q209,272 202,266 Z';

    const outerPaths = [capBtnSil, capSil, hairLSil, hairRSil, earLSil, earRSil, headSil, neckSil, scarfCollarSil, bodySil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- ÁO HỌC SINH VÀNG NẮNG NĂNG ĐỘNG (đường rap vai, bo cổ tròn, huy hiệu lớp 8) -->
      <path d="${bodySil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M68,204 C74,232 74,262 72,292 L34,292 C36,236 45,212 56,200 C61,197 65,199 68,204 Z M172,204 C166,232 166,262 168,292 L206,292 C204,236 195,212 184,200 C179,197 175,199 172,204 Z" fill="${P.shirtM}" stroke="none"/>
      <path d="M180,202 C194,222 202,250 206,292 L182,292 C180,256 176,225 168,198 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M74,218 Q79,252 76,290 M166,218 Q161,252 164,290" fill="none" stroke="${P.shirtStr}" stroke-width="1.5" opacity="0.65"/>
      <!-- Huy hiệu chữ V lớp 8 bên ngực phải -->
      <path d="M148,196 L163,196 L163,204 Q163,211 155.5,214 Q148,211 148,204 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.4"/>
      <path d="M153,201 Q155.5,199.5 158,201 Q155.5,204 153,201 Z M152.5,206.5 Q155.5,204 158.5,206.5 Q155.5,209.5 152.5,206.5 Z" fill="#fffdf6" stroke="none"/>

      <!-- HAI CÁNH TAY ÁO CÓ SỌC XANH THỂ THAO & BÀN TAY -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M41,267 Q44,275 40,281 M50,268 Q53,275 50,281 M58,266 Q60,273 57,278 M199,267 Q196,275 200,281 M190,268 Q187,275 190,281 M182,266 Q180,273 183,278" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      <path d="${armLSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M35,256 Q48,262 61,257 L61,265 Q48,270 34,264 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.4"/>
      <path d="${armRSil}" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M179,257 Q192,262 205,256 L206,264 Q192,270 179,265 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.4"/>

      <!-- CỔ, BO VIỀN CỔ TRÒN & KHĂN QUÀNG ĐỎ ĐỘI VIÊN -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,166 Q120,175 133,166 L133,172 Q120,181 107,172 Z" ${S.neckShade} stroke="none"/>
      <path d="M97,177 Q120,190 143,177 L146,183 Q120,199 94,183 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.5"/>
      <!-- Khăn quàng đỏ (quanh cổ + 2 dải khăn lệch tự nhiên + nút thắt tâm x=120) -->
      <path d="${scarfCollarSil}" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M116,192 L105,219 L113,217.5 L121,195 Z" fill="${P.scarfL}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M124,192 L134,218 L126,217 L119,195 Z" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M113,186 Q120,181.5 127,186 Q128,194 120,196 Q112,194 113,186 Z" fill="${P.scarfM}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M116,189 L123,192" fill="none" stroke="${P.scarfStr}" stroke-width="1.2" opacity="0.65"/>

      <!-- TAI, KHUÔN MẶT BẦU TRẺ TRUNG + TÀN NHANG -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M63.5,113 C60,116 60,121 62.5,125 M176.5,113 C180,116 180,121 177.5,125" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154.5,82 C167.5,94 170.5,115 166.5,135 C161.5,149 149.5,158 132.5,162 C145.5,154 154.5,141 157.5,122 C159.5,104 158.5,92 154.5,82 Z" fill="${P.skinM}" stroke="none"/>`)}
      <!-- Bóng râm nhẹ dưới lưỡi trai (y=93..99) -->
      <path d="M69,94 L171,94 L170,100 Q120,97 70,100 Z" ${S.brimShade('0.72')} stroke="none"/>
      <!-- Má ửng & tàn nhang tinh nghịch -->
      ${S.blushPath(87, 135.5, 10.5, 6.2, -5, 0.46)}
      ${S.blushPath(153, 135.5, 10.5, 6.2, 5, 0.46)}
      <path d="${ovalPath(90, 129.5, 1.2, 1.2, 0, 0)} ${ovalPath(96, 132.5, 1.1, 1.1, 0, 0)} ${ovalPath(86, 134.5, 1.0, 1.0, 0, 0)} ${ovalPath(150, 129.5, 1.2, 1.2, 0, 0)} ${ovalPath(144, 132.5, 1.1, 1.1, 0, 0)} ${ovalPath(154, 134.5, 1.0, 1.0, 0, 0)} ${ovalPath(120, 140, 1.0, 1.0, 0, 0)}" fill="${P.freckle}" fill-opacity="0.6" stroke="none"/>

      <!-- TÓC MAI HAI BÊN & CHỎM TÓC MÁI TÍ LÒA XÒA DƯỚI MŨ -->
      <path d="${hairLSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.8"/>
      <path d="${hairRSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="1.8"/>
      <path d="M93.8,87.7 C97.5,95.2 103.1,97 106.9,89.5 C110.6,95.2 116.3,97 120,87.7 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.7"/>
      <path d="M98,89 L102,93 M110,89 L115,93" fill="none" stroke="${P.hairL}" stroke-width="1.3"/>

      <!-- LÔNG MÀY THIẾU NIÊN TÁCH KHỎI VÀNH MŨ (y=101..106) -->
      <g class="x-neutral">
        <path d="M86,105 Q95,97 112,101 L110,106 Q98,103 86,105 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M154,105 Q145,97 128,101 L130,106 Q142,103 154,105 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-happy">
        <path d="M86,101 Q95,93 112,97 L110,102 Q98,99 86,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M154,101 Q145,93 128,97 L130,102 Q142,99 154,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy">
        <path d="M87,102 L113,109 L111,113 L86,106 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M153,102 L127,109 L129,113 L154,106 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M150,115 L153,109 L156,115 M158,117 L161,111" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <!-- MẮT TRÒN TO TINH NGHỊCH (cx=100 / 140, cy=117.5, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(100, 117.5, 4.0, 5.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(140, 117.5, 4.0, 5.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M92.5,118.5 Q100,109 107.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M132.5,118.5 Q140,109 147.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(100, 119, 3.8, 4.7, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(140, 119, 3.8, 4.7, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M92,110.5 L108,115 L108,118 L92,114 Z M148,110.5 L132,115 L132,118 L148,114 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M92.5,113 L108,117 M147.5,113 L132,117" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <!-- MŨI NÚT NHỎ (y=126..140) & MIỆNG CƯỜI TINH NGHỊCH (y=146..159.5) -->
      <path d="M120,126 C117.5,131 115,134.5 114,136.5 C113.5,138.5 116,140 120,140 C124,140 126.5,138.5 126,136.5 C125,134.5 122.5,131 120,126" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.7"/>
      <path d="M115.5,137.5 Q120,139.5 124.5,137.5" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral">
        <path d="M107,146 Q120,153 133,146" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>
      <g class="x-happy">
        <path d="M105,143 C113,149 127,149 135,143 C134,155.5 127,159.5 120,159.5 C113,159.5 106,155.5 105,143 Z" fill="#d96759" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M108,144 Q120,148 132,144 L130,148 Q120,151 110,148 Z" fill="#fffdf7" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M108,152 Q120,145 132,152" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>

      <!-- MŨ LƯỠI TRAI VÀNG 3 TÔNG + MÚI NÓN CHẦN CHỈ + NÚT ĐỈNH XANH DƯƠNG -->
      <path d="${capSil}" fill="${P.capM}" stroke="${P.capStr}" stroke-width="2"/>
      <path d="M64,85 Q69,53 118,52.5 L118,86 Z" fill="${P.capL}" stroke="none"/>
      <path d="M144,54 Q171,61 177,85 L173,94 L149,94 C148,76 147,63 144,54 Z" fill="${P.capD}" fill-opacity="0.72" stroke="none"/>
      <path d="M120,52 L120,86 M103,54 Q93,69 89,86 M137,54 Q147,69 151,86" fill="none" stroke="${P.capStr}" stroke-width="1.4" opacity="0.65"/>
      <path d="M64,87 Q120,76 176,87 L174,94.5 Q120,94.5 66,94.5 Z" fill="${P.capD}" stroke="${P.capStr}" stroke-width="1.6"/>
      <path d="M76,89 Q120,81 164,89 M79,92 Q120,85 161,92" fill="none" stroke="${P.capStr}" stroke-width="1.2" opacity="0.62"/>
      <path d="${capBtnSil}" fill="${P.btnB}" stroke="${P.btnBStr}" stroke-width="1.4"/>
    `;

    return wrapTwoLayerSVG({
      id: 'banti',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 200 280',
      rootTransform: 'matrix(0.88, 0, 0, 0.88, 14.4, 33.6)',
      outerStrokeWidth: 5.3,
      overflowVisible: true,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     9. CHỊ HOA · TIỆM VÀNG BẠC — Giữ form gốc custSVG(7) (0 0 200 280, overflow visible)
        Adapt: búi tóc cao 3 sắc độ có nếp tóc xoắn & đai vàng óng, bông hoa
        5 cánh san hô có nhụy vàng & 2 lá xanh gân, áo lụa xanh ngọc bích cổ
        chữ V viền kem kèm dây chuyền vàng 24K & hoa tai vàng; cân mày lá liễu –
        mắt 2 nét mi (bỏ spark trắng) – mũi thanh & nụ cười sành sỏi.
     ============================================================================ */
  function buildChiHoaSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae6d1', skinM:'#f0cca8', skinD:'#dfa879', skinStr:'#b3744e',
      blush:'#ec9682',
      hairL:'#57483d', hairM:'#3b3029', hairD:'#241c17', hairStr:'#1d1511',
      clothL:'#9ecc7e', clothM:'#7fae60', clothD:'#5f8b43', clothStr:'#3e6128',
      trimL:'#f5ead8', trimStr:'#ad9876',
      pantL:'#f6efe3', pantM:'#e5dbc8', pantD:'#cbbda4', pantStr:'#8c795e',
      goldL:'#f7d44d', goldM:'#eab927', goldD:'#c99514', goldStr:'#8a6012',
      flowerL:'#f2746d', flowerM:'#e85d56', flowerStr:'#a3332d',
      leafL:'#7cc265', leafStr:'#407330',
      eyeInk:'#211611', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a1483f', veinStr:'#d9634f'
    };
    const S = makeSkin('chihoa', uid, skinMode, P);

    const rotPt = (x, y, deg, cx, cy) => {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return [+(cx + (x - cx)*c - (y - cy)*s).toFixed(1), +(cy + (x - cx)*s + (y - cy)*c).toFixed(1)];
    };
    const rPetal = (x, y) => { const [px, py] = rotPt(x, y, -12, 64, 72); return ovalPath(px, py, 5.5, 5.5, 0, 0); };
    const petals = [[64.0,65.8],[69.9,70.1],[67.6,77.0],[60.4,77.0],[58.1,70.1]].map(([x, y]) => rPetal(x, y));
    // Hai chiếc lá xoay -12 deg quanh (64, 72) phẳng thành đường cong cubic/line sạch
    const l1a = rotPt(58, 80, -12, 64, 72), l1b = rotPt(51, 83, -12, 64, 72), l1c = rotPt(51, 90, -12, 64, 72), l1d = rotPt(58, 88, -12, 64, 72), l1e = rotPt(60, 82, -12, 64, 72);
    const leaf1Sil = `M${l1a[0]},${l1a[1]} Q${l1b[0]},${l1b[1]} ${l1c[0]},${l1c[1]} Q${l1d[0]},${l1d[1]} ${l1e[0]},${l1e[1]} Z`;
    const l2a = rotPt(57, 71, -12, 64, 72), l2b = rotPt(49, 68, -12, 64, 72), l2c = rotPt(45, 73, -12, 64, 72), l2d = rotPt(51, 77, -12, 64, 72), l2e = rotPt(57, 74, -12, 64, 72);
    const leaf2Sil = `M${l2a[0]},${l2a[1]} Q${l2b[0]},${l2b[1]} ${l2c[0]},${l2c[1]} Q${l2d[0]},${l2d[1]} ${l2e[0]},${l2e[1]} Z`;

    const earDropLSil  = 'M55.8,115 L58.2,115 L58.2,120.5 L55.8,120.5 Z';
    const earGemLSil   = ovalPath(57, 123, 3.8, 3.8, 0, 0);
    const earDropRSil  = 'M181.8,115 L184.2,115 L184.2,120.5 L181.8,120.5 Z';
    const earGemRSil   = ovalPath(183, 123, 3.8, 3.8, 0, 0);

    const bunSil       = 'M82,40 C73,-1 167,-1 158,40 Z';
    const bunBandSil   = 'M86,34 Q120,25 154,34 L152,40 Q120,32 88,40 Z';
    const hairBackSil  = 'M60,102 C50,68 69,32 120,30 C171,32 190,68 180,102 C176,108 171,106 169,98 L71,98 C69,106 64,108 60,102 Z';
    const earLSil      = 'M64,94 Q51,92 53,107 Q55,120 68,118 Z';
    const earRSil      = 'M176,94 Q189,92 187,107 Q185,120 172,118 Z';
    const headSil      = 'M68,94 Q64,53.5 120,52 Q176,53.5 172,94 Q176,126 159,148 Q142,167 120,168 Q98,167 81,148 Q64,126 68,94 Z';
    const hairFrontSil = 'M64,96 C58,62 79,32 120,30 C161,32 182,62 176,96 C169,74 153,58 134,52 C108,64 81,72 64,96 Z';
    const neckSil      = 'M107,152 Q108.5,167 106.5,183 Q120,191 133.5,183 Q131.5,167 133,152 Z';
    const bodySil      = 'M108,176 Q82,183 68,199 C65,216 71,242 78,269 C71,298 64,328 63,360 Q91,371 120,368 Q149,371 177,360 C176,328 169,298 162,269 C169,242 175,216 172,199 Q158,183 132,176 Q120,183 108,176 Z';
    const pantSil      = 'M71,348 L67,400 Q92,403 116,400 L120,364 L124,400 Q148,403 173,400 L169,348 Z';
    const armLSil      = 'M70,198 Q53,205 47,236 Q42,274 39,318 Q50,327 64,322 Q66,282 69,240 Q71,206 70,198 Z';
    const handLSil     = 'M43,320 Q42,350 45,368 Q43,380 46,390 Q49,395 54,393 Q58,388 59,375 Q60,360 60,321 Z';
    const armRSil      = 'M169,198 Q189,205 196,236 Q202,262 195,280 Q186,287 174,282 Q173,262 170,236 Q167,207 169,198 Z';
    const handRSil     = 'M187,276 Q174,286 154,286 Q137,286 125,289 Q119,292 121,297 Q127,301 140,299 Q159,299 182,294 Q194,290 194,280 Z';

    const outerPaths = [bunSil, bunBandSil, hairBackSil, leaf1Sil, leaf2Sil, ...petals, earDropLSil, earGemLSil, earDropRSil, earGemRSil, earLSil, earRSil, headSil, hairFrontSil, neckSil, pantSil, bodySil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- BÚI TÓC CAO 3 SẮC ĐỘ + ĐAI TRÂM VÀNG ÓNG + NỀN TÓC SAU -->
      <path d="${bunSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M88,32 C84,7 132,3 145,20 C128,12 103,16 95,33 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M96,17 Q120,8 144,17 M98,25 Q120,19 142,25" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.72"/>
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="${bunBandSil}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.7"/>
      <path d="M92,35 Q120,28 148,35" fill="none" stroke="${P.goldL}" stroke-width="1.4" opacity="0.82"/>

      <!-- QUẦN LỤA KEM CHAMPAGNE & ÁO LỤA VẠT BẦU XANH NGỌC BÍCH -->
      <path d="${pantSil}" fill="${P.pantL}" stroke="${P.pantStr}" stroke-width="2"/>
      <path d="M120,362 L120,400 M73,354 L76,400 L67,400 L71,348 Z M167,354 L164,400 L173,400 L169,348 Z" fill="${P.pantM}" stroke="${P.pantStr}" stroke-width="1.3" opacity="0.62"/>
      <path d="${bodySil}" fill="${P.clothL}" stroke="${P.clothStr}" stroke-width="2.1"/>
      <path d="M76,198 C75,224 79,248 86,269 C80,298 75,328 73,362 L63,360 C64,328 71,298 78,269 C71,242 65,216 68,199 C71,198 74,198 76,198 Z M164,198 C165,224 161,248 154,269 C160,298 165,328 167,362 L177,360 C176,328 169,298 162,269 C169,242 175,216 172,199 C169,198 166,198 164,198 Z" fill="${P.clothM}" stroke="none"/>
      <path d="M167,201 C174,218 169,243 162,269 C169,298 176,328 177,360 L164,363 C162,330 158,300 152,269 C159,244 163,221 161,199 Z" fill="${P.clothD}" fill-opacity="0.55" stroke="none"/>
      <path d="M90,212 C86,238 85,255 87,270 C84,298 79,328 76,361 M150,212 C154,238 155,255 153,270 C156,298 161,328 164,361 M120,224 L120,364" fill="none" stroke="${P.clothStr}" stroke-width="1.3" opacity="0.52"/>
      <path d="M64,354 Q92,365 120,362 Q148,365 176,354 L177,360 Q149,371 120,368 Q91,371 63,360 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.2"/>

      <!-- TAY TRÁI TAY LỠ LOE DUYÊN DÁNG & TAY PHẢI GÁC EO ĐEO VÒNG VÀNG 24K -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M49,378 Q50,387 51,392 M54,376 Q55,385 55,390" fill="none" stroke="${P.skinStr}" stroke-width="1.2"/>
      <path d="${armLSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
      <path d="M39,312 Q52,320 64,315 L64,323 Q51,329 38,321 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.3"/>

      <path d="${armRSil}" fill="${P.clothD}" stroke="${P.clothStr}" stroke-width="2"/>
      <path d="M174,274 Q186,280 197,272 L196,281 Q185,290 171,283 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.3"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M124,292 Q130,291 135,292 M125,296 Q131,295 136,296" fill="none" stroke="${P.skinStr}" stroke-width="1.1"/>
      <path d="M148,285.5 L153.5,285.5 L152.5,299.5 L147,299.5 Z" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.3"/>
      <path d="M149.2,287 L151.2,287 L150.6,297 L148.6,297 Z" fill="${P.goldL}" stroke="none"/>

      <!-- CỔ, NẸP CHỮ V VIỀN LỤA KEM & DÂY CHUYỀN VÀNG MẶT TRÒN -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M108,162 Q120,171 132,162 L132,168 Q120,177 108,168 Z" ${S.neckShade} stroke="none"/>
      <path d="M98,178 L120,213 L142,178 Q120,190 98,178 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.6"/>
      <path d="M106,180 Q120,236 134,180" fill="none" stroke="${P.goldD}" stroke-width="2.8"/>
      <path d="M106,180 Q120,236 134,180" fill="none" stroke="${P.goldL}" stroke-width="1.3"/>
      <path d="${ovalPath(120, 214, 5.5, 5.5, 0, 0)}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.6"/>
      <path d="${ovalPath(118.8, 212.5, 2.3, 2.3, 0, 0)}" fill="${P.goldL}" stroke="none"/>

      <!-- TAI CÂN, HOA TAI VÀNG THẢ RỦ & KHUÔN MẶT TRÁI XOAN / TRÁI TIM THANH TÚ -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M64,101 C60.5,104 60.5,109 63,113 M176,101 C179.5,104 179.5,109 177,113" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${earDropLSil}" fill="${P.goldD}" stroke="${P.goldStr}" stroke-width="1.2"/>
      <path d="${earGemLSil}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.5"/>
      <path d="${ovalPath(55.8, 121.8, 1.4, 1.4, 0, 0)}" fill="${P.goldL}" stroke="none"/>
      <path d="${earDropRSil}" fill="${P.goldD}" stroke="${P.goldStr}" stroke-width="1.2"/>
      <path d="${earGemRSil}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.5"/>
      <path d="${ovalPath(181.8, 121.8, 1.4, 1.4, 0, 0)}" fill="${P.goldL}" stroke="none"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M157,70 C169,83 172,105 166,126 C158,142 145,155 130,164 C143,154 154,139 158,120 C161,101 160,84 157,70 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(88, 129.5, 10.5, 6.2, -5, 0.45)}
      ${S.blushPath(152, 129.5, 10.5, 6.2, 5, 0.45)}

      <!-- LÔNG MÀY LÁ LIỄU SẮC SẢO (y=81..88) -->
      <g class="x-neutral">
        <path d="M80,87 Q92,73 114,82 Q110,86 98,81 Q88,80 80,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M160,87 Q148,73 126,82 Q130,86 142,81 Q152,80 160,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M80,83 Q92,69 114,78 Q110,82 98,77 Q88,76 80,83 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M160,83 Q148,69 126,78 Q130,82 142,77 Q152,76 160,83 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-annoy">
        <path d="M81,82 L114,91 L112,95 L80,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M159,82 L126,91 L128,95 L160,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M153,94 L156,88 L159,94 M161,96 L164,90" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <!-- MẮT PHƯỢNG CHẤM MỰC ĐẶC + 2 NÉT MI CONG (cx=99 / 141, cy=104, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(99, 104, 3.4, 5.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 104, 3.4, 5.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M95.2,101.2 L90.6,97.2 M97.5,98.2 L94.5,93.8 M144.8,101.2 L149.4,97.2 M142.5,98.2 L145.5,93.8" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M92,105 Q99,96.5 106,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M134,105 Q141,96.5 148,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M93.5,102 L89.5,98.5 M96,99.5 L93.2,95.5 M146.5,102 L150.5,98.5 M144,99.5 L146.8,95.5" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(99, 105.5, 3.3, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 105.5, 3.3, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M91.5,96.5 L106.5,101.5 L106.5,104.5 L91.5,100 Z M148.5,96.5 L133.5,101.5 L133.5,104.5 L148.5,100 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M92,99 L106.5,103.5 M148,99 L133.5,103.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <!-- MŨI DỌC DỪA THANH MẢNH (y=109.5..134.5) & NỤ CƯỜI TỰ TIN (y=143..153) -->
      <path d="M120,109.5 C117.5,118.5 114.5,125 112.5,129.5 C112,132.5 114.5,134.5 120,134.5 C125.5,134.5 128,132.5 127.5,129.5 C125.5,125 122.5,118.5 120,109.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M114.5,131.5 Q120,134 125.5,131.5" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral">
        <path d="M107,143 Q120,150 133,143" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/>
      </g>
      <g class="x-happy">
        <path d="M105,141 C113,146 127,146 135,141 C134,152.5 127,156.5 120,156.5 C113,156.5 106,152.5 105,141 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M108,142 Q120,145.5 132,142 L130,146 Q120,149 110,146 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M107,149 Q120,142 133,149" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/>
      </g>

      <!-- TÓC MÁI CHẢI LỆCH 3 TÔNG + HOA CÀI TÓC SAN HÔ 5 CÁNH & 2 LÁ XANH GÂN -->
      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M66,89 C63,60 83,33 120,31.5 C154,33 172,54 174,82 C162,64 148,55 134,51 C110,63 83,70 66,89 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M134,52 L139,41 M88,44 Q120,32 152,44 M126,50 Q100,58 79,68" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <!-- Bông hoa 5 cánh san hô & 2 lá xanh -->
      <path d="${leaf1Sil}" fill="${P.leafL}" stroke="${P.leafStr}" stroke-width="1.5"/>
      <path d="${leaf2Sil}" fill="${P.leafL}" stroke="${P.leafStr}" stroke-width="1.5"/>
      <path d="M${l1a[0]},${l1a[1]} L${l1c[0]},${l1c[1]} M${l2a[0]},${l2a[1]} L${l2c[0]},${l2c[1]}" fill="none" stroke="${P.leafStr}" stroke-width="1.1"/>
      ${petals.map(p => `<path d="${p}" fill="${P.flowerM}" stroke="${P.flowerStr}" stroke-width="1.6"/>`).join('')}
      ${petals.map((_, idx) => { const pt = rotPt(...[[64.0,65.8],[69.9,70.1],[67.6,77.0],[60.4,77.0],[58.1,70.1]][idx], -12, 64, 72); return `<path d="${ovalPath(pt[0], pt[1], 4.4, 4.4, 0, 0)}" fill="${P.flowerL}" stroke="none"/>`; }).join('')}
      <path d="${ovalPath(64, 72, 3.5, 3.5, 0, 0)}" fill="${P.goldL}" stroke="${P.goldStr}" stroke-width="1.4"/>
    `;

    return wrapTwoLayerSVG({
      id: 'chihoa',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 448',
      rootTransform: 'matrix(0.92, 0, 0, 1.02, 9.6, -5.6)',
      outerStrokeWidth: 4.8,
      overflowVisible: true,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     10. THẦY NAM · GIÁO VIÊN HOÁ — Giữ form gốc custSVG(8) (-22 0 284 468)
         Adapt: tóc rẽ ngôi 7/3 chỉn chu 3 sắc độ + lọn tóc, sơ mi trắng kem
         giảng đường bỏ cổ gập đúng nguyên mẫu nhưng thêm nẹp cúc ngọc trai,
         cầu vai, măng-sét cổ tay, túi ngực giắt bút máy + ghim bình tam giác
         Hoá học; cân mày thẳng, mắt ấm áp bỏ spark trắng, mũi thẳng & nụ cười hiền.
     ============================================================================ */
  function buildThayNamSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f2dcc0', skinM:'#e2c096', skinD:'#c49869', skinStr:'#96673d',
      blush:'#e49176',
      hairL:'#594a3f', hairM:'#3b312a', hairD:'#261f1a', hairStr:'#1f1814',
      shirtL:'#dce5ed', shirtM:'#cad7e3', shirtD:'#aebfcc', shirtStr:'#4b6275',
      teeL:'#f8f6f0', teeStr:'#a8a296',
      btn:'#687d91', btnStr:'#384b5c',
      clipMetal:'#d0d7dd', clipMetalStr:'#5a6670',
      eyeInk:'#221812', eyeCrease:'#5c3820', browStr:'#29201a', mouthStr:'#854533', veinStr:'#d9634f'
    };
    const S = makeSkin('thaynam', uid, skinMode, P);

    const hairBackSil  = 'M64,101.1 C56,63.5 73,30.1 121.9,28 C165,30.1 182,63.5 176,101.1 L167,101.1 L73,101.1 Z';
    const earLSil      = 'M66,94.8 Q53,92.8 55,107.8 Q57,120.8 70,118.8 Z';
    const earRSil      = 'M174,94.8 Q187,92.8 185,107.8 Q183,120.8 170,118.8 Z';
    const headSil      = 'M69.5,94.8 Q65.5,53 120,51 Q174.5,53 170.5,94.8 Q174,132.5 160,152.5 Q145,170.5 120,170.5 Q95,170.5 80,152.5 Q66,132.5 69.5,94.8 Z';
    const hairFrontSil = 'M67,101.1 C61,65.6 77,30.1 121.9,28 C163,30.1 178,61.4 173,101.1 L166.5,101.1 C165.5,82.3 162.5,69.8 153,61.4 C133,59.4 113,57.3 97.5,51 C85,61.4 76,76.1 73.5,101.1 Z';
    const neckSil      = 'M100,154 Q102,174 96,194 Q120,206 144,194 Q138,174 140,154 Z';
    const collarSil    = 'M99,176 L91,188 L100,209 L118,204 L122,204 L140,209 L149,188 L141,176 Q120,194 99,176 Z';
    const torsoSil     = 'M96,184 C72,188 44,194 26,204 L34,252 L48,252 C52,276 56,296 58,314 C56,348 53,378 52,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,252 L206,252 L214,204 C196,194 168,188 144,184 Q120,202 96,184 Z';
    const armLSil      = 'M40,214 L26,204 C12,216 10,240 11,268 C12,288 13,302 14,312 C11,334 14,366 22,398 Q33.5,404 45,396 C47,366 49,336 48,312 C49,292 50,272 49,252 C48,236 45,222 40,214 Z';
    const handLSil     = 'M24,395 C20,408 19,424 21,436 C23,446 27,452 32,452 C36,452 39,446 40,435 C41,428 42,424 43,420 C46,423 50,420 50,412 C49,405 46,399 43,394 Z';
    const armRSil      = 'M200,214 L214,204 C228,216 230,240 229,268 C228,288 227,302 226,312 C229,334 226,366 218,398 Q206.5,404 195,396 C193,366 191,336 192,312 C191,292 190,272 191,252 C192,236 195,222 200,214 Z';
    const handRSil     = 'M216,395 C220,408 221,424 219,436 C217,446 213,452 208,452 C204,452 201,446 200,435 C199,428 198,424 197,420 C194,423 190,420 190,412 C191,405 194,399 197,394 Z';

    const outerPaths = [hairBackSil, earLSil, earRSil, headSil, hairFrontSil, neckSil, torsoSil, collarSil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- SƠ MI OXFORD XANH GHI LAM GIẢNG ĐƯỜNG GỌN SẠCH (cầu vai ngang, cổ bẻ, nẹp khuy đá xám, túi ngực cài ghim kẹp bút) -->
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M48,250 C58,284 62,310 60,340 C58,366 56,386 55,404 L52,404 C53,378 56,348 58,314 C56,296 52,276 48,250 Z M192,250 C182,284 178,310 180,340 C182,366 184,386 185,404 L188,404 C187,378 184,348 182,314 C184,296 188,276 192,250 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M168,191 C182,197 195,202 204,207 L190,262 L178,306 L186,404 L170,404 C172,356 173,310 172,272 C173,240 172,212 168,191 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>
      <path d="M38,213 Q68,215 96,204 M202,213 Q172,215 144,204" fill="none" stroke="${P.shirtStr}" stroke-width="1.35" opacity="0.58"/>
      <!-- Nẹp khuy áo giữa & 4 khuy đá xám mờ -->
      <path d="M117,203 L123,203 L123,404 L117,404 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.4"/>
      <path d="${ovalPath(120, 228, 3, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(120, 270, 3, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(120, 312, 3, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(120, 354, 3, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <!-- Túi ngực phải phẳng kèm ghim kẹp bút mảnh cài mép túi -->
      <path d="M143,223 L170,223 L170,248 Q156.5,253 143,248 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M143,227 L170,227" fill="none" stroke="${P.shirtStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="M152.5,220 L157.5,220 L157.5,222.5 L152.5,222.5 Z" fill="${P.clipMetal}" stroke="${P.clipMetalStr}" stroke-width="1.1"/>
      <path d="M153.5,222 L156.5,222 L156.5,235 Q155,237 153.5,235 Z" fill="${P.clipMetal}" stroke="${P.clipMetalStr}" stroke-width="1.1"/>

      <!-- HAI CÁNH TAY & BÀN TAY GỐC -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M43,404 C42,411 42,416 43,420 M27,430 C27,439 27,446 26,450 M33,430 C33,440 33,447 32,451 M38,428 C38,437 38,444 37,448 M197,404 C198,411 198,416 197,420 M213,430 C213,439 213,446 214,450 M207,430 C207,440 207,447 208,451 M202,428 C202,437 202,444 203,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${armLSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M44,220 C48,252 47,298 45,396 L38,399 C40,310 41,254 44,220 Z" fill="${P.shirtD}" fill-opacity="0.55" stroke="none"/>
      <path d="M36,312 Q42,316 48,312 M21,387 Q33.5,393 45.5,386 M22,395 Q33.5,401 45,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(27, 393.5, 2, 2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.1"/>
      <path d="${armRSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
      <path d="M196,220 C192,252 193,298 195,396 L202,399 C200,310 199,254 196,220 Z" fill="${P.shirtD}" fill-opacity="0.65" stroke="none"/>
      <path d="M204,312 Q198,316 192,312 M219,387 Q206.5,393 194.5,386 M218,395 Q206.5,401 195,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(213, 393.5, 2, 2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.1"/>

      <!-- CỔ, ÁO LÓT NGÀ & CỔ ÁO BẺ GỌN -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M101,164 Q120,175 139,164 L139,174 Q120,185 101,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M101,185 Q120,196 139,185 L123,205 L117,205 Z" fill="${P.teeL}" stroke="${P.teeStr}" stroke-width="1.3"/>
      <path d="M99,176 L91,188 L100,209 L118,203 Q107,192 99,176 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M141,176 L149,188 L140,209 L122,203 Q133,192 141,176 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.6"/>

      <!-- NỀN TÓC SAU, TAI CÂN & KHUÔN MẶT THẦY GIÁO TRÒN ĐẦY ĐẶN -->
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M63,101 C59.5,104 59.5,109 62,113 M177,101 C180.5,104 180.5,109 178,113" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M155,72 C169,85 172,112 167,136 C162,152 149,164 130,169 C144,160 154,146 158,125 C161,103 159,86 155,72 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(89, 130.5, 11, 6.8, 0, 0.34)}
      ${S.blushPath(151, 130.5, 11, 6.8, 0, 0.34)}

      <!-- LÔNG MÀY NGHIÊM NHƯNG ẤM (y=83..89) -->
      <g class="x-neutral">
        <path d="M78,87 L102,81 L115,86 L112,90 L101,87 L79,91 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M162,87 L138,81 L125,86 L128,90 L139,87 L161,91 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-happy">
        <path d="M78,83 L102,77 L115,82 L112,86 L101,83 L79,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M162,83 L138,77 L125,82 L128,86 L139,83 L161,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy">
        <path d="M79,84 L115,91 L113,95 L78,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M161,84 L125,91 L127,95 L162,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M151,103 L154,97 L157,103 M159,105 L162,99" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <!-- MẮT SÁNG TỪ TỐN (cx=99 / 141, cy=105, BỎ SPARK TRẮNG) -->
      <g class="x-neutral eye-grp">
        <path d="${ovalPath(99, 105, 3.2, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 105, 3.2, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M92,106 Q99,97.5 106,106" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M134,106 Q141,97.5 148,106" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(99, 106.5, 3.1, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 106.5, 3.1, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M91.5,98 L106.5,102.5 L106.5,105.5 L91.5,101.5 Z M148.5,98 L133.5,102.5 L133.5,105.5 L148.5,101.5 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M92,100.5 L106.5,104.5 M148,100.5 L133.5,104.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <!-- MŨI THẲNG (y=109.5..136.5) & NỤ CƯỜI HIỀN NÂNG THOÁNG (y=146..160) -->
      <path d="M120,109.5 C117,120.5 114,127.5 111.5,131 C111,134.5 114,136.5 120,136.5 C126,136.5 129,134.5 128.5,131 C126,127.5 123,120.5 120,109.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M114,133.5 Q120,136 126,133.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <g class="x-neutral">
        <path d="M106,146 Q120,153 134,146" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>
      <g class="x-happy">
        <path d="M104,144 C112,149 128,149 136,144 C134,156.5 127,160 120,160 C113,160 106,156.5 104,144 Z" fill="#c7685b" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M107,145 Q120,149 133,145 L131,149.5 Q120,152 109,149.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M106,152.5 Q120,145 134,152.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>

      <!-- MÁI TÓC RẼ NGÔI 7/3 CHỈN CHU 3 TÔNG & LỌN TÓC TỰ NHIÊN -->
      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M69,88 C67,56 86,30 121.9,29 C153,30 169,49 172,77 C161,61 146,54 132,52 C115,50 104,49 97.5,50 C85,59 75,71 69,88 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M97.5,51 L93,39 M107,40 Q131,33 152,44 M112,48 Q133,44 148,51" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <path d="M68,80 L74,80 L73,101 L68,101 Z M166,80 L172,80 L172,101 L167,101 Z" fill="${P.hairD}" stroke="none"/>
    `;

    return wrapTwoLayerSVG({
      id: 'thaynam',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 468',
      rootTransform: 'matrix(0.98, 0, 0, 1.05, 2.4, -14)',
      outerStrokeWidth: 4.58,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     11. CÔ MAI · QUÁN CHÈ — Giữ form gốc custSVG(9) (0 0 200 280, overflow visible)
         Adapt: tóc buộc đuôi gà lệch bên phải có nếp gợn sóng & dây buộc san hô,
         kẹp tóc ngọc hà & hoa tai vàng hạt san hô, áo cánh cam đào phối tạp dề
         mật ong quán chè có túi giắt muôi múc chè; giữ đặc trưng eo-smiley
         (mắt cười cả lúc bình thường, > < khi vui, mở mắt chấm bỏ spark khi bực).
     ============================================================================ */
  function buildCoMaiSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae6d1', skinM:'#f0cca8', skinD:'#dfa879', skinStr:'#b3744e',
      blush:'#ec9682',
      hairL:'#57463b', hairM:'#3b2f28', hairD:'#251c17', hairStr:'#1d1511',
      tieL:'#ed6752', tieD:'#cf4734', tieStr:'#8a2618',
      clipL:'#7cc3a4', clipHi:'#bbead6', clipStr:'#3b7a60',
      earGold:'#f2c94c', earGoldStr:'#916c17', earCoral:'#ef8a6f', earCoralStr:'#9c452f',
      blouseL:'#f7b8a0', blouseM:'#ea9a7e', blouseD:'#d47f63', blouseStr:'#9c5038',
      apronL:'#ebb368', apronM:'#d99844', apronD:'#bf7e2d', apronStr:'#875313',
      wood:'#8a5624', woodStr:'#573311', metal:'#cfd6db', metalStr:'#68727a',
      eyeInk:'#211611', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a1483f', veinStr:'#d9634f'
    };
    const S = makeSkin('comai', uid, skinMode, P);

    const rotPt = (x, y, deg, cx, cy) => {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return [+(cx + (x - cx)*c - (y - cy)*s).toFixed(1), +(cy + (x - cx)*s + (y - cy)*c).toFixed(1)];
    };
    const tHair = (x, y) => [+(x*1.0208 - 2.5).toFixed(1), +(y*0.9825 + 1.95).toFixed(1)];
    const [cp1, cp2, cp3, cp4] = [[86,51.6],[102,51.6],[102,56.4],[86,56.4]].map(([x,y]) => {
      const [rx, ry] = rotPt(x, y, -20, 94, 54);
      return tHair(rx, ry);
    });
    const hairClipPath = `M${cp1[0]},${cp1[1]} L${cp2[0]},${cp2[1]} L${cp3[0]},${cp3[1]} L${cp4[0]},${cp4[1]} Z`;
    const [cdx, cdy] = tHair(...rotPt(90, 53.2, -20, 94, 54));

    const ponytailSil   = 'M176.1,102.2 C196.5,106.1 206.7,125.7 200.6,153.3 C196.5,170.9 186.3,184.7 172,190.6 C175.1,174.9 173,159.2 167.9,145.4 C163.8,131.6 165.9,114 176.1,102.2 Z';
    const ponyTieSil    = 'M171,102.2 C175.1,95.3 187.3,98.2 189.3,106.1 C187.3,113 175.1,112 171,106.1 Z';
    const hairBackSil   = 'M61,106.1 C53.7,68.8 73.1,33.4 120,31.4 C166.9,33.4 186.3,68.8 179,106.1 C175,112 170,110 167.9,102.2 L72.1,102.2 C70,110 65,112 61,106.1 Z';
    const earLSil       = 'M64,96.3 Q51,94.3 53,109.3 Q55,122.3 68,120.3 Z';
    const earRSil       = 'M176,96.3 Q189,94.3 187,109.3 Q185,122.3 172,120.3 Z';
    const earStudLSil   = ovalPath(58, 121, 2.1, 2.1, 0, 0);
    const earStemLSil   = 'M56.9,121 L59.1,121 L59.1,126.5 L56.9,126.5 Z';
    const earCoralLSil  = ovalPath(58, 128, 2.9, 2.9, 0, 0);
    const earStudRSil   = ovalPath(182, 121, 2.1, 2.1, 0, 0);
    const earStemRSil   = 'M180.9,121 L183.1,121 L183.1,126.5 L180.9,126.5 Z';
    const earCoralRSil  = ovalPath(182, 128, 2.9, 2.9, 0, 0);
    const headSil       = 'M68,96.3 Q64,56.5 120,55 Q176,56.5 172,96.3 Q179,128 163.5,147.8 Q148.5,166.5 120,166.5 Q91.5,166.5 76.5,147.8 Q61,128 68,96.3 Z';
    const hairFrontSil  = 'M63,100.2 C55.7,66.8 75.1,33.4 120,31.4 C164.9,33.4 184.2,66.8 177,100.2 C169.5,78.6 154.5,62.9 134.3,55 C109.8,68.8 81.2,78.6 63,100.2 Z';
    const neckSil       = 'M105.5,152 Q107,167 104.5,184 Q120,192 135.5,184 Q133,167 134.5,152 Z';
    const apronStrapSil = 'M104,176 L112,176 L105,202 L97,202 Z M136,176 L128,176 L135,202 L143,202 Z';
    const bodySil       = 'M104,176 Q66,184 50,204 Q35,225 33,300 L207,300 Q205,225 190,204 Q174,184 136,176 Q120,188 104,176 Z';
    const armLSil       = 'M56,196 Q34,206 32,242 Q31,258 36,270 Q40,278 50,277 Q58,276 61,268 Q64,232 66,210 Q64,196 56,197 Z';
    const handLSil      = 'M38,266 Q53,272 66,264 Q71,275 62,283 Q47,290 34,280 Q31,272 38,266 Z';
    const armRSil       = 'M184,196 Q206,206 208,242 Q209,258 204,270 Q200,278 190,277 Q182,276 179,268 Q176,232 174,210 Q176,196 184,197 Z';
    const handRSil      = 'M202,266 Q187,272 174,264 Q169,275 178,283 Q193,290 206,280 Q209,272 202,266 Z';

    const outerPaths = [ponytailSil, ponyTieSil, hairBackSil, earLSil, earRSil, earStudLSil, earStemLSil, earCoralLSil, earStudRSil, earStemRSil, earCoralRSil, headSil, hairFrontSil, neckSil, apronStrapSil, bodySil, armLSil, handLSil, armRSil, handRSil];

    const innerMarkup = `
      <!-- TÓC SAU & ĐUÔI GÀ BUỘC LỆCH BÊN PHẢI + DÂY BUỘC SAN HÔ -->
      <path d="${ponytailSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M183,108 C194,116 199,133 194,154 C191,167 183,178 174,185 C180,168 182,149 178,132 C176,122 177,114 183,108 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M182,117 C190,133 190,155 181,175" fill="none" stroke="${P.hairL}" stroke-width="1.6" opacity="0.72"/>
      <path d="${ponyTieSil}" fill="${P.tieL}" stroke="${P.tieStr}" stroke-width="1.8"/>
      <path d="M174,103 Q180,106 185,104" fill="none" stroke="${P.tieStr}" stroke-width="1.2"/>
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2.1"/>

      <!-- ÁO CÁNH HỒNG ĐÀO + TẠP DỀ YẾM VÀNG MẬT ONG QUÁN CHÈ + MUÔI MÚC CHÈ -->
      <path d="${bodySil}" fill="${P.blouseL}" stroke="${P.blouseStr}" stroke-width="2.1"/>
      <path d="M62,196 C68,224 69,254 67,300 L33,300 C35,230 42,204 52,198 C55,196 58,196 62,196 Z M178,196 C172,224 171,254 173,300 L207,300 C205,230 198,204 188,198 C185,196 182,196 178,196 Z" fill="${P.blouseM}" stroke="none"/>
      <path d="M184,202 C197,222 204,250 207,300 L185,300 C183,262 180,229 174,199 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
      <path d="M84,208 C80,238 78,268 77,298 M156,208 C160,238 162,268 163,298" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.58"/>

      <!-- HAI CÁNH TAY & BÀN TAY GỐC -->
      <path d="${handLSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M41,267 Q44,275 40,281 M50,268 Q53,275 50,281 M58,266 Q60,273 57,278 M199,267 Q196,275 200,281 M190,268 Q187,275 190,281 M182,266 Q180,273 183,278" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      <path d="${armLSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
      <path d="M32,256 Q47,261 62,256 M34,262 Q48,267 61,262" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.72"/>
      <path d="${armRSil}" fill="${P.blouseD}" stroke="${P.blouseStr}" stroke-width="2"/>
      <path d="M178,256 Q193,261 208,256 M179,262 Q192,267 206,262" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.72"/>

      <!-- CỔ + QUAI TẠP DỀ VÀNG MẬT ONG + THÂN TẠP DỀ QUÁN CHÈ & TÚI GIẮT MUÔI -->
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,162 Q120,171 133,162 L133,168 Q120,177 107,168 Z" ${S.neckShade} stroke="none"/>
      <path d="M104,176 Q120,189 136,176 L138,183 Q120,196 102,183 Z" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="1.5"/>
      <!-- Quai & Yếm tạp dề -->
      <path d="M98,200 Q100,186 105,177 L111,177 Q107,187 105,200 Z" fill="${P.apronL}" stroke="${P.apronStr}" stroke-width="1.6"/>
      <path d="M142,200 Q140,186 135,177 L129,177 Q133,187 135,200 Z" fill="${P.apronM}" stroke="${P.apronStr}" stroke-width="1.6"/>
      <path d="M98,200 Q120,193 142,200 Q148,230 144,252 Q120,261 96,252 Q92,230 98,200 Z" fill="${P.apronL}" stroke="${P.apronStr}" stroke-width="1.9"/>
      <path d="M132,200 Q138,200 142,200 Q148,230 144,252 Q138,255 132,256 Q135,232 132,200 Z" fill="${P.apronM}" stroke="none"/>
      <path d="M101,203 Q120,197 139,203" fill="none" stroke="${P.apronStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="${ovalPath(102, 202, 2.5, 2.5, 0, 0)}" fill="${P.wood}" stroke="${P.woodStr}" stroke-width="1.2"/>
      <path d="${ovalPath(138, 202, 2.5, 2.5, 0, 0)}" fill="${P.wood}" stroke="${P.woodStr}" stroke-width="1.2"/>
      <!-- Cán muôi múc chè inox + túi trước tạp dề -->
      <path d="M123,225 L129,209 Q131,204 127,203 L125,207 L119,224 Z" fill="${P.metal}" stroke="${P.metalStr}" stroke-width="1.4"/>
      <path d="M105,223 L135,223 L135,241 Q120,246 105,241 Z" fill="${P.apronD}" fill-opacity="0.45" stroke="${P.apronStr}" stroke-width="1.5"/>
      <path d="M105,227 L135,227" fill="none" stroke="${P.apronStr}" stroke-width="1.1" opacity="0.72"/>

      <!-- TAI CÂN, BÔNG TAI VÀNG – HẠT SAN HÔ & KHUÔN MẶT BẦU PHÚC HẬU -->
      <path d="${earLSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M64,103 C60.5,106 60.5,111 63,115 M176,103 C179.5,106 179.5,111 177,115" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${earStemLSil}" fill="${P.earGoldStr}" stroke="${P.earGoldStr}" stroke-width="0.9"/>
      <path d="${earStudLSil}" fill="${P.earGold}" stroke="${P.earGoldStr}" stroke-width="1.2"/>
      <path d="${earCoralLSil}" fill="${P.earCoral}" stroke="${P.earCoralStr}" stroke-width="1.3"/>
      <path d="${earStemRSil}" fill="${P.earGoldStr}" stroke="${P.earGoldStr}" stroke-width="0.9"/>
      <path d="${earStudRSil}" fill="${P.earGold}" stroke="${P.earGoldStr}" stroke-width="1.2"/>
      <path d="${earCoralRSil}" fill="${P.earCoral}" stroke="${P.earCoralStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M156,71 C169,84 173,106 167,127 C161,143 149,156 131,163 C144,154 155,140 159,120 C162,101 160,85 156,71 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(86, 131.5, 11.5, 6.8, -5, 0.48)}
      ${S.blushPath(154, 131.5, 11.5, 6.8, 5, 0.48)}

      <!-- LÔNG MÀY VÒNG CUNG HIỀN HẬU (y=83..90) -->
      <g class="x-neutral">
        <path d="M81,88 Q97,76 113,88 Q110,91 97,84 Q84,85 81,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M159,88 Q143,76 127,88 Q130,91 143,84 Q156,85 159,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M81,84 Q97,72 113,84 Q110,87 97,80 Q84,81 81,84 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M159,84 Q143,72 127,84 Q130,87 143,80 Q156,81 159,84 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-annoy">
        <path d="M82,84 L114,91 L112,95 L81,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M158,84 L126,91 L128,95 L159,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M153,100 L156,94 L159,100 M161,102 L164,96" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <!-- ĐẶC TRƯNG EO-SMILEY CÔ MAI: MẮT CƯỜI CẢ LÚC BÌNH THƯỜNG, > < KHI VUI, MỞ CHẤM MỰC BỎ SPARK KHI BỰC -->
      <g class="x-neutral eye-grp">
        <path d="M92.5,107 Q99,98 105.5,107" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M134.5,107 Q141,98 147.5,107" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M93.5,104 L89.2,100 M146.5,104 L150.8,100" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M93.5,101.5 L103,106 L93.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M146.5,101.5 L137,106 L146.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(99, 107.5, 3.2, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(141, 107.5, 3.2, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M91.5,98.5 L106.5,103.5 L106.5,106.5 L91.5,102 Z M148.5,98.5 L133.5,103.5 L133.5,106.5 L148.5,102 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M92,101 L106.5,105.5 M148,101 L133.5,105.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <!-- MŨI TRÒN DUYÊN (y=117..134.5) & NỤ CƯỜI XỞI LỞI (y=142..156.5) -->
      <path d="M120,117 C117,123 114,127 112.5,130 C112,132.5 114.5,134.5 120,134.5 C125.5,134.5 128,132.5 127.5,130 C126,127 123,123 120,117" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M114.5,132 Q120,134.3 125.5,132" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral">
        <path d="M106,142 Q120,150 134,142" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>
      <g class="x-happy">
        <path d="M104,140 C113,146 127,146 136,140 C135,152.5 128,156.5 120,156.5 C112,156.5 105,152.5 104,140 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M107,141 Q120,145 133,141 L131,145.5 Q120,148.5 109,145.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy">
        <path d="M106,148.5 Q120,141 134,148.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/>
      </g>

      <!-- MÁI TÓC NÂU TRẦM 3 TÔNG + KẸP TÓC XANH NGỌC BẠC HÀ -->
      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M65,90 C62,61 83,33 120,31.5 C156,33 175,56 175,86 C163,67 149,57 134,54 C110,66 84,74 65,90 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M134.3,55 L139.5,44 M89,46 Q119,35 148,46 M126,57 Q102,65 81,75" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <path d="${hairClipPath}" fill="${P.clipL}" stroke="${P.clipStr}" stroke-width="1.5"/>
      <path d="${ovalPath(cdx, cdy, 1.0, 1.0, 0, 0)}" fill="${P.clipHi}" stroke="none"/>
    `;

    return wrapTwoLayerSVG({
      id: 'comai',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 200 280',
      rootTransform: 'matrix(0.94, 0, 0, 0.95, 7.2, 14)',
      outerStrokeWidth: 4.92,
      overflowVisible: true,
      outerPaths,
      innerMarkup
    });
  }

  /* ============================================================================
     DÁNG ĐỨNG CHÉO 3/4 (PHASE ĐI VÀO & PHA XOAY NGƯỜI — QUAY SANG TRÁI ~32°)
     Dựng 2 lớp antialgorithm chuẩn khớp 1:1 toạ độ đầu/mắt/vai/thân với bản Thẳng.
     ============================================================================ */

  function buildBaTuTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f5d0b0', skinM:'#e7b58e', skinD:'#d2976e', skinStr:'#b57650',
      blush:'#eb9e8a',
      hairL:'#ece7dd', hairM:'#d8d1c5', hairD:'#bdb5a8', hairStr:'#8c847a',
      tort:'#c7712b', tortHi:'#ffd599', tortStr:'#7d4214',
      clothL:'#b392cc', clothM:'#9973b5', clothD:'#7d5899', clothStr:'#5e3e75',
      brass:'#dfae42', brassStr:'#916a1c',
      eyeInk:'#261a12', eyeCrease:'#5c3924', browStr:'#7a7268', mouthStr:'#9e4c42'
    };
    const S = makePoseSkin('batu', 'turn', uid, skinMode, P, [102, 102, 84]);

    const neckSil      = 'M103,156 Q104,169 101,182 Q115,189 131,182 Q129,169 130,156 Z';
    const bodySil      = 'M102,176 C84,181 69,191 60,206 C53,219 49,248 48,294 L186,294 C185,254 176,217 171,207 C162,192 149,181 128,176 C120,181 110,181 102,176 Z';
    const armLSil      = 'M65,196 C57,210 47,232 49,254 C51,270 57,271 66,267 C68,248 70,217 77,201 C71,193 67,194 65,196 Z';
    const handLSil     = 'M53,266 C60,269 61,269 67,264 C71,270 74,275 69,281 C60,286 56,284 49,278 C48,273 49,269 53,266 Z';
    const armRSil      = 'M156,193 C171,203 181,237 180,250 C180,255 182,260 175,263 C171,265 165,262 161,264 C155,248 154,215 148,202 C153,195 153,197 156,193 Z';
    const handRSil     = 'M163,260 C169,263 173,263 177,260 C180,266 179,272 174,277 C167,280 163,280 158,274 C157,269 159,264 163,260 Z';

    const hairBackSil  = 'M55,127 C48,118 48,103 55,91 C52,75 59,57 73,44 C87,32 106,27 126,27 C148,27 168,35 181,50 C193,65 196,84 189,98 C195,112 193,128 181,134 C172,138 164,134 161,124 L78,123 C71,131 60,132 55,127 Z';
    const earRSil      = 'M165,107 C175,105.5 178.5,110.5 177,120.5 C175.5,129 170.5,132.5 162,131 Z';
    const headSil      = 'M74,95 C73,69 91,57 120,57 C153,57 170,72 169,99 C171,123 166,143 155,156 C143,168 126,172.5 109,172.5 C94,172.5 83,166.5 77,155 C72.5,145 71.5,135 73,125 C70,116 71,104 74,95 Z';
    const hairFrontSil = 'M68,100 C63,69 83,40 120,38 C156,40 176,69 172,102 C165,82 150,66 126,58 C105,71 82,81 68,100 Z';

    const glassL = ovalPath(90, 111.5, 11.8, 12.2, 0, 0);
    const glassR = ovalPath(127, 111.5, 14.5, 12.6, 0, 0);

    const bodyInner = `
      <path d="${bodySil}" fill="${P.clothL}" stroke="${P.clothStr}" stroke-width="2.1"/>
      <path d="M68,200 C72,229 73,262 71,294 L48,294 C49,248 53,219 60,206 C63,202 65,200 68,200 Z M162,200 C158,230 158,262 160,294 L186,294 C185,254 176,217 171,207 C169,203 166,201 162,200 Z" fill="${P.clothM}" fill-opacity="0.72" stroke="none"/>
      <path d="M170,208 C178,224 184,256 186,294 L173,294 C172,256 168,228 162,202 Z" fill="${P.clothD}" fill-opacity="0.6" stroke="none"/>
      <path d="M90,191 C81,214 75,242 72,274 M134,191 C145,214 152,242 155,274" fill="none" stroke="${P.clothStr}" stroke-width="1.7" opacity="0.78"/>
      <path d="M105,198 L111,198 L111,292 L105,292 Z" fill="${P.clothD}" fill-opacity="0.45" stroke="none"/>
      <path d="M107,198 L107,292" fill="none" stroke="${P.clothStr}" stroke-width="1.6"/>
      <path d="${ovalPath(107, 214, 2.8, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
      <path d="${ovalPath(107, 240, 2.8, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
      <path d="${ovalPath(107, 266, 2.8, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M102,165 Q115,173 129,165 L129,173 Q115,181 102,173 Z" ${S.neckShade} stroke="none"/>
      <path d="M114,180 C106,181.3 100,185.3 95,191 C100,198 107,201 114,199 L114,180 Z" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="1.8"/>
      <path d="M114,180 C122,181.3 129,185.3 135,191 C130,198 121,201 114,199 L114,180 Z" fill="${P.clothD}" stroke="${P.clothStr}" stroke-width="1.8"/>
    `;

    const headInner = `
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M55,91 C53,75 60,57 73,44 C87,32 106,27 126,27 C148,27 168,35 181,50 C191,65 194,83 189,98 C180,84 166,74 148,72 L91,72 C76,74 63,82 55,91 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M191,118 C184,125 175,128 166,125 L161,124 C164,134 172,138 181,134 C189,130 193,124 191,118 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M187,98 C182,103 178,109 178,118 M185,122 C179,127 172,128 166,124 M57,96 C61,102 63,109 62,117" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.8"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M168,113 C172,115.5 172,120.5 169,124" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${ovalPath(170.5, 129.5, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154,73 C165,86 168,108 164,132 C160,148 146,162 127,169 C140,160 152,146 155,124 C157,104 156,86 154,73 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(81, 132, 6.2, 6.2, -5, 0.4)}
      ${S.blushPath(142, 132, 10.5, 6.8, 5, 0.45)}
      <path d="M150,111 Q148,115 150,119 M87,137 Q85,142 86,147 M132,137 Q135,143 133,148 M102,158 Q108,161 115,158" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.6"/>

      <path d="${glassL}" fill="#e6f2f5" fill-opacity="0.26" stroke="none"/>
      <path d="${glassR}" fill="#e6f2f5" fill-opacity="0.26" stroke="none"/>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 110.5, 2.7, 4.2, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 110.5, 3.2, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M84,116 Q90,118.5 96,116 M121,116 Q127,118.5 134,116" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.65"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,111.5 Q90,102.5 96,111.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.6"/>
        <path d="M120,111.5 Q127,102.5 134,111.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 112.2, 2.6, 3.7, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 112.2, 3.1, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,105 L97,109 L97,111.5 L83,108 Z M135,104.5 L119,109 L119,111.5 L135,107.5 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83.5,107.5 L97,110.5 M134,107 L119,110.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <path d="M82,107 L90,99 L92.5,101 L84,110 Z M118,107 L128,99 L131,101 L120,110 Z" fill="#ffffff" fill-opacity="0.52" stroke="none"/>
      <path d="${glassL}" fill="none" stroke="${P.brassStr}" stroke-width="2.8"/>
      <path d="${glassL}" fill="none" stroke="${P.brass}" stroke-width="1.3"/>
      <path d="${glassR}" fill="none" stroke="${P.brassStr}" stroke-width="2.9"/>
      <path d="${glassR}" fill="none" stroke="${P.brass}" stroke-width="1.4"/>
      <path d="M101.8,110 Q107,107.2 112.5,110 M72,109 L78.2,109.5 M141.5,109.5 L166,108" fill="none" stroke="${P.brassStr}" stroke-width="2.3"/>

      <g class="x-neutral">
        <path d="M78,94 C85,88 94,88 100,92 C98,95 93,94 87,94 C82,94.5 79,96 78,94 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
        <path d="M142,94 C133,88 123,88 114,92 C116,95 123,94 130,94 C136,94.5 140,96 142,94 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
      </g>
      <g class="x-happy">
        <path d="M78,90 C85,83 94,84 100,88 C98,91 93,90 87,90 C82,90.5 79,92 78,90 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
        <path d="M143,90 C133,83 123,84 114,88 C116,91 123,90 131,90 C137,90.5 141,92 143,90 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
      </g>
      <g class="x-annoy">
        <path d="M79,91 L101,98 L99,102 L78,95 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
        <path d="M141,91 L113,98 L115,102 L142,95 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/>
      </g>

      <path d="M107,117.5 C104,123.5 99.5,128 98.5,131.5 C98,134.5 101.5,136.5 107,136 C111.5,135.5 113.5,133 112,130 C110.5,126.5 108.5,122.5 107,117.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M100.5,132.5 Q105.5,134.5 110.5,132" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <g class="x-neutral"><path d="M95,143 Q106,152 119,143.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M94,141 C100,147 112,147 120,141.5 C119,154 113,157.5 106,157.5 C99,157.5 95,154 94,141 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M96.5,142 Q106.5,147 117.5,142.5 L116,146 Q106.5,149 98,146 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M96,148.5 Q107,142 119,148.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M69,91 C67,66 86,43 120,40 C150,42 169,62 171,88 C161,72 147,62 127,57 C106,69 84,77 69,91 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M126,58 Q129,49 131,42 M78,68 Q100,53 122,56 M161,75 Q148,62 128,59 M72,84 Q92,73 111,66" fill="none" stroke="${P.hairStr}" stroke-width="1.5"/>
      <g transform="rotate(-22 84 65)">
        <path d="M74,63 C79,59.5 89,59.5 94,62.5 L92,67.5 C87,66.5 79,67.5 74,66 Z" fill="${P.tort}" stroke="${P.tortStr}" stroke-width="1.4"/>
        <path d="M78,62.5 L82,65 M86,62.5 L89,65" fill="none" stroke="${P.tortHi}" stroke-width="1.4"/>
      </g>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'batu',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 280 280',
      rootTransform: 'matrix(0.98, 0, 0, 0.92, 42.32, 22.40)',
      outerStrokeWidth: 4.9,
      parts: [
        {
          key: 'arml',
          joint: { x: 64, y: 202, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M55,272 C57,275 57,278 55,280 M61,272 C63,275 63,278 61.5,280" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armLSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
            <path d="M50,255 Q58,260 66,257" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.7"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 156, y: 202, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M166,264.6 C168,269.3 168,272.4 165.5,276.4 M172.5,264.6 C174.5,269.3 174.5,273.3 172.5,276.6" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armRSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
            <path d="M158,253 Q168,257 179,252" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.7"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 168, cls: 'rk-34-head' },
          outerPaths: [hairBackSil, earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildChuBaTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#e6ae7e', skinM:'#ce8f5c', skinD:'#b37242', skinStr:'#945b33',
      hair:'#3d2c22', hairHi:'#5c4436', hairStr:'#241811',
      hatL:'#f2dc9e', hatM:'#e4c47a', hatD:'#caa152', hatStr:'#96722d',
      strap:'#9e4434', strapStr:'#69281d',
      shirtL:'#9e7047', shirtM:'#855a36', shirtD:'#6b4627', shirtStr:'#4f3119',
      btn:'#52331a', btnStr:'#3b2210',
      khanW:'#f2ede2', khanWStr:'#aba290',
      khanB:'#385269', khanBMix:'#25384a',
      eyeInk:'#241a14', eyeCrease:'#5e351b', mouthStr:'#733822'
    };
    const S = makePoseSkin('chuba', 'turn', uid, skinMode, P, [102, 98, 84]);

    const neckSil       = 'M98,154 Q100,174 94,194 Q115,206 138,194 Q133,174 135,154 Z';
    const khanCollarSil = 'M78,182 C100,194 131,194 152,182 L154,194 L76,194 Z';
    const torsoSil      = 'M92,184 C72,188 50,194 36,204 L42,252 L53,252 C56,276 59,296 60,314 C58,348 56,378 55,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,252 L195,252 L202,204 C186,194 161,188 139,184 Q116,202 92,184 Z';
    const armLSil       = 'M48,212 L36,204 C25,216 23,240 24,268 C25,288 26,302 27,312 C25,334 27,366 34,398 Q43.5,404 53,396 C55,366 56,336 55,312 C56,292 57,272 56,252 C55,236 52,222 48,212 Z';
    const handLSil      = 'M35,395 C32,408 31,424 33,436 C35,446 38,452 42,452 C46,452 49,446 50,435 C51,428 52,424 53,420 C56,423 58,420 58,412 C57,405 55,399 52,394 Z';
    const armRSil       = 'M186,214 L201,204 C216,216 218,240 217,268 C216,288 215,302 214,312 C217,334 214,366 206,398 Q194.5,404 183,396 C181,366 179,336 180,312 C179,292 178,272 179,252 C180,236 182,222 186,214 Z';
    const handRSil      = 'M203,395 C207,408 208,424 206,436 C204,446 200,452 195,452 C191,452 188,446 187,435 C186,428 185,424 184,420 C181,423 177,420 177,412 C178,405 181,399 184,394 Z';

    const hatSil        = 'M28,68 C84,30.667 146,30.667 208,68 C210.667,72 209.333,74.667 204,76 L32,76 C26.667,74.667 25.333,72 28,68 Z';
    const hairSil       = 'M68,101 C65,90 66,79 71,73 L169,73 C174,80 175,93 171,105 L164,101 L75,99 Z';
    const earRSil       = 'M166,98 C176,96.5 180,101 178.5,111 C177,119.5 172,123 164,121.5 Z';
    const headSil       = 'M73,93 C72,68 90,54 120,54 C153,54 170,69 169,96 C171,120 166,139 155,152 C143,164 126,168.5 108,168.5 C93,168.5 82,162.5 76,150 C71.5,140 70.5,130 72,121 C69,112 70,101 73,93 Z';

    const bodyInner = `
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M53,250 C61,284 64,310 62,340 C60,366 59,386 58,404 L55,404 C56,378 58,348 60,314 C59,296 56,276 53,250 Z M183,250 C173,284 169,310 171,340 C173,366 175,386 176,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,250 Z" fill="${P.shirtD}" fill-opacity="0.55" stroke="none"/>
      <path d="M159,191 C173,197 185,202 193,207 L180,262 L170,306 L177,404 L162,404 C164,356 165,310 164,272 C165,240 163,212 159,191 Z" fill="${P.shirtM}" fill-opacity="0.7" stroke="none"/>
      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M97,164 Q115,175 133,164 L133,174 Q115,185 97,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M94,184 L108,214 L126,184 Z" fill="${S.handFill}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M112,182 C104,183.3 97,187.7 91,194 C96,201 104,204 112,202 L112,182 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M112,182 C121,183.3 128,187.7 134,194 C129,201 120,204 112,202 L112,182 Z" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M105,214 L111,214 L111,404 L105,404 Z" fill="${P.shirtD}" fill-opacity="0.4" stroke="none"/>
      <path d="M107,214 L107,404" fill="none" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="${ovalPath(107, 250, 3.1, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 286, 3.1, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 322, 3.1, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 358, 3.1, 3.2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.4"/>
      <path d="M62,332 L89,332 L89,376 Q75.5,384 62,376 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M128,332 L162,332 L162,376 Q145,384 128,376 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M62,337 L89,337 M128,337 L162,337 M69,394 Q85,399 98,395" fill="none" stroke="${P.shirtStr}" stroke-width="1.4" opacity="0.72"/>

      <path d="M105,197 L132,196 L134,292 L106,290 Z" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.7"/>
      <path d="M113,197 L113,290 M124,196 L125,291 M106,212 L132,212 M106,228 L132,228 M106,244 L133,244 M106,260 L133,260 M106,276 L134,276" fill="none" stroke="${P.khanB}" stroke-width="3.4" opacity="0.88"/>
      <path d="M109,290 L109,299 M115,291 L115,300 M121,291 L121,300 M127,292 L127,301 M131,292 L131,300" fill="none" stroke="${P.khanWStr}" stroke-width="1.6"/>
      <path d="M77,196 L102,198 L99,278 L74,275 Z" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.7"/>
      <path d="M84,197 L82,276 M94,198 L92,277 M76,212 L101,214 M75,228 L100,230 M75,244 L100,246 M74,260 L99,262" fill="none" stroke="${P.khanB}" stroke-width="3.4" opacity="0.9"/>
      <path d="M77,275 L76,284 M82,276 L81,285 M88,277 L87,286 M93,277 L92,286 M97,278 L96,286" fill="none" stroke="${P.khanWStr}" stroke-width="1.6"/>
      <path d="M78,182 C98,193 128,193 151,182 C154,191 151,200 142,203 C124,211 106,211 88,203 C78,200 75,191 78,182 Z" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.8"/>
      <path d="M85,185 L83,201 M97,190 L95,206 M112,192 L112,208 M128,190 L130,206 M142,185 L144,201 M77,194 Q112,205 152,194" fill="none" stroke="${P.khanB}" stroke-width="3.6"/>
    `;

    const headInner = `
      <path d="${hairSil}" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M171,80 L165,78 M171,90 L166,90" fill="none" stroke="${P.hairHi}" stroke-width="1.4" opacity="0.7"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M169,104 C172.5,107 173,112 170.5,116" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154,75 C165,88 168,109 164,132 C160,147 146,160 126,166 C139,157 152,143 155,123 C157,104 156,88 154,75 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M71,76 L169,76 L168,88 C139,83 96,83 72,88 Z" ${S.brimShade()} stroke="none"/>
      <path d="M75,77 C76,112 83,146 100,161 C105,164 112,164 118,161 C141,146 156,112 160,77 L156.5,77 C152.5,109 138,143 115,158 C110,160.5 106,160.5 102,158 C86,143 79,109 78,77 Z" fill="${P.strap}" stroke="${P.strapStr}" stroke-width="1.1"/>
      <path d="${ovalPath(108, 162.5, 3.2, 2.4, 0, 0)}" fill="${P.strap}" stroke="${P.strapStr}" stroke-width="1.1"/>

      <g class="x-neutral">
        <path d="M77,95 L90,90 L101,93 L99,97.5 L90,95 L78,99 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
        <path d="M144,95 L129,90 L114,93 L116,97.5 L129,95 L143,99 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
      </g>
      <g class="x-happy">
        <path d="M77,91 Q89,84 101,90 L99,94 Q89,89 78,94 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
        <path d="M145,91 Q130,84 114,90 L116,94 Q130,89 143,94 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
      </g>
      <g class="x-annoy">
        <path d="M78,91 L101,99 L99,103 L78,95 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
        <path d="M144,91 L113,99 L115,103 L144,95 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 107.5, 3.1, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 107.5, 3.7, 3.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M84,104 Q90,101 96,104 M119,104 Q127,101 135,104" fill="none" stroke="${P.eyeCrease}" stroke-width="1.8"/>
        <path d="M84,112 Q90,114 96,112 M120,112 Q127,114 134,112" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.7"/>
        <path d="M138,106 L144,104 M138,109 L143,111" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.75"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,108.5 Q90,100 96,108.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M119,108.5 Q127,100 135,108.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M139,107 L144,104" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 109, 3.0, 3.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 109, 3.5, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,102 L97,106 L97,109 L83,105 Z M135,102 L119,106 L119,109 L135,105 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83,104 L97,108 M135,104 L119,108" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <path d="M107,113 C103,121 98.5,126.5 96.5,130 C96,133.5 100,135.5 106,135.5 C111.5,135.5 114.5,133 113.5,130 C111,126.5 109,121 107,113" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M99,132 Q105.5,134.5 111.5,132" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <g class="x-neutral"><path d="M94,142 Q106,149 120,142.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>
      <g class="x-happy">
        <path d="M93,140 C101,145 113,145 122,140.5 C120,153.5 113,157 106,157 C99,157 94,153.5 93,140 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M95.5,141 Q106.5,146 119.5,141.5 L118,146 Q106.5,149 97,146 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M94,147.5 Q106,140 120,147.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>

      <path d="M79,138 L81,140 M85,146 L87,148 M93,152 L95,154 M102,156 L104,158 M112,158 L114,159 M122,156 L124,158 M133,153 L135,151 M141,146 L143,148 M147,138 L148,140 M107,154 L109,155 M117,153 L119,155" fill="none" stroke="${P.hairHi}" stroke-width="1.6" opacity="0.72"/>

      <path d="${hatSil}" fill="${P.hatM}" stroke="${P.hatStr}" stroke-width="2.1"/>
      <path d="M115,40 C146,40.5 177,52 208,68 C210.7,72 209.3,74.7 204,76 L115,76 Z" fill="${P.hatD}" stroke="none"/>
      <path d="M28,68 C57,49 86,40.5 115,40 L109,76 L32,76 C26.7,74.7 25.3,72 28,68 Z" fill="${P.hatL}" stroke="none"/>
      <path d="M58,56 Q115,47 174,56 M40,66 Q115,56 194,66" fill="none" stroke="${P.hatStr}" stroke-width="1.3" opacity="0.78"/>
      <path d="M115,41 L51,75 M115,41 L84,75 M115,41 L115,75 M115,41 L149,75 M115,41 L183,75" fill="none" stroke="${P.hatStr}" stroke-width="1.2" opacity="0.52"/>
      <path d="M29,72 C86,69 147,69 207,72" fill="none" stroke="${P.hatStr}" stroke-width="1.8"/>
      <path d="M108,42 Q115,39 122,42" fill="none" stroke="${P.hatStr}" stroke-width="1.8"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'chuba',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '18 0 284 468',
      rootTransform: 'matrix(0.95, 0, 0, 1, 46, 0)',
      outerStrokeWidth: 4.75,
      parts: [
        {
          key: 'arml',
          joint: { x: 46, y: 208, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M51,404 C50,411 50,416 51,420 M38,430 C38,439 38,446 37,450 M43,430 C43,440 43,447 42,451 M47,428 C47,437 47,444 46,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armLSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M51,220 C54,252 54,298 53,396 L46,399 C48,310 49,254 51,220 Z" fill="${P.shirtD}" fill-opacity="0.55" stroke="none"/>
            <path d="M44,312 Q49,316 55,312 M33,389 Q43.5,395 53.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, khanCollarSil, torsoSil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 186, y: 210, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M184,404 C185,411 185,416 184,420 M200,430 C200,439 200,446 201,450 M194,430 C194,440 194,447 195,451 M189,428 C189,437 189,444 190,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armRSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M183,220 C179,252 180,298 182,396 L189,399 C187,310 186,254 183,220 Z" fill="${P.shirtM}" fill-opacity="0.75" stroke="none"/>
            <path d="M191,312 Q185,316 179,312 M207,389 Q194.5,395 182.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>`
        },
        {
          key: 'head',
          joint: { x: 110, y: 162, cls: 'rk-34-head' },
          outerPaths: [hatSil, hairSil, earRSil, headSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildBeNaTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae1ca', skinM:'#efc09a', skinD:'#dba074', skinStr:'#b57650',
      blush:'#ef9a89',
      hairL:'#5c4a3e', hairM:'#42342b', hairD:'#2b211b', hairStr:'#231914',
      bowL:'#eb5e55', bowD:'#cf3f38', bowStr:'#8f241e',
      scarfL:'#e03e4f', scarfD:'#bd2838', scarfHi:'#ed5866', scarfStr:'#871925',
      blouseL:'#f4bfd0', blouseM:'#e69fb6', blouseD:'#cf7e99', blouseStr:'#9e546d',
      collarL:'#fffdf7', collarD:'#ebe4d4', collarStr:'#b5aa94',
      badgeB:'#4f83a8',
      eyeInk:'#221710', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#9e443d'
    };
    const S = makePoseSkin('bena', 'turn', uid, skinMode, P, [104, 110, 80]);

    const neckSil      = 'M103,163.2 Q104,175.1 101,188 Q115,194.4 129,188 Q127,175.1 128,163.2 Z';
    const collarSil    = 'M90,182 C96,189 104,191 109,190 C115,191 125,189 132,182 C138,186 140,193 133,198 C124,203 115,201 109,196 C104,201 96,203 88,198 C83,193 85,186 90,182 Z';
    const bodySil      = 'M102,185.2 C84,190.1 70,198.7 61,210.9 C52,223.1 48,248.8 49,288 L182,288 C183,248.8 179,223.1 169,210.9 C160,198.7 146,190.1 128,185.2 C121,188.9 114,188.9 107,185.2 Z';
    const armLSil      = 'M66,209.8 C52,235.1 55,253.5 55,262.8 C56,272 56,280.1 73,268.5 C73,254.3 75,231.3 75,231.3 C75,231.3 68,217.7 66,209.8 Z';
    const handLSil     = 'M55,270.8 C61,272.9 67,271.8 72.5,267.7 C75.5,272.3 75,276.7 71,280.9 C63.5,284.5 57.5,284 52,279.3 C51,275.7 52,272.9 55,270.8 Z';
    const armRSil      = 'M167,209.8 C176,221.4 179,242 180,268.1 C180,271.2 172,272.7 163,268.1 C162,253.1 159,232.1 159,232.1 L167,209.8 Z';
    const handRSil     = 'M163,267.8 C169.5,270.9 175,270.9 179.5,267.8 C182.5,273.3 181.5,278.5 176.5,283.4 C169.5,286.5 163.5,285.2 158.5,279.7 C157.5,275.5 159,271.5 163,267.8 Z';

    const pigtailLSil  = 'M66,96 C54,99 49,108.5 51,122.8 C52,132 57,137.5 65,138.4 C61,126.5 62,115.5 66,109.9 Z';
    const bowLSil      = 'M59,109.9 C55,107.2 54,104.4 57,100.8 C60,98 63,99.8 65,104.4 C67,99.8 70,98.9 73,102.6 C74,107.2 72,109.9 67,111.8 C64,112.7 61,111.8 59,109.9 Z';
    const hairBackSil  = 'M64,118 C57,88 73,51.2 120,49.4 C167,51.2 184,87.9 177,119.1 C173,128.3 167,126.5 165,119.1 L77,119.1 C74,126.5 67,126 64,118 Z';
    const pigtailRSil  = 'M176,95.3 C192,98 200,108.1 198,122.8 C197,132 191,137.5 180,138.4 C185,126.5 184,115.5 176,109.9 Z';
    const bowRSil      = 'M186,109.9 C191,107.2 192,104.4 188,100.8 C184,98 181,99.8 178,104.4 C175,99.8 172,98.9 168,102.6 C167,107.2 169,109.9 176,111.8 C180,112.7 183,111.8 186,109.9 Z';
    const earRSil      = 'M164,116 C173,114.5 176.5,119 175,128 C173.5,135.5 169,139 161.5,137.5 Z';
    const headSil      = 'M73,106 C72,81 90,69.5 120,69 C153,70 170,83 169,108 C171,130 166,147 155,159 C143,170 127,174.5 109,174.5 C94,174.5 83,169 77,158 C72.5,148 71.5,138 73,128 C70,120 71,112 73,106 Z';
    const hairFrontSil = 'M68,113.6 C64,82.4 81,54.9 120,53 C161,54.9 178,82.4 172,113.6 C168,102.6 165,95.3 162,90.7 C148,92.5 135,93.4 121,93.4 C119,88.8 117.5,86.1 115,86.1 C113,86.1 111.5,88.8 109,93.4 C96,93.4 84,92.5 76,90.7 C73,95.3 70,102.6 68,113.6 Z';

    const bodyInner = `
      <path d="${bodySil}" fill="${P.blouseL}" stroke="${P.blouseStr}" stroke-width="2.1"/>
      <path d="M74,203 C77,229 77,259 75,288 L49,288 C48,249 52,223 61,211 C65,207 69,204 74,203 Z M157,203 C153,229 153,259 155,288 L182,288 C183,249 179,223 169,211 C165,207 161,204 157,203 Z" fill="${P.blouseM}" stroke="none"/>
      <path d="M165,207 C175,221 180,247 182,288 L169,288 C168,255 165,226 159,204 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
      <path d="M83,203 C78,218 76,232 75,244 M147,203 C152,218 155,232 156,244" fill="none" stroke="${P.blouseStr}" stroke-width="1.6" opacity="0.68"/>
      <path d="M105,204 L111,204 L111,288 L105,288 Z" fill="${P.blouseM}" fill-opacity="0.55" stroke="none"/>
      <path d="M108,204 L108,288" fill="none" stroke="${P.blouseStr}" stroke-width="1.5"/>
      <path d="${ovalPath(108, 244, 2.8, 2.9, 0, 0)}" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <path d="${ovalPath(108, 268, 2.8, 2.9, 0, 0)}" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <path d="M124,226 L146,226 L146,237 L124,237 Z" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <path d="M124,226 L146,226 L146,229.5 L124,229.5 Z" fill="${P.badgeB}" stroke="none"/>
      <path d="M128,233 L142,233" fill="none" stroke="${P.badgeB}" stroke-width="1.4" opacity="0.8"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M103,171 Q115,178 127,171 L127,177 Q115,184 103,177 Z" ${S.neckShade} stroke="none"/>
      <path d="${collarSil}" fill="${P.collarL}" stroke="${P.collarStr}" stroke-width="1.7"/>
      <path d="M109,190 L109,196" fill="none" stroke="${P.collarStr}" stroke-width="1.4"/>
      <path d="M90,186 C103,193 118,193 130,186 L130,192 C118,199 103,199 90,192 Z" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M105,196 L96,224 L104,223 L110,198 Z" fill="${P.scarfL}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M112,196 L121,225 L113,224 L108,198 Z" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M103,191 Q108.5,187 114,191 L113,200 Q108.5,203 104,200 Z" fill="${P.scarfHi}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M105.5,193 L111.5,196" fill="none" stroke="${P.scarfStr}" stroke-width="1.2" opacity="0.7"/>
    `;

    const headInner = `
      <path d="${pigtailLSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M55,103 C50,111 50,122 56,132" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.72"/>
      <path d="${pigtailRSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M188,102 C194,110 194,122 186,132" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.58"/>
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M70,115 C64,95 73,62 120,56 C167,62 177,95 171,115 L165,119 L77,119 Z" fill="${P.hairD}" stroke="none"/>
      <path d="${bowLSil}" fill="${P.bowL}" stroke="${P.bowStr}" stroke-width="1.6"/>
      <path d="${ovalPath(63, 106, 2.5, 2.7, 0, 0)}" fill="${P.bowD}" stroke="${P.bowStr}" stroke-width="1.2"/>
      <path d="${bowRSil}" fill="${P.bowL}" stroke="${P.bowStr}" stroke-width="1.7"/>
      <path d="M186,104 L180,106 M173,104 L178,106" fill="none" stroke="${P.bowStr}" stroke-width="1.3"/>
      <path d="${ovalPath(178, 106, 2.8, 2.8, 0, 0)}" fill="${P.bowD}" stroke="${P.bowStr}" stroke-width="1.3"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M167,121 C170.5,123.5 170.5,128 168,131" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154,84 C164,95 168,116 164,137 C160,152 146,165 127,171 C140,162 152,149 155,129 C157,110 156,95 154,84 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(80, 136.5, 6.2, 6.0, -5, 0.42)}
      ${S.blushPath(142, 136.5, 10.5, 6.2, 5, 0.48)}

      <g class="x-neutral">
        <path d="M81,101 C85,95 94,95 99,100 C97,103.5 93,103.5 89,103.5 C85,103.5 82,103.5 81,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M141,101 C134,95 122,95 115,100 C117,103.5 123,103.5 128,103.5 C134,103.5 138,103.5 141,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-happy">
        <path d="M81,97 C85,90 94,91 99,96 C97,99.5 93,99.5 88,99.5 C84,99.5 82,99.5 81,97 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M142,97 C134,90 122,91 115,96 C117,99.5 123,99.5 129,99.5 C135,99.5 139,99.5 142,97 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-annoy">
        <path d="M82,98 L100,106 L98,110 L81,102 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M140,98 L114,106 L116,110 L141,102 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 117.5, 3.1, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 117.5, 3.7, 5.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M87,114.5 L83.5,110.5 M131,114.5 L135.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,118.5 Q90,109 96,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M119.5,118.5 Q127,109 134.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M85,115.5 L82,112 M133,115.5 L137,112" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 119, 3.0, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 119, 3.6, 4.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,110.5 L97,115 L97,118 L83,114 Z M135,110.5 L119,115 L119,118 L135,114 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M84,113 L97,117 M134,113 L119,117" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <path d="M107,127 C104.5,132 101.5,135.5 100,137.5 C99.5,140 102.5,141.5 107,141.5 C111,141.5 113,140 112.5,137.5 C111,135.5 109,132 107,127" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M102,139 Q107,141 111.5,139" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <g class="x-neutral"><path d="M96,149 Q107,156 120,149.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M95,146 C102,152 114,152 121,146.5 C120,158.5 114,162.5 108,162.5 C102,162.5 96,158.5 95,146 Z" fill="#d96759" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M97.5,147 Q107.5,151 118.5,147.5 L117,151 Q107.5,154 99,151 Z" fill="#fffdf7" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M97,154.5 Q108,148 119,154.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M68,104 C66,77 83,56 120,54.5 C157,56 173,77 172,104 C165,85 151,73 127,74 C110,74 85,79 68,104 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M81,69 C104,61 134,61 157,69 M76,80 Q96,74 111,84 M162,80 Q140,74 122,84" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.72"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'bena',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 280 280',
      rootTransform: 'matrix(0.9, 0, 0, 0.9, 51.6, 28)',
      outerStrokeWidth: 5.15,
      parts: [
        {
          key: 'arml',
          joint: { x: 64, y: 212, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M58,274 C59.8,277.3 59.8,280.2 58,282.7 M64,274 C65.8,277.3 66,280.2 64.5,282.7" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armLSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M55,257 Q63,262 72,259" fill="none" stroke="${P.blouseStr}" stroke-width="1.6"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, collarSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 168, y: 212, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M167,271.7 C168.5,275.8 168.2,279.5 166.2,282.7 M173.2,271.7 C174.7,275.8 174.7,279.2 173.2,282" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armRSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M162,257 Q171,261 179,257" fill="none" stroke="${P.blouseStr}" stroke-width="1.6"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 168, cls: 'rk-34-head' },
          outerPaths: [pigtailLSil, pigtailRSil, hairBackSil, bowLSil, bowRSil, earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildCoMaiTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae6d1', skinM:'#f0cca8', skinD:'#dfa879', skinStr:'#b3744e',
      blush:'#ec9682',
      hairL:'#57463b', hairM:'#3b2f28', hairD:'#251c17', hairStr:'#1d1511',
      tieL:'#ed6752', tieD:'#cf4734', tieStr:'#8a2618',
      clipL:'#7cc3a4', clipHi:'#bbead6', clipStr:'#3b7a60',
      earGold:'#f2c94c', earGoldStr:'#916c17', earCoral:'#ef8a6f', earCoralStr:'#9c452f',
      blouseL:'#f7b8a0', blouseM:'#ea9a7e', blouseD:'#d47f63', blouseStr:'#9c5038',
      apronL:'#ebb368', apronM:'#d99844', apronD:'#bf7e2d', apronStr:'#875313',
      wood:'#8a5624', woodStr:'#573311', metal:'#cfd6db', metalStr:'#68727a',
      eyeInk:'#211611', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a1483f', veinStr:'#d9634f'
    };
    const S = makePoseSkin('comai', 'turn', uid, skinMode, P, [104, 98, 82]);

    const rotPt = (x, y, deg, cx, cy) => {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return [+(cx + (x - cx)*c - (y - cy)*s).toFixed(1), +(cy + (x - cx)*s + (y - cy)*c).toFixed(1)];
    };
    const tHair = (x, y) => [+(x*1.02 - 9.0).toFixed(1), +(y*0.9825 + 1.95).toFixed(1)];
    const [cp1, cp2, cp3, cp4] = [[86,51.6],[102,51.6],[102,56.4],[86,56.4]].map(([x,y]) => tHair(...rotPt(x, y, -20, 94, 54)));
    const hairClipPath = `M${cp1[0]},${cp1[1]} L${cp2[0]},${cp2[1]} L${cp3[0]},${cp3[1]} L${cp4[0]},${cp4[1]} Z`;
    const [cdx, cdy] = tHair(...rotPt(90, 53.2, -20, 94, 54));

    const neckSil       = 'M102,152 Q103.5,167 101,184 Q115,192 130,184 Q128,167 129.5,152 Z';
    const apronStrapSil = 'M93,176 L101,176 L94,202 L86,202 Z M126,176 L118,176 L124,202 L132,202 Z';
    const bodySil       = 'M100,176 Q66,184 54,204 Q41,225 40,300 L196,300 Q194,225 180,204 Q166,184 132,176 Q116,188 100,176 Z';
    const armLSil       = 'M60,196 Q42,206 41,242 Q40,258 44,270 Q48,278 56,277 Q63,276 66,268 Q68,232 70,210 Q68,196 60,197 Z';
    const handLSil      = 'M45,266 Q58,272 69,264 Q73,275 65,283 Q52,290 42,280 Q39,272 45,266 Z';
    const armRSil       = 'M174,196 Q196,206 198,242 Q199,258 194,270 Q190,278 180,277 Q172,276 169,268 Q166,232 164,210 Q166,196 174,197 Z';
    const handRSil      = 'M192,266 Q177,272 164,264 Q159,275 168,283 Q183,290 196,280 Q199,272 192,266 Z';

    const ponytailSil   = 'M174,102.2 C195,106.1 206,125.7 200,153.3 C196,170.9 185,184.7 171,190.6 C174,174.9 172,159.2 167,145.4 C163,131.6 164,114 174,102.2 Z';
    const ponyTieSil    = 'M169,102.2 C173,95.3 185,98.2 187,106.1 C185,113 173,112 169,106.1 Z';
    const hairBackSil   = 'M64,104 C58,68 75,33.4 121,31.4 C166,33.4 184,68.8 176,106.1 C172,112 167,110 165,102.2 L75,102.2 C72,110 67,110 64,104 Z';
    const earRSil       = 'M168,96.3 Q181,94.3 179,109.3 Q177,122.3 164,120.3 Z';
    const earStudRSil   = ovalPath(174, 121, 2.1, 2.1, 0, 0);
    const earStemRSil   = 'M172.9,121 L175.1,121 L175.1,126.5 L172.9,126.5 Z';
    const earCoralRSil  = ovalPath(174, 128, 2.9, 2.9, 0, 0);
    const headSil       = 'M72,95 Q69,55 121,54.5 Q173,56 170,96 Q176,129 160,149 Q144,166.5 109,166.5 Q89,166.5 77,149 Q69,131 72,95 Z';
    const hairFrontSil  = 'M66,99 C60,66.8 78,33.4 121,31.4 C164,33.4 181,66.8 174,100.2 C166,78.6 151,62.9 130,55 C105,68.8 81,78.6 66,99 Z';

    const bodyInner = `
      <path d="${bodySil}" fill="${P.blouseL}" stroke="${P.blouseStr}" stroke-width="2.1"/>
      <path d="M66,196 C71,224 72,254 70,300 L40,300 C42,230 48,204 56,198 C59,196 62,196 66,196 Z M168,196 C162,224 161,254 163,300 L196,300 C194,230 187,204 178,198 C175,196 172,196 168,196 Z" fill="${P.blouseM}" stroke="none"/>
      <path d="M174,202 C187,222 193,250 196,300 L175,300 C173,262 170,229 164,199 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
      <path d="M84,208 C80,238 78,268 77,298 M147,208 C151,238 153,268 154,298" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.58"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M103,162 Q115,171 128,162 L128,168 Q115,177 103,168 Z" ${S.neckShade} stroke="none"/>
      <path d="M100,176 Q115,189 131,176 L133,183 Q115,196 98,183 Z" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="1.5"/>

      <path d="M87,200 Q90,186 95,177 L101,177 Q97,187 95,200 Z" fill="${P.apronL}" stroke="${P.apronStr}" stroke-width="1.6"/>
      <path d="M131,200 Q129,186 124,177 L118,177 Q122,187 124,200 Z" fill="${P.apronM}" stroke="${P.apronStr}" stroke-width="1.6"/>
      <path d="M87,200 Q108,193 131,200 Q136,230 132,252 Q108,261 85,252 Q81,230 87,200 Z" fill="${P.apronL}" stroke="${P.apronStr}" stroke-width="1.9"/>
      <path d="M121,200 Q127,200 131,200 Q136,230 132,252 Q126,255 120,256 Q123,232 121,200 Z" fill="${P.apronM}" stroke="none"/>
      <path d="M90,203 Q108,197 128,203" fill="none" stroke="${P.apronStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="${ovalPath(91, 202, 2.5, 2.5, 0, 0)}" fill="${P.wood}" stroke="${P.woodStr}" stroke-width="1.2"/>
      <path d="${ovalPath(127, 202, 2.5, 2.5, 0, 0)}" fill="${P.wood}" stroke="${P.woodStr}" stroke-width="1.2"/>
      <path d="M111,225 L117,209 Q119,204 115,203 L113,207 L107,224 Z" fill="${P.metal}" stroke="${P.metalStr}" stroke-width="1.4"/>
      <path d="M93,223 L123,223 L123,241 Q108,246 93,241 Z" fill="${P.apronD}" fill-opacity="0.45" stroke="${P.apronStr}" stroke-width="1.5"/>
      <path d="M93,227 L123,227" fill="none" stroke="${P.apronStr}" stroke-width="1.1" opacity="0.72"/>
    `;

    const headInner = `
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M169,103 C172.5,106 172.5,111 170,115" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${earStemRSil}" fill="${P.earGoldStr}" stroke="${P.earGoldStr}" stroke-width="0.9"/>
      <path d="${earStudRSil}" fill="${P.earGold}" stroke="${P.earGoldStr}" stroke-width="1.2"/>
      <path d="${earCoralRSil}" fill="${P.earCoral}" stroke="${P.earCoralStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M153,71 C165,84 169,106 163,127 C157,143 144,156 126,163 C139,154 151,140 155,120 C158,101 156,85 153,71 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(80, 131.5, 6.8, 6.4, -5, 0.42)}
      ${S.blushPath(144, 131.5, 11.5, 6.8, 5, 0.48)}

      <g class="x-neutral">
        <path d="M78,88 Q89,76 100,88 Q98,91 89,84 Q80,85 78,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M144,88 Q129,76 114,88 Q117,91 129,84 Q141,85 144,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M78,84 Q89,72 100,84 Q98,87 89,80 Q80,81 78,84 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M145,84 Q129,72 114,84 Q117,87 129,80 Q141,81 145,84 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-annoy">
        <path d="M79,84 L101,91 L99,95 L78,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M143,84 L113,91 L115,95 L144,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M145,100 L148,94 L151,100 M153,102 L156,96" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="M84,107 Q90,98 96,107" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M120,107 Q127,98 134,107" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M85,104 L81.5,100 M133,104 L137.5,100" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M85.5,101.5 L93.5,106 L85.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M132.5,101.5 L123,106 L132.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 107.5, 2.7, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 107.5, 3.2, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,98.5 L97,103.5 L97,106.5 L83,102 Z M135,98.5 L119,103.5 L119,106.5 L135,102 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M84,101 L97,105.5 M134,101 L119,105.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <path d="M107,117 C104,123 100.5,127 99,130 C98.5,132.5 101.5,134.5 107,134.5 C112,134.5 114,132.5 113.5,130 C112,127 109.5,123 107,117" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M101,132 Q106.5,134.3 111.5,132" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral"><path d="M95,142 Q107,150 120,142.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M94,140 C102,146 114,146 122,140.5 C121,153 114,156.5 107,156.5 C100,156.5 95,153 94,140 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M96.5,141 Q107.5,145 119.5,141.5 L118,145.5 Q107.5,148.5 98,145.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M95,148.5 Q107,141 120,148.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M67,90 C65,61 86,33 121,31.5 C155,33 173,56 173,86 C162,67 148,57 130,54 C106,66 84,74 67,90 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M130,55 L135,44 M84,46 Q116,35 148,46 M122,57 Q98,65 80,75" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <path d="${hairClipPath}" fill="${P.clipL}" stroke="${P.clipStr}" stroke-width="1.5"/>
      <path d="${ovalPath(cdx, cdy, 1.0, 1.0, 0, 0)}" fill="${P.clipHi}" stroke="none"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'comai',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 200 280',
      rootTransform: 'matrix(0.94, 0, 0, 0.95, 7.2, 14)',
      outerStrokeWidth: 4.92,
      overflowVisible: true,
      parts: [
        {
          key: 'arml',
          joint: { x: 56, y: 202, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M47,267 Q50,275 46,281 M55,268 Q58,275 55,281 M62,266 Q64,273 61,278" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armLSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M41,256 Q53,261 67,256 M43,262 Q54,267 66,262" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.72"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, apronStrapSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 174, y: 202, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M189,267 Q186,275 190,281 M180,268 Q177,275 180,281 M172,266 Q170,273 173,278" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armRSil}" fill="${P.blouseD}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M168,256 Q183,261 198,256 M169,262 Q182,267 196,262" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.72"/>`
        },
        {
          key: 'sway',
          joint: { x: 173, y: 102, cls: 'rk-34-sway' },
          outerPaths: [ponytailSil, ponyTieSil],
          innerMarkup: `
            <path d="${ponytailSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
            <path d="M181,108 C192,116 197,133 192,154 C189,167 181,178 172,185 C178,168 180,149 176,132 C174,122 175,114 181,108 Z" fill="${P.hairD}" stroke="none"/>
            <path d="M180,117 C188,133 188,155 179,175" fill="none" stroke="${P.hairL}" stroke-width="1.6" opacity="0.72"/>
            <path d="${ponyTieSil}" fill="${P.tieL}" stroke="${P.tieStr}" stroke-width="1.8"/>
            <path d="M172,103 Q178,106 183,104" fill="none" stroke="${P.tieStr}" stroke-width="1.2"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 162, cls: 'rk-34-head' },
          outerPaths: [hairBackSil, earRSil, earStudRSil, earStemRSil, earCoralRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildHoffmannTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f6d5b8', skinM:'#ecc19c', skinD:'#d89e72', skinStr:'#b57650',
      blush:'#e8967d',
      hairL:'#f2f4f6', hairM:'#d4dbe2', hairD:'#b5bfca', hairStr:'#8b96a1',
      coatL:'#f7f3e8', coatM:'#e6decb', coatD:'#d4cab4', coatStr:'#afa38c',
      shirtL:'#fffdf6', shirtD:'#ede5d3',
      vestL:'#3b7872', vestD:'#2b5b56', vestStr:'#244f4a',
      bow:'#e3aa42', bowHi:'#f0bf5c', bowStr:'#9a6c1a',
      brass:'#dfae42', brassStr:'#916a1c',
      glassL:'#e3f1f5', glassD:'#cde3eb', glassStr:'#76a1ad',
      liqL:'#5cc47d', liqD:'#3d9658', liqHi:'#a1e8b4', liqStr:'#3b8c55',
      eyeInk:'#261a12', eyeCrease:'#5c3924', mouthStr:'#944c3e'
    };
    const S = makePoseSkin('hoffmann', 'turn', uid, skinMode, P, [102, 100, 84]);

    const hairSil   = 'M58,106 C47,73 60,42 86,33 C90,14 134,15 150,28 C176,17 200,44 200,76 C204,98 200,118 188,134 C186,114 180,101 168,94 C172,111 170,126 162,138 C153,123 143,115 132,112 C135,125 133,136 126,145 C115,134 103,128 92,128 C94,140 91,150 83,157 C72,148 66,135 65,119 C57,125 52,134 50,146 C42,134 40,120 44,104 Z';
    const earRSil   = 'M165,104 C175.5,102.5 179.5,107.5 178,118 C176.5,127.5 171.5,131.5 162,130 Z';
    const headSil   = 'M73,96 C72,70 89,56 118,56 C151,56 170,71 169,98 C172,121 167.5,140 158,153 C147,165 130,170 112,170 C95,170 83,164 76,152 C71,141 70,126 73,96 Z';
    const neckSil   = 'M99,154 Q100,172 96,188 Q112,198 128,188 Q125,172 126,154 Z';
    const collarSil = 'M96,180 L90,191 L109,198 L133,191 L128,180 Q112,189 96,180 Z';
    const torsoSil  = 'M90,184 C70,188 49,194 36,204 L42,252 L53,252 C56,276 59,296 60,314 C58,348 56,378 55,408 L179,408 C178,378 175,348 173,314 C175,296 179,276 183,252 L195,252 L202,204 C186,194 161,188 139,184 Q115,202 90,184 Z';
    const armLSil   = 'M47,214 L36,204 C23,216 21,242 22,274 C23,298 25,316 29,328 C35,339 54,338 72,330 L70,312 C59,312 53,308 52,296 C53,274 54,252 53,236 C52,226 50,218 47,214 Z';
    const handLSil  = 'M62,306 C71.3,308.7 80,307.3 88,302 C92,308.7 91.3,314.7 86,320 C78.1,323.9 71,324.6 64.6,322 C62.3,321.1 60.1,319.8 58,318 C56.7,312.7 58,308.7 62,306 Z';
    const flaskSil  = 'M68,260 L84,260 L84,270 L82,270 L82,284 L96,310 C98,316.7 95.3,320.7 88,322 L64,322 C56.7,320.7 54,316.7 56,310 L70,284 L70,270 L68,270 Z';
    const armRSil   = 'M186,214 L201,204 C216,216 218,240 217,268 C216,288 215,302 214,312 C217,334 214,366 206,398 Q194.5,404 183,396 C181,366 179,336 180,312 C179,292 178,272 179,252 C180,236 182,222 186,214 Z';
    const handRSil  = 'M203,395 C207,408 208,424 206,436 C204,446 200,452 195,452 C191,452 188,446 187,435 C186,428 185,424 184,420 C181,423 177,420 177,412 C178,405 181,399 184,394 Z';

    const glassL = ovalPath(89, 104, 14.0, 15.8, 0, 0);
    const glassR = ovalPath(128, 104, 16.4, 16.2, 0, 0);

    const bodyInner = `
      <path d="${torsoSil}" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="2.1"/>
      <path d="M53,250 C61,284 64,310 62,340 C60,366 59,386 58,408 L55,408 C56,378 58,348 60,314 C59,296 56,276 53,250 Z M183,250 C173,284 169,310 171,340 C173,366 175,386 176,408 L179,408 C178,378 175,348 173,314 C175,296 179,276 183,250 Z" fill="${P.coatD}" stroke="none"/>
      <path d="M159,191 C173,197 185,202 193,207 L180,262 L170,306 L177,406 L163,406 C164,364 166,326 164,292 C165,254 164,218 159,191 Z" fill="${P.coatM}" fill-opacity="0.58" stroke="none"/>
      <path d="M80,224 C77,278 75,338 74,406 M142,224 C146,278 150,338 152,406 M59,368 Q71,375 83,370 M142,370 Q157,376 172,368" fill="none" stroke="${P.coatStr}" stroke-width="1.5" opacity="0.65"/>

      <path d="M89,186 L129,186 L130,230 L107,256 L86,230 Z" fill="${P.vestL}" stroke="${P.vestStr}" stroke-width="1.8"/>
      <path d="M111,186 L129,186 L130,230 L107,256 Z" fill="${P.vestD}" stroke="none"/>
      <path d="M93,196 L93,238 M100,199 L100,247 M107,201 L107,255 M115,199 L115,247 M122,196 L122,238" fill="none" stroke="${P.vestStr}" stroke-width="1.3" opacity="0.55"/>

      <path d="M104,256 L110,256 L110,408 L104,408 Z" fill="${P.coatM}" fill-opacity="0.5" stroke="none"/>
      <path d="M107,256 L107,408" fill="none" stroke="${P.coatStr}" stroke-width="1.8"/>
      <path d="${ovalPath(107, 276, 3.1, 3.3, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 314, 3.1, 3.3, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 352, 3.1, 3.3, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.4"/>

      <path d="M148,206 L155,205 L157,224 L150,225 Z" fill="#fff3c2" stroke="${P.bowStr}" stroke-width="1.3"/>
      <path d="M135,224 L138,204 L142,205 L139,225 Z" fill="#4f83a8" stroke="#2c4f69" stroke-width="1.3"/>
      <path d="M142,224 L145,202 L149,203 L146,225 Z" fill="#cf5d49" stroke="#853022" stroke-width="1.3"/>
      <path d="M131,222 L160,222 L160,252 Q145.5,257 131,252 Z" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="1.7"/>
      <path d="M131,226 L160,226" fill="none" stroke="${P.coatStr}" stroke-width="1.3" opacity="0.75"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M99.5,165 Q112,175 125.5,165 L125.5,173 Q112,182 99.5,173 Z" ${S.neckShade} stroke="none"/>
      <path d="M96,180 Q112,189 128,180 L130,188 Q112,197 94,188 Z" fill="${P.shirtD}" stroke="${P.coatStr}" stroke-width="1.6"/>
      <path d="M96,180 L90,191 L98,200 L108,192 Q101,188 96,180 Z" fill="${P.shirtL}" stroke="${P.coatStr}" stroke-width="1.6"/>
      <path d="M128,180 L134,191 L122,200 L108,192 Q119,188 128,180 Z" fill="${P.shirtD}" stroke="${P.coatStr}" stroke-width="1.6"/>
      <path d="M94,182 L79,197 L90,205 L80,217 L107,256 L99,198 Z" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="1.8"/>
      <path d="M127,182 L142,197 L130,205 L141,217 L107,256 L118,198 Z" fill="${P.coatM}" stroke="${P.coatStr}" stroke-width="1.8"/>
      <path d="M108,193 C100,188 94.5,188.5 92,195 C101,198.5 106.5,197.8 108,193 Z M108,193 C116.5,188 123,188.5 126,195 C115.5,198.5 109.5,197.8 108,193 Z" fill="${P.bow}" stroke="${P.bowStr}" stroke-width="1.7"/>
      <path d="${ovalPath(108, 193, 3.4, 3.5, 0, 0)}" fill="${P.bowHi}" stroke="${P.bowStr}" stroke-width="1.5"/>
    `;

    const headInner = `
      <path d="${hairSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M56,104 C48,72 62,44 86,34 C91,15 132,16 149,29 C173,18 195,43 196,72 C186,50 165,39 140,41 C121,33 100,34 86,46 C67,53 57,75 62,102 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M50,146 C55,134 60,124 66,119 C67,132 72,144 79,153 L74,116 C64,120 56,131 50,146 Z" fill="${P.hairD}" fill-opacity="0.7" stroke="none"/>
      <path d="M162,136 C168,122 170,109 168,94 C178,102 185,115 187,134 C194,125 197,112 196,100 C188,102 178,109 171,119 Z" fill="${P.hairD}" fill-opacity="0.7" stroke="none"/>
      <path d="M74,44 C82,50 86,57 88,63 M105,23 C111,32 114,41 115,50 M136,24 C135,34 133,44 131,53 M171,38 C164,46 158,53 154,60 M50,84 C57,81 63,81 69,84 M194,80 C185,78 178,80 171,83" fill="none" stroke="${P.hairStr}" stroke-width="1.6"/>
      <path d="M48,119 C52,113 57,109 63,108 M193,114 C188,107 182,102 175,98" fill="none" stroke="${P.hairStr}" stroke-width="1.4" opacity="0.8"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M167,110 C171,113 172,117 170,122" fill="none" stroke="${P.skinStr}" stroke-width="1.6"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M153,70 C165,83 168,104 164,128 C160,145 147,159 128,166 C141,157 152,142 155,122 C157,101 156,84 153,70 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M72,82 C75,85 76,94 72,102 L70,100 C69,92 70,86 72,82 Z M166,82 C162,85 161,94 165,102 L168,100 C169,92 168,86 166,82 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.5"/>
      ${S.blushPath(81, 128, 7.2, 6.8, -5, 0.32)}
      ${S.blushPath(142, 128, 11.2, 7.0, 4, 0.36)}
      <path d="M94,69 Q108,65 123,69 M97,74 Q108,71 120,74" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.52"/>

      <path d="${glassL}" fill="${P.glassL}" fill-opacity="0.34" stroke="none"/>
      <path d="${glassR}" fill="${P.glassL}" fill-opacity="0.34" stroke="none"/>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(89, 104, 3.1, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 104, 3.6, 5.0, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,110 Q89,113 95,110 M121,110 Q128,113 136,110" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.65"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M83,105 Q89,95 96,105" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M120,105 Q128,95 136,105" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M82,108 Q89,112 96,109 M120,109 Q128,112 137,108" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.65"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(89, 106, 3.0, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 106, 3.5, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M82,97 L97,102 L97,105 L82,101 Z M137,97 L120,102 L120,105 L137,101 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83,100 L97,104 M136,100 L120,104" fill="none" stroke="${P.eyeCrease}" stroke-width="2.4"/>
      </g>

      <path d="M80,98 L90,88 L93.5,90 L82.5,102 Z M118,98 L129,88 L133,90 L121,102 Z" fill="#ffffff" fill-opacity="0.58" stroke="none"/>
      <path d="${glassL}" fill="none" stroke="${P.brassStr}" stroke-width="3.7"/>
      <path d="${glassL}" fill="none" stroke="${P.brass}" stroke-width="1.8"/>
      <path d="${glassR}" fill="none" stroke="${P.brassStr}" stroke-width="3.8"/>
      <path d="${glassR}" fill="none" stroke="${P.brass}" stroke-width="1.9"/>
      <path d="M103,102 Q107.3,97.5 111.6,102 M71,102 L75,101 M144.4,101 L167,102" fill="none" stroke="${P.brassStr}" stroke-width="2.9"/>
      <path d="M103,102 Q107.3,97.5 111.6,102" fill="none" stroke="${P.brass}" stroke-width="1.4"/>

      <g class="x-neutral">
        <path d="M76,84 C81,76 88,75 93,79 L96,75 C100,77 103,80 104,84 C101,87 95,88 88,86 C83,86 79,86 76,84 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.7"/>
        <path d="M145,84 C139,76 131,75 125,79 L121,75 C116,77 113,80 111,84 C114,87 121,88 129,86 C136,86 141,86 145,84 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.7"/>
        <path d="M84,81 L86,85 M92,80 L94,85 M126,80 L124,85 M135,81 L133,85" fill="none" stroke="${P.hairStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M75,80 C81,71 89,70 94,75 L97,71 C101,73 104,76 105,80 C101,83 95,83 89,81 C83,81 79,81 75,80 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.7"/>
        <path d="M146,80 C139,71 130,70 124,75 L121,71 C116,73 113,76 111,80 C115,83 122,83 130,81 C137,81 142,81 146,80 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.7"/>
      </g>
      <g class="x-annoy">
        <path d="M77,81 L104,90 L102,95 L76,86 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.7"/>
        <path d="M144,81 L111,90 L113,95 L145,86 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="1.7"/>
      </g>

      <path d="M107,110 C103,118 99,123 97,127 C96.5,130.5 100,132.5 106,132.5 C111.5,132.5 114,130.5 113,127 C111,123 109,118 107,110" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M100,129 Q106,131.5 111,128.5" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <g class="x-neutral"><path d="M96,152.5 Q107,157.5 120,152.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M94,148.5 C101,153.5 114,153.5 122,148.5 C120,161 114,164 107,164 C100,164 95,161 94,148.5 Z" fill="#c76654" stroke="${P.mouthStr}" stroke-width="2"/>
        <path d="M96.5,149.5 Q107,153.5 119.5,149.5 L118,153.5 Q107,156.5 98,153.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M96,157.5 Q107,150.5 120,157.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="M106,131.5 C103,133.5 101,134.5 99,134.5 C90,130.5 83,132.5 79,138.5 C75,142.5 76,146.5 80,149.5 C86,152.5 92,150.5 98,144.5 C101.5,140.5 104,138.5 106,138.5 C109,138.5 112.5,140.5 117,144.5 C124,150.5 132,152.5 139,149.5 C144,146.5 145,142.5 140,138.5 C134,132.5 124,130.5 113,134.5 C111,134.5 109,133.5 106,131.5 Z" fill="${P.hairL}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M78,143.5 C85,147.5 92,145.5 99,139.5 C103,136.5 105,135.5 106,135.5 C108,135.5 111,136.5 116,139.5 C124,145.5 133,147.5 141,143.5 C137,150.5 128,151.5 117,144.5 C112,139.5 108,138.5 106,138.5 C104,138.5 101,139.5 98,144.5 C89,151.5 81,150.5 78,143.5 Z" fill="${P.hairM}" stroke="none"/>
      <path d="M86,137.5 Q91,142.5 96,139.5 M132,137.5 Q125,142.5 120,139.5 M100,135.5 Q102,137.5 104,135.5 M114,135.5 Q111,137.5 109,135.5" fill="none" stroke="${P.hairStr}" stroke-width="1.3"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'hoffmann',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-12 0 304 468',
      rootTransform: 'translate(20,0)',
      outerStrokeWidth: 4.65,
      parts: [
        {
          key: 'armr',
          joint: { x: 186, y: 210, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="2"/>
            <path d="M184,404 C185,411 185,416 184,420 M200,430 C200,439 200,446 201,450 M194,430 C194,440 194,447 195,451 M189,428 C189,437 189,444 190,448" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>
            <path d="${armRSil}" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="2"/>
            <path d="M183,220 C179,252 180,298 182,396 L191,399 C189,310 187,254 183,220 Z" fill="${P.coatM}" stroke="none"/>
            <path d="M201,264 C195,269 188,271 180,268 M192,312 Q185,316 179,312 M206,388 Q194.5,394 182.5,387" fill="none" stroke="${P.coatStr}" stroke-width="1.6" opacity="0.72"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, collarSil, torsoSil],
          innerMarkup: bodyInner
        },
        {
          key: 'arml',
          joint: { x: 46, y: 210, cls: 'rk-34-arml rk-34-hold' },
          outerPaths: [armLSil, flaskSil, handLSil],
          innerMarkup: `
            <path d="${armLSil}" fill="${P.coatL}" stroke="${P.coatStr}" stroke-width="2.1"/>
            <path d="M50,222 C53,250 52,286 52,302 L71,314 L72,330 L42,335 C45,302 47,256 50,222 Z" fill="${P.coatM}" fill-opacity="0.72" stroke="none"/>
            <path d="M40,306 Q46,310 52,305 M63,312 Q66,321 65,331" fill="none" stroke="${P.coatStr}" stroke-width="1.6"/>
            <path d="M70,268 L70,284 L56,310 C54,316.7 56.7,320.7 64,322 L88,322 C95.3,320.7 98,316.7 96,310 L82,284 L82,268 Z" fill="${P.glassL}" stroke="${P.glassStr}" stroke-width="2"/>
            <path d="M78,269 L81,269 L81,285 L95,311 C96.5,316.5 94,320 87,321 L76,321 C84,315 85,305 79,290 Z" fill="${P.glassD}" stroke="none"/>
            <path d="M63.5,301 L87.5,301 C92,307.6 93.5,312.3 91.5,315 C80.8,319 70,319 59.5,315 C57.5,312.3 58.8,307.6 63.5,301 Z" fill="${P.liqL}" stroke="${P.liqStr}" stroke-width="1.6"/>
            <path d="M76,301 L87.5,301 C92,307.6 93.5,312.3 91.5,315 L77,317 C83,312 83,306 76,301 Z" fill="${P.liqD}" stroke="none"/>
            <path d="M63.5,301 L87.5,301" fill="none" stroke="${P.liqHi}" stroke-width="1.7"/>
            <path d="M71,279 L60,306 M66,309 L71,309 M65,314 L70,314" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.85"/>
            <path d="${ovalPath(74, 309, 2.0, 2.0, 0, 0)}" fill="#effaf2" stroke="${P.liqStr}" stroke-width="1.0"/>
            <path d="${ovalPath(80, 305, 1.4, 1.4, 0, 0)}" fill="#effaf2" stroke="${P.liqStr}" stroke-width="0.9"/>
            <path d="M84,262 L84,268 C84,269.1 83.1,270 82,270 L70,270 C68.9,270 68,269.1 68,268 L68,262 C68,260.9 68.9,260 70,260 L82,260 C83.1,260 84,260.9 84,262 Z" fill="#eef6f8" stroke="${P.glassStr}" stroke-width="2"/>
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M62,311 C64.4,315 64.4,319.5 62,323 M70,311 C72.7,316.3 73,321 71,323.5 M78,309 C80.7,314.3 81,318.6 79,322" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 162, cls: 'rk-34-head' },
          outerPaths: [hairSil, earRSil, headSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildAnhMinhTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#efc99c', skinM:'#daab79', skinD:'#be8a58', skinStr:'#945f32',
      blush:'#e29073',
      hairL:'#52443a', hairM:'#3b312a', hairD:'#29211b', hairStr:'#211914',
      hatL:'#fad355', hatM:'#eeb628', hatD:'#cf9315', hatStr:'#946608',
      shirtL:'#8eb8de', shirtM:'#709ec9', shirtD:'#547fa8', shirtStr:'#3c6082',
      teeL:'#e8e3d6', teeStr:'#969184',
      hiVis:'#e8f27e', hiVisHi:'#f7fae1', hiVisStr:'#8d9938',
      pencil:'#e37436', pencilStr:'#944115', ruler:'#c9cfd4', rulerStr:'#6e7780',
      snap:'#dce1e6', snapStr:'#5e6873',
      eyeInk:'#221812', eyeCrease:'#543219', mouthStr:'#7c3f24', veinStr:'#d9634f'
    };
    const S = makePoseSkin('anhminh', 'turn', uid, skinMode, P, [102, 97, 84]);

    const hatDomeSil = 'M65,76 Q66,28 116,28 Q174,28 174,76 Z';
    const hatBrimSil = 'M57,72 L171,72 C174.6,72 177.5,74.9 177.5,78.5 C177.5,82.1 174.6,85 171,85 L57,85 C53.4,85 50.5,82.1 50.5,78.5 C50.5,74.9 53.4,72 57,72 Z';
    const hairSil    = 'M68,103 C65,83 73,67 84,58 C99,50 135,50 156,62 C171,71 176,86 172,104 L165,100 L72,100 Z';
    const earRSil    = 'M166,95.6 Q179,93.6 177,108.6 Q175,121.6 162,119.6 Z';
    const headSil    = 'M72,94 Q71,56 120,54 Q173,56 170,95.6 Q175,129 162,149 Q147,165.5 110,165.5 Q87,165.5 76,149 Q69,130 72,94 Z';
    const neckSil    = 'M96,154 Q98,174 92,194 Q113,206 136,194 Q131,174 133,154 Z';
    const torsoSil   = 'M92,184 C72,188 50,194 36,204 L42,252 L53,252 C56,276 59,296 60,314 C58,348 56,378 55,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,252 L195,252 L202,204 C186,194 161,188 139,184 Q116,202 92,184 Z';
    const armLSil    = 'M48,212 L36,204 C25,216 23,240 24,268 C25,288 26,302 27,312 C25,334 27,366 34,398 Q43.5,404 53,396 C55,366 56,336 55,312 C56,292 57,272 56,252 C55,236 52,222 48,212 Z';
    const handLSil   = 'M35,395 C32,408 31,424 33,436 C35,446 38,452 42,452 C46,452 49,446 50,435 C51,428 52,424 53,420 C56,423 58,420 58,412 C57,405 55,399 52,394 Z';
    const armRSil    = 'M186,214 L201,204 C216,216 218,240 217,268 C216,288 215,302 214,312 C217,334 214,366 206,398 Q194.5,404 183,396 C181,366 179,336 180,312 C179,292 178,272 179,252 C180,236 182,222 186,214 Z';
    const handRSil   = 'M203,395 C207,408 208,424 206,436 C204,446 200,452 195,452 C191,452 188,446 187,435 C186,428 185,424 184,420 C181,423 177,420 177,412 C178,405 181,399 184,394 Z';

    const bodyInner = `
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M53,250 C61,284 64,310 62,340 C60,366 59,386 58,404 L55,404 C56,378 58,348 60,314 C59,296 56,276 53,250 Z M183,250 C173,284 169,310 171,340 C173,366 175,386 176,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,250 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M159,191 C173,197 185,202 193,207 L180,262 L170,306 L177,404 L162,404 C164,356 165,310 164,272 C165,240 163,212 159,191 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>

      <path d="M103,208 L111,208 L111,404 L103,404 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 224, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>
      <path d="${ovalPath(107, 266, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>
      <path d="${ovalPath(107, 314, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>
      <path d="${ovalPath(107, 362, 2.7, 2.7, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.2"/>

      <path d="M51,226 L103,228 L103,236 L52,234 Z M111,228 L180,226 L179,234 L111,236 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.3"/>
      <path d="M51.5,229 L103,231 M111,231 L179.5,229" fill="none" stroke="${P.hiVisHi}" stroke-width="1.8"/>
      <path d="M58,336 L103,336 L103,345 L57,345 Z M111,336 L174,336 L175,345 L111,345 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.3"/>
      <path d="M57.5,339.5 L103,339.5 M111,339.5 L174.5,339.5" fill="none" stroke="${P.hiVisHi}" stroke-width="1.8"/>

      <path d="M67,262 L67,245 L72,245 L72,262 Z" fill="${P.pencil}" stroke="${P.pencilStr}" stroke-width="1.3"/>
      <path d="M77,262 L77,242 L83,242 L83,262 Z" fill="${P.ruler}" stroke="${P.rulerStr}" stroke-width="1.3"/>
      <path d="M61,260 L90,260 L90,298 Q75.5,302 61,298 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="M60,260 L91,260 L89,271 L75.5,274 L62,271 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(75.5, 269, 2.2, 2.3, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.1"/>

      <path d="M126,260 L161,260 L161,298 Q143.5,302 126,298 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="M125,260 L162,260 L160,271 L143.5,274 L127,271 Z" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="${ovalPath(143.5, 269, 2.3, 2.3, 0, 0)}" fill="${P.snap}" stroke="${P.snapStr}" stroke-width="1.1"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M97,164 Q112,175 130,164 L130,174 Q112,185 97,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M91,184 Q112,201 135,184 L137,193 Q112,211 89,193 Z" fill="${P.teeL}" stroke="${P.teeStr}" stroke-width="1.7"/>
      <path d="M94,182 L107,206 L94,214 L82,195 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.7"/>
      <path d="M126,182 L107,206 L124,214 L141,195 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.7"/>
    `;

    const headInner = `
      <path d="${hairSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M168,102 C171.5,105 171.5,110 169,114" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M155,75 C168,89 170,115 164,139 C159,154 146,162 128,164 C143,157 154,144 157,124 C159,104 158,88 155,75 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M70,83 L170,83 L169,92 Q118,88 71,92 Z" ${S.brimShade()} stroke="none"/>
      <path d="M71,84 L78,84 L76,104 Q73,106 70,101 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.6"/>
      <path d="M168,84 L158,84 L160,104 Q164,106 167,101 Z" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="1.6"/>
      ${S.blushPath(81, 132, 7.6, 7.0, -5, 0.3)}
      ${S.blushPath(142, 132, 11.5, 7.2, 4, 0.34)}

      <g class="x-neutral">
        <path d="M77,94 L102,97 L100,103 L76,99 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M146,94 L114,97 L116,103 L147,99 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
      </g>
      <g class="x-happy">
        <path d="M77,90 L102,93 L100,99 L76,95 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M146,90 L114,93 L116,99 L147,95 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
      </g>
      <g class="x-annoy">
        <path d="M78,92 L103,101 L101,106 L77,97 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M145,92 L113,101 L115,106 L146,97 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.4"/>
        <path d="M147,104 L150,98 L153,104 M154,106 L157,100" fill="none" stroke="${P.veinStr}" stroke-width="1.9"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 109, 3.1, 4.0, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 109, 3.6, 4.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M84,105 Q90,102.5 96,105 M120,105 Q127,102.5 135,105" fill="none" stroke="${P.eyeCrease}" stroke-width="1.7"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,110 Q90,101.5 96,110" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M120,110 Q127,101.5 135,110" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 110.5, 3.0, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 110.5, 3.5, 3.6, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,103 L97,107.5 L97,110 L83,106 Z M135,103 L120,107.5 L120,110 L135,106 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83.5,105 L97,109 M135,105 L120,109" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <path d="M107,114 C103.5,123 99.5,128.5 96.5,132 C95.5,136 99.5,138.5 107,138.5 C113.5,138.5 117,136 116,132 C113,128.5 109.5,123 107,114" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M99.5,134.5 Q106.5,137.5 113.5,134.5" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <g class="x-neutral"><path d="M94,145 Q107,151 120,145" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>
      <g class="x-happy">
        <path d="M92,142 C100,147 115,147 123,142 C121,155.5 114,159 107,159 C100,159 94,155.5 92,142 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M95,143 Q107,147 120,143 L118,148 Q107,151 97,148 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M94,151 Q107,143 120,151" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>
      <path d="M101,158.5 Q107,161.5 113,158.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.68"/>

      <path d="${hatDomeSil}" fill="${P.hatM}" stroke="${P.hatStr}" stroke-width="2.1"/>
      <path d="M67,72 Q68,31 102,29 L101,72 Z" fill="${P.hatL}" stroke="none"/>
      <path d="M114,29 Q170,31 174,74 L142,74 C140,54 132,39 114,29 Z" fill="${P.hatD}" stroke="none"/>
      <path d="M101,29 v43 h13 v-43 q-6.5,-2 -13,0 z" fill="${P.hatL}" stroke="${P.hatStr}" stroke-width="1.6"/>
      <path d="M80,42 C76,52 75,61 75,70 M148,42 C152,52 155,61 155,70" fill="none" stroke="${P.hatStr}" stroke-width="1.4" opacity="0.68"/>
      <path d="${hatBrimSil}" fill="${P.hatL}" stroke="${P.hatStr}" stroke-width="2"/>
      <path d="M57,80 L171,80 C174,80 176.3,81.2 176.9,82.5 C175.9,84 173.6,85 171,85 L57,85 C54.4,85 52.1,84 51.1,82.5 C51.7,81.2 54,80 57,80 Z" fill="${P.hatD}" fill-opacity="0.55" stroke="none"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'anhminh',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 468',
      rootTransform: 'matrix(1.07, 0, 0, 1.02, -8.4, -5.6)',
      outerStrokeWidth: 4.45,
      parts: [
        {
          key: 'arml',
          joint: { x: 46, y: 208, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M51,404 C50,411 50,416 51,420 M38,430 C38,439 38,446 37,450 M43,430 C43,440 43,447 42,451 M47,428 C47,437 47,444 46,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armLSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M51,220 C54,252 54,298 53,396 L46,399 C48,310 49,254 51,220 Z" fill="${P.shirtD}" fill-opacity="0.6" stroke="none"/>
            <path d="M30,368 L54,366 L53,374 L31,376 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.2"/>
            <path d="M44,312 Q49,316 55,312 M33,389 Q43.5,395 53.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, torsoSil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 186, y: 210, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M184,404 C185,411 185,416 184,420 M200,430 C200,439 200,446 201,450 M194,430 C194,440 194,447 195,451 M189,428 C189,437 189,444 190,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armRSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M183,220 C179,252 180,298 182,396 L189,399 C187,310 186,254 183,220 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>
            <path d="M181,366 L210,368 L209,376 L181,374 Z" fill="${P.hiVis}" stroke="${P.hiVisStr}" stroke-width="1.2"/>
            <path d="M191,312 Q185,316 179,312 M207,389 Q194.5,395 182.5,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6"/>`
        },
        {
          key: 'head',
          joint: { x: 110, y: 162, cls: 'rk-34-head' },
          outerPaths: [hairSil, earRSil, headSil, hatDomeSil, hatBrimSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildOngSauTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f3d8bc', skinM:'#e2ba8e', skinD:'#c48f5c', skinStr:'#966136',
      blush:'#e28a6c',
      hairL:'#f0eee6', hairM:'#c6c4ba', hairD:'#9c9a90', hairStr:'#6b6960',
      browL:'#8f8c82', browStr:'#57554d',
      shirtL:'#f7f2e4', shirtM:'#eae2ce', shirtD:'#d5cbb4', shirtStr:'#8c826d',
      vestL:'#869457', vestM:'#6e7c42', vestD:'#556130', vestStr:'#3e4821',
      horn:'#cfc09a', hornStr:'#6e5e3e',
      eyeInk:'#221812', eyeCrease:'#613a1f', mouthStr:'#7d4029', veinStr:'#d9634f'
    };
    const S = makePoseSkin('ongsau', 'turn', uid, skinMode, P, [102, 98, 84]);

    const hairLSil   = 'M69.5,95 C67.2,86 69.5,77 76.5,73.5 L79,76 C76,81 75,88 74.5,95 Z';
    const hairRSil   = 'M159,68 C167.5,67.5 175.5,75.5 174,93.5 L165,95 L156,76 Z';
    const earRSil    = 'M166,92 Q179,90 177,105 Q175,118 162,116 Z';
    const headSil    = 'M72,96 Q70,56 120,54 Q173,56 170,96 Q173,130 159,150 Q144,168.5 110,168.5 Q88,168.5 76,150 Q69,130 72,96 Z';
    const neckSil    = 'M96,154 Q98,174 92,194 Q113,206 136,194 Q131,174 133,154 Z';
    const collarSil  = 'M91,184 L94.5,177 Q112,189 133,177 L136,184 Q112,198 91,184 Z';
    const torsoSil   = 'M92,184 C72,188 50,194 36,204 C44,218 50,234 53,252 C56,276 59,296 60,314 C58,348 56,378 55,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,252 L195,252 L202,204 C186,194 161,188 139,184 Q116,202 92,184 Z';
    const armLSil    = 'M48,212 L36,204 C25,216 23,240 24,268 C25,288 26,302 27,312 C25,334 27,366 34,398 Q43.5,404 53,396 C55,366 56,336 55,312 C56,292 58,272 61,252 C58,235 54,221 48,212 Z';
    const handLSil   = 'M35,395 C32,408 31,424 33,436 C35,446 38,452 42,452 C46,452 49,446 50,435 C51,428 52,424 53,420 C56,423 58,420 58,412 C57,405 55,399 52,394 Z';
    const armRSil    = 'M186,214 L201,204 C216,216 218,240 217,268 C216,288 215,302 214,312 C217,334 214,366 206,398 Q194.5,404 183,396 C181,366 179,336 180,312 C179,292 178,272 179,252 C180,236 182,222 186,214 Z';
    const handRSil   = 'M203,395 C207,408 208,424 206,436 C204,446 200,452 195,452 C191,452 188,446 187,435 C186,428 185,424 184,420 C181,423 177,420 177,412 C178,405 181,399 184,394 Z';

    const bodyInner = `
      <path d="${torsoSil}" fill="${P.vestL}" stroke="${P.vestStr}" stroke-width="2.1"/>
      <path d="M53,250 C61,284 64,310 62,340 C60,366 59,386 58,404 L55,404 C56,378 58,348 60,314 C59,296 56,276 53,250 Z M183,250 C173,284 169,310 171,340 C173,366 175,386 176,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,250 Z" fill="${P.vestD}" fill-opacity="0.58" stroke="none"/>
      <path d="M107,240 L139,184 C161,188 186,194 202,204 L195,252 L183,252 C179,276 175,296 173,314 C175,348 178,378 179,404 L107,404 Z" fill="${P.vestM}" fill-opacity="0.68" stroke="none"/>
      <path d="M159,191 C173,197 185,202 193,207 L180,262 L170,306 L177,404 L162,404 C164,356 165,310 164,272 C165,240 163,212 159,191 Z" fill="${P.vestD}" fill-opacity="0.45" stroke="none"/>
      <path d="M103.5,240 L110.5,240 L110.5,404 L103.5,404 Z" fill="${P.vestD}" fill-opacity="0.34" stroke="none"/>
      <path d="M107,240 L107,404" fill="none" stroke="${P.vestStr}" stroke-width="1.5" opacity="0.72"/>
      <path d="${ovalPath(107, 260, 3.1, 3.2, 0, 0)}" fill="${P.horn}" stroke="${P.hornStr}" stroke-width="1.35"/>
      <path d="${ovalPath(107, 304, 3.1, 3.2, 0, 0)}" fill="${P.horn}" stroke="${P.hornStr}" stroke-width="1.35"/>
      <path d="${ovalPath(107, 348, 3.1, 3.2, 0, 0)}" fill="${P.horn}" stroke="${P.hornStr}" stroke-width="1.35"/>

      <path d="M60,326 L90,326 L90,362 Q75,366 60,362 Z" fill="${P.vestL}" stroke="${P.vestStr}" stroke-width="1.6"/>
      <path d="M60,332 L90,332" fill="none" stroke="${P.vestStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="M126,326 L163,326 L163,362 Q144.5,366 126,362 Z" fill="${P.vestM}" stroke="${P.vestStr}" stroke-width="1.6"/>
      <path d="M126,332 L163,332" fill="none" stroke="${P.vestStr}" stroke-width="1.2" opacity="0.65"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M97,164 Q112,175 130,164 L130,174 Q112,185 97,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M91,184 Q110,198 136,184 L107,240 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M107,192 L136,184 L107,240 Z" fill="${P.shirtM}" fill-opacity="0.65" stroke="none"/>
      <path d="M107,193 L107,238" fill="none" stroke="${P.shirtStr}" stroke-width="1.3" opacity="0.65"/>
      <path d="${ovalPath(107, 209, 2.0, 2.1, 0, 0)}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.1"/>
      <path d="M91,184 L94.5,177 Q100.5,183.5 106.3,186.5 L105.3,194 Q97.5,191 91,184 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="M136,184 L133,177 Q121,184 107.7,186.5 L108.8,194 Q123,191 136,184 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.5"/>
      <path d="M86.5,185 L91,184 L107,240 L136,184 L141,185 L110.5,242 L103.5,242 Z" fill="${P.vestM}" stroke="${P.vestStr}" stroke-width="1.5"/>
      <path d="M36,204 C44,218 50,234 53,252" fill="none" stroke="${P.vestStr}" stroke-width="2.4"/>
    `;

    const headInner = `
      <path d="${hairLSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.9"/>
      <path d="M70.2,81 L71.4,91" fill="none" stroke="${P.hairL}" stroke-width="1.3"/>
      <path d="${hairRSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.9"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M167,99 C170.5,102 170.5,107 168,111" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154,71 C166,84 169,107 165,130 C160,147 148,160 129,166 C142,157 152,142 155,122 C157,101 156,84 154,71 Z" fill="${P.skinM}" stroke="none"/>
      <path d="M90,62 Q107,57 124,61 Q114,64 95,64 Z" fill="#fae8d4" fill-opacity="0.72" stroke="none"/>`)}
      <path d="M159.5,68.5 C167,68 173.8,75 172.8,89.5 C172.4,91 170.8,91.5 169.8,92.5 L168.8,99.5 Q164.2,101 161.2,97.5 C159,89.5 157.5,79 159.5,68.5 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.8"/>
      <path d="M167,72 C172,76.5 173,83.5 172.2,90.5 L168.5,99 L165.5,98.8 C167.2,90 167.8,80 167,72 Z" fill="${P.hairD}" fill-opacity="0.55" stroke="none"/>
      <path d="M162.5,74.5 C164,81 164.2,89 163.5,96 M167.5,75.5 C168.8,82 168.8,88 167.8,94" fill="none" stroke="${P.hairL}" stroke-width="1.35"/>
      <path d="M87,69 Q109,62 132,69 M90,75 Q109,69 129,75" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.52"/>
      <path d="M157,107 C153,112 152,117 154,122" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.5"/>
      ${S.blushPath(81, 129, 8.0, 7.6, -5, 0.38)}
      ${S.blushPath(142, 129, 12, 8, 4, 0.44)}

      <g class="x-neutral">
        <path d="M77,89 Q82,78 92,79 L94,75 Q100,78 104,84 Q101,89 92,88 C85,87 80,87 77,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M146,89 Q140,78 128,79 L125,75 Q116,78 112,84 Q116,89 128,88 C137,87 142,87 146,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-happy">
        <path d="M77,85 Q82,74 92,75 L94,71 Q100,74 104,80 Q101,85 92,84 C85,83 80,83 77,85 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M146,85 Q140,74 128,75 L125,71 Q116,74 112,80 Q116,85 128,84 C137,83 142,83 146,85 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
      </g>
      <g class="x-annoy">
        <path d="M78,84 L104,92 L102,97 L77,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M145,84 L112,92 L114,97 L146,89 Z" fill="${P.browL}" stroke="${P.browStr}" stroke-width="1.4"/>
        <path d="M145,99 L148,93 L151,99 M153,101 L156,95" fill="none" stroke="${P.veinStr}" stroke-width="1.9"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 103.5, 2.8, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 103.5, 3.2, 3.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M84,99.5 Q90,96.5 96,99.5 M119,99.5 Q127,96.5 135,99.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2"/>
        <path d="M134,104.5 L138,106.5 M134,107 L137.5,110" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.72"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,105 Q90,96.5 96,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M120,105 Q127,96.5 134,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M135,104.5 L139,106.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.72"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 105, 2.7, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(127, 105, 3.1, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,97 L97,101.5 L97,104.5 L83,100.5 Z M135,97 L119,101.5 L119,104.5 L135,100.5 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83.5,99.5 L97,103.5 M134.5,99.5 L119,103.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <path d="M107,109 C103,119.5 99,125 96,129 C95,133.5 99,136 107,136 C113.5,136 117,133.5 116,129 C113,125 109.5,119.5 107,109" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M99.5,132.5 Q106.5,135 113.5,132.5" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <g class="x-neutral"><path d="M94,144.5 Q107,151.5 121,144.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>
      <g class="x-happy">
        <path d="M92,142.5 C100,147.5 115,147.5 123,142.5 C121,156 114,159.5 107,159.5 C100,159.5 94,156 92,142.5 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M95,143.5 Q107,147.5 120,143.5 L118,148.5 Q107,151.5 97,148.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M94,150 Q107,142.5 121,150" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>
      <path d="M102,160.5 Q107,163 112,160.5" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.62"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'ongsau',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 468',
      rootTransform: 'matrix(0.98, 0, 0, 0.96, 2.4, 11.2)',
      outerStrokeWidth: 4.8,
      parts: [
        {
          key: 'arml',
          joint: { x: 46, y: 208, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M51,404 C50,411 50,416 51,420 M38,430 C38,439 38,446 37,450 M43,430 C43,440 43,447 42,451 M47,428 C47,437 47,444 46,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armLSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M51,220 C54,252 54,298 53,396 L46,399 C48,310 49,254 51,220 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
            <path d="M44,312 Q49,316 55,312 M33,387 Q43.5,393 53.5,386 M34,395 Q43.5,401 53,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
            <path d="${ovalPath(38, 393.5, 2, 2, 0, 0)}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.1"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, collarSil, torsoSil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 186, y: 210, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M184,404 C185,411 185,416 184,420 M200,430 C200,439 200,446 201,450 M194,430 C194,440 194,447 195,451 M189,428 C189,437 189,444 190,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armRSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M183,220 C179,252 180,298 182,396 L189,399 C187,310 186,254 183,220 Z" fill="${P.shirtD}" fill-opacity="0.65" stroke="none"/>
            <path d="M191,312 Q185,316 179,312 M207,387 Q194.5,393 182.5,386 M206,395 Q194.5,401 183,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
            <path d="${ovalPath(200, 393.5, 2, 2, 0, 0)}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.1"/>
            <path d="M201,204 C192,218 185,234 179,252" fill="none" stroke="${P.vestStr}" stroke-width="2.4"/>`
        },
        {
          key: 'head',
          joint: { x: 110, y: 162, cls: 'rk-34-head' },
          outerPaths: [hairLSil, hairRSil, earRSil, headSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildThayNamTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f2dcc0', skinM:'#e2c096', skinD:'#c49869', skinStr:'#96673d',
      blush:'#e49176',
      hairL:'#594a3f', hairM:'#3b312a', hairD:'#261f1a', hairStr:'#1f1814',
      shirtL:'#dce5ed', shirtM:'#cad7e3', shirtD:'#aebfcc', shirtStr:'#4b6275',
      teeL:'#f8f6f0', teeStr:'#a8a296',
      btn:'#687d91', btnStr:'#384b5c',
      clipMetal:'#d0d7dd', clipMetalStr:'#5a6670',
      eyeInk:'#221812', eyeCrease:'#5c3820', browStr:'#29201a', mouthStr:'#854533', veinStr:'#d9634f'
    };
    const S = makePoseSkin('thaynam', 'turn', uid, skinMode, P, [103, 98, 85]);

    const hairBackSil  = 'M68,101.1 C63,64 77,30.1 114,28 C160,30.1 178,63.5 172,101.1 L163,101.1 L75,101.1 Z';
    const earRSil      = 'M165,94.8 Q178,92.8 176,107.8 Q174,120.8 161,118.8 Z';
    const headSil      = 'M72,94.8 Q71,53 116,51 Q171,53 169,94.8 Q172,132.5 157,152.5 Q142,170.5 110,170.5 Q87,170.5 76,152.5 Q69,132.5 72,94.8 Z';
    const hairFrontSil = 'M70,101.1 C65,65.6 79,30.1 114,28 C158,30.1 174,61.4 169,101.1 L162.5,101.1 C161.5,82.3 158.5,69.8 148,61.4 C126,59.4 106,57.3 90,51 C80,61.4 75,76.1 73.5,101.1 Z';
    const neckSil      = 'M96,154 Q98,174 92,194 Q113,206 136,194 Q131,174 133,154 Z';
    const collarSil    = 'M95,176 L86,188 L93,209 L105,204 L110,204 L127,209 L139,188 L133,176 Q112,194 95,176 Z';
    const torsoSil     = 'M92,184 C72,188 50,194 36,204 L42,252 L53,252 C56,276 59,296 60,314 C58,348 56,378 55,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,252 L195,252 L202,204 C186,194 161,188 139,184 Q116,202 92,184 Z';
    const armLSil      = 'M48,212 L36,204 C25,216 23,240 24,268 C25,288 26,302 27,312 C25,334 27,366 34,398 Q43.5,404 53,396 C55,366 56,336 55,312 C56,292 57,272 56,252 C55,236 52,222 48,212 Z';
    const handLSil     = 'M35,395 C32,408 31,424 33,436 C35,446 38,452 42,452 C46,452 49,446 50,435 C51,428 52,424 53,420 C56,423 58,420 58,412 C57,405 55,399 52,394 Z';
    const armRSil      = 'M186,214 L201,204 C216,216 218,240 217,268 C216,288 215,302 214,312 C217,334 214,366 206,398 Q194.5,404 183,396 C181,366 179,336 180,312 C179,292 178,272 179,252 C180,236 182,222 186,214 Z';
    const handRSil     = 'M203,395 C207,408 208,424 206,436 C204,446 200,452 195,452 C191,452 188,446 187,435 C186,428 185,424 184,420 C181,423 177,420 177,412 C178,405 181,399 184,394 Z';

    const bodyInner = `
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M53,250 C61,284 64,310 62,340 C60,366 59,386 58,404 L55,404 C56,378 58,348 60,314 C59,296 56,276 53,250 Z M183,250 C173,284 169,310 171,340 C173,366 175,386 176,404 L179,404 C178,378 175,348 173,314 C175,296 179,276 183,250 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M159,191 C173,197 185,202 193,207 L180,262 L170,306 L177,404 L162,404 C164,356 165,310 164,272 C165,240 163,212 159,191 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>
      <path d="M44,213 Q68,215 92,204 M191,213 Q165,215 139,204" fill="none" stroke="${P.shirtStr}" stroke-width="1.35" opacity="0.58"/>

      <path d="M104,203 L110,203 L110,404 L104,404 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.4"/>
      <path d="${ovalPath(107, 228, 2.9, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(107, 270, 2.9, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(107, 312, 2.9, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(107, 354, 2.9, 3, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>

      <path d="M129,223 L156,223 L156,248 Q142.5,253 129,248 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M129,227 L156,227" fill="none" stroke="${P.shirtStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="M138.5,220 L143.5,220 L143.5,222.5 L138.5,222.5 Z" fill="${P.clipMetal}" stroke="${P.clipMetalStr}" stroke-width="1.1"/>
      <path d="M139.5,222 L142.5,222 L142.5,235 Q141,237 139.5,235 Z" fill="${P.clipMetal}" stroke="${P.clipMetalStr}" stroke-width="1.1"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M97,164 Q112,175 130,164 L130,174 Q112,185 97,174 Z" ${S.neckShade} stroke="none"/>
      <path d="M96,185 Q111,196 130,185 L110,205 L104,205 Z" fill="${P.teeL}" stroke="${P.teeStr}" stroke-width="1.3"/>
      <path d="M95,176 L86,188 L93,209 L105,203 Q99,192 95,176 Z" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="1.6"/>
      <path d="M133,176 L139,188 L127,209 L109,203 Q123,192 133,176 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.6"/>
    `;

    const headInner = `
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M168,101 C171.5,104 171.5,109 169,113" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M153,72 C166,85 169,112 164,136 C159,152 146,164 127,169 C141,160 151,146 155,125 C158,103 156,86 153,72 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(81, 130.5, 7.2, 6.6, -5, 0.32)}
      ${S.blushPath(141, 130.5, 11, 6.8, 4, 0.36)}

      <g class="x-neutral">
        <path d="M77,87 L94,81 L104,86 L101,90 L93,87 L78,91 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M146,87 L127,81 L113,86 L116,90 L128,87 L145,91 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-happy">
        <path d="M77,83 L94,77 L104,82 L101,86 L93,83 L78,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M146,83 L127,77 L113,82 L116,86 L128,83 L145,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy">
        <path d="M78,84 L104,91 L102,95 L77,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M145,84 L113,91 L115,95 L146,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M145,103 L148,97 L151,103 M153,105 L156,99" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 105, 2.9, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 105, 3.3, 5.0, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,106 Q90,97.5 96,106" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M121,106 Q128,97.5 135,106" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 106.5, 2.8, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 106.5, 3.2, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,98 L97,102.5 L97,105.5 L83,101.5 Z M136,98 L120,102.5 L120,105.5 L136,101.5 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83.5,100.5 L97,104.5 M135.5,100.5 L120,104.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <path d="M107,109.5 C104,120.5 101,127.5 98.5,131 C98,134.5 101,136.5 107,136.5 C112.5,136.5 115,134.5 114.5,131 C112.5,127.5 109.5,120.5 107,109.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M101,133.5 Q107,136 112.5,133.5" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <g class="x-neutral"><path d="M95,146 Q107,153 121,146" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M93,144 C101,149 115,149 123,144 C121,156.5 114,160 107,160 C100,160 95,156.5 93,144 Z" fill="#c7685b" stroke="${P.mouthStr}" stroke-width="1.9"/>
        <path d="M96,145 Q107,149 120,145 L118,149.5 Q107,152 98,149.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M95,152.5 Q107,145 121,152.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M71,88 C69,56 85,30 114,29 C147,30 165,49 168,77 C157,61 142,54 127,52 C110,50 98,49 90,50 C81,59 75,71 71,88 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M90,51 L86,39 M99,40 Q124,33 147,44 M104,48 Q126,44 142,51" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <path d="M70,80 L76,80 L75,101 L70,101 Z M162,80 L168,80 L168,101 L163,101 Z" fill="${P.hairD}" stroke="none"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'thaynam',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 468',
      rootTransform: 'matrix(0.98, 0, 0, 1.05, 2.4, -14)',
      outerStrokeWidth: 4.58,
      parts: [
        {
          key: 'arml',
          joint: { x: 46, y: 208, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M51,404 C50,411 50,416 51,420 M38,430 C38,439 38,446 37,450 M43,430 C43,440 43,447 42,451 M47,428 C47,437 47,444 46,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armLSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M51,220 C54,252 54,298 53,396 L46,399 C48,310 49,254 51,220 Z" fill="${P.shirtD}" fill-opacity="0.55" stroke="none"/>
            <path d="M44,312 Q49,316 55,312 M33,387 Q43.5,393 53.5,386 M34,395 Q43.5,401 53,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
            <path d="${ovalPath(38, 393.5, 2, 2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.1"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, torsoSil, collarSil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 186, y: 210, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M184,404 C185,411 185,416 184,420 M200,430 C200,439 200,446 201,450 M194,430 C194,440 194,447 195,451 M189,428 C189,437 189,444 190,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${armRSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M183,220 C179,252 180,298 182,396 L189,399 C187,310 186,254 183,220 Z" fill="${P.shirtD}" fill-opacity="0.65" stroke="none"/>
            <path d="M191,312 Q185,316 179,312 M207,387 Q194.5,393 182.5,386 M206,395 Q194.5,401 183,394" fill="none" stroke="${P.shirtStr}" stroke-width="1.5"/>
            <path d="${ovalPath(200, 393.5, 2, 2, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.1"/>`
        },
        {
          key: 'head',
          joint: { x: 110, y: 162, cls: 'rk-34-head' },
          outerPaths: [hairBackSil, earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildCoLanTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae4ce', skinM:'#efcca8', skinD:'#dfa97b', skinStr:'#b57650',
      blush:'#ec9c87',
      hairL:'#544339', hairM:'#3b2f28', hairD:'#251c17', hairStr:'#1f1612',
      clipL:'#dff5f2', clipStr:'#5b8f8a',
      scrubL:'#75c9c2', scrubM:'#56ada6', scrubD:'#3d8c86', scrubStr:'#2c6b66',
      lapelL:'#fbf8f0', lapelD:'#ece6d8', lapelStr:'#b0aba0',
      glassF:'#466369', glassHi:'#789ca3',
      tubeL:'#6f7985', tubeD:'#4b535c', tubeStr:'#2e343b',
      metalL:'#e3e7ea', metalM:'#bac2c9', metalD:'#8e979e', metalStr:'#555d66',
      cross:'#d9364a', crossStr:'#961f2e',
      eyeInk:'#221712', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a04c42',
      pantL:'#f0f4f3', pantM:'#dce4e2', pantD:'#c2cecb', pantStr:'#5b7674',
      boardL:'#8f6343', boardM:'#734c31', boardStr:'#5a3922', paperL:'#fbfcfa', paperStr:'#b5c2bf'
    };
    const S = makePoseSkin('colan', 'turn', uid, skinMode, P, [104, 96, 82]);

    const hairBackSil   = 'M64,97.2 C57,57.9 77,30.4 120,30.4 C164,30.4 186,57.9 177,97.2 C180,126.7 178,156.2 170,179.8 C163,183.7 154,179.8 150,169.9 L83,169.9 C78,179.8 70,183.7 64,179.8 C58,156.2 58,126.7 64,97.2 Z';
    const hairFrontSil  = 'M68,97.2 C64,65.8 82,36.3 120,34.4 C159,36.3 177,65.8 172,97.2 C166,77.6 155,63.8 136,56 C111,67.8 83,73.7 68,97.2 Z';
    const earRSil       = 'M167,95.3 Q180,93.3 178,108.3 Q176,121.3 163,119.3 Z';
    const headSil       = 'M72,95.3 Q70,55.5 120,54 Q173,55.5 170,95.3 Q173,127.5 158,147.5 Q143,164.5 110,164.5 Q89,164.5 77,147.5 Q69,127.5 72,95.3 Z';
    const neckSil       = 'M102,152 Q103.5,167 101,184 Q115,192 130,184 Q128,167 129.5,152 Z';
    const stethNeckSil  = 'M91,176 C85,182 84,192 86,204 L141,204 C143,192 141,182 135,176 Z';
    const bodySil       = 'M98,176 Q75,184 63,199 C60,215 65,240 72,268 C67,296 62,324 61,356 Q78,360 105,359 L108,352 L112,359 Q148,360 169,356 C168,324 161,296 155,268 C163,240 170,215 167,199 Q155,184 130,176 Q114,187 98,176 Z';
    const pantSil       = 'M69,350 L68,398 Q89,401 107,398 L109,362 L113,398 Q138,401 160,398 L159,350 Z';
    const armLSil       = 'M67,197 Q52,204 48,234 Q44,264 47,279 Q53,287 64,284 Q66,262 67,234 Q68,205 67,197 Z';
    const forearmLSil   = 'M48,278 Q50,298 64,306 Q76,311 87,306 Q90,302 88,297 Q83,293 74,295 Q65,292 62,279 Z';
    const boardSil      = 'M53,256 C53,253.5 55,252 57.5,252 L87.5,252 C90,252 92,253.5 92,256 L92,312 C92,314.5 90,316 87.5,316 L57.5,316 C55,316 53,314.5 53,312 Z';
    const handLSil      = 'M72,294 Q81,292 89,296 Q93,302 89,308 Q81,312 72,307 Q69,300 72,294 Z';
    const armRSil       = 'M162,197 Q179,203 185,234 Q188,264 186,298 Q175,302 164,297 Q164,264 160,232 Q156,204 162,197 Z';
    const handRSil      = 'M166,299 Q165,336 166,366 Q164,382 167,399 Q170,412 176,414 Q181,414 184,407 Q187,396 187,382 Q187,365 185,334 Q185,308 185,299 Z';

    const glassL = 'M82,95 L96,95 C99.3,95 102,98.1 102,102 L102,109 C102,112.9 99.3,116 96,116 L82,116 C78.7,116 76,112.9 76,109 L76,102 C76,98.1 78.7,95 82,95 Z';
    const glassR = 'M119,95 L137,95 C140.9,95 144,98.1 144,102 L144,109 C144,112.9 140.9,116 137,116 L119,116 C115.1,116 112,112.9 112,109 L112,102 C112,98.1 115.1,95 119,95 Z';

    const bodyInner = `
      <path d="${pantSil}" fill="${P.pantL}" stroke="${P.pantStr}" stroke-width="2"/>
      <path d="M109,354 L109,398 M70,354 L74,398 L68,398 L69,350 Z M158,354 L153,398 L160,398 L159,350 Z" fill="${P.pantM}" stroke="${P.pantStr}" stroke-width="1.4" opacity="0.65"/>
      <path d="${bodySil}" fill="${P.scrubL}" stroke="${P.scrubStr}" stroke-width="2.1"/>
      <path d="M71,196 C71,224 74,248 80,268 C75,298 71,328 70,357 L61,356 C62,324 67,296 72,268 C65,240 60,214 63,199 C65,197 68,196 71,196 Z M158,196 C158,224 154,248 148,268 C153,298 158,328 159,357 L169,356 C168,324 161,296 155,268 C163,240 169,214 167,199 C164,197 161,196 158,196 Z" fill="${P.scrubM}" stroke="none"/>
      <path d="M161,202 C168,220 163,244 155,268 C162,296 168,324 169,356 L156,357 C155,326 150,298 145,268 C153,244 156,222 154,199 Z" fill="${P.scrubD}" fill-opacity="0.52" stroke="none"/>
      <path d="M86,212 C81,238 78,254 80,269 C78,296 75,326 74,354 M134,212 C140,238 143,254 141,269 C143,296 147,326 149,354 M108,202 L108,351" fill="none" stroke="${P.scrubStr}" stroke-width="1.5" opacity="0.65"/>
      <path d="${ovalPath(108, 224, 2.7, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="${ovalPath(108, 254, 2.7, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="${ovalPath(108, 284, 2.7, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="${ovalPath(108, 314, 2.7, 2.8, 0, 0)}" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.4"/>
      <path d="M129,304 L156,304 L156,336 Q156,341 150,341 L135,341 Q129,341 129,336 Z" fill="${P.scrubM}" stroke="${P.scrubStr}" stroke-width="1.5"/>
      <path d="M129,308 L156,308" fill="none" stroke="${P.lapelL}" stroke-width="1.5" opacity="0.8"/>
      <path d="M148,294 L151,294 L151,305 L148,305 Z" fill="${P.metalL}" stroke="${P.metalStr}" stroke-width="1.1"/>

      <path d="M137,208 L154,208 C156.2,208 158,209.8 158,212 L158,225 C158,227.2 156.2,229 154,229 L137,229 C134.8,229 133,227.2 133,225 L133,212 C133,209.8 134.8,208 137,208 Z" fill="#ffffff" stroke="${P.scrubStr}" stroke-width="1.5"/>
      <path d="M143.5,213 L147.5,213 L147.5,216.5 L151,216.5 L151,220.5 L147.5,220.5 L147.5,224 L143.5,224 L143.5,220.5 L140,220.5 L140,216.5 L143.5,216.5 Z" fill="${P.cross}" stroke="${P.crossStr}" stroke-width="0.9"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M103,162 Q115,171 128,162 L128,169 Q115,177 103,169 Z" ${S.neckShade} stroke="none"/>
      <path d="M93,177 Q112,186 132,177 L111,202 Z" fill="${P.lapelL}" stroke="${P.lapelStr}" stroke-width="1.5"/>
      <path d="M93,180 L111,200 L99,214 Q85,206 83,192 Z" fill="${P.lapelL}" stroke="${P.lapelStr}" stroke-width="1.6"/>
      <path d="M132,180 L111,200 L125,214 Q140,206 142,192 Z" fill="${P.lapelD}" stroke="${P.lapelStr}" stroke-width="1.6"/>

      <path d="M91,179 C83,192 83,213 94,225" fill="none" stroke="${P.tubeStr}" stroke-width="5.2"/>
      <path d="M91,179 C83,192 83,213 94,225" fill="none" stroke="${P.tubeL}" stroke-width="2.6"/>
      <path d="M133,179 C142,193 140,214 128,221 Q115,227 101,225" fill="none" stroke="${P.tubeStr}" stroke-width="5.2"/>
      <path d="M133,179 C142,193 140,214 128,221 Q115,227 101,225" fill="none" stroke="${P.tubeD}" stroke-width="2.6"/>
      <path d="${ovalPath(98, 228, 7.2, 7.2, 0, 0)}" fill="${P.metalL}" stroke="${P.metalStr}" stroke-width="1.6"/>
      <path d="${ovalPath(98, 228, 4.4, 4.4, 0, 0)}" fill="${P.metalM}" stroke="${P.metalStr}" stroke-width="1.2"/>
      <path d="${ovalPath(98, 228, 1.9, 1.9, 0, 0)}" fill="${P.metalD}" stroke="none"/>
    `;

    const headInner = `
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M168,102 C171.5,105 171.5,110 169,114" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154,73 C166,86 169,108 165,129 C160,144 147,157 128,163 C141,154 152,141 155,122 C157,103 156,86 154,73 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(81, 130, 6.8, 6.0, -5, 0.42)}
      ${S.blushPath(142, 130, 10.5, 6.2, 4, 0.46)}

      <path d="${glassL}" fill="#e6f4f5" fill-opacity="0.25" stroke="none"/>
      <path d="${glassR}" fill="#e6f4f5" fill-opacity="0.25" stroke="none"/>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(89, 105.5, 3.0, 4.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 105.5, 3.5, 4.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M85.8,102 L82.2,98.2 M131.8,102 L136.2,98.2" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M83,106.5 Q89,97.5 95,106.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M121,106.5 Q128,97.5 135,106.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M84,103.5 L80.5,100 M134,103.5 L138,100" fill="none" stroke="${P.eyeInk}" stroke-width="1.7"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(89, 107, 2.9, 4.2, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 107, 3.4, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M82,99 L96,103.5 L96,106 L82,102 Z M136,99 L120,103.5 L120,106 L136,102 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83,101 L96,105 M135,101 L120,105" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <path d="M80,102 L87,96 L90,97 L82,105 Z M118,102 L126,96 L129,97 L120,105 Z" fill="#ffffff" fill-opacity="0.52" stroke="none"/>
      <path d="${glassL}" fill="none" stroke="${P.glassF}" stroke-width="2.2"/>
      <path d="${glassR}" fill="none" stroke="${P.glassF}" stroke-width="2.2"/>
      <path d="M102,104 L112,104 M70,101 Q73,98 76,100 M168,101 Q156,97 144,100" fill="none" stroke="${P.glassF}" stroke-width="2"/>
      <path d="M81,95.5 L97,95.5 M118,95.5 L138,95.5" fill="none" stroke="${P.glassHi}" stroke-width="1"/>

      <g class="x-neutral">
        <path d="M77,89 Q89,84 100,88 Q98,91 89,90 Q81,89.5 77,89 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M144,89 Q129,84 114,88 Q116,91 129,90 Q139,89.5 144,89 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M76,86 Q89,80 100,85 Q98,88 89,87 Q80,86.5 76,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M145,86 Q129,80 114,85 Q116,88 129,87 Q140,86.5 145,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-annoy">
        <path d="M77,87 L101,94 L99,97.5 L76,90.5 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M144,87 L113,94 L115,97.5 L145,90.5 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>

      <path d="M107,115.5 C104.5,123 101,127.5 99.5,130.5 C99,133 102,134.5 107,134.5 C111.5,134.5 114,133 113.5,130.5 C112,127.5 109.5,123 107,115.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.7"/>
      <path d="M101.5,132 Q107,134 111.5,132" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral"><path d="M96,141 Q107,149 120,141" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/></g>
      <g class="x-happy">
        <path d="M94,139 C101,145 114,145 122,139 C121,151.5 114,155.5 107,155.5 C100,155.5 95,151.5 94,139 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M96.5,140 Q107,144 119.5,140 L118,144 Q107,147 98,144 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M96,147 Q107,140 120,147" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/></g>

      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M69,90 C68,62 86,37 120,35.5 C152,37 169,56 171,84 C160,67 146,58 135,55 C112,67 86,73 69,90 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M135,56 L140,45 M87,46 Q116,36 146,46 M127,54 Q106,62 86,70" fill="none" stroke="#7a6a5c" stroke-width="1.5" opacity="0.65"/>
      <g transform="rotate(-20 84 63)">
        <path d="M76,61 L92,61 C93.3,61 94.4,62.1 94.4,63.4 C94.4,64.7 93.3,65.8 92,65.8 L76,65.8 C74.7,65.8 73.6,64.7 73.6,63.4 C73.6,62.1 74.7,61 76,61 Z" fill="${P.clipL}" stroke="${P.clipStr}" stroke-width="1.4"/>
      </g>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'colan',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 448',
      rootTransform: 'matrix(0.94, 0, 0, 0.99, 7.2, 2.8)',
      outerStrokeWidth: 4.8,
      overflowVisible: true,
      parts: [
        {
          key: 'hairback',
          joint: { x: 112, y: 162, cls: 'rk-34-head' },
          outerPaths: [hairBackSil],
          innerMarkup: `
            <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
            <path d="M70,108 L166,108 L169,176 C161,180 153,177 148,169 L84,169 C79,177 72,180 65,176 Z" fill="${P.hairD}" stroke="none"/>
            <path d="M68,122 C66,144 68,164 71,177 M169,122 C171,144 169,164 165,177 M159,118 C161,142 159,162 156,175 M77,122 C75,142 77,162 80,174" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.72"/>`
        },
        {
          key: 'arml',
          joint: { x: 63, y: 202, cls: 'rk-34-arml' },
          outerPaths: [armLSil, forearmLSil, boardSil, handLSil],
          innerMarkup: `
            <path d="${forearmLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="${armLSil}" fill="${P.scrubL}" stroke="${P.scrubStr}" stroke-width="2"/>
            <path d="M46,272 Q55,277 64,273 L64,282 Q55,286 47,281 Z" fill="${P.lapelL}" stroke="${P.scrubStr}" stroke-width="1.5"/>
            <path d="${boardSil}" fill="${P.boardL}" stroke="${P.boardStr}" stroke-width="1.8"/>
            <path d="M85,252 L87.5,252 C90,252 92,253.5 92,256 L92,312 C92,314.5 90,316 87.5,316 L85,316 Z" fill="${P.boardM}" stroke="none"/>
            <path d="M58,258 L87,258 L87,309 L58,309 Z" fill="${P.paperL}" stroke="${P.paperStr}" stroke-width="1.1"/>
            <path d="M62,268 L83,268 M62,276 L81,276 M62,284 L78,284" fill="none" stroke="${P.scrubStr}" stroke-width="1.2" opacity="0.45"/>
            <path d="M65,251 L80,251 L79,259 L66,259 Z" fill="${P.metalM}" stroke="${P.metalStr}" stroke-width="1.2"/>
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.8"/>
            <path d="M76,298 Q82,297 88,299 M75,303 Q81,302 87,304" fill="none" stroke="${P.skinStr}" stroke-width="1.2"/>`
        },
        {
          key: 'body',
          outerPaths: [stethNeckSil, neckSil, pantSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 164, y: 202, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M171,390 Q172,404 174,412 M177,391 Q178,405 179,411 M182,388 Q183,400 183,407 M167,378 Q171,386 170,394" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armRSil}" fill="${P.scrubM}" stroke="${P.scrubStr}" stroke-width="2"/>
            <path d="M164,291 Q175,295 186,291 L186,301 Q175,305 164,301 Z" fill="${P.lapelD}" stroke="${P.scrubStr}" stroke-width="1.5"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 162, cls: 'rk-34-head' },
          outerPaths: [earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildBanTiTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae3ca', skinM:'#eec9a1', skinD:'#d8a877', skinStr:'#ad7546',
      blush:'#ec9682', freckle:'#b9834f',
      hairL:'#5c4e43', hairM:'#3d332c', hairD:'#261f1b', hairStr:'#1f1814',
      capL:'#f7e182', capM:'#eac34b', capD:'#cfa22c', capStr:'#946e12',
      btnB:'#6f9ec9', btnBStr:'#3b6991',
      shirtL:'#f5dd7c', shirtM:'#e8c34b', shirtD:'#c9a030', shirtStr:'#8f6d17',
      navy:'#396194', navyStr:'#234066',
      scarfL:'#eb5260', scarfM:'#d9364a', scarfD:'#bc2639', scarfStr:'#871725',
      eyeInk:'#221710', eyeCrease:'#54311d', browStr:'#2e2017', mouthStr:'#9e443d', veinStr:'#d9634f'
    };
    const S = makePoseSkin('banti', 'turn', uid, skinMode, P, [104, 103, 76]);

    const capBtnSil      = ovalPath(114, 52.8, 3.9, 3.5, 0, 0);
    const capSil         = 'M66,85.9 Q72,51.5 117,51.5 Q167,51.5 173,85.9 Q175,93.1 167,94.9 L71,94.9 Q64,93.1 66,85.9 Z';
    const capVisorSil    = 'M54,89 Q96,76 168,87 L166,94.5 Q96,94.5 57,94.5 Z';
    const hairLSil       = 'M72,107.6 C70,98.5 72,89.5 77,85.9 L85,85.9 C81,94.9 79,102.1 77,109.4 Z';
    const hairRSil       = 'M169,107.6 C171,98.5 169,89.5 163,85.9 L153,85.9 C158,94.9 160,102.1 162,109.4 Z';
    const earRSil        = 'M166,107.6 Q179,105.6 177,120.6 Q175,133.6 162,131.6 Z';
    const headSil        = 'M73,103.9 Q72,67.5 118,66 Q171,67.5 168,103.9 Q172,132 158,150 Q143,165 110,165 Q89,165 78,150 Q70,132 73,103.9 Z';
    const neckSil        = 'M102.5,152 Q104,167 101.5,184 Q115,192 128.5,184 Q126,167 127.5,152 Z';
    const scarfCollarSil = 'M90,179 Q110,190 132,179 L134,189 Q110,198 88,189 Z';
    const bodySil        = 'M98,178 Q66,186 54,208 Q42,228 40,292 L195,292 Q193,228 180,208 Q166,186 134,178 Q118,187 98,178 Z';
    const armLSil        = 'M60,196 Q42,206 41,242 Q40,258 44,270 Q48,278 56,277 Q63,276 66,268 Q68,232 70,210 Q68,196 60,197 Z';
    const handLSil       = 'M45,266 Q58,272 69,264 Q73,275 65,283 Q52,290 42,280 Q39,272 45,266 Z';
    const armRSil        = 'M174,196 Q196,206 198,242 Q199,258 194,270 Q190,278 180,277 Q172,276 169,268 Q166,232 164,210 Q166,196 174,197 Z';
    const handRSil       = 'M192,266 Q177,272 164,264 Q159,275 168,283 Q183,290 196,280 Q199,272 192,266 Z';

    const bodyInner = `
      <path d="${bodySil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M68,204 C73,232 73,262 71,292 L40,292 C42,236 49,212 58,200 C62,197 65,199 68,204 Z M165,204 C160,232 160,262 162,292 L195,292 C193,236 185,212 175,200 C171,197 168,199 165,204 Z" fill="${P.shirtM}" stroke="none"/>
      <path d="M172,202 C185,222 191,250 195,292 L173,292 C171,256 167,225 161,198 Z" fill="${P.shirtD}" fill-opacity="0.58" stroke="none"/>
      <path d="M74,218 Q78,252 75,290 M156,218 Q151,252 154,290" fill="none" stroke="${P.shirtStr}" stroke-width="1.5" opacity="0.65"/>

      <path d="M135,196 L150,196 L150,204 Q150,211 142.5,214 Q135,211 135,204 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.4"/>
      <path d="M140,201 Q142.5,199.5 145,201 Q142.5,204 140,201 Z M139.5,206.5 Q142.5,204 145.5,206.5 Q142.5,209.5 139.5,206.5 Z" fill="#fffdf6" stroke="none"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M103,166 Q115,175 127,166 L127,172 Q115,181 103,172 Z" ${S.neckShade} stroke="none"/>
      <path d="M90,177 Q110,190 133,177 L136,183 Q110,199 88,183 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.5"/>
      <path d="${scarfCollarSil}" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M105,192 L95,219 L103,217.5 L110,195 Z" fill="${P.scarfL}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M112,192 L122,218 L114,217 L107,195 Z" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M102,186 Q108.5,181.5 115,186 Q116,194 108.5,196 Q101,194 102,186 Z" fill="${P.scarfM}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="M105,189 L111.5,192" fill="none" stroke="${P.scarfStr}" stroke-width="1.2" opacity="0.65"/>
    `;

    const headInner = `
      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M169,113 C172.5,116 172.5,121 170,125" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M153,82 C165,94 168,115 164,135 C159,149 147,158 129,162 C142,154 152,141 155,122 C157,104 156,92 153,82 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M72,94 L169,94 L168,100 Q118,97 73,100 Z" ${S.brimShade('0.72')} stroke="none"/>
      ${S.blushPath(81, 135.5, 6.8, 6.0, -5, 0.42)}
      ${S.blushPath(142, 135.5, 10.5, 6.2, 5, 0.48)}
      <path d="${ovalPath(83, 129.5, 1.1, 1.1, 0, 0)} ${ovalPath(88, 132.5, 1.0, 1.0, 0, 0)} ${ovalPath(80, 134.5, 0.9, 0.9, 0, 0)} ${ovalPath(139, 129.5, 1.2, 1.2, 0, 0)} ${ovalPath(133, 132.5, 1.1, 1.1, 0, 0)} ${ovalPath(143, 134.5, 1.0, 1.0, 0, 0)} ${ovalPath(107, 140, 1.0, 1.0, 0, 0)}" fill="${P.freckle}" fill-opacity="0.6" stroke="none"/>

      <path d="${hairLSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.8"/>
      <path d="${hairRSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="1.8"/>
      <path d="M84,87.7 C87.5,95.2 93,97 96.8,89.5 C100.5,95.2 106,97 109.5,87.7 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="1.7"/>
      <path d="M88,89 L92,93 M100,89 L104.5,93" fill="none" stroke="${P.hairL}" stroke-width="1.3"/>

      <g class="x-neutral">
        <path d="M79,105 Q87,97 101,101 L99,106 Q89,103 79,105 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M142,105 Q133,97 115,101 L117,106 Q129,103 142,105 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-happy">
        <path d="M79,101 Q87,93 101,97 L99,102 Q89,99 79,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M142,101 Q133,93 115,97 L117,102 Q129,99 142,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy">
        <path d="M80,102 L102,109 L100,113 L79,106 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M141,102 L114,109 L116,113 L142,106 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.3"/>
        <path d="M143,115 L146,109 L149,115 M151,117 L154,111" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 117.5, 3.5, 5.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 117.5, 4.1, 5.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,118.5 Q90,109 96,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M120.5,118.5 Q128,109 135.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 119, 3.4, 4.6, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 119, 3.9, 4.7, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,110.5 L97,115 L97,118 L83,114 Z M136,110.5 L120,115 L120,118 L136,114 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83.5,113 L97,117 M135.5,113 L120,117" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <path d="M107,126 C104.5,131 101.5,134.5 100,136.5 C99.5,138.5 102.5,140 107,140 C111,140 113.5,138.5 113,136.5 C111.5,134.5 109.5,131 107,126" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.7"/>
      <path d="M102,137.5 Q107,139.5 111.5,137.5" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral"><path d="M96,146 Q107,153 120,146" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M94,143 C101,149 114,149 122,143 C121,155.5 114,159.5 107,159.5 C100,159.5 95,155.5 94,143 Z" fill="#d96759" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M97,144 Q107,148 119,144 L117,148 Q107,151 99,148 Z" fill="#fffdf7" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M96,152 Q107,145 119,152" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="${capSil}" fill="${P.capM}" stroke="${P.capStr}" stroke-width="2"/>
      <path d="M68,85 Q72,53 113,52.5 L113,86 Z" fill="${P.capL}" stroke="none"/>
      <path d="M138,54 Q165,61 172,85 L168,94 L144,94 C143,76 142,63 138,54 Z" fill="${P.capD}" fill-opacity="0.72" stroke="none"/>
      <path d="M114,52 L114,86 M98,54 Q89,69 86,86 M131,54 Q142,69 147,86" fill="none" stroke="${P.capStr}" stroke-width="1.4" opacity="0.65"/>
      <path d="${capVisorSil}" fill="${P.capD}" stroke="${P.capStr}" stroke-width="1.6"/>
      <path d="M68,89 Q104,81 156,89 M71,92 Q104,85 153,92" fill="none" stroke="${P.capStr}" stroke-width="1.2" opacity="0.62"/>
      <path d="${capBtnSil}" fill="${P.btnB}" stroke="${P.btnBStr}" stroke-width="1.4"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'banti',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 200 280',
      rootTransform: 'matrix(0.88, 0, 0, 0.88, 14.4, 33.6)',
      outerStrokeWidth: 5.3,
      overflowVisible: true,
      parts: [
        {
          key: 'arml',
          joint: { x: 56, y: 202, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M47,267 Q50,275 46,281 M55,268 Q58,275 55,281 M62,266 Q64,273 61,278" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armLSil}" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M42,256 Q54,262 66,257 L66,265 Q54,270 41,264 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.4"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, scarfCollarSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 174, y: 202, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M189,267 Q186,275 190,281 M180,268 Q177,275 180,281 M172,266 Q170,273 173,278" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${armRSil}" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M169,257 Q183,262 195,256 L196,264 Q183,270 169,265 Z" fill="${P.navy}" stroke="${P.navyStr}" stroke-width="1.4"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 164, cls: 'rk-34-head' },
          outerPaths: [capBtnSil, capSil, capVisorSil, hairLSil, hairRSil, earRSil, headSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  function buildChiHoaTurnSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae6d1', skinM:'#f0cca8', skinD:'#dfa879', skinStr:'#b3744e',
      blush:'#ec9682',
      hairL:'#57483d', hairM:'#3b3029', hairD:'#241c17', hairStr:'#1d1511',
      clothL:'#9ecc7e', clothM:'#7fae60', clothD:'#5f8b43', clothStr:'#3e6128',
      trimL:'#f5ead8', trimStr:'#ad9876',
      pantL:'#f6efe3', pantM:'#e5dbc8', pantD:'#cbbda4', pantStr:'#8c795e',
      goldL:'#f7d44d', goldM:'#eab927', goldD:'#c99514', goldStr:'#8a6012',
      flowerL:'#f2746d', flowerM:'#e85d56', flowerStr:'#a3332d',
      leafL:'#7cc265', leafStr:'#407330',
      eyeInk:'#211611', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a1483f', veinStr:'#d9634f'
    };
    const S = makePoseSkin('chihoa', 'turn', uid, skinMode, P, [104, 96, 83]);

    const rotPt = (x, y, deg, cx, cy) => {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return [+(cx + (x - cx)*c - (y - cy)*s).toFixed(1), +(cy + (x - cx)*s + (y - cy)*c).toFixed(1)];
    };
    const rPetal = (x, y) => { const [px, py] = rotPt(x, y, -12, 64, 72); return ovalPath(px, py, 4.9, 5.4, -8, 0); };
    const petals = [[64.0,65.8],[69.4,70.1],[67.2,77.0],[60.8,77.0],[58.6,70.1]].map(([x, y]) => rPetal(x, y));
    const l1a = rotPt(58, 80, -12, 64, 72), l1b = rotPt(52, 83, -12, 64, 72), l1c = rotPt(52, 90, -12, 64, 72), l1d = rotPt(58, 88, -12, 64, 72), l1e = rotPt(60, 82, -12, 64, 72);
    const leaf1Sil = `M${l1a[0]},${l1a[1]} Q${l1b[0]},${l1b[1]} ${l1c[0]},${l1c[1]} Q${l1d[0]},${l1d[1]} ${l1e[0]},${l1e[1]} Z`;
    const l2a = rotPt(57, 71, -12, 64, 72), l2b = rotPt(50, 68, -12, 64, 72), l2c = rotPt(46, 73, -12, 64, 72), l2d = rotPt(52, 77, -12, 64, 72), l2e = rotPt(57, 74, -12, 64, 72);
    const leaf2Sil = `M${l2a[0]},${l2a[1]} Q${l2b[0]},${l2b[1]} ${l2c[0]},${l2c[1]} Q${l2d[0]},${l2d[1]} ${l2e[0]},${l2e[1]} Z`;

    const earDropRSil  = 'M173.8,115 L176.2,115 L176.2,120.5 L173.8,120.5 Z';
    const earGemRSil   = ovalPath(175, 123, 3.8, 3.8, 0, 0);

    const bunSil       = 'M82,40 C75,-1 165,-1 156,40 Z';
    const bunBandSil   = 'M86,34 Q119,25 152,34 L150,40 Q119,32 88,40 Z';
    const hairBackSil  = 'M64,102 C58,68 74,32 120,30 C168,32 185,68 176,102 C172,108 167,106 165,98 L75,98 C72,106 67,108 64,102 Z';
    const earRSil      = 'M168,94 Q181,92 179,107 Q177,120 164,118 Z';
    const headSil      = 'M72,94 Q70,53.5 120,52 Q173,53.5 170,94 Q173,126 157,148 Q140,167 110,168 Q89,167 78,148 Q69,126 72,94 Z';
    const hairFrontSil = 'M68,96 C64,62 81,32 120,30 C160,32 178,62 172,96 C165,74 149,58 130,52 C106,64 81,72 68,96 Z';
    const neckSil      = 'M102,152 Q103.5,167 101.5,183 Q115,191 128.5,183 Q126.5,167 128,152 Z';
    const bodySil      = 'M100,176 Q77,183 65,199 C62,216 67,242 73,269 C67,298 62,328 61,360 Q85,371 109,368 Q139,371 166,360 C165,328 158,298 151,269 C158,242 165,216 162,199 Q149,183 128,176 Q114,183 100,176 Z';
    const pantSil      = 'M68,348 L65,400 Q87,403 107,400 L109,364 L113,400 Q137,403 160,400 L157,348 Z';
    const armLSil      = 'M67,198 Q53,205 48,236 Q44,274 42,318 Q52,327 64,322 Q65,282 67,240 Q68,206 67,198 Z';
    const handLSil     = 'M45,320 Q44,350 47,368 Q45,380 48,390 Q51,395 56,393 Q60,388 60,375 Q61,360 61,321 Z';
    const armRSil      = 'M159,198 Q179,205 186,236 Q191,262 185,280 Q176,287 164,282 Q163,262 160,236 Q157,207 159,198 Z';
    const handRSil     = 'M177,276 Q165,286 146,286 Q129,286 118,289 Q113,292 115,297 Q121,301 134,299 Q152,299 173,294 Q184,290 184,280 Z';

    const bodyInner = `
      <path d="${pantSil}" fill="${P.pantL}" stroke="${P.pantStr}" stroke-width="2"/>
      <path d="M109,362 L109,400 M70,354 L73,400 L65,400 L68,348 Z M155,354 L152,400 L160,400 L157,348 Z" fill="${P.pantM}" stroke="${P.pantStr}" stroke-width="1.3" opacity="0.62"/>
      <path d="${bodySil}" fill="${P.clothL}" stroke="${P.clothStr}" stroke-width="2.1"/>
      <path d="M72,198 C71,224 75,248 80,269 C75,298 71,328 70,362 L61,360 C62,328 67,298 73,269 C67,242 62,216 65,199 C67,198 70,198 72,198 Z M154,198 C155,224 150,248 144,269 C149,298 154,328 156,362 L166,360 C165,328 158,298 151,269 C158,242 164,216 162,199 C159,198 156,198 154,198 Z" fill="${P.clothM}" stroke="none"/>
      <path d="M156,201 C163,218 158,243 151,269 C158,298 165,328 166,360 L153,363 C151,330 147,300 142,269 C148,244 152,221 150,199 Z" fill="${P.clothD}" fill-opacity="0.55" stroke="none"/>
      <path d="M83,212 C79,238 78,255 80,270 C77,298 73,328 71,361 M138,212 C143,238 145,255 143,270 C146,298 151,328 154,361 M109,224 L109,364" fill="none" stroke="${P.clothStr}" stroke-width="1.3" opacity="0.52"/>
      <path d="M62,354 Q85,365 109,362 Q139,365 165,354 L166,360 Q139,371 109,368 Q85,371 61,360 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.2"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M103,162 Q115,171 127,162 L127,168 Q115,177 103,168 Z" ${S.neckShade} stroke="none"/>
      <path d="M91,178 L109,213 L132,178 Q111,190 91,178 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.6"/>
      <path d="M98,180 Q109,236 124,180" fill="none" stroke="${P.goldD}" stroke-width="2.8"/>
      <path d="M98,180 Q109,236 124,180" fill="none" stroke="${P.goldL}" stroke-width="1.3"/>
      <path d="${ovalPath(109, 214, 5.2, 5.5, 0, 0)}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.6"/>
      <path d="${ovalPath(107.8, 212.5, 2.2, 2.3, 0, 0)}" fill="${P.goldL}" stroke="none"/>
    `;

    const headInner = `
      <path d="${bunSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M88,32 C84,7 130,3 143,20 C126,12 103,16 95,33 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M95,17 Q119,8 143,17 M97,25 Q119,19 141,25" fill="none" stroke="${P.hairL}" stroke-width="1.5" opacity="0.72"/>
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="${bunBandSil}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.7"/>
      <path d="M92,35 Q119,28 146,35" fill="none" stroke="${P.goldL}" stroke-width="1.4" opacity="0.82"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M169,101 C172.5,104 172.5,109 170,113" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${earDropRSil}" fill="${P.goldD}" stroke="${P.goldStr}" stroke-width="1.2"/>
      <path d="${earGemRSil}" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.5"/>
      <path d="${ovalPath(173.8, 121.8, 1.4, 1.4, 0, 0)}" fill="${P.goldL}" stroke="none"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M154,70 C166,83 169,105 163,126 C155,142 142,155 126,164 C139,154 151,139 155,120 C158,101 157,84 154,70 Z" fill="${P.skinM}" stroke="none"/>`)}
      ${S.blushPath(81, 129.5, 6.8, 6.0, -5, 0.42)}
      ${S.blushPath(142, 129.5, 10.5, 6.2, 5, 0.46)}

      <g class="x-neutral">
        <path d="M77,87 Q87,73 102,82 Q99,86 90,81 Q82,80 77,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M144,87 Q133,73 114,82 Q117,86 128,81 Q137,80 144,87 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-happy">
        <path d="M77,83 Q87,69 102,78 Q99,82 90,77 Q82,76 77,83 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M144,83 Q133,69 114,78 Q117,82 128,77 Q137,76 144,83 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
      </g>
      <g class="x-annoy">
        <path d="M78,82 L102,91 L100,95 L77,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M143,82 L114,91 L116,95 L144,86 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M144,94 L147,88 L150,94 M152,96 L155,90" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 104, 3.0, 5.0, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 104, 3.5, 5.1, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M86.8,101.2 L83.2,97.2 M88.8,98.2 L86.5,93.8 M131.8,101.2 L136.4,97.2 M129.5,98.2 L132.5,93.8" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,105 Q90,96.5 96,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M121,105 Q128,96.5 135,105" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M85,102 L82,98.5 M87.5,99.5 L85,95.5 M133.5,102 L137.5,98.5 M131,99.5 L133.8,95.5" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 105.5, 2.9, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="${ovalPath(128, 105.5, 3.4, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,96.5 L97,101.5 L97,104.5 L83,100 Z M136,96.5 L120,101.5 L120,104.5 L136,100 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83.5,99 L97,103.5 M135.5,99 L120,103.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <path d="M107,109.5 C104.5,118.5 101.5,125 99.5,129.5 C99,132.5 101.5,134.5 107,134.5 C112,134.5 114.5,132.5 114,129.5 C112,125 109.5,118.5 107,109.5" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
      <path d="M101.5,131.5 Q107,134 112,131.5" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>

      <g class="x-neutral"><path d="M96,143 Q107,150 120,143" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/></g>
      <g class="x-happy">
        <path d="M94,141 C101,146 114,146 122,141 C121,152.5 114,156.5 107,156.5 C100,156.5 95,152.5 94,141 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M96.5,142 Q107,145.5 119.5,142 L118,146 Q107,149 98,146 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M96,149 Q107,142 120,149" fill="none" stroke="${P.mouthStr}" stroke-width="2.1"/></g>

      <path d="${hairFrontSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M69,89 C67,60 85,33 120,31.5 C153,33 169,54 171,82 C160,64 146,55 130,51 C108,63 84,70 69,89 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M130,52 L135,41 M87,44 Q118,32 149,44 M122,50 Q98,58 80,68" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <path d="${leaf1Sil}" fill="${P.leafL}" stroke="${P.leafStr}" stroke-width="1.5"/>
      <path d="${leaf2Sil}" fill="${P.leafL}" stroke="${P.leafStr}" stroke-width="1.5"/>
      <path d="M${l1a[0]},${l1a[1]} L${l1c[0]},${l1c[1]} M${l2a[0]},${l2a[1]} L${l2c[0]},${l2c[1]}" fill="none" stroke="${P.leafStr}" stroke-width="1.1"/>
      ${petals.map(p => `<path d="${p}" fill="${P.flowerM}" stroke="${P.flowerStr}" stroke-width="1.6"/>`).join('')}
      ${petals.map((_, idx) => { const pt = rotPt(...[[64.0,65.8],[69.4,70.1],[67.2,77.0],[60.8,77.0],[58.6,70.1]][idx], -12, 64, 72); return `<path d="${ovalPath(pt[0], pt[1], 3.9, 4.3, -8, 0)}" fill="${P.flowerL}" stroke="none"/>`; }).join('')}
      <path d="${ovalPath(64, 72, 3.2, 3.5, 0, 0)}" fill="${P.goldL}" stroke="${P.goldStr}" stroke-width="1.4"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'chihoa',
      pose: 'turn34',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '-22 0 284 448',
      rootTransform: 'matrix(0.92, 0, 0, 1.02, 9.6, -5.6)',
      outerStrokeWidth: 4.8,
      overflowVisible: true,
      parts: [
        {
          key: 'arml',
          joint: { x: 63, y: 202, cls: 'rk-34-arml' },
          outerPaths: [armLSil, handLSil],
          innerMarkup: `
            <path d="${handLSil}" fill="${skinMode === 'grad' ? S.handFill : P.skinM}" stroke="${P.skinStr}" stroke-width="1.8"/>
            <path d="M51,378 Q52,387 53,392 M56,376 Q57,385 57,390" fill="none" stroke="${P.skinStr}" stroke-width="1.2"/>
            <path d="${armLSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
            <path d="M42,312 Q53,320 64,315 L64,323 Q52,329 41,321 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.3"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, pantSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'armr',
          joint: { x: 162, y: 202, cls: 'rk-34-armr' },
          outerPaths: [armRSil, handRSil],
          innerMarkup: `
            <path d="${armRSil}" fill="${P.clothD}" stroke="${P.clothStr}" stroke-width="2"/>
            <path d="M164,274 Q176,280 187,272 L186,281 Q175,290 161,283 Z" fill="${P.trimL}" stroke="${P.trimStr}" stroke-width="1.3"/>
            <path d="${handRSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.8"/>
            <path d="M118,292 Q124,291 129,292 M119,296 Q125,295 130,296" fill="none" stroke="${P.skinStr}" stroke-width="1.1"/>
            <path d="M140,285.5 L145.5,285.5 L144.5,299.5 L139,299.5 Z" fill="${P.goldM}" stroke="${P.goldStr}" stroke-width="1.3"/>
            <path d="M141.2,287 L143.2,287 L142.6,297 L140.6,297 Z" fill="${P.goldL}" stroke="none"/>`
        },
        {
          key: 'head',
          joint: { x: 112, y: 162, cls: 'rk-34-head' },
          outerPaths: [bunSil, bunBandSil, hairBackSil, leaf1Sil, leaf2Sil, ...petals, earDropRSil, earGemRSil, earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        }
      ]
    });
  }

  /* ============================================================================
     SIDE PROFILE 90° CHI TIẾT (PHASE ĐI RA — QUAY MẶT SANG TRÁI)
     Giải phẫu nghiêng riêng cho từng nhân vật: sống mũi – chóp mũi – cánh mũi – môi – cằm,
     nếp gấp áo – phụ kiện nhìn ngang – khớp tay 2 đoạn (vai + khuỷu) & tóc đung đưa.
     ============================================================================ */

  function buildBaTuSideSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#f5d0b0', skinM:'#e7b58e', skinD:'#d2976e', skinStr:'#b57650',
      blush:'#eb9e8a',
      hairL:'#ece7dd', hairM:'#d8d1c5', hairD:'#bdb5a8', hairStr:'#8c847a',
      tort:'#c7712b', tortHi:'#ffd599', tortStr:'#7d4214',
      clothL:'#b392cc', clothM:'#9973b5', clothD:'#7d5899', clothStr:'#5e3e75',
      brass:'#dfae42', brassStr:'#916a1c',
      eyeInk:'#261a12', eyeCrease:'#5c3924', browStr:'#7a7268', mouthStr:'#9e4c42'
    };
    const S = makePoseSkin('batu', 'side', uid, skinMode, P, [98, 103, 90]);

    const neckSil      = 'M109,156 Q108,170 106,184 Q122,190 138,184 Q136,170 137,154 Z';
    const bodySil      = 'M105,176 C94,180 86,192 81,208 C76,226 75,256 76,294 L166,294 C168,256 167,222 158,200 C152,186 142,179 133,176 Q120,184 105,176 Z';

    const farUpperSil  = 'M111,196 C103,199 100,214 101,242 L117,242 C118,220 118,200 111,196 Z';
    const farForeSil   = 'M101,237 L117,237 L115,270 Q108,273 102,270 Z';
    const farHandSil   = 'M102,268 Q109,271 115,268 C117,274 116,280 111,284 C105,285 100,283 99,277 Z';

    const nearUpperSil = 'M122,198 C111,201 109,216 110,244 L130,244 C131,220 130,201 122,198 Z';
    const nearForeSil  = 'M110,238 L130,238 L128,271 Q119,274 110,270 Z';
    const nearHandSil  = 'M111,268 Q119,271 126,268 C129,274 128,280 122,284 C115,286 109,283 108,277 Z';

    const hairBackSil  = 'M112,28 C152,26 184,46 188,80 C191,97 187,112 179,121 C184,132 175,143 160,143 C148,143 139,138 134,131 L126,120 Z';
    const earRSil      = 'M138,108 C148,105 154,112 152,121.5 C150,129.5 143,133.5 136,129.5 Z';
    const headSil      = 'M81,98 C80,73 97,57 124,57 C152,57 169,74 169,101 C169,125 156,144 139,155 C126,162.5 109,165 94,164 C88,163.5 85,159.5 85.5,154 C83,149.5 82.2,146 83,143 C81,140.5 81,137.3 82,135.2 C75.8,134.6 72,132.5 72,129.8 C72,126.5 77,120 81,112.5 C80.5,107 80.5,102.5 81,98 Z';
    const hairFrontSil = 'M80,94 C80,57 100,30 136,28 C168,28 188,52 187,86 C178,72 165,64 150,62 C139,61 131,70 131,86 C129,96 130,106 134,114 L127,112 C122,96 116,82 105,75 C95,70 84,78 80,94 Z';

    const glassSide = ovalPath(92, 111.5, 8.2, 12.2, -3, 0);

    const bodyInner = `
      <path d="${bodySil}" fill="${P.clothL}" stroke="${P.clothStr}" stroke-width="2.1"/>
      <path d="M138,180 C154,192 162,216 164,294 L145,294 C144,242 140,204 134,180 Z" fill="${P.clothM}" fill-opacity="0.72" stroke="none"/>
      <path d="M150,192 C161,208 166,242 166,294 L156,294 C156,248 153,214 147,192 Z" fill="${P.clothD}" fill-opacity="0.6" stroke="none"/>
      <path d="M84,200 C88,232 89,264 87,294 M120,202 L121,294" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.62"/>
      <path d="${ovalPath(82, 214, 2.2, 2.7, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.2"/>
      <path d="${ovalPath(81, 240, 2.2, 2.7, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.2"/>
      <path d="${ovalPath(80, 266, 2.2, 2.7, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.2"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,158 Q122,163 137,155 L137,165 Q122,172 107,168 Z" ${S.neckShade} stroke="none"/>
      <path d="M105,177 C101,183 98,190 100,197 C112,197 124,195 136,188 C138,182 136,177 131,176 C122,182 112,182 105,177 Z" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="1.8"/>
    `;

    const headInner = `
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M116,29 C150,29 180,46 186,80 C189,97 185,112 178,121 C170,106 160,93 148,86 L130,84 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M178,121 C184,131 175,143 160,143 C150,143 144,138 140,131 L160,129 C168,128 174,125 178,121 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M158,48 C176,63 182,87 177,115 M148,72 C162,84 168,104 165,125 M161,130 C169,132 174,136 171,139" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.78"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M138,63 C157,74 165,97 160,124 C155,143 140,154 120,160 C136,150 148,135 151,115 C152,93 147,75 138,63 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M75.8,132.2 Q79.3,133.9 82.8,131.6" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.65"/>
      <path d="M116,157 C124,153 130,147 134,139" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.42"/>
      <path d="M84,82 Q90,80 95,82 M84,87 Q90,85 95,87 M102,112 Q105,115 103,119 M91.5,137 Q94.5,142 92.5,147" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.6"/>
      ${S.blushPath(100, 132, 10.5, 6.8, -3, 0.45)}

      <path d="${glassSide}" fill="#e6f2f5" fill-opacity="0.28" stroke="none"/>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(92, 110.5, 2.9, 4.3, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M86,116 Q92,118.5 98,116" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.65"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M86,111.5 Q92,102.5 98,111.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(92, 112.2, 2.8, 3.8, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M85,105 L99,109 L99,111.5 L85,108 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M85.5,107.5 L99,110.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <path d="M86.5,107 L93,99 L95.5,101 L88,110 Z" fill="#ffffff" fill-opacity="0.52" stroke="none"/>
      <path d="${glassSide}" fill="none" stroke="${P.brassStr}" stroke-width="2.7"/>
      <path d="${glassSide}" fill="none" stroke="${P.brass}" stroke-width="1.3"/>
      <path d="M78,108 L83.8,110 M100,109.5 L139,108" fill="none" stroke="${P.brassStr}" stroke-width="2.3"/>
      <path d="M100,109.5 L139,108" fill="none" stroke="${P.brass}" stroke-width="1.1"/>

      <g class="x-neutral"><path d="M82,94 C87,88 94,88 99,92 C98,95 93,94 88,94 C85,94.5 83,95.5 82,94 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/></g>
      <g class="x-happy"><path d="M82,90 C87,83 94,84 99,88 C98,91 93,90 88,90 C85,90.5 83,91.5 82,90 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/></g>
      <g class="x-annoy"><path d="M82,91 L99,97 L98,101 L81,95 Z" fill="#9e968c" stroke="${P.browStr}" stroke-width="1.5"/></g>

      <g class="x-neutral"><path d="M83,143 Q88.5,146 93.5,142.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M82.5,141 C87.5,145 92.5,145 95.5,140.5 C94.5,149.5 90,153 86.5,151 C83.8,148.5 82.5,144 82.5,141 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M84,142 Q89,144.5 93.5,141.5 L92.5,145 Q88.5,146.5 85,145 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M83,147 Q88,142.5 93.5,146.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="M80,94 C80,57 100,30 136,28 C168,28 188,52 187,86 C190,99 187,112 179,121 C184,132 175,143 160,143 C148,143 139,138 134,131 L133,112 C130,102 131,90 131,80 C125,86 119,98 117,106 C113,92 107,79 100,75 C91,71 84,80 80,94 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M81,86 C83,57 103,30 136,29 C165,29 183,48 186,80 C187,95 184,108 178,118 C168,100 156,82 139,68 C126,60 117,73 107,75 C97,71 88,77 81,86 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M178,121 C184,131 175,143 160,143 C148,143 139,138 134,131 L157,128 C167,127 174,124 178,121 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M107,74 C121,54 142,42 162,45 M158,48 C176,63 182,87 177,115 M148,72 C162,84 168,104 165,125 M161,130 C169,132 174,136 171,139" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.78"/>
      <g transform="rotate(-18 96 62)">
        <path d="M86,60 C91,56.5 101,56.5 106,59.5 L104,64.5 C99,63.5 91,64.5 86,63 Z" fill="${P.tort}" stroke="${P.tortStr}" stroke-width="1.4"/>
        <path d="M90,59.5 L94,62 M98,59.5 L101,62" fill="none" stroke="${P.tortHi}" stroke-width="1.4"/>
      </g>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M140.5,114 C144.5,115.5 145.5,120.5 141.5,124" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${ovalPath(141.5, 130.5, 2.9, 2.9, 0, 0)}" fill="${P.brass}" stroke="${P.brassStr}" stroke-width="1.3"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'batu',
      pose: 'side',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 280 280',
      rootTransform: 'matrix(0.98, 0, 0, 0.92, 42.32, 22.40)',
      outerStrokeWidth: 4.9,
      parts: [
        {
          key: 'fararm',
          upperJoint: { x: 111, y: 204, cls: 'rk-sd-far' },
          foreJoint: { x: 110, y: 240, cls: 'rk-sd-forefar' },
          foreBeforeUpper: true,
          upperOuterPaths: [farUpperSil],
          foreOuterPaths: [farForeSil, farHandSil],
          upperInner: `<path d="${farUpperSil}" fill="${P.clothD}" stroke="${P.clothStr}" stroke-width="2"/>`,
          foreInner: `
            <path d="${farHandSil}" fill="${P.skinD}" stroke="${P.skinStr}" stroke-width="1.8"/>
            <path d="${farForeSil}" fill="${P.clothD}" stroke="${P.clothStr}" stroke-width="2"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, bodySil],
          innerMarkup: bodyInner
        },
        {
          key: 'head',
          joint: { x: 118, y: 164, cls: 'rk-sd-head' },
          outerPaths: [hairBackSil, earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        },
        {
          key: 'neararm',
          upperJoint: { x: 120, y: 206, cls: 'rk-sd-arm' },
          foreJoint: { x: 119, y: 241, cls: 'rk-sd-fore' },
          foreBeforeUpper: true,
          upperOuterPaths: [nearUpperSil],
          foreOuterPaths: [nearForeSil, nearHandSil],
          upperInner: `
            <path d="${nearUpperSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
            <path d="M123,200 C128,214 129,228 128,243 L120,243 C121,228 121,214 119,200 Z" fill="${P.clothD}" fill-opacity="0.55" stroke="none"/>
            <path d="M112,238 Q120,242 128,238" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.72"/>`,
          foreInner: `
            <path d="${nearHandSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M115,274 C116.5,277.3 116.5,280.2 115,282.7 M121,274 C122.5,277.3 122.7,280.2 121.5,282.7" fill="none" stroke="${P.skinStr}" stroke-width="1.2"/>
            <path d="${nearForeSil}" fill="${P.clothM}" stroke="${P.clothStr}" stroke-width="2"/>
            <path d="M111,264 Q119,268 127,264" fill="none" stroke="${P.clothStr}" stroke-width="1.5" opacity="0.72"/>`
        }
      ]
    });
  }

  function buildChuBaSideSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#e6ae7e', skinM:'#ce8f5c', skinD:'#b37242', skinStr:'#945b33',
      hair:'#3d2c22', hairHi:'#5c4436', hairStr:'#241811',
      hatL:'#f2dc9e', hatM:'#e4c47a', hatD:'#caa152', hatStr:'#96722d',
      strap:'#9e4434', strapStr:'#69281d',
      shirtL:'#9e7047', shirtM:'#855a36', shirtD:'#6b4627', shirtStr:'#4f3119',
      btn:'#52331a', btnStr:'#3b2210',
      khanW:'#f2ede2', khanWStr:'#aba290',
      khanB:'#385269', khanBMix:'#25384a',
      eyeInk:'#241a14', eyeCrease:'#5e351b', mouthStr:'#733822'
    };
    const S = makePoseSkin('chuba', 'side', uid, skinMode, P, [96, 99, 90]);

    const neckSil       = 'M107,152 Q106,174 104,196 Q123,206 142,196 Q140,172 141,150 Z';
    const khanNeckSil   = 'M86,181 C106,189 138,189 158,181 C161,191 157,201 144,205 C126,210 104,209 91,203 C84,199 83,189 86,181 Z';
    const khanTailSil   = 'M69,196 L96,196 L93,291 L66,289 Z';
    const torsoSil      = 'M101,184 C88,187 77,196 75,212 C73,234 74,264 76,298 C75,338 75,374 76,404 L166,404 C168,366 169,320 167,266 C167,228 164,198 148,188 C142,185 137,184 134,184 Q118,196 101,184 Z';

    const farUpperSil   = 'M116,200 C106,204 103,220 104,256 C105,284 106,302 107,316 L127,316 C128,284 129,246 128,214 C126,204 122,200 116,200 Z';
    const farForeSil    = 'M107,308 L127,308 L125,396 Q116,401 107,396 Z';
    const farHandSil    = 'M108,395 C106,408 106,424 108,436 C110,446 113,452 117,452 C121,452 123,446 124,435 C125,428 126,424 127,420 C129,423 132,420 132,412 C131,405 128,399 124,394 Z';

    const nearUpperSil  = 'M122,202 C110,206 107,226 108,262 C109,288 110,304 111,316 L133,316 C134,284 136,246 135,216 C133,205 129,202 122,202 Z';
    const nearForeSil   = 'M111,308 L133,308 L131,396 Q121,401 111,396 Z';
    const nearHandSil   = 'M112,395 C109,408 109,424 111,436 C113,446 117,452 121,452 C125,452 127,446 128,435 C129,428 130,424 131,420 C134,423 137,420 137,412 C136,405 133,399 129,394 Z';

    const hatSil        = 'M35,71 C93,32 155,32 215,70 C217,74 215,76 209,76 L38,76 C33,75 32,73 35,71 Z';
    const hairSil       = 'M78,73 L172,73 C177,92 170,120 146,136 L136,126 C140,116 141,105 139,96 C134,96 131,102 129,108 C124,98 122,90 116,86 C104,84 89,85 78,88 Z';
    const earRSil       = 'M139,100 C149,97 155,103 153,113 C151,121 144,125 137,121 Z';
    const headSil       = 'M79,94 C79,69 96,54 124,54 C152,54 169,70 169,96 C169,121 158,141 142,152 C129,161 111,168 93,168 C84,168 79,164 81,156 C79,150 79,145 81,141.5 C79,139 79.5,136.3 80.5,134.2 C74.4,133.6 69.6,131.5 69.6,128.8 C69.6,125.1 75,118.2 79,110.5 C78.5,105 78.5,99.5 79,94 Z';

    const bodyInner = `
      <path d="${torsoSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2.1"/>
      <path d="M138,188 C154,198 164,224 166,298 L166,404 L148,404 C149,346 148,274 146,216 C145,202 142,192 138,188 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>
      <path d="M153,198 C164,216 167,256 166,404 L158,404 C159,324 158,242 153,198 Z" fill="${P.shirtD}" fill-opacity="0.55" stroke="none"/>
      <path d="M80,214 L80,404 M144,376 L144,404 M120,396 Q134,400 144,398" fill="none" stroke="${P.shirtStr}" stroke-width="1.5" opacity="0.7"/>
      <path d="${ovalPath(78, 250, 2.2, 3.0, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(78, 286, 2.2, 3.0, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(78, 322, 2.2, 3.0, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="${ovalPath(78, 358, 2.2, 3.0, 0, 0)}" fill="${P.btn}" stroke="${P.btnStr}" stroke-width="1.3"/>
      <path d="M104,332 L139,332 L139,376 Q121.5,384 104,376 Z" fill="${P.shirtM}" stroke="${P.shirtStr}" stroke-width="1.8"/>
      <path d="M104,337 L139,337" fill="none" stroke="${P.shirtStr}" stroke-width="1.4" opacity="0.72"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M105,162 Q122,170 140,158 L140,168 Q122,178 105,170 Z" ${S.neckShade} stroke="none"/>

      <path d="${khanTailSil}" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.7"/>
      <path d="M76,196 L74,289 M87,196 L85,290 M68,212 L95,212 M68,228 L95,228 M67,244 L94,244 M67,260 L94,260 M66,276 L93,276" fill="none" stroke="${P.khanB}" stroke-width="3.4" opacity="0.9"/>
      <path d="M74,210 L78,210 L78,214 L74,214 Z M84,226 L88,226 L88,230 L84,230 Z M73,242 L77,242 L77,246 L73,246 Z M84,258 L88,258 L88,262 L84,262 Z" fill="${P.khanBMix}" stroke="none"/>
      <path d="M69,290 L68,299 M75,290 L74,299 M81,291 L80,300 M87,291 L86,300 M91,291 L90,299" fill="none" stroke="${P.khanWStr}" stroke-width="1.6"/>

      <path d="${khanNeckSil}" fill="${P.khanW}" stroke="${P.khanWStr}" stroke-width="1.8"/>
      <path d="M93,184 L91,203 M108,187 L107,207 M124,187 L125,207 M140,185 L142,205 M152,183 L154,199 M85,195 Q122,205 158,193" fill="none" stroke="${P.khanB}" stroke-width="3.6"/>
    `;

    const headInner = `
      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M138,63 C158,74 166,97 162,124 C157,143 142,156 118,164 C135,152 148,136 151,115 C153,93 148,75 138,63 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M78,76 L170,76 L170,88 C142,83 104,83 79,88 Z" ${S.brimShade()} stroke="none"/>
      <path d="M73.9,131.2 Q77.5,133.4 81.5,131.1 M109,159 C121,153 129,145 133,135" fill="none" stroke="${P.skinStr}" stroke-width="1.4" opacity="0.65"/>

      <path d="M111,77 L95,157 Q92,164 86,163 L86,159 Q89,160 91.5,154 L107,77 Z" fill="${P.strap}" stroke="${P.strapStr}" stroke-width="1.1"/>
      <path d="${ovalPath(89, 162.5, 2.8, 2.2, 0, 0)}" fill="${P.strap}" stroke="${P.strapStr}" stroke-width="1.1"/>

      <g class="x-neutral"><path d="M78,94 L89,89 L99,93 L97,97.5 L88,94 L79,98 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/></g>
      <g class="x-happy"><path d="M78,90 Q88,83 99,89 L97,93 Q88,88 79,93 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/></g>
      <g class="x-annoy"><path d="M78,90 L100,98 L98,102 L77,94 Z" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="1.5"/></g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(90, 107.5, 3.0, 3.9, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M84,104 Q90,101 96,104 M84,112 Q90,114 96,112 M100,106 L106,104 M100,109 L105,111" fill="none" stroke="${P.eyeCrease}" stroke-width="1.6"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M84,108.5 Q90,100 96,108.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.7"/>
        <path d="M100,107 L105,104" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(90, 109, 2.9, 3.5, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M83,102 L97,106 L97,109 L83,105 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M83,104 L97,108" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <g class="x-neutral"><path d="M78.5,142.5 Q84.5,145.5 90.5,142" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>
      <g class="x-happy">
        <path d="M78,140 C83.5,144.5 89.5,144.5 92.5,140 C91.5,150 86.5,154 81.5,152 C78.5,149 78,144 78,140 Z" fill="#b85a49" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M79.5,141.5 Q85,144 90.5,141 L89.5,144.5 Q85,146 80.5,144.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M78.5,147.5 Q84.5,142 90.5,146.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.3"/></g>

      <path d="M84,151 L86,153 M91,154 L93,156 M99,156 L101,157 M107,155 L109,157 M114,152 L116,153 M89,161 L91,162 M97,161 L99,162 M121,147 L123,148" fill="none" stroke="${P.hairHi}" stroke-width="1.6" opacity="0.72"/>

      <path d="${hairSil}" fill="${P.hair}" stroke="${P.hairStr}" stroke-width="2"/>
      <path d="M169,82 L159,80 M168,92 L158,92 M161,111 L151,116" fill="none" stroke="${P.hairHi}" stroke-width="1.4" opacity="0.72"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M142,106 C146,108 146.5,113 144,117" fill="none" stroke="${P.skinStr}" stroke-width="1.5"/>

      <path d="${hatSil}" fill="${P.hatM}" stroke="${P.hatStr}" stroke-width="2.1"/>
      <path d="M125,40 C155,40.5 185,52 215,70 C217,74 215,76 209,76 L125,76 Z" fill="${P.hatD}" stroke="none"/>
      <path d="M35,71 C65,50 95,40.5 125,40 L119,76 L38,76 C33,75 32,73 35,71 Z" fill="${P.hatL}" stroke="none"/>
      <path d="M65,57 Q125,47 185,57 M47,67 Q125,56 203,67" fill="none" stroke="${P.hatStr}" stroke-width="1.3" opacity="0.78"/>
      <path d="M125,41 L59,75 M125,41 L93,75 M125,41 L125,75 M125,41 L159,75 M125,41 L191,75" fill="none" stroke="${P.hatStr}" stroke-width="1.2" opacity="0.52"/>
      <path d="M36,73 C95,70 155,70 214,73" fill="none" stroke="${P.hatStr}" stroke-width="1.8"/>
      <path d="M118,42 Q125,39 132,42" fill="none" stroke="${P.hatStr}" stroke-width="1.8"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'chuba',
      pose: 'side',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '18 0 284 468',
      rootTransform: 'matrix(0.95, 0, 0, 1, 46, 0)',
      outerStrokeWidth: 4.75,
      parts: [
        {
          key: 'fararm',
          upperJoint: { x: 116, y: 210, cls: 'rk-sd-far' },
          foreJoint: { x: 117, y: 312, cls: 'rk-sd-forefar' },
          foreBeforeUpper: true,
          upperOuterPaths: [farUpperSil],
          foreOuterPaths: [farForeSil, farHandSil],
          upperInner: `<path d="${farUpperSil}" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="2"/>`,
          foreInner: `
            <path d="${farHandSil}" fill="${P.skinD}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="${farForeSil}" fill="${P.shirtD}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M107,389 Q117,395 125,389" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, torsoSil, khanTailSil, khanNeckSil],
          innerMarkup: bodyInner
        },
        {
          key: 'head',
          joint: { x: 123, y: 158, cls: 'rk-sd-head' },
          outerPaths: [hairSil, earRSil, headSil, hatSil],
          innerMarkup: headInner
        },
        {
          key: 'neararm',
          upperJoint: { x: 122, y: 212, cls: 'rk-sd-arm' },
          foreJoint: { x: 122, y: 312, cls: 'rk-sd-fore' },
          foreBeforeUpper: true,
          upperOuterPaths: [nearUpperSil],
          foreOuterPaths: [nearForeSil, nearHandSil],
          upperInner: `
            <path d="${nearUpperSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M126,204 C132,226 133,268 131,316 L124,316 C125,274 125,232 122,204 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>
            <path d="M114,310 Q122,315 130,310" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>`,
          foreInner: `
            <path d="${nearHandSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M130,404 C129,411 129,416 130,420 M116,430 C116,439 116,446 115,450 M122,430 C122,440 122,447 121,451 M126,428 C126,437 126,444 125,448" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
            <path d="${nearForeSil}" fill="${P.shirtL}" stroke="${P.shirtStr}" stroke-width="2"/>
            <path d="M125,310 L132,310 L130,396 L124,398 Z" fill="${P.shirtM}" fill-opacity="0.72" stroke="none"/>
            <path d="M111,389 Q121,395 131,388" fill="none" stroke="${P.shirtStr}" stroke-width="1.6" opacity="0.75"/>`
        }
      ]
    });
  }

  function buildBeNaSideSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae1ca', skinM:'#efc09a', skinD:'#dba074', skinStr:'#b57650',
      blush:'#ef9a89',
      hairL:'#5c4a3e', hairM:'#42342b', hairD:'#2b211b', hairStr:'#231914',
      bowL:'#eb5e55', bowD:'#cf3f38', bowStr:'#8f241e',
      scarfL:'#e03e4f', scarfD:'#bd2838', scarfHi:'#ed5866', scarfStr:'#871925',
      blouseL:'#f4bfd0', blouseM:'#e69fb6', blouseD:'#cf7e99', blouseStr:'#9e546d',
      collarL:'#fffdf7', collarD:'#ebe4d4', collarStr:'#b5aa94',
      badgeB:'#4f83a8',
      eyeInk:'#221710', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#9e443d'
    };
    const S = makePoseSkin('bena', 'side', uid, skinMode, P, [100, 112, 86]);

    const neckSil      = 'M110,163 Q109,175 107,188 Q121,195 134,188 Q132,175 133,162 Z';
    const collarSil    = 'M93,182 C104,189 124,189 138,181 C143,185 144,193 135,198 C122,202 104,202 91,197 C85,192 87,186 93,182 Z';
    const scarfColSil  = 'M91,186 C106,193 128,193 141,185 L141,191 C128,199 106,199 91,192 Z';
    const scarfKnotSil = 'M72,194 L88,189 Q92,193 90,199 L79,227 L71,225 L80,200 L70,221 L64,218 Z';
    const bodySil      = 'M103,185 C91,188 83,198 81,214 C79,236 80,260 82,288 L158,288 C160,254 159,224 151,206 C145,193 137,187 130,185 Q118,192 103,185 Z';

    const farUpperSil  = 'M112,204 C104,207 101,219 102,246 L118,246 C119,224 119,207 112,204 Z';
    const farForeSil   = 'M102,241 L118,241 L117,270 Q110,273 103,270 Z';
    const farHandSil   = 'M103,268 Q110,271 116,268 C118,274 117,280 112,284 C106,285 101,283 100,277 Z';

    const nearUpperSil = 'M121,206 C110,209 108,223 109,248 L128,248 C129,226 128,209 121,206 Z';
    const nearForeSil  = 'M109,242 L128,242 L126,271 Q118,274 109,270 Z';
    const nearHandSil  = 'M110,268 Q118,271 125,268 C128,274 127,280 121,284 C114,286 108,283 107,277 Z';

    const hairBackSil  = 'M76,96 C78,63 98,48.5 130,48.5 C162,49 181,74 178,115 C174,136 160,147 143,149 L132,134 Z';
    const pigtailSil   = 'M172,96 C191,95 205,106 204,123 C203,134 195,141 183,140 C179,127 178,115 172,106 Z';
    const bowSil       = 'M173,99 C178,93 184,93 186,100 L181,107 L190,109 C192,114 189,118 181,118 L174,112 Z';
    const earRSil      = 'M136,116 C146,113.5 151,119 149,128 C147.5,135 141,139 134,135.5 Z';
    const headSil      = 'M83,105 C83,81 98,69 126,69 C153,69 170,84 170,109 C170,131 158,149 142,159.5 C129,166.5 113,168.5 98,167.5 C91.5,167 88.5,163 88,157.5 C85.5,154.5 84.5,151 85.5,148 C83.5,145.5 83.5,142.8 84.5,140.8 C79.2,140.1 74.5,138.5 74.5,136.2 C74.5,133.5 79,127.4 83,121.3 C82.5,115 82.5,109.5 83,105 Z';
    const hairFrontSil = 'M75,112 C75,75 96,51 130,51 C161,51 179,76 176,110 C167,96 155,89 143,91 C136,92 133,102 133,121 L127,118 C121,98 112,89 98,91 C88,93 81,101 75,112 Z';

    const bodyInner = `
      <path d="${bodySil}" fill="${P.blouseL}" stroke="${P.blouseStr}" stroke-width="2.1"/>
      <path d="M134,187 C148,197 156,222 158,288 L141,288 C140,240 137,208 131,187 Z" fill="${P.blouseM}" stroke="none"/>
      <path d="M145,198 C156,214 159,246 158,288 L150,288 C150,248 148,218 142,198 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
      <path d="M84,210 L85,288" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.68"/>
      <path d="${ovalPath(84, 246, 2.1, 2.7, 0, 0)}" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.3"/>
      <path d="${ovalPath(84, 269, 2.1, 2.7, 0, 0)}" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.3"/>
      <path d="M87,226 L104,226 L104,237 L87,237 Z" fill="${P.collarL}" stroke="${P.blouseStr}" stroke-width="1.4"/>
      <path d="M87,226 L104,226 L104,229.5 L87,229.5 Z" fill="${P.badgeB}" stroke="none"/>
      <path d="M90,233 L101,233" fill="none" stroke="${P.badgeB}" stroke-width="1.4" opacity="0.8"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,164 Q120,170 133,163 L133,172 Q120,178 107,174 Z" ${S.neckShade} stroke="none"/>
      <path d="${collarSil}" fill="${P.collarL}" stroke="${P.collarStr}" stroke-width="1.7"/>
      <path d="${scarfColSil}" fill="${P.scarfD}" stroke="${P.scarfStr}" stroke-width="1.5"/>
      <path d="${scarfKnotSil}" fill="${P.scarfL}" stroke="${P.scarfStr}" stroke-width="1.6"/>
      <path d="M84,191 Q89,190 91,195 Q89,200 84,199 Q81,195 84,191 Z" fill="${P.scarfHi}" stroke="${P.scarfStr}" stroke-width="1.5"/>
    `;

    const headInner = `
      <path d="${hairBackSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M104,115 C99,94 108,62 135,56 C162,62 175,92 171,124 C166,138 155,144 143,145 L104,115 Z" fill="${P.hairD}" stroke="none"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M135,81 C154,92 162,114 157,136 C152,149 138,158 119,163 C133,153 142,140 145,122 C147,104 142,90 135,81 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M79.3,138.1 Q82.4,139.9 85,138" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.55"/>
      <path d="M120,159 C127,155 132,150 135,144" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.34"/>
      ${S.blushPath(100, 136.5, 9.5, 6.2, -3, 0.48)}

      <g class="x-neutral"><path d="M85,101 C89,95 97,95 102,100 C100,103.5 96,103.5 92,103.5 C88,103.5 86,103.5 85,101 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/></g>
      <g class="x-happy"><path d="M85,97 C89,90 97,91 102,96 C100,99.5 96,99.5 92,99.5 C88,99.5 86,99.5 85,97 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/></g>
      <g class="x-annoy"><path d="M86,98 L103,105 L101,109 L85,102 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.4"/></g>

      <g class="x-neutral eye-grp">
        <path d="${ovalPath(95, 117.5, 3.1, 5.0, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M92.5,114.5 L87.5,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M88.5,118.5 Q95,109 101.5,118.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.7"/>
        <path d="M90,115.5 L86.5,112" fill="none" stroke="${P.eyeInk}" stroke-width="1.8"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(95, 119, 3.0, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M88,110.5 L102,115 L102,118 L88,114 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M88.5,113 L102,117" fill="none" stroke="${P.eyeCrease}" stroke-width="2.3"/>
      </g>

      <g class="x-neutral"><path d="M85.5,148 Q91,151.5 96.5,148" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M85.5,146 C90.5,150 96,150 99,145.5 C98,154 94,157.5 89.5,155.5 C86.8,153 85.5,149 85.5,146 Z" fill="#d96759" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M87,147 Q92,149.5 97,146.5 L96,150 Q91.5,151.5 88,150 Z" fill="#fffdf7" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M85.5,152.5 Q91,147.5 96.5,152" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="M75,112 C75,70 97,48.5 130,48.5 C162,49 181,74 178,115 C174,136 160,147 143,149 C136,136 134,124 133,112 L128,118 C122,102 113,89 98,91 C88,93 81,101 75,112 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M144,90 C156,89 167,95 176,108 L178,115 C174,136 160,147 143,149 L136,137 C135,119 137,95 144,90 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M77,104 C80,73 99,50 131,49.5 C157,50 173,70 173,97 C163,83 148,76 130,82 C114,88 94,91 77,104 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M100,68 C122,60 146,62 161,74 M85,82 Q100,79 114,86 M151,105 C159,117 158,131 151,142" fill="none" stroke="${P.hairStr}" stroke-width="1.5" opacity="0.72"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M139,121 C143,123.5 143,128 140.5,131" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'bena',
      pose: 'side',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 280 280',
      rootTransform: 'matrix(0.9, 0, 0, 0.9, 51.6, 28)',
      outerStrokeWidth: 5.15,
      parts: [
        {
          key: 'fararm',
          upperJoint: { x: 112, y: 210, cls: 'rk-sd-far' },
          foreJoint: { x: 111, y: 244, cls: 'rk-sd-forefar' },
          foreBeforeUpper: true,
          upperOuterPaths: [farUpperSil],
          foreOuterPaths: [farForeSil, farHandSil],
          upperInner: `<path d="${farUpperSil}" fill="${P.blouseD}" stroke="${P.blouseStr}" stroke-width="2"/>`,
          foreInner: `
            <path d="${farHandSil}" fill="${P.skinD}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="${farForeSil}" fill="${P.blouseD}" stroke="${P.blouseStr}" stroke-width="2"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, bodySil, collarSil, scarfColSil, scarfKnotSil],
          innerMarkup: bodyInner
        },
        {
          key: 'sway',
          joint: { x: 172, y: 106, cls: 'rk-sd-sway' },
          outerPaths: [pigtailSil, bowSil],
          innerMarkup: `
            <path d="${pigtailSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2"/>
            <path d="M181,103 C192,109 197,122 191,135" fill="none" stroke="${P.hairL}" stroke-width="1.6" opacity="0.72"/>
            <path d="${bowSil}" fill="${P.bowL}" stroke="${P.bowStr}" stroke-width="1.7"/>
            <path d="M178,101 L175,106 M179,111 L186,114" fill="none" stroke="${P.bowStr}" stroke-width="1.3"/>
            <path d="${ovalPath(175, 107, 2.8, 2.8, 0, 0)}" fill="${P.bowD}" stroke="${P.bowStr}" stroke-width="1.3"/>`
        },
        {
          key: 'head',
          joint: { x: 122, y: 164, cls: 'rk-sd-head' },
          outerPaths: [hairBackSil, earRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        },
        {
          key: 'neararm',
          upperJoint: { x: 119, y: 212, cls: 'rk-sd-arm' },
          foreJoint: { x: 118, y: 245, cls: 'rk-sd-fore' },
          foreBeforeUpper: true,
          upperOuterPaths: [nearUpperSil],
          foreOuterPaths: [nearForeSil, nearHandSil],
          upperInner: `
            <path d="${nearUpperSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M122,208 C126,220 127,234 126,247 L119,247 C120,234 120,220 118,208 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
            <path d="M111,243 Q118,247 126,243" fill="none" stroke="${P.blouseStr}" stroke-width="1.5" opacity="0.7"/>`,
          foreInner: `
            <path d="${nearHandSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M114,274 C115.5,277.3 115.5,280.2 114,282.7 M120,274 C121.5,277.3 121.7,280.2 120.5,282.7" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${nearForeSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M110,264 Q118,268 126,264" fill="none" stroke="${P.blouseStr}" stroke-width="1.6"/>`
        }
      ]
    });
  }

  function buildCoMaiSideSVG(uid, skinMode = 'flat'){
    const P = {
      skinL:'#fae6d1', skinM:'#f0cca8', skinD:'#dfa879', skinStr:'#b3744e',
      blush:'#ec9682',
      hairL:'#57463b', hairM:'#3b2f28', hairD:'#251c17', hairStr:'#1d1511',
      tieL:'#ed6752', tieD:'#cf4734', tieStr:'#8a2618',
      clipL:'#7cc3a4', clipHi:'#bbead6', clipStr:'#3b7a60',
      earGold:'#f2c94c', earGoldStr:'#916c17', earCoral:'#ef8a6f', earCoralStr:'#9c452f',
      blouseL:'#f7b8a0', blouseM:'#ea9a7e', blouseD:'#d47f63', blouseStr:'#9c5038',
      apronL:'#ebb368', apronM:'#d99844', apronD:'#bf7e2d', apronStr:'#875313',
      wood:'#8a5624', woodStr:'#573311', metal:'#cfd6db', metalStr:'#68727a',
      eyeInk:'#211611', eyeCrease:'#54311e', browStr:'#2e1f16', mouthStr:'#a1483f', veinStr:'#d9634f'
    };
    const S = makePoseSkin('comai', 'side', uid, skinMode, P, [98, 100, 88]);

    const rotPt = (x, y, deg, cx, cy) => {
      const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      return [+(cx + (x - cx)*c - (y - cy)*s).toFixed(1), +(cy + (x - cx)*s + (y - cy)*c).toFixed(1)];
    };
    const [cp1, cp2, cp3, cp4] = [[88,50],[104,50],[104,54.8],[88,54.8]].map(([x,y]) => rotPt(x, y, -22, 96, 52.4));
    const hairClipPath = `M${cp1[0]},${cp1[1]} L${cp2[0]},${cp2[1]} L${cp3[0]},${cp3[1]} L${cp4[0]},${cp4[1]} Z`;
    const [cdx, cdy] = rotPt(92, 51.8, -22, 96, 52.4);

    const neckSil       = 'M109,152 Q108,167 106,184 Q120,192 134,184 Q132,167 133,151 Z';
    const backBowSil    = 'M158,240 C164,234 171,236 169,243 C171,250 164,253 158,247 L155,244 Z';
    const apronBibSil   = 'M100,177 Q90,188 86,200 L77,200 C74,226 75,245 78,255 C90,257 101,254 104,248 L104,200 Q98,187 105,177 Z';
    const bodySil       = 'M103,176 C89,179 81,191 78,208 C75,230 76,262 78,300 L162,300 C164,262 162,226 154,202 C148,187 140,179 131,176 Q117,188 103,176 Z';

    const farUpperSil   = 'M113,196 C104,200 101,216 102,244 L120,244 C121,220 120,200 113,196 Z';
    const farForeSil    = 'M102,238 L120,238 L119,270 Q111,274 102,269 Z';
    const farHandSil    = 'M103,267 Q111,272 119,266 C121,274 119,281 113,285 C106,287 100,283 100,275 Z';

    const nearUpperSil  = 'M121,197 C110,201 108,219 109,246 L129,246 C130,222 128,201 121,197 Z';
    const nearForeSil   = 'M109,240 L129,240 L127,270 Q118,274 109,270 Z';
    const nearHandSil   = 'M110,267 Q118,272 126,266 C129,274 126,282 119,286 C112,288 106,283 107,275 Z';

    const ponytailSil   = 'M175,100 C198,104 210,126 203,155 C199,173 188,186 174,192 C177,175 176,158 171,143 C167,129 167,112 175,100 Z';
    const ponyTieSil    = 'M171,100 C176,93 187,96 189,104 C187,111 175,110 171,100 Z';
    const hairBackSil   = 'M75,94 C77,57 98,31 132,30.5 C164,32 181,64 178,109 C173,130 159,142 141,145 L132,127 Z';
    const earRSil       = 'M139,97 Q153,94 151,109 Q149,122 136,119 Z';
    const earStudRSil   = ovalPath(143, 121, 2.1, 2.1, 0, 0);
    const earStemRSil   = 'M141.9,121 L144.1,121 L144.1,126.5 L141.9,126.5 Z';
    const earCoralRSil  = ovalPath(143, 128, 2.9, 2.9, 0, 0);
    const headSil       = 'M80,95 C80,68 97,54.5 126,54.5 C153,54.5 170,70 170,97 C170,122 158,141 142,151 C129,158.5 112,161.5 95,160.5 C88.5,160 85.5,156.5 86,151 C83.5,148 82.8,144.5 84,141.5 C81.8,139 81.8,135.8 82.5,133.8 C77.2,133.1 72.5,131.1 72.5,128.8 C72.5,125.5 77,118.6 80.5,111.5 C80,105 80,99.5 80,95 Z';
    const hairFrontSil  = 'M75,98 C74,64 95,32 132,30.5 C164,32 180,62 176,99 C167,82 156,74 144,76 C136,78 132,90 133,112 L127,108 C120,85 110,74 97,76 C87,78 80,86 75,98 Z';

    const bodyInner = `
      <path d="${bodySil}" fill="${P.blouseL}" stroke="${P.blouseStr}" stroke-width="2.1"/>
      <path d="M134,179 C149,190 158,218 162,300 L141,300 C140,248 137,208 130,179 Z" fill="${P.blouseM}" stroke="none"/>
      <path d="M146,192 C158,210 162,248 162,300 L152,300 C152,252 149,218 143,192 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>
      <path d="M84,210 C82,238 82,268 83,298" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.58"/>

      <path d="${neckSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="2"/>
      <path d="M107,156 Q120,162 133,154 L133,164 Q120,170 107,166 Z" ${S.neckShade} stroke="none"/>
      <path d="M98,176 Q116,188 134,176 L136,183 Q116,195 96,183 Z" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="1.5"/>

      <path d="${backBowSil}" fill="${P.apronM}" stroke="${P.apronStr}" stroke-width="1.6"/>
      <path d="M161,243 L168,240 M161,246 L167,250" fill="none" stroke="${P.apronStr}" stroke-width="1.2"/>
      <path d="M104,239 L160,239 L160,247 L104,247 Z" fill="${P.apronM}" stroke="${P.apronStr}" stroke-width="1.5"/>
      <path d="M86,200 Q90,187 96,177 L103,177 Q98,187 95,200 Z" fill="${P.apronM}" stroke="${P.apronStr}" stroke-width="1.6"/>
      <path d="M77,200 Q92,194 104,200 L104,249 Q91,257 78,255 Q74,230 77,200 Z" fill="${P.apronL}" stroke="${P.apronStr}" stroke-width="1.9"/>
      <path d="M95,200 L104,200 L104,249 Q98,254 93,255 Q96,230 95,200 Z" fill="${P.apronM}" stroke="none"/>
      <path d="M79,203 Q91,199 102,203" fill="none" stroke="${P.apronStr}" stroke-width="1.2" opacity="0.65"/>
      <path d="${ovalPath(91, 202, 2.5, 2.5, 0, 0)}" fill="${P.wood}" stroke="${P.woodStr}" stroke-width="1.2"/>
      <path d="M87,225 L92,209 Q94,204 90,203 L88,207 L83,224 Z" fill="${P.metal}" stroke="${P.metalStr}" stroke-width="1.4"/>
      <path d="M79,223 L103,223 L103,241 Q91,246 79,241 Z" fill="${P.apronD}" fill-opacity="0.45" stroke="${P.apronStr}" stroke-width="1.5"/>
      <path d="M79,227 L103,227" fill="none" stroke="${P.apronStr}" stroke-width="1.1" opacity="0.72"/>
    `;

    const headInner = `
      <path d="${hairBackSil}" fill="${P.hairD}" stroke="${P.hairStr}" stroke-width="2.1"/>

      <path d="${headSil}" fill="${S.faceFill}" stroke="${P.skinStr}" stroke-width="2.1"/>
      ${S.flatOnly(`<path d="M136,64 C155,75 164,97 160,122 C155,139 140,149 120,155 C134,145 143,132 146,114 C149,94 144,77 136,64 Z" fill="${P.skinM}" stroke="none"/>`)}
      <path d="M77.3,130.7 Q80.4,132.5 83.5,130.6" fill="none" stroke="${P.skinStr}" stroke-width="1.3" opacity="0.55"/>
      <path d="M118,153 C125,148 130,143 133,136" fill="none" stroke="${P.skinStr}" stroke-width="1.2" opacity="0.36"/>
      ${S.blushPath(99, 131.5, 10.5, 6.8, -3, 0.48)}

      <g class="x-neutral"><path d="M84,88 Q92,76 101,88 Q99,91 92,84 Q86,85 84,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/></g>
      <g class="x-happy"><path d="M84,84 Q92,72 101,84 Q99,87 92,80 Q86,81 84,84 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/></g>
      <g class="x-annoy">
        <path d="M84,84 L102,91 L100,95 L83,88 Z" fill="${P.hairM}" stroke="${P.browStr}" stroke-width="1.2"/>
        <path d="M107,89 L110,83 L113,89 M115,91 L118,85" fill="none" stroke="${P.veinStr}" stroke-width="1.8"/>
      </g>

      <g class="x-neutral eye-grp">
        <path d="M88,107 Q94,98 100,107" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
        <path d="M89,104 L85,100" fill="none" stroke="${P.eyeInk}" stroke-width="1.9"/>
      </g>
      <g class="x-happy eye-grp">
        <path d="M90,101.5 L98,106 L90,110.5" fill="none" stroke="${P.eyeInk}" stroke-width="2.6"/>
      </g>
      <g class="x-annoy eye-grp">
        <path d="${ovalPath(94, 107.5, 3.0, 4.4, 0, 0)}" fill="${P.eyeInk}" stroke="none"/>
        <path d="M87,98.5 L101,103.5 L101,106.5 L87,102 Z" fill="${S.lidFill}" stroke="none"/>
        <path d="M87.5,101 L101,105.5" fill="none" stroke="${P.eyeCrease}" stroke-width="2.2"/>
      </g>

      <g class="x-neutral"><path d="M84,141.5 Q89.5,145 95,141" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>
      <g class="x-happy">
        <path d="M83.5,139.5 C88.5,143.5 94,143.5 97,139 C96,148 91.5,151.5 87,149.5 C84.5,147 83.5,143 83.5,139.5 Z" fill="#ce6b5e" stroke="${P.mouthStr}" stroke-width="1.8"/>
        <path d="M85,140.5 Q90,143 95,140 L94,143.5 Q89.5,145 86,143.5 Z" fill="#fffdf6" stroke="none"/>
      </g>
      <g class="x-annoy"><path d="M84,146 Q89.5,141 95,145.5" fill="none" stroke="${P.mouthStr}" stroke-width="2.2"/></g>

      <path d="M75,98 C74,60 97,31 132,30.5 C164,32 181,64 178,109 C173,130 159,142 141,145 C137,129 135,113 133,104 L127,110 C121,90 110,74 97,76 C87,78 80,86 75,98 Z" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
      <path d="M144,76 C157,75 170,84 177,102 C174,128 159,142 141,145 L136,125 C135,106 136,82 144,76 Z" fill="${P.hairD}" stroke="none"/>
      <path d="M77,90 C79,60 101,32 132,31 C159,32 174,54 173,84 C163,67 151,60 136,64 C122,68 110,75 97,75 C87,75 81,82 77,90 Z" fill="${P.hairL}" stroke="none"/>
      <path d="M104,48 C124,39 148,40 162,54 M124,62 C136,56 153,58 164,68 M153,93 C160,109 159,125 151,137" fill="none" stroke="#857466" stroke-width="1.5" opacity="0.68"/>
      <path d="${hairClipPath}" fill="${P.clipL}" stroke="${P.clipStr}" stroke-width="1.5"/>
      <path d="${ovalPath(cdx, cdy, 1.0, 1.0, 0, 0)}" fill="${P.clipHi}" stroke="none"/>

      <path d="${earRSil}" fill="${S.partFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
      <path d="M142,103 C145.5,106 145.5,111 143,115" fill="none" stroke="${P.skinStr}" stroke-width="1.4"/>
      <path d="${earStemRSil}" fill="${P.earGoldStr}" stroke="${P.earGoldStr}" stroke-width="0.9"/>
      <path d="${earStudRSil}" fill="${P.earGold}" stroke="${P.earGoldStr}" stroke-width="1.2"/>
      <path d="${earCoralRSil}" fill="${P.earCoral}" stroke="${P.earCoralStr}" stroke-width="1.3"/>
    `;

    return wrapPoseTwoLayerSVG({
      id: 'comai',
      pose: 'side',
      uid,
      skinMode,
      extraDefs: S.defs,
      viewBox: '0 0 200 280',
      rootTransform: 'matrix(0.94, 0, 0, 0.95, 7.2, 14)',
      outerStrokeWidth: 4.92,
      overflowVisible: true,
      parts: [
        {
          key: 'fararm',
          upperJoint: { x: 112, y: 201, cls: 'rk-sd-far' },
          foreJoint: { x: 111, y: 242, cls: 'rk-sd-forefar' },
          foreBeforeUpper: true,
          upperOuterPaths: [farUpperSil],
          foreOuterPaths: [farForeSil, farHandSil],
          upperInner: `<path d="${farUpperSil}" fill="${P.blouseD}" stroke="${P.blouseStr}" stroke-width="2"/>`,
          foreInner: `
            <path d="${farHandSil}" fill="${P.skinD}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="${farForeSil}" fill="${P.blouseD}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M102,256 Q111,261 120,256" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.72"/>`
        },
        {
          key: 'body',
          outerPaths: [neckSil, backBowSil, bodySil, apronBibSil],
          innerMarkup: bodyInner
        },
        {
          key: 'sway',
          joint: { x: 175, y: 102, cls: 'rk-sd-sway' },
          outerPaths: [ponytailSil, ponyTieSil],
          innerMarkup: `
            <path d="${ponytailSil}" fill="${P.hairM}" stroke="${P.hairStr}" stroke-width="2.1"/>
            <path d="M183,107 C194,115 199,132 194,153 C191,166 183,179 175,187 C181,169 183,150 179,133 C177,122 178,113 183,107 Z" fill="${P.hairD}" stroke="none"/>
            <path d="M183,116 C191,132 191,154 182,175" fill="none" stroke="${P.hairL}" stroke-width="1.6" opacity="0.72"/>
            <path d="${ponyTieSil}" fill="${P.tieL}" stroke="${P.tieStr}" stroke-width="1.8"/>
            <path d="M174,101 Q180,104 185,102" fill="none" stroke="${P.tieStr}" stroke-width="1.2"/>`
        },
        {
          key: 'head',
          joint: { x: 122, y: 158, cls: 'rk-sd-head' },
          outerPaths: [hairBackSil, earRSil, earStudRSil, earStemRSil, earCoralRSil, headSil, hairFrontSil],
          innerMarkup: headInner
        },
        {
          key: 'neararm',
          upperJoint: { x: 119, y: 202, cls: 'rk-sd-arm' },
          foreJoint: { x: 119, y: 243, cls: 'rk-sd-fore' },
          foreBeforeUpper: true,
          upperOuterPaths: [nearUpperSil],
          foreOuterPaths: [nearForeSil, nearHandSil],
          upperInner: `
            <path d="${nearUpperSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M122,200 C126,214 127,230 126,245 L119,245 C120,230 120,214 118,200 Z" fill="${P.blouseD}" fill-opacity="0.58" stroke="none"/>`,
          foreInner: `
            <path d="${nearHandSil}" fill="${S.handFill}" stroke="${P.skinStr}" stroke-width="1.9"/>
            <path d="M112,268 Q115,275 112,281 M120,268 Q123,275 120,281" fill="none" stroke="${P.skinStr}" stroke-width="1.3"/>
            <path d="${nearForeSil}" fill="${P.blouseM}" stroke="${P.blouseStr}" stroke-width="2"/>
            <path d="M109,256 Q118,261 128,256 M109,262 Q118,267 127,262" fill="none" stroke="${P.blouseStr}" stroke-width="1.4" opacity="0.72"/>`
        }
      ]
    });
  }

  const REWORK_CUST_IDS = ['batu', 'chuba', 'bena', 'anhminh', 'colan', 'ongsau', 'banti', 'chihoa', 'thaynam', 'comai'];
  const REWORK_CUST_FRONT = [
    buildBaTuSVG, buildChuBaSVG, buildBeNaSVG, buildAnhMinhSVG, buildCoLanSVG,
    buildOngSauSVG, buildBanTiSVG, buildChiHoaSVG, buildThayNamSVG, buildCoMaiSVG
  ];
  const REWORK_CUST_TURN = [
    buildBaTuTurnSVG, buildChuBaTurnSVG, buildBeNaTurnSVG, buildAnhMinhTurnSVG, buildCoLanTurnSVG,
    buildOngSauTurnSVG, buildBanTiTurnSVG, buildChiHoaTurnSVG, buildThayNamTurnSVG, buildCoMaiTurnSVG
  ];
  // Chỉ 4 khách có Side Profile 90°: Bà Tư (0), Chú Ba (1), Bé Na (2), Cô Mai (9)
  const REWORK_CUST_SIDE = {
    0: buildBaTuSideSVG,
    1: buildChuBaSideSVG,
    2: buildBeNaSideSVG,
    9: buildCoMaiSideSVG
  };
  let _rkUid = 0;
  const nextUid = () => 'g' + (++_rkUid);
  const withExp = (svg, exp) => svg.replace('data-exp="neutral"', 'data-exp="' + (exp || 'neutral') + '"');

  window.HD_HEADS = ["60 8 160 160","82 18 156 156","82 22 156 156","80 36 160 160","44 22 152 152","44 22 152 152","44 22 152 152","44 22 152 152","42 6 156 156","44 22 152 152","44 22 152 152"];
  window.profSkinFor = function(){ return 0; };
  window.REWORK_CUST_IDS = REWORK_CUST_IDS;
  window.hasReworkSide = function(i){ return !!REWORK_CUST_SIDE[i]; };
  window.custSVG = function(i, exp){
    const fn = REWORK_CUST_FRONT[i];
    return fn ? withExp(fn(nextUid(), 'grad'), exp) : '';
  };
  window.custTurnSVG = function(i, exp){
    const fn = REWORK_CUST_TURN[i];
    return fn ? withExp(fn(nextUid(), 'grad'), exp) : '';
  };
  window.custSideSVG = function(i, exp){
    const fn = REWORK_CUST_SIDE[i];
    return fn ? withExp(fn(nextUid(), 'grad'), exp) : '';
  };
  window.custHead = function(i){
    const fn = REWORK_CUST_FRONT[i];
    if(!fn) return '';
    return fn(nextUid(), 'grad')
      .replace(' overflow="visible"', '')
      .replace('<svg ', '<svg style="overflow:hidden" ')
      .replace(/viewBox="[^"]+"/, 'viewBox="' + HD_HEADS[i + 1] + '"');
  };
  // Giáo sư Hoffmann chỉ dùng cho bài giảng / tham quan / thẻ phản ứng — không bao giờ làm khách hàng
  window.profSVG = function(exp){
    return withExp(buildHoffmannSVG(nextUid(), 'grad'), exp);
  };
})();
