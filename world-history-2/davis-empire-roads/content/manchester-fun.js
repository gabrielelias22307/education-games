/* Manchester 1842 · fun layer (2026-12-19): food, coins, 5 hidden artifacts, 6 random events,
   the steam vent in the mill and the "power chain" belt puzzle. Engine: engine/fun.js.
   Artifacts are real kinds of objects from 1830s-1840s Manchester; the exact pieces are fictional. Gabriel to check. */
(function () {
  const G = window.G, S = G.S, T = 40;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => ({ who: l[0], text: l[1] })), done);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- food ---------- */
  Object.assign(G.ITEMS, {
    bread: { name: 'Bread roll', icon: '🍞', img: 'item-bread.png', food: 2, look: 'A plain bread roll. Bread was most of what a mill family ate.', eat: 'Davis eats the bread roll. Bread and tea were most of a mill family’s meals.' },
    pie: { name: 'Meat pie', icon: '🥧', img: 'item-pie.png', food: 4, look: 'A warm meat pie from the peddler’s cart.', eat: 'A warm meat pie! Most mill families could only buy meat once a week.' }
  });

  const man = G.scenes.manchester, mill = G.scenes.mill;
  const at = (tx, ty) => ({ x: tx * T + 20, y: ty * T + 30 });

  G.addFun('manchester', {
    coinFact: 'That’s a penny. In 1842 Britain, 12 pennies made a shilling, and a child in a mill earned only a few shillings a week.',
    faint: { who: 'Mrs. Ellis', text: 'You keeled over in the rain, love! Sit on my step a minute. You need something in your belly.' },
    pickups: [
      Object.assign({ id: 'm_c1', scene: 'manchester', kind: 'coin' }, at(5, 13)),
      Object.assign({ id: 'm_c2', scene: 'manchester', kind: 'coin' }, at(29, 20)),
      Object.assign({ id: 'm_c3', scene: 'manchester', kind: 'coin' }, at(42, 15)),
      Object.assign({ id: 'm_c4', scene: 'manchester', kind: 'coin' }, at(16, 25)),
      Object.assign({ id: 'm_c5', scene: 'manchester', kind: 'coin' }, at(42, 25)),
      Object.assign({ id: 'm_bread', scene: 'manchester', kind: 'item', item: 'bread' }, at(12, 16)),
      { id: 'mill_c1', scene: 'mill', kind: 'coin', x: 330, y: 490 },
      { id: 'mill_c2', scene: 'mill', kind: 'coin', x: 1560, y: 490, when: () => f('millIn') },
      { id: 'mill_c3', scene: 'mill', kind: 'coin', x: 2270, y: 490, when: () => f('millIn') }
    ],
    arts: [
      { id: 'm_handbill', scene: 'manchester', x: 9 * T, y: 12 * T + 10, icon: '📢', name: 'Chartist handbill',
        clue: 'Somewhere people stop to read notices, near the chapel.',
        fact: 'A handbill for a Chartist meeting. The People’s Charter of 1838 asked for six things, including a vote for every man and a secret ballot.' },
      { id: 'm_cholera', scene: 'manchester', x: 17 * T + 20, y: 19 * T + 10, icon: '⚠️', name: 'Cholera notice',
        clue: 'Where the whole street gets its water.',
        fact: 'A Board of Health notice from 1832, when cholera killed hundreds of people in Manchester. Dirty water and crowded housing spread disease in the fast-growing cities.' },
      { id: 'm_tenhours', scene: 'manchester', x: 26 * T + 30, y: 16 * T + 30, icon: '📜', name: 'Ten Hours leaflet',
        clue: 'Near the office where the wages are paid.',
        fact: 'A leaflet from the Ten Hours Movement. Workers and reformers campaigned to limit factory work to ten hours a day. Parliament passed the Ten Hours Act in 1847.' },
      { id: 'm_baletag', scene: 'manchester', x: 37 * T + 20, y: 24 * T + 20, icon: '🏷️', name: 'Cotton bale tag',
        clue: 'On the wharf, where the cotton comes off the barges.',
        fact: 'A shipping tag: “New Orleans to Liverpool.” The cotton trade tied Manchester’s mills to slavery in the American South and to cloth markets around the world, including India.' },
      { id: 'm_bobbin', scene: 'mill', x: 1700, y: 455, icon: '🧵', name: 'Wooden bobbin',
        clue: 'Inside the mill, near the spinning machines.',
        fact: 'A bobbin from a spinning mule. One mule could spin hundreds of threads at once. Child “piecers” like Annie tied the broken ones while the machine moved.' }
    ],
    events: []
  });

  /* ---------- helpers for event people on the cozy map ---------- */
  const PAL = {
    marcher: [{ skin: '#e8c0a0', hair: '#4a3020', top: '#5a4a3a', bottom: '#3a3a40' }, { skin: '#d8a888', hair: '#2a1a10', top: '#4a5a6a', bottom: '#3a3030' }, { skin: '#f0c8a8', hair: '#8a5a2a', top: '#6a3a3a', bottom: '#3a3a40' }],
    thief: { skin: '#f0c8a8', hair: '#3a2a1a', top: '#6a6040', bottom: '#3a3a3a' },
    ellis: { skin: '#e8c0a0', hair: '#7a6a5a', top: '#3a5a4a', bottom: '#3a3030' },
    peddler: { skin: '#d8a080', hair: '#2a2a2a', top: '#7a4a2a', bottom: '#3a3a40' }
  };
  const chibi = (c, pal, x, y, dir, step, h = 72, slot = '-') => G.sprite(c, slot, x, y, h * 40 / 56, h, k => { k.scale(h / 56, h / 56); G.chibi(k, pal, dir, step, {}); });
  function addNpc(n) { const d = man.def; n.px = n.x * T + T / 2; n.py = n.y * T + T - 4; d.npcs.push(n); return n; }
  const removeNpc = id => { const d = man.def; d.npcs.splice(0, d.npcs.length, ...d.npcs.filter(n => n.id !== id)); };
  const onMap = () => G.sceneName === 'manchester';

  /* ---------- 1 · Chartist rally ---------- */
  const rally = {
    id: 'rally', label: 'Chartist rally', weight: 3, scene: 'manchester',
    title: 'A Chartist rally is marching down the main street! Talk to the leader.',
    start(ev) {
      ev.x = Math.min(46 * T, (man.cam ? man.cam[0] : 0) + G.VW + 40); ev.talked = false;
      ev.npc = addNpc({ id: 'rally', name: 'Chartist marcher', x: 46, y: 15, reach: 70, spr: 'spr-chartist.png', look: 'A weaver carrying a banner: THE CHARTER.',
        drawFn: (k, t) => { k.scale(1.3, 1.3); G.chibi(k, PAL.marcher[0], 'left', t, {}); }, mark: () => !ev.talked,
        talk: () => {
          if (ev.talked) return say([['Chartist marcher', 'The Charter and no surrender!']]);
          ev.talked = true; G.addCoins(2);
          G.note('Chartists marched and signed petitions for the vote for every man. Parliament rejected their petitions in 1839 and 1842.');
          say([['Chartist marcher', 'Join us, lad! The People’s Charter: a vote for every man, rich or poor, and a secret ballot so the masters can’t bully us.'],
            ['Davis', 'Do you think Parliament will listen?'],
            ['Chartist marcher', 'They said no to three million names this spring. So we march, and we sign, and we come back. Here, a penny or two for walking with us.']]);
        } });
    },
    update(ev, dt) {
      if (!onMap()) return;
      ev.npc.sh=G.img('spr-chartist.png')?108:undefined; // Include the flag without shrinking the marcher's body.
      ev.x -= 50 * dt; ev.npc.px = ev.x; ev.npc.py = 15 * T + 36;
      if (ev.x < -200) { G.endEvent(ev); }
    },
    draw(c, t, ev) {
      for (let i = 1; i < 4; i++) {
        const x = ev.x + i * 46, y = 15 * T + 36 + (i % 2) * 14;
        chibi(c, PAL.marcher[i % 3], x, y, 'left', t + i, 64, 'spr-marcher-' + (i % 3 + 1) + '.png');
      }
      if (G.img('spr-chartist.png')) return; // The painted leader already carries the banner.
      for (let i = 0; i < 4; i += 2) { // banner on two poles
        const x = ev.x + i * 46;
        c.fillStyle = '#5a3a1a'; c.fillRect(x + 12, 15 * T - 46, 3, 50);
      }
      c.fillStyle = '#f2e6c4'; c.fillRect(ev.x + 12, 15 * T - 50, 95, 22); c.strokeStyle = '#7a2a10'; c.lineWidth = 2; c.strokeRect(ev.x + 12, 15 * T - 50, 95, 22);
      c.fillStyle = '#7a2a10'; c.font = 'bold 12px Georgia'; c.textAlign = 'center'; c.fillText('THE CHARTER', ev.x + 60, 15 * T - 35);
    },
    end() { removeNpc('rally'); }
  };

  /* ---------- 2 · Downpour ---------- */
  const downpour = {
    weather: true, id: 'downpour', label: 'Downpour', weight: 2, scene: 'manchester',
    title: 'A downpour! Rats are pouring out of the drains.',
    start(ev) { G.ambBoost.rain = 2.6; ev.spawned = false; ev.timer = 25; },
    update(ev, dt) {
      ev.timer -= dt; if (ev.timer <= 0) return G.endEvent(ev);
      if (onMap() && !ev.spawned && man.foes) {
        ev.spawned = true;
        [[10, 16], [35, 25]].forEach(([x, y]) => man.foes.push({ type: 'rat', rain: true, x: x * T + 20, y: y * T + 30, hx: x * T + 20, hy: y * T + 30, hp: 1, dead: 0, hurt: 0, vx: 0, vy: 0, wt: 0, dash: 0, cd: 1 + Math.random() * 2, ang: Math.random() * 6 }));
      }
      if (!onMap()) ev.spawned = false;
    },
    draw(c, t) {
      const [cx, cy] = man.cam; c.save(); c.fillStyle = 'rgba(30,40,60,.16)'; c.fillRect(cx, cy, G.VW, G.VH);
      c.strokeStyle = 'rgba(200,215,235,.45)'; c.lineWidth = 1.2; c.beginPath();
      for (let i = 0; i < 110; i++) { const x = cx + ((i * 97 + t * 260) % (G.VW + 40)) - 20, y = cy + ((i * 53 + t * 900) % (G.VH + 40)) - 20; c.moveTo(x, y); c.lineTo(x - 5, y + 16); }
      c.stroke(); c.restore();
    },
    end() { G.ambBoost.rain = 1; if (man.foes) man.foes.splice(0, man.foes.length, ...man.foes.filter(e => !e.rain)); }
  };

  /* ---------- 3 · Race the mill bell ---------- */
  const bell = {
    id: 'bell', label: 'Mill bell race', weight: 2,
    title: 'The mill bell! Race to the mill gate before it stops ringing.',
    start(ev) { // enough time to walk there, not enough to look around first
      const D = onMap() && man.davis; ev.timer = D ? Math.round(Math.hypot(D.x - (24 * T + 40), D.y - (11 * T + 20)) / 100 + 4) : 20; G.sfx('millbell'); ev.ring = 0; },
    update(ev, dt, D) {
      ev.timer -= dt; ev.ring += dt; if (ev.ring > 3) { ev.ring = 0; G.sfx('millbell'); }
      const made = G.sceneName === 'mill' || (onMap() && D && Math.hypot(D.x - (24 * T + 40), D.y - (11 * T + 20)) < 60);
      if (made) {
        const early = ev.timer >= 3; ev.timer = null; G.endEvent(ev); G.addCoins(early ? 5 : 3);
        G.toast('You beat the bell! Workers who came even a few minutes late were locked out and fined.', 6000);
      } else if (ev.timer <= 0) {
        ev.timer = null; G.endEvent(ev);
        G.toast('The bell has stopped. A worker this late would be locked out and lose a morning’s pay.', 6000);
      }
    }
  };

  /* ---------- 4 · Pickpocket ---------- */
  const thief = {
    id: 'thief', label: 'Pickpocket', weight: 2, scene: 'manchester', when: () => S.coins >= 2,
    title: '',
    start(ev) {
      const D = man.davis; ev.mode = 'come'; ev.life = 0; G._thief = ev; // G._thief: for tests
      const spots = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [D.x + a * 220, D.y + b * 180]).filter(([x, y]) => man.walkable(x, y));
      [ev.x, ev.y] = spots[0] || [D.x + 60, D.y]; ev.dir = 'down';
    },
    update(ev, dt, D) {
      if (!onMap() || !D) return;
      ev.life += dt;
      const dx = D.x - ev.x, dy = D.y - ev.y, L = Math.hypot(dx, dy) || 1;
      const move = (sx, sy, sp) => {
        const nx = ev.x + sx * sp * dt, ny = ev.y + sy * sp * dt;
        if (man.walkable(nx, ev.y)) ev.x = nx; else ev.wig = (ev.wig || 0) + 1;
        if (man.walkable(ev.x, ny)) ev.y = ny; else ev.wig = (ev.wig || 0) + 1;
        ev.dir = Math.abs(sx) > Math.abs(sy) ? (sx > 0 ? 'right' : 'left') : (sy > 0 ? 'down' : 'up');
      };
      if (ev.mode === 'come') {
        if (D.swing > 0 && L < 65) { ev.mode = 'caught'; G.endEvent(ev); G.sfx('hit'); G.addCoins(2); G.toast('You guarded your coins!', 3500, true); return; }
        move(dx / L, dy / L, 135);
        if (L < 26) {
          ev.took = Math.min(3, S.coins); G.addCoins(-ev.took); G.sfx('thief'); ev.mode = 'run'; ev.timer = 20; ev.grace = 1.2;
          G.toast(`💰 -${ev.took} 🪙 · ` + 'A pickpocket grabbed your coins! Catch him: run into him or swing 👜.', 5000);
        } else if (ev.life > 14) G.endEvent(ev);
      } else if (ev.mode === 'run') {
        ev.timer -= dt; ev.grace -= dt;
        // run: pick the open direction (of 16) that gets furthest from Davis, and stick with it for a moment
        ev.pickT = (ev.pickT || 0) - dt;
        if (ev.pickT <= 0 || !man.walkable(ev.x + ev.fx * 24, ev.y + ev.fy * 24)) {
          let best = -1e9;
          for (let k = 0; k < 16; k++) {
            const a = k * Math.PI / 8, vx = Math.cos(a), vy = Math.sin(a);
            if (!man.walkable(ev.x + vx * 30, ev.y + vy * 30) || !man.walkable(ev.x + vx * 60, ev.y + vy * 60)) continue;
            const sc = Math.hypot(ev.x + vx * 60 - D.x, ev.y + vy * 60 - D.y) + (ev.fx ? (vx * ev.fx + vy * ev.fy) * 25 : 0);
            if (sc > best) { best = sc; ev.fx = vx; ev.fy = vy; }
          }
          ev.pickT = .45;
        }
        if (ev.fx != null) move(ev.fx, ev.fy, ev.grace > 0 ? 185 : 118);
        if (ev.grace <= 0 && (L < 28 || (D.swing > 0 && L < 62))) {
          ev.mode = 'caught'; ev.timer = null; G.endEvent(ev); G.addCoins(ev.took + 2); G.sfx('hit');
          say([['Pickpocket', 'All right, all right! Here’s your money, and a bit extra. Don’t tell the constable!'],
            ['Pickpocket', 'Me mam was fined half her wages this week. Rent’s due Saturday.'],
            ['Davis', 'In a mill town, a fine could mean a family went hungry.']]);
        } else if (ev.timer <= 0) { ev.timer = null; G.endEvent(ev); G.toast('The pickpocket got away. Hold on to your coins!', 4500); }
      }
    },
    draw(c, t, ev) { chibi(c, PAL.thief, ev.x, ev.y, ev.dir, ev.mode === 'run' || ev.mode === 'come' ? t * 1.6 : 0, 60, 'spr-pickpocket.png'); if (ev.mode === 'run') { c.fillStyle = '#ffd94a'; c.font = 'bold 18px system-ui'; c.textAlign = 'center'; c.fillText('💰', ev.x, ev.y - 66); } }
  };

  /* ---------- 5 · A curious neighbour asks a question (spaced review) ---------- */
  const STREET_Q = [
    { q: 'Where did most of the cotton in Manchester’s mills come from?', opts: ['The American South, grown by enslaved people', 'Farms around Manchester', 'China'], why: 'It came from the American South, through New Orleans and Liverpool.' },
    { q: 'What did the Chartists want?', opts: ['A vote for every man', 'Cheaper cotton', 'More mills'], why: 'The Chartists wanted the vote for every man, not just the rich.' },
    { q: 'What powered every machine in a big mill?', opts: ['One steam engine burning coal', 'A windmill', 'Horses walking in circles'], why: 'One coal-fired steam engine turned a line shaft that drove every machine.' },
    { q: 'Why did so many people crowd into Manchester?', opts: ['To find work in the mills', 'To visit the seaside', 'Because farmland in the city was cheap'], why: 'Families left the countryside to find work in the mills. That growth of cities is called urbanization.' }
  ];
  const curious = {
    id: 'curious', label: 'Street question', weight: 3, scene: 'manchester', when: () => S.f.manDone || S.f.millIn, // not before Martha and the mill have taught it
    title: 'Mrs. Ellis by the pump has a question for you. A right answer earns coins.',
    start(ev) {
      ev.npc = addNpc({ id: 'ellis', name: 'Mrs. Ellis', x: 16, y: 17, reach: 70, spr: 'spr-ellis.png', look: 'A neighbour with a bucket, waiting her turn at the pump.',
        drawFn: k => { k.scale(1.3, 1.3); G.chibi(k, PAL.ellis, 'down', 0, { scarf: '#9a8a6a' }); }, mark: () => true, talk: () => ask(ev) });
    },
    end() { removeNpc('ellis'); }
  };
  function ask(ev, not) {
    S.streetQ = S.streetQ || 0; const q = STREET_Q[S.streetQ % STREET_Q.length];
    const opts = shuffle(q.opts.map((t, i) => ({ t, ok: i === 0 }))).filter(o => o.t !== not);
    G.choose('Mrs. Ellis', 'You look like a clever lad. Tell me this: ' + q.q, opts.map(o => ({ text: o.t, fn: () => {
      if (o.ok) { S.streetQ++; G.save(); G.sfx('right'); G.addCoins(not ? 1 : 3); say([['Mrs. Ellis', not ? 'That’s right! ' + q.why : 'That’s right! ' + q.why + ' Here, three pennies for a sharp mind.']], () => G.endEvent(ev)); }
      else if (!not) { G.sfx('no'); say([['Mrs. Ellis', 'Not that one. Try once more!']], () => ask(ev, o.t)); }
      else { G.sfx('no'); say([['Mrs. Ellis', 'Not quite, love. ' + q.why + ' Ask me again another day.']], () => G.endEvent(ev)); }
    } })));
  }

  /* ---------- 6 · The peddler's cart ---------- */
  const peddler = {
    id: 'peddler', label: 'Peddler', weight: 3, scene: 'manchester',
    title: 'A peddler has set up a cart by the chapel. Bring coins!',
    start(ev) {
      ev.npc = addNpc({ id: 'peddler', name: 'Peddler', x: 12, y: 13, reach: 74, sw:G.img('spr-peddler.png')?120:undefined, spr: 'spr-peddler.png', look: 'A peddler with a handcart of bread, pies, ribbons and old lanterns.',
        drawFn: k => { k.scale(1.3, 1.3); G.chibi(k, PAL.peddler, 'down', 0, {}); }, mark: () => true, talk: shop });
    },
    draw(c) { if (G.img('spr-peddler.png')) return; const x = 13 * T + 10, y = 13 * T + 8; c.fillStyle = '#7a5a30'; c.fillRect(x, y, 50, 24); c.fillStyle = '#d8b878'; c.fillRect(x + 4, y - 8, 42, 10); c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(x + 10, y + 26, 7, 0, 7); c.arc(x + 40, y + 26, 7, 0, 7); c.fill(); },
    end() { removeNpc('peddler'); }
  };
  function shop() {
    const buy = (cost, fn) => () => { if (S.coins < cost) { G.sfx('no'); return say([['Peddler', 'You’re short, lad. Find a few more pennies and come back.' + ' (🪙 ' + cost + ')']]); } G.addCoins(-cost); G.sfx('buy'); fn(); };
    G.choose('Peddler', 'Bread, pies, a lantern! What’ll it be?' + ' (🪙 ' + S.coins + ')', [
      { text: 'Bread roll · 2 🪙 (+1 ♥)', fn: buy(2, () => G.give('bread')) },
      { text: 'Meat pie · 4 🪙 (+2 ♥)', fn: buy(4, () => G.give('pie')) },
      G.artsHere().length && { text: 'Artifact lantern · 5 🪙 (hidden artifacts glow for 30 seconds)', fn: buy(5, () => { G.lantern(30); G.toast('🏮 The lantern glows. Hidden artifacts sparkle for 30 seconds. Click them!', 6000); }) },
      { text: 'Just looking', fn: () => say([['Peddler', 'Suit yourself. I’ll be here till the rain sets in.']]) }
    ].filter(Boolean));
  }

  G.FUN.manchester.events.push(rally, downpour, bell, thief, curious, peddler);

  /* ---------- the mill: a steam vent while the engine shakes ---------- */
  const VENT = [1150, 1240];
  let ventTold = false, ventSide = 0;
  const ventPhase = () => (G.t % 3.4);
  function cleanRun() { if (f('ventClean')) return; set('ventClean'); G.sfx('right'); G.addCoins(1); }
  mill.def.onUpdate = (dt, D) => {
    if (!f('millIn') || f('engineFixed')) return;
    const ph = ventPhase();
    if (ph < .05 && !mill._hiss) { mill._hiss = 1; G.sfx('hiss'); } else if (ph > .05) mill._hiss = 0;
    if (ph > 1.1 && ph < 1.15 && !mill._steam) { mill._steam = 1; G.sfx('steam'); } else if (ph > 1.2) mill._steam = 0;
    // one coin, once, for getting past without a scratch
    if (D.x < VENT[0]) { if (ventSide === 2) cleanRun(); ventSide = 1; } else if (D.x > VENT[1]) { if (ventSide === 1) cleanRun(); ventSide = 2; }
    if (ph > 1.1 && ph < 2.1 && D.x > VENT[0] && D.x < VENT[1]) {
      // the steam pushes Davis on the way he is already walking, so it never throws him back or cancels his walk
      if (ventTold) G.hurt(1); ventSide = 0; // the first blast is only a warning
      D.x = D.face < 0 ? VENT[0] - 8 : VENT[1] + 8;
      if (D.tx != null && (D.tx - D.x) * D.face < 0) D.tx = D.x;
      if (!ventTold) { ventTold = true; G.toast('Steam! Watch the pipe: wait for the blast to stop, then run past.', 5000); }
    }
  };
  mill.def.hotspots.push({ id: '_vent', name: '', x: -9999, y: -9999, w: 0, h: 0, at: -9999, look: '', draw(c, t) {
    if (!f('millIn')) return;
    const x = (VENT[0] + VENT[1]) / 2;
    if (f('engineFixed')) return;
    const pipe = (px, w, y, h) => { const g = c.createLinearGradient(px, 0, px + w, 0); g.addColorStop(0, '#2c2521'); g.addColorStop(.35, '#8b7763'); g.addColorStop(.6, '#5d4e42'); g.addColorStop(1, '#231d1a'); c.fillStyle = g; c.fillRect(px, y, w, h); };
    pipe(x - 8, 16, 384, 116); pipe(x - 13, 26, 372, 13); pipe(x - 12, 24, 438, 8); pipe(x - 15, 30, 492, 9);
    const ph = ventPhase();
    if (ph < 1.1) { if (ph > .5) { c.strokeStyle = 'rgba(255,217,74,.95)'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, 486, 52, 11, 0, 0, 7); c.stroke(); }
      for (let i = 0; i < 4; i++) { const p = (ph * 2 + i * .33) % 1; const px = x + Math.sin(i * 2 + t * 3) * 6, py = 368 - p * 48, r = 13 + p * 20, g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(240,240,240,${.55 * (1 - p)})`); g.addColorStop(1, 'rgba(240,240,240,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); } }
    else if (ph < 2.1) {
      const p = (ph - 1.1);
      for (let i = 0; i < 16; i++) {
        const q = (i / 16 + t * 1.5) % 1, px = x + Math.sin(i * 1.7 + t * 4) * (20 + q * 40), py = 480 - q * 320, r = 22 + q * 38 * Math.min(1, p * 3);
        const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(250,250,250,${.6 * (1 - q * .6)})`); g.addColorStop(1, 'rgba(250,250,250,0)');
        c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill();
      }
    }
  } });

  /* ---------- the belt puzzle: put the power chain in order ---------- */
  const CHAIN = [
    'Coal burns in the furnace.',
    'The fire boils water in the boiler, making steam.',
    'Steam pushes the piston, and the big beam rocks.',
    'The flywheel turns the line shaft along the ceiling.',
    'Leather belts carry the power down to the spinning mules.'
  ];
  const NUDGE = ['Start where the energy starts: something has to burn.', 'What does the fire heat up?', 'What does the steam push?', 'What does the flywheel turn?', 'How does the power get from the ceiling down to each machine?'];
  G.powerPuzzle = function () {
    let got = 0, mistakes = 0;
    const cards = shuffle(CHAIN.map((t, i) => ({ t, i })));
    G.panel(`<div class="puzzle ordered"><h2>⚙️ Get the power flowing</h2>
      <p><b>Mr. Hughes:</b> “Tell me how the power gets from the coal to Annie’s machine. Click the steps in order, first to last.”</p>
      <ol class="chain"></ol><div class="cards"></div><p class="pmsg" role="status"></p></div>`, [{ text: 'Not now', alt: true }]);
    const p = G.$('panel'), box = p.querySelector('.cards'), chain = p.querySelector('.chain'), msg = p.querySelector('.pmsg');
    cards.forEach(cd => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.step=cd.i; b.textContent = G.tr(cd.t); G.funPic(b, 'puzzle-' + (cd.i + 1) + '.png');
      b.onclick = e => {
        e.stopPropagation();
        if (cd.i === got) {
          G.sfx('click'); got++; b.remove(); const li = document.createElement('li'); li.textContent = G.tr(cd.t); G.funPic(li, 'puzzle-' + (cd.i + 1) + '.png'); chain.appendChild(li);
          msg.textContent = got < CHAIN.length ? G.tr('Yes. And then?') : '';
          if (got === CHAIN.length) done();
        } else {
          mistakes++; G.sfx('no'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          msg.textContent = G.tr('Mr. Hughes: “Not yet. ' + NUDGE[got] + '”');
        }
      };
      box.appendChild(b);
    });
    box.querySelector('button').focus();
    function done() {
      set('beltFixed'); G.addCoins(mistakes ? 1 : 3);
      G.note('Coal → boiler (steam) → piston and beam → flywheel and line shaft → belts → spinning mules. One engine powered the whole mill.');
      // the finished chain runs once, step by step, before the card closes
      const steps = [...chain.children], still = !G.motionEnabled();
      steps.forEach((li, i) => setTimeout(() => { li.classList.add('lit'); G.sfx(i === 1 || i === 2 ? 'steam' : 'click'); }, still ? 0 : 200 + i * 340));
      const btns = p.querySelector('.btns'); if (btns) btns.style.visibility = 'hidden';
      setTimeout(() => { if (p.contains(chain)) G.closePanel();
      say([['Mr. Hughes', mistakes ? 'That’s it! You got there in the end.' : 'Spot on, first try! You’d make a fine engine man.'],
        ['Mr. Hughes', 'Coal, steam, piston, shaft, belts. Up the ladder I go… There! Hear the mules start up again?'],
        ['Davis', 'One engine, a thousand spindles.']], () => G.setGoal(G.scene.def.goal())); }, still ? 900 : 2300);
    }
  };
})();
