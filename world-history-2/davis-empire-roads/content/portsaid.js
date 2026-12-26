/* Davis Unit 4 · Port Said mini-game: steer a steamship down the Suez Canal, 1886 (Claude, 2026-12-26).
   Gabriel: "Let's make it a mini game". Port Said used to be only a history card.
   Three short legs: Port Said -> Lake Timsah -> Great Bitter Lake -> Suez. At the end of each leg somebody tells Davis one
   piece of the history, and the canal splits in two: the lane with the right answer is open, the other one is full of sand.
   Bumps cost a little time, never hearts, and nobody can lose. Davis can leave at any time and go on later from the last stop.
   One file for both games (the computer game and the phone version): it brings its own picture layer, #suez, so it does not
   depend on either engine's screen size. Upright screen = the ship sails up; wide screen = it sails to the right.
   Writing rule: short sentences, everyday words, no idioms. Spanish and Dari: content/portsaid-locales.js.

   Facts used (checked 2026-12-26): opened 17 Nov 1869; forced labour until 1864, first with hand tools, later with machines;
   Egypt's 176,602 shares (44%) sold to Britain in Nov 1875 for about £4 million, because of debt; Britain occupied Egypt in
   1882; passing places every 5-6 miles; London-Cape Town is about as far as London-Bombay by the canal (6,300 sea miles). */
(function () {
  const G = window.G, $ = G.$, BOY = 'Youssef', CAP = 'Captain Bell';
  const f = k => !!G.S.f[k], say = (lines, done) => G.say(lines.map(([who, text]) => ({ who, text })), done);

  /* ---------- pictures: loaded here, so the picture list in content/assets.js stays as it is ---------- */
  const load = (slot, src) => { const im = new Image(); im.slot = slot; im.onload = () => { G.imgs[slot] = im; }; im.src = 'assets/play/' + src; };
  load('face-youssef.png', 'face-youssef.webp'); load('face-bell.png', 'face-bell.webp'); load('item-canalshare.png', 'item-canalshare.png');
  Object.assign(G.FACES, { [BOY]: 'face-youssef.png', [CAP]: 'face-bell.png' });
  G.ITEMS.canalshare = { name: 'Canal share paper', icon: '📜', img: 'item-canalshare.png', word: 'Share', def: 'One small part of a company. People can buy it and sell it.',
    look: 'An old paper from the Suez Canal Company. It says: one share.' };

  /* ---------- the words ---------- */
  const TITLE = 'The Suez Canal: the short road to India';
  const INTRO = [
    ['Davis', 'So much sun. So many ships. Where am I?'],
    [BOY, 'This is Port Said, in Egypt. My name is Youssef. I work on this ship.'],
    [CAP, 'We are going to India. First, we must go through the Suez Canal.'],
    [CAP, 'But I have a problem. My sailor is sick. He cannot steer the ship.'],
    ['Davis', 'Who will steer it?'],
    [CAP, 'You will.'],
    ['Davis', 'Me? I do not even drive a car!'],
    [BOY, 'It is easy. Stay in the water. Do not hit the sand. Do not hit the boats.']];
  const HOW = G.phone ? 'Drag your finger to steer the ship. Pick up the barrels.' : 'Move the mouse or use the arrow keys to steer. Pick up the barrels.';
  const LEGS = [
    { place: 'Lake Timsah, Egypt · 1886', len: 2300,
      story: [
        [BOY, 'This is Lake Timsah. We stop here for water.'],
        [BOY, 'My grandfather dug this canal, Davis.'],
        ['Davis', 'With a machine?'],
        [BOY, 'No. The machines came later. He had a basket and his hands.'],
        [BOY, 'The government forced him to work here. It forced thousands of Egyptian workers.'],
        [BOY, 'Many workers got sick and died. My grandfather came home. His brother did not.'],
        ['Davis', 'I am sorry, Youssef.']],
      q: 'Who was forced to dig the canal?', yes: 'Egyptian workers', no: 'British sailors',
      right: 'Yes. Egyptian workers had to dig, and many of them died.', wrong: [BOY, 'No. The British did not dig it. Think about my grandfather.'] },
    { place: 'Great Bitter Lake, Egypt · 1886', len: 2500,
      story: [
        [CAP, 'This is the Great Bitter Lake. Good work, Davis.'],
        ['Davis', 'Who owns this canal?'],
        [CAP, 'A company owns it. Egypt had many <b>shares</b>. A share is one small part of a company.'],
        [BOY, 'But Egypt had a big <b>debt</b>. A debt is money you must pay back.'],
        [CAP, 'So in 1875, Egypt sold its shares. Britain bought them for 4 million pounds.'],
        ['Davis', 'So Egypt dug the canal, and then Egypt lost its part?'],
        [BOY, 'Yes. Now the money goes to Europe.']],
      q: 'Why did Egypt sell its shares?', yes: 'Egypt had a big debt', no: 'Egypt did not like ships',
      right: 'Yes. Egypt had to pay back a lot of money.', wrong: [BOY, 'No. We like ships! Think about the money.'] },
    { place: 'Suez, Egypt · 1886', len: 2500,
      story: [
        [CAP, 'I can see Suez! After Suez, the sea is open, all the way to India.'],
        [CAP, 'In 1882, British soldiers took control of Egypt. They guard this canal.'],
        ['Davis', 'Did the people of Egypt want that?'],
        [BOY, 'No. Many people fought against it. But the British soldiers won, and they are still here.']],
      q: 'Why did Britain want to control the canal?', yes: 'It is the short way to India', no: 'It is a good place to swim',
      right: 'Yes. Ships from Britain get to India much faster.', wrong: [CAP, 'No! I never swim. Think about where we are going.'] }];
  const RACE = ['Two ships leave London on the same day. One uses the canal. One goes around Africa.',
    'Our ship is in Bombay, India! The other ship is only at Cape Town, at the bottom of Africa.'];
  const BYE = [
    [CAP, 'You steer very well, Davis. Here is an old paper from the canal company.'],
    [BOY, 'It is one share. It was from Egypt. Now it is only paper.'],
    [BOY, 'One day, this canal will belong to Egypt.'],
    ['Davis', 'It will. In 1956.'],
    [BOY, 'What did you say?'],
    ['Davis', 'Nothing! Goodbye, Youssef!']];
  const IDEAS = [
    'The <b>Suez Canal</b> opened in <b>1869</b>. Ships from Britain did not have to go around Africa to get to India. The trip was weeks shorter.',
    'Until 1864, Egypt’s government <b>forced</b> thousands of Egyptian workers to dig the canal. Many got sick and died.',
    'Egypt had a big <b>debt</b>. In <b>1875</b>, it sold its canal <b>shares</b> to Britain.',
    'In <b>1882</b>, Britain sent soldiers and took control of Egypt. The canal was Britain’s short road to India.'];

  /* ---------- look of the layer ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #suez { position:absolute; left:0; top:0; width:960px; height:540px; z-index:2; overflow:hidden; background:#2c8fa3; touch-action:none; font-family:Georgia,'Times New Roman',serif; }
  #suez canvas { position:absolute; left:0; top:0; width:100%; height:100%; image-rendering:pixelated; touch-action:none; cursor:grab; }
  #suezTop { position:absolute; left:50%; top:46px; transform:translateX(-50%); width:min(430px,calc(100% - 24px)); pointer-events:none; }
  #suezBar { position:relative; height:26px; margin:0 14px; } #suezBar::before { content:''; position:absolute; left:0; right:0; top:14px; height:6px; border-radius:3px; background:#fff3d3; box-shadow:0 0 0 3px #20180ecc; }
  #suezBar i { position:absolute; top:10px; width:14px; height:14px; margin-left:-7px; border-radius:50%; background:#fff8e6; border:3px solid #7a5a2a; box-sizing:border-box; } #suezBar i.on { background:#ffc928; }
  #suezBar b { position:absolute; top:-5px; margin-left:-13px; font-size:23px; line-height:1; transform:scaleX(-1); filter:drop-shadow(0 1px 1px #000); }
  #suezRow { display:flex; justify-content:center; gap:8px; margin-top:6px; } #suezRow span { background:#20180ed9; color:#fff3d3; font:bold 15px system-ui; padding:3px 11px; border-radius:12px; } #suezRow img, .suezbarrel { height:17px; vertical-align:-3px; image-rendering:pixelated; }
  .in-suez:has(#talk:not(.hidden)) #suezLeave { visibility:hidden; }
  #suezMsg { position:absolute; left:50%; top:112px; transform:translateX(-50%); width:max-content; max-width:calc(100% - 28px); box-sizing:border-box; padding:9px 18px; border-radius:14px; background:#fff8e6; border:3px solid #c98a1b; color:#2b2116; font-size:19px; line-height:1.3; text-align:center; pointer-events:none; box-shadow:0 4px 14px #0007; }
  #suezMsg.good { background:#e8f7dc; border-color:#3f7a35; } #suezMsg.bad { background:#ffe9dc; border-color:#b9441f; }
  .suezbtn { position:absolute; min-height:46px; padding:8px 15px; border-radius:23px; border:2px solid #c8a367; background:#20180ee6; color:#fff0cb; font:bold 16px Georgia,serif; cursor:pointer; }
  #suezLeave { left:12px; bottom:12px; } #suezSkip { right:12px; bottom:12px; }
  #suezAsk { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; padding:90px 16px 70px; box-sizing:border-box; background:#0b1c2466; }
  #suezAsk p { margin:0; max-width:560px; padding:12px 20px; border-radius:14px; background:#fff8e6; border:3px solid #5a4127; color:#2b2116; font-size:23px; line-height:1.3; font-weight:bold; text-align:center; }
  #suezAsk .lanes { display:flex; gap:14px; width:100%; max-width:560px; }
  #suezAsk .lanes button { flex:1; min-height:104px; padding:12px 10px; border-radius:14px; border:4px solid #5a4127; background:linear-gradient(#ffe39a,#f0bf4c); color:#2b2116; font:bold 20px/1.25 Georgia,serif; cursor:pointer; box-shadow:0 5px 0 #5a4127; }
  #suezAsk .lanes button:hover { filter:brightness(1.06); } #suezAsk .lanes button:focus-visible, .suezbtn:focus-visible { outline:3px solid #56b5ff; outline-offset:2px; } #suezAsk .lanes button i { display:block; font-style:normal; font-size:28px; line-height:1.1; }
  #suez.wide #suezAsk .lanes { flex-direction:column; max-width:460px; } #suez.wide #suezAsk .lanes button { min-height:70px; display:flex; align-items:center; justify-content:center; gap:12px; }
  #suezRace { position:absolute; inset:0; background:#0090db; display:flex; align-items:center; justify-content:center; } #suezRace svg { width:100%; height:100%; }
  #suezRace p { position:absolute; left:50%; transform:translateX(-50%); width:calc(100% - 28px); max-width:600px; box-sizing:border-box; margin:0; padding:12px 18px; border-radius:14px; background:#fff8e6; border:3px solid #5a4127; color:#2b2116; font-size:20px; line-height:1.35; text-align:center; }
  #suezRace p.a { top:52px; } #suezRace button { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); min-width:170px; background:#f3c34a; color:#2b2116; border-color:#5a4127; }
  .wide #suezRace p.a { top:52%; transform:none; } .wide #suezRace button { left:auto; right:24px; transform:none; }
  .in-suez #hud, .in-suez #bSwing, .in-suez #stick, .in-suez #acts, .in-suez #touchControls { display:none !important; }
  .suezstars { font-size:44px; letter-spacing:6px; text-align:center; margin:4px 0; color:#e0a11b; }
  .large-text #suezMsg { font-size:23px; } .large-text #suezAsk p { font-size:27px; } .large-text #suezAsk .lanes button { font-size:24px; }
  .suezphone#suez { right:0; bottom:calc(var(--dock) + var(--sb)); width:auto; height:auto; }
  .suezphone #suezTop { top:calc(64px + var(--st)); } .suezphone #suezMsg { top:calc(136px + var(--st)); font-size:20px; } .suezphone #suezRace p.a { top:calc(66px + var(--st)); }
  .suezphone #suezLeave { left:calc(12px + var(--sl)); } .suezphone #suezSkip { right:calc(12px + var(--sr)); }
  .in-suez.goal-open #suezTop { visibility:hidden; }
  .land .suezphone#suez { right:calc(var(--side) + var(--sr)); bottom:0; } .land .suezphone #suezTop { top:calc(10px + var(--st)); } .land .suezphone #suezMsg { top:calc(72px + var(--st)); } .land .suezphone #suezAsk { padding:60px 80px 14px; gap:10px; } .land .suezphone #suezRace p.a { top:46%; font-size:17px; }
  `;
  document.head.appendChild(css);

  /* ---------- the canal: s = how far along (1 unit = 1 picture dot), u = sideways, 0..ACROSS ---------- */
  const ACROSS = 320, MID = 160, SHIP_AT = 150;
  const rnd = seed => { let a = seed * 7919 + 13; return () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  let leg = 0, L, things, barrels, props, bays, prev = null;

  const wave = s => Math.sin(s / 310 + leg * 1.7) * 30 + Math.sin(s / 127 + leg) * 9;
  const calm = s => smooth((s - 60) / 260) * smooth((L.len - 60 - s) / 260);       // straight at both ends
  const centre = s => MID + wave(s) * calm(s);
  const HALF = [66, 62, 60];
  function half(s) { // the deep part, where a ship can sail
    let h = HALF[leg]; bays.forEach(b => { h += 26 * smooth((s - b.s + 210) / 90) * smooth((b.s + 150 - s) / 90); });
    if (s > L.len) h += 44 * smooth((s - L.len) / 90);
    return h;
  }
  function shore(s) { // where the land starts: lakes and the open sea are wider than the deep part
    let w = half(s) + 5; const open = k => w = Math.max(w, lerp(w, 190, smooth(k)));
    if (leg === 0) open((170 - s) / 150); else open((300 - s) / 220);
    if (leg === 1) open((s - L.len + 330) / 200); if (leg === 0) open((s - L.len + 300) / 200);
    if (leg === 2) open((s - L.len - 330) / 120);
    return w;
  }

  function build(n) {
    leg = n; L = LEGS[n]; const r = rnd(n + 3); things = []; barrels = []; bays = []; props = [];
    const len = L.len; let side = 1;
    if (n === 1) bays = [{ s: 900 }, { s: 1850 }];
    if (n === 2) bays = [{ s: 1500 }];
    const add = (type, s, k, r0, more) => things.push(Object.assign({ type, s, u: centre(s) + k * half(s), k, r: r0 }, more));
    // the course is made by hand: [type, place, side]. Side -1..1 = from one bank to the other
    const COURSE = [
      [['sand', 420, -.95], ['sand', 640, .95], ['felucca', 860, 0], ['sand', 1060, -.9], ['felucca', 1290, .2], ['sand', 1480, .9], ['felucca', 1700, -.2], ['sand', 1890, -.95]],
      [['sand', 430, .95], ['dredger', 640, -.72], ['steamer', 900, -.6], ['sand', 1190, .9], ['felucca', 1380, 0], ['dredger', 1570, .72], ['steamer', 1850, .6], ['sand', 2100, -.9]],
      [['sand', 430, -.95], ['sand', 640, .9], ['felucca', 830, 0], ['sand', 1030, -.85], ['dredger', 1240, .72], ['steamer', 1500, -.6], ['sand', 1760, .9], ['felucca', 1930, .1], ['sand', 2120, -.9]]][n];
    COURSE.forEach(([t, s, k]) => add(t, s, k, { sand: 34, dredger: 22, felucca: 11, steamer: 17 }[t], { t0: r() * 6 }));
    // barrels lie where the water is free, so they also show the way
    for (let i = 0, s = 330; s < len - 120; i++, s += 190) {
      const near = things.filter(o => Math.abs(o.s - s) < 120).sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s))[0];
      const k = near ? (near.k > .3 ? -.42 : near.k < -.3 ? .42 : (i % 2 ? .62 : -.62)) : (side = -side) * .4;
      barrels.push({ s, u: centre(s) + k * half(s), t0: r() * 6 });
    }
    // the land: palms, tents, huts, camels, and a telegraph line on one side
    for (let s = n === 0 ? 210 : 330; s < len + 330; s += 34 + r() * 34) for (const d of [-1, 1]) {
      if (r() < .25) continue; const w = shore(s), free = d < 0 ? centre(s) - w : ACROSS - centre(s) - w; if (free < 24) continue;
      const u = centre(s) + d * (w + 14 + r() * Math.max(6, free - 26)), x = r();
      props.push({ s, u, type: x < .46 ? 'palm' : x < .6 ? 'rock' : x < .7 ? 'tent' : x < .8 ? 'camel' : x < .9 ? 'hut' : 'grass', v: r() });
    }
    const town = (s, d) => { for (let i = 0; i < 7; i++) { const a = s + (i % 4) * 33 - 40, w = shore(a), u = centre(a) + d * (w + 20 + (i > 3 ? 34 : 0)); if (u > 8 && u < ACROSS - 8) props.push({ s: a, u, type: i === 1 ? 'mosque' : 'house', v: r() }); } };
    if (n === 0) { town(250, -1); props.push({ s: 196, u: centre(196) + shore(196) + 16, type: 'light', v: 0 }); }
    if (n === 2) { town(len + 250, 1); town(len + 250, -1); }
    // the fork: an island in the middle, with a lane on each side
    props = props.filter(p => p.type !== 'rock' || Math.abs(p.s - len) > 40);
    things.sort((a, b) => a.s - b.s);
  }

  /* ---------- drawing: one dot = one unit, made bigger by the browser, so it looks like the game's pixel pictures ---------- */
  let box = null, cv, c, wide = false, LONG = 600, cam = 0;
  const sprites = {};
  function sprite(name, w, h, paint) { // a picture that points up the screen, turned for a wide screen
    if (!sprites[name]) { const k = document.createElement('canvas'); k.width = w; k.height = h; paint(k.getContext('2d'), w, h); sprites[name] = k; } return sprites[name];
  }
  const at = (s, u) => wide ? [s - cam, u] : [u, LONG - (s - cam)];
  function strip(s, u, ds, du, col) { // a flat piece of land or water
    c.fillStyle = col; u = Math.round(u); du = Math.round(du);
    if (wide) c.fillRect(Math.round(s - cam), u, ds, du); else c.fillRect(u, Math.round(LONG - (s - cam)) - ds, du, ds);
  }
  function put(im, s, u, turn) { // along the canal
    const [x, y] = at(s, u); c.save(); c.translate(Math.round(x), Math.round(y)); if (wide) c.rotate(Math.PI / 2); if (turn) c.rotate(turn); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore();
  }
  function stand(im, s, u) { const [x, y] = at(s, u); c.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + 4)); }
  const R = (k, col, ...r) => { k.fillStyle = col; for (let i = 0; i < r.length; i += 4) k.fillRect(r[i], r[i + 1], r[i + 2], r[i + 3]); };
  const rows = (k, col, x0, y0, list) => { k.fillStyle = col; list.forEach(([a, b], i) => k.fillRect(x0 + a, y0 + i, b - a, 1)); };

  const hull = (w, h, bow) => { const out = []; for (let y = 0; y < h; y++) { const t = y < bow ? Math.sin((y + 1) / (bow + 1) * Math.PI / 2) : y > h - 9 ? Math.cos((y - h + 9) / 9 * 1.05) : 1, a = Math.max(1, Math.round(w / 2 * t)); out.push([w / 2 - a, w / 2 + a]); } return out; };
  function steamship(own) {
    return (k, w, h) => {
      const H = hull(w - 4, h - 2, 26), inner = H.slice(2, -2).map(([a, b]) => [a + 2, b - 2]).map(([a, b]) => b > a ? [a, b] : [0, 0]);
      rows(k, 'rgba(8,48,60,.35)', 4, 2, H); rows(k, '#1e1a1c', 1, 0, H); rows(k, own ? '#b5402a' : '#33465c', 1, 1, H.slice(1, -1).map(([a, b]) => [a + 1, b - 1]));
      rows(k, '#c9935a', 1, 2, inner); k.fillStyle = '#a87443'; for (let x = 5; x < w - 6; x += 3) k.fillRect(x, 20, 1, h - 30);
      const m = w / 2 - 1; R(k, '#5c3a20', m - 1, 9, 2, 12, m - 5, 20, 10, 2); // foremast and boom
      R(k, '#7b4d2a', m - 5, 25, 10, 9); R(k, '#4d2e18', m - 4, 26, 8, 7); R(k, '#8f5d35', m - 4, 29, 8, 1);  // cargo hatch
      R(k, '#8f8a80', m - 8, 39, 16, 31); R(k, '#f4ead2', m - 8, 38, 16, 29); R(k, '#d9caa6', m - 8, 60, 16, 7);          // white cabin
      R(k, '#3f6d86', m - 6, 39, 3, 2, m - 1, 39, 3, 2, m + 4, 39, 3, 2);
      R(k, '#1e1a1c', m - 4, 48, 8, 11); R(k, own ? '#d9492c' : '#e8b53c', m - 3, 49, 6, 6); R(k, '#2c2628', m - 2, 50, 4, 4);                        // funnel
      R(k, '#fff8e6', m - 11, 45, 3, 9, m + 8, 45, 3, 9); R(k, '#a87443', m - 10, 46, 1, 7, m + 9, 46, 1, 7);        // lifeboats
      R(k, '#7b4d2a', m - 5, 74, 10, 7); R(k, '#4d2e18', m - 4, 75, 8, 5); R(k, '#5c3a20', m - 1, 82, 2, 5);
      if (own) { R(k, '#1d1512', m - 2, 42, 5, 3); R(k, '#f07a1e', m - 2, 44, 5, 3); R(k, '#7a4a28', m - 1, 41, 3, 1); } // Davis, in his orange hoodie, on the bridge
    };
  }
  const SPR = {
    ship: () => sprite('ship', 30, 94, steamship(true)), steamer: () => sprite('steamer', 34, 94, steamship(false)),
    felucca: () => sprite('felucca', 34, 44, (k, w, h) => { const H = hull(14, 38, 15); rows(k, 'rgba(8,48,60,.35)', 13, 6, H); rows(k, '#3a2213', 10, 3, H); rows(k, '#a5672f', 10, 4, H.slice(1, -1).map(([a, b]) => [a + 1, b - 1])); rows(k, '#d79a55', 10, 7, H.slice(4, -4).map(([a, b]) => [a + 3, b - 3]));
      for (let y = 0; y < 30; y++) { const x = Math.round(16 - y * .12), n = Math.round(Math.sin((y + 2) / 32 * Math.PI) * 13); R(k, y % 7 === 6 ? '#dccfae' : '#fff9ea', x, 7 + y, n, 1); R(k, '#b9ab88', x + n, 7 + y, 1, 1); } R(k, '#4d2e18', 14, 5, 2, 33); }),
    dredger: () => sprite('dredger', 46, 74, (k) => { R(k, 'rgba(8,48,60,.35)', 6, 5, 38, 68); R(k, '#1e1a1c', 2, 1, 38, 70); R(k, '#6f7f86', 4, 3, 34, 66); R(k, '#8d9ca2', 4, 3, 34, 3); R(k, '#4b5a61', 15, 3, 12, 34); for (let y = 5; y < 36; y += 6) { R(k, '#20262a', 16, y, 10, 4); R(k, '#d9b877', 18, y + 1, 6, 2); }
      R(k, '#1e1a1c', 8, 42, 26, 22); R(k, '#c7482f', 9, 41, 24, 20); R(k, '#e06a48', 9, 41, 24, 3); R(k, '#1e1a1c', 17, 46, 8, 9); R(k, '#3a3436', 19, 48, 4, 5); R(k, '#f0c43c', 5, 8, 4, 4, 33, 8, 4, 4); }),
    barrel: () => sprite('barrel', 15, 13, (k) => { R(k, 'rgba(8,48,60,.4)', 2, 10, 12, 3); R(k, '#3a2213', 1, 1, 13, 10); R(k, '#b9732f', 2, 2, 11, 8); R(k, '#e0a052', 2, 3, 11, 2); R(k, '#f3d060', 4, 1, 2, 10, 9, 1, 2, 10); }),
    buoy: () => sprite('buoy', 9, 13, (k) => { R(k, '#1e1a1c', 1, 4, 7, 8); R(k, '#d9412c', 2, 5, 5, 6); R(k, '#fff8e6', 2, 7, 5, 2); R(k, '#1e1a1c', 4, 0, 1, 5); R(k, '#ffd23a', 3, 0, 3, 2); }),
    palm: v => sprite('palm' + (v > .5), 34, 40, (k) => { R(k, 'rgba(110,70,20,.35)', 12, 35, 18, 4); const lean = v > .5 ? 1 : -1; for (let y = 0; y < 24; y++) R(k, y % 4 ? '#8a5a30' : '#5f3b1d', Math.round(16 - lean * y * .16), 37 - y, 3, 1);
      const x = 17 - lean * 4, y = 13; [[-13, 3], [-11, -5], [-4, -10], [5, -9], [12, -4], [13, 4], [-7, 8], [7, 8]].forEach(([dx, dy], i) => { for (let t = 0; t <= 12; t++) { const q = t / 12, px = Math.round(x + dx * q), py = Math.round(y + dy * q + q * q * 5); R(k, i % 2 ? '#3f8f3a' : '#2f7431', px, py, 2, 3); if (t % 3 === 0) R(k, '#74bf4c', px, py, 1, 1); } }); R(k, '#c9772c', x - 1, y + 3, 2, 3, x + 3, y + 3, 2, 3); }),
    rock: v => sprite('rock' + (v > .5), 16, 11, (k) => { R(k, 'rgba(110,70,20,.35)', 2, 8, 14, 3); R(k, '#8a6a45', 2, 3, 11, 6, 4, 1, 6, 2); R(k, '#c9a675', 4, 2, 6, 2, 3, 4, 5, 2); }),
    grass: () => sprite('grass', 13, 10, (k) => { [[1, 4], [3, 1], [6, 3], [8, 0], [11, 4]].forEach(([x, y], i) => R(k, i % 2 ? '#8fa03c' : '#6f8a34', x, y, 1, 9 - y, x + (i % 2 ? 1 : -1), y + 1, 1, 2)); }),
    tent: () => sprite('tent', 34, 25, (k) => { R(k, 'rgba(110,70,20,.35)', 3, 20, 31, 4); for (let y = 0; y < 18; y++) { const w = Math.round(3 + y * .82); for (let x = -w; x < w; x++) R(k, ((x + 40) >> 2) % 2 ? '#f0e2c0' : '#a8452c', 16 + x, 3 + y, 1, 1); } R(k, '#4d2e18', 13, 11, 6, 10); R(k, '#4d2e18', 16, 0, 1, 4); }),
    camel: v => sprite('camel' + (v > .5), 30, 25, (k) => { if (v > .5) { k.translate(30, 0); k.scale(-1, 1); } R(k, 'rgba(110,70,20,.35)', 4, 22, 22, 3); R(k, '#a8743c', 6, 10, 15, 7, 9, 7, 8, 3, 11, 5, 4, 2); R(k, '#a8743c', 21, 6, 3, 8, 22, 4, 6, 4); R(k, '#8a5a2c', 7, 17, 2, 6, 11, 17, 2, 6, 16, 17, 2, 6, 19, 17, 2, 6); R(k, '#c2402c', 9, 9, 8, 4); R(k, '#f0c43c', 9, 13, 8, 1); R(k, '#1e1a1c', 25, 5, 1, 1); R(k, '#c79457', 7, 10, 2, 2, 11, 5, 3, 1); }),
    hut: () => sprite('hut', 30, 27, (k) => { R(k, 'rgba(110,70,20,.35)', 3, 22, 27, 4); R(k, '#8a5a30', 2, 7, 25, 17); R(k, '#d9a566', 3, 8, 23, 15); R(k, '#b98548', 3, 19, 23, 4); R(k, '#5a3a1c', 12, 13, 6, 10); R(k, '#3f6d86', 5, 12, 4, 4, 21, 12, 3, 4); R(k, '#7f9a3c', 1, 4, 27, 4); R(k, '#a9c05a', 1, 4, 27, 1); }),
    house: v => sprite('house' + Math.floor(v * 3), 34, 36, (k) => { const wall = ['#f2dfb8', '#e9b98a', '#f7ecd6'][Math.floor(v * 3)] || '#f2dfb8'; R(k, 'rgba(110,70,20,.35)', 4, 31, 30, 4); R(k, '#6b4726', 2, 5, 29, 28); R(k, wall, 3, 6, 27, 26); R(k, '#fff8e6', 3, 6, 27, 3); R(k, '#c9a675', 3, 18, 27, 1); R(k, '#4d6f7c', 6, 11, 4, 5, 14, 11, 4, 5, 22, 11, 4, 5); R(k, '#7b4d2a', 14, 22, 6, 10); R(k, '#2f7a6b', 5, 21, 7, 3, 22, 21, 7, 3); R(k, '#4d6f7c', 6, 24, 5, 5, 23, 24, 5, 5); }),
    mosque: () => sprite('mosque', 44, 58, (k) => { R(k, 'rgba(110,70,20,.35)', 4, 53, 40, 4); R(k, '#6b4726', 2, 30, 30, 26); R(k, '#f7ecd6', 3, 31, 28, 24); for (let y = 0; y < 13; y++) { const w = Math.round(Math.sqrt(1 - Math.pow(1 - y / 13, 2)) * 11); R(k, '#6b4726', 16 - w, 18 + y, w * 2 + 2, 1); R(k, y < 6 ? '#58b3a0' : '#3b8f80', 17 - w, 18 + y, w * 2, 1); } R(k, '#e8b53c', 16, 12, 2, 6); R(k, '#6b4726', 13, 41, 9, 15); R(k, '#4d6f7c', 14, 42, 7, 13);
      R(k, '#6b4726', 33, 10, 8, 46); R(k, '#fff8e6', 34, 11, 6, 44); R(k, '#c9a675', 32, 22, 10, 2, 32, 38, 10, 2); R(k, '#3b8f80', 34, 5, 6, 6, 35, 3, 4, 2); R(k, '#e8b53c', 36, 0, 2, 3); }),
    light: () => sprite('light', 26, 62, (k) => { R(k, 'rgba(110,70,20,.35)', 5, 57, 21, 4); for (let y = 0; y < 42; y++) { const w = Math.round(5 + y * .1); R(k, '#6b4726', 13 - w - 1, 17 + y, w * 2 + 2, 1); R(k, Math.floor(y / 9) % 2 ? '#f7ecd6' : '#d9492c', 13 - w, 17 + y, w * 2, 1); } R(k, '#1e1a1c', 6, 14, 14, 3); R(k, '#ffe27a', 8, 7, 10, 7); R(k, '#1e1a1c', 7, 5, 12, 2, 9, 3, 8, 2); })
  };

  /* ---------- the ship ---------- */
  const ship = { s: 0, u: MID, vu: 0, tilt: 0 };
  let state = 'off', t = 0, want = null, bumps = 0, legBumps = 0, got = 0, total = 0, speed = 1, stuck = 0, safe = 0, wakes = [], puffs = [], shake = 0, lane = null, msgT = 0, wind = 0, warned = null, first = 0;
  const el = (tag, id, html) => { const e = document.createElement(tag); if (id) e.id = id; if (html) e.innerHTML = html; return e; };

  function msg(text, cls, sec) { const m = $('suezMsg'); if (!m) return; m.className = cls || ''; m.textContent = G.tr(text); m.dir = 'auto'; m.style.display = ''; msgT = sec || 3; }
  function hideMsg() { const m = $('suezMsg'); if (m) m.style.display = 'none'; msgT = 0; }
  const barrelPic = () => SPR.barrel().toDataURL();
  function counts() { const r = $('suezRow'); if (r) r.innerHTML = `<span><img src="${barrelPic()}" alt=""> ${got}</span><span>💥 ${bumps}</span>`; }
  function progress() {
    const b = $('suezBar'); if (!b) return; const sum = LEGS.reduce((a, x) => a + x.len, 0), done = LEGS.slice(0, leg).reduce((a, x) => a + x.len, 0) + clamp(ship.s - SHIP_AT, 0, L.len);
    b.lastChild.style.left = done / sum * 100 + '%'; [...b.querySelectorAll('i')].forEach((d, i) => d.classList.toggle('on', i <= leg));
  }

  function open() {
    close(); document.body.classList.add('in-suez');
    box = el('div', 'suez'); if (G.phone) box.className = 'suezphone';
    cv = el('canvas'); cv.setAttribute('aria-label', G.tr('The Suez Canal')); box.appendChild(cv); c = cv.getContext('2d', { alpha: false });
    const sum = LEGS.reduce((a, x) => a + x.len, 0); let d = 0;
    const top = el('div', 'suezTop', `<div id="suezBar">${[0, 1, 2, 3].map(i => { const x = d / sum * 100; if (i < 3) d += LEGS[i].len; return `<i style="left:${x}%"></i>`; }).join('')}<b>🚢</b></div><div id="suezRow"></div>`); top.setAttribute('aria-hidden', 'true'); box.appendChild(top);
    const m = el('div', 'suezMsg'); m.setAttribute('role', 'status'); m.style.display = 'none'; box.appendChild(m);
    const lv = el('button', 'suezLeave', '⬅ Leave'); lv.type = 'button'; lv.className = 'suezbtn'; lv.onclick = e => { e.stopPropagation(); if (!G.busy()) leave(); }; box.appendChild(lv);
    const sk = el('button', 'suezSkip', 'Skip ▶▶'); sk.type = 'button'; sk.className = 'suezbtn'; sk.style.display = 'none'; sk.onclick = e => { e.stopPropagation(); if (G.busy() || state !== 'sail') return; ship.s = L.len + SHIP_AT - 60; cam = ship.s - SHIP_AT; stuck = 0; ship.u = MID; sk.style.display = 'none'; }; box.appendChild(sk);
    $('stage').appendChild(box);
    // the ship goes where the finger is; with a mouse, no button is needed
    const steer = e => { if (state !== 'sail') return; const r = cv.getBoundingClientRect(); want = wide ? (e.clientY - r.top) / r.height * ACROSS : (e.clientX - r.left) / r.width * ACROSS; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); G.wakeAudio(); if (G.talking()) { G.next(); return; } try { cv.setPointerCapture(e.pointerId); } catch (_) { } steer(e); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) steer(e); });
    const stop = e => { if (e.pointerType !== 'mouse') want = null; }; cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop);
    size(); counts();
  }
  function close() { if (box) box.remove(); box = null; document.body.classList.remove('in-suez'); }
  function size() {
    const w = cv.clientWidth || 960, h = cv.clientHeight || 540; wide = w > h; LONG = Math.max(300, Math.round(ACROSS * (wide ? w / h : h / w)));
    const cw = wide ? LONG : ACROSS, ch = wide ? ACROSS : LONG; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    box.classList.toggle('wide', wide);
  }
  function leave() { G.sfx('door'); G.S.node = 'portsaid'; G.go('world'); }

  /* ---------- one leg after the other ---------- */
  function start(n) {
    build(n); cam = 0; ship.s = SHIP_AT; ship.u = MID; ship.vu = 0; stuck = safe = 0; legBumps = 0; speed = 1; wakes = []; want = null; warned = null; wind = 0; lane = null;
    total += barrels.length; G.S.f.psLeg = n; G.save(); const sk = $('suezSkip'); if (sk) sk.style.display = 'none';
    G.setPlace('Suez Canal, Egypt · 1886'); document.body.classList.remove('goal-open'); progress(); state = 'sail'; msg(n === 0 ? HOW : n === 1 ? 'Look out for big ships. Follow the green arrows.' : 'A sandstorm is coming! The wind pushes the ship.', '', n === 0 ? 5 : 4); if (n === 2) G.sfx('whoosh');
  }
  function begin() { bumps = got = total = first = 0; counts(); start(0); }
  function stopAt() { // the leg is done: the story of this place, then the two lanes
    state = 'stop'; want = null; hideMsg(); G.sfx('millbell'); G.setPlace(L.place);
    say(L.story, () => { lane = { tries: 0, flip: Math.random() < .5 }; ask(); });
  }
  function ask() {
    state = 'ask'; const a = el('div', 'suezAsk'); a.innerHTML = `<p></p><div class="lanes"></div>`; a.firstChild.textContent = G.tr(L.q); a.firstChild.dir = 'auto';
    const list = [[L.yes, true], [L.no, false]]; if (lane.flip) list.reverse();
    list.forEach(([text, ok], i) => { const b = el('button'); b.type = 'button'; b.innerHTML = `<i>${wide ? (i ? '⬇' : '⬆') : (i ? '⬈' : '⬉')}</i><span></span>`; b.lastChild.textContent = G.tr(text); b.dataset.ok = ok; b.onclick = e => { e.stopPropagation(); if (G.busy() || state !== 'ask') return; a.remove(); take(i, ok); }; a.lastChild.appendChild(b); });
    box.appendChild(a);
  }
  function take(i, ok) { lane.side = i ? 1 : -1; lane.ok = ok; lane.tries++; lane.t = 0; state = 'lane'; G.sfx(ok ? 'right' : 'step'); if (ok && lane.tries === 1) first++; if (ok) msg(L.right, 'good', 4.5); }
  function next() { if (leg < 2) start(leg + 1); else race(); }

  /* ---------- the end: the two roads to India, on the game's own world map ---------- */
  const SHORT = 'M701 312 L668 334 L618 347 L561 378 L553 424 L573 441 L632 432 L690 424 L722 440 L770 437 L842 441 L852 462 L866 505 L886 545 L930 540 L968 522 L1012 516';
  const LONGWAY = 'M701 318 L664 340 L614 353 L552 384 L536 432 L500 480 L492 560 L520 640 L600 690 L634 770 L664 850 L690 884';
  const REST = 'M690 884 L742 890 L806 850 L900 830 L958 760 L980 640 L1012 516';
  const picture = slot => G.url ? G.url(slot) : (G.img(slot) || {}).src;
  function race() {
    state = 'race'; hideMsg(); G.setGoal(''); $('suezTop').style.display = $('suezLeave').style.display = 'none';
    const r = el('div', 'suezRace');
    // the part of the map that is shown: London, Cape Town and Bombay are always in sight, with free water for the words
    const w = cv.clientWidth, h = cv.clientHeight, z = wide ? Math.max(w / 1536, (h - 40) / 700) : Math.min(w / 650, (h - (G.phone ? 270 : 200)) / 690);
    const x0 = wide ? clamp(1012 - (w - 350) / z, 0, 1536 - w / z) : 795 - w / z / 2, y0 = wide ? 935 - (h - 14) / z : 262 - (G.phone ? 195 : 130) / z;
    r.innerHTML = `<svg viewBox="${[x0, y0, w / z, h / z].map(Math.round).join(' ')}" preserveAspectRatio="xMidYMid slice" role="img"><image href="${picture('worldmap-unit4.png')}" width="1536" height="1024"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${REST}" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-dasharray="1 14"/>
      <path d="${LONGWAY}" stroke="#20180e" stroke-width="12" data-w="b"/><path d="${LONGWAY}" stroke="#ff8a5c" stroke-width="7" data-w="b"/><path d="${SHORT}" stroke="#20180e" stroke-width="12" data-w="a"/><path d="${SHORT}" stroke="#ffe04a" stroke-width="7" data-w="a"/></g>
      <g font-family="Georgia,serif" font-weight="bold" font-size="25" fill="#fff8e6" stroke="#20180e" stroke-width="6" paint-order="stroke" stroke-linejoin="round" text-anchor="middle"><text x="716" y="290">London</text><text x="1046" y="556">Bombay</text><text x="822" y="418" font-size="22">Suez</text><text x="690" y="928">Cape Town</text></g>
      <text data-s="b" font-size="42" text-anchor="middle">🚢</text><text data-s="a" font-size="42" text-anchor="middle">🚢</text></svg><p class="a"></p>`;
    r.querySelectorAll('text:not([data-s])').forEach(x => { x.textContent = G.tr(x.textContent); });
    const p = r.querySelector('p'); p.textContent = G.tr(RACE[0]); if (wide) { const left = (1012 - x0) * z + 44; p.style.left = left + 'px'; p.style.width = Math.min(310, w - left - 14) + 'px'; } p.dir = 'auto'; box.appendChild(r); box._race = { t: 0, r, p };
    G.sfx('travel');
  }
  function raceStep(dt) {
    const q = box._race; if (!q || q.end) return; q.t += dt; const k = clamp((q.t - 1.6) / 7, 0, 1);
    q.r.querySelectorAll('[data-w]').forEach(w => { const n = w._n || (w._n = w.getTotalLength()); w.style.strokeDasharray = n; w.style.strokeDashoffset = n * (1 - k); });
    q.r.querySelectorAll('[data-s]').forEach(s => { const w = q.r.querySelector(`[data-w=${s.dataset.s}]`), pt = w.getPointAtLength(w._n * k); s.setAttribute('x', pt.x); s.setAttribute('y', pt.y + 10); });
    if (k === 1) {
      q.end = true; q.p.textContent = G.tr(RACE[1]); G.sfx('landed');
      const b = el('button', 'suezNext', 'Next ▶'); b.type = 'button'; b.className = 'suezbtn'; b.onclick = e => { e.stopPropagation(); if (G.busy()) return; b.disabled = true; say(f('psDone') ? [[CAP, 'Welcome back to Suez, Davis. Good work!']] : BYE, finish); }; q.r.appendChild(b); b.focus({ preventScroll: true });
    }
  }
  const starsFor = n => n <= 3 ? 3 : n <= 8 ? 2 : 1;
  function finish() {
    const again = f('psDone'), st = starsFor(bumps), best = G.S.f.psStars || 0, coins = n => Math.floor(n / 3), more = Math.max(0, coins(got) - coins(G.S.f.psBarrels || 0));
    G.S.f.psDone = 1; G.S.f.psLeg = 0; G.S.f.psStars = Math.max(best, st); G.S.f.psBarrels = Math.max(got, G.S.f.psBarrels || 0);
    if (more) { G.S.coins = (G.S.coins || 0) + more; if (G.drawHud) G.drawHud(); }
    G.S.checks = G.S.checks || {}; const old = G.S.checks.suez; G.S.checks.suez = { title: TITLE, firstTry: Math.max(first, old ? old.firstTry : 0), total: 3 };
    if (!G.S.journal.some(p => p.title === TITLE)) G.S.journal.push({ title: TITLE, html: '<ul>' + IDEAS.map(x => `<li>${x}</li>`).join('') + '</ul>' });
    if (!again) G.give('canalshare', true); G.save(); G.sfx('star');
    G.panel(`<h2>⚓ You are in Suez!</h2><p class="suezstars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</p>
      <p>💥 Bumps: <b>${bumps}</b> &nbsp; <img class="suezbarrel" src="${barrelPic()}" alt=""> Barrels: <b>${got}</b>${more ? ` &nbsp; 🪙 New coins: <b>${more}</b>` : ''}</p>
      <h3>What you learned</h3><ul>${IDEAS.map(x => `<li>${x}</li>`).join('')}</ul>${again ? '' : '<p>📜 <b>New word:</b> share. 📄 Your journal has a new page.</p>'}`,
      [{ text: 'World map', fn: leave }, { text: 'Sail again', alt: true, fn: () => { open(); begin(); } }]);
  }

  /* ---------- moving ---------- */
  const hits = o => { const dv = o.type === 'steamer' || o.type === 'dredger' ? 30 : o.type === 'felucca' ? 10 : 0;
    for (const a of [34, 0, -34]) for (const b of dv ? [dv, 0, -dv] : [0]) { const ds = ship.s + a - (o.s + b), du = ship.u + a * ship.tilt * .9 - o.u; if (o.type === 'sand' ? (ds * ds) / 2500 + (du * du) / 1300 < 1 : Math.hypot(ds, du) < o.r + 9) return true; } return false; };
  function bump(o) {
    bumps++; legBumps++; stuck = .75; safe = 2.6; shake = .35; speed = Math.max(.76, speed * .94); counts(); G.sfx('hit');
    ship.push = o.u > centre(ship.s) ? -1 : 1; if (Math.abs(o.u - centre(ship.s)) < 8) ship.push = ship.u > o.u ? 1 : -1;
    msg({ sand: 'You hit the sand!', dredger: 'You hit the digging machine!', felucca: 'You hit a boat!', steamer: 'You hit a big ship!' }[o.type], 'bad', 1.8);
    if (legBumps >= 3) $('suezSkip').style.display = '';
  }
  function sail(dt) {
    const K = Object.assign({}, G.keys, G.touchKeys), less = K.ArrowLeft || K.ArrowUp || K.a || K.w, more = K.ArrowRight || K.ArrowDown || K.d || K.s;
    if (less || more) want = null;
    if (stuck > 0) { stuck -= dt; ship.vu = 0; ship.u += (ship.push || 0) * dt * 34; return; }
    safe = Math.max(0, safe - dt);
    let v = less || more ? (more ? 1 : -1) * 118 : want != null ? clamp((want - ship.u) * 5, -135, 135) : 0;
    ship.vu += (v - ship.vu) * Math.min(1, dt * 6);
    if (leg === 2 && ship.s > 380 && ship.s < L.len - 260) { wind += dt; ship.u += Math.sin(wind * .7) * 30 * dt; }
    ship.u += ship.vu * dt;
    const c0 = centre(ship.s), room = half(ship.s) - 15, off = ship.u - c0; let slow = 1;
    if (Math.abs(off) > room) { ship.u = c0 + Math.sign(off) * room; slow = .62; if (Math.random() < dt * 14) puffs.push({ s: ship.s + 20 - Math.random() * 60, u: ship.u + Math.sign(off) * 14, t: 0, sand: 1 }); }
    ship.s += 98 * speed * slow * dt * smooth((ship.s - SHIP_AT + 40) / 90);
    things.forEach(o => {
      if (o.type === 'felucca') o.u = centre(o.s) + (o.k + Math.sin(t * .75 + o.t0) * .55) * half(o.s);
      if (o.type === 'steamer' && o.s0 == null) o.s0 = o.s;
      if (o.type === 'steamer') { if (ship.s > o.s0 - 520 && warned !== o) { warned = o; G.sfx('millbell'); msg('A big ship is coming! Follow the green arrows.', '', 3.2); } if (warned === o || o.gone) { o.gone = 1; if (o.s > o.s0 - 40) o.s -= 26 * dt; } }
      if (!safe && Math.abs(o.s - ship.s) < 110 && hits(o)) bump(o);
    });
    barrels.forEach(b => { if (!b.got && Math.abs(b.s - ship.s) < 52 && Math.abs(b.u - ship.u) < 24) { b.got = 1; got++; counts(); G.sfx('coin'); puffs.push({ s: b.s, u: b.u, t: 0, star: 1 }); } });
    if (ship.s >= L.len + SHIP_AT - 40) stopAt();
  }
  function takeLane(dt) { // no steering here: the ship follows the lane the student picked
    lane.t += dt; const base = L.len + SHIP_AT - 40;
    if (lane.back) { lane.back -= dt; if (lane.back < 1.1) ship.s = Math.max(base, ship.s - 150 * dt); ship.u += (MID - ship.u) * Math.min(1, dt * 2.5); if (lane.back <= 0) { lane.back = 0; ship.s = base; ship.u = MID; say([L.wrong], ask); state = 'stop'; } return; }
    ship.s += 105 * dt; const k = smooth((ship.s - base) / 110) * (1 - smooth((ship.s - base - 330) / 90)), to = MID + lane.side * 58 * k; ship.vu = clamp((to - ship.u) * 5, -120, 120); ship.u += ship.vu * dt;
    if (!lane.ok && ship.s > base + 118) { lane.back = 1.9; shake = .35; ship.vu = 0; G.sfx('hit'); msg('This lane is full of sand.', 'bad', 1.8); }
    if (lane.ok && ship.s > base + 440) next();
  }

  /* ---------- the picture ---------- */
  const SAND = ['#e9c98d', '#e7c689', '#ebcc91'], WATER = ['#2f9db0', '#2e9aae', '#309fb2'];
  function draw() {
    if (!box || state === 'race') return; size();
    cam = ship.s - SHIP_AT + (wide ? 20 : 0); const sh = shake > 0 && G.motionEnabled && G.motionEnabled() ? Math.round(Math.sin(G.t * 60) * 2) : 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; if (sh) c.translate(sh, 0);
    const s0 = Math.floor(cam / 4) * 4 - 4, s1 = cam + LONG + 4, fork = L.len + 262, step = 4;
    for (let s = s0; s < s1; s += step) {
      const q = s / step, m = centre(s), h = half(s), w = shore(s), j = Math.round((hash(q >> 1, 7) - .5) * 5), a = m - w + j, b = m + w + Math.round((hash(q >> 1, 9) - .5) * 5);
      strip(s, -4, step, ACROSS + 8, SAND[Math.floor(hash(q >> 2, 1) * 3)]);
      if (a > 0) { strip(s, a - 9, step, 9, '#d6ae6c'); strip(s, a - 3, step, 3, '#b98c50'); } if (b < ACROSS) { strip(s, b, step, 9, '#d6ae6c'); strip(s, b, step, 3, '#b98c50'); }
      strip(s, a, step, b - a, '#6cc5bd');                                                     // shallow water by the land
      strip(s, a, step, 2, '#d8f3e6'); strip(s, b - 2, step, 2, '#d8f3e6');
      strip(s, m - h + j * .5, step, h * 2, '#45b0b8'); strip(s, m - h + 7, step, h * 2 - 14, WATER[Math.floor(hash(q >> 2, 3) * 3)]);
      if (s > fork - 170 && s < fork + 170) { const k = Math.sqrt(1 - Math.pow((s - fork) / 170, 2)) * 27; strip(s, m - k - 8, step, k * 2 + 16, '#6cc5bd'); strip(s, m - k, step, k * 2, SAND[q & 1]); strip(s, m - k, step, 3, '#b98c50'); strip(s, m + k - 3, step, 3, '#b98c50'); }
    }
    // dots in the sand and light on the water
    for (let s = Math.floor(s0 / 13) * 13; s < s1; s += 13) for (let i = 0; i < 14; i++) {
      const g = Math.round(s / 13), u = hash(g, i + 20) * ACROSS, d = Math.abs(u - centre(s)), w = shore(s);
      if (d > w + 11) strip(s, u, 1 + (i & 1), 3, i % 3 ? '#cfa766' : '#f8e4b8');
      else if (d < w - 6) { const on = Math.sin(t * 1.6 + g * 1.3 + i * 2.1); if (on > .25) { const n = 5 + (i % 3) * 3; if (wide) { c.fillStyle = 'rgba(214,246,240,.55)'; c.fillRect(Math.round(s - cam), Math.round(u), n, 1); } else { c.fillStyle = 'rgba(214,246,240,.55)'; c.fillRect(Math.round(u + Math.sin(t + i) * 2), Math.round(LONG - (s - cam)), n, 1); } } }
    }
    // green arrows on the water where a big ship passes
    things.forEach(o => { if (o.type !== 'steamer') return; const base = o.s0 == null ? o.s : o.s0; for (let i = 0; i < 7; i++) { const s = base - 230 + i * 62, u = centre(s) - Math.sign(o.k) * (half(s) - 28); if (s < s0 || s > s1) continue; const lit = Math.floor(t * 5) % 7 === i;
      for (let y = 0; y < 9; y++) { strip(s - y * 1.4, u - 1 - y, 5, 2, lit ? '#d8ffb0' : '#6fdc6a'); strip(s - y * 1.4, u - 1 + y, 5, 2, lit ? '#d8ffb0' : '#6fdc6a'); } } });
    things.forEach(o => { if (o.type !== 'sand' || o.s < s0 - 60 || o.s > s1 + 60) return; for (let d = -48; d < 48; d += 2) { const k = Math.sqrt(1 - d * d / 2304), n = k * 34 + (hash(Math.round(o.s + d) >> 2, 5) - .5) * 5; strip(o.s + d, o.u - n - 5, 2, n * 2 + 10, '#7fd0c0'); }
      for (let d = -40; d < 40; d += 2) { const n = Math.sqrt(1 - d * d / 1600) * 27 + (hash(Math.round(o.s + d) >> 2, 6) - .5) * 4; strip(o.s + d, o.u - n, 2, n * 2, '#edcf92'); } });
    things.forEach(o => { if (o.type === 'sand' && o.s > s0 - 60 && o.s < s1 + 60) for (let i = 0; i < 22; i++) { const d = (hash(o.s, i) - .5) * 66, n = (hash(o.s, i + 40) - .5) * 40 * Math.sqrt(1 - d * d / 1600); strip(o.s + d, o.u + n, 2, 3, i % 3 ? '#d3ad69' : '#faeac2'); } });
    // buoys show the deep water in the lakes
    for (let s = Math.ceil(s0 / 70) * 70; s < s1 + 20; s += 70) for (const d of [-1, 1]) if (shore(s) > half(s) + 22 && s < L.len + 60) stand(SPR.buoy(), s, centre(s) + d * (half(s) + 2) + Math.sin(t * 2 + s) * 1);
    barrels.forEach(b => { if (!b.got && b.s > s0 - 20 && b.s < s1 + 20) stand(SPR.barrel(), b.s + Math.sin(t * 2.4 + b.t0) * 2, b.u); });
    // wake and smoke
    if (state === 'sail' && stuck <= 0 || state === 'lane' && !lane.back) if (!wakes.length || t - wakes[wakes.length - 1].t0 > .09) wakes.push({ s: ship.s - 42, u: ship.u - ship.tilt * 40, t0: t });
    wakes = wakes.filter(w => t - w.t0 < 1.7); wakes.forEach(w => { const a = (t - w.t0) / 1.7, d = 6 + a * 24; c.globalAlpha = (1 - a) * .75; strip(w.s, w.u - d, 7, 3, '#eafaf4'); strip(w.s, w.u + d - 3, 7, 3, '#eafaf4'); if (a < .35) strip(w.s, w.u - 5, 6, 10, '#c9efe6'); c.globalAlpha = 1; });
    things.forEach(o => { if (o.type === 'sand' || o.s < s0 - 60 || o.s > s1 + 60) return; if (o.type === 'felucca') put(SPR.felucca(), o.s, o.u, Math.cos(t * .75 + o.t0) * .22); else if (o.type === 'dredger') { put(SPR.dredger(), o.s, o.u, 0); } else put(SPR.steamer(), o.s, o.u, Math.PI); });
    ship.tilt += (clamp(ship.vu / 330, -.36, .36) - ship.tilt) * .14;
    if (!(safe > 0 && stuck <= 0 && Math.floor(t * 9) % 2)) put(SPR.ship(), ship.s, ship.u, ship.tilt);
    for (let i = 0; i < 6; i++) { const a = (t * .55 + i / 6) % 1, [x, y] = at(ship.s - 6 - a * 52, ship.u + Math.sin(i * 2 + t) * 4 * a + a * 12); c.fillStyle = `rgba(70,64,66,${(1 - a) * .55})`; const r = Math.round(3 + a * 7); c.fillRect(Math.round(x - r), Math.round(y - r + 1), r * 2, r * 2 - 2); c.fillRect(Math.round(x - r + 1), Math.round(y - r), r * 2 - 2, r * 2); }
    // everything that stands on the land, far things first
    props.filter(p => p.s > s0 - 70 && p.s < s1 + 70).sort((a, b) => wide ? a.u - b.u : b.s - a.s).forEach(p => stand(SPR[p.type](p.v), p.s, p.u));
    if (fork > s0 - 170 && fork < s1 + 170) [[-90, 'palm', .2], [0, 'hut', 0], [80, 'palm', .8], [40, 'rock', .2]].forEach(([d, n, v]) => stand(SPR[n](v), fork + d, centre(fork + d) + (n === 'rock' ? 12 : 0)));
    puffs = puffs.filter(p => (p.t += 1 / 60) < .7); puffs.forEach(p => { c.globalAlpha = 1 - p.t / .7; for (let i = 0; i < 6; i++) { const [x, y] = at(p.s + Math.cos(i * 1.05) * p.t * 40, p.u + Math.sin(i * 1.05) * p.t * 40); c.fillStyle = p.star ? '#ffe27a' : '#e9c98d'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 4, 4); } c.globalAlpha = 1; });
    if (leg === 2) storm(c.canvas.width, c.canvas.height);
  }
  let veil = null;
  function storm(w, h) { // the ship always stays easy to see
    const k = smooth((ship.s - 300) / 200) * smooth((L.len - 200 - ship.s) / 200); if (k <= 0) return; const [x, y] = at(ship.s + 90, ship.u);
    veil = c.createRadialGradient(x, y, 60, x, y, 330); veil.addColorStop(0, `rgba(222,176,104,${.08 * k})`); veil.addColorStop(1, `rgba(214,164,92,${.74 * k})`); c.fillStyle = veil; c.fillRect(-4, -4, w + 8, h + 8);
    const d = Math.sin(wind * .7) > 0 ? 1 : -1, go = G.motionEnabled && !G.motionEnabled() ? 0 : t * 330 * d; c.fillStyle = `rgba(255,236,190,${.6 * k})`;
    for (let i = 0; i < 46; i++) { const speedy = .6 + hash(i, 3) * .8; let p = (hash(i, 1) * 900 + go * speedy) % (wide ? h + 40 : w + 40); if (p < 0) p += wide ? h + 40 : w + 40; p -= 20; const o = hash(i, 2) * (wide ? w : h); if (wide) c.fillRect(Math.round(o), Math.round(p), 1, 14); else c.fillRect(Math.round(p), Math.round(o), 14, 1); }
  }

  /* ---------- the scene ---------- */
  G.scenes.portsaid = {
    enter() {
      G.bar(true); G.setPlace('Port Said, Egypt · 1886'); G.setGoal('Steer the ship to Suez.'); G.song('realm6'); open(); build(0); cam = 0; ship.s = SHIP_AT; ship.u = MID; ship.vu = ship.tilt = 0; state = 'wait'; progress();
      const at0 = G.S.f.psLeg || 0, fresh = () => { bumps = got = total = first = 0; begin(); };
      if (at0 > 0 && at0 < 3) return G.choose(BOY, 'Welcome back, Davis! The ship waited for you.', [
        { text: 'Go on from the last stop', fn: () => { const p = G.S.psRun || {}; bumps = p.bumps || 0; got = p.got || 0; first = p.first || 0; total = 0; counts(); start(at0); } }, { text: 'Start again from Port Said', fn: fresh }, { text: 'Not now', fn: leave }]);
      if (f('psMet')) return G.choose(BOY, 'Hello, Davis! Do you want to steer the ship again?', [{ text: 'Yes, let’s go!', fn: fresh }, { text: 'Not now', fn: leave }]);
      say(INTRO, () => { G.S.f.psMet = 1; G.save(); fresh(); });
    },
    leave() { state = 'off'; close(); },
    update(dt) {
      if (!box) return; t += dt; shake = Math.max(0, shake - dt); if (msgT > 0 && (msgT -= dt) <= 0) hideMsg();
      if (state === 'wait') { if (!G.busy()) this.enter(); return; } // the first question was closed with Escape
      if (state === 'sail') sail(dt); else if (state === 'lane') takeLane(dt); else if (state === 'race') raceStep(dt);
      if (state === 'sail' || state === 'lane') { progress(); G.S.psRun = { bumps, got, first }; }
    },
    draw() { if (G.busy()) t += 1 / 60; draw(); },
    click() { }, move() { }, key(k) { if (state === 'ask') { const b = document.querySelectorAll('#suezAsk .lanes button'), i = /^(ArrowLeft|ArrowUp|a|w|1)$/.test(k) ? 0 : /^(ArrowRight|ArrowDown|d|s|2)$/.test(k) ? 1 : -1; if (i >= 0 && b[i]) b[i].focus(); } }
  };
  G.suez = () => ({ state, leg, s: ship.s, u: ship.u, len: L && L.len, bumps, got, total, first, wide, LONG, centre: L && centre(ship.s), half: L && half(ship.s), things, barrels, set: o => Object.assign(ship, o), steer: u => { want = u; } }); // for tests

  /* ---------- world map and hint ---------- */
  Object.assign(G.WORLD.nodes.portsaid, { name: 'Port Said, Egypt · 1886', game: true, done: () => f('psDone'), stars: () => { const n = G.S.f.psStars || 0; return n ? '★'.repeat(n) + '☆'.repeat(3 - n) : ''; }, enter: () => G.go('portsaid') });
  const hint = G.hint;
  G.hint = function () {
    if (G.sceneName !== 'portsaid') return hint.apply(this, arguments);
    G.sfx('talk'); if (state === 'ask') return say([L.wrong[0] === BOY ? L.wrong : [BOY, 'Think about where this ship is going.']].map(([w, x]) => [w, x.replace(/^No[.!] /, '')]));
    say([[BOY, G.phone ? 'Drag your finger left or right. The ship follows your finger.' : 'Move the mouse over the water. The ship follows it. The arrow keys work too.'], [BOY, 'The barrels show you a safe way.']]);
  };
})();
