/* Davis Unit 4 slice · core: stage scaling, input, pictures, saving, talk box, inventory, sound, scene switching.
   Every scene (world map, cozy map, landmark, flashback) is an object with
   enter(arg), leave(), update(dt), draw(c), click(x, y), move(x, y), key(k). */
(function () {
  const G = window.G = { W: 960, H: 540, VW: 960, VH: 540, Z: 1, Q: 2, scenes: {}, scene: null, sceneName: '', t: 0 };
  const $ = id => document.getElementById(id);
  G.$ = $; G.tr = text => String(text);
  // the student copy (published site, classroom zip) carries <meta name="davis-student">: no wall overlay, no dev console
  G.devTools = !document.querySelector('meta[name="davis-student"]');
  G.showWalls = G.devTools && /[?&]walls\b/.test(location.search); // index.html?walls opens with the collision overlay on
  const cv = $('cv'), c = cv.getContext('2d');
  G.c = c;

  /* ---------- fit the 960 x 600 stage to the window ---------- */
  function fit() {
    const s = Math.min(innerWidth / 960, innerHeight / 600);
    $('stage').style.transform = 'scale(' + s + ')';
    G.scale = s;
  }
  addEventListener('resize', fit); fit();

  /* ---------- how close the picture is ----------
     G.Z = zoom, G.VW x G.VH = how much of the scene (in map units) is on screen. Towns are seen close up and scroll with Davis
     (like the phone version, Gabriel 2026-12-26); side scenes and the world map use the whole picture (zoom 1). */
  G.ZOOMS = [1, 1.25, 1.5, 1.75, 2];
  G.townZoom = () => G.ZOOMS.includes(G.S.zoom) ? G.S.zoom : 1.5;
  G.setView = z => { G.Z = z; G.VW = 960 / z; G.VH = 540 / z; };
  G.zoomBy = function (d) { // mouse wheel, + and - keys, menu
    if (!G.scene || !G.scene.zooms) return;
    const i = Math.max(0, Math.min(G.ZOOMS.length - 1, G.ZOOMS.indexOf(G.townZoom()) + d));
    if (G.ZOOMS[i] === G.townZoom()) return;
    G.S.zoom = G.ZOOMS[i]; G.save();
  };

  /* ---------- pictures: every picture has a slot (a file name in assets/).
     If the file is there it is used; if not, the game draws a marked placeholder. ---------- */
  G.imgs = {}; G.missing = new Set(); G.showSlots = false;
  G.loadAll = function (names, done) {
    let left = names.length; if (!left) return done();
    names.forEach(n => {
      const im = new Image(); im.slot = n; let retried = false;
      im.onload = () => { G.imgs[n] = im; if (--left === 0) done(); };
      im.onerror = () => { if (!retried && G.PLAY_ASSETS && G.PLAY_ASSETS[n]) { retried = true; im.src = 'assets/' + n; return; } G.missing.add(n); if (--left === 0) done(); };
      im.src = G.PLAY_ASSETS && G.PLAY_ASSETS[n] || 'assets/' + n;
    });
  };
  G.img = n => G.imgs[n] || null;
  G.updateBadge = function () {
    const m = G.missing.size, all = (G.ASSETS || []).length;
    $('artbadge').textContent = m ? `Placeholder art: ${m} of ${all} pictures still to make · P shows slot names` : '';
  };
  // draw a slot name on top of a placeholder (only when P is on)
  G.slotLabel = function (c, name, x, y) {
    if (!G.showSlots) return;
    c.save(); c.font = 'bold 11px system-ui, sans-serif';
    const w = c.measureText(name).width + 10;
    c.fillStyle = '#ffd94a'; c.strokeStyle = '#8a5a00'; c.setLineDash([3, 2]);
    c.fillRect(x - w / 2, y - 9, w, 18); c.strokeRect(x - w / 2, y - 9, w, 18);
    c.fillStyle = '#2b2116'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, x, y);
    c.restore();
  };

  /* ---------- saving ---------- */
  const KEY = 'davis-u4-slice-v1';
  const fresh = () => ({ scene: 'hub', inv: [], sel: null, f: {}, words: [], notes: [], journal: [], node: 'alex',
    pos: {}, music: true, fbBest: null });
  G.S = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) G.S = Object.assign(fresh(), s); } catch (e) { }
  // Start over: once the save is wiped, nothing may write the old game back. The page saves Davis's position as it closes
  // (accessibility.js checkpoint), and that used to undo the reset (Gabriel, 2026-12-26). Language, text size and touch buttons stay.
  let wiped = false;
  G.save = function () { if (wiped) return; try { localStorage.setItem(KEY, JSON.stringify(G.S)); } catch (e) { } };
  G.reset = function () {
    const keep = {}; ['lang', 'largeText', 'touch'].forEach(k => { if (G.S[k] != null) keep[k] = G.S[k]; });
    wiped = true;
    try { localStorage.removeItem(KEY); localStorage.setItem(KEY, JSON.stringify(keep)); } catch (e) { }
    location.reload();
  };
  // the same game open in another tab must not save its old copy over the fresh start
  addEventListener('storage', e => { if (e.key === KEY && e.newValue === null) { wiped = true; location.reload(); } });

  /* ---------- items and words (items are the era's vocabulary words and technology) ---------- */
  G.ITEMS = {}; // filled by content
  G.has = id => G.S.inv.includes(id);
  G.give = function (id, quiet) {
    if (!G.has(id)) G.S.inv.push(id);
    const it = G.ITEMS[id];
    if (it && it.word && !G.S.words.includes(id)) G.S.words.push(id);
    G.save(); G.drawInv(); G.sfx('item');
    if (!quiet && it) G.toast(`${it.icon} You got: ${it.name}` + (it.word ? ` · new word: ${it.word}` : ''));
  };
  G.take = function (id) {
    const el = G.has(id) && $('inv').querySelector('[data-id="' + id + '"]');
    if (el) flyItem(id, el); // Davis hands it over
    G.S.inv = G.S.inv.filter(x => x !== id); if (G.S.sel === id) G.S.sel = null; G.save(); G.drawInv();
  };
  // The item flies out of the satchel, over Davis, to whoever he faces.
  function flyItem(id, from) {
    const sc = G.scene, D = sc && sc.davis; if (!D || !G.motionEnabled || !G.motionEnabled()) return;
    const st = $('stage').getBoundingClientRect(), k = st.width / 960, r = from.getBoundingClientRect(), side = !Array.isArray(sc.cam), z = G.Z || 1;
    const x0 = (r.left + r.width / 2 - st.left) / k, y0 = (r.top + r.height / 2 - st.top) / k;
    const x1 = side ? D.x - sc.cam : (D.x - sc.cam[0]) * z, y1 = side ? D.y - 120 : (D.y - sc.cam[1] - 40) * z;
    const ahead = side ? [D.face * 95, -10] : { up: [0, -60], down: [0, 60], left: [-65, 0], right: [65, 0] }[D.dir] || [0, 0];
    const el = document.createElement('div'); el.className = 'flyitem'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = G.itemIcon(id, 34); $('stage').appendChild(el);
    const at = (x, y, s) => `translate(${x - 24}px,${y - 24}px) scale(${s})`;
    el.animate([{ transform: at(x0, y0, .7), opacity: 1 }, { transform: at(x1, y1 - 30, 1.35), opacity: 1, offset: .55, easing: 'ease-in' }, { transform: at(x1 + ahead[0], y1 + ahead[1], .9), opacity: 1, offset: .9 }, { transform: at(x1 + ahead[0], y1 + ahead[1], 1.5), opacity: 0 }],
      { duration: 900, easing: 'ease-out' }).onfinish = () => el.remove();
    setTimeout(() => el.remove(), 1500);
  }
  G.note = function (text) { if (!G.S.notes.includes(text)) { G.S.notes.push(text); G.save(); } };
  G.flag = (k, v) => { if (v === undefined) return !!G.S.f[k]; G.S.f[k] = v; G.save(); };

  G.itemIcon = function (id, size) {
    const it = G.ITEMS[id], im = it && G.img(it.img);
    if (im) return `<img src="${im.src}" alt="">`;
    return `<span style="font-size:${size || 22}px">${it ? it.icon : '?'}</span>`;
  };
  G.drawInv = function () {
    const box = $('inv');
    if (!G.S.inv.length) { box.innerHTML = '<span class="empty">Your satchel is empty.</span>'; return; }
    box.innerHTML = G.S.inv.map(id => `<button type="button" class="it${G.S.sel === id ? ' sel' : ''}" aria-pressed="${G.S.sel === id}" data-id="${id}" title="${G.ITEMS[id] ? G.ITEMS[id].name : id}">${G.itemIcon(id)}</button>`).join('') +
      `<span id="invhint">${G.S.sel ? 'Using: ' + G.ITEMS[G.S.sel].name + ' · click who or what to use it on' : ''}</span>`;
    box.querySelectorAll('.it').forEach(el => el.onclick = e => {
      e.stopPropagation();
      const id = el.dataset.id;
      if (G.mode === 'look') { G.lookItem(id); return; }
      G.S.sel = G.S.sel === id ? null : id; G.drawInv();
      if (e.detail === 0) box.querySelector('[data-id="'+id+'"]')?.focus();
    });
  };
  G.lookItem = function (id) {
    const it = G.ITEMS[id]; G.setMode(null);
    G.say([{ who: 'Davis', text: it.look + (it.word ? `<br><span class="muted">Word: <b>${it.word}</b>: ${it.def}</span>` : '') }]);
  };

  /* ---------- talk box ---------- */
  let talkQ = null, talkDone = null, talkChoices = null;
  G.talking = () => !!talkQ || !!talkChoices;
  G.busy = () => G.talking() || !$('panel').classList.contains('hidden') || !$('flash').classList.contains('hidden') || !$('title').classList.contains('hidden') || !!G.cut;
  G.FACES = {}; // who -> function(canvas) or image slot name; filled by art.js/content
  function face(who, text) {
    const box = $('talkface'); box.innerHTML = ''; box.style.backgroundImage = '';
    const f = G.faceFor ? G.faceFor(who, text) : G.FACES[who]; // Davis has a face for some feelings (content/new-art.js)
    if (!f) { box.style.display = 'none'; return; }
    box.style.display = '';
    if (typeof f === 'string' && G.img(f)) { box.style.backgroundImage = `url("${G.img(f).src}")`; return; }
    const k = document.createElement('canvas'); k.width = 192; k.height = 192; box.appendChild(k);
    const kc = k.getContext('2d'); kc.scale(2, 2);
    G.drawFace(kc, who);
  }
  function showLine() {
    const l = talkQ[0];
    $('talk').classList.remove('hidden');
    $('talkname').textContent = l.who || '';
    $('talktext').innerHTML = G.tr(l.text);
    $('talkchoices').innerHTML = ''; $('talkmore').style.display = '';
    face(l.who, l.text);
    G.sfx('talk');
  }
  // lines: [{who, text}] ; done: called after the last one
  G.say = function (lines, done) {
    if (!Array.isArray(lines)) lines = [lines];
    talkQ = lines.slice(); talkDone = done || null; talkChoices = null;
    showLine();
  };
  G.next = function () {
    if (talkChoices) return;
    if (!talkQ) return;
    talkQ.shift();
    if (talkQ.length) return showLine();
    talkQ = null; $('talk').classList.add('hidden');
    const d = talkDone; talkDone = null; if (d) d();
  };
  // for a change of language in the middle of a talk: the lines not read yet
  G.talkLeft = () => talkQ ? talkQ.slice() : null;
  // Leaving in the middle of a conversation: skip to its end, so an item or a flag given by the last line is never lost.
  G.finishTalk = function () { for (let i = 0; talkQ && i < 60; i++) G.next(); };
  // Escape closes a question without answering it
  G.cancelChoice = function () { if (!talkChoices) return; talkChoices = null; $('talk').classList.add('hidden'); };
  // New answers that appear under a resting pointer do not light up: it looked as if the game had chosen one. They do as soon as the pointer moves.
  G.stillPointer = () => { document.body.classList.add('still'); };
  addEventListener('pointermove', e => { if (e.movementX || e.movementY || !e.isTrusted) document.body.classList.remove('still'); });
  // a question with buttons: opts [{text, fn}]
  G.choose = function (who, text, opts) {
    talkQ = null; talkChoices = opts; const askedAt = performance.now(); G.stillPointer();
    $('talk').classList.remove('hidden');
    $('talkname').textContent = who || ''; $('talktext').innerHTML = G.tr(text || '');
    $('talkmore').style.display = 'none'; face(who);
    const box = $('talkchoices'); box.innerHTML = '';
    opts.forEach((o, i) => {
      const b = document.createElement('button'); b.className = 'choice' + (o.done ? ' done' : ''); b.innerHTML = G.tr((i + 1) + '. ' + o.text);
      b.onclick = e => { e.stopPropagation(); if (e.detail > 0 && (!navigator.webdriver || window.__guard) && performance.now() - askedAt < 800) return; /* a click meant for the line before is not an answer */ talkChoices = null; $('talk').classList.add('hidden'); o.fn(); };
      box.appendChild(b);
    });
  };
  let shutAt = -1e9; // when a click closed the talk box
  $('talk').addEventListener('click', e => { e.stopPropagation(); G.next(); if (e.detail && !G.talking()) shutAt = performance.now(); });

  let toastT = 0;
  G.toast = function (text, ms) {
    const t = $('toast'); t.innerHTML = G.tr(text); t.classList.remove('hidden');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms || 3200);
  };
  G.setPlace = t => { $('place').textContent = t || ''; };
  G.setGoal = t => { $('goal').innerHTML = t ? '🎯 ' + G.tr(t) : ''; };
  G.bar = on => { $('bar').style.visibility = on ? 'visible' : 'hidden'; };

  // a card on the dark panel: html, buttons [{text, fn, alt}]
  let panelAt = 0;
  G.panel = function (html, btns) {
    const p = $('panel'); p.classList.remove('hidden'); panelAt = performance.now();
    p.innerHTML = `<div class="card">${G.tr(html)}<div class="btns"></div></div>`;
    const row = p.querySelector('.btns');
    (btns || [{ text: 'Close' }]).forEach(b => {
      const el = document.createElement('button'); el.className = 'btn' + (b.alt ? ' alt' : '') + (b.cls ? ' ' + b.cls : ''); el.textContent = b.text;
      el.onclick = e => { e.stopPropagation(); if (!b.keep) G.closePanel(); if (b.fn) b.fn(); };
      row.appendChild(el);
    });
    // Enter answers a panel at once (a moment later, so the key press that opened it does not)
    setTimeout(() => { const b = row.querySelector('.btn:not(.alt)') || row.querySelector('.btn'); if (b && b.isConnected && !p.contains(document.activeElement)) b.focus({ preventScroll: true }); }, 80);
  };
  G.closePanel = () => { $('panel').classList.add('hidden'); $('panel').innerHTML = ''; };

  /* ---------- sound effects (made in code) and music (Worldwalker's music.js) ---------- */
  window.WW = { ac: null, save: G.S, store: () => G.save() };
  G.wakeAudio = function () {
    if (!WW.ac) { try { WW.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    if (WW.ac && WW.ac.state === 'suspended') WW.ac.resume();
    if (WW.music) WW.music.wake();
  };
  G.song = name => { if (WW.music) { if (name) WW.music.play(name); else WW.music.stop(); } };
  const FX = {
    talk: [[660, .04, 'square', .03]], item: [[784, .08, 'triangle', .12], [1046, .12, 'triangle', .12]],
    swing: [[300, .07, 'sawtooth', .04]], hit: [[200, .06, 'square', .08], [120, .1, 'square', .06]],
    ouch: [[220, .1, 'triangle', .14], [160, .16, 'triangle', .12]], door: [[392, .08, 'triangle', .1], [523, .1, 'triangle', .1]],
    no: [[180, .12, 'square', .05]], step: [[90, .03, 'triangle', .05]], right: [[660, .08, 'triangle', .12], [880, .14, 'triangle', .12]]
  };
  G.sfx = function (n) {
    const ac = WW.ac; if (!ac || !G.S.music || !FX[n] || G.scene?.isQuiet?.()) return;
    let t = ac.currentTime;
    FX[n].forEach(([f, d, type, v]) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .02); t += d * .8;
    });
  };

  /* ---------- scenes ---------- */
  G.go = function (name, arg) {
    if (G.scene && G.scene.leave) G.scene.leave();
    G.keys = {}; G.touchKeys = {};
    if (G.stopSpeech) G.stopSpeech();
    G.dropHold(); G.hideTag();
    G.closePanel(); $('talk').classList.add('hidden'); talkQ = null; talkChoices = null;
    G.S.sel = null; G.setMode(null);
    G.sceneName = name; G.scene = G.scenes[name];
    if (name !== 'flashback') { G.S.scene = name; G.save(); }
    G.drawInv();
    G.scene.enter(arg);
  };

  /* ---------- modes (Look) ---------- */
  G.mode = null;
  G.setMode = function (m) { G.mode = m; $('bLook').classList.toggle('on', m === 'look'); $('cv').style.cursor = m === 'look' ? 'help' : 'pointer'; };

  /* ---------- input ---------- */
  G.keys = {};
  function stagePoint(e) {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * 960, (e.clientY - r.top) / r.height * 540];
  }
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') e.preventDefault();
    G.wakeAudio();
    if (G.talking()) { G.next(); if (!G.talking()) shutAt = performance.now(); return; }
    if (G.busy() || performance.now() - shutAt < 350) return; // one click too many at the end of a talk does not open the next one
    const [x, y] = stagePoint(e); G.mouse = [x, y];
    if (e.button) return;
    if (pill && G.t - pill.t < .1 && Math.abs(x - 480) < pill.w / 2 && y > 500 && y < 534 && G.scene.key) { G.scene.key('e'); return; }
    if (G.scene && G.scene.click) G.scene.click(x, y);
    // keep the button down and Davis walks toward the pointer (below); a short press stays a click
    if (G.scene && G.scene.davis && !G.busy()) { hold = { id: e.pointerId, x, y, scene: G.scene, time: performance.now(), on: false }; }
  });

  /* ---------- hold the mouse button (or a finger) and Davis walks toward the pointer, turns with it, and stops when it is let go ---------- */
  let hold = null;
  const HOLD_MS = 220, DRAG = 12;
  G.dropHold = () => { hold = null; };
  G.steer = function () { // where the pointer is, in stage units, while Davis is being led; null otherwise
    if (!hold || hold.scene !== G.scene || !G.mouse) return null;
    if (!hold.on && (performance.now() - hold.time > HOLD_MS || Math.hypot(G.mouse[0] - hold.x, G.mouse[1] - hold.y) > DRAG)) hold.on = true;
    return hold.on ? G.mouse : null;
  };
  addEventListener('pointermove', e => { if (hold && e.pointerId === hold.id) { if (e.pointerType !== 'touch' && !(e.buttons & 1)) { hold = null; return; } G.mouse = stagePoint(e); } });
  function letGo(e) {
    if (!hold || e.pointerId !== hold.id) return;
    const h = hold; hold = null;
    // a slow click that did not move is still a click: go to that person or thing after all
    if (h.on && e.type === 'pointerup' && h.scene === G.scene && !G.busy() && performance.now() - h.time < 600 && Math.hypot(G.mouse[0] - h.x, G.mouse[1] - h.y) <= DRAG) G.scene.click(h.x, h.y);
  }
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  addEventListener('blur', () => { hold = null; });
  cv.addEventListener('wheel', e => { if (!G.scene || !G.scene.zooms || G.busy()) return; e.preventDefault(); wheelSum += e.deltaY; if (Math.abs(wheelSum) > 60) { G.zoomBy(wheelSum < 0 ? 1 : -1); wheelSum = 0; } }, { passive: false });
  let wheelSum = 0;
  // Touch: a tap on the scene can open a talk box under the finger, and the browser then sends the end of that same tap to
  // the box. That answered questions and skipped lines by accident, so a press that began on the scene never clicks a button.
  let pressedOn = null;
  addEventListener('pointerdown', e => { pressedOn = e.target; }, true);
  addEventListener('click', e => { if (e.detail && pressedOn === cv && e.target !== cv) { e.stopPropagation(); e.preventDefault(); } }, true);
  cv.addEventListener('mousemove', e => {
    const [x, y] = stagePoint(e); G.mouse = [x, y];
    if (G.scene && G.scene.move && !G.busy()) G.scene.move(x, y); else G.hideTag();
  });
  cv.addEventListener('mouseleave', () => { G.mouse = null; G.hideTag(); });
  G.showTag = function (text, x, y) {
    const t = $('tag'); t.textContent = G.tr(text); t.classList.remove('hidden');
    const box=G.tooltipBox(x,y,t.offsetWidth,t.offsetHeight,G.W,G.H);
    t.style.left=box.left+'px';t.style.top=box.top+'px';
  };
  G.hideTag = () => $('tag').classList.add('hidden');
  // "E · talk to Martha": always at the same place, low in the middle, so it never covers a face
  let pill = null; // the label is a button too
  G.prompt = function (text) {
    c.save(); c.font = 'bold 15px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(G.tr(text)).width + 28;
    c.fillStyle = 'rgba(32,24,14,.86)'; G.rr(c, 480 - w / 2, 503, w, 28, 14); c.fill(); c.strokeStyle = '#cfad70'; c.lineWidth = 1.5; c.stroke();
    if (document.documentElement.lang === 'fa') c.direction = 'rtl'; c.fillStyle = '#fff3d6'; c.fillText(text, 480, 518); c.restore();
    pill = { w, t: G.t };
  };

  // the yellow "!" for the next goal: a = where its point looks, over = it hangs above the thing
  G.drawPin = function (c, x, y, a, label, over) {
    const beat = G.motionEnabled() ? Math.sin(G.t * 4) * 2 : 0;
    c.save(); c.translate(x + Math.cos(a) * beat, y + Math.sin(a) * beat);
    c.fillStyle = '#ffd94a'; c.strokeStyle = '#7a4a10'; c.lineWidth = 2.5;
    c.save(); c.rotate(a); c.beginPath(); c.moveTo(28, 0); c.lineTo(14, -10); c.lineTo(14, 10); c.closePath(); c.fill(); c.stroke(); c.restore();
    c.beginPath(); c.arc(0, 0, 16, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#7a2a10'; c.font = 'bold 20px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 0, 1);
    c.font = 'bold 14px Georgia'; c.textAlign = x > 800 ? 'right' : x < 160 ? 'left' : 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(32,24,14,.9)'; c.fillStyle = '#fff3d6'; c.lineJoin = 'round';
    const tx = x > 800 ? 16 : x < 160 ? -16 : 0, ty = over || (a > .8 && a < 2.4) ? -28 : 34; c.strokeText(G.tr(label), tx, ty); c.fillText(G.tr(label), tx, ty); c.restore();
  };

  addEventListener('keydown', e => {
    G.wakeAudio();
    let k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k.length === 1 && k.charCodeAt(0) > 0x5ff && e.code) k = /^Key[A-Z]$/.test(e.code) ? e.code[3].toLowerCase() : /^(Digit|Numpad)\d$/.test(e.code) ? e.code.slice(-1) : k; // a Dari keyboard works too
    const reading = G.talking() || !$('flash').classList.contains('hidden');
    if (e.repeat && reading && (k === 'Enter' || k === ' ' || k === 'e')) { e.preventDefault(); return; } // a key held down reads one line, not the whole story
    if (k === 'Escape' && !$('panel').classList.contains('hidden')) { G.closePanel(); return; }
    if (k === 'Tab') {
      const root = !$('panel').classList.contains('hidden') ? $('panel') : !$('flash').classList.contains('hidden') ? $('flash') : !$('talk').classList.contains('hidden') ? $('talk') : !$('title').classList.contains('hidden') ? $('title') : null;
      if (root) {
        const buttons = [...root.querySelectorAll('button,textarea,input,select,a[href],[tabindex]'),...($('languages')?.querySelectorAll('button') || [])].filter(b => !b.disabled && b.tabIndex >= 0 && b.offsetParent !== null);
        if (buttons.length) { e.preventDefault(); const at = buttons.indexOf(document.activeElement); const next = at < 0 ? (e.shiftKey ? buttons.length - 1 : 0) : (at + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length; buttons[next].focus(); }
        return;
      }
    }
    if (e.target.matches('textarea, input, select')) return;
    // walking on takes the keyboard back from a button in the bar, so Space swings and E talks again
    if (!G.busy() && (/^Arrow/.test(k) || 'wasd'.includes(k)) && document.activeElement && document.activeElement.closest('#stage button')) document.activeElement.blur();
    if (reading && $('panel').classList.contains('hidden')) {
      if (k === 'w' && G.nextWord && G.nextWord()) return; // W: what do the dotted words mean?
      if (k === 'Enter' || k === ' ' || k === 'e') { // Enter on a question lights the first answer, so a keyboard player sees that the answers can be chosen
        const box = G.talking() ? $('talkchoices') : $('flash'), list = [...box.querySelectorAll('.choice')].filter(b => !b.disabled && b.offsetParent !== null);
        if (list.length && !list.includes(document.activeElement) && !$('fbn') && !(e.target.closest('button') && box.contains(e.target))) { e.preventDefault(); list[0].focus(); return; }
      }
    }
    // a button outside the open box must not catch Enter and Space: they belong to the talk or the card
    const front = G.talking() ? $('talk') : !$('panel').classList.contains('hidden') ? $('panel') : null;
    if (front && (k === 'Enter' || k === ' ') && !front.contains(e.target)) {
      e.preventDefault(); if (e.target.closest('button')) e.target.blur();
      if (front === $('talk')) { G.next(); return; }
      if (performance.now() - panelAt < 300) return; // the key press that opened the card does not close it
      const b = front.querySelector('.btns .btn:not(.alt)') || front.querySelector('.btns .btn'); if (b) b.click(); return;
    }
    if (e.target.closest('button') && e.target.offsetParent !== null && (k === 'Enter' || k === ' ')) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (reading && $('panel').classList.contains('hidden') && (k === 'ArrowDown' || k === 'ArrowUp')) { // arrows move through the answers, Enter picks
      const box = G.talking() ? $('talkchoices') : $('flash'), list = [...box.querySelectorAll('.choice')].filter(b => !b.disabled && b.offsetParent !== null);
      if (list.length) { const at = list.indexOf(document.activeElement); list[at < 0 ? (k === 'ArrowDown' ? 0 : list.length - 1) : (at + (k === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus(); return; }
    }
    if (G.talking()) {
      if (talkChoices && k === 'Escape') return G.cancelChoice();
      if (talkChoices && /^[1-9]$/.test(k)) { const o = talkChoices[+k - 1]; if (o) { talkChoices = null; $('talk').classList.add('hidden'); o.fn(); } return; }
      if (k === 'Enter' || k === ' ' || k === 'e') G.next();
      return;
    }
    if (!$('panel').classList.contains('hidden')) { // number keys pick a puzzle card, arrows move between the buttons
      const cards = [...$('panel').querySelectorAll('.cards button')], all = [...$('panel').querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null);
      if (cards.length && /^[1-9]$/.test(k)) { if (cards[+k - 1]) { cards[+k - 1].click(); const left = $('panel').querySelector('.cards button'); if (left) left.focus(); } }
      else if (/^Arrow(Up|Down)$/.test(k) && !cards.length && (box => box && box.scrollHeight > box.clientHeight + 40)($('panel').querySelector('.card'))) $('panel').querySelector('.card').scrollBy({ top: k === 'ArrowDown' ? 90 : -90 }); // a long page: up and down read it, left and right move between the buttons
      else if (/^Arrow/.test(k) && all.length) { const at = all.indexOf(document.activeElement), d = k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1; all[(at + d + all.length) % all.length].focus(); }
      return;
    }
    if (!$('flash').classList.contains('hidden')) { if (G.fbKey) G.fbKey(k); return; }
    if (!$('title').classList.contains('hidden')) { if (k === 'Enter' || k === ' ') G.startGame(); return; }
    if (k === 'p') { G.showSlots = !G.showSlots; return; }
    if (k === 'c' && e.shiftKey && G.devTools) { G.showWalls = !G.showWalls; return; } // Shift+C: show walls (for lining up new map art)
    if (/^[1-3]$/.test(k) && $('wordAsk') && !$('wordAsk').classList.contains('hidden')) { const w = $('wordAsk').querySelector('[data-n="' + k + '"]'); if (w && !w.disabled) w.click(); return; }
    if (k === 'c' && !e.shiftKey && !G.busy() && $('hudArts')) { $('hudArts').click(); return; } // C: a clue for the hidden treasures
    if (k === 'h') return G.hint();
    if (k === 'j') return G.journal();
    if (k === 'm') { const b = $('bMap'); if (b && b.offsetParent !== null) b.click(); return; }
    if (k === 'Escape') return G.menu();
    if (k === '+' || k === '=') return G.zoomBy(1);
    if (k === '-') return G.zoomBy(-1);
    if (k === 'l') return G.setMode(G.mode === 'look' ? null : 'look');
    G.keys[k] = true;
    if (G.scene && G.scene.key && !G.busy()) G.scene.key(k);
  });
  addEventListener('keyup', e => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; G.keys[k] = false; });
  addEventListener('blur', () => { G.keys = {}; });

  $('artbadge').onclick = () => { G.showSlots = !G.showSlots; };
  $('bLook').onclick = () => G.setMode(G.mode === 'look' ? null : 'look');
  $('bHint').onclick = () => G.hint();
  ['bHint', 'bShow', 'bNotes', 'bMenu', 'bSwing'].forEach(id => $(id).addEventListener('click', e => { if (e.detail) $(id).blur(); })); // a mouse click leaves the keyboard with the game
  $('bShow').onclick = () => { G.showUntil = G.t + 2.5; };
  $('bNotes').onclick = () => G.journal();
  $('bMenu').onclick = () => G.menu();
  $('bSwing').onclick = () => { if (G.scene && G.scene.key && !G.busy()) G.scene.key(' '); };

  /* ---------- journal: words (items), journal pages, notes ---------- */
  G.journal = function () {
    const words = G.S.words.map(id => { const it = G.ITEMS[id]; return `<div class="word"><div class="ic">${G.itemIcon(id, 24)}</div><div><b>${it.word}</b> · ${it.def}<br><span class="muted">${it.name}</span></div></div>`; }).join('')
      || '<p class="muted">Items you find carry the words of the era. None yet.</p>';
    const pages = G.S.journal.map(p => `<h3>📄 ${p.title}</h3>${p.html}`).join('') || '<p class="muted">Finish a storyteller’s flashback to add a page.</p>';
    const notes = G.S.notes.map(n => `<li>${n}</li>`).join('') || '<li class="muted">Nothing yet.</li>';
    G.panel(`<h2>📓 Davis’s journal</h2><h3>Words of the era</h3>${words}${pages}<h3>Notes</h3><ul>${notes}</ul>`, [{text: 'Close'}, {text: 'Export my work', alt: true, fn: () => G.exportWork()}]);
  };
  G.menu = function () {
    G.panel(`<h2>☰ Menu</h2>
      <p>Music and sound: <b>${G.S.music ? 'on' : 'off'}</b>.</p>
      <p class="muted">Arrow keys or WASD walk. E or Enter talks. Space swings the satchel. L looks, H gives a hint, J opens the journal.</p>
`,
      [...(G.howToPlay ? [{ text: 'How to play', fn: () => setTimeout(G.howToPlay, 0) }] : []), { text: G.S.largeText ? 'Standard text' : 'Larger text', fn: () => { G.S.largeText = !G.S.largeText; G.applySettings(); G.save(); } },
        ...(G.scene && G.scene.zooms ? [{ text: 'Closer picture', keep: true, fn: () => G.zoomBy(1) }, { text: 'Wider picture', keep: true, fn: () => G.zoomBy(-1) }] : []),
        { text: G.S.touch ? 'Hide touch controls' : 'Show touch controls', fn: () => { G.S.touch = !G.S.touch; G.applySettings(); G.save(); } },
        { text: 'Export my work', fn: () => G.exportWork() },
        { text: G.S.music ? 'Sound off' : 'Sound on', fn: () => { WW.music.toggle(); } },
        { text: G.showSlots ? 'Hide slot names' : 'Show slot names', cls: 'teacher', fn: () => { G.showSlots = !G.showSlots; } },
        { text: 'Alexandria', alt: true, fn: () => G.go('hub') },
        { text: 'World map', alt: true, cls: 'student', fn: () => G.warpToMap ? G.warpToMap() : G.go('world') },
        { text: 'Delhi', alt: true, fn: () => G.go('delhi') },
        { text: 'Bazaar', alt: true, fn: () => G.go('bazaar') },
        { text: 'Tea Hills', alt: true, fn: () => G.go('tea') },
        { text: 'Flashback', alt: true, fn: () => G.teacherFlashback() },
        { text: 'Start over', alt: true, cls: 'student', fn: () => G.panel('<h2>Start over?</h2><p>This clears everything saved in this browser.</p>', [{ text: 'Yes, start over', fn: G.reset }, { text: 'No', alt: true }]) },
        { text: 'Close' }]);
  };

  /* ---------- frame loop ---------- */
  let last = performance.now(), wasBusy = false, tagAt = '';
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
    c.setTransform(G.Q, 0, 0, G.Q, 0, 0);
    c.clearRect(0, 0, 960, 540);
    if (G.updateControls) G.updateControls();
    if (G.scene) {
      const busy = G.busy();
      if (!busy || G.cut) G.scene.update(dt);
      G.scene.draw(c);
      // the name tag belongs to what is under the pointer now: look again when the picture has moved, and hide it while someone talks
      if (busy) { if (!wasBusy) { G.hideTag(); hold = null; } }
      else if (G.scene.davis && G.mouse) { const at = String(G.scene.cam) + G.Z; if (at !== tagAt || wasBusy) { tagAt = at; G.scene.move(G.mouse[0], G.mouse[1]); } }
      wasBusy = busy;
    }
    requestAnimationFrame(frame);
  }
  G.run = () => requestAnimationFrame(frame);
})();
