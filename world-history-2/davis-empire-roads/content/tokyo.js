/* Davis Unit 4 · Tokyo mini-game: lay the track for Japan's railway, 1872 to 1895 (Claude, 2026-12-27).
   Gabriel: "make Tokyo a mini-game". Tokyo used to be only a history card.
   The train goes by itself and Davis turns the pieces of track in front of it. Three short trips, each some years later:
   1872 Yokohama -> Tokyo, 1885 Takasaki -> Yokohama (silk), 1894 Tokyo -> Hiroshima (soldiers). The same family grows older.
   At the end of each trip there is one question with two tracks: the right one goes into a tunnel, and the tunnel goes to a later year.
   Nobody can lose: when a piece is wrong, the train stops and waits. Davis can leave at any time and go on later from the last trip.
   One file for both games (the computer game and the phone version), like content/portsaid.js: it brings its own picture layer, #tokyo.
   Upright screen = the train goes up; wide screen = it goes to the right.
   Writing rule: short sentences, everyday words, no idioms. Spanish and Dari: content/tokyo-locales.js.

   Facts used (checked 2026-12-27): Perry's warships 1853; new government 1868; Shimbashi-Yokohama line opened 14 Oct 1872, 29 km,
   53 minutes, partly on a bank in the sea, the first drivers were foreigners; the line that joined Takasaki to Yokohama through
   Shinagawa opened in 1885; mill workers were mostly under 20, shifts of twelve hours or more, low pay; the railway reached Hiroshima
   in June 1894 and the war with China began that summer; Japan sent warships and made Korea sign a treaty in 1876;
   China gave Taiwan to Japan in 1895. Hana and her family are invented. */
(function () {
  const G = window.G, $ = G.$, HANA = 'Hana', DAD = 'Mr. Sato', KEN = 'Kenji';
  const f = k => !!G.S.f[k], say = (lines, done) => G.say(lines.map(([who, text]) => ({ who, text })), done);

  /* ---------- pictures: loaded here, so the picture list in content/assets.js stays as it is ---------- */
  G.PLAY_ASSETS = G.PLAY_ASSETS || {};
  ['face-hana10', 'face-hana23', 'face-hana32', 'face-sato', 'face-sato-old', 'face-kenji', 'item-satohat'].forEach(n => {
    const src = 'assets/play/' + n + '.webp', slot = n + '.png';
    if (G.phone) { G.PLAY_ASSETS[slot] = src; return; } // the phone game loads a picture when it is needed
    const im = new Image(); im.slot = slot; im.onload = () => { G.imgs[slot] = im; }; im.src = src;
  });
  const ages = n => Object.assign(G.FACES, { [HANA]: ['face-hana10.png', 'face-hana23.png', 'face-hana32.png'][n], [DAD]: n < 2 ? 'face-sato.png' : 'face-sato-old.png', [KEN]: 'face-kenji.png' });
  ages(0);
  G.ITEMS.satohat = { name: 'Mr. Sato’s hat', icon: '🎩', img: 'item-satohat.png', word: 'Modernize', def: 'To change to new ways and new machines.',
    look: 'A black hat from Japan. Mr. Sato sold his sword to buy it.' };

  /* ---------- the words ---------- */
  const TITLE = 'Japan: the country that changed fast';
  const HOW = G.phone ? 'Tap the yellow pieces to turn them. Make one long track.' : 'Click the yellow pieces to turn them. Make one long track.';
  const LEGS = [
    { from: 'Yokohama, Japan · 1872', place: 'Tokyo, Japan · 1872', len: 21, forks: 1, cows: 1, rocks: 0, mix: .62, speed: .5, msg: HOW,
      open: [
        ['Davis', 'I smell the sea. Where am I?'],
        [HANA, 'This is Yokohama, in Japan. I am Hana. I am ten years old.'],
        [HANA, 'This is my father. He was a samurai, a soldier with a sword.'],
        ['Davis', 'A samurai! Where is your sword?'],
        [DAD, 'I sold it. I bought this hat.'],
        ['Davis', 'It is a very good hat.'],
        [DAD, 'Thank you. Now I build the new train line to Tokyo. But the track is not ready!'],
        [HANA, 'Help us, Davis! Turn the pieces of track. Then the train can go.']],
      story: [
        [HANA, 'We are in Tokyo! This trip takes almost a day on foot. The train takes one hour.'],
        ['Davis', 'Why is Japan building trains so fast?'],
        [DAD, 'When I was a boy, Japan was closed. Only a few foreign ships could come.'],
        [DAD, 'In 1853, American warships came with big guns. They said: open your country!'],
        [DAD, 'We saw the British beat China in a war. We were afraid. We did not want that here.'],
        [DAD, 'So in 1868, Japan got a new government. It wanted to <b>modernize</b>.'],
        [HANA, 'Modernize means: change to new ways and new machines. Trains, factories, schools and a strong army!']],
      q: 'Why did Japan want to modernize?', yes: 'To be strong and stay free', no: 'To make its old ships look nice',
      right: 'Yes. Japan did not want a strong country to control it.', wrong: [DAD, 'No. Think about the American warships. We were afraid.'] },
    { from: 'Takasaki, Japan · 1885', place: 'Yokohama, Japan · 1885', len: 25, forks: 2, cows: 2, rocks: 0, mix: .72, speed: .56, msg: 'Touch the blue circle to change the way. The long way has boxes of silk.',
      open: [
        ['Davis', 'That was a long tunnel. Wait. Hana? You are tall!'],
        [HANA, 'Davis! It is 1885. I am 23 years old now. You look the same!'],
        ['Davis', 'I drink a lot of water.'],
        [HANA, 'I work in a <b>silk</b> factory. Silk is a soft, shiny cloth. A small worm makes the thread.'],
        ['Davis', 'A worm made your ribbon?'],
        [HANA, 'Yes. Many worms.'],
        [HANA, 'This train takes our silk to the ships in Yokohama. Is the track ready?'],
        [DAD, 'Yes! But my cow is on it.']],
      story: [
        [HANA, 'We are in Yokohama. Big ships take our silk to America and Europe.'],
        ['Davis', 'Is it hard to work in the silk factory?'],
        [HANA, 'Yes. Most of the workers are girls. We work twelve hours or more every day. The pay is low.'],
        [DAD, 'Japan sells the silk. Then it has money to buy machines, trains and ships.'],
        [DAD, 'The farmers pay too. Their taxes are very high.'],
        [HANA, 'Japan gets rich. But my hands hurt every night.']],
      q: 'How did Japan get money to buy machines?', yes: 'It sold silk', no: 'America gave it a big present',
      right: 'Yes. Girls like Hana made the silk, and Japan sold it.', wrong: [HANA, 'No. Nobody gave us money. Think about my work.'] },
    { from: 'Tokyo, Japan · 1894', place: 'Hiroshima, Japan · 1894', len: 28, forks: 2, cows: 1, rocks: 3, mix: .78, speed: .62, msg: 'It is night. Look for big rocks on the track!',
      open: [
        [HANA, 'Hello, Davis. It is 1894. This is my little brother, Kenji.'],
        [KEN, 'I am a soldier now. This train takes us to the ships.'],
        ['Davis', 'A soldier? Is there a war?'],
        [KEN, 'Yes. Japan is fighting China. Do not worry, Hana. I will come home.'],
        ['Davis', 'I do not want to take him to a war.'],
        [HANA, 'I do not want it either. But nobody asked me.'],
        [DAD, 'It is dark. Rocks fall on the track at night. Please be careful with my son.']],
      story: [
        [KEN, 'This is Hiroshima. I see the ships. Goodbye, Father. Goodbye, Hana.'],
        ['Davis', 'Why are Japan and China fighting?'],
        [DAD, 'Both countries want to control <b>Korea</b>.'],
        [HANA, 'In 1876, Japan sent warships to Korea. We said: open your country!'],
        ['Davis', 'Wait. The Americans did that to you!'],
        [HANA, 'Yes. It is the same thing. I was afraid of those ships. Now the ships are ours.']],
      q: 'What did Japan do when it was strong?', yes: 'It used warships against Korea', no: 'It gave all of its new warships to Korea',
      right: 'Yes. Japan did not want to be controlled. Then it controlled others.', wrong: [HANA, 'No. Think about 1876. Our warships went to Korea.'] }];
  const STREET = ['This is Tokyo in 1853. People called it Edo.', 'This is Tokyo in 1895. The city changed in only 42 years. Mr. Sato saw all of it.'];
  const BYE = [
    [HANA, 'It is 1895, Davis. Japan won the war. China had to give us Taiwan.'],
    [HANA, 'Nobody asked the people of Taiwan.'],
    ['Davis', 'And Kenji? Did he come home?'],
    [HANA, 'Yes. He is home. But he is very quiet now.'],
    [DAD, 'When I was young, we were afraid of strong countries. Now other countries are afraid of us.'],
    ['Davis', 'Is that better?'],
    [DAD, 'I think about that every day. Here, Davis. Take my hat.'],
    ['Davis', 'Your hat? But you love that hat!'],
    [DAD, 'It is fine. I have six hats.']];
  const IDEAS = [
    'In <b>1853</b>, American warships came to Japan. They forced Japan to open its ports.',
    'In <b>1868</b>, Japan got a new government. It wanted to <b>modernize</b>, so no strong country could control Japan. This time is called the <b>Meiji</b> period.',
    'Japan sold <b>silk</b> to buy machines. Girls and young women made the silk. They worked long days for low pay. Farmers paid high taxes.',
    'Then Japan used its new power on others. In <b>1876</b>, its warships forced Korea to open its ports. In <b>1895</b>, it took Taiwan from China.'];

  /* ---------- look of the layer ---------- */
  const css = document.createElement('style');
  css.textContent = `
  #tokyo { position:absolute; left:0; top:0; width:960px; height:540px; z-index:2; overflow:hidden; background:#86b562; touch-action:none; font-family:Georgia,'Times New Roman',serif; }
  #tokyo canvas { position:absolute; left:0; top:0; width:100%; height:100%; image-rendering:pixelated; touch-action:none; cursor:pointer; }
  #tkTop { position:absolute; left:50%; top:46px; transform:translateX(-50%); width:min(430px,calc(100% - 24px)); pointer-events:none; }
  #tkBar { position:relative; height:26px; margin:0 14px; } #tkBar::before { content:''; position:absolute; left:0; right:0; top:14px; height:6px; border-radius:3px; background:#fff3d3; box-shadow:0 0 0 3px #20180ecc; }
  #tkBar i { position:absolute; top:10px; width:14px; height:14px; margin-left:-7px; border-radius:50%; background:#fff8e6; border:3px solid #7a5a2a; box-sizing:border-box; } #tkBar i.on { background:#ffc928; }
  #tkBar b { position:absolute; top:-5px; margin-left:-13px; font-size:23px; line-height:1; transform:scaleX(-1); filter:drop-shadow(0 1px 1px #000); }
  #tkRow { display:flex; justify-content:center; gap:8px; margin-top:6px; } #tkRow span { background:#20180ed9; color:#fff3d3; font:bold 15px system-ui; padding:3px 11px; border-radius:12px; } #tkRow img, .tkbox { height:17px; vertical-align:-3px; image-rendering:pixelated; }
  .in-tokyo:has(#talk:not(.hidden)) #tkLeave { visibility:hidden; }
  #tkMsg { position:absolute; left:50%; top:112px; transform:translateX(-50%); width:max-content; max-width:calc(100% - 28px); box-sizing:border-box; padding:9px 18px; border-radius:14px; background:#fff8e6; border:3px solid #c98a1b; color:#2b2116; font-size:19px; line-height:1.3; text-align:center; pointer-events:none; box-shadow:0 4px 14px #0007; }
  #tkMsg.good { background:#e8f7dc; border-color:#3f7a35; } #tkMsg.bad { background:#ffe9dc; border-color:#b9441f; }
  #tokyo.wide #tkMsg { top:auto; bottom:14px; max-width:560px; }
  .tkbtn { position:absolute; min-height:46px; padding:8px 15px; border-radius:23px; border:2px solid #c8a367; background:#20180ee6; color:#fff0cb; font:bold 16px Georgia,serif; cursor:pointer; }
  #tkLeave { left:12px; bottom:12px; } #tkSkip { right:12px; bottom:12px; }
  #tkAsk { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px; padding:90px 16px 70px; box-sizing:border-box; background:#1a140c66; }
  #tkAsk p { margin:0; max-width:560px; padding:12px 20px; border-radius:14px; background:#fff8e6; border:3px solid #5a4127; color:#2b2116; font-size:23px; line-height:1.3; font-weight:bold; text-align:center; }
  #tkAsk .lanes { display:flex; gap:14px; width:100%; max-width:560px; }
  #tkAsk .lanes button { flex:1; min-height:104px; padding:12px 10px; border-radius:14px; border:4px solid #5a4127; background:linear-gradient(#ffe39a,#f0bf4c); color:#2b2116; font:bold 20px/1.25 Georgia,serif; cursor:pointer; box-shadow:0 5px 0 #5a4127; }
  #tkAsk .lanes button:hover { filter:brightness(1.06); } #tkAsk .lanes button:focus-visible, .tkbtn:focus-visible { outline:3px solid #56b5ff; outline-offset:2px; } #tkAsk .lanes button i { display:block; font-style:normal; font-size:28px; line-height:1.1; }
  #tokyo.wide #tkAsk .lanes { flex-direction:column; max-width:460px; } #tokyo.wide #tkAsk .lanes button { min-height:70px; display:flex; align-items:center; justify-content:center; gap:12px; }
  #tkDark { position:absolute; inset:0; background:#0c0906; opacity:0; pointer-events:none; display:flex; align-items:center; justify-content:center; color:#ffe9b8; font-size:56px; font-weight:bold; }
  #tkStreet { position:absolute; inset:0; pointer-events:none; } #tkStreet button { pointer-events:auto; left:50%; bottom:14px; transform:translateX(-50%); min-width:170px; background:#f3c34a; color:#2b2116; border-color:#5a4127; }
  #tkStreet p { position:absolute; left:50%; top:52px; transform:translateX(-50%); width:calc(100% - 28px); max-width:600px; box-sizing:border-box; margin:0; padding:12px 18px; border-radius:14px; background:#fff8e6; border:3px solid #5a4127; color:#2b2116; font-size:20px; line-height:1.35; text-align:center; }
  .in-tokyo #hud, .in-tokyo #bSwing, .in-tokyo #stick, .in-tokyo #acts, .in-tokyo #touchControls { display:none !important; }
  .tkstars { font-size:44px; letter-spacing:6px; text-align:center; margin:4px 0; color:#e0a11b; }
  .large-text #tkMsg { font-size:23px; } .large-text #tkAsk p { font-size:27px; } .large-text #tkAsk .lanes button { font-size:24px; }
  .tkphone#tokyo { right:0; bottom:calc(var(--dock) + var(--sb)); width:auto; height:auto; }
  .tkphone #tkTop { top:calc(64px + var(--st)); } .tkphone #tkMsg { top:calc(136px + var(--st)); font-size:20px; } .tkphone #tkStreet p { top:calc(66px + var(--st)); }
  .tkphone #tkLeave { left:calc(12px + var(--sl)); } .tkphone #tkSkip { right:calc(12px + var(--sr)); }
  .in-tokyo.goal-open #tkTop { visibility:hidden; }
  .land .tkphone#tokyo { right:calc(var(--side) + var(--sr)); bottom:0; } .land .tkphone #tkTop { top:calc(10px + var(--st)); } .land .tkphone #tkAsk { padding:60px 80px 14px; gap:10px; } .land .tkphone #tkStreet p { top:calc(8px + var(--st)); left:calc(50% + 40px); width:calc(100% - 270px); font-size:17px; } .land .tkphone#tokyo.wide #tkMsg { font-size:17px; max-width:calc(100% - 210px); }
  `;
  document.head.appendChild(css);

  /* ---------- small helpers ---------- */
  const T = 56, ROWS = 5, NOSE = .42; // a piece of track is 56 dots; NOSE = from the middle of the engine to its front, in pieces
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  // four ways: 0 = forward, 1 = to the right of the train, 2 = back, 3 = to the left. i = pieces forward, j = pieces across
  const DI = [1, 0, -1, 0], DJ = [0, 1, 0, -1], opp = d => (d + 2) % 4;
  let leg = 0, L, seg = [], end = 0, props = [], seed = 1;

  /* ---------- the track: made new for every trip ----------
     seg = the road in order. A fork is { sw, a: straight way, b: long way with boxes, merge, pick }. way = the pieces the train will use. */
  let way = [];
  const piece = (i, j, from, to, o) => Object.assign({ i, j, from, to, curve: opp(from) !== to, rot: 0, ang: 0, fixed: false, block: null, box: false }, o); // from, to = sides of the piece
  const need = p => p.curve ? ((p.from + 1) % 4 === p.to ? p.from : p.to) : p.to % 2;       // the turn that makes it fit
  const fits = p => p.fixed || (p.curve ? p.rot % 4 === need(p) : p.rot % 2 === need(p));
  const ready = p => !p.block && fits(p);
  const settle = p => { p.rot = need(p); p.ang = p.rot; return p; };
  function build(n) {
    leg = n; L = LEGS[n]; seed = Math.floor(Math.random() * 1e6); seg = []; props = []; const r = Math.random;
    const lone = []; let i = -6, j = 2, forks = 0, last = 0;
    const add = (p, o) => { settle(p); Object.assign(p, o || {}); seg.push(p); return p; };
    for (; i < 3; i++) add(piece(i, 2, 2, 0, { fixed: true }));
    while (i < L.len) {
      if (forks < L.forks && i >= 5 + forks * Math.floor((L.len - 7) / L.forks)) { // a fork: the short way is ready, the long way has boxes
        const d = j === 0 ? 1 : j === 4 ? 3 : r() < .5 ? 1 : 3, k = j + (d === 1 ? 1 : -1), a = [], b = [];
        for (let q = 1; q <= 4; q++) a.push(settle(piece(i + q, j, 2, 0, { fixed: true })));
        b.push(settle(piece(i, k, opp(d), 0))); for (let q = 1; q <= 4; q++) b.push(settle(piece(i + q, k, 2, 0, { box: q > 1 }))); b.push(settle(piece(i + 5, k, 2, opp(d))));
        b.forEach((p, q) => { if (q === 0 || q === 5 || r() < .5) jumble(p); });
        seg.push({ sw: settle(piece(i, j, 2, 0, { fixed: true, kind: 'switch', side: d })), a, b, merge: settle(piece(i + 5, j, 2, 0, { fixed: true, kind: 'merge', side: d })), pick: 0 });
        forks++; i += 6; last = 0; continue;
      }
      if (last < 1 || r() < .3) { const p = add(piece(i, j, 2, 0)); lone.push(p); i++; last++; continue; }
      let to = j; while (to === j) to = clamp(j + (r() < .5 ? -1 : 1) * (r() < .6 ? 1 : 2), 0, 4);
      jog(to); last = 0;
    }
    function jog(to) { const d = to > j ? 1 : 3; add(piece(i, j, 2, d)); for (let q = j + DJ[d]; q !== to; q += DJ[d]) add(piece(i, q, opp(d), d)); add(piece(i, to, opp(d), 0)); j = to; i++; }
    if (j !== 2) jog(2);
    // which pieces are turned the wrong way, and which have a cow or a rock on them
    seg.forEach(p => { if (!p.sw && !p.fixed && r() < L.mix) jumble(p); });
    let first = seg.find(p => !p.sw && !p.fixed); if (first && fits(first)) jumble(first);
    const free = lone.filter(p => p.i > 5); const drop = (type, hp) => { if (free.length) free.splice(Math.floor(r() * free.length), 1)[0].block = { type, hp }; };
    for (let q = 0; q < L.cows; q++) drop('cow', 1); for (let q = 0; q < L.rocks; q++) drop('rock', 3);
    // the station, and then the two tracks of the question
    end = i + 2; for (; i < end + 1; i++) add(piece(i, 2, 2, 0, { fixed: true }));
    const q = settle(piece(i, 2, 2, 0, { fixed: true, kind: 'ask' })), arm = d => { const a = [settle(piece(i, 2 + DJ[d], opp(d), 0, { fixed: true }))]; for (let k = 1; k < 7; k++) a.push(settle(piece(i + k, 2 + DJ[d], 2, 0, { fixed: true }))); return a; };
    seg.push({ ask: q, arms: [arm(3), arm(1)], pick: -1 }); link();
    scenery();
    function jumble(p) { p.rot = need(p) + (p.curve ? 1 + Math.floor(r() * 3) : 1); p.ang = p.rot; }
  }
  function link() { // the road as the switches stand now
    way = []; seg.forEach(p => {
      if (p.sw) { const long = p.pick, d = p.sw.side; p.sw.to = long ? d : 0; p.merge.from = long ? d : 2; way.push(p.sw, ...(long ? p.b : p.a), p.merge); }
      else if (p.ask) { p.ask.to = p.pick < 0 ? 0 : p.pick ? 1 : 3; way.push(p.ask); if (p.pick >= 0) way.push(...p.arms[p.pick]); }
      else way.push(p);
    });
    way.forEach(p => { p.curve = opp(p.from) !== p.to; });
  }
  const all = () => seg.flatMap(p => p.sw ? [p.sw, ...p.a, ...p.b, p.merge] : p.ask ? [p.ask, ...p.arms[0], ...p.arms[1]] : [p]);

  /* ---------- the train ---------- */
  let d = 0, state = 'off', t = 0, waits = 0, legWaits = 0, got = 0, first = 0, taught = false, held = null, steam = false, fast = false, speed = 0, sel = null, keysOn = false, shake = 0, msgT = 0, lane = null, puffs = [], bits = [], gone = [], dark = 0, darkTo = 0, afterDark = null, street = null, box = null, cv, c, wide = false, LONG = 500, WIDEU = T * ROWS, OFF = 0, cam = 0, tiles = [];
  // where a point of the road is: x counts pieces along the way
  function spot(x) {
    const k = clamp(Math.floor(x), 0, way.length - 1), p = way[k], q = clamp(x - k, 0, 1), cs = (p.i + .5) * T, cu = (p.j + .5) * T, a = [DI[p.from], DJ[p.from]], b = [DI[p.to], DJ[p.to]];
    if (opp(p.from) === p.to) return { s: cs + (q - .5) * T * b[0], u: cu + (q - .5) * T * b[1], hs: b[0], hu: b[1] };
    const w = q * Math.PI / 2, C = Math.cos(w) / 2, S = Math.sin(w) / 2;
    return { s: cs + T * ((a[0] + b[0]) / 2 - b[0] * C - a[0] * S), u: cu + T * ((a[1] + b[1]) / 2 - b[1] * C - a[1] * S), hs: b[0] * S - a[0] * C, hu: b[1] * S - a[1] * C };
  }
  const nose = () => Math.floor(d + NOSE), todo = () => { const n = nose(); for (let k = n + 1; k < way.length; k++) if (!ready(way[k])) return way[k]; return null; };
  const endAt = () => way.findIndex(p => p.kind === 'ask') - 1.2;

  function ride(dt) {
    const stop = endAt(), nx = Math.floor(d + NOSE + .05), p = way[nx];
    if (p && !ready(p)) {
      d = Math.min(d, nx - NOSE); speed = 0; steam = false;
      if (held !== p) { held = p; if (taught) { waits++; legWaits++; counts(); G.sfx('no'); }
        msg(p.block ? (p.block.type === 'cow' ? 'A cow is on the track! Touch the cow.' : 'A rock is on the track! Hit it three times.') : taught ? 'The train is waiting. Turn this piece.' : HOW, taught ? 'bad' : '', taught ? 3 : 60);
        if (legWaits >= 3) $('tkSkip').style.display = ''; }
      return;
    }
    if (held) { held = null; hideMsg(); G.sfx('whoosh'); }
    let clear = 0; for (let k = nx; k < nx + 6 && k < way.length && ready(way[k]); k++) clear++;
    const full = clear >= 6 || nx + clear >= way.length; if (full && !steam && d > 1 && d < stop - 4) msg('The track is ready. Full speed!', 'good', 1.6); steam = full;
    const want = fast ? 3.4 : L.speed * (full && d > .5 ? 2.1 : 1) * clamp((stop - d) / 1.2 + .25, .25, 1);
    speed += clamp(want - speed, -dt * 3, dt * (fast ? 3 : .9)); d = Math.min(stop, d + speed * dt);
    const here = way[Math.floor(d)]; if (here && here.box) { here.box = false; got++; counts(); G.sfx('coin'); spark(here, '#ffe27a'); }
    if (d >= stop - .01) arrive();
  }
  function spark(p, col) { for (let i = 0; i < 8; i++) bits.push({ s: (p.i + .5) * T, u: (p.j + .5) * T, a: i * .785, t: 0, col }); }

  /* ---------- turning, moving the cow, breaking the rock ---------- */
  function touch(p) {
    if (state !== 'ride' || !p) return;
    const f0 = seg.find(q => q.sw === p), k = way.indexOf(p), n = nose();
    if (k >= 0 && k <= n) { if (!p.fixed || f0) G.sfx('no'); return; }
    if (p.block) {
      if (--p.block.hp > 0) { G.sfx('hit'); shake = .15; spark(p, '#b9aa98'); return; }
      if (p.block.type === 'cow') { G.sfx('talk'); gone.push({ s: (p.i + .5) * T, u: (p.j + .5) * T, t: 0, to: p.j < 2 ? -1 : 1 }); msg('Moo! The cow is leaving.', 'good', 1.8); } else { G.sfx('hit'); spark(p, '#8d8478'); spark(p, '#cfc4b4'); }
      p.block = null; return;
    }
    if (f0) { f0.pick = f0.pick ? 0 : 1; link(); G.sfx('step'); spark(p, '#ffe27a'); return; }
    if (p.fixed) return;
    p.rot++; if (fits(p)) { G.sfx('right'); spark(p, '#c8f59a'); if (!taught) { taught = true; hideMsg(); } if (sel === p) sel = null; } else G.sfx('step');
  }
  const pick = (s, u) => { const i = Math.floor(s / T), j = Math.floor(u / T); return tiles.find(p => p.i === i && p.j === j && (p.block || !p.fixed || p.kind === 'switch')); };
  function keyList() { const n = nose(), out = []; for (let k = n + 1; k < way.length; k++) { const p = way[k]; if (!ready(p) || p.kind === 'switch') out.push(p); if (out.length > 7) break; } return out; }
  function keySel(step) { const l = keyList(); if (!l.length) return sel = null; const at = l.indexOf(sel); sel = at < 0 ? (step ? l[0] : l.find(p => !ready(p)) || l[0]) : l[clamp(at + step, 0, l.length - 1)]; return sel; }

  /* ---------- messages and the top row ---------- */
  const year = y => G.S.lang === 'fa' ? y.replace(/\d/g, n => '۰۱۲۳۴۵۶۷۸۹'[n]) : y;
  const el = (tag, id, html) => { const e = document.createElement(tag); if (id) e.id = id; if (html) e.innerHTML = html; return e; };
  function msg(text, cls, sec) { const m = $('tkMsg'); if (!m) return; m.className = cls || ''; m.textContent = G.tr(text); m.dir = 'auto'; m.style.display = ''; msgT = sec || 3; }
  function hideMsg() { const m = $('tkMsg'); if (m) m.style.display = 'none'; msgT = 0; }
  const boxPic = () => SPR.box().toDataURL();
  function counts() { const r = $('tkRow'); if (r) r.innerHTML = `<span><img src="${boxPic()}" alt=""> ${got}</span><span>✋ ${waits}</span>`; G.S.tkRun = { waits, got, first }; }
  function progress() { const b = $('tkBar'); if (!b) return; b.lastChild.style.left = (leg + clamp(d / Math.max(1, endAt()), 0, 1)) / 3 * 100 + '%'; [...b.querySelectorAll('i')].forEach((x, i) => x.classList.toggle('on', i <= leg)); }

  function open() {
    close(); document.body.classList.add('in-tokyo');
    box = el('div', 'tokyo'); if (G.phone) box.className = 'tkphone';
    cv = el('canvas'); cv.setAttribute('aria-label', G.tr('The railway in Japan')); box.appendChild(cv); c = cv.getContext('2d', { alpha: false });
    const top = el('div', 'tkTop', `<div id="tkBar">${[0, 1, 2, 3].map(i => `<i style="left:${i / 3 * 100}%"></i>`).join('')}<b>🚂</b></div><div id="tkRow"></div>`); top.setAttribute('aria-hidden', 'true'); box.appendChild(top);
    const m = el('div', 'tkMsg'); m.setAttribute('role', 'status'); m.style.display = 'none'; box.appendChild(m);
    const lv = el('button', 'tkLeave', '⬅ Leave'); lv.type = 'button'; lv.className = 'tkbtn'; lv.onclick = e => { e.stopPropagation(); if (!G.busy()) leave(); }; box.appendChild(lv);
    const sk = el('button', 'tkSkip', 'Skip ▶▶'); sk.type = 'button'; sk.className = 'tkbtn'; sk.style.display = 'none';
    sk.onclick = e => { e.stopPropagation(); if (G.busy() || state !== 'ride') return; all().forEach(p => { p.block = null; if (!fits(p)) settle(p); }); fast = true; sk.style.display = 'none'; }; box.appendChild(sk);
    box.appendChild(el('div', 'tkDark')); $('stage').appendChild(box);
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); G.wakeAudio(); if (G.talking()) { G.next(); return; } if (G.busy() || state !== 'ride') return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * cv.width, y = (e.clientY - r.top) / r.height * cv.height;
      keysOn = false; sel = null; touch(wide ? pick(x + cam, y - OFF) : pick(LONG - y + cam, x));
    });
    size(); counts();
  }
  function close() { if (box) box.remove(); box = null; street = null; document.body.classList.remove('in-tokyo'); }
  function size() {
    const w = cv.clientWidth || 960, h = cv.clientHeight || 540; wide = w > h; OFF = wide ? 46 : 0; WIDEU = T * ROWS + OFF + (wide ? 12 : 0);
    LONG = Math.max(300, Math.round(WIDEU * (wide ? w / h : h / w)));
    const cw = wide ? LONG : WIDEU, ch = wide ? WIDEU : LONG; if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } box.classList.toggle('wide', wide);
  }
  function leave() { G.sfx('door'); G.S.node = 'tokyo'; G.go('world'); }

  /* ---------- one trip after the other ---------- */
  function ready0(n) { build(n); ages(n); d = 6 + 1.2; speed = 0; sel = held = null; legWaits = 0; steam = fast = false; lane = null; puffs = []; bits = []; gone = []; cam = camAt(); tiles = all(); G.S.f.tkLeg = n; G.save(); const sk = $('tkSkip'); if (sk) sk.style.display = 'none'; G.setPlace(L.from); document.body.classList.remove('goal-open'); progress(); }
  function start(n) { ready0(n); state = 'wait2'; say(L.open, go); }
  function go() { if (!f('tkMet')) { G.S.f.tkMet = 1; G.save(); } state = 'ride'; G.sfx('whoosh'); if (leg || taught) msg(L.msg, '', 4.5); }
  function begin() { waits = got = first = 0; taught = false; counts(); start(0); }
  function arrive() { state = 'stop'; hideMsg(); G.sfx('millbell'); G.setPlace(L.place); const sk = $('tkSkip'); if (sk) sk.style.display = 'none'; say(L.story, () => { lane = { tries: 0, flip: Math.random() < .5 }; ask(); }); }
  function ask() {
    state = 'ask'; const a = el('div', 'tkAsk'); a.innerHTML = '<p></p><div class="lanes"></div>'; a.firstChild.textContent = G.tr(L.q); a.firstChild.dir = 'auto';
    const list = [[L.yes, true], [L.no, false]]; if (lane.flip) list.reverse();
    list.forEach(([text, ok], i) => { const b = el('button'); b.type = 'button'; b.innerHTML = `<i>${wide ? (i ? '⬇' : '⬆') : (i ? '⬈' : '⬉')}</i><span></span>`; b.lastChild.textContent = G.tr(text); b.dir = 'auto'; b.dataset.ok = ok; b.onclick = e => { e.stopPropagation(); if (G.busy() || state !== 'ask') return; a.remove(); take(i, ok); }; a.lastChild.appendChild(b); });
    box.appendChild(a);
  }
  function take(i, ok) { seg[seg.length - 1].pick = i; link(); lane.i = i; lane.ok = ok; lane.tries++; lane.back = 0; speed = 0; state = 'lane'; G.sfx(ok ? 'right' : 'step'); if (ok) { if (lane.tries === 1) first++; msg(L.right, 'good', 4.5); } }
  function takeLane(dt) { // the train follows the track the student picked
    const base = endAt();
    if (lane.back) { lane.back -= dt; if (lane.back < 1.2) d = Math.max(base, d - 2.4 * dt); if (lane.back <= 0) { lane.back = 0; d = base; seg[seg.length - 1].pick = -1; link(); state = 'stop'; say([L.wrong], ask); } return; }
    speed = Math.min(1.35, speed + dt * 1.1); d += speed * dt;
    if (!lane.ok && d > base + 2.55) { lane.back = 2.1; speed = 0; shake = .3; G.sfx('hit'); msg('This track is closed.', 'bad', 1.8); }
    if (lane.ok && d > base + 4.6) { state = 'tunnel'; darken(['1885', '1894', '1895'][leg], () => { if (leg < 2) start(leg + 1); else showStreet(); }); }
  }
  // the tunnel goes to a later year
  function darken(text, fn) { darkTo = 1; afterDark = { fn, t: 1.5 }; $('tkDark').textContent = year(text); G.sfx('whoosh'); }
  function shade(dt) { const e = $('tkDark'); if (!e) return; dark = clamp(dark + (darkTo ? dt * 2 : -dt * 1.6), 0, 1); e.style.opacity = dark; if (dark === 1 && afterDark && (afterDark.t -= dt) <= 0) { const fn = afterDark.fn; afterDark = null; darkTo = 0; hideMsg(); fn(); } }

  /* ---------- the end: one street, two years ---------- */
  function showStreet() {
    state = 'street'; G.setGoal(''); G.setPlace('Tokyo, Japan · 1853'); $('tkTop').style.display = $('tkLeave').style.display = 'none'; ages(2);
    const r = el('div', 'tkStreet', '<p></p>'); r.firstChild.textContent = G.tr(STREET[0]); r.firstChild.dir = 'auto'; box.appendChild(r); street = { t: 0, r, k: 0 };
  }
  function streetStep(dt) {
    street.t += dt; street.k = clamp((street.t - 3.4) / 3.6, 0, 1); if (street.k > 0 && !street.said) { street.said = 1; G.sfx('travel'); }
    if (street.k === 1 && !street.end) {
      street.end = true; street.r.firstChild.textContent = G.tr(STREET[1]); G.setPlace('Tokyo, Japan · 1895'); G.sfx('landed');
      const b = el('button', 'tkNext', 'Next ▶'); b.type = 'button'; b.className = 'tkbtn'; b.onclick = e => { e.stopPropagation(); if (G.busy()) return; b.disabled = true; say(f('tkDone') ? [[HANA, 'You helped us again, Davis. Thank you!']] : BYE, finish); }; street.r.appendChild(b); b.focus({ preventScroll: true });
    }
  }
  const starsFor = n => n <= 3 ? 3 : n <= 8 ? 2 : 1;
  function finish() {
    const again = f('tkDone'), st = starsFor(waits), coins = n => Math.floor(n / 3), more = Math.max(0, coins(got) - coins(G.S.f.tkBoxes || 0));
    G.S.f.tkDone = 1; G.S.f.tkLeg = 0; G.S.f.tkStars = Math.max(G.S.f.tkStars || 0, st); G.S.f.tkBoxes = Math.max(got, G.S.f.tkBoxes || 0);
    if (more) { G.S.coins = (G.S.coins || 0) + more; if (G.drawHud) G.drawHud(); }
    G.S.checks = G.S.checks || {}; const old = G.S.checks.tokyo; G.S.checks.tokyo = { title: TITLE, firstTry: Math.max(first, old ? old.firstTry : 0), total: 3 };
    if (!G.S.journal.some(p => p.title === TITLE)) G.S.journal.push({ title: TITLE, html: '<ul>' + IDEAS.map(x => `<li>${x}</li>`).join('') + '</ul>' });
    if (!again) G.give('satohat', true); G.save(); G.sfx('star');
    G.panel(`<h2>🚂 The railway is ready!</h2><p class="tkstars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</p>
      <p>✋ The train waited: <b>${waits}</b> &nbsp; <img class="tkbox" src="${boxPic()}" alt=""> Boxes: <b>${got}</b>${more ? ` &nbsp; 🪙 New coins: <b>${more}</b>` : ''}</p>
      <h3>What you learned</h3><ul>${IDEAS.map(x => `<li>${x}</li>`).join('')}</ul>${again ? '' : '<p>🎩 <b>New word:</b> modernize. 📄 Your journal has a new page.</p>'}`,
      [{ text: 'World map', fn: leave }, { text: 'Play again', alt: true, fn: () => { open(); begin(); } }]);
  }

  /* ---------- drawing: one dot = one unit, made bigger by the browser, so it looks like the game's pixel pictures ---------- */
  const sprites = {}, R = (k, col, ...r) => { k.fillStyle = col; for (let i = 0; i < r.length; i += 4) k.fillRect(r[i], r[i + 1], r[i + 2], r[i + 3]); };
  function sprite(name, w, h, paint) { if (!sprites[name]) { const k = document.createElement('canvas'); k.width = w; k.height = h; paint(k.getContext('2d'), w, h); sprites[name] = k; } return sprites[name]; }
  const at = (s, u) => wide ? [s - cam, u + OFF] : [u, LONG - (s - cam)];
  const turn = (hs, hu) => wide ? Math.atan2(hs, -hu) : Math.atan2(hu, hs);  // for pictures that point up
  function put(im, s, u, a) { const [x, y] = at(s, u); c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(a); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore(); }
  function stand(im, s, u, dy) { const [x, y] = at(s, u); c.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height + (dy == null ? 22 : dy))); }
  const roofed = (k, x, y, w, h, roof, hi, wall) => { R(k, 'rgba(40,40,20,.3)', x + 4, y + h - 2, w, 4); R(k, '#3a2a1c', x + 2, y + 12, w - 4, h - 12); R(k, wall, x + 3, y + 13, w - 6, h - 14);
    for (let q = 0; q < 14; q++) { const e = Math.round(q * .45); R(k, '#2d2a30', x - 2 + 7 - e, y + q, w + 4 - 14 + e * 2, 1); R(k, q % 4 === 0 ? hi : roof, x - 1 + 7 - e, y + q, w + 2 - 14 + e * 2, 1); } R(k, '#2d2a30', x - 2, y + 14, w + 4, 1); };
  const SPR = {
    straight: () => sprite('straight', T, T, k => { R(k, '#a99a82', 12, 0, 32, T); R(k, '#c6b89d', 14, 0, 28, T); for (let i = 0; i < 26; i++) R(k, i % 2 ? '#958770' : '#ddd1b8', 14 + Math.floor(hash(i, 1) * 27), Math.floor(hash(i, 2) * T), 2, 1);
      for (let y = 3; y < T; y += 11) { R(k, '#4b2f1a', 14, y, 28, 5); R(k, '#7d5430', 14, y, 28, 4); R(k, '#97693f', 14, y, 28, 1); } [18, 35].forEach(x => { R(k, '#3f444b', x, 0, 3, T); R(k, '#c9d1d8', x, 0, 1, T); R(k, '#8e98a2', x + 1, 0, 1, T); }); }),
    curve: () => sprite('curve', T, T, k => { const arc = (r, w, col) => { k.strokeStyle = col; k.lineWidth = w; k.beginPath(); k.arc(T, 0, r, Math.PI / 2, Math.PI); k.stroke(); }; arc(28, 32, '#a99a82'); arc(28, 28, '#c6b89d');
      for (let q = 0; q < 4; q++) { const a = Math.PI / 2 + (q + .5) / 4 * Math.PI / 2; k.save(); k.translate(T, 0); k.rotate(a); R(k, '#4b2f1a', 14, -3, 28, 5); R(k, '#7d5430', 14, -3, 28, 4); k.restore(); } [19.5, 36.5].forEach(r => { arc(r, 3, '#3f444b'); arc(r, 1.6, '#b9c2ca'); }); }),
    plate: () => sprite('plate', T, T, k => { R(k, '#6b4a22', 1, 1, 54, 54); R(k, '#f6cf5e', 3, 3, 50, 50); R(k, '#ffe596', 3, 3, 50, 3, 3, 3, 3, 50); R(k, '#d9a53a', 3, 50, 50, 3, 50, 3, 3, 50); }),
    spin: () => sprite('spin', 19, 19, k => { k.fillStyle = '#3a2413'; k.beginPath(); k.arc(9.5, 9.5, 9.5, 0, 7); k.fill(); k.strokeStyle = '#fff3d3'; k.lineWidth = 2.4; k.beginPath(); k.arc(9.5, 9.5, 4.8, -.4, 4.4); k.stroke(); k.fillStyle = '#fff3d3'; k.beginPath(); k.moveTo(10, 1.6); k.lineTo(16.6, 5); k.lineTo(11, 9.6); k.fill(); }),
    swap: () => sprite('swap', 22, 22, k => { k.fillStyle = '#143a66'; k.beginPath(); k.arc(11, 11, 11, 0, 7); k.fill(); k.fillStyle = '#4aa3f0'; k.beginPath(); k.arc(11, 11, 9, 0, 7); k.fill(); R(k, '#fff', 8, 7, 8, 2, 6, 13, 8, 2); k.beginPath(); k.moveTo(8, 4); k.lineTo(4, 8); k.lineTo(8, 12); k.moveTo(14, 10); k.lineTo(18, 14); k.lineTo(14, 18); k.fill(); }),
    engine: () => sprite('engine', 32, 50, k => { R(k, 'rgba(30,25,15,.4)', 5, 5, 26, 45); R(k, '#1b1a1f', 2, 1, 28, 4, 5, 4, 22, 44); R(k, '#c23b2a', 3, 2, 26, 2); R(k, '#2f6a4a', 7, 5, 18, 26); R(k, '#4a9268', 10, 5, 5, 26); R(k, '#1f4833', 22, 5, 3, 26); R(k, '#e8b944', 7, 13, 18, 2, 7, 23, 18, 2); R(k, '#1b1a1f', 11, 6, 10, 7); R(k, '#4a4650', 13, 7, 6, 5); R(k, '#e8b944', 13, 17, 6, 5); R(k, '#f7d878', 14, 17, 3, 3);
      R(k, '#8f2f24', 4, 31, 24, 16); R(k, '#c5452f', 5, 32, 22, 12); R(k, '#e06a4c', 5, 32, 22, 2); R(k, '#1b1a1f', 9, 35, 14, 8); R(k, '#f07a1e', 12, 37, 8, 5); R(k, '#7a4a28', 14, 36, 4, 4); }), // Davis, in his orange hoodie, looks out of the engine
    coach: () => sprite('coach', 28, 44, k => { R(k, 'rgba(30,25,15,.4)', 4, 4, 24, 40); R(k, '#1b1a1f', 1, 1, 25, 42); R(k, '#7b3b2a', 2, 2, 23, 40); R(k, '#ead9b4', 4, 3, 19, 38); R(k, '#fff3d3', 4, 3, 5, 38); R(k, '#c9b487', 20, 3, 3, 38); for (let y = 7; y < 40; y += 11) R(k, '#9a7f55', 9, y, 9, 4); }),
    silk: () => sprite('silkcar', 28, 44, k => { R(k, 'rgba(30,25,15,.4)', 4, 4, 24, 40); R(k, '#1b1a1f', 1, 1, 25, 42); R(k, '#8a5a30', 2, 2, 23, 40); R(k, '#5f3b1d', 4, 4, 19, 36); [[5, 5], [14, 5], [5, 17], [14, 17], [5, 29], [14, 29]].forEach(([x, y]) => { R(k, '#fffaf0', x, y, 8, 10); R(k, '#d9cfe8', x, y + 7, 8, 3); R(k, '#c2402c', x, y + 4, 8, 1); }); }),
    army: () => sprite('army', 28, 44, k => { R(k, 'rgba(30,25,15,.4)', 4, 4, 24, 40); R(k, '#1b1a1f', 1, 1, 25, 42); R(k, '#4b5140', 2, 2, 23, 40); R(k, '#30352a', 4, 4, 19, 36); for (let y = 6; y < 38; y += 11) [6, 15].forEach(x => { R(k, '#2f3f63', x, y + 2, 7, 6); R(k, '#1f2b47', x + 1, y, 5, 5); R(k, '#b8453a', x + 1, y + 4, 5, 1); }); }),
    box: () => sprite('box', 20, 18, k => { R(k, 'rgba(30,25,15,.4)', 3, 14, 16, 3); R(k, '#3a2213', 1, 1, 17, 14); R(k, '#d9a25a', 2, 2, 15, 12); R(k, '#f0c27c', 2, 2, 15, 3); R(k, '#c2402c', 8, 2, 3, 12, 2, 7, 15, 2); }),
    cow: () => sprite('cow', 42, 32, k => { R(k, 'rgba(30,25,15,.35)', 4, 28, 34, 3); R(k, '#2b1d14', 3, 7, 28, 16, 28, 4, 11, 12); R(k, '#6b4630', 4, 8, 26, 14); R(k, '#8a5d40', 4, 8, 26, 4); R(k, '#6b4630', 29, 5, 9, 10); R(k, '#e8c9a0', 34, 10, 5, 5); R(k, '#fff8e6', 27, 1, 3, 4, 37, 1, 3, 4); R(k, '#16100c', 32, 7, 2, 2, 37, 12, 1, 1); R(k, '#2b1d14', 5, 22, 5, 7, 12, 22, 5, 7, 20, 22, 5, 7, 26, 22, 5, 7, 1, 9, 2, 10); R(k, '#c2402c', 27, 14, 6, 2); R(k, '#f0c43c', 29, 16, 3, 3); }),
    rock: n => sprite('rockb' + n, 44, 36, k => { R(k, 'rgba(30,25,15,.35)', 4, 31, 38, 4); const m = n; R(k, '#2e2a28', 6, 12, 32, 21, 11, 5, 22, 9); R(k, '#8a8178', 7, 13, 30, 19, 12, 6, 20, 8); R(k, '#ada499', 12, 6, 14, 6, 8, 13, 10, 7); R(k, '#655d56', 27, 20, 10, 12, 10, 28, 20, 4); if (m < 3) R(k, '#2e2a28', 20, 6, 2, 9, 22, 14, 2, 8, 19, 21, 3, 4); if (m < 2) R(k, '#2e2a28', 10, 17, 9, 2, 24, 24, 11, 2, 14, 25, 2, 7); }),
    pine: v => sprite('pine' + (v > .5), 38, 46, k => { R(k, 'rgba(30,40,15,.35)', 10, 41, 22, 4); R(k, '#5a3a20', 17, 24, 5, 19); R(k, '#7a5230', 17, 24, 2, 19); const b = (x, y, w) => { R(k, '#1f4a2c', x, y + 2, w, 7); R(k, '#2f6b3a', x + 1, y, w - 2, 6); R(k, '#58994f', x + 4, y, w - 12, 2); }; if (v > .5) { b(4, 22, 26); b(12, 12, 24); b(6, 3, 22); } else { b(8, 24, 28); b(3, 14, 24); b(11, 4, 20); } }),
    cherry: () => sprite('cherry', 42, 44, k => { R(k, 'rgba(30,40,15,.35)', 10, 39, 24, 4); R(k, '#5a3a30', 19, 24, 5, 18, 14, 22, 5, 3, 24, 20, 6, 3); [[21, 13, 13], [11, 17, 9], [32, 17, 9]].forEach(([x, y, r]) => { k.fillStyle = '#c9738f'; k.beginPath(); k.arc(x, y + 1, r, 0, 7); k.fill(); k.fillStyle = '#f3a9be'; k.beginPath(); k.arc(x, y - 1, r - 1, 0, 7); k.fill(); }); for (let i = 0; i < 26; i++) R(k, i % 2 ? '#ffd9e4' : '#de8aa5', 5 + Math.floor(hash(i, 5) * 32), 3 + Math.floor(hash(i, 6) * 20), 2, 2); }),
    farm: () => sprite('farm', 48, 44, k => { R(k, 'rgba(30,40,15,.35)', 4, 39, 42, 4); R(k, '#3a2a1c', 6, 20, 36, 20); R(k, '#e6d2a8', 7, 21, 34, 18); R(k, '#5a3a20', 7, 29, 34, 2, 18, 21, 2, 18, 30, 21, 2, 18); R(k, '#3b2a20', 21, 30, 9, 9); for (let y = 0; y < 22; y++) { const w = Math.round(8 + y * .75); R(k, '#5f4a25', 24 - w - 1, 2 + y, w * 2 + 2, 1); R(k, y % 5 === 4 ? '#8f7238' : '#b89650', 24 - w, 2 + y, w * 2, 1); } R(k, '#7a5f2e', 14, 1, 20, 3); }),
    house: v => sprite('jhouse' + (v > .5), 46, 42, k => roofed(k, 5, 4, 36, 34, v > .5 ? '#5b6270' : '#6f5a4e', v > .5 ? '#7f8898' : '#94796a', '#efe0bd')),
    brick: v => sprite('brick' + (v > .5), 48, 52, k => { R(k, 'rgba(30,40,15,.35)', 5, 47, 42, 4); R(k, '#3a1f18', 4, 10, 40, 38); R(k, '#b4553d', 5, 11, 38, 36); for (let y = 14; y < 46; y += 4) R(k, '#9c4632', 5, y, 38, 1); R(k, '#f1e2c4', 3, 8, 42, 4, 5, 28, 38, 2); for (const y of [16, 33]) for (const x of [9, 20, 31]) { R(k, '#f1e2c4', x - 1, y - 1, 9, 11); R(k, '#4d6f7c', x, y, 7, 9); } R(k, '#4b3325', 19, 34, 9, 13); if (v > .5) { R(k, '#3a1f18', 33, 0, 8, 9); R(k, '#8f4431', 34, 1, 6, 8); } }),
    factory: () => sprite('factory', 54, 54, k => { R(k, 'rgba(30,40,15,.35)', 4, 49, 48, 4); R(k, '#3a1f18', 40, 2, 10, 46); R(k, '#a34a35', 41, 3, 8, 44); R(k, '#2e2320', 40, 2, 10, 4); R(k, '#3a1f18', 2, 22, 40, 28); R(k, '#b4553d', 3, 28, 38, 21); [3, 16, 29].forEach(x => { for (let q = 0; q < 10; q++) R(k, '#5b6270', x + q, 18 + q, 12 - q, 1); R(k, '#a9c4cc', x, 20, 2, 8); }); for (const x of [7, 17, 27]) { R(k, '#ffd97a', x, 33, 6, 7); R(k, '#7c3a2a', x + 2, 33, 1, 7); } }),
    lamp: () => sprite('lamp', 14, 42, k => { R(k, '#23221f', 6, 12, 2, 28, 4, 38, 6, 3, 3, 10, 8, 2); R(k, '#ffe594', 4, 3, 6, 8); R(k, '#23221f', 3, 2, 8, 2, 6, 0, 2, 2); }),
    pole: () => sprite('pole', 22, 46, k => { R(k, 'rgba(30,40,15,.35)', 10, 43, 9, 2); R(k, '#4b3020', 9, 2, 4, 42); R(k, '#7a5230', 9, 2, 1, 42); R(k, '#4b3020', 2, 7, 18, 3); R(k, '#eef4f4', 3, 4, 3, 3, 16, 4, 3, 3); }),
    torii: () => sprite('torii', 46, 44, k => { R(k, 'rgba(30,40,15,.35)', 7, 40, 34, 3); R(k, '#7a1f17', 9, 8, 6, 34, 31, 8, 6, 34); R(k, '#d9442f', 10, 8, 3, 34, 32, 8, 3, 34); R(k, '#2b2226', 1, 1, 44, 4); R(k, '#d9442f', 3, 5, 40, 4, 7, 16, 32, 4); }),
    ship: () => sprite('jship', 52, 46, k => { R(k, 'rgba(10,50,70,.35)', 4, 40, 46, 4); R(k, '#1b1a1f', 3, 29, 46, 9, 7, 38, 38, 3); R(k, '#c23b2a', 7, 37, 38, 2); R(k, '#f1e2c4', 4, 29, 44, 2); R(k, '#4b3020', 14, 4, 2, 26, 36, 6, 2, 24); R(k, '#1b1a1f', 23, 17, 7, 12); R(k, '#c23b2a', 23, 19, 7, 3); R(k, '#fffaf0', 8, 8, 14, 7, 7, 16, 16, 9, 31, 10, 12, 6, 30, 17, 14, 8); }),
    bush: () => sprite('jbush', 24, 18, k => { R(k, 'rgba(30,40,15,.35)', 3, 14, 20, 3); R(k, '#2c6636', 2, 5, 20, 10, 6, 2, 12, 5); R(k, '#4f9148', 4, 4, 15, 7); R(k, '#8bc26a', 6, 4, 5, 2, 13, 6, 4, 2); }),
    station: () => sprite('station', 104, 54, k => { R(k, 'rgba(30,40,15,.35)', 5, 49, 98, 4); R(k, '#3a2a1c', 2, 20, 100, 30); R(k, '#f1e2c4', 3, 21, 98, 28); for (let x = 9; x < 96; x += 17) { R(k, '#4b3325', x, 29, 10, 20); R(k, '#a9c4cc', x + 1, 30, 8, 9); } for (let y = 0; y < 16; y++) { const e = Math.round(y * .6); R(k, '#2d2a30', 9 - e, 6 + y, 86 + e * 2, 1); R(k, y % 4 === 3 ? '#4f6d64' : '#6d9184', 10 - e, 6 + y, 84 + e * 2, 1); } R(k, '#3a2a1c', 43, 0, 18, 15); R(k, '#fffaf0', 45, 2, 14, 11); R(k, '#23221f', 51, 3, 2, 5, 51, 7, 5, 2); }),
    stopper: () => sprite('stopper', 40, 26, k => { R(k, 'rgba(30,25,15,.35)', 3, 22, 36, 3); R(k, '#2b1d14', 5, 10, 4, 14, 31, 10, 4, 14); for (let x = 0; x < 36; x += 6) { R(k, (x / 6) % 2 ? '#fffaf0' : '#d8402f', 2 + x, 5, 6, 8); } R(k, '#2b1d14', 2, 4, 36, 1, 2, 13, 36, 1); R(k, '#ff5a3c', 17, 0, 6, 5); })
  };
  const GROUND = { grass: ['#8dbb63', '#83b25b', '#a3cd77'], paddy: ['#79b9a4', '#5f9f58', '#a9d8c6'], field: ['#a9b35a', '#6f8a3a', '#c6cc78'], town: ['#d6c497', '#c7b384', '#e6d8b0'], sea: ['#3d93b9', '#3488ae', '#8fd0e0'], sand: ['#e3cf98', '#d3bd82', '#f0e2b8'] };
  const ground = (kind, v) => sprite('g' + kind + v, T, T, k => {
    const [a, b, e] = GROUND[kind]; R(k, a, 0, 0, T, T); const h = (i, q) => hash(i + v * 91, q);
    if (kind === 'paddy') { R(k, '#7d9a4c', 0, 0, T, 4, 0, 0, 4, T); R(k, '#a3b964', 0, 0, T, 1, 0, 0, 1, T); for (let y = 10; y < T; y += 9) for (let x = 9; x < T; x += 7) { R(k, b, x, y, 1, 5, x + 2, y + 1, 1, 4); R(k, e, x - 1, y + 5, 5, 1); } return; }
    if (kind === 'field') { for (let y = 4; y < T; y += 11) { R(k, '#8a7a42', 0, y + 6, T, 3); for (let x = 2; x < T; x += 8) { R(k, b, x, y, 6, 6); R(k, e, x + 1, y, 3, 2); } } return; }
    for (let i = 0; i < 26; i++) R(k, i % 3 ? b : e, Math.floor(h(i, 1) * 53), Math.floor(h(i, 2) * 53), kind === 'sea' ? 7 : 2 + (i % 2), kind === 'sea' ? 1 : 2);
    if (kind === 'grass') for (let i = 0; i < 4; i++) { const x = 5 + Math.floor(h(i, 3) * 44), y = 6 + Math.floor(h(i, 4) * 42); R(k, '#6b9a48', x, y, 1, 4, x + 2, y - 1, 1, 5, x + 4, y + 1, 1, 3); if (v === 1) R(k, i % 2 ? '#fff3d3' : '#f3b6c6', x + 1, y - 3, 2, 2); }
  });
  let taken = new Set();
  function kindAt(i, j) { // what lies on a square: sea by the coast, rice, tea and vegetables, or a town at both ends
    if (leg !== 1) { const coast = leg === 0 ? 3 + (hash(Math.floor(i / 3), seed) < .45 ? 0 : 1) : 4 + (hash(Math.floor(i / 4), seed) < .5 ? 0 : 1); if (j >= coast && i > -4) return 'sea'; }
    else if (i > L.len - 2 && j >= 4) return 'sea';
    if (i < 3 || i > L.len) return 'town'; const h = hash(Math.floor(i / 3) * 7 + Math.floor((j + 9) / 2), seed + 3); return h < .3 ? 'paddy' : h < .48 ? 'field' : 'grass';
  }
  function scenery() {
    taken = new Set(all().map(p => p.i + ',' + p.j)); props = []; const add = (i, j, type, v) => props.push({ s: (i + .5) * T, u: (j + .5) * T, type, v: v || 0 });
    [[-1, 1], [end - 1, 1]].forEach(([i, j]) => { add(i + .5, j, 'station'); [i - 1, i, i + 1, i + 2].forEach(q => taken.add(q + ',' + j)); });
    for (let i = -7; i < end + 11; i++) for (let j = -1; j < 6; j++) {
      const h = hash(i * 31 + j, seed + 1), v = hash(i, seed + j), k = kindAt(i, j); if (taken.has(i + ',' + j) || i > end + 1 && j < 5 && j > 0) continue;
      if (k === 'sea') { if (h < .1) add(i, j, 'ship', v); continue; } if (k === 'paddy' || k === 'field') { if (h < .06) add(i, j, 'farm', v); continue; }
      const town = k === 'town'; if (h > (town ? .74 : .5)) { if (h > .9) add(i, j, 'bush'); continue; }
      if (town) add(i, j, [['house', 'house', 'pine'], ['house', 'brick', 'cherry'], ['brick', 'factory', 'house']][leg][Math.floor(h / .74 * 3)], v);
      else add(i, j, h < .06 ? 'torii' : h < .14 ? 'farm' : leg === 1 && h < .3 ? 'cherry' : 'pine', v);
    }
    if (leg) for (let i = -5; i < end + 2; i += 3) { const j = [0, 4, -1].find(j => !taken.has(i + ',' + j) && kindAt(i, j) !== 'sea' && !props.some(p => Math.abs(p.s - (i + .5) * T) < 30 && Math.abs(p.u - (j + .5) * T) < 30)); if (j != null) add(i, j, 'pole'); }
  }
  const camAt = () => { const p = spot(d); return p.s - (wide ? 150 : 118); };

  function draw() {
    if (!box) return; size(); if (street) return drawStreet();
    const calm = G.motionEnabled && !G.motionEnabled(), sh = shake > 0 && !calm ? Math.round(Math.sin(G.t * 60) * 2) : 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; if (sh) c.translate(sh, 0);
    const i0 = Math.floor(cam / T) - 1, i1 = Math.ceil((cam + LONG) / T) + 1, seen = p => p.s > cam - 90 && p.s < cam + LONG + 90;
    const cell = (im, i, j) => { const [x, y] = at((i + .5) * T, (j + .5) * T); c.drawImage(im, Math.round(x - T / 2), Math.round(y - T / 2)); };
    for (let i = i0; i <= i1; i++) for (let j = -1; j <= 5; j++) { const k = kindAt(i, j); cell(ground(k, Math.floor(hash(i, j + 40) * 3)), i, j); }
    // a beach where the land meets the sea, and light on the water
    for (let i = i0; i <= i1; i++) for (let j = -1; j <= 5; j++) if (kindAt(i, j) === 'sea') {
      const [x, y] = at((i + .5) * T, (j + .5) * T), X = Math.round(x - T / 2), Y = Math.round(y - T / 2);
      for (let q = 0; q < 4; q++) { const n = kindAt(i + DI[q], j + DJ[q]); if (n === 'sea') continue; const [vx, vy] = wide ? [DI[q], DJ[q]] : [DJ[q], -DI[q]], w = 5 + Math.round(Math.sin(t * 1.5 + i) * 1);
        for (const [m, col] of [[w + 4, '#a7dbe0'], [w, '#e3cf98']]) { c.fillStyle = col; if (vx) c.fillRect(vx > 0 ? X + T - m : X, Y, m, T); else c.fillRect(X, vy > 0 ? Y + T - m : Y, T, m); } }
      if (Math.sin(t * 1.4 + i * 2 + j) > .3) { c.fillStyle = 'rgba(230,250,250,.6)'; c.fillRect(X + 14 + Math.round(hash(i, j) * 20), Y + 20 + Math.round(hash(j, i) * 20), 11, 1); }
    }
    // the track
    const n = nose(), base = wide ? 1 : 0;
    const rail = (p, rot, curve, alpha) => { const [x, y] = at((p.i + .5) * T, (p.j + .5) * T); c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.translate(Math.round(x), Math.round(y)); c.rotate((rot + base) * Math.PI / 2); c.drawImage(curve ? SPR.curve() : SPR.straight(), -T / 2, -T / 2); c.restore(); };
    const curveRot = (a, b) => (a + 1) % 4 === b ? a : b;
    tiles.forEach(p => {
      if (p.i < i0 || p.i > i1) return; if (kindAt(p.i, p.j) === 'sea') cell(ground('sand', 0), p.i, p.j); // a bank of earth in the sea
      if (p.kind === 'switch' || p.kind === 'merge') { const on = p.curve, r = p.kind === 'switch' ? curveRot(2, p.side) : curveRot(p.side, 0); if (on) { rail(p, 0, false, .45); rail(p, r, true); } else { rail(p, r, true, .45); rail(p, 0, false); } if (p.kind === 'switch' && way.indexOf(p) > n && state === 'ride') { const [x, y] = at((p.i + .5) * T, (p.j + .5) * T); c.drawImage(SPR.swap(), Math.round(x - 11), Math.round(y - 11)); } return; }
      if (p.kind === 'ask') { const k = seg[seg.length - 1].pick; [[3, 0], [1, 1]].forEach(([s, q]) => { if (q !== k) rail(p, curveRot(2, s), true, k < 0 ? 1 : .5); }); if (k >= 0) rail(p, curveRot(2, k ? 1 : 3), true); return; }
      const ok = fits(p); p.ang += (p.rot - p.ang) * .35; if (!ok) cell(SPR.plate(), p.i, p.j); rail(p, p.ang, p.curve);
      if (!ok) { const [x, y] = at((p.i + .5) * T, (p.j + .5) * T); c.drawImage(SPR.spin(), Math.round(x + T / 2 - 21), Math.round(y - T / 2 + 2)); }
    });
    const nx = todo();
    if (state === 'ride' && nx) { const [x, y] = at((nx.i + .5) * T, (nx.j + .5) * T), g = Math.round(Math.sin(t * 6) * 1.5); c.strokeStyle = held === nx ? '#ff5a3c' : '#fff'; c.lineWidth = 3; c.strokeRect(Math.round(x - T / 2) - g + 1.5, Math.round(y - T / 2) - g + 1.5, T - 3 + g * 2, T - 3 + g * 2); }
    tiles.forEach(p => { if (p.box && p.i >= i0 && p.i <= i1) stand(SPR.box(), (p.i + .5) * T, (p.j + .5) * T, 9 + Math.round(Math.sin(t * 3 + p.i) * 2)); });
    // the train
    const cars = [null, SPR.coach, SPR.silk, SPR.army][leg + 1]; for (let q = 3; q > 0; q--) { const p = spot(d - q * .88 - .02); if (seen(p)) put(cars(), p.s, p.u, turn(p.hs, p.hu)); }
    const e = spot(d); put(SPR.engine(), e.s, e.u, turn(e.hs, e.hu));
    // things that stand on the land, far things first
    const up = []; props.forEach(p => { if (seen(p)) up.push([p, () => stand(SPR[p.type](p.v), p.s, p.u)]); });
    tiles.forEach(p => { if (p.block && p.i >= i0 && p.i <= i1) up.push([{ s: (p.i + .5) * T, u: (p.j + .5) * T }, () => stand(p.block.type === 'cow' ? SPR.cow() : SPR.rock(p.block.hp), (p.i + .5) * T, (p.j + .5) * T, 17 + (p.block.type === 'cow' ? Math.round(Math.max(0, Math.sin(t * 3)) * -2) : 0))]); });
    gone = gone.filter(g => (g.t += 1 / 60) < 1.4); gone.forEach(g => up.push([g, () => stand(SPR.cow(), g.s - g.t * 20, g.u + g.to * g.t * 50, 17 - Math.abs(Math.round(Math.sin(g.t * 14) * 3)))]));
    const a = seg[seg.length - 1], hs = (a.arms[0][3].i + .9) * T;
    if (lane && lane.tries && !lane.ok) { const m = a.arms[lane.i][2]; up.push([{ s: (m.i + .2) * T, u: (m.j + .5) * T }, () => stand(SPR.stopper(), (m.i + .2) * T, (m.j + .5) * T, 12)]); }
    up.sort((x, y) => wide ? x[0].u - y[0].u : y[0].s - x[0].s).forEach(x => x[1]());
    if (hs < cam + LONG + 60) mountain(hs);
    smoke(e, calm);
    bits = bits.filter(b => (b.t += 1 / 60) < .5); bits.forEach(b => { const [x, y] = at(b.s + Math.cos(b.a) * b.t * 80, b.u + Math.sin(b.a) * b.t * 80); c.globalAlpha = 1 - b.t * 2; R(c, b.col, Math.round(x) - 2, Math.round(y) - 2, 5, 5); c.globalAlpha = 1; });
    if (leg === 2) night(e);
    if (state === 'ride' && keysOn && sel) { const [x, y] = at((sel.i + .5) * T, (sel.j + .5) * T); c.strokeStyle = '#1d5fd0'; c.lineWidth = 4; c.strokeRect(Math.round(x - T / 2) - 1, Math.round(y - T / 2) - 1, T + 2, T + 2); }
    if (state === 'ride' && !taught && nx) { const [x, y] = at((nx.i + .5) * T, (nx.j + .5) * T); c.font = '30px system-ui'; c.textAlign = 'center'; c.fillText('👆', Math.round(x + 6), Math.round(y + 38 + Math.sin(t * 6) * 4)); }
  }
  function mountain(s0) { // one wooded mountain over the ends of both tracks; it hides the train
    const lo = T * .55, hi = T * 4.45, deep = 420; // across: from lo to hi; it goes on past the edge of the picture
    if (wide) { const x0 = Math.round(s0 - cam); for (let x = 0; x < deep; x += 2) { const k = Math.min(1, x / 90), up = Math.round(Math.sqrt(k) * 40 + Math.sin(x / 23 + seed) * 5 + Math.sin(x / 9) * 2), y = OFF + lo + 26 - up, b = OFF + hi + Math.round(Math.sin(x / 31) * 3); R(c, '#294b2b', x0 + x, y - 2, 2, 2); R(c, '#7dab58', x0 + x, y, 2, 12); R(c, '#5f9149', x0 + x, y + 12, 2, 40); R(c, '#4b783d', x0 + x, y + 52, 2, b - y - 52); R(c, '#294b2b', x0 + x, b, 2, 3); } }
    else { const y0 = Math.round(LONG - (s0 - cam)); for (let x = Math.round(lo); x < hi; x += 2) { R(c, '#4b783d', x, y0 - deep, 2, deep + 8); R(c, '#294b2b', x, y0 + 8, 2, 3); } for (let x = Math.round(lo); x < hi; x += 2) R(c, '#5f9149', x, y0 - 70 + Math.round(Math.sin(x / 11) * 5), 2, 40); }
    for (let i = 0; i < 70; i++) { const s = s0 + 16 + hash(i, 3) * (deep - 50), u = lo + 14 + hash(i, 4) * (hi - lo - 28), [x, y] = at(s, u); R(c, i % 2 ? '#8cbb66' : '#3f6b36', Math.round(x), Math.round(y), 4, 2); }
    [1.5, 3.5].forEach(j => { const [x, y] = at(s0, j * T), X = Math.round(x), Y = Math.round(y); c.fillStyle = '#5b544c';
      if (wide) { R(c, '#5b544c', X - 5, Y - 27, 16, 54); R(c, '#a79d90', X - 4, Y - 26, 6, 52); R(c, '#8d8478', X + 2, Y - 26, 8, 52); R(c, '#0c0906', X - 4, Y - 18, 14, 36); for (let q = -24; q < 24; q += 8) if (Math.abs(q) > 17) R(c, '#5b544c', X - 4, Y + q, 14, 1); }
      else { c.beginPath(); c.arc(X, Y - 14, 26, Math.PI, 0); c.lineTo(X + 26, Y + 10); c.lineTo(X - 26, Y + 10); c.fill(); c.fillStyle = '#a79d90'; c.beginPath(); c.arc(X, Y - 14, 24, Math.PI, 0); c.lineTo(X + 24, Y + 9); c.lineTo(X - 24, Y + 9); c.fill(); c.fillStyle = '#0c0906'; c.beginPath(); c.arc(X, Y - 13, 17, Math.PI, 0); c.lineTo(X + 17, Y + 10); c.lineTo(X - 17, Y + 10); c.fill(); } });
    [[1.0, .95], [1.5, 2.5], [2.5, 1.5], [2.7, 3.2], [3.6, 2.4], [4.2, 1.3], [4.5, 3.3], [5.4, 2.2], [6, 1.2], [6.2, 3.2]].sort((p, q) => wide ? p[1] - q[1] : q[0] - p[0]).forEach(([q, j], i) => stand(SPR.pine(i % 2), s0 + q * T, (j + .4) * T));
  }
  function smoke(e, calm) {
    if (state === 'ride' && !held || state === 'lane' && !lane.back) if (!puffs.length || t - puffs[puffs.length - 1].t0 > (steam ? .11 : .2)) puffs.push({ s: e.s + e.hs * 14, u: e.u + e.hu * 14, t0: t, r: Math.random() });
    puffs = puffs.filter(p => t - p.t0 < 1.5); puffs.forEach(p => { const a = (t - p.t0) / 1.5, [x, y] = at(p.s, p.u), r = Math.round(4 + a * 8), X = Math.round(x + (p.r - .5) * 14 * a), Y = Math.round(y - a * 30); c.fillStyle = `rgba(245,243,238,${(1 - a) * (calm ? .4 : .62)})`; c.fillRect(X - r, Y - r + 2, r * 2, r * 2 - 4); c.fillRect(X - r + 2, Y - r, r * 2 - 4, r * 2); });
  }
  function night(e) { // dark blue, with light around the engine; the pieces always stay easy to see
    const [x, y] = at(e.s + 110, e.u), g = c.createRadialGradient(x, y, 40, x, y, 360); g.addColorStop(0, 'rgba(255,214,120,.10)'); g.addColorStop(.35, 'rgba(20,26,78,.42)'); g.addColorStop(1, 'rgba(12,16,56,.72)'); c.fillStyle = g; c.fillRect(-4, -4, c.canvas.width + 8, c.canvas.height + 8);
    const hill = (seg[seg.length - 1].arms[0][3].i + .9) * T - 20; props.forEach(p => { if (/brick|factory|station|house|farm/.test(p.type) && p.s < hill && p.s > cam - 60 && p.s < cam + LONG + 60) { const [a, b] = at(p.s, p.u); c.fillStyle = 'rgba(255,206,96,.85)'; c.fillRect(Math.round(a - 9), Math.round(b + 2), 5, 6); c.fillRect(Math.round(a + 5), Math.round(b + 2), 5, 6); } });
    tiles.forEach(p => { if (!ready(p) && p.s !== 0) { const [a, b] = at((p.i + .5) * T, (p.j + .5) * T); c.fillStyle = 'rgba(255,226,130,.30)'; c.fillRect(Math.round(a - T / 2), Math.round(b - T / 2), T, T); } });
  }

  function drawStreet() { // the same place in 1853 (left of the line: already 1895)
    const w = c.canvas.width, h = c.canvas.height, X = Math.round(w * street.k), g = Math.round(h * .74); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    const part = (a, b, fn) => { if (b <= a) return; c.save(); c.beginPath(); c.rect(a, 0, b - a, h); c.clip(); fn(); c.restore(); };
    const sky = (a, b) => { const k = c.createLinearGradient(0, 0, 0, g); k.addColorStop(0, a); k.addColorStop(1, b); c.fillStyle = k; c.fillRect(0, 0, w, h); };
    const fuji = (col, snow) => { const m = w * .66, top = g - 128; for (let y = 0; y < 100; y++) { const q = Math.round(12 + y * 1.25 + y * y * .006); R(c, y < 24 + (hash(y, 3) * 6) ? snow : col, Math.round(m - q), top + y, q * 2, 1); } };
    const row = (im, x, y, z) => c.drawImage(im, Math.round(x), Math.round(y - im.height * z), im.width * z, im.height * z), z = 2, step = 84, n = Math.ceil(w / step) + 1;
    part(X, w, () => { sky('#8cc4e6', '#fbe7c0'); fuji('#7f97b4', '#fbfbff'); R(c, '#8fb569', 0, g - 30, w, h); for (let i = 0; i < n; i++) row(SPR.pine(hash(i, 2)), i * 62 - 14, g - 6, 1.4); R(c, '#d3bd8a', 0, g, w, h - g); R(c, '#bfa772', 0, g, w, 3);
      for (let i = 0; i < n; i++) row(i % 3 === 1 ? SPR.farm() : SPR.house(hash(i, 4)), i * step - 6, g + 16, z); row(SPR.torii(), w * .7, g + 30, 1.8);
      for (let i = 0; i < 60; i++) R(c, i % 2 ? '#c2ab78' : '#e4d3a4', Math.round(hash(i, 1) * w), g + 18 + Math.round(hash(i, 2) * (h - g - 20)), 4, 1); [[.18, 1], [.45, 0], [.86, 1]].forEach(([q, s], i) => walker(((q * w + t * (s ? 9 : -9)) % (w + 40) + w + 40) % (w + 40) - 20, g + 46 + i * 9, 0, i)); });
    part(0, X, () => { sky('#9db3c4', '#f1d9b8'); fuji('#8d9aac', '#eef0f4'); for (let i = 0; i < 4; i++) { const x = w * (.1 + i * .26); R(c, '#8f4a3a', Math.round(x), g - 112 + i % 2 * 18, 9, 130); for (let q = 0; q < 6; q++) { const a = (t * .16 + q / 6 + i * .3) % 1; c.fillStyle = `rgba(90,86,92,${(1 - a) * .5})`; const r = 5 + a * 13; c.fillRect(Math.round(x + 4 + a * 34 - r), Math.round(g - 116 + i % 2 * 18 - a * 44 - r), r * 2, r * 2); } }
      R(c, '#b9ab93', 0, g - 34, w, h); R(c, '#8f8573', 0, g - 36, w, 3); const tx = (t * 46) % (w + 260) - 230; for (let q = 0; q < 4; q++) { const x = Math.round(tx + q * 46), last = q === 3; R(c, '#1b1a1f', x, g - 57, 42, 19); R(c, last ? '#2f6a4a' : '#7b3b2a', x + 1, g - 56, 40, 15); if (last) R(c, '#1b1a1f', x + 30, g - 68, 6, 12); else R(c, '#ffe594', x + 6, g - 53, 7, 6, x + 18, g - 53, 7, 6, x + 30, g - 53, 7, 6); }
      R(c, '#cfc6b4', 0, g, w, h - g); R(c, '#a59b88', 0, g, w, 3, 0, g + 18, w, 2); for (let i = 0; i < n; i++) row(i % 4 === 2 ? SPR.factory() : SPR.brick(hash(i, 6)), i * (step + 14) - 20, g + 18, z); for (let i = 0; i < n; i++) row(i % 2 ? SPR.lamp() : SPR.pole(), i * 74 + 40, g + 40, 1.6);
      [[.25, 1], [.6, 0], [.8, 1]].forEach(([q, s], i) => walker(((q * w + t * (s ? 13 : -13)) % (w + 40) + w + 40) % (w + 40) - 20, g + 50 + i * 9, 1, i)); });
    if (street.k > 0 && street.k < 1) R(c, '#fff8d8', X - 2, 0, 4, h);
    const tag = (x, text) => { c.font = 'bold 34px Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#20180e'; c.fillStyle = '#ffe9b8'; c.lineJoin = 'round'; c.strokeText(text, x, Math.round(h * .4)); c.fillText(text, x, Math.round(h * .4)); };
    if (street.k < .7) tag(Math.max(X + 40, w / 2 + X / 2), year('1853')); if (street.k > .3) tag(Math.min(X - 40, X / 2), year('1895'));
  }
  function walker(x, y, now, i) { x = Math.round(x); y = Math.round(y); const q = Math.sin(t * 7 + i) > 0 ? 1 : 0; R(c, 'rgba(30,25,15,.3)', x - 7, y, 16, 3); R(c, '#2b1d14', x - 3, y - 6 + q, 3, 7, x + 2, y - 5 - q, 3, 7); R(c, now ? ['#33343c', '#5a3f5e', '#4a4f3c'][i] : ['#4a74ad', '#8c5a3b', '#5a6b52'][i], x - 5, y - 22, 11, 17); R(c, '#e9b98a', x - 4, y - 31, 9, 9); R(c, '#221718', x - 4, y - 32, 9, 4); if (now) R(c, '#1c1a20', x - 7, y - 32, 15, 2, x - 4, y - 38, 9, 6); else if (i === 0) R(c, '#c9a55c', x - 9, y - 32, 19, 2, x - 5, y - 35, 11, 3); }

  /* ---------- the scene ---------- */
  G.scenes.tokyo = {
    enter() {
      G.bar(true); G.setPlace(LEGS[0].from); G.setGoal('Turn the track so the train can go.'); G.song('realm4'); open(); dark = darkTo = 0; afterDark = null; ready0Quiet(); state = 'wait';
      const at0 = keep, fresh = () => begin();
      if (at0 > 0 && at0 < 3) return G.choose(HANA, 'Welcome back, Davis! The train waited for you.', [
        { text: 'Go on from the last trip', fn: () => { const p = G.S.tkRun || {}; waits = p.waits || 0; got = p.got || 0; first = p.first || 0; taught = true; counts(); start(at0); } }, { text: 'Start again from 1872', fn: fresh }, { text: 'Not now', fn: leave }]);
      if (f('tkMet')) return G.choose(HANA, 'Hello, Davis! Do you want to help with the train again?', [{ text: 'Yes, let’s go!', fn: fresh }, { text: 'Not now', fn: leave }]);
      fresh();
    },
    leave() { state = 'off'; close(); },
    update(dt) {
      if (!box) return; t += dt; shake = Math.max(0, shake - dt); if (msgT > 0 && (msgT -= dt) <= 0) hideMsg(); shade(dt);
      if (state === 'wait') { if (!G.busy()) this.enter(); return; } // the first question was closed with Escape
      if (state === 'ride') ride(dt); else if (state === 'lane') takeLane(dt); else if (state === 'tunnel') d += .8 * dt; else if (state === 'street') streetStep(dt);
      if (state === 'ride' || state === 'lane') progress();
      if (!street && way.length) cam += (camAt() - cam) * Math.min(1, dt * 4);
    },
    draw() { if (G.busy()) t += 1 / 60; draw(); },
    click() { }, move() { },
    key(k) {
      if (state === 'ask') { const b = document.querySelectorAll('#tkAsk .lanes button'), i = /^(ArrowLeft|ArrowUp|a|w|1)$/.test(k) ? 0 : /^(ArrowRight|ArrowDown|d|s|2)$/.test(k) ? 1 : -1; if (i >= 0 && b[i]) b[i].focus(); return; }
      if (state !== 'ride') return;
      if (/^(ArrowRight|ArrowUp|d|w)$/.test(k)) { keysOn = true; keySel(1); } else if (/^(ArrowLeft|ArrowDown|a|s)$/.test(k)) { keysOn = true; keySel(-1); }
      else if (/^( |Enter|e)$/.test(k)) { keysOn = true; if (!sel || !keyList().includes(sel)) keySel(0); if (sel) { const p = sel; touch(p); if (ready(p) && p.kind !== 'switch') { sel = null; keySel(0); } } }
    }
  };
  let keep = 0;
  function ready0Quiet() { keep = G.S.f.tkLeg || 0; ready0(0); G.S.f.tkLeg = keep; G.save(); }
  G.tokyoTrain = () => ({ make: build, state, leg, d, waits, got, first, wide, way, seg, taught, end: way.length ? endAt() : 0, todo, ready, touch, jump: x => { d = x; }, screen: p => { const r = cv.getBoundingClientRect(), [x, y] = at((p.i + .5) * T, (p.j + .5) * T); return [r.left + x / cv.width * r.width, r.top + y / cv.height * r.height]; } }); // for tests

  /* ---------- world map and hint ---------- */
  Object.assign(G.WORLD.nodes.tokyo, { name: 'Tokyo, Japan', game: true, done: () => f('tkDone'), stars: () => { const n = G.S.f.tkStars || 0; return n ? '★'.repeat(n) + '☆'.repeat(3 - n) : ''; }, enter: () => G.go('tokyo') });
  const hint = G.hint;
  G.hint = function () {
    if (G.sceneName !== 'tokyo') return hint.apply(this, arguments);
    G.sfx('talk'); if (state === 'ask') return say([[L.wrong[0], L.wrong[1].replace(/^No\. /, '')]]);
    say([[HANA, G.phone ? 'Tap a yellow piece to turn it. Do the piece with the white line first.' : 'Click a yellow piece to turn it. Do the piece with the white line first. The arrow keys and Space work too.'], [HANA, 'Touch the blue circle to change the way. The long way has boxes.']]);
  };
})();
