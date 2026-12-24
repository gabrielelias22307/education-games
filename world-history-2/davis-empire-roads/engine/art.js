/* Davis Unit 4 slice · placeholder art drawn in code.
   Each drawing here stands in for a picture slot until the ChatGPT picture is dropped into assets/.
   G.sprite() uses the picture when it exists and the code drawing when it does not. */
(function () {
  const G = window.G;

  // Draw a picture slot anchored at its bottom centre (x, y = feet). w/h = size on screen.
  G.sprite = function (c, slot, x, y, w, h, fallback, flip) {
    const im = G.img(slot);
    if (im) { // keep the picture's shape: fit its trimmed height to h
      const t = G.trim(im), dw = h * t.w / t.h;
      if (!(G.drawNpcMotion && G.drawNpcMotion(c,slot,im,t,dw,h,x,y,flip))) {
        c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
        c.drawImage(im, t.x, t.y, t.w, t.h, -dw / 2, -h, dw, h); c.restore();
      }
    } else {
      c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); fallback(c); c.restore();
    }
    G.slotLabel(c, slot, x, y - h - 8);
  };

  // find the non-transparent part of a sprite once, so empty margins from ChatGPT don't shrink it.
  // (Browsers block this for files opened straight from disk; then the whole picture is used.)
  const trims = new Map();
  G.trim = function (im) {
    if (trims.has(im)) return trims.get(im);
    let r = { x: 0, y: 0, w: im.width, h: im.height };
    const bounds = G.ASSET_BOUNDS && G.ASSET_BOUNDS[im.slot || im.src.split('/').pop()];
    if (bounds && bounds.width === im.width && bounds.height === im.height && bounds.trim) { trims.set(im, bounds.trim); return bounds.trim; }
    try {
      const k = document.createElement('canvas'), W = k.width = Math.min(256, im.width), H = k.height = Math.round(W * im.height / im.width);
      const kc = k.getContext('2d'); kc.drawImage(im, 0, 0, W, H);
      const d = kc.getImageData(0, 0, W, H).data;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0 && y1 > y0) { const s = im.width / W; r = { x: x0 * s, y: y0 * s, w: (x1 - x0 + 1) * s, h: (y1 - y0 + 1) * s }; }
    } catch (e) { }
    trims.set(im, r); return r;
  };
  G.drawSheet = function (c, slot, count, frame, x, y, height) {
    const im = G.img(slot); if (!im) return;
    const sw = im.width / count, bounds = G.ASSET_BOUNDS && G.ASSET_BOUNDS[slot];
    const r = bounds && bounds.width === im.width && bounds.height === im.height && bounds.cell || {x:0,y:0,w:sw,h:im.height};
    const width = height * r.w / r.h;
    c.drawImage(im, frame * sw + r.x, r.y, r.w, r.h, x - width / 2, y - height, width, height);
    G.slotLabel(c,slot,x,y-height-8);
  };
  const shade = (c, x, y, rx, ry) => { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  G.rr = rr;

  /* ---------- top-down (cozy map) people: chibi, about 34 x 48 ---------- */
  // pal: {skin, hair, top, bottom, extra}
  G.chibi = function (c, pal, dir, step, opts) {
    opts = opts || {};
    const bob = step ? Math.abs(Math.sin(step * 9)) * 2 : 0;
    shade(c, 0, 0, 13, 5);
    c.save(); c.translate(0, -bob);
    // legs
    const sw = step ? Math.sin(step * 9) * 3 : 0;
    c.fillStyle = pal.bottom; c.fillRect(-8, -16 + sw * 0, 6, 14 + sw); c.fillRect(2, -16, 6, 14 - sw);
    c.fillStyle = '#2a1d10'; c.fillRect(-8, -3 + sw, 6, 3); c.fillRect(2, -3 - sw, 6, 3);
    // body
    c.fillStyle = pal.top; rr(c, -11, -32, 22, 19, 5); c.fill();
    if (opts.robe) { c.fillStyle = pal.top; c.beginPath(); c.moveTo(-12, -30); c.lineTo(12, -30); c.lineTo(14, -2); c.lineTo(-14, -2); c.fill(); }
    if (pal.extra) { c.fillStyle = pal.extra; c.fillRect(-11, -24, 22, 4); }
    // arms
    c.fillStyle = pal.top; c.fillRect(-14, -30, 4, 13); c.fillRect(10, -30, 4, 13);
    c.fillStyle = pal.skin; c.fillRect(-14, -18, 4, 4); c.fillRect(10, -18, 4, 4);
    // head
    c.fillStyle = pal.skin; c.beginPath(); c.arc(0, -42, 12, 0, 7); c.fill();
    c.fillStyle = pal.hair;
    if (dir === 'up') { c.beginPath(); c.arc(0, -43, 12.5, 0, 7); c.fill(); }
    else { c.beginPath(); c.arc(0, -46, 12, Math.PI, 0); c.fill(); if (opts.scarf) { c.fillStyle = opts.scarf; c.beginPath(); c.arc(0, -44, 13.5, Math.PI * .95, Math.PI * 2.05); c.lineTo(13, -30); c.lineTo(-13, -30); c.fill(); } }
    if (opts.turban) { c.fillStyle = opts.turban; c.beginPath(); c.ellipse(0, -51, 13, 7, 0, 0, 7); c.fill(); }
    if (opts.cap) { c.fillStyle = opts.cap; c.fillRect(-12, -56, 24, 7); c.fillRect(dir === 'left' ? -18 : -6, -50, 24, 3); }
    if (dir !== 'up') {
      c.fillStyle = '#1b1208';
      const ex = dir === 'left' ? -4 : dir === 'right' ? 4 : 0;
      if (dir !== 'right') c.fillRect(-6 + ex, -43, 3, 4);
      if (dir !== 'left') c.fillRect(3 + ex, -43, 3, 4);
    }
    if (opts.bag) { c.fillStyle = '#7b4a22'; rr(c, dir === 'left' ? 6 : -16, -28, 10, 12, 2); c.fill(); }
    c.restore();
  };
  G.PAL = {
    davis: { skin: '#7a4a2c', hair: '#1c120a', top: '#e0662a', bottom: '#33507a' },
    teacher: { skin: '#f0c08c', hair: '#4a3222', top: '#c9a26b', bottom: '#4e382a' },
    classmate: { skin: '#c48a5f', hair: '#2a1a0e', top: '#7a4fb0', bottom: '#2d3b55' },
    weaver: { skin: '#a86a43', hair: '#d8d2c8', top: '#c23b54', bottom: '#c23b54', extra: '#e6b532' },
    kid: { skin: '#9a6440', hair: '#1c120a', top: '#f2e6c4', bottom: '#6d5a3a' },
    guard: { skin: '#9a6440', hair: '#1c120a', top: '#2f3f6b', bottom: '#2f3f6b', extra: '#d8b341' }
  };

  /* ---------- enemies (top-down) ---------- */
  G.drawFoe = function (c, type, t, hurt) {
    if (type === 'soot') {
      shade(c, 0, 0, 12, 4);
      const y = -22 + Math.sin(t * 4) * 4;
      c.fillStyle = hurt ? '#fff' : '#2b2b30';
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + t * 2; c.beginPath(); c.arc(Math.cos(a) * 9, y + Math.sin(a) * 6, 9, 0, 7); c.fill(); }
      c.beginPath(); c.arc(0, y, 12, 0, 7); c.fill();
      c.fillStyle = '#ffcf4a'; c.fillRect(-6, y - 3, 4, 4); c.fillRect(3, y - 3, 4, 4);
      c.fillStyle = '#ff7b3a'; c.fillRect(-4, y + 5, 8, 2);
    } else if (type === 'leech') {
      shade(c, 0, 0, 10, 3);
      const st = Math.sin(t * 6);
      c.save(); c.translate(0, -4);
      c.fillStyle = hurt ? '#fff' : '#3a3a2a'; c.beginPath(); c.ellipse(0, -6 - st * 3, 6 - st, 12 + st * 3, 0, 0, 7); c.fill();
      c.fillStyle = '#6a7a3a'; c.fillRect(-1, -16 - st * 3, 2, 18);
      c.fillStyle = '#ffd94a'; c.fillRect(-3, -15 - st * 6, 2, 2); c.fillRect(1, -15 - st * 6, 2, 2);
      c.restore();
    } else if (type === 'rat') {
      shade(c, 0, 0, 12, 4);
      const sc = Math.abs(Math.sin(t * 10)) * 2;
      c.save(); c.translate(0, -sc);
      c.strokeStyle = '#c98a8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(-24, -4, -26, -16); c.stroke();
      c.fillStyle = hurt ? '#fff' : '#6b6258'; c.beginPath(); c.ellipse(0, -10, 13, 9, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(11, -14, 7, 6, 0, 0, 7); c.fill();
      c.fillStyle = '#e0a0a0'; c.beginPath(); c.arc(8, -21, 3.5, 0, 7); c.fill(); c.beginPath(); c.arc(14, -20, 3, 0, 7); c.fill();
      c.fillStyle = '#ff5050'; c.fillRect(13, -16, 2, 2);
      c.restore();
    } else { // monkey
      shade(c, 0, 0, 12, 4);
      const hop = Math.abs(Math.sin(t * 8)) * 3;
      c.save(); c.translate(0, -hop);
      c.strokeStyle = '#7a5130'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, -8); c.quadraticCurveTo(22, -10, 18, -26); c.stroke();
      c.fillStyle = hurt ? '#fff' : '#8a5d38'; rr(c, -10, -22, 20, 18, 7); c.fill();
      c.beginPath(); c.arc(0, -30, 10, 0, 7); c.fill();
      c.fillStyle = '#e8b98d'; c.beginPath(); c.ellipse(0, -28, 6, 5, 0, 0, 7); c.fill();
      c.fillStyle = '#1b1208'; c.fillRect(-4, -32, 2, 3); c.fillRect(2, -32, 2, 3);
      c.restore();
    }
  };

  /* ---------- side view people (landmark scenes, Timewalker style), height h ---------- */
  // pal: {skin, hair, top, bottom}; walk = phase (0 = standing)
  G.sidePerson = function (c, pal, h, walk, opts) {
    opts = opts || {};
    const s = h / 170;
    c.save(); c.scale(s, s);
    shade(c, 0, 0, 30, 7);
    const sw = walk ? Math.sin(walk) * 14 : 0;
    // legs
    c.strokeStyle = pal.bottom; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, -78); c.lineTo(-4 + sw, -8); c.stroke();
    c.beginPath(); c.moveTo(4, -78); c.lineTo(4 - sw, -8); c.stroke();
    c.fillStyle = '#2a1d10'; c.fillRect(-12 + sw, -10, 18, 8); c.fillRect(-4 - sw, -10, 18, 8);
    if (opts.robe) { c.fillStyle = pal.bottom; c.beginPath(); c.moveTo(-18, -90); c.lineTo(18, -90); c.lineTo(26, -6); c.lineTo(-26, -6); c.fill(); }
    // body
    c.fillStyle = pal.top; rr(c, -19, -128, 38, 56, 10); c.fill();
    if (opts.bag) { c.fillStyle = '#7b4a22'; rr(c, -30, -122, 14, 36, 4); c.fill(); }
    // arm
    c.strokeStyle = pal.top; c.lineWidth = 11;
    c.beginPath(); c.moveTo(0, -120); c.lineTo(8 - sw * .6, -82); c.stroke();
    c.fillStyle = pal.skin; c.beginPath(); c.arc(8 - sw * .6, -80, 6, 0, 7); c.fill();
    // head
    c.fillStyle = pal.skin; c.fillRect(-5, -140, 10, 14);
    c.beginPath(); c.ellipse(2, -152, 17, 19, 0, 0, 7); c.fill();
    c.fillStyle = pal.hair; c.beginPath(); c.ellipse(-1, -160, 17, 12, 0, Math.PI * .9, Math.PI * 2.1); c.fill();
    if (opts.turban) { c.fillStyle = opts.turban; c.beginPath(); c.ellipse(1, -166, 20, 12, 0, 0, 7); c.fill(); }
    if (opts.scarf) { c.fillStyle = opts.scarf; c.beginPath(); c.ellipse(-2, -158, 20, 18, 0, Math.PI * .8, Math.PI * 2.2); c.lineTo(-18, -125); c.fill(); }
    c.fillStyle = '#1b1208'; c.fillRect(10, -156, 4, 5);
    c.fillStyle = '#6b2a1a'; c.fillRect(9, -142, 7, 2);
    c.restore();
  };
  const SIDEPAL = {
    chai: [{ skin: '#a86a43', hair: '#1c120a', top: '#2f7a6b', bottom: '#e8dcc0' }, { scarf: '#e6b532', robe: true }],
    trader: [{ skin: '#9a6440', hair: '#1c120a', top: '#f2e6c4', bottom: '#f2e6c4' }, { turban: '#d2452f', robe: true }],
    merchant: [{ skin: '#b07a50', hair: '#2a1a0e', top: '#5a3d7a', bottom: '#e8dcc0' }, { turban: '#f2e6c4', robe: true }]
  };
  G.sideNpc = (c, who, h) => G.sidePerson(c, SIDEPAL[who][0], h, 0, SIDEPAL[who][1]);
  G.sideDavis = (c, h, walk) => G.sidePerson(c, G.PAL.davis, h, walk, { bag: true });

  G.sideMonkey = function (c, t, holding) {
    c.save(); const b = Math.sin(t * 3) * 2; c.translate(0, b);
    c.strokeStyle = '#7a5130'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, -10); c.quadraticCurveTo(40, 0, 34, 30); c.stroke();
    c.fillStyle = '#8a5d38'; rr(c, -16, -40, 32, 36, 12); c.fill();
    c.beginPath(); c.arc(0, -52, 16, 0, 7); c.fill();
    c.fillStyle = '#e8b98d'; c.beginPath(); c.ellipse(2, -49, 10, 8, 0, 0, 7); c.fill();
    c.fillStyle = '#1b1208'; c.fillRect(-4, -55, 3, 4); c.fillRect(5, -55, 3, 4);
    if (holding) { c.fillStyle = '#c99a3a'; rr(c, -22, -26, 14, 16, 3); c.fill(); c.strokeStyle = '#7a5a1a'; c.lineWidth = 2; c.stroke(); }
    c.restore();
  };

  /* ---------- talk-box faces ---------- */
  G.FACES = {
    Davis: 'face-davis.png', 'Ms. Coughlin': 'face-teacher.png', Sushila: 'face-weaver.png', Arjun: 'face-kid.png',
    'Mr. Singh': 'face-guard.png', 'Chai seller': 'face-chai.png', 'Cotton trader': 'face-trader.png', 'Cloth merchant': 'face-merchant.png',
    Jaylen: 'face-classmate.png', Terrarium: 'face-terrarium.png'
  };
  const FACEPAL = { Davis: ['davis', 0, { bag: 0 }], 'Ms. Coughlin': ['teacher'], Sushila: ['weaver', 0, { scarf: '#e6b532' }], Arjun: ['kid'],
    'Mr. Singh': ['guard', 0, { turban: '#2f3f6b' }], Jaylen: ['classmate'] };
  G.drawFace = function (k, who) {
    k.fillStyle = '#e8d6b0'; k.fillRect(0, 0, 96, 96);
    if (who === 'Terrarium') {
      k.fillStyle = '#bfe7d0'; k.fillRect(18, 30, 60, 50); k.fillStyle = '#5a3a1a'; k.fillRect(18, 62, 60, 18);
      k.fillStyle = '#3f9a4a'; k.beginPath(); k.ellipse(48, 52, 8, 14, 0, 0, 7); k.fill();
      k.strokeStyle = '#fff'; k.lineWidth = 2; k.strokeRect(18, 30, 60, 50);
    } else if (FACEPAL[who]) {
      const [p, , o] = FACEPAL[who]; k.save(); k.translate(48, 190); G.sidePerson(k, G.PAL[p], 190, 0, o || {}); k.restore();
    } else if (SIDEPAL[{ 'Chai seller': 'chai', 'Cotton trader': 'trader', 'Cloth merchant': 'merchant' }[who]]) {
      k.save(); k.translate(48, 190); G.sideNpc(k, { 'Chai seller': 'chai', 'Cotton trader': 'trader', 'Cloth merchant': 'merchant' }[who], 190); k.restore();
    }
    if (G.showSlots) { k.fillStyle = '#ffd94a'; k.fillRect(0, 80, 96, 16); k.fillStyle = '#2b2116'; k.font = '9px system-ui'; k.fillText(G.FACES[who] || '', 3, 91); }
  };
})();
