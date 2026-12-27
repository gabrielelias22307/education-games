/* Davis · fun layer (added 2026-12-19 after the playtest):
     hearts, local food and a cozy faint · coins and hidden artifacts · 3 stars per place on the world map
     random events each visit · richer sound: place ambience, footsteps, new effects, mixer, ducking under Read aloud
     the yellow guide arrow waits until the student asks for a hint (Menu can keep it on).
   A place adds its own things with G.addFun(placeId, { coinFact, food, arts, pickups, events, faint, trader, quiz }).
   Loaded after all content and engine/accessibility.js, before the locales and engine/i18n.js. */
(function () {
  const G = window.G, $ = G.$, S = G.S;
  const def = (k, v) => { if (S[k] == null) S[k] = v; };
  def('maxHp', 10); def('hp', S.maxHp); def('coins', 0); def('arts', []); def('got', {}); def('visits', {}); def('starSeen', {});
  def('vol', { music: .8, fx: .9, amb: .7 });
  S.f.toldOuch = 1; // the old "slowed you down" tip is replaced by the hearts tip

  /* ---------- places ---------- */
  const PLACES = G.PLACES = {
    manchester: { name: 'Manchester', node: 'manchester', scenes: ['manchester', 'mill', ...Object.keys(G.scenes).filter(id => id.startsWith('england-'))], done: 'manDone', check: 'manchester' },
    delhi: { name: 'Delhi', node: 'delhi', scenes: ['delhi', 'bazaar'], done: 'fbDone', check: 'delhi' },
    tea: { name: 'Tea Hills', node: 'tea', scenes: ['teahills', 'tea'], done: 'teaFbDone', check: 'tea' },
    goldcoast: { name: 'Gold Coast', node: 'goldcoast', scenes: ['goldcoast', 'castle'], done: 'gcDone', check: 'goldcoast' },
    congo: { name: 'Congo River', node: 'congo', scenes: ['congo', 'boat'], done: 'congoDone', check: 'congo' },
    berlin: { name: 'Berlin', node: 'berlin', scenes: ['berlin', 'borsig'], done: 'berlinFbDone', check: 'berlin' }
  };
  const placeOf = scene => Object.keys(PLACES).find(k => PLACES[k].scenes.includes(scene));
  G.FUN = {};
  G.addFun = (place, d) => { G.FUN[place] = Object.assign(G.FUN[place] || {}, d); };
  const fun = () => G.FUN[placeOf(G.sceneName)] || {};

  /* =====================================================================
     SOUND: effects, ambience and footsteps (all made in code, no files)
     ===================================================================== */
  let fxBus = null, ambBus = null, white = null, brown = null;
  function audio() {
    const ac = WW.ac; if (!ac) return null;
    if (!fxBus) {
      fxBus = ac.createGain(); fxBus.connect(ac.destination);
      ambBus = ac.createGain(); ambBus.gain.value = 0; ambBus.connect(ac.destination);
      const n = ac.sampleRate * 2;
      white = ac.createBuffer(1, n, ac.sampleRate); brown = ac.createBuffer(1, n * 2, ac.sampleRate);
      const w = white.getChannelData(0), b = brown.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) w[i] = Math.random() * 2 - 1;
      for (let i = 0; i < n * 2; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; b[i] = last * 3.5; }
      applyVolume();
    }
    return ac;
  }
  function applyVolume() {
    if (WW.music && WW.music.setVolume) WW.music.setVolume(S.vol.music);
    if (fxBus) fxBus.gain.value = S.music ? S.vol.fx : 0;
  }
  const pan = (node, p, dest) => { const ac = WW.ac; if (p && ac.createStereoPanner) { const s = ac.createStereoPanner(); s.pan.value = p; node.connect(s); s.connect(dest || fxBus); } else node.connect(dest || fxBus); };
  function tone(type, f, t, d, peak, o = {}) {
    const ac = WW.ac, osc = ac.createOscillator(), g = ac.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + d);
    const a = o.a || .005; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
    osc.connect(g); pan(g, o.pan, o.dest); osc.start(t); osc.stop(t + a + d + .05);
  }
  function noise(t, d, peak, o = {}) {
    const ac = WW.ac, src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = o.brown ? brown : white; fl.type = o.type || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t); fl.Q.value = o.q || 1;
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + d);
    const a = o.a || .003; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d);
    src.connect(fl); fl.connect(g); pan(g, o.pan, o.dest); src.start(t, Math.random() * 1.5); src.stop(t + a + d + .05);
  }
  const bell = (f, t, peak = .07, d = .6) => { tone('sine', f, t, d, peak); tone('sine', f * 2.76, t, d * .4, peak * .25); tone('sine', f * 5.4, t, d * .2, peak * .1); };
  const FX = {
    talk: t => tone('sine', 480 + Math.random() * 140, t, .045, .025),
    item: t => [784, 988, 1175].forEach((f, i) => bell(f, t + i * .07, .06, .5)),
    coin: t => { tone('square', 1319, t, .05, .035); tone('square', 1760, t + .055, .22, .035); bell(2637, t + .055, .02, .3); },
    artifact: t => { [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, t + i * .06, .05, .7)); noise(t + .1, .6, .02, { type: 'highpass', f: 6000 }); },
    // Davis swings his satchel: a quick whoosh of air plus the leather strap creaking (made louder on 20 Dec, Gabriel asked for it)
    swing: t => { noise(t, .16, .16, { f: 600, to: 3400, q: 1.2, a: .02 }); tone('triangle', 260, t, .09, .05, { to: 140 }); noise(t + .1, .05, .05, { f: 900, q: 3 }); },
    hit: t => { tone('sine', 190, t, .14, .26, { to: 55 }); noise(t, .07, .14, { f: 1300 }); tone('square', 520, t, .05, .035, { to: 300 }); },
    poof: t => { noise(t, .35, .09, { f: 1800, to: 400, q: .8, a: .01 }); [660, 880, 1175].forEach((f, i) => bell(f, t + .05 + i * .05, .035, .3)); },
    heart: t => { tone('triangle', 330, t, .2, .14, { to: 150 }); tone('sine', 90, t, .15, .2, { to: 45 }); },
    ouch: t => FX.heart(t),
    lowhp: t => { tone('sine', 880, t, .07, .05); tone('sine', 880, t + .16, .07, .05); },
    heal: t => { tone('sine', 523, t, .3, .07, { to: 1047, a: .02 }); bell(1568, t + .25, .05, .5); },
    eat: t => { for (let i = 0; i < 3; i++) noise(t + i * .09, .05, .07, { f: 2200 + i * 300, q: 2 }); },
    door: t => { tone('sine', 140, t, .08, .14); noise(t, .05, .05, { f: 700 }); tone('sine', 120, t + .14, .08, .12); noise(t + .14, .05, .04, { f: 600 }); },
    no: t => { tone('triangle', 233, t, .1, .08); tone('triangle', 196, t + .13, .17, .08); },
    right: t => [1047, 1319, 1568].forEach((f, i) => bell(f, t + i * .06, .05, .55)),
    step: t => tone('sine', 600, t, .03, .03),
    whoosh: t => noise(t, .7, .05, { f: 250, to: 3200, q: .8, a: .25 }),
    star: t => { [784, 988, 1175, 1568, 1976].forEach((f, i) => bell(f, t + i * .08, .06, .8)); noise(t + .2, .9, .02, { type: 'highpass', f: 7000 }); },
    faint: t => { tone('sine', 660, t, .9, .07, { to: 150 }); tone('sine', 990, t, .9, .03, { to: 225 }); },
    steam: t => noise(t, .55, .08, { type: 'highpass', f: 2500, a: .04 }),
    hiss: t => noise(t, .35, .025, { type: 'highpass', f: 4000, a: .05 }),
    millbell: t => { for (let i = 0; i < 3; i++) bell(659, t + i * .55, .12, 1.4); },
    event: t => { tone('triangle', 392, t, .14, .07); tone('triangle', 523, t + .12, .25, .07); },
    thief: t => { tone('sine', 1500, t, .1, .05, { to: 2400 }); tone('sine', 2400, t + .12, .12, .05, { to: 1500 }); },
    buy: t => { FX.coin(t); FX.item(t + .15); },
    click: t => tone('sine', 900, t, .03, .04),
    // the terrarium carries Davis through time. Built from the earlier Davis games' sounds:
    // Davis and the Dispatches' glass chimes (C5 E5 G5 C6) and Davis: Timewalker's portal (ten rising tones, each 1.19 times higher)
    terrarium: t => {
      tone('sine', 110, t, 2.6, .05, { a: .7 }); tone('sine', 164.8, t + .25, 2.3, .03, { a: .7 }); // the glass starts to hum
      for (let i = 0; i < 10; i++) tone('sine', 220 * Math.pow(1.19, i), t + .35 + i * .09, .9, .032); // the portal rises
      noise(t + .25, 1.7, .03, { f: 300, to: 5200, q: .7, a: .7 });                            // the rush of air
      [523, 659, 784, 1047].forEach((f, i) => bell(f * 2, t + 1.15 + i * .12, .035, 1.2));     // the glass chimes as Davis lands
    },
    travel: t => { for (let i = 0; i < 10; i++) tone('sine', 220 * Math.pow(1.19, i), t + i * .07, .6, .028); noise(t, .8, .025, { f: 300, to: 4200, q: .8, a: .3 }); [1047, 1568].forEach((f, i) => bell(f, t + .7 + i * .1, .03, .8)); },
    glass: t => { bell(1568, t, .035, .9); bell(2093, t + .09, .022, .7); },
    landed: t => [523, 659, 784, 1047].forEach((f, i) => bell(f, t + i * .12, .045, .9))
  };
  G.FX = FX;
  G.sfx = function (n, options) {
    const quietGlass=n==='glass' && options?.quietGlass===true;
    if (!S.music || !FX[n] || (G.scene?.isQuiet?.() && !quietGlass)) return;
    const ac = audio(); if (!ac) return;
    FX[n](ac.currentTime + .01);
  };

  // footsteps that change with the ground
  const STEP = {
    cobble: t => { noise(t, .035, .06, { f: 1900, q: 2 }); tone('sine', 115, t, .04, .05); },
    stone: t => noise(t, .04, .05, { f: 1300, q: 1.5 }),
    wood: t => { tone('sine', 95, t, .06, .08); noise(t, .04, .035, { f: 520 }); },
    grass: t => noise(t, .08, .02, { type: 'highpass', f: 2600 }),
    sand: t => noise(t, .09, .035, { f: 900, q: .7 }),
    dirt: t => { noise(t, .06, .04, { f: 650 }); tone('sine', 90, t, .04, .03); }
  };
  const SURFACE = { // tile letter -> sound, per scene
    _: { r: 'cobble', p: 'stone', c: 'wood', g: 'grass' },
    hub: { g: 'wood', c: 'wood', r: 'wood' }, delhi: { r: 'dirt', p: 'stone' }, teahills: { r: 'dirt' },
    goldcoast: { r: 'sand', p: 'stone' }, congo: { r: 'sand', p: 'wood' },
    mill: 'stone', castle: 'stone', bazaar: 'stone', tea: 'wood', boat: 'wood'
  };
  let stepDist = 0, lastPos = null, stepSide = 1;
  function footsteps() {
    const sc = G.scene, D = sc && sc.davis; if (!D || G.busy() || sc.isQuiet?.()) { lastPos = null;stepDist=0; return; }
    const pos = [D.x, D.y == null ? 0 : D.y];
    if (lastPos) {
      const d = Math.hypot(pos[0] - lastPos[0], pos[1] - lastPos[1]);
      if (d > 0 && d < 30) stepDist += d;
      if (stepDist > (D.y == null ? 46 : 30)) {
        stepDist = 0; const ac = audio();
        if (ac && S.music) {
          const per = SURFACE[G.sceneName];
          let kind = typeof per === 'string' ? per : null;
          if (!kind && sc.tileAt) { const tl = sc.tileAt(D.x, D.y); kind = (per && per[tl]) || SURFACE._[tl] || 'grass'; }
          stepSide = -stepSide; const fnc = STEP[kind || 'stone']; if (fnc) { const keep = fxBus.gain.value; fnc(ac.currentTime + .01); }
        }
      }
    }
    lastPos = pos;
  }

  // ambience beds: looping filtered noise plus little random sounds
  const AMB = { hub: ['room'], world: ['sea'], manchester: ['rain', 'town'], mill: ['mill'], delhi: ['crowd', 'birds'], bazaar: ['crowd'],
    teahills: ['birds', 'wind'], tea: ['wind', 'birds'], goldcoast: ['waves', 'birds'], castle: ['waves', 'rain'], congo: ['river', 'insects'], boat: ['river', 'paddle'], berlin:['town','bells'], borsig:['mill'], portsaid:['waves','wind'], tokyo:['birds','wind'] };
  let ambKey = '', ambStop = [], ambLevel = {};
  G.ambBoost = {}; // e.g. G.ambBoost.rain = 2.2 during a downpour
  function bed(buf, ftype, f, q, gain, name, lfo) {
    const ac = WW.ac, src = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; src.loop = true; fl.type = ftype; fl.frequency.value = f; fl.Q.value = q; g.gain.value = gain;
    src.connect(fl); fl.connect(g); g.connect(ambBus); src.start(ac.currentTime, Math.random() * 2);
    ambLevel[name] = { g, base: gain };
    let l = null; if (lfo) { l = ac.createOscillator(); const lg = ac.createGain(); l.frequency.value = lfo[0]; lg.gain.value = lfo[1]; l.connect(lg); lg.connect(lfo[2] === 'f' ? fl.frequency : g.gain); l.start(); }
    ambStop.push(() => { try { src.stop(); l && l.stop(); } catch (e) { } g.disconnect(); });
  }
  function every(ms, fn, chance = 1) { const id = setInterval(() => { if (WW.ac && S.music && Math.random() < chance) fn(WW.ac.currentTime + .02); }, ms); ambStop.push(() => clearInterval(id)); }
  const A = o => Object.assign({ dest: ambBus }, o);
  const BEDS = {
    room: () => { bed(brown, 'lowpass', 180, .7, .02, 'room'); every(1000, t => tone('sine', 1800, t, .015, .006, A({}))); },
    sea: () => { bed(brown, 'lowpass', 700, .7, .04, 'sea', [.1, .025]); },
    rain: () => { bed(white, 'bandpass', 3500, .4, .045, 'rain'); every(90, t => tone('sine', 1800 + Math.random() * 2500, t, .02, .012 * (G.ambBoost.rain || 1), A({ pan: Math.random() - .5 })), .35); },
    town: () => { bed(brown, 'lowpass', 420, .7, .035, 'town'); every(5200, t => { for (let i = 0; i < 4; i++) noise(t + i * .23, .04, .05, A({ f: 900, q: 3, pan: -.4 + i * .2 })); }, .5);
      every(14000, t => { tone('sawtooth', 98, t, 1.6, .02, A({ a: .3 })); tone('sawtooth', 147, t, 1.6, .012, A({ a: .3 })); }, .6); },
    mill: () => { bed(brown, 'lowpass', 160, .7, .05, 'millhum');
      every(125, t => { const rough = !G.S.f.engineFixed; noise(t, .035, (rough ? .05 : .025) * (Math.random() < .5 ? 1 : .6), A({ f: Math.random() < .5 ? 2200 : 3600, q: 3, pan: Math.random() - .5 })); });
      every(2600, t => { if (!G.S.f.engineFixed) tone('sine', 2300, t, .5, .012, A({ to: 2600, a: .05 })); }, .6); },
    crowd: () => { bed(white, 'bandpass', 700, .6, .03, 'crowd', [.35, .012]); every(6000, t => { bell(2800, t, .015, .25); }, .4); },
    birds: () => { every(1700, t => { const n = 2 + Math.floor(Math.random() * 3), f = 2400 + Math.random() * 1600; for (let i = 0; i < n; i++) tone('sine', f, t + i * .11, .07, .012, A({ to: f * 1.4, pan: Math.random() - .5 })); }, .55); },
    wind: () => { bed(brown, 'bandpass', 420, 1.2, .045, 'wind', [.07, 260, 'f']); },
    waves: () => { bed(brown, 'lowpass', 900, .7, .05, 'waves', [.11, .04]); every(9000, t => { tone('sine', 1250, t, .25, .012, A({ to: 850 })); tone('sine', 1150, t + .3, .3, .01, A({ to: 780 })); }, .5); },
    river: () => { bed(brown, 'lowpass', 650, .7, .05, 'river'); bed(white, 'bandpass', 1400, 4, .008, 'gurgle', [.6, .006]); },
    insects: () => { bed(white, 'bandpass', 5200, 6, .02, 'insects', [17, .014]); },
    bells: () => {const ring=t=>[392,523,659].forEach((f,i)=>tone('sine',f,t+i*.45,1.5,.018,A({})));if(S.music)ring(WW.ac.currentTime+.1);every(9000,ring);},
    paddle: () => { every(700, t => noise(t, .25, .03, A({ f: 600, to: 300, brown: true }))); }
  };
  function setAmbience() {
    const fbOpen = !$('flash').classList.contains('hidden');
    const key = $('title').classList.contains('hidden') ? (G.csOpen?.() ? (G.csAmbience?.() || 'cutscene') : fbOpen ? 'flash' : G.sceneName) : 'title';
    if (key === ambKey) return;
    ambKey = key; ambStop.forEach(s => s()); ambStop = []; ambLevel = {};
    if (!audio()) { ambKey = ''; return; }
    (AMB[key] || (/^england-(coal|railway|barge)/.test(key) ? ['town'] : /^england-/.test(key) ? ['room', 'rain'] : [])).forEach(k => BEDS[k] && BEDS[k]());
  }
  function ambienceMix() {
    if (!ambBus) return;
    const speaking = 'speechSynthesis' in window && speechSynthesis.speaking;
    const want = S.music ? S.vol.amb * (speaking ? .35 : 1) * (G.scene?.isQuiet?.() || G.csOpen?.() && !G.csAmbience?.() ? 0 : G.csOpen?.() ? .65 : 1) : 0;
    ambBus.gain.setTargetAtTime(want, WW.ac.currentTime, .3);
    if (ambLevel.rain) ambLevel.rain.g.gain.setTargetAtTime(ambLevel.rain.base * (G.ambBoost.rain || 1), WW.ac.currentTime, .5);
    if (WW.music && WW.music.duck && speaking !== ambienceMix.spoke) { ambienceMix.spoke = speaking; WW.music.duck(speaking); }
  }

  /* =====================================================================
     HUD: hearts, coins, artifacts, event timer
     ===================================================================== */
  const hud = document.createElement('div'); hud.id = 'hud'; hud.setAttribute('aria-live', 'polite');
  hud.innerHTML = '<div id="hearts" role="img"></div><div id="hudrow"><span id="hudCoins" title="Coins"></span><span id="hudArts" title="Hidden artifacts found here"></span><span id="hudTimer"></span></div>';
  $('stage').appendChild(hud);
  const faintEl = document.createElement('div'); faintEl.id = 'faint'; $('stage').appendChild(faintEl);
  const hurtEl = document.createElement('div'); hurtEl.id = 'hurtFlash'; $('stage').appendChild(hurtEl);
  const hudIcon = (slot,fallback) => {
    const im=G.img(slot);
    return im ? `<img src="${im.src}" alt="" width="22" height="22" style="object-fit:contain;vertical-align:middle">` : fallback;
  };
  G.drawHud = function () {
    const show = $('title').classList.contains('hidden') && $('flash').classList.contains('hidden');
    hud.style.display = show ? '' : 'none';
    const hearts = $('hearts'); let h = '';
    for (let i = 0; i < S.maxHp / 2; i++) { const v = S.hp - i * 2, kind=v>=2?'full':v===1?'half':'empty'; h += `<span class="hrt ${kind}">${hudIcon('hud-heart-'+kind+'.png','♥')}</span>`; }
    hearts.innerHTML = S.storyMode ? h + '<span class="story">∞</span>' : h;
    hearts.setAttribute('aria-label', `Hearts: ${S.hp / 2} of ${S.maxHp / 2}`);
    hearts.style.display = G.sceneName === 'world' || G.sceneName === 'hub' ? 'none' : '';
    const p = placeOf(G.sceneName), coin = 'coin-' + p + '.png'; // each place has its own coin picture
    $('hudCoins').innerHTML = hudIcon(G.img(coin) ? coin : 'hud-coin.png','🪙') + ' ' + S.coins;
    const arts = (G.FUN[p] || {}).arts;
    $('hudArts').innerHTML = arts ? `${hudIcon('hud-artifact.png','🏺')} ${arts.filter(a => S.arts.includes(a.id)).length}/${arts.length}` : '';
    hud.classList.toggle('low', S.hp <= 2 && !S.storyMode);
    $('bSwing').style.display = G.scene && G.scene.foes ? '' : 'none'; // nothing to swing at in the side scenes
  };
  // big moments wait their turn so one toast does not hide another
  // (2026-12-26: every message goes through here. "A new path is open" used to be covered after 0.2 seconds.)
  const queue = [], show = G.toast; let current = null, since = 0, qTimer = 0;
  const readTime = t => Math.max(2800, 1200 + 330 * t.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length); // the least time a message stays when others wait: time to read it
  G.toast = G.toastQ = function (text, ms, now) {
    if ((current && current[0] === text) || queue.some(q => q[0] === text)) return;
    if (now || /^(🔒|Ouch|Steam!)/.test(text)) { current = null; queue.unshift([text, ms || 3200, performance.now()]); return plan(); } // the answer to a click cannot wait
    queue.push([text, ms || 3200, performance.now()]); plan();
  };
  // messages about the last place do not follow Davis into the next one; one said in the last moment does
  G.dropToasts = function () {
    const old = performance.now() - 600; for (let i = queue.length; i--;) if (queue[i][2] < old) queue.splice(i, 1);
    if (current && current[2] < old) { current = null; $('toast').classList.add('hidden'); plan(); }
  };
  function plan() {
    clearTimeout(qTimer); const past = performance.now() - since;
    if (!current) { if (queue.length) next(); return; }
    qTimer = setTimeout(() => { current = null; plan(); }, Math.max(0, (queue.length ? Math.min(current[1], readTime(G.tr(current[0]))) : current[1]) - past));
  }
  function next() { current = queue.shift(); since = performance.now(); show(current[0], current[1]); plan(); }
  function pop(text, cls) {
    const el = document.createElement('div'); el.className = 'pop ' + (cls || ''); el.textContent = text; hud.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }

  /* =====================================================================
     HEARTS, FOOD AND FAINTING
     ===================================================================== */
  const DMG = { rat: 1, soot: 1, leech: 1, mosquito: 1, crab: 1, monkey: 2, croc: 2 };
  let hurtCool = 0, fainting = false;
  G.hurt = function (n) {
    if (S.storyMode || hurtCool > 0 || fainting) return;
    hurtCool = .4; S.hp = Math.max(0, S.hp - n); G.save(); G.sfx('heart'); G.drawHud();
    hurtEl.classList.remove('on'); void hurtEl.offsetWidth; hurtEl.classList.add('on');
    pop('-' + (n / 2) + ' ♥', 'bad');
    if (!S.f.toldHearts) { S.f.toldHearts = 1; G.save(); G.toast('Ouch! You lost some health. Swing 👜 (Space) to chase pests off, and eat food from your satchel to heal.', 5500); }
    if (S.hp <= 0) faint(); else if (S.hp <= 2) setTimeout(() => G.sfx('lowhp'), 250);
  };
  G.onHurt = type => G.hurt(DMG[type] || 1);
  G.heal = function (n, quiet) {
    const before = S.hp; S.hp = Math.min(S.maxHp, S.hp + n); G.save(); G.drawHud();
    if (S.hp > before) { if (!quiet) G.sfx('heal'); pop('+' + ((S.hp - before) / 2) + ' ♥', 'good'); }
    return S.hp - before;
  };
  if (!G.storyAgain) G.storyAgain = (who, def, bye) => bye();
  // a question on the way: answers change places, a tried one turns grey, a right answer pays
  G.askOnce = function (who, q, opts, tried) {
    const first = !tried; tried = tried || new Set();
    const list = G.askOnce.order && !first ? G.askOnce.order : G.askOnce.order = navigator.webdriver && !window.__shuffle ? opts : opts.map(o => [Math.random(), o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    G.choose(who, q, list.map(o => ({ text: o.text, done: tried.has(o.text), fn: () => {
      if (o.ok) { G.sfx('right'); G.addCoins(tried.size ? 1 : 3); return o.fn(); }
      G.sfx('no'); tried.add(o.text); G.say([o.why], () => G.askOnce(who, q, opts, tried));
    } })).concat({ text: 'Not now', fn() { } }));
  };
  G.onQuizCorrect = () => G.heal(1, true);
  function faint() {
    const recoveryScene = G.scene;
    fainting = true; G.sfx('faint'); faintEl.classList.add('on'); G.keys = {}; G.touchKeys = {};
    setTimeout(() => {
      if (G.scene === recoveryScene && recoveryScene.respawn) recoveryScene.respawn();
      G.keys = {}; G.touchKeys = {}; hurtCool = 1.6;
      S.hp = Math.min(S.maxHp, 6); G.save(); G.drawHud();
      faintEl.classList.remove('on');
      setTimeout(() => {
        fainting = false;
        if (G.scene !== recoveryScene) return;
        const f = fun().faint || { who: 'A kind stranger', text: 'You fainted! Sit and catch your breath. Eat something when you can.' };
        G.say([{ who: f.who, text: f.text }, { who: 'Davis', text: 'Okay… I need to be more careful. Swing at pests before they reach me, and keep some food.' }]);
      }, 700);
    }, 1100);
  }
  // eating: click a food item in the satchel
  const drawInv = G.drawInv;
  G.drawInv = function () {
    drawInv();
    $('inv').querySelectorAll('.it').forEach(el => {
      const it = G.ITEMS[el.dataset.id]; if (!it || !it.food) return;
      el.classList.add('food'); el.title = G.tr(it.name) + ' (+' + it.food / 2 + ' ♥)';
      const old = el.onclick;
      el.onclick = e => { if (G.mode === 'look') return old(e); e.stopPropagation(); G.eat(el.dataset.id); };
    });
  };
  G.eat = function (id) {
    const it = G.ITEMS[id];
    if (S.hp >= S.maxHp && !S.storyMode) { G.toast('Davis isn’t hungry yet. Keep the food for later.'); return; }
    G.take(id); G.sfx('eat'); setTimeout(() => G.heal(it.food), 200);
    if (it.eat) G.toast(it.eat, 4500);
  };

  /* =====================================================================
     COINS, PICKUPS, ARTIFACTS
     ===================================================================== */
  G.addCoins = function (n, quiet) {
    S.coins = Math.max(0, S.coins + n); G.save(); G.drawHud();
    if (n > 0) { G.sfx('coin'); pop('+' + n + ' 🪙', 'good'); }
    else if (n < 0) pop(n + ' 🪙', 'bad');
    const p = placeOf(G.sceneName), F = G.FUN[p];
    if (n > 0 && F && F.coinFact && !S.f['coinFact_' + p] && !quiet) { S.f['coinFact_' + p] = 1; G.save(); setTimeout(() => { if (placeOf(G.sceneName) === p) G.toast('🪙 ' + F.coinFact, 6500); }, 400); }
  };
  let drops = [];
  let braveRow = 0;
  G.onFoeChased = function (e) {
    if (!e.brave && Math.random() >= .6) return;
    drops.push({ scene: G.sceneName, x: e.x, y: e.y, kind: 'coin', n: e.brave ? 2 : 1, life: 25 });
    if (!e.brave) return;
    pop(G.tr('Good timing!'), 'good'); setTimeout(() => G.sfx('right'), 120);
    if (!S.f.toldBrave) { S.f.toldBrave = 1; G.save(); G.toastQ('Good timing! Swing while you see the yellow ring to win 2 coins.', 5000); }
    if (++braveRow % 3 === 0) G.heal(1, true);
  };
  G.dropPickup = p => drops.push(Object.assign({ scene: G.sceneName, life: 40 }, p));
  const pickupsHere = () => {
    const p = placeOf(G.sceneName), F = G.FUN[p] || {};
    return (F.pickups || []).filter(k => k.scene === G.sceneName && !S.got[k.id] && (!k.when || k.when())).concat(drops.filter(d => d.scene === G.sceneName));
  };
  function collect() {
    const D = G.scene && G.scene.davis; if (!D || G.busy() || fainting || G.scene.isQuiet?.()) return;
    pickupsHere().forEach(k => {
      const near = D.y == null ? Math.abs(k.x - D.x) < 34 : Math.hypot(k.x - D.x, k.y - D.y) < 28;
      if (!near) return;
      if (k.id) S.got[k.id] = 1; else drops = drops.filter(d => d !== k);
      if (k.kind === 'coin') G.addCoins(k.n || 1);
      else if (k.kind === 'item') { G.give(k.item); }
      G.save();
    });
  }
  function drawPickup(c, k, t) {
    const bob = Math.sin(t * 4 + k.x) * 3;
    c.save(); c.translate(k.x, k.y - 10 + bob);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 12 - bob, 8, 3, 0, 0, 7); c.fill();
    if (k.kind === 'coin') {
      const w = Math.abs(Math.cos(t * 3 + k.x)) * 8 + 2, im = G.img('coin-' + placeOf(k.scene) + '.png');
      if (im) { // a gold rim keeps copper coins easy to see on brown streets
        c.fillStyle = '#ffd96a'; c.beginPath(); c.ellipse(0, 0, w * 1.15 + 1.5, 13, 0, 0, 7); c.fill();
        c.drawImage(im, -w * 1.2, -12, w * 2.4, 24); c.restore(); return;
      }
      c.fillStyle = '#d99a2b'; c.beginPath(); c.ellipse(0, 0, w, 9, 0, 0, 7); c.fill();
      c.fillStyle = '#ffd96a'; c.beginPath(); c.ellipse(0, 0, Math.max(1, w - 2.5), 6.5, 0, 0, 7); c.fill();
    } else {
      const it = G.ITEMS[k.item], im = it && G.img(it.img);
      if (im) c.drawImage(im, -14, -14, 28, 28); else { c.font = '22px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(it ? it.icon : '?', 0, 0); }
    }
    c.restore();
  }
  // artifacts: found by clicking them (one click, 2026-12-23); they glint now and then
  let lanternUntil = 0;
  G.lantern = secs => { lanternUntil = G.t + secs; };
  G.artsHere = () => artsHere();
  function artsHere() { const F = fun(); return (F.arts || []).filter(a => a.scene === G.sceneName && !S.arts.includes(a.id)); }
  function drawGlints(c, t) {
    artsHere().forEach((a, i) => {
      const lit = lanternUntil > t, D = G.scene.davis, close = D && Math.hypot(a.x - D.x, G.scene.def.hotspots ? 0 : a.y - D.y) < 90, ph = (t + i * 1.7) % 3.5;
      if (!lit && !close && ph > .8) return;
      const s = lit || close ? 1 + Math.sin(t * 5) * .25 : Math.sin(ph / .8 * Math.PI);
      c.save(); c.translate(a.x, a.y); c.scale(s, s); c.fillStyle = lit ? '#fff3a0' : 'rgba(255,250,210,.9)';
      c.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 2.5 : (lit || close ? 13 : 11); c.lineTo(Math.cos(k * .785) * r, Math.sin(k * .785) * r); } c.fill(); c.restore();
    });
  }
  // Treasure sense: the jar beside the coins shakes when a hidden treasure is near, faster and faster. Click it for the clue.
  function nearestArt() {
    const D = G.scene && G.scene.davis; if (!D || G.scene.isQuiet?.()) return null;
    const side = !!G.scene.def.hotspots; let best = null, d = 1e9;
    artsHere().forEach(a => { const r = side ? Math.abs(a.x - D.x) : Math.hypot(a.x - D.x, a.y - D.y); if (r < d) { d = r; best = a; } });
    return best && { a: best, d };
  }
  if (!G.phone) {
    setInterval(() => {
      const el = $('hudArts'); if (!el || !G.scene) return;
      const n = !G.busy() && G.scene.davis && nearestArt(), heat = !n ? '' : n.d < 110 ? 'hot' : n.d < 230 ? 'warm' : n.d < 430 ? 'near' : '';
      if (el.dataset.heat !== heat) { el.dataset.heat = heat; if (heat === 'hot') G.sfx('glass'); if (heat && !S.f.toldSense) { S.f.toldSense = 1; G.save(); G.toastQ('🏺 The jar shakes when a hidden treasure is near. Click it or press C for a clue.', 5500); } }
    }, 200);
    addEventListener('click', e => {
      if (!e.target.closest || !e.target.closest('#hudArts') || G.busy()) return;
      const p = placeOf(G.sceneName), n = nearestArt(), left = ((G.FUN[p] || {}).arts || []).filter(a => !S.arts.includes(a.id)), a = n ? n.a : left[0];
      if (n && S.coins >= 5 && lanternUntil < G.t) return G.choose('🏺', a.clue, [
        { text: 'I will look for it.', fn() { } },
        { text: 'Light a lantern · 5 🪙 (treasures here glow for 30 seconds)', fn: () => { G.addCoins(-5); G.sfx('buy'); G.lantern(30); } }]);
      G.toastQ('🏺 ' + (a ? a.clue : 'You found every treasure here!'), 6000, true);
    });
  }
  function artAt(x, y) {
    const sc = G.scene, cam = sc.cam; if (cam == null) return null;
    const z = Array.isArray(cam) ? G.Z || 1 : 1, wx = x / z + (Array.isArray(cam) ? cam[0] : cam), wy = y / z + (Array.isArray(cam) ? cam[1] : 0);
    return artsHere().find(a => Math.hypot(a.x - wx, a.y - wy) < (a.r || 46));
  }
  function findArt(a) {
    S.arts.push(a.id); G.save(); G.sfx('artifact'); G.drawHud();
    const p = placeOf(G.sceneName), all = G.FUN[p].arts, found = all.filter(x => S.arts.includes(x.id)).length;
    G.panel(`<div class="artfound"><div class="articon">${G.artIcon(a, 72)}</div><h2>Hidden artifact: ${a.name}</h2><p>${a.fact}</p>
      <p class="muted">Added to the Museum shelf in your journal · ${PLACES[p].name} ${found}/${all.length} · +2 🪙</p></div>`, [{ text: 'Keep exploring' }]);
    G.addCoins(2, true);
  }
  G.artsHere = () => artsHere();
  G.findArt = id => { for (const p in G.FUN) { const a = (G.FUN[p].arts || []).find(a => a.id === id); if (a && !S.arts.includes(id)) return findArt(a); } };

  /* =====================================================================
     STARS (3 per place) and heart containers
     ===================================================================== */
  G.stars = function (p) {
    const P = PLACES[p], F = G.FUN[p] || {}, chk = (S.checks || {})[P.check];
    const list = [!!S.f[P.done], !!(chk && chk.firstTry >= Math.min(4, chk.total))];
    if (F.arts) list.push(F.arts.every(a => S.arts.includes(a.id)));
    return list;
  };
  const STAR_NAMES = ['Story finished', '4 or more quiz answers right on the first try', 'Every hidden artifact found'];
  function checkStars() {
    if (G.busy() || fainting || G.scene?.isQuiet?.()) return;
    for (const p in PLACES) {
      const st = G.stars(p), n = st.filter(Boolean).length, seen = S.starSeen[p] || 0;
      if (S.f[PLACES[p].done] && !S.f['hc_' + p]) {
        S.f['hc_' + p] = 1; S.maxHp = Math.min(20, S.maxHp + 2); S.hp = S.maxHp; G.save(); G.drawHud();
        if (WW.music) WW.music.play('fanfare', WW.music.playing || (G.scene.def && G.scene.def.song));
        G.toastQ(`❤️ Heart container! Davis has one more heart. (${S.maxHp / 2} ♥)`, 5000);
      }
      if (n > seen) {
        S.starSeen[p] = n; G.save();
        const which = st.map((v, i) => v ? STAR_NAMES[i] : null).filter(Boolean);
        setTimeout(() => { G.sfx('star'); G.toastQ(`⭐ ${PLACES[p].name} ${'★'.repeat(n)}${'☆'.repeat(st.length - n)} · ${which.map(w => G.tr(w)).join(' · ')}`, 5500); }, 1800);
      }
    }
  }
  // Back in a finished place: the goal, the "!" and the hint lead to the star that is still missing.
  const TELLER = { manchester: ['manchester', 'Martha', 'Talk to Martha to try the quiz again.'], delhi: ['delhi', 'Sushila', 'Talk to Sushila to try the quiz again.'], tea: ['teahills', 'Mira', 'Talk to Mira to try the quiz again.'], goldcoast: ['goldcoast', 'Nana Ama', 'Talk to Nana Ama to try the quiz again.'], congo: ['congo', 'Mama Nsimba', 'Talk to Mama Nsimba to try the quiz again.'], berlin: ['berlin', 'Frau Lindner', 'Talk to Frau Lindner to try the quiz again.'] };
  let back = ''; // the finished place Davis came back to
  G.nextStar = function (p) {
    if (!S.f[PLACES[p].done]) return null;
    const st = G.stars(p), arts = (G.FUN[p] || {}).arts || [];
    if (!st[1]) return { quiz: TELLER[p][1], text: TELLER[p][2] };
    if (arts.length && !st[2]) return { arts: true, text: 'Find the hidden treasures here: ' + arts.filter(a => S.arts.includes(a.id)).length + '/' + arts.length };
    return null;
  };
  const again = p => back === p && placeOf(G.sceneName) === p && G.quizAgain ? G.nextStar(p) : null;
  if (!G.phone) {
    for (const p in PLACES) {
      const sc = G.scenes[TELLER[p][0]]; if (!sc) continue; const enter = sc.enter, goal = sc.def.goal;
      sc.def.goal = function () { const s = again(p); return s ? s.text : goal ? goal.apply(this, arguments) : ''; };
      sc.enter = function (arg) { if (arg === 'west') back = S.f[PLACES[p].done] ? p : ''; return enter.apply(this, arguments); };
    }
    setTimeout(() => { // after every place has added its own guide and hint
      const guide = G.guideTarget, hint = G.hint;
      G.guideTarget = function () {
        const p = placeOf(G.sceneName), s = p && G.sceneName === TELLER[p][0] && again(p); if (!s) return guide.apply(this, arguments);
        if (s.arts) return null;
        const n = G.scene.def.npcs.find(n => n.name === s.quiz); return n ? { x: n.px, y: n.py, label: n.name } : null;
      };
      G.hint = function () {
        const p = placeOf(G.sceneName), s = p && G.sceneName === TELLER[p][0] && again(p);
        if (s) { const a = s.arts && ((G.FUN[p] || {}).arts || []).find(a => !S.arts.includes(a.id)); return G.say([{ who: 'Davis', text: a ? a.clue : s.text }]); }
        const all = S.f.canAnswer && Object.keys(PLACES).every(p => S.f[PLACES[p].done]), miss = G.sceneName === 'world' && all && Object.keys(PLACES).find(p => G.nextStar(p));
        if (miss) return G.say([{ who: 'Davis', text: 'A star is still missing here: ' + PLACES[miss].name }]);
        return hint.apply(this, arguments);
      };
    }, 0);
  }
  // the whole trip on one card, after the last cut-scene (content/canton.js)
  G.journeyPanel = function () {
    let stars = 0, all = 0, found = 0, arts = 0, rows = '';
    for (const p in PLACES) {
      const st = G.stars(p), a = (G.FUN[p] || {}).arts || [], n = a.filter(x => S.arts.includes(x.id)).length, chk = (S.checks || {})[PLACES[p].check];
      stars += st.filter(Boolean).length; all += st.length; found += n; arts += a.length;
      rows += `<tr><td>${PLACES[p].name}</td><td>${st.map(s => s ? '★' : '☆').join('')}</td><td>${chk ? chk.firstTry + '/' + chk.total : '–'}</td><td>${n}/${a.length}</td></tr>`;
    }
    G.panel(`<h2>You traveled the Empire Roads!</h2><p class="total">⭐ ${stars}/${all} · 🏺 ${found}/${arts} · 🪙 ${S.coins}</p>
      <table class="scores"><tr><th>${G.tr('Place</th>').replace('</th>', '')}</th><th>Stars</th><th>Quiz, first try</th><th>Artifacts</th></tr>${rows}</table>
      <p>${stars === all ? 'You won every star!' : 'You can go back to any place and win the missing stars.'}</p>`,
      [{ text: 'Keep exploring' }, { text: 'Export my work', alt: true, fn: () => G.exportWork() }]);
  };
  // stars under each world-map dot
  const world = G.scenes.world, worldDraw = world.draw;
  world.draw = function (c) {
    worldDraw.call(this, c);
    for (const p in PLACES) {
      const n = G.WORLD.nodes[PLACES[p].node]; if (!n || (n.open && !n.open())) continue;
      const st = G.stars(p), w = st.length * 16;
      st.forEach((on, i) => { star(c, n.x - w / 2 + 8 + i * 16, n.y - (n.big ? 32 : 29), 7.5, on); });
    }
    if (!G.busy() && Object.values(PLACES).some(P => S.f[P.done])) for (const p in PLACES) { // a story waits here
      const n = G.WORLD.nodes[PLACES[p].node]; if (!n || S.f[PLACES[p].done] || n.open && !n.open()) continue;
      const y = n.y - 8 + Math.sin(c.canvas ? G.t * 3 : 0) * 2; c.save(); c.fillStyle = '#ffd94a'; c.strokeStyle = '#352414'; c.lineWidth = 2; c.beginPath(); c.arc(n.x + 25, y, 9, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#352414'; c.font = 'bold 14px system-ui'; c.textAlign = 'center'; c.fillText('!', n.x + 25, y + 5); c.restore();
    }
    const ship = G.WORLD.nodes.portsaid; // the ship game has stars of its own
    if (S.f.psStars && ship && ship.stars) for (let i = 0; i < 3; i++) star(c, ship.x - 16 + i * 16, ship.y - 29, 7.5, i < S.f.psStars);
    const rail = G.WORLD.nodes.tokyo; // and so does the train game
    if (S.f.tkStars && rail && rail.stars) for (let i = 0; i < 3; i++) star(c, rail.x - 16 + i * 16, rail.y - 29, 7.5, i < S.f.tkStars);
  };
  function star(c, x, y, r, on) {
    c.save(); c.translate(x, y); c.beginPath();
    for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fillStyle = on ? '#ffd23a' : 'rgba(255,250,235,.55)'; c.fill(); c.strokeStyle = on ? '#7a4a00' : '#3a2a18'; c.lineWidth = 1.5; c.stroke(); c.restore();
  }
  // a leaf on the terrarium for every star
  const hub = G.scenes.hub && G.scenes.hub.def;
  if (hub) {
    const over = hub.drawOver;
    hub.drawOver = (c, t) => {
      if (over) over(c, t);
      const n = hub.npcs.find(n => n.id === 'terr'); if (!n) return;
      const total = Object.keys(PLACES).reduce((s, p) => s + G.stars(p).filter(Boolean).length, 0);
      if (total && Object.keys(PLACES).every(p => G.stars(p).every(Boolean))) { // every star won: the jar shines
        const g = c.createRadialGradient(n.px, n.py - 24, 4, n.px, n.py - 24, 74 + Math.sin(t * 2) * 6); g.addColorStop(0, 'rgba(255,214,80,.6)'); g.addColorStop(1, 'rgba(255,214,80,0)'); c.fillStyle = g; c.fillRect(n.px - 84, n.py - 108, 168, 168);
      }
      for (let i = 0; i < total; i++) {
        const a = -2.6 + (i % 8) * .32, r = 14 + Math.floor(i / 8) * 5;
        c.fillStyle = i % 2 ? '#5fc35a' : '#8ad86a'; c.beginPath(); c.ellipse(n.px + Math.cos(a) * r, n.py - 22 + Math.sin(a) * r * .5, 5, 2.2, a, 0, 7); c.fill();
      }
    };
  }

  /* =====================================================================
     RANDOM EVENTS
     ===================================================================== */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
  let active = [], pendingEvents = null, eventPlace = '';
  G.activeEvents = () => active.map(e => e.id);
  function rollEvents(p) {
    const F = G.FUN[p]; if (!F || !F.events) return;
    S.visits[p] = (S.visits[p] || 0) + 1; G.save();
    const day = S.sameEventsForClass ? new Date().toISOString().slice(0, 10) : String(Date.now());
    const r = rng(hash(day + p + (S.sameEventsForClass ? '' : S.visits[p])));
    const first = S.visits[p] === 1; // the first visit starts calmly: time to look around, and no weather
    const pool = F.events.filter(e => (!e.when || e.when()) && !(first && e.weather));
    const count = S.visits[p] === 1 ? 1 : 2, picked = [];
    for (let i = 0; i < count && pool.length; i++) {
      const tot = pool.reduce((s, e) => s + (e.weight || 1), 0); let x = r() * tot;
      const e = pool.find(e => (x -= (e.weight || 1)) < 0) || pool[0];
      picked.push(e); pool.splice(pool.indexOf(e), 1);
    }
    pendingEvents = { place:p, scene:G.sceneName, list:picked.map((event,i)=>({event,wait:(first ? 25 : 3.5)+i*9})) };
  }
  G.forceEvent = function (id) { // teacher menu and tests
    const p = placeOf(G.sceneName), e = G.FUN[p] && G.FUN[p].events.find(e => e.id === id); if (!e) return;
    startEvent(e);
  };
  function startEvent(e) {
    if (G.scene?.isQuiet?.() || (e.scene && e.scene !== G.sceneName)) return;
    const ev = Object.assign({ t: 0 }, e); active.push(ev); eventPlace = placeOf(G.sceneName);
    if (ev.title) { G.sfx('event'); G.toastQ('✨ ' + ev.title, 5500); }
    if (ev.start) ev.start(ev);
  }
  G.liveEvents = () => active.filter(ev => !ev.scene || ev.scene === G.sceneName);
  G.endEvent = ev => { if (ev.end) ev.end(ev); active = active.filter(x => x !== ev); };
  function updateEvents(dt) {
    const p = placeOf(G.sceneName);
    if (p !== eventPlace && active.length) { active.slice().forEach(G.endEvent); }
    if (pendingEvents && pendingEvents.place !== p) pendingEvents = null;
    // Keep both starts in the scene clock: leaving cancels them; indoor visits pause them.
    if (pendingEvents && pendingEvents.scene === G.sceneName && !(G.holdEvents && G.holdEvents()) && !G.busy() && !fainting && !G.scene?.isQuiet?.()) {
      const due = pendingEvents.list.filter(entry => (entry.wait -= dt) <= 0);
      pendingEvents.list = pendingEvents.list.filter(entry => entry.wait > 0);
      if (!pendingEvents.list.length) pendingEvents = null;
      due.forEach(entry => startEvent(entry.event));
    }
    if (G.busy() || fainting || G.scene?.isQuiet?.()) return;
    active.slice().forEach(ev => {
      if (ev.scene && ev.scene !== G.sceneName) return;
      ev.t += dt; if (ev.update) ev.update(ev, dt, G.scene.davis);
    });
    // event timer in the HUD
    const timed = active.find(e => (e.mode === 'run' || e.ring != null) && e.timer != null && e.timer > 0 && (!e.scene || e.scene === G.sceneName));
    $('hudTimer').textContent = timed ? '⏱ ' + G.tr(timed.mode === 'run' ? 'Catch the thief!' : 'Hurry!') + ' ' + Math.ceil(timed.timer) : '' /* only when there is something to do before it ends */;
  }
  // hook every place scene: entering from the world map rolls events; draw pickups, glints, event actors
  function hookScenes() {
    for (const p in PLACES) PLACES[p].scenes.forEach(name => {
      const sc = G.scenes[name]; if (!sc || sc._fun) return; sc._fun = true;
      const enter = sc.enter;
      sc.enter = function (arg) { enter.call(this, arg); if (arg === 'west' && G.FUN[p] && G.FUN[p].events) rollEvents(p); G.drawHud(); if (S.hp <= 0 && !S.storyMode && !fainting) faint(); };
      const update = sc.update;
      sc.update = function(dt) { if (fainting) return; const r = update.call(this,dt);
        const a = G.pendingArt; if (a && a.scene === name && !S.arts.includes(a.id) && G.artNear && G.artNear(a) && !G.busy()) { G.pendingArt = null; findArt(a); }
        return r; };
      const click = sc.click;
      sc.click = function (x, y) {
        if (fainting) return;
        // one click (Gabriel 2026-12-23): click a hidden artifact to walk over and pick it up; no Look mode needed
        if (!sc.isQuiet?.() && !G.S.sel && (!G.oneClickOn || G.oneClickOn() || G.mode === 'look')) { const a = artAt(x, y); if (a) {
          if (G.artNear && G.artNear(a)) { G.pendingArt = null; findArt(a); return; }
          G.pendingArt = a; return click.call(this, x, y);
        } }
        G.pendingArt = null;
        return click.call(this, x, y);
      };
      const drawWorld = (c, t) => {
        if (sc.isQuiet?.()) return;
        pickupsHere().forEach(k => drawPickup(c, k, t)); drawGlints(c, t);
        active.forEach(ev => { if (ev.draw && (!ev.scene || ev.scene === name)) ev.draw(c, t, ev); });
      };
      const d = sc.def;
      if (d.hotspots) d.hotspots.push({ id: '_fun', name: '', x: -9999, y: -9999, w: 0, h: 0, at: -9999, look: '', draw: drawWorld });
      else { const under = d.drawOver; d.drawOver = (c, t) => { if (under) under(c, t); drawWorld(c, t); }; }
    });
  }
  hookScenes();

  /* =====================================================================
     GUIDE ARROW waits for a hint; hint use is remembered per goal
     ===================================================================== */
  const hint = G.hint;
  G.hint = function () { S.hinted = S.hinted || {}; S.hinted[$('goal').textContent] = 1; G.save(); return hint(); };
  const drawGuide = G.drawGuide;
  G.drawGuide = function (c, cx, cy) {
    if (!S.guideAlways && !(S.hinted && S.hinted[$('goal').textContent])) return;
    drawGuide(c, cx, cy);
  };

  /* =====================================================================
     MENU: story mode, guide arrow, mixer, teacher event buttons
     ===================================================================== */
  const menu = G.menu;
  G.menu = function () {
    menu();
    const card = $('panel').querySelector('.card'), btns = card && card.querySelector('.btns'); if (!btns) return;
    const box = document.createElement('div'); box.className = 'funmenu';
    const p = placeOf(G.sceneName), evs = (G.FUN[p] && G.FUN[p].events) || [];
    box.innerHTML = `<h3>Play settings</h3>
      <label><input type="checkbox" id="optStory" ${S.storyMode ? 'checked' : ''}> Story mode: unlimited hearts</label>
      <label><input type="checkbox" id="optGuide" ${S.guideAlways ? 'checked' : ''}> Always show the yellow guide arrow</label>
      <label class="teacher-only"><input type="checkbox" id="optSame" ${S.sameEventsForClass ? 'checked' : ''}> Same random events for the whole class today</label>
      <h3>Sound mixer</h3>
      <label>Music <input type="range" min="0" max="1" step=".05" id="volMusic" value="${S.vol.music}"></label>
      <label>Effects <input type="range" min="0" max="1" step=".05" id="volFx" value="${S.vol.fx}"></label>
      <label>Background sounds <input type="range" min="0" max="1" step=".05" id="volAmb" value="${S.vol.amb}"></label>
      ${evs.length ? '<div class="teacher-only"><h3>Start an event here</h3><div class="evbtns">' + evs.map(e => `<button type="button" class="btn alt" data-ev="${e.id}">${e.label || e.id}</button>`).join('') + '</div></div>' : ''}`;
    card.insertBefore(box, btns);
    $('optStory').onchange = e => { S.storyMode = e.target.checked; if (S.storyMode) S.hp = S.maxHp; G.save(); G.drawHud(); };
    $('optGuide').onchange = e => { S.guideAlways = e.target.checked; G.save(); };
    $('optSame').onchange = e => { S.sameEventsForClass = e.target.checked; G.save(); };
    [['volMusic', 'music'], ['volFx', 'fx'], ['volAmb', 'amb']].forEach(([id, k]) => { $(id).oninput = e => { S.vol[k] = +e.target.value; applyVolume(); G.save(); if (k === 'fx') G.sfx('coin'); }; });
    box.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => { G.closePanel(); G.forceEvent(b.dataset.ev); });
  };
  const toggle = WW.music && WW.music.toggle;
  if (toggle) WW.music.toggle = function () { toggle(); applyVolume(); };

  /* =====================================================================
     JOURNAL: Museum shelf and scores · EXPORT: scores for the teacher
     ===================================================================== */
  const journal = G.journal;
  G.journal = function () {
    journal();
    const card = $('panel').querySelector('.card'), btns = card && card.querySelector('.btns'); if (!btns) return;
    const box = document.createElement('div');
    let html = '<h3>Scores</h3><table class="scores"><tr><th>Place</th><th>Stars</th><th>Quiz, first try</th><th>Artifacts</th></tr>';
    for (const p in PLACES) {
      const st = G.stars(p), chk = (S.checks || {})[PLACES[p].check], arts = (G.FUN[p] || {}).arts;
      html += `<tr><td>${PLACES[p].name}</td><td>${st.map(s => s ? '★' : '☆').join('')}</td><td>${chk ? chk.firstTry + '/' + chk.total : '–'}</td><td>${arts ? arts.filter(a => S.arts.includes(a.id)).length + '/' + arts.length : '–'}</td></tr>`;
    }
    if (S.f.tkStars) html += `<tr><td>Tokyo</td><td>${'★'.repeat(S.f.tkStars) + '☆'.repeat(3 - S.f.tkStars)}</td><td>–</td><td>–</td></tr>`;
    if (S.f.psStars) html += `<tr><td>Port Said</td><td>${'★'.repeat(S.f.psStars) + '☆'.repeat(3 - S.f.psStars)}</td><td>–</td><td>–</td></tr>`;
    html += `</table><p class="muted">🪙 ${S.coins} · ♥ ${S.maxHp / 2}</p><h3>🏺 Museum shelf</h3>`;
    const shelf = []; let hidden = 0;
    for (const p in G.FUN) (G.FUN[p].arts || []).forEach(a => { if (!S.arts.includes(a.id)) { hidden++; return; } shelf.push(
      `<div class="word"><div class="ic" style="font-size:26px">${G.artIcon(a, 34)}</div><div><b>${a.name}</b> · ${PLACES[p].name}<br><span class="muted">${a.fact}</span></div></div>`); });
    const cut = html.indexOf('<h3>🏺'), museum = document.createElement('div');
    museum.innerHTML = html.slice(cut) + shelf.join('') + (hidden ? `<p class="muted">❔ Not found yet: ${hidden}</p>` : ''); museum.innerHTML = G.tr(museum.innerHTML); box.innerHTML = G.tr(html.slice(0, cut));
    card.insertBefore(museum, btns); // words, pages and notes come first
    const h2 = card.querySelector('h2'); card.insertBefore(box, h2 ? h2.nextSibling : btns);
  };
  const exportText = G.exportText;
  G.exportText = function (pending) {
    const rows = [exportText(pending), '', 'Scores:'];
    for (const p in PLACES) { const st = G.stars(p); if (st[0] || S.visits[p]) rows.push(`${PLACES[p].name}: ${st.filter(Boolean).length}/${st.length} ★`); }
    rows.push(`🪙 ${S.coins}`, 'Hidden artifacts found: ' + (S.arts.map(id => { for (const p in G.FUN) { const a = (G.FUN[p].arts || []).find(a => a.id === id); if (a) return a.name; } return id; }).join(', ') || 'none'));
    return rows.join('\n');
  };

  /* =====================================================================
     DANGER DRUMS: fade in while a pest is close
     ===================================================================== */
  function danger() {
    const sc = G.scene, D = sc && sc.davis, foes = sc && sc.foes;
    const near = !!(D && foes && D.y != null && !G.busy() && !sc.isQuiet?.() && foes.some(e => e.dead <= 0 && Math.hypot(e.x - D.x, e.y - D.y) < 150));
    if (WW.music && WW.music.danger) WW.music.danger(near);
  }

  /* ---------- the loop ---------- */
  let last = performance.now(), slow = 0;
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    hurtCool = Math.max(0, hurtCool - dt);
    try {
      if (WW.ac) { audio(); setAmbience(); ambienceMix(); }
      footsteps(); collect(); updateEvents(dt); danger();
      if ((slow += dt) > .5) { slow = 0; checkStars(); G.drawHud(); }
    } catch (e) { console.error(e); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  // the whoosh into a flashback, a fanfare-free page turn out
  const flashback = G.flashback;
  G.flashback = function (d, cb) { G.sfx('whoosh'); return flashback(d, cb); };
  // a fresh item card should not hang over the next scene
  const go = G.go;
  G.go = function (name, arg) {
    if (placeOf(name) !== placeOf(G.sceneName)) {
      G.dropToasts();
      pendingEvents = null; active.slice().forEach(G.endEvent);
    }
    const card = $('itemCard'); if (card) card.classList.add('hidden'); drops = drops.filter(d => d.scene === name); return go(name, arg); };
  G.drawHud();
})();
