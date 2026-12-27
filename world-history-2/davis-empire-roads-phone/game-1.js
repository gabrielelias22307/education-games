/* ===== core.js ===== */
/* Davis on a phone · core: screen layout, touch, pictures on demand, saving, talk box, satchel, scene changes.
   The stories, maps and puzzles are the same content/ files as the computer game; everything the player sees and touches is written here.
   A scene is an object with enter(arg), leave(), update(dt), draw(c), click(x, y), key(k), as in the computer game.
   Sizes: the picture is measured in "scene units" (the map is in these units). G.VW x G.VH units are visible; G.zoom = CSS pixels per unit. */
(function () {
  const G = window.G = { W: 960, H: 540, VW: 430, VH: 700, zoom: 1, scenes: {}, scene: null, sceneName: '', t: 0, phone: true };
  const $ = id => document.getElementById(id);
  G.$ = $; G.tr = text => String(text);
  G.devTools = false; G.showWalls = false; G.showSlots = false;
  const cv = $('cv'), c = cv.getContext('2d', { alpha: false }), body = document.body;
  G.c = c;

  /* ---------- layout ---------- */
  // town = a map seen from above, fills the screen · side = a scene seen from the side · world = the world map
  const kind = () => !G.scene ? 'town' : G.sceneName === 'world' ? 'world' : G.scene.totalW ? 'side' : 'town';
  let W = 0, H = 0, lastKind = '';
  G.layout = function () {
    const typing = document.activeElement && document.activeElement.matches('textarea, input:not([type=range]):not([type=checkbox])');
    const vv = window.visualViewport;
    $('stage').style.height = typing && vv ? vv.height + 'px' : '';     // the keyboard covers the lower half: keep the sheet above it
    if (typing) return;
    const land = innerWidth > innerHeight, k = kind(); lastKind = k;
    body.classList.toggle('land', land);
    ['town', 'side', 'world'].forEach(n => body.classList.toggle('is-' + n, n === k));
    const r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
    const d = G.scene && G.scene.def;
    if (k === 'side') G.zoom = Math.min(H / 540, W / 330);
    else if (k === 'world') G.zoom = H / 540;
    else {
      const short = Math.min(W, H + 120);
      G.zoom = short / Math.max(400, Math.min(560, short * .95));       // about 410 units across a phone, a little more on a tablet
      if (d) G.zoom = Math.max(G.zoom, W / d.w, H / d.h);                // never show past the edge of the map
    }
    G.VW = W / G.zoom; G.VH = H / G.zoom;
    G.Q = Math.min(window.devicePixelRatio || 1, 2) * G.zoom;
    const cw = Math.round(G.VW * G.Q), ch = Math.round(G.VH * G.Q);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    if (G.scene && G.scene.aim) G.scene.aim();
  };
  addEventListener('resize', () => G.layout());
  if (window.visualViewport) visualViewport.addEventListener('resize', () => G.layout());
  addEventListener('focusin', () => setTimeout(G.layout, 60)); addEventListener('focusout', () => setTimeout(G.layout, 60));

  /* ---------- pictures: loaded when a scene first asks for them, and large ones let go when the scene is left ---------- */
  const RealImage = window.Image, store = {}, paths = {};
  let pending = 0;
  G.missing = new Set(); G.ASSETS = []; G.updateBadge = () => { }; G.slotLabel = () => { };
  const path = n => paths[n] || (G.PLAY_ASSETS && G.PLAY_ASSETS[n]);
  // G.HAVE is the list of picture files that exist (written by build.js), so a picture that was never made is not asked for
  G.url = n => { const p = path(n), u = p && p.replace(/\.(png|webp)$/, '.webp'); return u && (!G.HAVE || G.HAVE.has(u.split('/').pop())) ? u : null; };
  function load(n) {
    const e = store[n] = { im: new RealImage(), ok: false, used: performance.now(), tries: 0 }; e.im.slot = n; pending++;
    e.im.onload = () => { e.ok = true; pending--; if (/^(hud|coin|item)-/.test(n)) redraw(); };
    e.im.onerror = () => { if (e.tries++ < 2) setTimeout(() => { e.im.src = G.url(n) + '?try=' + e.tries; }, 700 * e.tries); else { pending--; e.bad = true; G.missing.add(n); } };
    e.im.src = G.url(n);
  }
  let redrawT = 0;
  function redraw() { clearTimeout(redrawT); redrawT = setTimeout(() => { if (G.drawHud) G.drawHud(); }, 60); }
  G.img = function (n) {
    const e = store[n]; if (e) { e.used = performance.now(); return e.ok ? e.im : null; }
    if (n && G.url(n)) load(n);
    return null;
  };
  G.fetchPictures = names => names.forEach(n => G.img(n));
  // content files ask "is this picture here?" through G.imgs
  G.imgs = new Proxy({}, { get: (t, n) => typeof n === 'string' ? G.img(n) : undefined, set: () => true, has: () => false });
  // some content files load their own pictures at start-up: remember where the picture is, and fetch it only when it is needed
  window.Image = function () { return { slot: '', set src(v) { if (this.slot && !path(this.slot)) paths[this.slot] = v; } }; };
  function letGo(before) {
    for (const n in store) { const e = store[n]; if (e.ok && e.used < before && e.im.width * e.im.height > 5e5) { e.im.onload = e.im.onerror = null; e.im.src = ''; delete store[n]; } }
  }

  /* ---------- curtain: covers the picture until everything in the new scene has arrived ---------- */
  let waiting = 0, quietFrames = 0, enteredAt = 0;
  function curtain(on) { waiting = on ? performance.now() : 0; quietFrames = 0; $('curtain').classList.toggle('hidden', !on); }
  G.waiting = () => !!waiting;
  function checkCurtain() {
    if (!waiting) return;
    quietFrames = pending ? 0 : quietFrames + 1;
    if (quietFrames > 2 || performance.now() - waiting > 15000) { curtain(false); setTimeout(() => letGo(enteredAt), 1500); }
  }

  /* ---------- saving (its own save: the computer game's progress is not touched) ---------- */
  const KEY = 'davis-phone-u4-v1';
  const fresh = () => ({ scene: 'hub', inv: [], sel: null, f: {}, words: [], notes: [], journal: [], node: 'alex', pos: {}, music: true, fbBest: null, touch: true });
  G.S = fresh();
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) G.S = Object.assign(fresh(), s); } catch (e) { }
  G.S.sel = null; G.S.oneClick = true;
  let wiped = false;
  G.save = function () { if (wiped) return; try { localStorage.setItem(KEY, JSON.stringify(G.S)); } catch (e) { } };
  G.reset = function () {
    const keep = {}; ['lang', 'largeText', 'plusEnglish'].forEach(k => { if (G.S[k] != null) keep[k] = G.S[k]; });
    wiped = true;
    try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch (e) { }
    location.reload();
  };

  /* ---------- items and words ---------- */
  G.ITEMS = {};
  G.has = id => G.S.inv.includes(id);
  G.give = function (id, quiet) {
    if (!G.has(id)) G.S.inv.push(id);
    const it = G.ITEMS[id];
    if (it && it.word && !G.S.words.includes(id)) G.S.words.push(id);
    G.save(); G.drawInv(); G.sfx('item');
    if (!quiet && it) { $('bBag').classList.remove('bump'); void $('bBag').offsetWidth; $('bBag').classList.add('bump'); }
  };
  G.take = function (id) { G.S.inv = G.S.inv.filter(x => x !== id); if (G.S.sel === id) G.S.sel = null; G.save(); G.drawInv(); };
  G.note = function (text) { if (!G.S.notes.includes(text)) { G.S.notes.push(text); G.save(); } };
  G.flag = (k, v) => { if (v === undefined) return !!G.S.f[k]; G.S.f[k] = v; G.save(); };
  G.itemIcon = function (id, size) {
    const it = G.ITEMS[id], u = it && G.url(it.img);
    return u ? `<img src="${u}" alt="">` : `<span style="font-size:${size || 22}px">${it ? it.icon : '?'}</span>`;
  };
  // the satchel is a drawer: one row per item. Tap an item to use it; ⓘ tells what it is.
  G.drawInv = function () {
    const box = $('inv'), n = G.S.inv.length;
    $('bBag').dataset.n = n || '';
    box.innerHTML = n ? G.S.inv.map(id => {
      const it = G.ITEMS[id]; if (!it) return '';
      return `<div class="row"><button type="button" class="it" data-id="${id}">${G.itemIcon(id)}<span><b>${G.tr(it.name)}</b><small>${G.tr(it.food ? 'Tap to eat' : 'Tap to use')}</small></span></button><button type="button" class="info" data-info="${id}" aria-label="${G.tr('What is this?')}">?</button></div>`;
    }).join('') : `<p class="empty">${G.tr('Your satchel is empty.')}</p>`;
    box.querySelectorAll('.it').forEach(el => el.onclick = e => { e.stopPropagation(); G.S.sel = el.dataset.id; G.tray(false); G.drawInv(); });
    box.querySelectorAll('.info').forEach(el => el.onclick = e => { e.stopPropagation(); G.tray(false); G.lookItem(el.dataset.info); });
  };
  G.tray = on => { $('tray').classList.toggle('hidden', !on); $('bBag').classList.toggle('on', on); };
  G.lookItem = function (id) {
    const it = G.ITEMS[id];
    G.say([{ who: 'Davis', text: it.look + (it.word ? `<br><span class="muted">Word: <b>${it.word}</b>: ${it.def}</span>` : '') }]);
  };

  /* ---------- talk box: a sheet above the thumb ---------- */
  let talkQ = null, talkDone = null, talkChoices = null, openedAt = 0;
  G.talking = () => !!talkQ || !!talkChoices;
  G.busy = () => G.talking() || !!waiting || !$('panel').classList.contains('hidden') || !$('flash').classList.contains('hidden') || !$('title').classList.contains('hidden') || !!G.cut;
  G.FACES = {};
  function face(who, text) {
    const f = G.faceFor ? G.faceFor(who, text) : G.FACES[who], u = f && G.url(f), box = $('talkface');
    box.style.display = u ? '' : 'none'; box.style.backgroundImage = u ? `url("${u}")` : '';
  }
  function openTalk() { if ($('talk').classList.contains('hidden')) openedAt = performance.now(); $('talk').classList.remove('hidden'); $('talkbody').scrollTop = 0; G.tray(false); }
  const closeTalk = () => $('talk').classList.add('hidden');
  // a tap that opens the box must not also answer it
  const tooSoon = () => performance.now() - openedAt < 260;
  function showLine() {
    const l = talkQ[0]; openTalk();
    $('talkname').textContent = l.who || ''; $('talktext').innerHTML = G.both(l.text);
    $('talkchoices').innerHTML = ''; $('talkmore').style.display = '';
    face(l.who, l.text); G.sfx('talk');
  }
  G.say = function (lines, done) {
    if (!Array.isArray(lines)) lines = [lines];
    talkQ = lines.slice(); talkDone = done || null; talkChoices = null; showLine();
  };
  G.next = function () {
    if (talkChoices || !talkQ) return;
    talkQ.shift(); if (talkQ.length) return showLine();
    talkQ = null; closeTalk(); const d = talkDone; talkDone = null; if (d) d();
  };
  G.finishTalk = function () { for (let i = 0; talkQ && i < 60; i++) G.next(); };
  G.cancelChoice = function () { if (!talkChoices) return; talkChoices = null; closeTalk(); };
  G.choose = function (who, text, opts) {
    talkQ = null; talkChoices = opts; openTalk();
    $('talkname').textContent = who || ''; $('talktext').innerHTML = G.both(text || ''); $('talkmore').style.display = 'none'; face(who);
    const box = $('talkchoices'); box.innerHTML = '';
    opts.forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice' + (o.done ? ' done' : ''); b.innerHTML = G.both(o.text);
      b.onclick = e => { e.stopPropagation(); if (tooSoon()) return; talkChoices = null; closeTalk(); o.fn(); };
      box.appendChild(b);
    });
  };
  $('talk').addEventListener('click', e => { e.stopPropagation(); if (!tooSoon()) G.next(); });

  let toastT = 0;
  G.toast = function (text, ms) {
    const t = $('toast'); t.innerHTML = G.tr(text); t.classList.remove('hidden'); placeToast();
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms || 3200);
  };
  // a toast sits just under the goal line or the item card, however tall that is; the card can also open after the toast
  function placeToast() {
    const t = $('toast'); if (t.classList.contains('hidden')) return; t.style.top = '';
    const top = $('stage').getBoundingClientRect().top, low = ['goal', 'itemCard'].map(id => $(id)).filter(e => e && e.offsetParent && getComputedStyle(e).visibility !== 'hidden').map(e => e.getBoundingClientRect().bottom - top);
    if (low.length) t.style.top = Math.max(...low) + 8 + 'px';
  }
  new MutationObserver(placeToast).observe($('stage'), { attributes: true, attributeFilter: ['class'], subtree: true });
  new MutationObserver(placeToast).observe(body, { attributes: true, attributeFilter: ['class'] });
  $('toast').onclick = () => $('toast').classList.add('hidden');

  /* ---------- place name and goal ---------- */
  G.setPlace = t => { $('place').textContent = G.tr(t || '').split(' · ')[0]; $('place').title = t || ''; };
  let goalT = 0;
  G.showGoal = ms => { body.classList.add('goal-open'); clearTimeout(goalT); goalT = setTimeout(() => body.classList.remove('goal-open'), ms || 6000); };
  G.setGoal = function (t) {
    const html = t ? G.tr(t) : '', el = $('goal'); if (el.dataset.now === html) return;
    el.dataset.now = html; el.innerHTML = html; $('goalBtn').style.display = html ? '' : 'none'; if (html) G.showGoal();
  };
  $('goalBtn').onclick = () => body.classList.contains('goal-open') ? body.classList.remove('goal-open') : G.showGoal(9000);
  $('goal').onclick = () => body.classList.remove('goal-open');
  G.bar = on => body.classList.toggle('no-bar', !on);

  /* ---------- sheets: journal, menu, questions ---------- */
  G.panel = function (html, btns) {
    const p = $('panel'); p.classList.remove('hidden'); G.tray(false);
    p.innerHTML = `<div class="card">${G.tr(html)}<div class="btns"></div></div>`;
    const row = p.querySelector('.btns');
    (btns || [{ text: 'Close' }]).forEach(b => {
      const el = document.createElement('button'); el.type = 'button'; el.className = 'btn' + (b.alt ? ' alt' : '') + (b.cls ? ' ' + b.cls : ''); el.textContent = b.text;
      el.onclick = e => { e.stopPropagation(); if (!b.keep) G.closePanel(); if (b.fn) b.fn(); };
      row.appendChild(el);
    });
  };
  G.closePanel = () => { $('panel').classList.add('hidden'); $('panel').innerHTML = ''; };

  /* ---------- sound: phones start it only after a finger lifts, and must be silent when the game is not on screen ---------- */
  window.WW = { ac: null, save: G.S, store: () => G.save() };
  G.wakeAudio = function () {
    if (!WW.ac) { try { WW.ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    if (WW.ac && WW.ac.state !== 'running' && !document.hidden) WW.ac.resume().catch(() => { });
    if (WW.music) WW.music.wake();
  };
  ['touchend', 'click', 'keydown'].forEach(n => addEventListener(n, () => G.wakeAudio(), true));
  document.addEventListener('visibilitychange', () => { if (!WW.ac) return; if (document.hidden) WW.ac.suspend(); else WW.ac.resume().catch(() => { }); });
  G.song = name => { if (WW.music) { if (name) WW.music.play(name); else WW.music.stop(); } };
  G.sfx = () => { }; // engine/fun.js brings the sounds

  /* ---------- scenes ---------- */
  G.go = function (name, arg) {
    if (G.scene && G.scene.leave) G.scene.leave();
    G.keys = {}; G.touchKeys = {}; G.stick = null;
    if (G.stopSpeech) G.stopSpeech();
    G.closePanel(); closeTalk(); G.tray(false); talkQ = null; talkChoices = null; G.S.sel = null;
    G.sceneName = name; G.scene = G.scenes[name]; enteredAt = performance.now();
    if (name !== 'flashback') { G.S.scene = name; G.save(); }
    G.drawInv(); curtain(!G.noCurtain);
    G.scene.enter(arg); G.layout(); body.dataset.scene = name;
  };

  /* ---------- touch: drag = walk (a stick grows under the finger), tap = go there, talk or use ---------- */
  G.mode = null; G.setMode = () => { };
  G.keys = {}; G.touchKeys = {}; G.stick = null;
  const REACH = 46, stickEl = $('stick'), knob = stickEl.firstElementChild;
  let finger = null;
  const canWalk = () => !G.busy() && G.scene && (G.scene.davis || G.scene.pan);
  function down(e) {
    if (finger || (e.pointerType === 'mouse' && e.button)) return;
    if (e.target === cv && G.talking()) { if (!tooSoon()) G.next(); return; }
    G.tray(false); if (!canWalk()) return;
    e.preventDefault(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, on: e.target === stickEl, tap: e.target === cv, moved: false };
    try { e.target.setPointerCapture(e.pointerId); } catch (_) { }
    if (finger.on) { const r = stickEl.getBoundingClientRect(); finger.x = r.left + r.width / 2; finger.y = r.top + r.height / 2; steer(e); }
  }
  function steer(e) {
    let dx = e.clientX - finger.x, dy = e.clientY - finger.y; const L = Math.hypot(dx, dy);
    if (!finger.on && !finger.moved && L < 12) return;
    finger.moved = true;
    if (G.scene.pan && !G.scene.davis) { G.scene.pan(finger.lx - e.clientX, finger.ly - e.clientY); finger.lx = e.clientX; finger.ly = e.clientY; return; }
    if (!finger.on && L > REACH * 1.6) { const k = 1 - REACH * 1.6 / L; finger.x += dx * k; finger.y += dy * k; dx = e.clientX - finger.x; dy = e.clientY - finger.y; } // the stick follows a long drag
    const M = Math.hypot(dx, dy), n = Math.min(1, M / REACH);
    G.stick = M < 9 ? null : { x: dx / M, y: dy / M };
    if (!finger.on) { stickEl.classList.add('floating'); stickEl.style.left = finger.x + 'px'; stickEl.style.top = finger.y + 'px'; }
    stickEl.classList.add('held'); knob.style.transform = `translate(${dx / (M || 1) * n * 30}px, ${dy / (M || 1) * n * 30}px)`;
  }
  function drop() { finger = null; G.stick = null; stickEl.classList.remove('floating', 'held'); stickEl.style.left = stickEl.style.top = ''; knob.style.transform = ''; }
  G.dropStick = drop;
  const up = e => {
    if (!finger || e.pointerId !== finger.id) return;
    const f = finger; drop();
    if (e.type !== 'pointerup' || f.moved || !f.tap || G.busy() || !G.scene || !G.scene.click) return;
    const r = cv.getBoundingClientRect(); G.scene.click((e.clientX - r.left) / G.zoom, (e.clientY - r.top) / G.zoom);
  };
  [cv, stickEl].forEach(el => {
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', e => { if (finger && e.pointerId === finger.id && canWalk()) steer(e); });
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  addEventListener('contextmenu', e => { if (!e.target.closest('textarea, #workText')) e.preventDefault(); });
  document.addEventListener('gesturestart', e => e.preventDefault());
  G.showTag = G.hideTag = () => { }; // hover labels: nothing hovers on a phone

  // a keyboard still works (tablets with a keyboard, and students who need one)
  addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'Escape' && !$('panel').classList.contains('hidden')) return G.closePanel();
    if (e.target.matches('textarea, input, select') || k === 'Tab') return;
    if (e.target.closest('button') && e.target.offsetParent && (k === 'Enter' || k === ' ')) return;
    if (/^Arrow|^ $/.test(e.key)) e.preventDefault();
    if (G.talking()) { if (talkChoices && k === 'Escape') return G.cancelChoice(); if (talkChoices && /^[1-9]$/.test(k)) { const b = $('talkchoices').children[+k - 1]; if (b) b.click(); return; } if (k === 'Enter' || k === ' ' || k === 'e') G.next(); return; }
    if (!$('panel').classList.contains('hidden')) return;
    if (!$('flash').classList.contains('hidden')) { if (G.fbKey) G.fbKey(k); return; }
    if (!$('title').classList.contains('hidden')) { if (k === 'Enter' || k === ' ') G.startGame(); return; }
    if (k === 'h') return G.hint(); if (k === 'j') return G.journal(); if (k === 'Escape') return G.menu();
    G.keys[k] = true; if (G.scene && G.scene.key && !G.busy()) G.scene.key(k);
  });
  addEventListener('keyup', e => { G.keys[e.key.length === 1 ? e.key.toLowerCase() : e.key] = false; });
  addEventListener('blur', () => { G.keys = {}; drop(); });

  $('bBag').onclick = () => { if (!G.busy()) G.tray($('tray').classList.contains('hidden')); };
  $('bHint').onclick = () => { if (!G.busy()) G.hint(); };
  $('bNotes').onclick = () => { if (!G.busy()) G.journal(); };
  $('bMenu').onclick = () => { if (!G.busy()) G.menu(); };
  $('bSwing').addEventListener('pointerdown', e => { e.preventDefault(); if (G.scene && G.scene.key && !G.busy()) G.scene.key(' '); });

  /* ---------- journal and menu (engine/fun.js and the content files add their own parts) ---------- */
  G.journal = function () {
    const words = G.S.words.map(id => { const it = G.ITEMS[id]; return it ? `<div class="word"><div class="ic">${G.itemIcon(id, 24)}</div><div><b>${it.word}</b> · ${it.def}<br><span class="muted">${it.name}</span></div></div>` : ''; }).join('')
      || '<p class="muted">Items you find carry the words of the era. None yet.</p>';
    const pages = G.S.journal.map(p => `<h3>📄 ${p.title}</h3>${p.html}`).join('') || '<p class="muted">Finish a storyteller’s flashback to add a page.</p>';
    const notes = G.S.notes.map(n => `<li>${n}</li>`).join('') || '<li class="muted">Nothing yet.</li>';
    G.panel(`<h2>📓 Davis’s journal</h2><h3>Words of the era</h3>${words}${pages}<h3>Notes</h3><ul>${notes}</ul>`, [{ text: 'Export my work', fn: () => G.exportWork() }, { text: 'Close', alt: true }]);
  };
  G.menu = function () {
    G.panel(`<h2>☰ Menu</h2>${G.howTo()}`,
      [{ text: 'Close', cls: 'wide' },
        { text: G.S.largeText ? 'Standard text' : 'Larger text', cls: 'plain', fn: () => { G.S.largeText = !G.S.largeText; G.applySettings(); G.save(); } },
        { text: G.S.music ? 'Sound off' : 'Sound on', cls: 'plain', fn: () => { WW.music.toggle(); } },
        { text: 'Export my work', cls: 'plain', fn: () => G.exportWork() },
        { text: 'Start over', cls: 'plain', fn: () => G.panel('<h2>Start over?</h2><p>This clears everything saved in this browser.</p>', [{ text: 'Yes, start over', fn: G.reset }, { text: 'No', alt: true }]) }]);
  };

  /* ---------- frame loop ---------- */
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; G.t += dt;
    if (!G.scene) return;
    if (kind() !== lastKind) G.layout();
    if (!G.busy() || G.cut) G.scene.update(dt);
    if ($('flash').classList.contains('hidden') || waiting) { // nothing to draw behind a story
      c.setTransform(G.Q, 0, 0, G.Q, 0, 0); c.fillStyle = '#14100c'; c.fillRect(0, 0, G.VW + 1, G.VH + 1);
      if (G.scene.offset) c.translate(-G.scene.offset[0], -G.scene.offset[1]); // the world map slides under the finger
      G.scene.draw(c);
    }
    checkCurtain(); if (G.controls) G.controls();
  }
  G.run = () => requestAnimationFrame(frame);
})();

;
/* ===== pictures that exist ===== */
window.G.HAVE = new Set(["art-b_flag.webp","art-b_grimm.webp","art-b_rivet.webp","art-b_stamp.webp","art-b_ticket.webp","art-c_letter.webp","art-c_quota.webp","art-c_rubber.webp","art-c_slate.webp","art-c_stamp.webp","art-d_clothmark.webp","art-d_indigo.webp","art-d_report.webp","art-d_rupee.webp","art-d_timetable.webp","art-g_horn.webp","art-g_kente.webp","art-g_pod.webp","art-g_share.webp","art-g_weight.webp","art-m_baletag.webp","art-m_bobbin.webp","art-m_cholera.webp","art-m_handbill.webp","art-m_tenhours.webp","art-t_label.webp","art-t_seal.webp","art-t_strap.webp","art-t_ticket.webp","art-t_token.webp","bazaar-1.webp","bazaar-2.webp","bazaar-3.webp","boat-1.webp","boat-2.webp","boat-3.webp","borsig-1.webp","borsig-2.webp","castle-1.webp","castle-2.webp","castle-3.webp","coin-berlin.webp","coin-congo.webp","coin-delhi.webp","coin-goldcoast.webp","coin-manchester.webp","cs-arrive-berlin-1.webp","cs-arrive-berlin-2-fg.webp","cs-arrive-berlin-2.webp","cs-arrive-canton-1.webp","cs-arrive-congo-1.webp","cs-arrive-congo-2-fg.webp","cs-arrive-congo-2.webp","cs-arrive-delhi-1.webp","cs-arrive-delhi-2-fg.webp","cs-arrive-delhi-2.webp","cs-arrive-goldcoast-1.webp","cs-arrive-goldcoast-2-fg.webp","cs-arrive-goldcoast-2.webp","cs-arrive-manchester-1.webp","cs-arrive-manchester-2-fg.webp","cs-arrive-manchester-2.webp","cs-arrive-tea-1.webp","cs-arrive-tea-2-fg.webp","cs-arrive-tea-2.webp","cs-canton-1842.webp","cs-elias-party.webp","cs-end-1.webp","cs-end-2.webp","cs-finale-hoodie.webp","cs-quiet.webp","cs-return-berlin.webp","cs-return-congo.webp","cs-return-delhi.webp","cs-return-goldcoast.webp","cs-return-tea.webp","cs-return.webp","cs-terr-base.webp","cs-terr-gift.webp","cs-terr-wake-1.webp","cs-terr-wake-2.webp","cs-terr-wake-3.webp","cs-terr-wake-4.webp","cs-travel.webp","cs-war-letter.webp","cs-war-rain.webp","cs-war-ships.webp","face-ama.webp","face-annie.webp","face-bangura.webp","face-bargeman.webp","face-bell.webp","face-chai.webp","face-chartist.webp","face-classmate.webp","face-clerk.webp","face-davis-brave.webp","face-davis-laugh.webp","face-davis-sad.webp","face-davis-surprised.webp","face-davis-thinking.webp","face-davis-worried.webp","face-davis.webp","face-dawa.webp","face-efua.webp","face-elias-hair.webp","face-elias.webp","face-ellis.webp","face-engineer.webp","face-esi.webp","face-greta.webp","face-guard.webp","face-hammond.webp","face-hana10.webp","face-hana23.webp","face-hana32.webp","face-ho.webp","face-jan.webp","face-kamala.webp","face-kenji.webp","face-kid.webp","face-kofi.webp","face-kwame.webp","face-lan.webp","face-leung.webp","face-lindner.webp","face-lukeni.webp","face-martha.webp","face-mbemba.webp","face-merchant.webp","face-mira.webp","face-newsboy.webp","face-nsimba.webp","face-nzuzi.webp","face-overseer.webp","face-paul.webp","face-peddler.webp","face-pema.webp","face-pickpocket.webp","face-pun.webp","face-quayson.webp","face-ram.webp","face-raman.webp","face-reed.webp","face-sato-old.webp","face-sato.webp","face-tamang.webp","face-teacher.webp","face-terrarium.webp","face-timekeeper.webp","face-trader.webp","face-vanacker.webp","face-weaver.webp","face-youssef.webp","fb-ama-1.webp","fb-ama-2.webp","fb-ama-3.webp","fb-ama-4.webp","fb-ama-5.webp","fb-lindner-1.webp","fb-lindner-2.webp","fb-lindner-3.webp","fb-lindner-4.webp","fb-lindner-5.webp","fb-martha-1.webp","fb-martha-2.webp","fb-martha-3.webp","fb-martha-4.webp","fb-martha-5.webp","fb-mira-1.webp","fb-mira-2.webp","fb-mira-3.webp","fb-mira-4.webp","fb-mira-5.webp","fb-nsimba-1.webp","fb-nsimba-2.webp","fb-nsimba-3.webp","fb-nsimba-4.webp","fb-nsimba-5.webp","fb-room-barge.webp","fb-room-chapel.webp","fb-room-coal.webp","fb-room-engine-house.webp","fb-room-gatehouse.webp","fb-room-home-east.webp","fb-room-home-middle.webp","fb-room-home-west.webp","fb-room-office.webp","fb-room-railway.webp","fb-room-spinning-room.webp","fb-weaver-1.webp","fb-weaver-2.webp","fb-weaver-3.webp","fb-weaver-4.webp","fb-weaver-5.webp","hud-artifact.webp","hud-coin.webp","hud-heart-empty.webp","hud-heart-full.webp","hud-heart-half.webp","humen-1.webp","humen-2.webp","item-advert.webp","item-atlas.webp","item-ball.webp","item-berlin_roll.webp","item-bread.webp","item-button.webp","item-canalshare.webp","item-catalog.webp","item-chana.webp","item-chart.webp","item-cloth.webp","item-co_cassava.webp","item-cocoa.webp","item-cotton.webp","item-delhi_roti.webp","item-drawing.webp","item-elias_pizza.webp","item-extra.webp","item-gc_plantain.webp","item-goldweight.webp","item-ledger.webp","item-notebook.webp","item-oilcan.webp","item-pail.webp","item-pie.webp","item-quinine.webp","item-rupee.webp","item-satohat.webp","item-slip.webp","item-tea.webp","item-tea_rice.webp","item-telegram.webp","item-ticket.webp","item-weight.webp","item-zollmap.webp","map-berlin-evening.webp","map-berlin.webp","map-canton-evening.webp","map-canton.webp","map-congo-evening.webp","map-congo.webp","map-delhi-evening.webp","map-delhi.webp","map-goldcoast-evening.webp","map-goldcoast.webp","map-hub-classroom.webp","map-manchester-evening.webp","map-manchester.webp","map-teahills-evening.webp","map-teahills.webp","mill-1.webp","mill-2.webp","mill-3.webp","node-alex.webp","node-berlin.webp","node-canton.webp","node-congo.webp","node-delhi.webp","node-goldcoast.webp","node-locked.webp","node-manchester.webp","node-portsaid.webp","node-tea.webp","node-tokyo.webp","puzzle-1.webp","puzzle-2.webp","puzzle-3.webp","puzzle-4.webp","puzzle-5.webp","room-england-barge.webp","room-england-chapel.webp","room-england-coal.webp","room-england-home.webp","room-england-office.webp","room-england-railway.webp","sign-exit.webp","sign-room-story.webp","spr-ama.webp","spr-annie-side.webp","spr-bangura-side.webp","spr-bangura-steer-frames.webp","spr-bargeman.webp","spr-chai-serve-frames.webp","spr-chai.webp","spr-chartist.webp","spr-classmate.webp","spr-clerk-side.webp","spr-congo-mbemba.webp","spr-congo-nzuzi.webp","spr-crab-frames.webp","spr-crab.webp","spr-croc-frames.webp","spr-croc.webp","spr-davis-down-walk.webp","spr-davis-down.webp","spr-davis-left-walk.webp","spr-davis-left.webp","spr-davis-right-walk.webp","spr-davis-right.webp","spr-davis-side-walk.webp","spr-davis-side.webp","spr-davis-up-walk.webp","spr-davis-up.webp","spr-dawa.webp","spr-delhi-kamala.webp","spr-delhi-ram.webp","spr-elias-canvas.webp","spr-elias-hair.webp","spr-elias-painting-hair.webp","spr-elias-painting.webp","spr-elias.webp","spr-ellis.webp","spr-esi.webp","spr-goldcoast-efua.webp","spr-goldcoast-kwame.webp","spr-greta.webp","spr-guard.webp","spr-hammond-side.webp","spr-ho-side.webp","spr-hornbill-frames.webp","spr-hughes-side.webp","spr-jan.webp","spr-kid.webp","spr-kofi.webp","spr-lan-side.webp","spr-lan.webp","spr-leech-frames.webp","spr-leech.webp","spr-leung-side.webp","spr-leung.webp","spr-lime.webp","spr-lindner.webp","spr-lukeni.webp","spr-marcher-1.webp","spr-marcher-2.webp","spr-marcher-3.webp","spr-martha.webp","spr-merchant.webp","spr-mira-top.webp","spr-mira.webp","spr-monkey-fed.webp","spr-monkey-frames.webp","spr-monkey-side.webp","spr-monkey.webp","spr-mosquito-frames.webp","spr-mosquito.webp","spr-newsboy.webp","spr-nsimba.webp","spr-overseer-side.webp","spr-paul-side.webp","spr-peddler.webp","spr-pickpocket.webp","spr-pike-side.webp","spr-pun.webp","spr-quayson-read-frames.webp","spr-quayson-side.webp","spr-raman.webp","spr-rat-frames.webp","spr-rat.webp","spr-reed.webp","spr-room-bargewoman.webp","spr-room-clerk.webp","spr-room-coalheaver.webp","spr-room-mother.webp","spr-room-organizer.webp","spr-room-porter.webp","spr-room-teacher.webp","spr-room-weaver.webp","spr-salt.webp","spr-soot-frames.webp","spr-soot.webp","spr-tea-pema.webp","spr-tea-tamang.webp","spr-teacher-explain-frames.webp","spr-teacher.webp","spr-terrarium.webp","spr-trader.webp","spr-vanacker.webp","spr-weaver.webp","tea-station.webp","terr-plant-berlin.webp","terr-plant-congo.webp","terr-plant-delhi.webp","terr-plant-goldcoast.webp","terr-plant-manchester.webp","terr-plant-tea.webp","worldmap-unit4.webp"]);
;
/* ===== engine/ui-layout.js ===== */
/* DOM-independent tooltip geometry, in the game's unscaled scene coordinates. */
(function () {
  function tooltipBox(x,y,width,height,sceneWidth,sceneHeight) {
    const inset=8;
    return {
      left:Math.max(inset,Math.min(x+14,sceneWidth-width-inset)),
      top:Math.max(inset,Math.min(y-height-8,sceneHeight-height-inset))
    };
  }
  if(typeof module==='object'&&module.exports)module.exports=tooltipBox;
  else window.G.tooltipBox=tooltipBox;
})();

;
/* ===== engine/user-text.js ===== */
/* Keep authored student writing unchanged when UI/export labels are translated. */
(function(root){
 function workExport(game,raw,pending,translate){
  return game.exportSegments ? game.exportSegments(pending).map(s=>s.user?s.text:translate(s.text)).join('\n') : translate(raw(pending));
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={workExport};
 if(root.G)root.G.workExport=(raw,pending,translate)=>workExport(root.G,raw,pending,translate);
})(typeof window!=='undefined'?window:globalThis);

;
/* ===== engine/music.js ===== */
/* Copied unchanged from the Worldwalker engine (engine/music.js). The game sets up window.WW = { ac, save:{music}, store } before this file loads. */
/* WORLDWALKER engine · music: retro chip songs made in code (no sound files)
   One song for each realm, a song for the Grump trial and a short win jingle.
   A song is a few channels of notes. Each word is one step (an eighth note):
   'E5' plays a note, '-' holds the note before it, '.' is quiet, '|' is only a bar line for reading.
   Drum words: k kick, s snare, h hi-hat, c clave; they can be joined, like 'kh'. Each channel loops on its own length. */
(function () {
  const SONGS = {
    // 1 Mapmaker's Valley: cheerful march in C major
    realm1: {
      bpm: 112, lead: 'square',
      melody: `E5 - G5 - C6 - B5 A5 | G5 - - - E5 - . . | F5 - A5 - D6 - C6 B5 | C6 - - - . . G5 - |
               A5 - G5 - F5 - E5 F5 | G5 - E5 - C5 - . . | D5 - E5 - F5 - A5 G5 | C5 - - - . . . .`,
      bass: `C3 . G3 . C3 . G3 . | C3 . G3 . E3 . G3 . | F3 . C4 . F3 . C4 . | G3 . D4 . G3 . B3 . |
             F3 . C4 . F3 . A3 . | C3 . G3 . E3 . C3 . | D3 . A3 . G3 . B3 . | C3 . G3 . C3 . . .`,
      drums: 'k . h . s . h . | k . h k s . h h'
    },
    // 2 The Americas: flute tune over a clave rhythm, G major
    realm2: {
      bpm: 124, lead: 'tri',
      melody: `G5 . B5 D6 - B5 . G5 | A5 - - . F#5 . D5 . | E5 . G5 B5 - A5 . G5 | F#5 - - - . . D5 . |
               G5 . B5 D6 - E6 . D6 | C6 - B5 . A5 . G5 . | A5 . B5 C6 - B5 . A5 | G5 - - - . . . .`,
      bass: `G2 . . G3 . . D3 . | D3 . . D3 . . A2 . | E3 . . E3 . . B2 . | D3 . . D3 . . F#3 . |
             G2 . . G3 . . D3 . | C3 . . C3 . . G2 . | D3 . . D3 . . F#3 . | G2 . . D3 . . G2 .`,
      drums: 'kc . h c s h c h | k . c h sc . h .'
    },
    // 3 Europe, Russia & Central Asia: a waltz in D minor (6 steps a bar)
    realm3: {
      bpm: 150, lead: 'square',
      melody: `D5 - - - F5 - | A5 - - - G5 F5 | E5 - - - G5 - | A5 - - - - - |
               Bb5 - - - A5 G5 | F5 - - - E5 D5 | C#5 - - - E5 - | D5 - - - - -`,
      bass: `D3 - A3 - A3 - | D3 - A3 - A3 - | A2 - E3 - E3 - | D3 - F3 - A3 - |
             Bb2 - F3 - F3 - | D3 - A3 - A3 - | A2 - E3 - G3 - | D3 - A3 - D3 -`,
      drums: 'k . h . h .'
    },
    // 4 Sub-Saharan Africa: marimba-like pentatonic over busy drums
    realm4: {
      bpm: 116, lead: 'marimba',
      melody: `A4 C5 E5 . D5 C5 A4 . | G4 . A4 C5 . A4 G4 . | A4 C5 E5 . G5 E5 D5 . | E5 . D5 C5 . A4 . . |
               C5 D5 E5 . E5 G5 E5 . | D5 . C5 D5 . E5 . . | A5 G5 E5 . D5 C5 D5 . | A4 . . . E4 G4 A4 .`,
      bass: 'A2 . . A2 . . E3 . | G2 . . G2 . . D3 . | A2 . . A2 . . E3 . | C3 . . C3 . . G2 .',
      drums: 'kh h sh h k kh sh h'
    },
    // 5 North Africa & Southwest Asia: a slow tune on a drone, with a raised third (D E♭ F# G A B♭ C)
    realm5: {
      bpm: 96, lead: 'square',
      melody: `D5 - Eb5 F#5 G5 - F#5 Eb5 | D5 - - - . . A4 - | Bb4 - A4 G4 A4 - Bb4 C5 | D5 - - - . . . . |
               G5 - F#5 G5 A5 - G5 F#5 | Eb5 - F#5 - D5 - . . | C5 - Bb4 A4 Bb4 - A4 G4 | F#4 G4 A4 - D4 - - .`,
      bass: 'D3 - - - A2 - - - | D3 - - - D3 - A2 -',
      drums: 'k . h k s . h .'
    },
    // 6 South & Southeast Asia: plucked strings over a drone
    realm6: {
      bpm: 100, lead: 'sitar',
      melody: `D5 E5 F#5 - A5 - F#5 E5 | D5 - - . B4 - A4 . | D5 F#5 A5 - B5 A5 F#5 A5 | E5 - - - . . . . |
               A5 B5 D6 - B5 A5 F#5 - | A5 - F#5 E5 D5 - . . | E5 F#5 A5 - F#5 E5 D5 B4 | D5 - - - . . . .`,
      bass: 'D3 - A3 - D4 - A3 -',
      drums: 'k . h k s h . h'
    },
    // 7 East Asia: gentle five-note tune, like a plucked koto
    realm7: {
      bpm: 92, lead: 'pluck',
      melody: `E5 . D5 . B4 - A4 . | B4 - D5 - E5 - - . | G5 . E5 . D5 - B4 . | D5 - - - - . . . |
               E5 . G5 . A5 - G5 E5 | D5 - E5 - B4 - - . | A4 . B4 . D5 - E5 D5 | B4 - A4 - G4 - - .`,
      bass: 'G2 - D3 - G3 - D3 - | E2 - B2 - E3 - B2 -',
      drums: 'k . . . h . . . | k . h . h . . .'
    },
    // 8 Australia, the Pacific & the World: bright island song in F major
    realm8: {
      bpm: 128, lead: 'tri',
      melody: `C5 - F5 - A5 - G5 F5 | G5 - - - . . C5 - | D5 - G5 - Bb5 - A5 G5 | A5 - - - . . F5 G5 |
               A5 - C6 - A5 - F5 - | G5 - Bb5 - G5 - E5 - | F5 - A5 - G5 - E5 - | F5 - - - . . . .`,
      bass: `F2 . C3 . F3 . C3 . | F2 . C3 . A2 . C3 . | G2 . D3 . G3 . D3 . | C3 . G2 . C3 . E3 . |
             F2 . C3 . F3 . C3 . | C3 . G2 . C3 . G2 . | Bb2 . F3 . C3 . G2 . | F2 . C3 . F2 . . .`,
      drums: 'k h s h k k s h'
    },
    // the Grump trial: fast and tense, A minor
    boss: {
      bpm: 150, lead: 'square',
      melody: `A5 . A5 C6 B5 . G#5 . | A5 . E5 . . . . . | F5 . F5 A5 G5 . E5 . | D5 . E5 . . . . . |
               A5 . A5 C6 B5 . G#5 . | A5 . E6 . D6 . C6 . | B5 . C6 . B5 . A5 . | G#5 - - - E5 - - -`,
      bass: `A2 A3 A2 A3 A2 A3 A2 A3 | A2 A3 A2 A3 A2 A3 A2 A3 | F2 F3 F2 F3 F2 F3 F2 F3 | D2 D3 D2 D3 D2 D3 D2 D3 |
             A2 A3 A2 A3 A2 A3 A2 A3 | F2 F3 F2 F3 F2 F3 F2 F3 | E2 E3 E2 E3 E2 E3 E2 E3 | E2 E3 E2 E3 E2 E3 E2 E3`,
      drums: 'k h s h k k s h'
    },
    // Manchester 1842: a Lancashire jig on fiddle over a steady bass and soft chords (6 steps a bar)
    manchester: {
      bpm: 150, lead: 'fiddle', bassType: 'tri',
      melody: `D5 - E5 F5 - G5 | A5 - - G5 F5 E5 | D5 - E5 F5 - D5 | C5 - - A4 - - |
               D5 - E5 F5 - G5 | A5 - C6 B5 - A5 | G5 - E5 C5 - E5 | D5 - - - - . |
               A5 - A5 C6 - A5 | G5 - E5 C5 - - | F5 - F5 A5 - F5 | E5 - C5 A4 - - |
               D5 - E5 F5 - A5 | G5 - E5 C5 - E5 | D5 - C5 A4 - C5 | D5 - - - - .`,
      bass: `D3 - - A2 - - | D3 - - A2 - - | D3 - - A2 - - | C3 - - G2 - - |
             D3 - - A2 - - | F3 - - C3 - - | C3 - - G2 - - | D3 - - A2 - - |
             F3 - - C3 - - | C3 - - G2 - - | F3 - - C3 - - | A2 - - E3 - - |
             D3 - - A2 - - | C3 - - G2 - - | A2 - - E3 - - | D3 - - A2 - -`,
      pad: `D4+F4+A4 - - - - - | - - - - - - | D4+F4+A4 - - - - - | C4+E4+G4 - - - - - |
            D4+F4+A4 - - - - - | F4+A4+C5 - - - - - | C4+E4+G4 - - - - - | D4+F4+A4 - - - - - |
            F4+A4+C5 - - - - - | C4+E4+G4 - - - - - | F4+A4+C5 - - - - - | A3+C#4+E4 - - - - - |
            D4+F4+A4 - - - - - | C4+E4+G4 - - - - - | A3+C#4+E4 - - - - - | D4+F4+A4 - - - - -`,
      drums: 'k . h s . h'
    },
    // inside Hartley's mill: a minor fiddle tune over a clanking machine beat
    mill: {
      bpm: 132, lead: 'fiddle', bassType: 'tri',
      melody: `A4 . . C5 B4 . A4 . | E5 - - - D5 . C5 . | B4 . . D5 C5 . B4 . | A4 - - - . . . . |
               A4 . . C5 B4 . A4 . | F5 - - - E5 . D5 . | C5 . B4 . A4 . G#4 . | A4 - - - . . . .`,
      bass: `A2 . A2 . E2 . A2 . | A2 . A2 . E2 . A2 . | G2 . G2 . D2 . G2 . | A2 . A2 . E2 . A2 . |
             A2 . A2 . E2 . A2 . | F2 . F2 . C3 . F2 . | E2 . E2 . B2 . E2 . | A2 . A2 . E2 . A2 .`,
      pad: `A3+C4+E4 - - - - - - - | - - - - - - - - | G3+B3+D4 - - - - - - - | A3+C4+E4 - - - - - - - |
            A3+C4+E4 - - - - - - - | F3+A3+C4 - - - - - - - | E3+G#3+B3 - - - - - - - | A3+C4+E4 - - - - - - -`,
      drums: 'k m h m s m h m'
    },
    // every storyteller's flashback: soft piano over warm strings
    flashback: {
      bpm: 76, lead: 'piano', bassType: 'piano', gain: 1.9,
      melody: `E5 . G5 . C6 - B5 . | A5 - - - G5 - - . | F5 . A5 . C6 - B5 . | G5 - - - - - . . |
               E5 . G5 . A5 - G5 . | F5 - E5 . D5 - - . | C5 . E5 . D5 - B4 . | C5 - - - - - . .`,
      bass: `C3 . G3 . E3 . G3 . | F2 . C3 . A3 . C3 . | D3 . A3 . F3 . A3 . | G2 . D3 . G3 . B3 . |
             A2 . E3 . A3 . E3 . | F2 . C3 . F3 . A3 . | G2 . D3 . G3 . D3 . | C3 . G3 . C4 . . .`,
      pad: `C4+E4+G4 - - - - - - - | F3+A3+C4 - - - - - - - | D4+F4+A4 - - - - - - - | G3+B3+D4 - - - - - - - |
            A3+C4+E4 - - - - - - - | F3+A3+C4 - - - - - - - | G3+B3+D4 - - - - - - - | C4+E4+G4 - - - - - - -`,
      drums: ''
    },
    // the terrarium scenes: a glass music box on the Dispatches chime (C E G C), slow and a little strange
    terrarium: {
      bpm: 66, lead: 'tri', bassType: 'piano', gain: 1.6,
      melody: `C6 . G5 . E5 . G5 . | C6 - - - B5 . G5 . | A5 . E5 . C5 . E5 . | A5 - - - G5 - - . |
               F5 . A5 . C6 . A5 . | G5 . E5 . C5 - - . | D5 . G5 . B5 . D6 . | C6 - - - - - . .`,
      bass: `C3 - - - - - - - | E2 - - - - - - - | A2 - - - - - - - | E3 - - - - - - - |
             F2 - - - - - - - | C3 - - - - - - - | G2 - - - - - - - | C3 - - - - - - -`,
      pad: `C4+E4+G4 - - - - - - - | E3+G#3+B3 - - - - - - - | A3+C4+E4 - - - - - - - | E4+G4+B4 - - - - - - - |
            F3+A3+C4 - - - - - - - | C4+E4+G4 - - - - - - - | G3+B3+D4 - - - - - - - | C4+E4+G4 - - - - - - -`,
      drums: ''
    },
    // a place is finished (plays once)
    fanfare: {
      bpm: 140, lead: 'fiddle', once: true,
      melody: 'G4 B4 D5 G5 - - D5 G5 | B5 - - - - - - .',
      bass: 'G2 . D3 . G3 - - . | G2 - - - - - - .',
      pad: 'G3+B3+D4 - - - - - - - | G3+B3+D4+G4 - - - - - - -',
      drums: 'k . . . s . . . | k . s . k s k .'
    },
    // the page is won (plays once)
    win: {
      bpm: 170, lead: 'square', once: true,
      melody: 'C5 E5 G5 C6 - - G5 C6 - - - - - - - .',
      bass: 'C3 . G3 . C4 - - . G3 . C3 - - - - .',
      drums: 'k . . . s . . . k . s . k s k .'
    }
  };

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function freq(tok) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(tok); if (!m) return 0;
    const n = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12;
    return 440 * Math.pow(2, (n - 69) / 12);
  }
  const parse = s => (s || '').split(/\s+/).filter(w => w && w !== '|');
  for (const k in SONGS) { const s = SONGS[k]; s.ch = { melody: parse(s.melody), bass: parse(s.bass), drums: parse(s.drums), pad: parse(s.pad) }; s.len = Math.max(s.ch.melody.length, s.ch.bass.length, s.ch.drums.length, s.ch.pad.length); }

  let ac = null, out = null, wet = null, noise = null, danger = 0, dangerWant = 0, vol = 1, song = null, songName = '', step = 0, nextT = 0, timer = null;

  function setup() {
    ac = WW.ac; if (!ac || out) return !!ac;
    // music bus: voices -> out (volume) -> soft compressor -> speakers, with a send to a small hall reverb
    out = ac.createGain(); out.gain.value = 0.9 * vol;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    out.connect(comp); comp.connect(WW.musicOut || ac.destination);
    if (ac.createConvolver) {
      const rv = ac.createConvolver(), len = Math.floor(ac.sampleRate * 2.2), ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      rv.buffer = ir; wet = ac.createGain(); wet.gain.value = 0.28; wet.connect(rv); rv.connect(out);
    }
    noise = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  function env(g, t, peak, dur, hold) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.01);
    if (hold) { g.gain.setValueAtTime(peak * 0.75, t + Math.max(0.02, dur * 0.7)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
    else g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.45));
  }
  function bus(node, pan, send) { // stereo place and a little reverb
    let n = node;
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; }
    n.connect(out); if (wet && send) { const s = ac.createGain(); s.gain.value = send; n.connect(s); s.connect(wet); }
  }
  // warmer instruments made from a few oscillators each
  let songGain = 1;
  function voice(kind, f, t, dur, peak, pan) {
    peak *= songGain;
    const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.connect(g); bus(g, pan, .35);
    const osc = (type, mul, det, amp) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f * mul, t); o.detune.value = det || 0; a.gain.value = amp; o.connect(a); a.connect(lp); o.start(t); o.stop(t + dur + 1.3); return o; };
    if (kind === 'fiddle') {
      lp.frequency.value = 2300; lp.Q.value = 1.2;
      const a = osc('sawtooth', 1, -5, .5), b = osc('sawtooth', 1, 6, .5);
      if (dur > .3) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.6; lg.gain.value = f * .007; l.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency); l.start(t + .18); l.stop(t + dur + .2); }
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .07); g.gain.setValueAtTime(peak * .8, t + Math.max(.08, dur * .8)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .12);
    } else if (kind === 'piano') {
      lp.frequency.value = 3200; osc('triangle', 1, 0, .7); osc('sine', 2, 3, .25); osc('sine', 3, -4, .08);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .008); g.gain.exponentialRampToValueAtTime(peak * .35, t + .35); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(.6, dur) + .9);
    } else if (kind === 'marimba') {
      lp.frequency.value = 4000; osc('sine', 1, 0, .8); osc('sine', 4, 0, .12); osc('triangle', 2, 0, .1);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + .55);
    } else if (kind === 'sitar') {
      lp.frequency.value = 2600; lp.Q.value = 4; const a = osc('sawtooth', 1, 0, .45); osc('square', 2, 8, .08);
      a.frequency.setValueAtTime(f * 1.02, t); a.frequency.exponentialRampToValueAtTime(f, t + .08);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + .006); g.gain.exponentialRampToValueAtTime(peak * .3, t + .25); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, .9) + .3);
    } else { // pad: soft detuned strings
      lp.frequency.value = 1100; osc('sawtooth', 1, -9, .35); osc('sawtooth', 1, 9, .35); osc('triangle', .5, 0, .3);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + Math.min(.6, dur * .4)); g.gain.setValueAtTime(peak, t + dur * .85); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .5);
    }
  }
  function tone(type, f, t, dur, peak, hold, vib, pan) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (vib && dur > 0.35) { // a little wobble on long notes
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.006;
      l.connect(lg); lg.connect(o.frequency); l.start(t + 0.15); l.stop(t + dur);
    }
    env(g, t, peak, dur, hold);
    if (type === 'square') { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; o.connect(lp); lp.connect(g); } else o.connect(g); // softer chip lead
    bus(g, pan, type === 'square' ? .25 : .15); o.start(t); o.stop(t + dur + 0.05);
  }
  function hit(kind, t) {
    if (kind === 'k') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.26, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.16);
    } else if (kind === 'c') {
      tone('square', 2400, t, 0.03, 0.025, false);
    } else if (kind === 'm' || kind === 't' || kind === 'T') { // m: mill clank · t/T: low/high tom (danger drums)
      const o = ac.createOscillator(), g = ac.createGain(), v = kind === 'm' ? .05 : .16 * danger;
      o.type = kind === 'm' ? 'square' : 'sine'; const f0 = kind === 'm' ? 520 : kind === 't' ? 110 : 165;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * (kind === 'm' ? .8 : .55), t + .12);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'm' ? .06 : .22));
      o.connect(g); bus(g, kind === 'm' ? -.3 : .2, .1); o.start(t); o.stop(t + .25);
      if (kind === 'm') { const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g2 = ac.createGain(); src.buffer = noise; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 3; g2.gain.setValueAtTime(.06, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + .05); src.connect(f); f.connect(g2); g2.connect(out); src.start(t, Math.random() * .3); src.stop(t + .07); }
    } else {
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = noise; f.type = 'highpass'; f.frequency.value = kind === 's' ? 1200 : 6500;
      const d = kind === 's' ? 0.12 : 0.035, v = kind === 's' ? 0.07 : 0.03;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.connect(f); f.connect(g); g.connect(out); src.start(t, Math.random() * 0.3); src.stop(t + d + 0.02);
    }
  }
  // how many steps a note lasts: itself plus the '-' words after it
  function length(arr, i) { let n = 1; while (arr[(i + n) % arr.length] === '-' && n < arr.length) n++; return n; }

  function schedule(s, i, t, sd) {
    songGain = s.gain || 1;
    const m = s.ch.melody, b = s.ch.bass, d = s.ch.drums;
    if (m.length && (!s.once || i < m.length)) {
      const w = m[i % m.length], f = freq(w);
      if (f) {
        const dur = length(m, i % m.length) * sd;
        if (s.lead === 'pluck') { tone('triangle', f, t, dur, 0.13, false, false, .15); tone('square', f * 2, t, Math.min(dur, 0.12), 0.012, false, false, .15); }
        else if (s.lead === 'tri') tone('triangle', f, t, dur * 0.95, 0.12, true, true, .15);
        else if (s.lead === 'fiddle') voice('fiddle', f, t, dur * .95, .055, .15);
        else if (s.lead === 'piano') voice('piano', f, t, dur, .11, .1);
        else if (s.lead === 'marimba') voice('marimba', f, t, dur, .16, .15);
        else if (s.lead === 'sitar') voice('sitar', f, t, dur, .07, .15);
        else tone('square', f, t, dur * 0.95, 0.035, true, true, .15);
      }
    }
    if (b.length && (!s.once || i < b.length)) { const w = b[i % b.length], f = freq(w); if (f) { if (s.bassType === 'piano') voice('piano', f, t, length(b, i % b.length) * sd, .07, -.15); else tone('triangle', f, t, length(b, i % b.length) * sd * 0.9, 0.11, true, false, -.1); } }
    const p = s.ch.pad; if (p.length && (!s.once || i < p.length)) { const w = p[i % p.length]; if (w !== '.' && w !== '-') w.split('+').map(freq).filter(Boolean).forEach((f, j) => voice('pad', f, t, length(p, i % p.length) * sd, .018, j % 2 ? .35 : -.35)); }
    if (d.length && (!s.once || i < d.length)) { const w = d[i % d.length]; if (w !== '.' && w !== '-') for (const k of w) hit(k, t); }
    if (danger > .05 && !s.once) { if (i % 4 === 0) hit('t', t); if (i % 8 === 6 || i % 8 === 7) hit('T', t); }
  }
  function tick() {
    if (!song || !ac) return;
    const sd = 60 / song.bpm / 2;
    danger += (dangerWant - danger) * .08;
    while (nextT < ac.currentTime + 0.15) {
      if (song.once && step >= song.len) { const after = song.after; stop(); if (after) play(after); return; }
      schedule(song, step, nextT, sd);
      nextT += sd; step++;
    }
  }
  function stop() { if (timer) clearInterval(timer); timer = null; song = null; songName = ''; }
  function start() {
    if (!WW.save.music || !wanted || !setup()) return;
    if (ac.state === 'suspended') ac.resume();
    song = Object.assign({}, SONGS[wanted]); songName = wanted; step = 0; nextT = ac.currentTime + 0.08;
    if (song.once) song.after = wantedAfter;
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 30); tick();
  }
  let wanted = '', wantedAfter = '';
  // play a song by name ('realm4', 'boss', 'win'); 'then' = the song to go back to after a one-time jingle
  function play(name, then) {
    wanted = name; wantedAfter = then || '';
    if (songName === name && timer) return;
    stop(); start();
  }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });

  WW.music = {
    SONGS, play,
    stop() { wanted = ''; stop(); },
    wake() { if (wanted && !timer) start(); },          // call after the first tap/click, when sound is allowed
    toggle() { WW.save.music = !WW.save.music; WW.store(); if (WW.save.music) start(); else stop(); },
    get playing() { return songName; },
    get requested() { return wanted; }, // Also available while muted or before audio wakes.
    setVolume(v) { vol = v; if (out) out.gain.value = 0.9 * v; },   // 0..1 from the menu mixer
    duck(on) { if (out && ac) out.gain.setTargetAtTime(0.9 * vol * (on ? .35 : 1), ac.currentTime, .2); }, // quieter while Read aloud speaks
    danger(on) { dangerWant = on ? 1 : 0; },                         // drums fade in while a pest chases Davis
    // for tests/music.js: write a whole song into an OfflineAudioContext
    renderInto(ctx, name, loops = 1) {
      const keep = [ac, out, noise, wet]; ac = ctx; out = null; wet = null; WW.ac = ctx; setup();
      const s = SONGS[name], sd = 60 / s.bpm / 2;
      for (let i = 0; i < s.len * loops; i++) schedule(s, i, 0.05 + i * sd, sd);
      [ac, out, noise, wet] = keep; WW.ac = ac;
    }
  };
})();

;
/* ===== content/asset-bounds.js ===== */
/* Generated by tools/prepare-assets.js; works without a server. */
G.ASSET_BOUNDS = {"spr-davis-down.png":{"width":192,"height":192,"trim":{"x":55,"y":12,"w":81,"h":173}},"spr-davis-up.png":{"width":192,"height":192,"trim":{"x":57,"y":1,"w":77,"h":191}},"spr-davis-left.png":{"width":192,"height":192,"trim":{"x":58,"y":4,"w":77,"h":188}},"spr-davis-right.png":{"width":192,"height":192,"trim":{"x":57,"y":1,"w":75,"h":191}},"spr-teacher.png":{"width":192,"height":192,"trim":{"x":55,"y":0,"w":78,"h":192}},"spr-classmate.png":{"width":192,"height":192,"trim":{"x":51,"y":0,"w":84,"h":192}},"spr-terrarium.png":{"width":192,"height":192,"trim":{"x":42,"y":35,"w":108,"h":157}},"spr-weaver.png":{"width":192,"height":192,"trim":{"x":48,"y":0,"w":91,"h":192}},"spr-kid.png":{"width":192,"height":192,"trim":{"x":49,"y":1,"w":131,"h":191}},"spr-guard.png":{"width":192,"height":192,"trim":{"x":52,"y":1,"w":87,"h":191}},"spr-soot.png":{"width":192,"height":192,"trim":{"x":23,"y":11,"w":148,"h":165}},"spr-monkey.png":{"width":192,"height":192,"trim":{"x":12,"y":1,"w":169,"h":191}},"spr-davis-side.png":{"width":341,"height":512,"trim":{"x":96,"y":12,"w":126,"h":500}},"spr-chai.png":{"width":341,"height":512,"trim":{"x":54,"y":3,"w":212,"h":509}},"spr-trader.png":{"width":341,"height":512,"trim":{"x":81,"y":1,"w":165,"h":511}},"spr-merchant.png":{"width":341,"height":512,"trim":{"x":57,"y":1,"w":185,"h":511}},"spr-monkey-side.png":{"width":512,"height":512,"trim":{"x":33,"y":2,"w":374,"h":507}},"item-chana.png":{"width":128,"height":128,"trim":{"x":24,"y":6,"w":80,"h":117}},"item-weight.png":{"width":128,"height":128,"trim":{"x":23,"y":9,"w":82,"h":112}},"item-rupee.png":{"width":128,"height":128,"trim":{"x":5,"y":4,"w":118,"h":120}},"item-cloth.png":{"width":128,"height":128,"trim":{"x":3,"y":20,"w":122,"h":93}},"item-ticket.png":{"width":128,"height":128,"trim":{"x":5,"y":25,"w":119,"h":80}},"spr-davis-down-walk.png":{"width":576,"height":192,"frames":4,"cell":{"x":36,"y":10,"w":73,"h":164}},"spr-davis-up-walk.png":{"width":576,"height":192,"frames":4,"cell":{"x":38,"y":7,"w":70,"h":172}},"spr-davis-left-walk.png":{"width":576,"height":192,"frames":4,"cell":{"x":36,"y":8,"w":78,"h":174}},"spr-davis-right-walk.png":{"width":576,"height":192,"frames":4,"cell":{"x":36,"y":6,"w":76,"h":169}},"spr-soot-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":15,"y":10,"w":159,"h":174}},"spr-monkey-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":19,"y":6,"w":160,"h":180}},"spr-monkey-fed.png":{"width":512,"height":512,"trim":{"x":31,"y":1,"w":405,"h":510}},"spr-raman.png":{"width":341,"height":512,"trim":{"x":110,"y":3,"w":110,"h":504}},"spr-mira.png":{"width":341,"height":512,"trim":{"x":80,"y":3,"w":153,"h":508}},"item-tea.png":{"width":128,"height":128,"trim":{"x":16,"y":9,"w":95,"h":110}},"spr-martha.png":{"width":192,"height":192,"trim":{"x":57,"y":0,"w":77,"h":192}},"spr-bargeman.png":{"width":192,"height":192,"trim":{"x":44,"y":0,"w":104,"h":192}},"spr-newsboy.png":{"width":192,"height":192,"trim":{"x":52,"y":0,"w":87,"h":192}},"spr-rat.png":{"width":192,"height":192,"trim":{"x":6,"y":14,"w":179,"h":171}},"spr-rat-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":3,"y":28,"w":181,"h":142}},"spr-pike-side.png":{"width":341,"height":512,"trim":{"x":69,"y":1,"w":188,"h":511}},"spr-hughes-side.png":{"width":341,"height":512,"trim":{"x":77,"y":1,"w":163,"h":511}},"spr-annie-side.png":{"width":341,"height":512,"trim":{"x":87,"y":0,"w":165,"h":512}},"spr-overseer-side.png":{"width":341,"height":512,"trim":{"x":93,"y":1,"w":131,"h":511}},"item-pail.png":{"width":128,"height":128,"trim":{"x":20,"y":7,"w":86,"h":114}},"item-cotton.png":{"width":128,"height":128,"trim":{"x":16,"y":8,"w":95,"h":114}},"item-oilcan.png":{"width":128,"height":128,"trim":{"x":8,"y":16,"w":114,"h":98}},"item-slip.png":{"width":128,"height":128,"trim":{"x":13,"y":18,"w":101,"h":93}},"item-drawing.png":{"width":128,"height":128,"trim":{"x":3,"y":13,"w":122,"h":106}},"spr-mira-top.png":{"width":192,"height":192,"trim":{"x":41,"y":1,"w":94,"h":191}},"spr-dawa.png":{"width":192,"height":192,"trim":{"x":44,"y":0,"w":103,"h":192}},"spr-leech.png":{"width":192,"height":192,"trim":{"x":38,"y":11,"w":121,"h":176}},"spr-leech-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":14,"y":6,"w":172,"h":181}},"item-catalog.png":{"width":128,"height":128,"trim":{"x":14,"y":8,"w":99,"h":114}},"spr-ama.png":{"width":192,"height":192,"trim":{"x":57,"y":4,"w":75,"h":186}},"spr-kofi.png":{"width":192,"height":192,"trim":{"x":60,"y":5,"w":73,"h":183}},"spr-esi.png":{"width":192,"height":192,"trim":{"x":60,"y":1,"w":75,"h":189}},"spr-mosquito.png":{"width":192,"height":192,"trim":{"x":7,"y":27,"w":178,"h":139}},"spr-mosquito-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":9,"y":23,"w":174,"h":146}},"spr-crab.png":{"width":192,"height":192,"trim":{"x":15,"y":23,"w":161,"h":151}},"spr-crab-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":15,"y":20,"w":167,"h":154}},"spr-quayson-side.png":{"width":341,"height":512,"trim":{"x":94,"y":1,"w":144,"h":511}},"spr-hammond-side.png":{"width":341,"height":512,"trim":{"x":112,"y":2,"w":111,"h":509}},"item-goldweight.png":{"width":128,"height":128,"trim":{"x":10,"y":14,"w":110,"h":101}},"item-cocoa.png":{"width":128,"height":128,"trim":{"x":11,"y":9,"w":106,"h":110}},"item-quinine.png":{"width":128,"height":128,"trim":{"x":35,"y":8,"w":57,"h":112}},"item-telegram.png":{"width":128,"height":128,"trim":{"x":10,"y":21,"w":108,"h":85}},"item-atlas.png":{"width":128,"height":128,"trim":{"x":12,"y":10,"w":103,"h":109}},"spr-nsimba.png":{"width":192,"height":192,"trim":{"x":56,"y":0,"w":79,"h":191}},"spr-lukeni.png":{"width":192,"height":192,"trim":{"x":65,"y":1,"w":61,"h":189}},"spr-vanacker.png":{"width":192,"height":192,"trim":{"x":56,"y":0,"w":79,"h":191}},"spr-croc.png":{"width":192,"height":192,"trim":{"x":48,"y":67,"w":108,"h":114}},"spr-croc-frames.png":{"width":384,"height":192,"frames":2,"cell":{"x":14,"y":23,"w":162,"h":156}},"spr-bangura-side.png":{"width":341,"height":512,"trim":{"x":38,"y":0,"w":207,"h":512}},"spr-clerk-side.png":{"width":341,"height":512,"trim":{"x":86,"y":2,"w":141,"h":509}},"item-ball.png":{"width":128,"height":128,"trim":{"x":17,"y":15,"w":94,"h":98}},"item-advert.png":{"width":128,"height":128,"trim":{"x":19,"y":3,"w":90,"h":123}},"item-chart.png":{"width":128,"height":128,"trim":{"x":0,"y":20,"w":128,"h":87}},"item-ledger.png":{"width":128,"height":128,"trim":{"x":17,"y":5,"w":93,"h":119}},"item-notebook.png":{"width":128,"height":128,"trim":{"x":16,"y":11,"w":93,"h":108}},"spr-davis-side-walk.png":{"width":1536,"height":512,"frames":4,"cell":{"x":61,"y":31,"w":287,"h":462}},"spr-chai-serve-frames.png":{"width":1536,"height":512,"frames":4,"cell":{"x":19,"y":19,"w":274,"h":490}},"spr-bangura-steer-frames.png":{"width":1536,"height":512,"frames":4,"cell":{"x":98,"y":2,"w":223,"h":507}},"spr-teacher-explain-frames.png":{"width":1152,"height":192,"frames":8,"cell":{"x":39,"y":17,"w":82,"h":173}},"spr-quayson-read-frames.png":{"width":3072,"height":512,"frames":8,"cell":{"x":90,"y":22,"w":191,"h":489}},"spr-chartist.png":{"width":192,"height":192,"trim":{"x":47,"y":0,"w":103,"h":192}},"spr-marcher-1.png":{"width":192,"height":192,"trim":{"x":42,"y":0,"w":97,"h":192}},"spr-marcher-2.png":{"width":192,"height":192,"trim":{"x":43,"y":0,"w":97,"h":192}},"spr-marcher-3.png":{"width":192,"height":192,"trim":{"x":38,"y":0,"w":112,"h":192}},"spr-pickpocket.png":{"width":192,"height":192,"trim":{"x":46,"y":1,"w":93,"h":191}},"spr-ellis.png":{"width":192,"height":192,"trim":{"x":55,"y":0,"w":82,"h":192}},"spr-peddler.png":{"width":192,"height":192,"trim":{"x":5,"y":4,"w":178,"h":188}},"spr-room-teacher.png":{"width":341,"height":512,"trim":{"x":79,"y":0,"w":166,"h":512}},"spr-room-weaver.png":{"width":341,"height":512,"trim":{"x":85,"y":0,"w":161,"h":512}},"spr-room-mother.png":{"width":341,"height":512,"trim":{"x":29,"y":0,"w":247,"h":512}},"spr-room-organizer.png":{"width":341,"height":512,"trim":{"x":85,"y":0,"w":158,"h":512}},"spr-room-clerk.png":{"width":341,"height":512,"trim":{"x":97,"y":2,"w":139,"h":510}},"spr-room-coalheaver.png":{"width":341,"height":512,"trim":{"x":84,"y":0,"w":172,"h":512}},"spr-room-bargewoman.png":{"width":341,"height":512,"trim":{"x":44,"y":0,"w":218,"h":512}},"spr-room-porter.png":{"width":341,"height":512,"trim":{"x":0,"y":0,"w":341,"h":512}},"sign-room-story.png":{"width":1024,"height":512,"trim":{"x":19,"y":5,"w":986,"h":499}},"sign-exit.png":{"width":512,"height":512,"trim":{"x":8,"y":134,"w":495,"h":247}},"hud-heart-full.png":{"width":512,"height":512,"trim":{"x":10,"y":40,"w":491,"h":440}},"hud-heart-half.png":{"width":512,"height":512,"trim":{"x":8,"y":40,"w":495,"h":443}},"hud-heart-empty.png":{"width":512,"height":512,"trim":{"x":19,"y":58,"w":472,"h":432}},"hud-coin.png":{"width":512,"height":512,"trim":{"x":24,"y":28,"w":453,"h":466}},"hud-artifact.png":{"width":512,"height":512,"trim":{"x":58,"y":36,"w":396,"h":451}},"art-m_handbill.png":{"width":128,"height":128,"trim":{"x":14,"y":1,"w":99,"h":126}},"art-m_cholera.png":{"width":128,"height":128,"trim":{"x":9,"y":0,"w":106,"h":127}},"art-m_tenhours.png":{"width":128,"height":128,"trim":{"x":20,"y":15,"w":87,"h":103}},"art-m_baletag.png":{"width":128,"height":128,"trim":{"x":3,"y":12,"w":116,"h":108}},"art-m_bobbin.png":{"width":128,"height":128,"trim":{"x":6,"y":11,"w":116,"h":107}},"item-bread.png":{"width":128,"height":128,"trim":{"x":23,"y":24,"w":82,"h":80}},"item-pie.png":{"width":128,"height":128,"trim":{"x":23,"y":21,"w":80,"h":83}},"terr-plant-manchester.png":{"width":256,"height":256,"trim":{"x":32,"y":9,"w":181,"h":247}},"terr-plant-delhi.png":{"width":256,"height":256,"trim":{"x":46,"y":3,"w":153,"h":253}},"terr-plant-tea.png":{"width":256,"height":256,"trim":{"x":34,"y":2,"w":189,"h":254}},"terr-plant-goldcoast.png":{"width":256,"height":256,"trim":{"x":33,"y":2,"w":189,"h":254}},"terr-plant-congo.png":{"width":256,"height":256,"trim":{"x":56,"y":4,"w":138,"h":252}},"spr-lindner.png":{"width":192,"height":192,"trim":{"x":48,"y":0,"w":94,"h":192}},"spr-jan.png":{"width":192,"height":192,"trim":{"x":57,"y":0,"w":78,"h":192}},"spr-greta.png":{"width":192,"height":192,"trim":{"x":33,"y":0,"w":106,"h":192}},"spr-paul-side.png":{"width":341,"height":512,"trim":{"x":87,"y":4,"w":140,"h":508}},"item-extra.png":{"width":128,"height":128,"trim":{"x":3,"y":17,"w":122,"h":95}},"item-zollmap.png":{"width":128,"height":128,"trim":{"x":6,"y":9,"w":117,"h":112}},"terr-plant-berlin.png":{"width":256,"height":256,"trim":{"x":44,"y":4,"w":157,"h":250}},"cs-arrive-manchester-2-fg.png":{"width":960,"height":640,"trim":{"x":0,"y":0,"w":935,"h":640}},"cs-arrive-delhi-2-fg.png":{"width":960,"height":640,"trim":{"x":706,"y":368,"w":254,"h":272}},"cs-arrive-tea-2-fg.png":{"width":960,"height":640,"trim":{"x":0,"y":462,"w":960,"h":178}},"cs-arrive-goldcoast-2-fg.png":{"width":960,"height":640,"trim":{"x":0,"y":461,"w":214,"h":179}},"cs-arrive-congo-2-fg.png":{"width":960,"height":640,"trim":{"x":508,"y":329,"w":452,"h":311}},"cs-arrive-berlin-2-fg.png":{"width":960,"height":640,"trim":{"x":711,"y":0,"w":249,"h":270}}};
G.PLAY_ASSETS = {"worldmap-unit4.png":"assets/play/worldmap-unit4.webp","map-hub-classroom.png":"assets/play/map-hub-classroom.webp","map-delhi.png":"assets/play/map-delhi.webp","bazaar-1.png":"assets/play/bazaar-1.webp","bazaar-2.png":"assets/play/bazaar-2.webp","bazaar-3.png":"assets/play/bazaar-3.webp","fb-weaver-1.png":"assets/play/fb-weaver-1.webp","fb-weaver-2.png":"assets/play/fb-weaver-2.webp","fb-weaver-3.png":"assets/play/fb-weaver-3.webp","fb-weaver-4.png":"assets/play/fb-weaver-4.webp","fb-weaver-5.png":"assets/play/fb-weaver-5.webp","spr-davis-down.png":"assets/play/spr-davis-down.png","spr-davis-up.png":"assets/play/spr-davis-up.png","spr-davis-left.png":"assets/play/spr-davis-left.png","spr-davis-right.png":"assets/play/spr-davis-right.png","spr-teacher.png":"assets/play/spr-teacher.png","spr-classmate.png":"assets/play/spr-classmate.png","spr-terrarium.png":"assets/play/spr-terrarium.png","spr-weaver.png":"assets/play/spr-weaver.png","spr-kid.png":"assets/play/spr-kid.png","spr-guard.png":"assets/play/spr-guard.png","spr-soot.png":"assets/play/spr-soot.png","spr-monkey.png":"assets/play/spr-monkey.png","spr-davis-side.png":"assets/play/spr-davis-side.png","spr-chai.png":"assets/play/spr-chai.png","spr-trader.png":"assets/play/spr-trader.png","spr-merchant.png":"assets/play/spr-merchant.png","spr-monkey-side.png":"assets/play/spr-monkey-side.png","face-davis.png":"assets/play/face-davis.webp","face-teacher.png":"assets/play/face-teacher.webp","face-classmate.png":"assets/play/face-classmate.webp","face-terrarium.png":"assets/play/face-terrarium.webp","face-weaver.png":"assets/play/face-weaver.webp","face-kid.png":"assets/play/face-kid.webp","face-guard.png":"assets/play/face-guard.webp","face-chai.png":"assets/play/face-chai.webp","face-trader.png":"assets/play/face-trader.webp","face-merchant.png":"assets/play/face-merchant.webp","item-chana.png":"assets/play/item-chana.png","item-weight.png":"assets/play/item-weight.png","item-rupee.png":"assets/play/item-rupee.png","item-cloth.png":"assets/play/item-cloth.png","item-ticket.png":"assets/play/item-ticket.png","spr-davis-down-walk.png":"assets/play/spr-davis-down-walk.png","spr-davis-up-walk.png":"assets/play/spr-davis-up-walk.png","spr-davis-left-walk.png":"assets/play/spr-davis-left-walk.png","spr-davis-right-walk.png":"assets/play/spr-davis-right-walk.png","spr-soot-frames.png":"assets/play/spr-soot-frames.png","spr-monkey-frames.png":"assets/play/spr-monkey-frames.png","map-delhi-evening.png":"assets/play/map-delhi-evening.webp","title-unit4.png":"assets/play/title-unit4.webp","spr-monkey-fed.png":"assets/play/spr-monkey-fed.png","tea-station.png":"assets/play/tea-station.webp","spr-raman.png":"assets/play/spr-raman.png","face-raman.png":"assets/play/face-raman.webp","spr-mira.png":"assets/play/spr-mira.png","face-mira.png":"assets/play/face-mira.webp","item-tea.png":"assets/play/item-tea.png","map-manchester.png":"assets/play/map-manchester.webp","mill-1.png":"assets/play/mill-1.webp","mill-2.png":"assets/play/mill-2.webp","mill-3.png":"assets/play/mill-3.webp","fb-martha-1.png":"assets/play/fb-martha-1.webp","fb-martha-2.png":"assets/play/fb-martha-2.webp","fb-martha-3.png":"assets/play/fb-martha-3.webp","fb-martha-4.png":"assets/play/fb-martha-4.webp","fb-martha-5.png":"assets/play/fb-martha-5.webp","spr-martha.png":"assets/play/spr-martha.png","spr-bargeman.png":"assets/play/spr-bargeman.png","spr-newsboy.png":"assets/play/spr-newsboy.png","spr-rat.png":"assets/play/spr-rat.png","spr-rat-frames.png":"assets/play/spr-rat-frames.png","spr-pike-side.png":"assets/play/spr-pike-side.png","spr-hughes-side.png":"assets/play/spr-hughes-side.png","spr-annie-side.png":"assets/play/spr-annie-side.png","spr-overseer-side.png":"assets/play/spr-overseer-side.png","face-martha.png":"assets/play/face-martha.webp","face-bargeman.png":"assets/play/face-bargeman.webp","face-newsboy.png":"assets/play/face-newsboy.webp","face-timekeeper.png":"assets/play/face-timekeeper.webp","face-engineer.png":"assets/play/face-engineer.webp","face-annie.png":"assets/play/face-annie.webp","face-overseer.png":"assets/play/face-overseer.webp","item-pail.png":"assets/play/item-pail.png","item-cotton.png":"assets/play/item-cotton.png","item-oilcan.png":"assets/play/item-oilcan.png","item-slip.png":"assets/play/item-slip.png","item-drawing.png":"assets/play/item-drawing.png","map-manchester-evening.png":"assets/play/map-manchester-evening.webp","map-teahills.png":"assets/play/map-teahills.webp","spr-mira-top.png":"assets/play/spr-mira-top.png","spr-dawa.png":"assets/play/spr-dawa.png","spr-leech.png":"assets/play/spr-leech.png","spr-leech-frames.png":"assets/play/spr-leech-frames.png","face-dawa.png":"assets/play/face-dawa.webp","fb-mira-1.png":"assets/play/fb-mira-1.webp","fb-mira-2.png":"assets/play/fb-mira-2.webp","fb-mira-3.png":"assets/play/fb-mira-3.webp","fb-mira-4.png":"assets/play/fb-mira-4.webp","fb-mira-5.png":"assets/play/fb-mira-5.webp","item-catalog.png":"assets/play/item-catalog.png","map-teahills-evening.png":"assets/play/map-teahills-evening.webp","map-goldcoast.png":"assets/play/map-goldcoast.webp","map-goldcoast-evening.png":"assets/play/map-goldcoast-evening.webp","castle-1.png":"assets/play/castle-1.webp","castle-2.png":"assets/play/castle-2.webp","castle-3.png":"assets/play/castle-3.webp","fb-ama-1.png":"assets/play/fb-ama-1.webp","fb-ama-2.png":"assets/play/fb-ama-2.webp","fb-ama-3.png":"assets/play/fb-ama-3.webp","fb-ama-4.png":"assets/play/fb-ama-4.webp","fb-ama-5.png":"assets/play/fb-ama-5.webp","spr-ama.png":"assets/play/spr-ama.png","spr-kofi.png":"assets/play/spr-kofi.png","spr-esi.png":"assets/play/spr-esi.png","spr-mosquito.png":"assets/play/spr-mosquito.png","spr-mosquito-frames.png":"assets/play/spr-mosquito-frames.png","spr-crab.png":"assets/play/spr-crab.png","spr-crab-frames.png":"assets/play/spr-crab-frames.png","spr-quayson-side.png":"assets/play/spr-quayson-side.png","spr-hammond-side.png":"assets/play/spr-hammond-side.png","face-ama.png":"assets/play/face-ama.webp","face-kofi.png":"assets/play/face-kofi.webp","face-esi.png":"assets/play/face-esi.webp","face-quayson.png":"assets/play/face-quayson.webp","face-hammond.png":"assets/play/face-hammond.webp","item-goldweight.png":"assets/play/item-goldweight.png","item-cocoa.png":"assets/play/item-cocoa.png","item-quinine.png":"assets/play/item-quinine.png","item-telegram.png":"assets/play/item-telegram.png","item-atlas.png":"assets/play/item-atlas.png","map-congo.png":"assets/play/map-congo.webp","map-congo-evening.png":"assets/play/map-congo-evening.webp","boat-1.png":"assets/play/boat-1.webp","boat-2.png":"assets/play/boat-2.webp","boat-3.png":"assets/play/boat-3.webp","fb-nsimba-1.png":"assets/play/fb-nsimba-1.webp","fb-nsimba-2.png":"assets/play/fb-nsimba-2.webp","fb-nsimba-3.png":"assets/play/fb-nsimba-3.webp","fb-nsimba-4.png":"assets/play/fb-nsimba-4.webp","fb-nsimba-5.png":"assets/play/fb-nsimba-5.webp","spr-nsimba.png":"assets/play/spr-nsimba.png","spr-lukeni.png":"assets/play/spr-lukeni.png","spr-vanacker.png":"assets/play/spr-vanacker.png","spr-croc.png":"assets/play/spr-croc.png","spr-croc-frames.png":"assets/play/spr-croc-frames.png","spr-bangura-side.png":"assets/play/spr-bangura-side.png","spr-clerk-side.png":"assets/play/spr-clerk-side.png","face-nsimba.png":"assets/play/face-nsimba.webp","face-lukeni.png":"assets/play/face-lukeni.webp","face-vanacker.png":"assets/play/face-vanacker.webp","face-bangura.png":"assets/play/face-bangura.webp","face-clerk.png":"assets/play/face-clerk.webp","item-ball.png":"assets/play/item-ball.png","item-advert.png":"assets/play/item-advert.png","item-chart.png":"assets/play/item-chart.png","item-ledger.png":"assets/play/item-ledger.png","item-notebook.png":"assets/play/item-notebook.png","spr-davis-side-walk.png":"assets/play/spr-davis-side-walk.png","spr-chai-serve-frames.png":"assets/play/spr-chai-serve-frames.png","spr-bangura-steer-frames.png":"assets/play/spr-bangura-steer-frames.png","spr-teacher-explain-frames.png":"assets/play/spr-teacher-explain-frames.png","spr-quayson-read-frames.png":"assets/play/spr-quayson-read-frames.png","room-england-home.png":"assets/play/room-england-home.webp","room-england-chapel.png":"assets/play/room-england-chapel.webp","room-england-office.png":"assets/play/room-england-office.webp","room-england-coal.png":"assets/play/room-england-coal.webp","room-england-barge.png":"assets/play/room-england-barge.webp","room-england-railway.png":"assets/play/room-england-railway.webp","spr-chartist.png":"assets/play/spr-chartist.png","spr-marcher-1.png":"assets/play/spr-marcher-1.png","spr-marcher-2.png":"assets/play/spr-marcher-2.png","spr-marcher-3.png":"assets/play/spr-marcher-3.png","spr-pickpocket.png":"assets/play/spr-pickpocket.png","spr-ellis.png":"assets/play/spr-ellis.png","spr-peddler.png":"assets/play/spr-peddler.png","spr-room-teacher.png":"assets/play/spr-room-teacher.png","spr-room-weaver.png":"assets/play/spr-room-weaver.png","spr-room-mother.png":"assets/play/spr-room-mother.png","spr-room-organizer.png":"assets/play/spr-room-organizer.png","spr-room-clerk.png":"assets/play/spr-room-clerk.png","spr-room-coalheaver.png":"assets/play/spr-room-coalheaver.png","spr-room-bargewoman.png":"assets/play/spr-room-bargewoman.png","spr-room-porter.png":"assets/play/spr-room-porter.png","sign-room-story.png":"assets/play/sign-room-story.png","sign-exit.png":"assets/play/sign-exit.png","hud-heart-full.png":"assets/play/hud-heart-full.png","hud-heart-half.png":"assets/play/hud-heart-half.png","hud-heart-empty.png":"assets/play/hud-heart-empty.png","hud-coin.png":"assets/play/hud-coin.png","hud-artifact.png":"assets/play/hud-artifact.png","art-m_handbill.png":"assets/play/art-m_handbill.png","art-m_cholera.png":"assets/play/art-m_cholera.png","art-m_tenhours.png":"assets/play/art-m_tenhours.png","art-m_baletag.png":"assets/play/art-m_baletag.png","art-m_bobbin.png":"assets/play/art-m_bobbin.png","item-bread.png":"assets/play/item-bread.png","item-pie.png":"assets/play/item-pie.png","puzzle-1.png":"assets/play/puzzle-1.webp","puzzle-2.png":"assets/play/puzzle-2.webp","puzzle-4.png":"assets/play/puzzle-4.webp","puzzle-3.png":"assets/play/puzzle-3.webp","puzzle-5.png":"assets/play/puzzle-5.webp","fb-room-chapel.png":"assets/play/fb-room-chapel.webp","fb-room-home-west.png":"assets/play/fb-room-home-west.webp","fb-room-home-east.png":"assets/play/fb-room-home-east.webp","fb-room-home-middle.png":"assets/play/fb-room-home-middle.webp","fb-room-office.png":"assets/play/fb-room-office.webp","fb-room-coal.png":"assets/play/fb-room-coal.webp","fb-room-barge.png":"assets/play/fb-room-barge.webp","fb-room-railway.png":"assets/play/fb-room-railway.webp","fb-room-gatehouse.png":"assets/play/fb-room-gatehouse.webp","fb-room-engine-house.png":"assets/play/fb-room-engine-house.webp","fb-room-spinning-room.png":"assets/play/fb-room-spinning-room.webp","cs-terr-base.png":"assets/play/cs-terr-base.webp","cs-return.png":"assets/play/cs-return.webp","terr-plant-manchester.png":"assets/play/terr-plant-manchester.png","terr-plant-delhi.png":"assets/play/terr-plant-delhi.png","terr-plant-tea.png":"assets/play/terr-plant-tea.png","terr-plant-goldcoast.png":"assets/play/terr-plant-goldcoast.png","terr-plant-congo.png":"assets/play/terr-plant-congo.png","cs-terr-wake-1.png":"assets/play/cs-terr-wake-1.webp","cs-terr-gift.png":"assets/play/cs-terr-gift.webp","cs-terr-wake-2.png":"assets/play/cs-terr-wake-2.webp","cs-terr-wake-3.png":"assets/play/cs-terr-wake-3.webp","cs-terr-wake-4.png":"assets/play/cs-terr-wake-4.webp","cs-arrive-manchester-1.png":"assets/play/cs-arrive-manchester-1.webp","cs-arrive-manchester-2.png":"assets/play/cs-arrive-manchester-2.webp","cs-arrive-delhi-1.png":"assets/play/cs-arrive-delhi-1.webp","cs-arrive-delhi-2.png":"assets/play/cs-arrive-delhi-2.webp","cs-arrive-tea-1.png":"assets/play/cs-arrive-tea-1.webp","cs-arrive-tea-2.png":"assets/play/cs-arrive-tea-2.webp","cs-arrive-goldcoast-1.png":"assets/play/cs-arrive-goldcoast-1.webp","cs-arrive-goldcoast-2.png":"assets/play/cs-arrive-goldcoast-2.webp","cs-arrive-congo-1.png":"assets/play/cs-arrive-congo-1.webp","cs-arrive-congo-2.png":"assets/play/cs-arrive-congo-2.webp","cs-quiet.png":"assets/play/cs-quiet.webp","cs-end-1.png":"assets/play/cs-end-1.webp","cs-end-2.png":"assets/play/cs-end-2.webp","map-berlin.png":"assets/play/map-berlin.webp","map-berlin-evening.png":"assets/play/map-berlin-evening.webp","borsig-1.png":"assets/play/borsig-1.webp","borsig-2.png":"assets/play/borsig-2.webp","spr-lindner.png":"assets/play/spr-lindner.png","spr-jan.png":"assets/play/spr-jan.png","spr-greta.png":"assets/play/spr-greta.png","spr-paul-side.png":"assets/play/spr-paul-side.png","face-lindner.png":"assets/play/face-lindner.webp","face-jan.png":"assets/play/face-jan.webp","face-greta.png":"assets/play/face-greta.webp","face-paul.png":"assets/play/face-paul.webp","fb-lindner-1.png":"assets/play/fb-lindner-1.webp","fb-lindner-2.png":"assets/play/fb-lindner-2.webp","fb-lindner-3.png":"assets/play/fb-lindner-3.webp","fb-lindner-4.png":"assets/play/fb-lindner-4.webp","fb-lindner-5.png":"assets/play/fb-lindner-5.webp","item-extra.png":"assets/play/item-extra.png","item-zollmap.png":"assets/play/item-zollmap.png","cs-travel.png":"assets/play/cs-travel.webp","cs-arrive-berlin-1.png":"assets/play/cs-arrive-berlin-1.webp","cs-arrive-berlin-2.png":"assets/play/cs-arrive-berlin-2.webp","terr-plant-berlin.png":"assets/play/terr-plant-berlin.png","cs-arrive-manchester-2-fg.png":"assets/play/cs-arrive-manchester-2-fg.png","cs-arrive-delhi-2-fg.png":"assets/play/cs-arrive-delhi-2-fg.png","cs-arrive-tea-2-fg.png":"assets/play/cs-arrive-tea-2-fg.png","cs-arrive-goldcoast-2-fg.png":"assets/play/cs-arrive-goldcoast-2-fg.png","cs-arrive-congo-2-fg.png":"assets/play/cs-arrive-congo-2-fg.png","cs-arrive-berlin-2-fg.png":"assets/play/cs-arrive-berlin-2-fg.png"};

;
/* ===== engine/art.js ===== */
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

;
/* ===== engine/motion.js ===== */
/* Presentation only: walking, grounded footsteps and destination feedback.
   Tracks never change routes, collisions, saves or story state. */
(function () {
  const G = window.G, preference = matchMedia('(prefers-reduced-motion: reduce)');
  G.motionEnabled = () => !preference.matches;
  const sceneClocks = new Map();
  G.motionTime = function () {
    const key=G.sceneName || 'title';
    if(!sceneClocks.has(key))sceneClocks.set(key,{time:0,last:G.t});
    const clock=sceneClocks.get(key),elapsed=Math.max(0,Math.min(.05,G.t-clock.last));clock.last=G.t;
    const quiet=G.scene && G.scene.isQuiet && G.scene.isQuiet();
    if(G.motionEnabled() && (!G.busy() || G.titleLive) && !quiet)clock.time+=elapsed;
    return clock.time;
  };
  G.groundShadow = function (c, x, y, height) {
    c.save(); c.fillStyle = 'rgba(27,18,10,.23)'; c.beginPath();
    c.ellipse(x, y - 1, height * .16, height * .027, 0, 0, Math.PI * 2); c.fill(); c.restore();
  };
  G.idleSprite = function (c, slot, x, y, width, height, fallback, flip) {
    const breath = !G.NPC_ACTORS[slot] && G.motionEnabled() ? Math.sin(G.motionTime() * 1.8 + x * .01) * .003 : 0;
    G.sprite(c, slot, x, y, width, height * (1 + breath), fallback, flip);
  };
  // Named human actors only: scenery, animals, faces and Davis keep their own renderers.
  const people = {
    teacher:'Ms. Coughlin', classmate:'Jaylen', weaver:'Sushila', kid:'Arjun', guard:'Mr. Singh',
    martha:'Martha', bargeman:'Bargeman', newsboy:'Tom', 'mira-top':'Mira', dawa:'Dawa',
    ama:'Nana Ama', kofi:'Kofi', esi:'Esi', nsimba:'Mama Nsimba', lukeni:'Lukeni', vanacker:'Mr. Van Acker',
    chai:'Chai seller', trader:'Cotton trader', merchant:'Cloth merchant', raman:'Raman', mira:'Mira',
    'pike-side':'Mr. Pike', 'hughes-side':'Mr. Hughes', 'annie-side':'Annie', 'overseer-side':'Overseer',
    'quayson-side':'Mr. Quayson', 'hammond-side':'Mr. Hammond', 'bangura-side':'Captain Bangura', 'clerk-side':'Clerk'
  };
  const painted = new Set(['chai','trader','merchant','raman','mira',...Object.keys(people).filter(k=>k.endsWith('-side'))]);
  G.NPC_ACTORS = Object.fromEntries(Object.entries(people).map(([key,name])=>['spr-'+key+'.png',{name,side:painted.has(key),fixedFacing:key==='bangura-side'}]));
  Object.assign(G.NPC_ACTORS,{'spr-lindner.png':{name:'Frau Lindner',side:false},'spr-jan.png':{name:'Jan',side:false},'spr-greta.png':{name:'Greta',side:false},'spr-paul-side.png':{name:'Paul',side:true,pace:42,depth:20,floor:488}});
  // Small local routines stay within the existing interaction area and settle when Davis approaches.
  const pacing = {classmate:12,kid:15,guard:10,bargeman:9,newsboy:14,dawa:10,kofi:10,esi:12,lukeni:15,vanacker:8,'clerk-side':9,'pike-side':8};
  Object.entries(pacing).forEach(([key,pace])=>G.NPC_ACTORS['spr-'+key+'.png'].pace=pace);
  // Broad but bounded floor routines, with adults proportioned against Davis (190px).
  const sideRoutes = {'chai':[54,25,486],trader:[64,32,493],merchant:[58,30,477],raman:[46,25,488],mira:[38,20,480],
    'pike-side':[48,28,488],'hughes-side':[66,32,480],'annie-side':[42,27,490],'overseer-side':[68,32,482],
    'quayson-side':[52,25,482],'hammond-side':[58,27,493],'clerk-side':[48,25,480]};
  Object.entries(sideRoutes).forEach(([key,[pace,depth,floor]])=>Object.assign(G.NPC_ACTORS['spr-'+key+'.png'],{pace,depth,floor}));
  G.sideActorLayout = function(slot,x,y,width,height,pose) {
    const a=G.NPC_ACTORS[slot]; if(!a || !a.side)return {x:x+pose.offsetX,y:y+pose.offsetY,width,height};
    const feet=(a.floor || 489)+(pose.depth || 0);
    const stature=slot==='spr-annie-side.png'?150:slot==='spr-mira.png'?184:202;
    const h=stature*(G.sidePeopleScale||1)*(1+(feet-500)*.0022);
    return {x:x+pose.offsetX,y:feet+pose.offsetY,width:width/height*h,height:h};
  };
  G.NPC_CYCLES = {'spr-chai.png':{sheet:'spr-chai-serve-frames.png',rate:2,period:7},'spr-bangura-side.png':{sheet:'spr-bangura-steer-frames.png',rate:1.5,period:5}};
  G.NPC_CYCLES['spr-teacher.png']={sheet:'spr-teacher-explain-frames.png',frames:8,period:7.5,timing:[.5,.14,.14,.2,.5,.18,.18,.25]};
  G.NPC_CYCLES['spr-quayson-side.png']={sheet:'spr-quayson-read-frames.png',frames:8,period:9,timing:[.9,.18,.22,.65,1,.8,.22,.8]};
  G.routineFrameAt = function (cycle,time) {
    let phase=time%cycle.period;
    if(cycle.timing){for(let i=0;i<cycle.timing.length;i++){if(phase<cycle.timing[i])return i;phase-=cycle.timing[i];}return 0;}
    const count=cycle.frames || 4;
    return phase<count/cycle.rate ? Math.floor(phase*cycle.rate)%count : 0;
  };
  const actorStates = new Map();
  G.npcPose = function (slot,x,y,height,initialFlip) {
    const actor = G.NPC_ACTORS[slot]; if (!actor) return null;
    const key = G.sceneName+':'+slot+':'+x+':'+y;
    if (!actorStates.has(key)) actorStates.set(key,{flip:actor.nativeFacingRight ? !initialFlip : !!initialFlip,offsetX:0,last:G.t,velocity:0,depth:0,clock:0,held:null});
    const state = actorStates.get(key), d = G.scene && G.scene.davis;
    const quiet = G.scene && G.scene.isQuiet && G.scene.isQuiet();
    const speaking = G.talking() && G.$('talkname').textContent === G.tr(actor.name);
    const active = G.motionEnabled() && !quiet && (!G.busy() || speaking || G.titleLive);
    const dx = d ? d.x-x : 0, dy = d && d.y != null ? d.y-y : 0;
    const nearby = d && Math.hypot(dx,dy) < (actor.side ? 135 : 210);
    if (active && nearby && actor.side && !actor.fixedFacing && Math.abs(dx)>height*.25) state.flip = actor.nativeFacingRight ? dx<0 : dx>0;
    const seed = [...slot].reduce((n,ch)=>n+ch.charCodeAt(0),0)*.173+x*.003;
    const elapsed = Math.max(0,Math.min(.1,G.t-state.last)); state.last=G.t;
    // Freeze the displayed pose, including the current cel, instead of snapping to the rest frame.
    if(G.motionEnabled() && !quiet && !active && state.held)return {...state.held,active:false,paused:true,speaking:false};
    if(active)state.clock+=elapsed;
    const clock = state.clock+seed, phase = clock%8;
    const routine = clock%(12+(seed%4)), excursion = routine>2&&routine<7 ? (1-Math.cos((routine-2)/5*Math.PI*2))*.5 : 0;
    const desired = active && !nearby && !speaking && actor.pace ? excursion*actor.pace*(Math.floor(seed)%2 ? -1 : 1) : 0;
    const before = state.offsetX, beforeDepth=state.depth;
    const desiredDepth=active && !nearby && !speaking && actor.depth ? -Math.sin(excursion*Math.PI*.5)*actor.depth : 0;
    if (!G.motionEnabled() || quiet) state.depth=0;
    else if(active)state.depth+=(desiredDepth-state.depth)*(1-Math.exp(-elapsed*3));
    if (!G.motionEnabled() || quiet) state.offsetX=0;
    else if(active) state.offsetX+=(desired-state.offsetX)*(1-Math.exp(-elapsed*5));
    if (elapsed>0) state.velocity=(state.offsetX-before)/elapsed;
    const walking = active && (Math.abs(state.velocity)>.8 || (elapsed>0 && Math.abs(state.depth-beforeDepth)/elapsed>.8));
    if (walking && actor.side && !nearby && !actor.fixedFacing) state.flip=actor.nativeFacingRight ? state.velocity<0 : state.velocity>0;
    const legSwing = walking ? Math.sin(clock*11)*.16 : 0;
    const cycle = G.NPC_CYCLES[slot];
    const nod = phase>5.8 && phase<6.8 ? Math.sin((phase-5.8)*Math.PI*2)*.035 : 0;
    const pose = {
      paused:false,
      flip:G.motionEnabled() ? state.flip : actor.nativeFacingRight ? !initialFlip : !!initialFlip, speaking, active, side:actor.side,
      depth:state.depth, offsetX:state.offsetX, offsetY:walking ? -Math.abs(Math.sin(clock*11))*1.7 : 0, walking, legSwing,
      routineFrame:active && cycle ? G.routineFrameAt(cycle,clock) : 0,
      breath:active ? 1+Math.sin(clock*1.6)*.009 : 1,
      lean:active ? Math.sin(clock*.85)*.014 : 0,
      shift:active ? Math.sin(clock*.85)*Math.min(1.6,height*.007) : 0,
      head:active ? (speaking ? Math.sin(clock*4)*.026 : nod)+(nearby&&!actor.side ? Math.max(-.025,Math.min(.025,dx*.0003)) : 0) : 0
    };
    if(active)state.held=pose;
    return pose;
  };
  G.drawNpcMotion = function (c,slot,im,trim,width,height,x,y,flip) {
    const pose = G.npcPose(slot,x,y,height,flip); if (!pose) return false;
    const layout=G.sideActorLayout(slot,x,y,width,height,pose);
    const draw=()=>G.renderNpcPose(c,slot,im,trim,layout,pose);
    if(G.sideActorHotspot && pose.side)G.sideActorHotspot.actorBounds={x:layout.x-layout.width/2-8,y:layout.y-layout.height-5,w:layout.width+16,h:layout.height+13};
    if(G.sideActorQueue && pose.side) {G.sideActorQueue.push({y:layout.y,draw});return true;}
    return draw();
  };
  G.renderNpcPose=function(c,slot,im,trim,layout,pose){
    const {x,y,width,height}=layout;
    G.groundShadow(c,x,y,height);
    c.save(); c.translate(x,y); if (pose.flip) c.scale(-1,1);
    const cycle=G.NPC_CYCLES[slot];
    if (cycle && !pose.walking && G.img(cycle.sheet)) {
      G.drawSheet(c,cycle.sheet,cycle.frames || 4,pose.routineFrame,0,0,height); c.restore(); return true;
    }
    // A mother with a child, or a porter with a trolley, must not be sliced into body bands.
    if (G.NPC_ACTORS[slot]?.rigidComposite || (!pose.active && !pose.paused)) {
      c.drawImage(im,trim.x,trim.y,trim.w,trim.h,-width/2,-height,width,height); c.restore(); return true;
    }
    const neck = pose.side ? .23 : .38, waist = pose.side ? .59 : .70, overlap = Math.min(.008,1/height);
    function band(from,to,offset) {
      c.drawImage(im,trim.x,trim.y+trim.h*from,trim.w,trim.h*(to-from),-width/2,offset,width,height*(to-from));
    }
    // Shoes stay on the ground. Overlapping source bands hide joins at the neck and waist.
    if (pose.walking) {
      for (const leg of [-1,1]) {
        c.save(); c.beginPath(); c.rect(leg<0 ? -width : 0,-height,width,height+2); c.clip();
        c.translate(0,-height*(1-waist)); c.rotate(pose.legSwing*leg); c.translate(0,height*(1-waist));
        band(waist,1,-height*(1-waist)); c.restore();
      }
    } else band(waist,1,-height*(1-waist));
    c.translate(pose.shift,-height*(1-waist)); c.rotate(pose.lean); c.scale(1,pose.breath);
    band(neck,waist+overlap,height*(neck-waist));
    c.translate(0,height*(neck-waist)); c.rotate(pose.head);
    band(0,neck+overlap,-height*neck);
    c.restore(); return true;
  };
  G.makeMotionTrack = function (side) {
    let previous = null, distance = 0, feet = [], destination = null, foot = 0;
    return {
      reset(x, y) { previous = {x,y}; distance = 0; feet = []; destination = null; foot = 0; },
      target(x, y) { destination = {x,y,time:G.t}; },
      clearTarget() { destination = null; },
      move(x, y, moving, quiet) {
        if (quiet || !G.motionEnabled()) { feet = []; destination = null; previous = {x,y}; distance = 0; return; }
        if (previous) {
          const dx = x - previous.x, dy = y - previous.y, length = Math.hypot(dx,dy);
          if (moving && length < 80) {
            distance += length;
            if (distance >= (side ? 32 : 22)) {
              distance %= side ? 32 : 22; foot = 1 - foot;
              feet.push({x:x + (side ? 0 : (foot ? 4 : -4)), y, angle:side ? 0 : Math.atan2(dy,dx), time:G.t});
            }
          }
        }
        previous = {x,y}; feet = feet.filter(f => G.t-f.time < .65).slice(-12);
      },
      draw(c, quiet) {
        if (quiet || G.busy()) return;
        c.save();
        if (G.motionEnabled()) feet.forEach(f => {
          c.save(); c.translate(f.x,f.y); c.rotate(f.angle);
          c.fillStyle = `rgba(54,36,18,${.21 * Math.max(0,1-(G.t-f.time)/.65)})`;
          c.beginPath(); c.ellipse(0,0,side ? 6 : 4,side ? 1.8 : 2,0,0,Math.PI*2); c.fill(); c.restore();
        });
        if (destination) {
          const age = G.t-destination.time;
          if (age < 1.1) {
            const animated = G.motionEnabled(), progress = animated ? Math.min(1,age/.7) : .4;
            c.translate(destination.x,destination.y);
            c.globalAlpha = animated ? Math.min(1,(1.1-age)*3) : .9;
            c.lineWidth = 2; c.strokeStyle = '#2c2116';
            c.beginPath(); c.ellipse(0,0,11+progress*9,5+progress*4,0,0,Math.PI*2); c.stroke();
            c.strokeStyle = '#ffe3a0'; c.beginPath(); c.ellipse(0,-1,10+progress*9,4+progress*4,0,0,Math.PI*2); c.stroke();
            c.fillStyle = '#ffe3a0'; c.beginPath(); c.moveTo(0,-5); c.lineTo(4,-1); c.lineTo(0,3); c.lineTo(-4,-1); c.closePath(); c.fill();
          } else destination = null;
        }
        c.restore();
      }
    };
  };
})();

;
/* ===== engine/scene-motion.js ===== */
/* Living scenery, painted into the existing world coordinates. No collision or story changes. */
(function () {
  const G=window.G;
  const profiles={
    goldcoast:{water:[[.02,.946,.96,.045]],lamps:[[.060,.39],[.309,.39],[.579,.39],[.908,.39]]},
    congo:{water:[[.02,.925,.94,.06],[.02,.86,.53,.12]],smoke:[[.845,.785,.9]],lamps:[[.096,.458],[.348,.458],[.597,.458],[.948,.458]],paddle:true},
    manchester:{water:[[.34,.925,.57,.06]],smoke:[[.749,.055,1.2]],rain:true,lamps:[[.060,.4],[.313,.4],[.625,.4],[.891,.4]]},
    teahills:{water:[[.02,.935,.90,.025]],smoke:[[.333,.50,.8]],leaves:true},
    castle:{rain:true,lamps:[[.60,.47],[.93,.34]]},
    boat:{water:[[.15,.46,.37,.045],[.62,.46,.17,.045]],lamps:[[.863,.29],[.973,.25]]},
    bazaar:{lamps:[[.403,.446],[.552,.339],[.962,.269],[1.032,.268]]},
    tea:{smoke:[[.527,.44,.45]]}
  };
  G.SCENE_MOTION=profiles;
  function ripples(c,box,w,h,t,offset) {
    const [bx,by,bw,bh]=box;
    c.save();c.beginPath();c.rect(bx*w,by*h,bw*w,bh*h);c.clip();
    for(let i=0;i<20;i++){
      const p=(t*.22+i*.127+offset)%1,x=(bx+bw*((i*.618+p*.07)%1))*w,y=(by+bh*((i*.379)%1))*h;
      c.globalAlpha=Math.sin(p*Math.PI)*.32;c.strokeStyle='#fff4cd';c.lineWidth=1.2;
      c.beginPath();c.moveTo(x-7-p*7,y);c.quadraticCurveTo(x,y+Math.sin(t+i)*1.5,x+9+p*6,y);c.stroke();
    }c.restore();
  }
  function smoke(c,x,y,size,t) {
    for(let i=0;i<9;i++){
      const p=(t*.14+i/9)%1,r=(4+p*16)*size;
      const px=x+p*46*size+Math.sin(p*5+i*.4)*4,py=y-p*75*size;
      const alpha=Math.sin(p*Math.PI)*(1-p)*.26;
      const glow=c.createRadialGradient(px,py,0,px,py,r);
      glow.addColorStop(0,`rgba(226,225,213,${alpha})`);glow.addColorStop(.5,`rgba(226,225,213,${alpha*.5})`);glow.addColorStop(1,'rgba(226,225,213,0)');
      c.fillStyle=glow;c.fillRect(px-r,py-r,r*2,r*2);
    }
  }

  G.drawSceneMotion=function(c,def){
    const profile=profiles[def.id],t=G.motionTime();
    if(!profile||!G.motionEnabled()||(G.scene.isQuiet&&G.scene.isQuiet()))return;
    const w=def.w||def.panelW,h=def.h||540;
    c.save();
    (profile.water||[]).forEach((box,i)=>ripples(c,box,w,h,t,i*.17));
    (profile.smoke||[]).forEach(([x,y,size])=>smoke(c,x*w,y*h,size,t));
    (profile.lamps||[]).forEach(([x,y],i)=>{
      const glow=c.createRadialGradient(x*w,y*h,1,x*w,y*h,21);
      const strength=.08+Math.sin(t*2.2+i)*.018+Math.sin(t*4.1+i*2)*.008;
      glow.addColorStop(0,`rgba(255,193,77,${strength*2})`);glow.addColorStop(1,'rgba(255,183,63,0)');
      c.fillStyle=glow;c.fillRect(x*w-21,y*h-21,42,42);
    });
    if(profile.rain){
      c.save();if(def.id==='castle'){c.beginPath();c.rect(0,0,w,540);c.clip();}
      c.strokeStyle='rgba(222,237,236,.16)';c.lineWidth=1;
      for(let i=0;i<36;i++){const x=(i*173.3+t*21)%w,y=(i*97.1+t*240)%h;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+13);c.stroke();}
      for(let i=0;i<14;i++){
        const p=(t*.9+i*.137)%1,x=(i*131.7+31)%w,y=def.id==='castle' ? 467+(i*17)%60 : h*(.435+(i%5)*.016);
        c.strokeStyle=`rgba(227,239,229,${Math.sin(p*Math.PI)*.21})`;c.beginPath();c.ellipse(x,y,1+p*6,.5+p*1.6,0,0,Math.PI*2);c.stroke();
      }
      c.restore();
    }
    if(profile.leaves){
      for(let i=0;i<7;i++){const p=(t*.055+i*.173)%1,x=w*(.07+(i%3)*.10)+Math.sin(p*8+i)*17,y=h*(.12+p*.40);c.fillStyle=`rgba(186,159,69,${Math.sin(p*Math.PI)*.6})`;c.save();c.translate(x,y);c.rotate(p*8);c.beginPath();c.ellipse(0,0,3.5,1.5,0,0,Math.PI*2);c.fill();c.restore();}
    }
    // Animate the actual painted paddle-wheel detail, leaving the vessel and dock stationary.
    if(profile.paddle){
      const evening=def.eveningArt&&def.eveningWhen&&def.eveningWhen(),im=G.img(evening?def.eveningArt:def.art);
      if(im){const sx=im.width*.893,sy=im.height*.877,r=im.width*.019,scale=w/im.width;
        c.save();c.translate(sx*scale,sy*h/im.height);c.beginPath();c.arc(0,0,r*scale,0,Math.PI*2);c.clip();c.rotate(t*.65);
        c.drawImage(im,sx-r,sy-r,r*2,r*2,-r*scale,-r*scale,r*2*scale,r*2*scale);c.restore();
      }
    }
    c.restore();
  };
})();

;
/* ===== world.js ===== */
/* Davis on a phone · the world map: the picture on top (drag it sideways), and every place as a big card below.
   "Go" makes Davis hop along the open roads and enter the place. Places, roads and locks: G.WORLD in content/. */
(function () {
  const G = window.G, $ = G.$;
  let W, at, moving = null, view = 0, held = 0;
  const open = id => { const n = W.nodes[id]; return !n.open || n.open(); };
  const neighbours = id => W.links.filter(l => l.includes(id)).map(l => l[0] === id ? l[1] : l[0]);
  const spot = () => { const n = W.nodes[at]; if (!moving) return n; const b = W.nodes[moving.list[0]]; return { x: n.x + (b.x - n.x) * moving.t, y: n.y + (b.y - n.y) * moving.t }; };
  const clampView = x => G.VW >= 960 ? (960 - G.VW) / 2 : Math.max(0, Math.min(960 - G.VW, x));

  function road(from, to) { // shortest way over open places
    const prev = { [from]: null }, q = [from];
    while (q.length) { const n = q.shift(); if (n === to) break; for (const m of neighbours(n)) if (!(m in prev) && open(m)) { prev[m] = n; q.push(m); } }
    if (!(to in prev)) return null;
    const p = []; for (let n = to; n; n = prev[n]) p.unshift(n); return p.slice(1);
  }
  function enterHere() { const n = W.nodes[at]; if (n.enter) n.enter(); else G.toast(n.lockText || n.name); }
  function travel(id, enter) {
    if (moving || G.busy()) return;
    held = 0;
    if (id === at) return enterHere();
    if (!open(id)) { G.sfx('no'); G.toast('🔒 ' + W.nodes[id].name + (W.nodes[id].lockText ? ': ' + W.nodes[id].lockText : '')); return; }
    const p = road(at, id); if (!p || !p.length) return G.toast('No open path there yet.');
    moving = { list: p, t: 0, enter }; G.sfx('step');
  }

  const PLACE = id => Object.keys(G.PLACES || {}).find(p => G.PLACES[p].node === id);
  function cards() {
    const ids = Object.keys(W.nodes).sort((a, b) => (open(b) - open(a)) || (a === at ? -1 : b === at ? 1 : 0));
    const deck = $('deck'); deck.innerHTML = '';
    if (W.reflection && W.reflection()) { const p = document.createElement('p'); p.className = 'deckline'; p.textContent = G.tr(W.reflection()); deck.appendChild(p); }
    ids.forEach(id => {
      const n = W.nodes[id], on = open(id), p = PLACE(id), card = !p && !n.game && id !== 'alex' && !(G.FINALE && G.FINALE.node === id), // a place that is only a history card to read
        st = on && p && G.stars ? G.stars(p).map(s => s ? '★' : '☆').join('') : '';
      const b = document.createElement('button'); b.type = 'button'; b.className = 'placecard' + (on ? '' : ' locked') + (id === at ? ' here' : ''); b.dataset.node = id;
      const pic = G.url('node-' + (on ? id : 'locked') + '.png');
      b.innerHTML = `<span class="pic">${pic ? `<img src="${pic}" alt="">` : on ? n.icon : '🔒'}</span><span class="txt"><b></b><small></small></span><span class="go"></span>`;
      b.querySelector('b').textContent = G.tr(n.name);
      b.querySelector('small').textContent = on ? card ? G.tr('History card') : (n.game ? G.tr('Mini-game') + (n.stars ? ' ' + n.stars() : '') : st) + (n.done && n.done() ? ' ✓' : '') : G.tr(n.lockText || '');
      b.querySelector('.go').textContent = on ? G.tr(card ? 'Read ▶' : id === at ? 'Enter ▶' : 'Go ▶') : '';
      b.onclick = e => { e.stopPropagation(); travel(id, true); };
      deck.appendChild(b);
    });
  }

  G.scenes.world = {
    offset: [0, 0],
    enter() {
      W = G.WORLD; at = G.S.node in W.nodes ? G.S.node : 'alex'; moving = null; held = 0;
      G.setPlace('World map · Unit 4: Industry, Nations and Empires'); G.setGoal(W.goal());
      G.bar(false); G.song(W.song); G.layout(); view = clampView(W.nodes[at].x - G.VW / 2); cards(); $('deck').scrollTop = 0;
      if (W.onEnter) W.onEnter();
    },
    leave() { $('deck').innerHTML = ''; G.bar(true); },
    aim() { view = clampView(view); },
    pan(dx) { held = G.t + 4; view = clampView(view + dx / G.zoom); },
    update(dt) {
      if (moving) {
        moving.t += dt * 3.2;
        if (moving.t >= 1) {
          at = moving.list.shift(); G.S.node = at; G.save(); moving.t = 0;
          if (moving.list.length) G.sfx('step'); else { const go = moving.enter; moving = null; cards(); if (go) return enterHere(); }
        }
      }
      if (held < G.t) view += (clampView(spot().x - G.VW / 2) - view) * Math.min(1, dt * 4);
    },
    key(k) {
      if (moving) return; if (k === 'Enter' || k === 'e' || k === ' ') return enterHere();
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (!d) return;
      const me = W.nodes[at]; let best = null, bs = .45;
      for (const m of neighbours(at)) { const n = W.nodes[m], dx = n.x - me.x, dy = n.y - me.y, s = (dx * d[0] + dy * d[1]) / Math.hypot(dx, dy); if (s > bs) { bs = s; best = m; } }
      if (best) travel(best, false);
    },
    click(x, y) {
      const wx = x + view; let best = null, bd = 40;
      for (const id in W.nodes) { const n = W.nodes[id], d = Math.hypot(n.x - wx, n.y - y); if (d < bd) { bd = d; best = id; } }
      if (best) travel(best, true); // one tap on the picture goes there and in, the same as the card below
    },
    draw(c) {
      this.offset[0] = view;
      const t = G.t, im = G.img(W.art);
      if (im) { const sh = im.width * 540 / 960; c.drawImage(im, 0, (im.height - sh) / 2, im.width, sh, 0, 0, 960, 540); }
      W.links.forEach(l => {
        const a = W.nodes[l[0]], b = W.nodes[l[1]], on = open(l[0]) && open(l[1]), n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 15);
        for (let i = 1; i < n; i++) {
          c.fillStyle = on ? '#fffbe8' : 'rgba(80,70,60,.45)'; c.beginPath(); c.arc(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, on ? 4 : 2.6, 0, 7); c.fill();
          if (on) { c.strokeStyle = '#7a5a2a'; c.lineWidth = 1; c.stroke(); }
        }
      });
      for (const id in W.nodes) {
        const n = W.nodes[id], on = open(id), pic = G.img('node-' + (on ? id : 'locked') + '.png'), R = on ? 27 : 20, s = on ? R * 1.75 : R * 1.25;
        c.fillStyle = on ? '#fff6dc' : '#b9b2a4'; c.beginPath(); c.arc(n.x, n.y, R, 0, 7); c.fill();
        c.strokeStyle = '#3a2412'; c.lineWidth = 6; c.stroke(); c.strokeStyle = on ? (n.done && n.done() ? '#ffc928' : '#e8503a') : '#8d8577'; c.lineWidth = 3.5; c.stroke();
        if (pic) c.drawImage(pic, n.x - s / 2, n.y - s / 2, s, s);
      }
      const n = W.nodes[at], name = G.tr(n.name).split(' · ')[0]; // only the name of the place where Davis stands: the cards name the rest
      c.font = 'bold 21px Georgia'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(30,20,10,.85)'; c.fillStyle = '#fff8e6';
      const half = c.measureText(name).width / 2 + 8, nx = Math.max(view + half, Math.min(view + G.VW - half, n.x));
      if (!moving) { c.strokeText(name, nx, n.y + 52); c.fillText(name, nx, n.y + 52); }
      const p = spot(), hop = moving ? Math.sin(moving.t * Math.PI) * 12 : Math.abs(Math.sin(t * 3)) * 2;
      G.sprite(c, 'spr-davis-down.png', p.x, p.y - 8 - hop, 44, 62, () => { });
    }
  };
})();

;
/* ===== topdown.js ===== */
/* Davis on a phone · towns seen from above. Same maps, walls, people and pests as the computer game (content/ files);
   the camera, walking stick, big touch targets and labels are for a phone held upright. */
(function () {
  const G = window.G, T = 40;
  // people's heights on a cozy map: Davis is a kid, so grown-ups stand a little taller and younger children a little shorter (Gabriel, 21 Dec)
  G.npcH = (n, def) => n.sh || Math.round((def.charH || 56) * (n.kid ? .86 : n.door || n.same ? 1 : 1.1));
  // pests are small next to people; crocodiles are big (scale of the 48-pixel enemy picture)
  const FOE_SCALE = { mosquito: .6, leech: .62, rat: .8, crab: .8, soot: .9, croc: 1.3 };
  const FOE_HP = { monkey: 2 }; // hits to chase each enemy type off (others take 1)
  const WALK = ['down', 'up', 'left', 'right'].flatMap(d => ['spr-davis-' + d + '.png', 'spr-davis-' + d + '-walk.png']);
  const SOLID = new Set(['b', 't', 'w', 'f', 'k', 's', 'z', 'W', 'x']);
  const FOOT = { l: -9, r: 9, t: -5, b: 4 }, NPC_R = 12, CORNER = 14;
  G.COLLIDE = { SOLID, FOOT, NPC_R, CORNER };

  G.makeTopdown = function (def) {
    const cols = Math.ceil(def.w / T), rows = Math.ceil(def.h / T);
    let grid, D, foes, cam = [0, 0], inZone = new Set(), target = null, puffs = [];
    const tile = (tx, ty) => (tx < 0 || ty < 0 || tx >= cols || ty >= rows) ? 'x' : grid[ty][tx];

    function build() {
      grid = Array.from({ length: rows }, () => Array(cols).fill('g'));
      def.rects.forEach(r => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (grid[y] && x < cols) grid[y][x] = r.t; });
    }
    /* Collision (playability audit 2026-12-23). Only the feet collide:
         Davis      a FOOT box 18 x 9 px around his feet (D.x, D.y)
         people     a circle of NPC_R around their feet, small enough to step past in a one-tile lane
         walls      the 40 px tile grid built from solid rects (SOLID types)
         objects    def.boxes: pixel boxes [{x, y, w, h}] for small solid things (tree trunks, posts) that a whole tile would over-block
       Pictures, roofs, canopies and look-only spots never collide. */
    function npcSolidAt(px, py) {
      // a person blocks a step that goes closer to them; a step away is always allowed, so Davis can never be pinned
      // when someone walks into him or a knock-back pushes him into them
      return def.npcs.some(n => { if (n.hidden || n.door) return false; const d = Math.hypot(n.px - px, n.py - py); return d < NPC_R && (!D || d < Math.hypot(n.px - D.x, n.py - D.y)); });
    }
    function boxAt(px, py) {
      return (def.boxes || []).some(b => px + FOOT.r > b.x && px + FOOT.l < b.x + b.w && py + FOOT.b > b.y && py + FOOT.t < b.y + b.h);
    }
    function free(px, py, ignoreNpcs) {
      for (const [ox, oy] of [[FOOT.l, FOOT.t], [FOOT.r, FOOT.t], [FOOT.l, FOOT.b], [FOOT.r, FOOT.b]]) {
        if (SOLID.has(tile(Math.floor((px + ox) / T), Math.floor((py + oy) / T)))) return false;
      }
      if (boxAt(px, py)) return false;
      return ignoreNpcs || !npcSolidAt(px, py);
    }
    // Move one axis at a time so Davis slides along walls; when the way ahead is blocked by a corner,
    // look up to CORNER px to each side and glide toward the gap instead of snagging on the edge.
    function moveBy(dx, dy) {
      const tryAxis = (ax, d) => {
        if (!d) return;
        const step = (x, y) => ax === 'x' ? free(D.x + x, D.y + y) : free(D.x + y, D.y + x);
        if (step(d, 0)) { if (ax === 'x') D.x += d; else D.y += d; return; }
        if ((ax === 'x' ? dy : dx)) return; // moving diagonally: the other axis already slides
        const s = Math.min(Math.abs(d), 3);
        for (let o = 2; o <= CORNER; o += 2) for (const sg of [-1, 1]) {
          if (step(d, sg * o) && step(0, sg * s)) { if (ax === 'x') D.y += sg * s; else D.x += sg * s; return; }
        }
      };
      tryAxis('x', dx); tryAxis('y', dy);
    }
    // Route clicks around buildings; never require a touchpad user to steer around every corner.
    function routeTo(x, y, npc) {
      const sx = Math.floor(D.x / T), sy = Math.floor(D.y / T);
      const key = (x, y) => y * cols + x;
      const start = key(sx, sy), prev = new Map([[start, null]]), queue = [[sx, sy]];
      let end = null, best = Infinity;
      for (let i = 0; i < queue.length; i++) {
        const [tx, ty] = queue[i], px = tx * T + T / 2, py = ty * T + T / 2;
        const distance = Math.hypot(px - x, py - y);
        if (distance < best) { best = distance; end = key(tx, ty); }
        if (npc ? distance < (npc.reach || 52) - 4 : distance < T / 2) { end = key(tx, ty); break; }
        for (const [dx, dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
          const nx = tx + dx, ny = ty + dy, id = key(nx, ny);
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || prev.has(id) || !free(nx * T + T/2, ny * T + T/2, true)) continue;
          prev.set(id, key(tx, ty)); queue.push([nx, ny]);
        }
      }
      if (end == null || (npc && best > (npc.reach || 52))) { G.toast('Try approaching from the path.'); return null; }
      const path = [];
      for (let at = end; at != null && at !== start; at = prev.get(at)) path.unshift({x:(at % cols)*T+T/2, y:Math.floor(at/cols)*T+T/2});
      if (free(sx*T+T/2,sy*T+T/2,true)) path.unshift({x:sx*T+T/2,y:sy*T+T/2});
      if (!npc && free(x, y) && best < T) path.push({x,y});
      return {x,y,npc,path};
    }
    function nearNpc(r) {
      let best = null, bd = Infinity;
      def.npcs.forEach(n => { if (n.hidden) return; const d = Math.hypot(n.px - D.x, n.py - D.y); const rank = d + (n.door ? 1000 : 0); if (d < (n.reach || r || 52) && rank < bd) { bd = rank; best = n; } });
      return best;
    }
    function touched(wx, wy) {
      const slack = 18; let best = null, bd = Infinity;
      def.npcs.forEach(n => {
        // a door answers only close to its little arrow sign, so a tap on the ground beside it still means "walk there"
        if (n.hidden || (n.door && (Math.abs(n.px - wx) > 28 || wy < n.py - 50 || wy > n.py + 8))) return; const h = G.npcH(n, def), half = Math.max(26, (n.sw || h * .75) / 2);
        const d = Math.hypot(Math.max(0, Math.abs(n.px - wx) - half), Math.max(0, n.py - h - 4 - wy, wy - n.py - 8));
        const rank = d * 1000 + Math.hypot(n.px - wx, n.py - h / 2 - wy); if (d <= slack && rank < bd) { bd = rank; best = n; }
      });
      return best;
    }
    function talkTo(n) {
      target = null;
      if (Math.abs(n.px - D.x) > Math.abs(n.py - D.y)) D.dir = n.px > D.x ? 'right' : 'left'; else D.dir = n.py > D.y ? 'down' : 'up';
      if (n.door) { n.talk(n); return; }
      const selected = G.S.sel;
      if (selected) { G.S.sel = null; G.drawInv(); if (n.use) { if (n.use(selected)) return; } else if (n.accepts && n.accepts.includes(selected)) return n.talk(n); G.say([{who:'Davis',text:'That item does not help here. Your item is still in your satchel.'}]); return; }
      n.talk(n);
    }
    function swing() {
      if (D.swing > 0) return;
      D.swing = 0.28; G.sfx('swing');
      const f = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[D.dir];
      const hx = D.x + f[0] * 26, hy = D.y - 14 + f[1] * 26;
      foes.forEach(e => {
        if (e.dead > 0) return;
        if (Math.hypot(e.x - hx, e.y - 14 - hy) < 34) {
          if (e.wt > 0 || e.dash > 0) e.brave = true; e.hp--; e.hurt = 0.25; e.vx = f[0] * 260; e.vy = f[1] * 260; G.sfx('hit');
          if (e.hp <= 0) {
            e.dead = 14; G.S.f.foesChased = (G.S.f.foesChased || 0) + 1; G.S.f['chased_' + e.type] = (G.S.f['chased_' + e.type] || 0) + 1;
            if (G.onFoeChased) G.onFoeChased(e, scene);
            e.brave = false;
            setTimeout(() => G.sfx('poof'), 90);
            for (let i = 0; i < 10; i++) puffs.push({ x: e.x, y: e.y - 16, vx: (Math.random() - .5) * 120, vy: (Math.random() - .8) * 120, t: .6 });
          }
        }
      });
    }
    function ouch(e) {
      if (D.inv > 0) return;
      const dx = D.x - e.x, dy = D.y - e.y, L = Math.hypot(dx, dy) || 1;
      D.kx = dx / L * 300; D.ky = dy / L * 300; D.inv = 1.6;
      if (G.onHurt) { D.slow = .8; G.onHurt(e.type, scene); return; } // hearts (engine/fun.js)
      D.slow = 2.5; G.sfx('ouch');
      if (!G.S.f.toldOuch) { G.S.f.toldOuch = 1; G.save(); G.toast(def.ouchText || 'Ouch! That slowed you down. Press Space (or 👜 Swing) to chase them off.', 4200); }
    }

    // Davis stands a little above the middle, because the thumbs and the buttons are at the bottom
    function updateCamera() {
      cam[0] = def.w <= G.VW ? (def.w - G.VW) / 2 : Math.max(0, Math.min(def.w - G.VW, D.x - G.VW / 2));
      cam[1] = def.h <= G.VH ? (def.h - G.VH) / 2 : Math.max(0, Math.min(def.h - G.VH, D.y - G.VH * .46));
    }
    const motion = G.makeMotionTrack(false);
    const scene = {
      def,
      enter(spawn) {
        if (!grid) build();
        def.npcs.forEach(n => { n.px = n.x * T + T / 2; n.py = n.y * T + T - 4; });
        const p = (spawn && def.spawns[spawn]) || G.S.pos[def.id] || def.spawns.start;
        D = { x: p[0], y: p[1], dir: p[2] || 'down', step: 0, swing: 0, slow: 0, inv: 0, kx: 0, ky: 0 };
        if (!free(D.x,D.y)) { let found = false; for (let r=1;r<Math.max(cols,rows)&&!found;r++) for (let y=Math.max(0,Math.floor(D.y/T)-r);y<Math.min(rows,Math.floor(D.y/T)+r+1)&&!found;y++) for (let x=Math.max(0,Math.floor(D.x/T)-r);x<Math.min(cols,Math.floor(D.x/T)+r+1);x++) if (free(x*T+T/2,y*T+T/2)) {D.x=x*T+T/2;D.y=y*T+T/2;found=true;break;} }
        foes = (def.foes || []).map(f => ({ type: f.type, x: f.x * T + 20, y: f.y * T + 30, hx: f.x * T + 20, hy: f.y * T + 30, hp: (FOE_HP[f.type] || 1), dead: 0, hurt: 0, vx: 0, vy: 0, wt: 0, dash: 0, cd: 1 + Math.random() * 2, ang: Math.random() * 6 }));
        motion.reset(D.x,D.y);
        inZone = new Set(def.zones.filter(z => inside(z)).map(z => z)); target = null;
        G.setPlace(def.name); G.bar(true); G.song(def.song);
        G.setGoal(def.goal ? def.goal() : '');
        G.layout(); updateCamera();
        if (def.onEnter) def.onEnter(spawn);
      },
      leave() { G.S.pos[def.id] = [Math.round(D.x), Math.round(D.y), D.dir]; G.save(); },
      update(dt) {
        if (def.onUpdate) def.onUpdate(dt, D);
        D.swing = Math.max(0, D.swing - dt); D.slow = Math.max(0, D.slow - dt); D.inv = Math.max(0, D.inv - dt);
        // knock-back
        if (D.kx || D.ky) { moveBy(D.kx * dt, D.ky * dt); D.kx *= Math.pow(.002, dt); D.ky *= Math.pow(.002, dt); if (Math.hypot(D.kx, D.ky) < 10) D.kx = D.ky = 0; }
        if (G.cut) return;
        // walking
        const sp = (D.slow > 0 ? 70 : 150) * dt;
        let mx = 0, my = 0;
        const k = Object.assign({}, G.keys, G.touchKeys);
        if (k.ArrowLeft || k.a) mx -= 1; if (k.ArrowRight || k.d) mx += 1;
        if (k.ArrowUp || k.w) my -= 1; if (k.ArrowDown || k.s) my += 1;
        if (G.stick) { mx = G.stick.x; my = G.stick.y; }
        if (mx || my) target = null;
        else if (target) {
          const npc = target.npc;
          if (npc && Math.hypot(npc.px - D.x, npc.py - D.y) < (npc.reach || 52)) { target = null; talkTo(npc); }
          else {
            const next = target.path && target.path[0] || target;
            const dx = next.x - D.x, dy = next.y - D.y, L = Math.hypot(dx, dy);
            if (L < 4) { if (target.path && target.path.length > 1) target.path.shift(); else target = null; }
            else { mx = dx / L; my = dy / L; }
          }
        }
        if (mx || my) {
          const L = Math.hypot(mx, my); mx /= L; my /= L;
          const bx = D.x, by = D.y;
          moveBy(mx * sp, my * sp);
          if (target && Math.hypot(D.x - bx, D.y - by) < sp * .2) {
            // snagged: plan the route again from here once, then give up
            if (!target.retried) { const t2 = routeTo(target.x, target.y, target.npc); target = t2 ? Object.assign(t2, { retried: true }) : null; }
            else target = null;
          } else if (target) target.retried = target.retried && Math.hypot(D.x - bx, D.y - by) < sp * .5;
          D.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
          const travelled = Math.hypot(D.x-bx,D.y-by);
          D.step = travelled > .01 ? D.step + travelled / 150 : 0;
        } else D.step = 0;
        motion.move(D.x,D.y,D.step > 0,false);
        if (G.stick) motion.clearTarget();
        // zones (doors, exits)
        def.zones.forEach(z => {
          const now = inside(z);
          if (now && !inZone.has(z)) { inZone.add(z); z.fn(z); }
          if (!now) inZone.delete(z);
        });
        // enemies
        foes.forEach(e => {
          if (e.dead > 0) { e.dead -= dt; if (e.dead <= 0) { e.x = e.hx; e.y = e.hy; e.hp = (FOE_HP[e.type] || 1); } return; }
          e.hurt = Math.max(0, e.hurt - dt);
          const dx = D.x - e.x, dy = D.y - e.y, L = Math.hypot(dx, dy) || 1;
          let vx = e.vx, vy = e.vy; e.vx *= Math.pow(.01, dt); e.vy *= Math.pow(.01, dt);
          if (e.type === 'soot') { // floats over anything; drifts toward Davis when close
            e.ang += dt * .8;
            if (L < 230) { vx += dx / L * 55; vy += dy / L * 55; }
            else { vx += Math.cos(e.ang) * 30 + (e.hx - e.x) * .3; vy += Math.sin(e.ang * 1.3) * 30 + (e.hy - e.y) * .3; }
            e.x += vx * dt; e.y += vy * dt;
          } else { // monkey: wanders, then dashes
            e.cd -= dt;
            if (e.dash > 0) { e.dash -= dt; vx += e.dx * 230; vy += e.dy * 230; }
            else if (e.wt > 0) { e.wt = Math.max(0, e.wt - dt); if (!e.wt) e.dash = .55; }
            else if (L < 170 && e.cd <= 0) { e.wt = .65; e.cd = 2.7; e.dx = dx / L; e.dy = dy / L; }
            else { e.ang += (Math.random() - .5) * dt * 4; vx += Math.cos(e.ang) * 40 + (e.hx - e.x) * .4; vy += Math.sin(e.ang) * 40 + (e.hy - e.y) * .4; }
            const nx = e.x + vx * dt, ny = e.y + vy * dt;
            if (!SOLID.has(tile(Math.floor(nx / T), Math.floor(e.y / T)))) e.x = nx; else e.ang += 2;
            if (!SOLID.has(tile(Math.floor(e.x / T), Math.floor(ny / T)))) e.y = ny; else e.ang += 2;
          }
          if (Math.hypot(D.x - e.x, D.y - e.y) < 24 && !e.hurt && (e.dash > 0 || e.type === 'soot')) ouch(e); // only a jump hurts, and a jump always shows its yellow ring first
        });
        puffs.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); puffs = puffs.filter(p => p.t > 0);
        // camera
        updateCamera();
      },
      key(k) {
        if (k === ' ') return swing();
        if (k === 'e' || k === 'Enter') { const n = nearNpc(); if (n) talkTo(n); else if (def.onUse) def.onUse(D); }
      },
      click(x, y) {
        const wx = x + cam[0], wy = y + cam[1];
        // enemies: swing if near
        const foe = foes.find(e => e.dead <= 0 && Math.hypot(e.x - wx, e.y - 20 - wy) < 40);
        if (foe && Math.hypot(foe.x - D.x, foe.y - D.y) < 70) {
          const dx = foe.x - D.x, dy = foe.y - D.y;
          D.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          return swing();
        }
        const n = touched(wx, wy);
        if (n) { if (Math.hypot(n.px - D.x, n.py - D.y) < (n.reach || 52)) talkTo(n); else target = routeTo(n.px, n.py, n); return; }
        target = routeTo(wx, wy);
        if (target) motion.target(target.x,target.y);
      },
      draw(c) {
        if (G.waiting()) G.fetchPictures(WALK);
        const art = def.eveningArt && (def.eveningWhen ? def.eveningWhen() : G.S.f.fbDone) ? def.eveningArt : def.art;
        const im = G.img(art);
        c.save(); c.translate(-cam[0], -cam[1]);
        if (im) c.drawImage(im, 0, 0, def.w, def.h);
        if (def.drawUnder) def.drawUnder(c, G.t);
        G.drawSceneMotion(c,def);
        motion.draw(c,false);
        // people, enemies and Davis, back to front
        const list = [];
        def.npcs.forEach(n => { if (!n.hidden) list.push({ y: n.py, f: () => drawNpc(c, n) }); });
        foes.forEach(e => { if (e.dead <= 0) list.push({ y: e.y, f: () => { c.save(); c.translate(e.x + (e.wt > 0 ? Math.sin(G.t * 45) * 3 : 0), e.y); if (e.wt > 0) { c.strokeStyle = '#ffd94a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 25, 12, 0, 0, 7); c.stroke(); c.fillStyle = '#ffd94a'; c.font = 'bold 22px system-ui'; c.textAlign = 'center'; c.fillText('!', 0, -62); } const fs = FOE_SCALE[e.type] || 1; if (fs !== 1) c.scale(fs, fs); const sheet = 'spr-' + e.type + '-frames.png'; if (G.img(sheet) && G.drawSheet) G.drawSheet(c, sheet, 2, e.type !== 'soot' ? (e.dash > 0 ? 1 : 0) : Math.floor(G.t * 3) % 2, 0, 0, 48); else G.sprite(c, 'spr-' + e.type + '.png', 0, 0, 44, 48, k => G.drawFoe(k, e.type, G.t + e.ang, e.hurt > 0)); c.restore(); } }); });
        list.push({ y: D.y, f: () => drawDavis(c) });
        list.sort((a, b) => a.y - b.y).forEach(o => o.f());
        puffs.forEach(p => { c.fillStyle = `rgba(60,60,70,${p.t})`; c.beginPath(); c.arc(p.x, p.y, 6 + (0.6 - p.t) * 14, 0, 7); c.fill(); });
        if (def.drawOver) def.drawOver(c, G.t);
        // sparkles on things you can talk to (Show button)
        if (G.showUntil > G.t) def.npcs.forEach(n => { if (!n.hidden) star(c, n.px, n.py - (G.npcH(n, def)) - 14); });
        c.restore();
        if (G.drawGuide) G.drawGuide(c, cam[0], cam[1]);
        // the name of whoever is close (the button that talks is under the thumb, see controls.js)
        const n = !G.busy() && nearNpc();
        if (n && !n.door) { c.font = 'bold 17px Georgia'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(30,20,10,.85)'; c.fillStyle = '#fff8e6';
          const nx = Math.max(70, Math.min(G.VW - 70, n.px - cam[0])), ny = n.py - cam[1] + 22; c.strokeText(G.tr(n.name), nx, ny); c.fillText(G.tr(n.name), nx, ny); }
      },
      // for tests and scripted scenes
      aim() { if (D) updateCamera(); }, talkTo,
      near(r) { return def.npcs.filter(n => !n.hidden && Math.hypot(n.px - D.x, n.py - D.y) < (n.reach || r || 58)).sort((a, b) => (!!a.door - !!b.door) || Math.hypot(a.px - D.x, a.py - D.y) - Math.hypot(b.px - D.x, b.py - D.y)); },
      get davis() { return D; }, get camera() { return cam; }, get walking() { return !!target; }, get foes() { return foes; }, place(x, y, dir) { D.x = x; D.y = y; if (dir) D.dir = dir; updateCamera(); },
      respawn() {
        const p=def.spawns.west || def.spawns.start;
        D.x=p[0]; D.y=p[1]; D.dir=p[2] || 'down'; D.kx=D.ky=0; D.slow=D.swing=0; D.inv=1.6;
        target=null; inZone=new Set(def.zones.filter(z=>inside(z))); motion.reset(D.x,D.y); updateCamera();
        G.S.pos[def.id]=[Math.round(D.x),Math.round(D.y),D.dir];
      },
      walkable: (px, py) => free(px, py),
      tileAt: (px, py) => grid ? tile(Math.floor(px / T), Math.floor(py / T)) : 'g',
      get cam() { return cam; },
      setTile(x, y, t) { if (!grid) build(); grid[y][x] = t; },
      go(x, y) { target = routeTo(x, y); }
    };
    function inside(z) { return D && D.x >= z.x * T && D.x < (z.x + z.w) * T && D.y >= z.y * T && D.y < (z.y + z.h) * T; }
    function star(c, x, y) {
      const a = (G.t * 6) % 6.28; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffe14a';
      c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 4 : 11; c.lineTo(Math.cos(i * .785) * r, Math.sin(i * .785) * r); } c.fill(); c.restore();
    }
    function drawNpc(c, n) {
      if (n.door) {
        c.save(); c.strokeStyle = '#f1d17c'; c.lineWidth = 2;
        c.fillStyle = 'rgba(33,23,15,.65)';
        G.rr(c,n.px-17,n.py-33,34,26,5); c.fill(); c.stroke();
        c.fillStyle = '#ffe6a3'; c.font = 'bold 20px Georgia'; c.textAlign = 'center';
        c.fillText('↪',n.px,n.py-13); c.restore(); return;
      }
      G.idleSprite(c, n.spr, n.px, n.py, n.sw || G.npcH(n, def) * 40 / 56, G.npcH(n, def), n.drawFn ? k => n.drawFn(k, G.t) : k => G.chibi(k, n.pal, n.dir || 'down', 0, n.opts));
      if (n.mark && !G.titleLive && n.mark()) {
        const pose = G.npcPose(n.spr,n.px,n.py,G.npcH(n, def),false);
        const px=n.px+(pose ? pose.offsetX : 0), py=n.py+(pose ? pose.offsetY : 0);
        const y = py - (G.npcH(n, def)) - 14 + Math.sin(G.t * 4) * 3;
        c.fillStyle = '#ffd94a'; G.rr(c, px - 8, y - 12, 16, 22, 4); c.fill(); c.strokeStyle = '#7a4a10'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#7a2a10'; c.font = 'bold 16px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', px, y);
      }
    }
    function drawDavis(c) {
      if (D.inv > 0 && Math.floor(D.inv * 12) % 2) c.globalAlpha = .5;
      const slot = 'spr-davis-' + D.dir + '.png';
      const sheetSlot = 'spr-davis-' + D.dir + '-walk.png';
      const CH = def.charH || 56; // character height on this map
      G.groundShadow(c,D.x,D.y,CH);
      if (G.img(sheetSlot) && G.drawSheet && D.step > 0 && G.motionEnabled() && !G.busy()) G.drawSheet(c, sheetSlot, 4, Math.floor(D.step * 9) % 4, D.x, D.y, CH);
      else G.sprite(c, slot, D.x, D.y, CH * 40 / 56, CH, k => G.chibi(k, G.PAL.davis, D.dir, D.step, { bag: true }));
      c.globalAlpha = 1;
      if (D.swing > 0) { // satchel swing arc
        const f = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 }[D.dir], p = 1 - D.swing / .28;
        c.strokeStyle = 'rgba(255,240,200,.9)'; c.lineWidth = 5; c.beginPath(); c.arc(D.x, D.y - 18, 30, f - 1 + p * .6, f + .2 + p * .8); c.stroke();
        const a = f - 1 + p * 2; c.fillStyle = '#7b4a22'; G.rr(c, D.x + Math.cos(a) * 30 - 7, D.y - 18 + Math.sin(a) * 30 - 7, 14, 14, 3); c.fill();
      }
      if (D.slow > 0) { // dizzy stars
        for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.1; c.fillStyle = '#ffe14a'; c.font = '12px serif'; c.textAlign = 'center'; c.fillText('★', D.x + Math.cos(a) * 14, D.y - 64 + Math.sin(a) * 4); }
      }
    }
    return scene;
  };

})();

;
/* ===== side.js ===== */
/* Davis on a phone · scenes seen from the side. Same rooms, people and puzzles as the computer game (content/ files).
   Held upright, the scene fills the upper half; the lower half (#deck, controls.js) lists what Davis can see as big buttons. */
(function () {
  const G = window.G;

  // How much bigger than the old size people are drawn in each side scene, so a door is a bit taller than a grown-up
  // and a desk comes to Davis's waist. Measured against doors, desks and barrels in each painting.
  G.SIDE_PEOPLE_SCALE = { default: 1.3, england: 1.4 };
  G.sideScaleFor = def => def.peopleScale || G.SIDE_PEOPLE_SCALE[def.id] || (/^england-/.test(def.id) && G.SIDE_PEOPLE_SCALE.england) || G.SIDE_PEOPLE_SCALE.default;
  G.makeSide = function (def) {
    // Davis is 16: draw him about 90% of a grown-up's height, close to the street maps (Gabriel, 2026-12-23; was .87)
    if (!def._kidSized) { def._kidSized = true; def.davisH = Math.round(def.davisH * .96); }
    const totalW = def.panels.length * def.panelW;
    let D, cam = 0, pending = null, quiet = false, edge = 0, clicked = false;
    const motion = G.makeMotionTrack(true);
    const aim = () => { if (D) cam = totalW <= G.VW ? (totalW - G.VW) / 2 : Math.max(0, Math.min(totalW - G.VW, D.x - G.VW / 2)); };
    const regionAt = x => (def.regions || []).find(r => x >= r.from && x < r.to);
    const vis = h => !h.hidden || !h.hidden();
    const contains=(b,x,y)=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h;
    // the floor band belongs to walking: a click there walks Davis to that spot unless it lands on a person
    // (big objects such as the engine, the bales or the cargo used to swallow floor clicks and pull Davis back to them)
    const FLOOR = 46;
    const hsAt = (wx, wy) => def.hotspots.filter(vis).reverse().find(h=>h.actorBounds && contains(h.actorBounds,wx,wy))
      || (wy >= def.groundY - FLOOR && !(G.S.sel) ? def.hotspots.filter(vis).find(h => h.id === 'exit' && contains(h,wx,wy)) || null
        : def.hotspots.filter(vis).reverse().find(h => contains(h,wx,wy)));

    const exitHs = () => def.hotspots.find(h => h.id === 'exit' && vis(h));
    // Davis can always walk out: the exit works with an item in hand, and walking into the left end of the floor leaves too.
    function goOut() { const h = exitHs(); if (!h || !h.act) return; G.S.sel = null; G.drawInv(); D.tx = null; pending = null; h.act(); }
    // Where to stand for a hotspot. For a wide thing (an engine, bales, a shelf) any spot in front of it will do,
    // so Davis uses it from where he is and is not pulled back to the middle.
    function standAt(h) {
      if (h.actorBounds || h.w < 200 || h.at < h.x || h.at > h.x + h.w) return h.at;
      return Math.max(h.x + 40, Math.min(h.x + h.w - 40, D.x));
    }
    function act(h) {
      if (h.id === 'exit') return goOut();
      const sel = G.S.sel;
      const region = regionAt(D.x);
      if (sel && region && region.noUse) { G.S.sel=null;G.drawInv();G.say([{who:'Davis',text:region.noUse}]);return; }
      if (sel) {
        G.S.sel = null; G.drawInv();
        if (!(h.use && h.use(sel))) { G.sfx('no'); G.say([{ who: 'Davis', text: (def.noUse || ((it, hs) => `The ${it} doesn’t help with the ${hs}.`))(G.ITEMS[sel].name.toLowerCase(), h.name.toLowerCase()) }]); }
        return;
      }
      if (h.act) h.act(); else G.say([{ who: 'Davis', text: typeof h.look === 'function' ? h.look() : h.look }]);
    }
    function walkTo(x, then) {
      D.tx = Math.max(def.minX, Math.min(def.maxX, x)); pending = then || null; clicked = true;
      if (!regionAt(D.x)?.quiet && !regionAt(D.tx)?.quiet) motion.target(D.tx, def.groundY);
      if (Math.abs(D.tx - D.x) < 6) { D.tx = null; const p = pending; pending = null; if (p) p(); }
    }

    const scene = {
      def,
      enter(arg) {
        D = { y:def.groundY, x: arg === 'right' ? def.maxX - 40 : def.startX, tx: null, face: 1, walk: 0 };
        if (G.S.pos[def.id] && arg !== 'fresh') {D.x=G.S.pos[def.id][0];D.y=Math.max(def.groundY-48,Math.min(def.groundY+14,G.S.pos[def.id][1] || def.groundY));}
        // coming back in: start a few steps inside, not on the doorstep
        const ex = exitHs(); if (ex && Math.abs(D.x - ex.at) < 60 && D.x < def.startX) D.x = def.startX;
        edge = 0; (def.barriers || []).forEach(b => { b._told = false; });
        G.layout(); aim();
        quiet = !!regionAt(D.x)?.quiet;
        motion.reset(D.x,def.groundY);
        G.setPlace(def.name); G.bar(true); G.song(quiet ? null : def.song);
        G.setGoal(def.goal ? def.goal() : '');
        if (def.onEnter) def.onEnter();
      },
      leave() { G.S.pos[def.id] = [Math.round(D.x),Math.round(D.y)]; G.save(); },
      update(dt) {
        const beforeX = D.x, beforeY=D.y;
        const k = Object.assign({}, G.keys, G.touchKeys);
        let dir = 0;
        if (k.ArrowLeft || k.a) dir = -1; else if (k.ArrowRight || k.d) dir = 1;
        if (G.stick) { if (Math.abs(G.stick.x) > .35) dir = Math.sign(G.stick.x); if (Math.abs(G.stick.y) > .5) k[G.stick.y < 0 ? 'ArrowUp' : 'ArrowDown'] = true; }
        const vertical = k.ArrowUp || k.w ? -1 : k.ArrowDown || k.s ? 1 : 0;
        if(vertical){D.ty=null;D.y=Math.max(def.groundY-48,Math.min(def.groundY+14,D.y+vertical*75*dt));D.walk+=dt;}
        if (dir) { D.tx = null; D.ty = null; pending = null; clicked = false; D.x = Math.max(def.minX, Math.min(def.maxX, D.x + dir * 190 * dt)); D.face = dir; D.walk += dt; }
        else if (D.tx != null) {
          const d = D.tx - D.x, s = 190 * dt;
          D.face = d > 0 ? 1 : -1; D.walk += dt;
          if (Math.abs(d) <= s) { D.x = D.tx; D.tx = null; D.walk = 0; const p = pending; pending = null; if (p) p(); }
          else D.x += Math.sign(d) * s;
        } else if(!vertical) D.walk = 0;
        // keep walking left at the end of the floor and Davis goes out of the door
        edge = dir < 0 && D.x <= def.minX ? edge + dt : 0;
        if (edge > .12 && exitHs()) { edge = 0; goOut(); return; }
        for(const b of (def.barriers || [])) {
          if ((!b.open || !b.open()) && beforeX <= b.at && D.x > b.at) {
            // stop at the gate and say why: every time for a click, but only once for a held arrow key until Davis steps away
            D.x=b.at;D.tx=null;pending=null;
            if(!b._told || clicked){b._told=true;clicked=false;G.keys={};G.touchKeys={};G.dropStick();if(b.onBlock)b.onBlock();}
          }
          else if(b._told && D.x < b.at-80) b._told=false;
        }
        const nowQuiet=!!regionAt(D.x)?.quiet;if(nowQuiet!==quiet){quiet=nowQuiet;G.song(quiet?null:def.song);}
        aim();
        if(D.ty!=null && !vertical){const dy=D.ty-D.y; D.y+=Math.sign(dy)*Math.min(Math.abs(dy),75*dt); if(Math.abs(dy)<1)D.ty=null;else D.walk+=dt;}
        if (Math.hypot(D.x-beforeX,D.y-beforeY) < .01) D.walk = 0;
        motion.move(D.x,D.y,D.walk > 0,quiet);
        if (dir) motion.clearTarget();
        if (def.onUpdate) def.onUpdate(dt, D);
      },
      key(k) {
        if (k === 'e' || k === 'Enter') {
          const nearby = def.hotspots.filter(vis).filter(h => Math.abs(h.at - D.x) < 90)
            .sort((a,b) => Math.abs(a.at-D.x)-Math.abs(b.at-D.x));
          if (nearby.length === 1) act(nearby[0]);
          else if (nearby.length > 1) G.choose('Davis', 'What would you like to interact with?', nearby.map(h => ({text:h.name,fn:()=>act(h)})).concat([{text:'Not now',fn(){}}]));
        }
      },
      click(x, y) {
        const wx = x + cam, h = hsAt(wx, y);
        if (h) { D.ty = null; walkTo(standAt(h), () => { D.face = (h.x + h.w / 2) >= D.x ? 1 : -1; act(h); }); return; }
        if (G.S.sel) { G.S.sel = null; G.drawInv(); }
        walkTo(wx); D.ty=Math.max(def.groundY-48,Math.min(def.groundY+14,y));
      },
      draw(c) {
        if (G.waiting()) G.fetchPictures(['spr-davis-side.png', 'spr-davis-side-walk.png']);
        G.sidePeopleScale=G.sideScaleFor(def);
        c.save(); c.translate(-cam, 0);
        def.panels.forEach((slot, i) => {
          const x0 = i * def.panelW; const im = G.img(slot); // ask for every panel, so walking never uncovers an empty one
          if (x0 > cam + G.VW || x0 + def.panelW < cam) return;
          if (im) c.drawImage(im, x0, 0, def.panelW, 540);
          G.slotLabel(c, slot, x0 + def.panelW / 2, 20);
        });
        G.drawSceneMotion(c,def);
        motion.draw(c,quiet);
        // Scenery first; people sorted by foot position so crossing depth reads naturally.
        G.sideActorQueue=[];
        def.hotspots.filter(vis).forEach(h=>{if(h.draw){G.sideActorHotspot=h;h.draw(c,G.t);}});
        G.sideActorHotspot=null;
        // people were drawn too small for the painted rooms (Gabriel 2026-12-21); one scale per scene, see G.SIDE_PEOPLE_SCALE
        const playerHeight=def.davisH*G.sidePeopleScale*(1+(D.y-def.groundY)*.0022);
        G.sideActorQueue.push({y:D.y,draw(){
          G.groundShadow(c,D.x,D.y,playerHeight);
          if(D.walk>0 && G.motionEnabled() && !G.busy() && G.img('spr-davis-side-walk.png')){
            c.save();c.translate(D.x,D.y);if(D.face<0)c.scale(-1,1);
            G.drawSheet(c,'spr-davis-side-walk.png',4,Math.floor(D.walk*8)%4,0,0,playerHeight);c.restore();
          }else G.idleSprite(c,'spr-davis-side.png',D.x,D.y,playerHeight*.62,playerHeight,k=>G.sideDavis(k,playerHeight,0),D.face<0);
        }});
        const actors=G.sideActorQueue;G.sideActorQueue=null;
        actors.sort((a,b)=>a.y-b.y).forEach(a=>a.draw());
        if (!quiet && G.showUntil > G.t) def.hotspots.filter(vis).forEach(h => {
          const x = h.x + h.w / 2, y = h.y + Math.min(30, h.h / 2), a = (G.t * 6) % 6.28;
          c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffe14a';
          c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 5 : 13; c.lineTo(Math.cos(i * .785) * r, Math.sin(i * .785) * r); } c.fill(); c.restore();
        });
        c.restore();
        if (!quiet && G.drawGuide) G.drawGuide(c, cam, 0);
        // edge arrows
        c.font = '28px serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,217,74,.9)';
        if (cam > 10) c.fillText('◀', 16, 300);
        if (cam < totalW - G.VW - 10) c.fillText('▶', G.VW - 16, 300);
      },
      respawn() {
        D.x=def.startX; D.y=def.groundY; D.tx=null; D.ty=null; D.walk=0; pending=null;
        aim();
        quiet=!!regionAt(D.x)?.quiet; motion.reset(D.x,D.y);
        G.S.pos[def.id]=[Math.round(D.x),Math.round(D.y)];
      },
      aim,
      // what is in the picture right now, left to right (the way out is a button of its own)
      inView: () => def.hotspots.filter(h => vis(h) && h.name && h.w > 0 && h.id !== 'exit').filter(h => { const b = h.actorBounds || h, x = b.x + b.w / 2; return x > cam + 10 && x < cam + G.VW - 10; }).sort((a, b) => a.at - b.at),
      visit(h) { D.ty = null; walkTo(standAt(h), () => { D.face = (h.x + h.w / 2) >= D.x ? 1 : -1; act(h); }); },
      isQuiet: () => !!regionAt(D.x)?.quiet,
      get davis() { return D; }, get cam() { return cam; }, totalW, walkTo, act
    };
    return scene;
  };
})();

;
/* ===== flashback.js ===== */
/* Davis on a phone · storyteller flashbacks: the picture on top, the conversation below it like a chat,
   so a student can scroll back and read a line again. Recap cards and the quick check fill the screen.
   Same story data, saved progress and rewards as the computer game (see content/*.js: G.flashback(def, done)). */
(function () {
  const G = window.G, $ = G.$;
  let F, done, bi, queue, mode, asked, checkQ, firstTry, wrongOnce, lastLine, feedback;
  function checkpoint(phase) {
    G.S.fbProgress = { id: F.id || 'delhi', phase, feedback, bi, queue: queue || [], line: lastLine, asked: [...(asked || [])], checkQ, firstTry: firstTry || 0, wrongOnce: [...(wrongOnce || [])] }; G.save();
  }
  function pic(slot, band) {
    const u = G.url(slot); $('fbpic').innerHTML = u ? `<div class="img" style="background-image:url('${u}')"></div>` : '';
    $('fbband').textContent = band || '';
    const next = F.beats[bi + 1]; if (next && next.img) G.img(next.img); // fetch the next picture while this one is read
  }
  // the line that was just read moves up into the chat
  function keep() {
    const name = $('fbname').textContent, html = $('fbtext').innerHTML; if (!name || mode !== 'line') return;
    const p = document.createElement('div'); p.className = 'said' + (name === G.tr('Davis') ? ' me' : ''); p.innerHTML = '<b></b><div></div>';
    p.firstChild.textContent = name; p.lastChild.innerHTML = html; $('fblog').appendChild(p);
  }
  const down = () => { const s = $('fbscroll'); requestAnimationFrame(() => { s.scrollTop = Math.max(0, $('fbnow').offsetTop - 8); }); };
  function line(who, text) {
    keep(); lastLine = [who, text];
    $('fbname').textContent = who; $('fbtext').innerHTML = G.both(text); $('fbchoices').innerHTML = ''; $('fbnext').style.display = '';
    $('fbnow').classList.toggle('me', who === 'Davis'); G.sfx('talk'); down();
  }
  function step() {
    if (queue.length) { const [who, text] = queue.shift(); line(who, text); mode = 'line'; checkpoint('line'); return; }
    choices();
  }
  function choices() {
    const b = F.beats[bi]; keep(); mode = 'choice'; $('fbnext').style.display = 'none'; $('fbnow').classList.remove('me');
    $('fbname').textContent = 'What does Davis say?';
    $('fbtext').innerHTML = asked.size ? '<span class="muted">' + G.tr('Ask more, or go on with the story.') + '</span>' : '';
    const box = $('fbchoices'), opts = []; box.innerHTML = '';
    b.asks.forEach((a, i) => { if (!asked.has(i)) opts.push({ text: '“' + a.q + '”', fn: () => {
      asked.add(i); G.S.questions = G.S.questions || [];
      if (!G.S.questions.some(x => x.story === (F.id || 'delhi') && x.beat === bi && x.q === a.q)) G.S.questions.push({ story: F.id || 'delhi', beat: bi, q: a.q });
      G.save(); queue = [['Davis', a.q]].concat(a.a.map(t => [F.who, t])); step();
    } }); });
    if (asked.size || !opts.length) opts.push({ text: bi < F.beats.length - 1 ? 'Go on ▶' : 'Finish the story ▶', go: true, fn: nextBeat });
    opts.forEach(o => {
      const el = document.createElement('button'); el.type = 'button'; el.className = 'choice' + (o.go ? ' go' : ''); el.innerHTML = G.both(o.text);
      el.onclick = e => { e.stopPropagation(); o.fn(); }; box.appendChild(el);
    });
    F._opts = opts; checkpoint('choice'); down();
  }
  const spoken = t => Array.isArray(t) ? t : [F.who, t]; // a story line is the storyteller's, or [who, text]
  function beat(i) {
    bi = i; asked = new Set(); const b = F.beats[i]; pic(b.img, b.band);
    $('fblog').innerHTML = ''; $('fbname').textContent = '';
    queue = b.lines.map(spoken); step();
  }
  function nextBeat() { if (bi < F.beats.length - 1) beat(bi + 1); else recap(); }

  function card(html) {
    $('flash').querySelector('#fbbox').style.display = 'none';
    let el = $('fbcard'); if (!el) { el = document.createElement('div'); el.id = 'fbcard'; $('flash').appendChild(el); }
    el.innerHTML = `<div class="card recap">${G.tr(html)}</div>`; el.scrollTop = 0; return el;
  }
  function recap() {
    mode = 'card'; const r = F.recap;
    const el = card(`<h2>📜 ${r.title}</h2>
      <h3>What happened</h3><ul>${r.ideas.map(t => `<li>${t}</li>`).join('')}</ul>
      <h3>Dates</h3><div class="timeline">${r.timeline.map(([y, t]) => `<div><b>${y}</b><span>${t}</span></div>`).join('')}</div>
      ${r.source ? `<h3>A voice from the time</h3><blockquote class="fbsource">${r.source.intro ? `<p class="muted">${r.source.intro}</p>` : ''}${r.source.quotes.map(q => `<p>“${q}”</p>`).join('')}<cite>${r.source.cite}</cite></blockquote>` : ''}
      <h3>Words to know</h3><p class="muted">Tap a word to see what it means.</p>
      <div class="chips">${r.terms.map(([t], i) => `<button type="button" class="chip" data-i="${i}" aria-expanded="false">${t}</button>`).join('')}</div>
      <div class="chipdef" aria-live="polite"></div>
      <div class="btns"><button type="button" class="btn" id="fbgo">Quick check ▶</button></div>`);
    const defs = r.terms.map(([t, d]) => [G.tr(t), G.tr(d)]), out = el.querySelector('.chipdef');
    el.querySelectorAll('.chip').forEach(b => b.onclick = e => {
      e.stopPropagation(); const [t, d] = defs[+b.dataset.i], on = b.getAttribute('aria-expanded') !== 'true';
      el.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-expanded', 'false'));
      b.setAttribute('aria-expanded', String(on)); out.innerHTML = on ? `<b>${t}</b>: ${d}` : ''; if (on) { G.sfx('talk'); out.scrollIntoView({ block: 'nearest' }); }
    });
    el.querySelector('#fbgo').onclick = e => { e.stopPropagation(); startCheck(); }; checkpoint('recap');
  }
  function startCheck() { checkQ = F.check.map((q, i) => i); firstTry = 0; wrongOnce = new Set(); ask(); }
  function ask(savedFeedback) {
    feedback = savedFeedback || null; mode = 'card';
    if (!feedback && !checkQ.length) return finish();
    const qi = feedback ? feedback.qi : checkQ[0], q = F.check[qi], n = feedback ? feedback.number : F.check.length - checkQ.length + 1;
    const el = card(`<h2>✅ Quick check</h2><p class="muted">Question ${Math.min(n, F.check.length)} · Get each one right to finish. A wrong answer comes back at the end.</p>
      <div class="q">${q.q}</div><div class="opts">${q.opts.map((o, i) => `<button type="button" class="choice" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}</div><div id="fbwhy"></div>`);
    function showFeedback() {
      const ok = feedback.answer === q.ok;
      el.querySelectorAll('.choice').forEach(x => { x.disabled = true; });
      el.querySelector(`[data-i="${feedback.answer}"]`).classList.add(ok ? 'right' : 'wrong');
      el.querySelector('#fbwhy').innerHTML = G.tr(`<div class="why">${ok ? '✔ Right. ' : '✘ Not quite. '}${q.why}</div><div class="btns"><button type="button" class="btn" id="fbn">Next ▶</button></div>`);
      el.querySelector('#fbn').onclick = ev => { ev.stopPropagation(); ask(); };
      el.querySelector('.why').scrollIntoView({ block: 'nearest' }); checkpoint('feedback');
    }
    if (feedback) { showFeedback(); return; }
    el.querySelectorAll('.choice').forEach(b => b.onclick = e => {
      e.stopPropagation(); const i = +b.dataset.i;
      if (i === q.ok) { if (G.onQuizCorrect) G.onQuizCorrect(); G.sfx('right'); if (!wrongOnce.has(qi)) firstTry++; checkQ.shift(); }
      else { G.sfx('no'); wrongOnce.add(qi); checkQ.push(checkQ.shift()); }
      feedback = { qi, answer: i, number: n }; showFeedback();
    });
    checkpoint('quiz');
  }
  function finish() {
    G.S.lastCheck = { firstTry, total: F.check.length }; G.S.checks = G.S.checks || {};
    const id = F.id || 'delhi', old = G.S.checks[id];
    G.S.checks[id] = { title: F.recap.title, firstTry: old ? Math.max(old.firstTry, firstTry) : firstTry, total: F.check.length };
    G.S.fbBest = G.S.fbBest == null ? firstTry : Math.max(G.S.fbBest, firstTry); G.save();
    const el = card(`<h2>🌟 Story complete</h2><p>You got <b>${firstTry} of ${F.check.length}</b> right on the first try.</p>${F.rewardHtml || ''}
      <div class="btns"><button type="button" class="btn" id="fbend">Back to ${F.backTo || 'the map'} ▶</button><button type="button" class="btn alt" id="fbexport">Export my work</button></div>`);
    el.querySelector('#fbexport').onclick = e => { e.stopPropagation(); G.exportWork(F); };
    el.querySelector('#fbend').onclick = e => { e.stopPropagation(); close(); }; checkpoint('finish');
  }
  function shut() {
    delete G.S.fbProgress; G.save(); $('flash').classList.add('hidden'); $('flash').innerHTML = ''; G.fbKey = null; if (G.stopSpeech) G.stopSpeech();
    if (G.scene && G.scene.def && G.scene.def.song) G.song(G.scene.def.song);
  }
  function close() { shut(); const d = done; done = null; if (d) d(firstTry); }
  G.flashbackLeave = function () { if ($('flash').classList.contains('hidden')) return; shut(); done = null; };
  G.flashbackId = () => ($('flash').classList.contains('hidden') || !F) ? null : (F.id || 'delhi');
  G.flashback = function (def, cb) {
    F = def; done = cb; bi = 0; queue = []; firstTry = 0; checkQ = null; wrongOnce = new Set(); feedback = null; mode = '';
    const resume = G.S.fbProgress && G.S.fbProgress.id === (F.id || 'delhi') ? G.S.fbProgress : null, fl = $('flash'); fl.classList.remove('hidden');
    fl.innerHTML = `<div id="fbpic"></div><div id="fbband"></div><div id="fbbox"><div id="fbscroll"><div id="fblog"></div><div id="fbnow"><div id="fbname"></div><div id="fbtext"></div><div id="fbchoices"></div></div></div><button type="button" id="fbnext">Next ▶</button></div>`;
    fl.querySelector('#fbnext').onclick = e => { e.stopPropagation(); if (mode === 'line') step(); };
    $('fbpic').onclick = $('fbnow').onclick = () => { if (mode === 'line') step(); };
    G.fbKey = k => {
      if (mode === 'line' && (k === 'Enter' || k === ' ' || k === 'e')) step();
      else if (mode === 'choice' && /^[1-9]$/.test(k)) { const o = F._opts[+k - 1]; if (o) o.fn(); }
      else if (mode === 'card' && (k === 'Enter' || k === ' ')) { const n = $('fbn') || $('fbgo') || $('fbend'); if (n) n.click(); }
    };
    G.song(def.song || '');
    if (!resume) return beat(0);
    bi = Math.max(0, Math.min(F.beats.length - 1, resume.bi || 0)); asked = new Set(resume.asked || []); queue = resume.queue || []; checkQ = resume.checkQ; firstTry = resume.firstTry || 0; wrongOnce = new Set(resume.wrongOnce || []);
    pic(F.beats[bi].img, F.beats[bi].band);
    const fb = resume.feedback, goodFb = Array.isArray(checkQ) && fb && F.check[fb.qi] && Number.isInteger(fb.answer) && fb.answer >= 0 && fb.answer < F.check[fb.qi].opts.length;
    if (resume.phase === 'line' && resume.line) { line(...resume.line); mode = 'line'; }
    else if (resume.phase === 'choice') choices();
    else if (resume.phase === 'recap') recap();
    else if (resume.phase === 'feedback' && goodFb) ask(fb);
    else if ((resume.phase === 'quiz' || resume.phase === 'feedback') && Array.isArray(checkQ)) ask();
    else if (resume.phase === 'finish') finish();
    else beat(0);
  };
  G.fbState = () => ({ bi, mode, asked: asked ? asked.size : 0, left: checkQ ? checkQ.length : null });
})();

;
/* ===== content/assets.js ===== */
/* Davis Unit 4 slice · every picture slot the game looks for in assets/.
   Drop a PNG with exactly this file name into assets/ and the game uses it instead of the placeholder.
   tools/make-prompts.js turns this list into ART-PROMPTS.md (the ChatGPT prompt list). */
(function () {
  const DAVIS = 'Davis, a 16-year-old Black teenage boy from Alexandria, Virginia, whose family is from Zimbabwe: short black hair, warm brown skin, orange hoodie, blue jeans, white sneakers, a brown canvas satchel worn across his body';
  const COZY = 'Cozy top-down pixel-art game map in the style of Stardew Valley (HD version): three-quarter top-down view, soft warm colors, crisp clean pixel art at roughly 32-pixel tiles, gentle shadows, no text, no labels, no UI, no people or animals.';
  const TOP = 'Single cozy pixel-art game character sprite in the style of Stardew Valley (HD version), three-quarter top-down view, full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const SIDE = 'Painted storybook adventure-game background, side view like a classic King’s Quest point-and-click scene, warm painterly digital painting, eye-level camera, a clear open walking strip of ground along the bottom fifth of the image, no people, no animals, no text or readable signs.';
  const SIDECHAR = 'Painted full-body character for a point-and-click adventure game, side view facing RIGHT, same warm painterly storybook style as a King’s Quest background, standing, whole body from head to feet filling the full height of the image, head near the top edge, feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const ANIME = 'Anime-style illustration in the art style of the “Davis and the Dispatches” decolonization chapters: clean line art, soft cel shading, cinematic lighting, gentle and respectful tone, historically grounded 19th-century North Indian setting with accurate clothing and architecture, no text, no speech bubbles, no captions.';
  const FACE = 'Anime-style bust portrait for a dialogue box, head and shoulders, facing the viewer at a slight angle, friendly expression, clean line art and soft cel shading (the Davis decolonization art style), plain soft warm background, no text.';
  const ICON = 'Single game inventory icon, painted in a warm storybook style, the object alone, centered, filling about 80% of the image, transparent background, no text, no border.';

  G.ASSET_SPEC = [
    // ---------- world map ----------
    { file: 'worldmap-unit4.png', size: '1536x1024', part: 'World map', use: 'The Mario 3-style world map (drawn 960x540; the top and bottom are trimmed a little, so keep important things in the middle).',
      prompt: 'A cheerful world map for a game, in the style of the Super Mario Bros. 3 world map: bold outlines, rounded cartoon continents, bright blue ocean with little wave marks, small hills, trees and tiny buildings as decoration. Layout like a real world map: North America on the far left, Europe at the top just right of center, Africa in the lower middle, South Asia (India) and East Asia (China, Japan) on the right. Leave the land mostly open: the game draws its own dots and paths on top. No text, no labels, no dots, no paths, no characters.' },

    // ---------- Alexandria hub ----------
    { file: 'map-hub-classroom.png', size: '1536x1024', part: 'Alexandria hub', use: 'Earth Science classroom at Alexandria City High School, top-down (drawn 1440x960; walls line up with the game’s wall map).',
      prompt: COZY + ' A modern high school Earth Science classroom seen from above: a whiteboard wall across the top with a world map poster, a teacher desk at the top left, rows of student desks (two-seat lab tables) in the middle, a window wall on the right with a view of a small city (Alexandria, Virginia), shelves with rock samples and plants, a door at the bottom center. One student desk right of center has a small glass terrarium on it. Wooden floor.' },

    // ---------- Delhi cozy map ----------
    { file: 'map-delhi.png', size: '1536x1024', part: 'Delhi cozy map', use: 'Delhi in 1886, top-down (drawn 1920x1280). After it is made, Claude lines up the walls to match the picture.',
      prompt: COZY + ' Old Delhi, India, in the 1880s. Layout: a wide dusty road runs left to right across the middle; at the top center a large Mughal-style bazaar building with a big arched gateway facing the road (the Chandni Chowk bazaar); at the top left a pink-sandstone haveli house; at the lower left a small mud-brick house with a courtyard and a wooden handloom outside; a huge banyan tree in the lower middle, a stone well beside it; small fruit and spice stalls with striped awnings along the road; on the right side a wooden fence with a gate across the road, and beyond it a brick railway station, a platform and railway tracks running top to bottom; the Yamuna river along the bottom edge. Warm afternoon light.' },

    // ---------- bazaar landmark (side view, 3 panels) ----------
    { file: 'bazaar-1.png', size: '1536x1024', part: 'Bazaar landmark (side view)', use: 'Left third of the bazaar scene. The three bazaar pictures sit side by side, so the right edge of this one should flow into the next.',
      prompt: SIDE + ' Inside the Chandni Chowk bazaar in Delhi, 1880s, part 1 of 3 (left). On the far left, a big carved stone archway leading out to the street. In the middle, a chai stall: a wooden counter with a brass kettle on a small charcoal stove, clay cups, sacks of tea. On the right, a striped cloth awning stretched high over a shop front (a monkey will be drawn sitting on it by the game). Busy market feel, hanging lanterns, warm dusty light.' },
    { file: 'bazaar-2.png', size: '1536x1024', part: 'Bazaar landmark (side view)', use: 'Middle third of the bazaar scene; flows from bazaar-1 and into bazaar-3.',
      prompt: SIDE + ' Inside the Chandni Chowk bazaar in Delhi, 1880s, part 2 of 3 (middle), continuing the same street from the left. A cotton trader’s yard: big bales of raw white cotton wrapped in burlap and rope, stacked high on the left and middle; on the right, a large hanging balance scale with two brass pans on a wooden beam, with an empty spot where a brass weight should be. Wooden carts, ropes, warm dusty light.' },
    { file: 'bazaar-3.png', size: '1536x1024', part: 'Bazaar landmark (side view)', use: 'Right third of the bazaar scene; flows from bazaar-2.',
      prompt: SIDE + ' Inside the Chandni Chowk bazaar in Delhi, 1880s, part 3 of 3 (right), continuing the same street. A cloth shop: wooden shelves stacked with neat, identical bolts of plain factory-made cotton cloth in white and soft colors; a low platform with cushions where the merchant sits; on the right wall, a painted shop sign showing a smoking factory chimney (no words). A stone wall closes the street on the far right.' },

    // ---------- flashback (anime) ----------
    { file: 'fb-weaver-1.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 1: Sushila’s grandmother weaving, about 1800.',
      prompt: ANIME + ' A young Indian woman weaver in about 1800 sits at a wooden pit handloom in a sunlit courtyard in Delhi, weaving fine white cotton cloth. Finished bolts of patterned cloth are stacked beside her; a little girl watches. Proud, peaceful mood.' },
    { file: 'fb-weaver-2.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 2: the early 1800s, Company ships and British mills.',
      prompt: ANIME + ' A split scene. Left: an East India Company sailing ship at a busy Indian harbor being loaded with bales of raw cotton by dock workers. Right: inside a huge smoky British textile mill in Manchester, rows of iron spinning and weaving machines driven by belts, tall chimneys outside the windows. Gray, mechanical mood on the right, warm colors on the left.' },
    { file: 'fb-weaver-3.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 3: 1857, the rebellion reaches Delhi. Keep it calm, no violence or blood.',
      prompt: ANIME + ' May 1857: Indian sepoy soldiers in red coats and white trousers, carrying muskets, march across a bridge of boats toward the red sandstone walls of Delhi at dawn, crowds watching from the riverbank. Tense, serious mood, no fighting, no blood, no injuries shown.' },
    { file: 'fb-weaver-4.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 4: the British Raj, railways and telegraph.',
      prompt: ANIME + ' India under the British Raj in the 1870s: a steam train crosses a long iron bridge over a river; telegraph poles and wires run beside the track; on the near side, Indian farmers load sacks of cotton and crates of tea onto a goods wagon while a British official in a white suit and sun helmet checks a ledger. Bright but bittersweet mood.' },
    { file: 'fb-weaver-5.png', size: '1536x1024', part: 'Flashback: Sushila the weaver', use: 'Beat 5: Delhi 1886, Sushila tells Davis about the Indian National Congress.',
      prompt: ANIME + ' Delhi, 1886, golden evening. An older Indian woman weaver (gray hair, red sari with a gold border) sits beside a quiet handloom and talks with ' + DAVIS + '. In a small inset in the upper corner: a group of Indian men in 1880s formal dress (coats, turbans) meeting around a table in a Bombay hall. Hopeful mood.' },

    // ---------- top-down sprites ----------
    { file: 'spr-davis-down.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking toward the camera (drawn about 40x56).', prompt: TOP + ' ' + DAVIS + '. Facing down, toward the viewer.' },
    { file: 'spr-davis-up.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking away (back view).', prompt: TOP + ' ' + DAVIS + '. Facing up, away from the viewer: we see his back and the satchel strap.' },
    { file: 'spr-davis-left.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking left.', prompt: TOP + ' ' + DAVIS + '. Facing left, side view.' },
    { file: 'spr-davis-right.png', size: '1024x1024', part: 'Top-down sprites', use: 'Davis walking right.', prompt: TOP + ' ' + DAVIS + '. Facing right, side view.' },
    { file: 'spr-teacher.png', size: '1024x1024', part: 'Top-down sprites', use: 'The Earth Science teacher (Alexandria).', prompt: TOP + ' Ms. Coughlin, a white woman in her fifties with a chin-length brown bob, round thin glasses, an open tan cardigan and a dark green button shirt (match assets/face-teacher.png), brown trousers, holding a clipboard. Facing down.' },
    { file: 'spr-classmate.png', size: '1024x1024', part: 'Top-down sprites', use: 'Jaylen, Davis’s classmate (Alexandria).', prompt: TOP + ' A teenage boy in a purple hoodie and dark jeans with a backpack, curly black hair. Facing down.' },
    { file: 'spr-terrarium.png', size: '1024x1024', part: 'Top-down sprites', use: 'The glowing terrarium on Davis’s desk.', prompt: 'Single cozy pixel-art game object in the style of Stardew Valley (HD version), three-quarter top-down view: a small glass terrarium with moss, a fern and stones inside, glowing with soft green magical light. Centered, bottom edge touching the bottom of the image, transparent background, no text.' },
    { file: 'spr-weaver.png', size: '1024x1024', part: 'Top-down sprites', use: 'Sushila the weaver (storyteller).', prompt: TOP + ' An older Indian woman weaver in 1880s Delhi: gray hair in a bun, red cotton sari with a gold border draped over her head, a spindle in one hand. Facing down.' },
    { file: 'spr-kid.png', size: '1024x1024', part: 'Top-down sprites', use: 'Arjun, a boy in Delhi who gives tips.', prompt: TOP + ' A cheerful Indian boy of about ten in 1880s Delhi: plain cream kurta, brown dhoti, barefoot, short black hair, holding a kite. Facing down.' },
    { file: 'spr-guard.png', size: '1024x1024', part: 'Top-down sprites', use: 'Mr. Singh, the railway gatekeeper.', prompt: TOP + ' An Indian Sikh railway gatekeeper in the 1880s: dark blue uniform coat with brass buttons, dark blue turban, neat beard, holding a ticket punch. Facing down.' },
    { file: 'spr-soot.png', size: '1024x1024', part: 'Top-down sprites', use: 'Enemy: soot sprite, a grumpy puff of coal smoke from the trains.', prompt: TOP.replace('character sprite', 'enemy sprite').replace('full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge', 'centered, filling most of the image') + ' A small, round, grumpy cloud of black coal smoke with glowing yellow eyes and tiny orange ember sparks, cute rather than scary. Floating.' },
    { file: 'spr-monkey.png', size: '1024x1024', part: 'Top-down sprites', use: 'Enemy: a cheeky market monkey that grabs at Davis’s bag.', prompt: TOP.replace('character sprite', 'animal sprite') + ' A cheeky rhesus macaque monkey with brown fur, pink face and a curled tail, crouched and ready to pounce. Facing down.' },

    // ---------- side-view characters (bazaar) ----------
    { file: 'spr-davis-side.png', size: '1024x1536', part: 'Side-view characters', use: 'Davis in the bazaar (drawn about 118x190; flipped for walking left).', prompt: SIDECHAR + ' ' + DAVIS + '.' },
    { file: 'spr-chai.png', size: '1024x1536', part: 'Side-view characters', use: 'The chai seller.', prompt: SIDECHAR.replace('facing RIGHT', 'facing LEFT') + ' A smiling middle-aged Indian woman chai seller in 1880s Delhi: teal cotton sari, yellow shawl, holding a brass kettle and a clay cup.' },
    { file: 'spr-trader.png', size: '1024x1536', part: 'Side-view characters', use: 'The cotton trader.', prompt: SIDECHAR.replace('facing RIGHT', 'facing LEFT') + ' A worried Indian cotton trader in 1880s Delhi: cream kurta and dhoti, red turban, gray mustache, holding an account book.' },
    { file: 'spr-merchant.png', size: '1024x1536', part: 'Side-view characters', use: 'The cloth merchant.', prompt: SIDECHAR.replace('facing RIGHT', 'facing LEFT') + ' A prosperous Indian cloth merchant in 1880s Delhi: purple long coat (achkan), white turban, holding a bolt of plain white factory cloth.' },
    { file: 'spr-monkey-side.png', size: '1024x1024', part: 'Side-view characters', use: 'The monkey sitting on the awning, holding the brass weight.', prompt: SIDECHAR.replace('standing, whole body from head to feet filling the full height of the image, head near the top edge, feet touching the bottom edge', 'sitting, whole body filling most of the image') + ' A cheeky rhesus macaque monkey sitting and hugging a small shiny brass scale weight to its chest.' },

    // ---------- dialogue faces ----------
    { file: 'face-davis.png', size: '1024x1024', part: 'Dialogue faces', use: 'Davis in the talk box.', prompt: FACE + ' ' + DAVIS + '.' },
    { file: 'face-teacher.png', size: '1024x1024', part: 'Dialogue faces', use: 'The Earth Science teacher.', prompt: FACE + ' Ms. Coughlin, a white woman in her fifties with a chin-length brown bob, round thin glasses, an open tan cardigan and a dark green button shirt (match assets/face-teacher.png).' },
    { file: 'face-classmate.png', size: '1024x1024', part: 'Dialogue faces', use: 'Jaylen.', prompt: FACE + ' A teenage boy with curly black hair in a purple hoodie.' },
    { file: 'face-terrarium.png', size: '1024x1024', part: 'Dialogue faces', use: 'The terrarium when it “speaks”.', prompt: 'A small glass terrarium with moss, a fern and stones, glowing with soft green magical light, close-up, anime style with soft cel shading, plain dark background, no text.' },
    { file: 'face-weaver.png', size: '1024x1024', part: 'Dialogue faces', use: 'Sushila the weaver.', prompt: FACE + ' An older Indian woman weaver in 1880s Delhi: gray hair, kind tired eyes, red sari with a gold border over her head.' },
    { file: 'face-kid.png', size: '1024x1024', part: 'Dialogue faces', use: 'Arjun.', prompt: FACE + ' A cheerful Indian boy of about ten in 1880s Delhi, cream kurta, short black hair.' },
    { file: 'face-guard.png', size: '1024x1024', part: 'Dialogue faces', use: 'Mr. Singh, the gatekeeper.', prompt: FACE + ' An Indian Sikh railway gatekeeper in the 1880s: dark blue turban and uniform with brass buttons, neat beard.' },
    { file: 'face-chai.png', size: '1024x1024', part: 'Dialogue faces', use: 'The chai seller.', prompt: FACE + ' A smiling middle-aged Indian woman chai seller in 1880s Delhi, teal sari, yellow shawl.' },
    { file: 'face-trader.png', size: '1024x1024', part: 'Dialogue faces', use: 'The cotton trader.', prompt: FACE + ' A worried Indian cotton trader in 1880s Delhi, red turban, gray mustache.' },
    { file: 'face-merchant.png', size: '1024x1024', part: 'Dialogue faces', use: 'The cloth merchant.', prompt: FACE + ' A prosperous Indian cloth merchant in 1880s Delhi, white turban, purple coat.' },

    // ---------- items (the era's words and technology) ----------
    { file: 'item-chana.png', size: '1024x1024', part: 'Items', use: 'Roasted chana (chickpeas) from the chai seller.', prompt: ICON + ' A small twist of brown paper filled with roasted chickpeas.' },
    { file: 'item-weight.png', size: '1024x1024', part: 'Items', use: 'Brass scale weight (word: export).', prompt: ICON + ' A heavy old brass scale weight with a little handle on top.' },
    { file: 'item-rupee.png', size: '1024x1024', part: 'Items', use: 'Silver rupee from the 1880s (word: Raj).', prompt: ICON + ' A silver Indian rupee coin from the 1880s showing the profile of an old queen wearing a crown (Queen Victoria), slightly worn.' },
    { file: 'item-cloth.png', size: '1024x1024', part: 'Items', use: 'Mill cloth from Manchester (word: manufactured goods).', prompt: ICON + ' A neatly folded bolt of plain white factory-made cotton cloth tied with string, with a small paper tag.' },
    { file: 'item-ticket.png', size: '1024x1024', part: 'Items', use: 'Railway ticket to the tea hills (word: railroad). Opens the path to the next place.', prompt: ICON + ' An old 1880s cardboard railway ticket, cream colored with a punched hole and a tiny printed steam train, no readable words.' }
  ];
  G.ASSETS = G.ASSET_SPEC.map(a => a.file);
})();

// Additional finished art for motion, atmosphere and the title.
(function () {
  const extras = [
    ...['down','up','left','right'].map(d => ({file:'spr-davis-'+d+'-walk.png',size:'4 horizontal frames',part:'Walk animation',prompt:'Four aligned walking poses of Davis facing '+d+', transparent, matching his original pixel sprite.'})),
    {file:'spr-soot-frames.png',size:'2 horizontal frames',part:'Enemy animation',prompt:'Compressed and expanded soot puff, matching the pixel sprite; transparent.'},
    {file:'spr-monkey-frames.png',size:'2 horizontal frames',part:'Enemy animation',prompt:'Crouch and leap poses of the same pixel monkey; transparent.'},
    {file:'map-delhi-evening.png',size:'1536x1024',part:'Delhi after the story',prompt:'Same Delhi map, every object and open gateway unchanged, golden early evening light.'},
    {file:'title-unit4.png',size:'1536x1024',part:'Title',prompt:'Anime Davis holding the glowing terrarium against a wordless world map, quiet space for the title.'},
    {file:'spr-monkey-fed.png',size:'1024x1024',part:'Changed bazaar prop',prompt:'Same painted monkey holding chickpeas instead of the brass weight; transparent.'}
  ];
  G.ASSET_SPEC.push(...extras); G.ASSETS.push(...extras.map(a=>a.file));
})();
(function(){const extras=[
  {file:'tea-station.png',size:'1536x864',part:'Tea Hills',prompt:'Painted 1886 Darjeeling hill railway station, tea gardens, packing shed and crate; clear floor, no people or text.'},
  {file:'spr-raman.png',size:'1024x1536',part:'Tea Hills',prompt:'Painted full-body Raman: young Indian railway worker, cream kurta and trousers, brown waistcoat, short black hair, small mustache, ledger; facing left, transparent.'},
  {file:'face-raman.png',size:'1024x1024',part:'Tea Hills',prompt:'Painted head-and-shoulders portrait of Raman, same cream kurta, brown waistcoat, short black hair and small mustache.'},
  {file:'spr-mira.png',size:'1024x1536',part:'Tea Hills',prompt:'Painted full-body Mira: Indian tea worker in her thirties, dark green sari, rust-red shawl, black hair in a bun; facing right, transparent.'},
  {file:'face-mira.png',size:'1024x1024',part:'Tea Hills',prompt:'Painted portrait of Mira, same dark green sari, rust-red shawl and black hair in a bun.'},
  {file:'item-tea.png',size:'1024x1024',part:'Tea Hills',prompt:'Painted basket of freshly picked tea leaves; transparent inventory icon.'}
];G.ASSET_SPEC.push(...extras);G.ASSETS.push(...extras.map(x=>x.file));})();

;
/* ===== content/manchester-assets.js ===== */
/* Davis Unit 4 · expansion 1 picture slots: Manchester 1842 (Unit 4.1).
   Same rules as content/assets.js: make the PNG in ChatGPT, save it with exactly this file name in assets/,
   then run `npm run art:prepare` to build the small play copies. Until then the game draws a labelled placeholder.
   tools/make-prompts.js writes these into ART-PROMPTS.md and MANCHESTER-ART-PROMPTS.md. */
(function () {
  const DAVIS = 'Davis, a 16-year-old Black teenage boy from Alexandria, Virginia, whose family is from Zimbabwe: short black hair, warm brown skin, orange hoodie, blue jeans, white sneakers, a brown canvas satchel worn across his body';
  const COZY = 'Cozy top-down pixel-art game map in the style of Stardew Valley (HD version): three-quarter top-down view, soft warm colors, crisp clean pixel art at roughly 32-pixel tiles, gentle shadows, no text, no labels, no UI, no people or animals.';
  const TOP = 'Single cozy pixel-art game character sprite in the style of Stardew Valley (HD version), three-quarter top-down view, full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const SIDE = 'Painted storybook adventure-game background, side view like a classic King’s Quest point-and-click scene, warm painterly digital painting, eye-level camera, a clear open walking strip of ground along the bottom fifth of the image, no people, no animals, no text or readable signs.';
  const SIDECHAR = 'Painted full-body character for a point-and-click adventure game, side view, same warm painterly storybook style as a King’s Quest background, standing, whole body from head to feet filling the full height of the image, head near the top edge, feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const ANIME = 'Anime-style illustration in the art style of the “Davis and the Dispatches” decolonization chapters (warm hand-painted backgrounds like a Studio Ghibli film, clean line art, soft cel shading, cinematic lighting), gentle and respectful tone, historically grounded early 19th-century northern England (Lancashire) with accurate clothing and buildings, no text, no speech bubbles, no captions.';
  const FACE = 'Anime-style bust portrait for a dialogue box, head and shoulders, facing the viewer at a slight angle, friendly expression, clean line art and soft cel shading (the Davis decolonization art style), plain soft warm background, no text.';
  const ICON = 'Single game inventory icon, painted in a warm storybook style, the object alone, centered, filling about 80% of the image, transparent background, no text, no border.';
  const M = 'Manchester 1842';
  const list = [
    // ---------- cozy map ----------
    { file: 'map-manchester.png', size: '1536x1024', part: M + ': cozy map', use: 'Manchester in 1842, top-down (drawn 1920x1280). After it is made, Claude lines up the walls to match the picture.',
      prompt: COZY + ' An English cotton-mill town in 1842, rainy gray-gold light, red brick and wet cobblestones. Layout: a wide cobbled main street runs left to right just above the middle; at the top center a huge six-story red-brick cotton mill with rows of windows and a big arched gate facing the street, a short cobbled yard in front of the gate; to its right a tall brick chimney with gray smoke and a coal yard with black coal heaps behind a low fence; at the top left a plain gray stone chapel; at the right edge a stone platform and railway tracks running top to bottom; at the lower left a long row of small red-brick terraced houses with doorsteps facing a narrow lane; a cast-iron water pump and a small mill office building in the lower middle; a narrow lane runs down from the street to a stone canal wharf with cotton bales and a wooden hand crane; a canal runs along the bottom edge with a long narrow barge moored at the wharf; a strip of scrubby grass and bushes at the lower left beside the canal.' },

    // ---------- mill landmark (side view, 3 panels) ----------
    { file: 'mill-1.png', size: '1536x1024', part: M + ': mill landmark (side view)', use: 'Left third of the mill scene: the yard and gate. The three mill pictures sit side by side.',
      prompt: SIDE + ' A cotton-mill yard in Manchester, 1842, part 1 of 3 (left), drizzly gray morning. On the far left, an iron yard gate leading back to the street. A red-brick wall fills the background, with a small clock tower showing a large white clock face and a brass bell on a bracket beside it. On the right, a heavy arched wooden double door into the mill, set in a stone frame, with a paper notice pinned beside it (no readable words). Wet cobblestones, puddles, a handcart with a sack.' },
    { file: 'mill-2.png', size: '1536x1024', part: M + ': mill landmark (side view)', use: 'Middle third: the engine house. Flows from mill-1 and into mill-3.',
      prompt: SIDE + ' Inside the engine house of a cotton mill, 1842, part 2 of 3 (middle). A giant steam beam engine: a huge iron beam rocking on a tall iron column, a big piston cylinder, and a giant black flywheel; a brick boiler with a glowing firebox door on the left; coal on the floor. High on the right, an iron line shaft runs along the ceiling with leather drive belts dropping down and away to the right. Warm firelight against dark iron and brick, steam and soot in the air.' },
    { file: 'mill-3.png', size: '1536x1024', part: M + ': mill landmark (side view)', use: 'Right third: the spinning room. Flows from mill-2.',
      prompt: SIDE + ' Inside the spinning room of a cotton mill, 1842, part 3 of 3 (right), continuing from the engine house. Long rows of wooden and iron spinning mules with hundreds of white threads stretched across them, leather belts coming down from the ceiling shaft, cotton fluff floating in the hazy light from tall windows, an oily wooden floor. On the far right wall, a framed rules notice (no readable words) and a plain brick end wall.' },

    // ---------- flashback (anime) ----------
    { file: 'fb-martha-1.png', size: '1536x1024', part: M + ': flashback (Martha)', use: 'Beat 1: a Lancashire village about 1797, cottage industry and enclosure.',
      prompt: ANIME + ' A stone cottage in a green Lancashire village around 1797. Inside by the fire, a mother spins thread at a spinning wheel and a father weaves at a wooden handloom; a little girl of five (Martha) winds thread on a bobbin. Through the window, men are building a new hedge and fence across the open common field. Warm, cozy, slightly wistful mood.' },
    { file: 'fb-martha-2.png', size: '1536x1024', part: M + ': flashback (Martha)', use: 'Beat 2: about 1800, the steam mills rise in Manchester.',
      prompt: ANIME + ' Manchester around 1800 seen from a hill: new red-brick mills with tall smoking chimneys rising along a river and a canal, barges loaded with coal, a family with bundles walking down the road toward the town. A small inset shows a gleaming steam engine with a rocking beam and flywheel. Awe-struck, slightly ominous mood.' },
    { file: 'fb-martha-3.png', size: '1536x1024', part: M + ': flashback (Martha)', use: 'Beat 3: 1801, Martha aged nine works as a piecer. Keep it calm: no injuries shown.',
      prompt: ANIME + ' Inside a cotton mill in 1801: a thin nine-year-old girl (Martha) with a white cap and apron, barefoot, reaches carefully to tie a broken thread on a huge spinning mule while it moves; other children work nearby; an overseer with a pocket watch watches from the aisle; early morning light through high windows, a clock showing six. Tired, serious mood, no injuries, no violence.' },
    { file: 'fb-martha-4.png', size: '1536x1024', part: M + ': flashback (Martha)', use: 'Beat 4: 1830 to 1833, reformers and the Factory Act.',
      prompt: ANIME + ' London, 1832: a wood-paneled Parliament committee room where a young mill girl in a shawl speaks calmly to a table of gentlemen in dark coats who are writing notes; through a window, a crowd outside carries a large painted banner showing a child and a mill (no readable words). Hopeful, determined mood.' },
    { file: 'fb-martha-5.png', size: '1536x1024', part: M + ': flashback (Martha)', use: 'Beat 5: Manchester 1842, Martha tells Davis about the Chartists and her son’s locomotives.',
      prompt: ANIME + ' Manchester, 1842, smoky evening. A woman of about fifty (Martha: gray hair under a gray shawl, a plain purple-gray dress) sits on the doorstep of a small brick terraced house and talks with ' + DAVIS + '. Behind them, mill chimneys smoke against an orange sky. A small inset shows a huge crowd carrying an enormous rolled-up petition through a city street, and another inset shows a gleaming green steam locomotive. Bittersweet but hopeful mood.' },

    // ---------- top-down sprites ----------
    { file: 'spr-martha.png', size: '1024x1024', part: M + ': top-down sprites', use: 'Martha (storyteller), drawn about 47x66.', prompt: TOP + ' A woman of about fifty in 1840s Manchester: gray hair in a bun, gray wool shawl over a plain purple-gray dress, white apron, clogs. Facing down.' },
    { file: 'spr-bargeman.png', size: '1024x1024', part: M + ': top-down sprites', use: 'The canal bargeman.', prompt: TOP + ' A big friendly canal bargeman in the 1840s: blue wool jacket, flat cap, brown beard, rolled-up sleeves, heavy boots. Facing down.' },
    { file: 'spr-newsboy.png', size: '1024x1024', part: M + ': top-down sprites', use: 'Tom the newsboy.', prompt: TOP + ' A boy of about eleven in 1840s England: brown jacket, too-big cap, gray trousers, a bundle of newspapers under one arm. Facing down.' },
    { file: 'spr-rat.png', size: '1024x1024', part: M + ': top-down sprites', use: 'Enemy: a wharf rat that nibbles the cotton bales. Cute rather than scary.',
      prompt: TOP.replace('character sprite', 'animal enemy sprite').replace('full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge', 'centered, filling most of the image') + ' A plump gray-brown wharf rat with a long pink tail and a tuft of white cotton in its mouth, cheeky rather than scary.' },
    { file: 'spr-rat-frames.png', size: '2 horizontal frames', part: M + ': top-down sprites', use: 'Rat animation: frame 1 sitting, frame 2 dashing. Each frame the same size, side by side.', prompt: 'Two aligned poses of the same pixel rat as spr-rat.png, side by side in one image: sitting up sniffing, then dashing forward. Transparent background.' },

    // ---------- side-view characters ----------
    { file: 'spr-pike-side.png', size: '1024x1536', part: M + ': side-view characters', use: 'Mr. Pike, the timekeeper (mill yard).', prompt: SIDECHAR + ' Facing LEFT. A thin, stern mill timekeeper in 1842 England: long black coat, tall black hat, a big silver pocket watch in one hand and a ledger under his arm.' },
    { file: 'spr-hughes-side.png', size: '1024x1536', part: M + ': side-view characters', use: 'Mr. Hughes, the engine man (engine house).', prompt: SIDECHAR + ' Facing LEFT. A Black British engine man in 1842 Manchester, middle-aged and friendly: leather apron over a brown work shirt with rolled sleeves, flat cap, grease and coal dust on his hands, a large spanner in one hand.' },
    { file: 'spr-annie-side.png', size: '1024x1536', part: M + ': side-view characters', use: 'Annie, Martha’s granddaughter, a piecer aged twelve (spinning room).', prompt: SIDECHAR + ' Facing LEFT. A twelve-year-old girl mill worker in 1842: red-brown hair tucked under a white cap, plain gray-blue dress and white apron, barefoot, cotton fluff on her sleeves, tired but brave expression.' },
    { file: 'spr-overseer-side.png', size: '1024x1536', part: M + ': side-view characters', use: 'The overseer (spinning room). Strict, but not a cartoon villain.', prompt: SIDECHAR + ' Facing LEFT. A strict mill overseer in 1842: dark purple-gray waistcoat, white shirt, dark trousers, side whiskers, a pocket watch on a chain, arms folded.' },

    // ---------- faces ----------
    { file: 'face-martha.png', size: '1024x1024', part: M + ': dialogue faces', use: 'Martha.', prompt: FACE + ' A woman of about fifty in 1840s Manchester: gray hair, gray wool shawl, kind tired eyes, a small smile.' },
    { file: 'face-bargeman.png', size: '1024x1024', part: M + ': dialogue faces', use: 'The bargeman.', prompt: FACE + ' A big canal bargeman in the 1840s: brown beard, flat cap, blue wool jacket.' },
    { file: 'face-newsboy.png', size: '1024x1024', part: M + ': dialogue faces', use: 'Tom the newsboy.', prompt: FACE + ' A grinning eleven-year-old newsboy in the 1840s with a too-big cap and freckles.' },
    { file: 'face-timekeeper.png', size: '1024x1024', part: M + ': dialogue faces', use: 'Mr. Pike.', prompt: FACE + ' A thin, stern timekeeper in 1840s England: black coat and tall hat, narrow face, checking his pocket watch. Expression strict rather than friendly.' },
    { file: 'face-engineer.png', size: '1024x1024', part: M + ': dialogue faces', use: 'Mr. Hughes.', prompt: FACE + ' A friendly middle-aged Black British engine man in 1840s Manchester: flat cap, coal dust on his cheek, leather apron strap.' },
    { file: 'face-annie.png', size: '1024x1024', part: M + ': dialogue faces', use: 'Annie.', prompt: FACE + ' A twelve-year-old girl mill worker in the 1840s: red-brown hair under a white cap, cotton fluff in her hair, a brave tired smile.' },
    { file: 'face-overseer.png', size: '1024x1024', part: M + ': dialogue faces', use: 'The overseer.', prompt: FACE + ' A strict mill overseer in the 1840s with side whiskers and a dark waistcoat. Expression stern rather than friendly.' },

    // ---------- items ----------
    { file: 'item-pail.png', size: '1024x1024', part: M + ': items', use: 'Annie’s dinner pail.', prompt: ICON + ' A small dented tin dinner pail with a lid and a wire handle.' },
    { file: 'item-cotton.png', size: '1024x1024', part: M + ': items', use: 'Raw cotton sack (word: raw materials).', prompt: ICON + ' A small burlap sack tied with rope, overflowing with fluffy raw white cotton with a few seeds.' },
    { file: 'item-oilcan.png', size: '1024x1024', part: M + ': items', use: 'Oil can (word: steam engine).', prompt: ICON + ' An old brass machine oil can with a long thin spout.' },
    { file: 'item-slip.png', size: '1024x1024', part: M + ': items', use: 'Annie’s fines slip (word: factory system).', prompt: ICON + ' A small yellowed paper slip with a few lines of faded handwriting (not readable) and a red ink stamp.' },
    { file: 'item-drawing.png', size: '1024x1024', part: M + ': items', use: 'Will’s locomotive drawing (word: locomotive). Opens the road to Berlin.', prompt: ICON + ' A partly unfolded sheet of old paper with a neat ink drawing of an 1840s steam locomotive, no readable words.' }
  ];
  G.ASSET_SPEC.push(...list);
  G.ASSETS.push(...list.map(a => a.file));
})();

G.ASSET_SPEC.push({file:'map-manchester-evening.png',size:'1536x1024',part:'Manchester after the story',use:'Same map at dusk; unchanged footprints.',prompt:'Exact Manchester map with evening lighting only, amber windows and slate-blue dusk; no new objects or text.'});G.ASSETS.push('map-manchester-evening.png');

;
/* ===== content/teahills-assets.js ===== */
/* Davis Unit 4 · Tea Hills garden picture slots (Darjeeling 1886, Unit 4.3).
   Same rules as content/assets.js. tools/make-prompts.js writes these into ART-PROMPTS.md and TEAHILLS-ART-PROMPTS.md. */
(function () {
  const DAVIS = 'Davis, a 16-year-old Black teenage boy from Alexandria, Virginia, whose family is from Zimbabwe: short black hair, warm brown skin, orange hoodie, blue jeans, white sneakers, a brown canvas satchel worn across his body';
  const COZY = 'Cozy top-down pixel-art game map in the style of Stardew Valley (HD version): three-quarter top-down view, soft warm colors, crisp clean pixel art at roughly 32-pixel tiles, gentle shadows, no text, no labels, no UI, no people or animals.';
  const TOP = 'Single cozy pixel-art game character sprite in the style of Stardew Valley (HD version), three-quarter top-down view, full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const ANIME = 'Anime-style illustration in the art style of the “Davis and the Dispatches” decolonization chapters (warm hand-painted backgrounds like a Studio Ghibli film, clean line art, soft cel shading, cinematic lighting), gentle and respectful tone, historically grounded 19th-century setting with accurate clothing and buildings, no text, no speech bubbles, no captions.';
  const FACE = 'Anime-style bust portrait for a dialogue box, head and shoulders, facing the viewer at a slight angle, friendly expression, clean line art and soft cel shading (the Davis decolonization art style), plain soft warm background, no text.';
  const ICON = 'Single game inventory icon, painted in a warm storybook style, the object alone, centered, filling about 80% of the image, transparent background, no text, no border.';
  const P = 'Tea Hills 1886';
  const list = [
    { file: 'map-teahills.png', size: '1536x1024', part: P + ': cozy map', use: 'The Darjeeling tea garden, top-down (drawn 1920x1280). After it is made, Claude lines up the walls to match the picture.',
      prompt: COZY + ' A tea garden on a steep Himalayan hillside near Darjeeling, India, in the 1880s, cool misty morning light. Layout: snowy mountain peaks above clouds along the very top edge; below them long curving rows of bright green, flat-topped tea bushes on terraces filling the upper left and upper middle, with a narrow dirt path running straight up the middle between them; a white colonial bungalow with a red roof and a small flower garden at the upper right; a dirt cart road running left to right across the middle; a low gray tea factory building with many windows in the lower middle; small plain workers’ houses in two rows at the lower left; a patch of dark old forest in the lower middle right; a tiny narrow-gauge railway track running top to bottom along the right edge with a little red-brick station and packing shed beside a stone platform at the lower right; a rushing mountain stream along the bottom edge.' },
    { file: 'spr-mira-top.png', size: '1024x1024', part: P + ': top-down sprites', use: 'Mira, the tea picker and storyteller (drawn about 49x68).', prompt: TOP + ' A Nepali tea picker woman in her thirties in 1880s Darjeeling: dark green sari, rust-red shawl, black hair in a bun, a cone-shaped wicker basket on her back held by a strap across her forehead. Facing down.' },
    { file: 'spr-dawa.png', size: '1024x1024', part: P + ': top-down sprites', use: 'Dawa, a boy who gives tips.', prompt: TOP + ' A Nepali boy of about ten in 1880s Darjeeling: rust-red wool tunic, gray trousers, a small knitted cap, a bundle of firewood on his back. Facing down.' },
    { file: 'spr-leech.png', size: '1024x1024', part: P + ': top-down sprites', use: 'Enemy: a land leech on the wet paths. Cute rather than gross.',
      prompt: TOP.replace('character sprite', 'creature enemy sprite').replace('full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge', 'centered, filling most of the image') + ' A small dark olive-green land leech standing up on its tail and stretching toward the viewer, with two tiny cartoon eyes, cheeky rather than gross.' },
    { file: 'spr-leech-frames.png', size: '2 horizontal frames', part: P + ': top-down sprites', use: 'Leech animation: frame 1 stretched up, frame 2 lunging. Each frame the same size, side by side.', prompt: 'Two aligned poses of the same pixel leech as spr-leech.png, side by side in one image: stretched up tall, then lunging forward. Transparent background.' },
    { file: 'face-dawa.png', size: '1024x1024', part: P + ': dialogue faces', use: 'Dawa.', prompt: FACE + ' A cheerful Nepali boy of about ten with a small knitted cap and rosy cheeks.' },
    { file: 'fb-mira-1.png', size: '1536x1024', part: P + ': flashback (Mira)', use: 'Beat 1: Canton about 1800, Britain buys China’s tea with silver.',
      prompt: ANIME + ' The waterfront of Canton (Guangzhou), China, around 1800: a row of foreign trading houses with flags, Chinese junks and a tall British sailing ship on the Pearl River, Chinese merchants weighing tea chests while British traders hand over chests of silver coins. Busy, golden mood.' },
    { file: 'fb-mira-2.png', size: '1536x1024', part: P + ': flashback (Mira)', use: 'Beat 2: opium and the Opium War, 1839–1842. Calm: no fighting shown.',
      prompt: ANIME + ' China, 1839: on a riverbank, Chinese officials in Qing dynasty robes watch workers pour chests of opium into trenches of lime and seawater to destroy it; in the distance, British warships with sails and smoke wait offshore. Serious, tense mood, no fighting, no injuries.' },
    { file: 'fb-mira-3.png', size: '1536x1024', part: P + ': flashback (Mira)', use: 'Beat 3: about 1850, tea plants carried out of China; the hills taken for tea.',
      prompt: ANIME + ' Around 1850: a British plant hunter disguised in Chinese clothes and a shaved head with a queue supervises porters carrying glass plant cases (Wardian cases) full of tea seedlings down a misty Chinese mountain path toward a ship. A small inset shows Himalayan forest being cleared for the first tea rows. Secretive, misty mood.' },
    { file: 'fb-mira-4.png', size: '1536x1024', part: P + ': flashback (Mira)', use: 'Beat 4: the plantations, 1850s–1880s, migrant workers from Nepal.',
      prompt: ANIME + ' A Darjeeling tea plantation in the 1870s: Nepali families walking up a mountain road with bundles to look for work, rows of women pickers with baskets on their backs on the terraces, a British manager in a white suit and sun helmet watching from a horse. Bittersweet mood.' },
    { file: 'fb-mira-5.png', size: '1536x1024', part: P + ': flashback (Mira)', use: 'Beat 5: Darjeeling 1886, Mira and Davis on the terraces; the toy train carries tea chests.',
      prompt: ANIME + ' Darjeeling, 1886, morning mist: a Nepali tea picker woman (Mira: dark green sari, rust-red shawl, basket on her back) talks with ' + DAVIS + ' between rows of tea bushes; below them a tiny blue steam “toy train” loaded with wooden tea chests climbs a zigzag track; snowy Kanchenjunga glows in the distance. Hopeful, thoughtful mood.' },
    { file: 'item-catalog.png', size: '1024x1024', part: P + ': items', use: 'Tea auction catalog (word: plantation). Opens the path to Tokyo.', prompt: ICON + ' A thin printed paper catalog from a 19th-century tea auction, slightly curled, with columns of tiny unreadable numbers and a small tea-leaf emblem.' }
  ];
  G.ASSET_SPEC.push(...list);
  G.ASSETS.push(...list.map(a => a.file));
})();

G.ASSET_SPEC.push({file:'map-teahills-evening.png',size:'1536x1024',part:'Tea garden after the story',use:'Same tea garden after the flashback; unchanged footprints.',prompt:'Exact tea garden map with soft late-afternoon golden light and cool mountain shadows only; no new objects or text.'});G.ASSETS.push('map-teahills-evening.png');

;
/* ===== content/goldcoast-assets.js ===== */
/* Round 3 Africa art slots; prompts generated from the supplied handover. */
(function(){
const list = [
  {
    "file": "map-goldcoast.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Cozy map",
    "use": "The layout in Part 2: castle on the rocks at the upper right, sandy street, market, cocoa store, school, telegraph poles, Nana Ama’s compound, beach and canoes along the bottom. Bright coastal sun.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The layout in Part 2: castle on the rocks at the upper right, sandy street, market, cocoa store, school, telegraph poles, Nana Ama’s compound, beach and canoes along the bottom. Bright coastal sun. Exact 3:2 whole-map layout for a 48x32-tile game: Cape Coast Castle whitewashed walls on a rocky headland in upper right x66%-97%,y2%-36%, arched south-facing gate x78%-83%,y32%-37%; sea at right beyond the rocks. Broad sandy main street across x0%-95%,y44%-55%, connected to gate. School with bell x4%-20%,y15%-37%; telegraph office with wire poles x27%-40%,y19%-37%; cocoa buyer store with sacks/scales veranda x46%-61%,y24%-41%. Cloth/fish/kenkey/palm-oil market stalls x61%-91%,y56%-70%. Nana Ama compound with open courtyard and brass-weight bench under a shade tree x4%-28%,y61%-82%. Beach with fishing canoes/nets y84%-93%; Atlantic surf at bottom y94%-100%. Buildings do not cover roads. Leave broad walkable paths and open courtyards. No text or people. Bright coastal sun. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "map-goldcoast-evening.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Cozy map",
    "use": "The same layout at dusk, with lamps in the windows and an orange sea.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The same layout at dusk, with lamps in the windows and an orange sea. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "castle-1.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Panel",
    "use": "Courtyard: whitewashed walls, sea wall with old cannons, barrels and sacks, a table under an arch.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Courtyard: whitewashed walls, sea wall with old cannons, barrels and sacks, a table under an arch. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "castle-2.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Panel",
    "use": "Telegraph room: a cool office, a brass telegraph key, wires along the ceiling, a wall map, a window to the sea. Flows from castle-1.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Telegraph room: a cool office, a brass telegraph key, wires along the ceiling, a wall map, a window to the sea. Flows from castle-1. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "castle-3.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Panel",
    "use": "The dungeon passage: dim stone, a low arched doorway of light toward the sea at the right. Empty and quiet, with no people. Flows from castle-2.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. The dungeon passage: dim stone, a low arched doorway of light toward the sea at the right. Empty and quiet, with no people. Flows from castle-2. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-1.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Kumasi about 1845: a busy market in front of the king’s palace, gold traders, kente, the Golden Stool carried under a great umbrella in a procession.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Kumasi about 1845: a busy market in front of the king’s palace, gold traders, kente, the Golden Stool carried under a great umbrella in a procession. A young Nana Ama watches the procession. The Golden Stool is a small curved gold-covered Asante ceremonial stool carried respectfully under a large umbrella; nobody sits on it. Woven narrow-strip kente and Asante courtyard architecture. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-2.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Cape Coast Castle seen from canoes on the sea at dusk; an old woman tells a child the story. Calm and sorrowful, with no captives shown.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Cape Coast Castle seen from canoes on the sea at dusk; an old woman tells a child the story. Calm and sorrowful, with no captives shown. Grandmother and young Nana Ama sit safely together in a canoe, clothed, not captives. Cape Coast Castle has whitewashed walls, arched galleries, rocky coast. No dramatic threat. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-3.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "1874: families on a road with bundles and children, smoke far away over hills. No soldiers fighting.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. 1874: families on a road with bundles and children, smoke far away over hills. No soldiers fighting. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-4.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Split scene: European men in a grand Berlin hall around a big map of Africa (seen from behind); and a quiet Asante courtyard with an empty seat where the king sat.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Split scene: European men in a grand Berlin hall around a big map of Africa (seen from behind); and a quiet Asante courtyard with an empty seat where the king sat. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-ama-5.png",
    "size": "1536x1024",
    "part": "Gold Coast 1900: Anime",
    "use": "Dusk: Nana Ama and Davis on a bench in her courtyard, goldweights on a cloth. Small inset: Yaa Asantewaa, a dignified older woman in dark cloth, standing before a crowd. No weapons raised.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Dusk: Nana Ama and Davis on a bench in her courtyard, goldweights on a cloth. Small inset: Yaa Asantewaa, a dignified older woman in dark cloth, standing before a crowd. No weapons raised. Nana Ama: Asante trader aged about sixty, dark brown skin, gray close-cropped hair, gold earrings, kente cloth wrapped over one shoulder as a toga-style dress. Woven narrow-strip geometric kente in gold, red and green; real woven patterns, never random printed stripes. Davis is a Black teenage boy, sixteen, short tightly curled hair, warm brown skin, orange hoodie, blue jeans, white sneakers, brown canvas crossbody satchel. Keep exactly his reference identity. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-ama.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "Nana Ama, facing down.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Nana Ama, facing down. Nana Ama: Asante trader aged about sixty, dark brown skin, gray close-cropped hair, gold earrings, kente cloth wrapped over one shoulder as a toga-style dress. Woven narrow-strip geometric kente in gold, red and green; real woven patterns, never random printed stripes. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-kofi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "Kofi with a ledger.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Kofi with a ledger. Kofi: Ghanaian man aged about twenty-five, dark brown skin, short neat black hair, white shirt and woven cloth wrapper, holding a small ledger, cocoa buyer’s assistant. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-esi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "Esi in a school dress with a slate.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Esi in a school dress with a slate. Esi: Ghanaian schoolgirl aged eleven, dark brown skin, neat black braids, modest late-Victorian school dress, slate under her arm. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-mosquito.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "A cute, round, cartoon mosquito with big eyes and a tiny nose-needle. Not gross.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. A cute, round, cartoon mosquito with big eyes and a tiny nose-needle. Not gross. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-mosquito-frames.png",
    "size": "2 horizontal frames",
    "part": "Gold Coast 1900: Top sprite",
    "use": "The mosquito: wings up, wings down.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. The mosquito: wings up, wings down. Exactly two equal-sized square cells side by side, one complete creature per cell, same individual, same scale and foot baseline, centered in each half, no divider. Poses as specified, no other subjects. Transparent alpha. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-crab.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Top sprite",
    "use": "A cheeky orange sand crab, claws raised.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. A cheeky orange sand crab, claws raised. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-crab-frames.png",
    "size": "2 horizontal frames",
    "part": "Gold Coast 1900: Top sprite",
    "use": "The crab: claws up, scuttling sideways.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. The crab: claws up, scuttling sideways. Exactly two equal-sized square cells side by side, one complete creature per cell, same individual, same scale and foot baseline, centered in each half, no divider. Poses as specified, no other subjects. Transparent alpha. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-quayson-side.png",
    "size": "1024x1536",
    "part": "Gold Coast 1900: Side character",
    "use": "Mr. Quayson, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. Mr. Quayson, facing left. Mr. Quayson: Fante clerk aged forty, dark brown skin, short hair, dark jacket, white shirt, spectacles, store book; composed and capable. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-hammond-side.png",
    "size": "1024x1536",
    "part": "Gold Coast 1900: Side character",
    "use": "Mr. Hammond, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. Mr. Hammond, facing left. Mr. Hammond: British telegraph officer aged thirty, light skin, short brown hair, small mustache, khaki uniform, tired and polite. Sun helmet belongs on the office desk, not on his head. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-ama.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Nana Ama",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Nana Ama Nana Ama: Asante trader aged about sixty, dark brown skin, gray close-cropped hair, gold earrings, kente cloth wrapped over one shoulder as a toga-style dress. Woven narrow-strip geometric kente in gold, red and green; real woven patterns, never random printed stripes. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-kofi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Kofi",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Kofi Kofi: Ghanaian man aged about twenty-five, dark brown skin, short neat black hair, white shirt and woven cloth wrapper, holding a small ledger, cocoa buyer’s assistant. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-esi.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Esi",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Esi Esi: Ghanaian schoolgirl aged eleven, dark brown skin, neat black braids, modest late-Victorian school dress, slate under her arm. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-quayson.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Mr. Quayson",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mr. Quayson Mr. Quayson: Fante clerk aged forty, dark brown skin, short hair, dark jacket, white shirt, spectacles, store book; composed and capable. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-hammond.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Face",
    "use": "Mr. Hammond",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mr. Hammond Mr. Hammond: British telegraph officer aged thirty, light skin, short brown hair, small mustache, khaki uniform, tired and polite. Sun helmet belongs on the office desk, not on his head. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-goldweight.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "A small brass Akan goldweight shaped like a bird.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A small brass Akan goldweight shaped like a bird. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-cocoa.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "Two ripe yellow-orange cocoa pods in a small basket.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. Two ripe yellow-orange cocoa pods in a small basket. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-quinine.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "A small brown glass medicine bottle with a cork (no readable label).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A small brown glass medicine bottle with a cork (no readable label). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-telegram.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "A folded telegraph slip with lines that can’t be read.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A folded telegraph slip with lines that can’t be read. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-atlas.png",
    "size": "1024x1024",
    "part": "Gold Coast 1900: Icon",
    "use": "An old atlas page of Africa divided into colored blocks (no words).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. An old atlas page of Africa divided into colored blocks (no words). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  }
];
G.ASSET_SPEC.push(...list);G.ASSETS.push(...list.map(a=>a.file));
})();

;
/* ===== content/congo-assets.js ===== */
/* Round 3 Africa art slots; prompts generated from the supplied handover. */
(function(){
const list = [
  {
    "file": "map-congo.png",
    "size": "1536x1024",
    "part": "Congo 1897: Cozy map",
    "use": "The layout in Part 3: river and wharf along the bottom with the steamboat at the lower right, the trading house, the white state office with a flagpole, the mission school, a village and cassava gardens at the forest edge along the top. Hazy, humid light.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The layout in Part 3: river and wharf along the bottom with the steamboat at the lower right, the trading house, the white state office with a flagpole, the mission school, a village and cassava gardens at the forest edge along the top. Hazy, humid light. Exact 3:2 whole-map layout for a 48x32-tile game: forest along top y0%-11%; village of round thatched houses/cassava gardens x5%-39%,y12%-30%. Mission school x5%-23%,y32%-43%; Free State white offices and plain blue flag with small gold star, no writing, x37%-52%,y29%-42%; trading-house veranda with baskets/raw rubber and a few ivory tusks x61%-81%,y25%-42%. Broad dirt road across x0%-96%,y45%-56%, exit at left. Clear lane down right to wharf x74%-81%,y54%-74%; market awning near wharf x28%-43%,y66%-78%. Wide brown river along bottom y84%-100%; wooden wharf x58%-96%,y73%-86%; narrow late-1890s river paddle-steamer with low deck, wooden wheelhouse, awning and single smokestack moored lower right x67%-95%,y81%-94%, gangplank joins wharf at x77%-81%,y76%-83%. Do not block streets. Hazy humid daylight. No people or animals. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "map-congo-evening.png",
    "size": "1536x1024",
    "part": "Congo 1897: Cozy map",
    "use": "The same at dusk, with cooking fires and an orange river.",
    "prompt": "Cozy three-quarter top-down pixel-art game map matching the supplied Manchester reference: crisp clean HD pixels, warm colors, gentle shadows, coherent full-map view. No people or animals. The same at dusk, with cooking fires and an orange river. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "boat-1.png",
    "size": "1536x1024",
    "part": "Congo 1897: Panel",
    "use": "Steamboat deck: awning, rubber baskets and ivory tusks stacked, the wide river and forest behind.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Steamboat deck: awning, rubber baskets and ivory tusks stacked, the wide river and forest behind. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "boat-2.png",
    "size": "1536x1024",
    "part": "Congo 1897: Panel",
    "use": "Wheelhouse: big wooden wheel, brass speaking tube, charts pinned up, windows on the river. Flows from boat-1.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Wheelhouse: big wooden wheel, brass speaking tube, charts pinned up, windows on the river. Flows from boat-1. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "boat-3.png",
    "size": "1536x1024",
    "part": "Congo 1897: Panel",
    "use": "Cargo hold: dim, stacked baskets, a hanging lamp, a small desk with a ledger. Flows from boat-2.",
    "prompt": "Warm painted storybook adventure-game background matching the supplied mill reference. Eye-level side view, clear level walking strip across bottom fifth. No people or animals. Cargo hold: dim, stacked baskets, a hanging lamp, a small desk with a ledger. Flows from boat-2. Intended as one of three adjoining 810x540 game panels. Keep level ground at 93% height across every panel and doorways aligned. Empty space along the bottom for overlaid characters. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-1.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "The Kongo river trade long ago: canoes loaded with cloth, salt and copper, and a lively bank market.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. The Kongo river trade long ago: canoes loaded with cloth, salt and copper, and a lively bank market. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-2.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "A calm meeting under a big tree: a European explorer with papers on a folding table, village leaders listening, an interpreter.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. A calm meeting under a big tree: a European explorer with papers on a folding table, village leaders listening, an interpreter. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-3.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "A grand European conference hall with a huge map of Africa, men in frock coats seen from behind.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. A grand European conference hall with a huge map of Africa, men in frock coats seen from behind. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-4.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "A quiet village at dawn: empty rubber baskets by a doorway, a woman looking toward the forest. Sad, with no violence shown.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. A quiet village at dawn: empty rubber baskets by a doorway, a woman looking toward the forest. Sad, with no violence shown. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "fb-nsimba-5.png",
    "size": "1536x1024",
    "part": "Congo 1897: Anime",
    "use": "Dusk on the wharf: Mama Nsimba and Davis sitting on crates, Davis writing in a notebook, the steamboat behind them.",
    "prompt": "Cinematic warm hand-painted anime historical illustration matching the supplied Martha reference, clean linework, soft cel shading, respectful and historically grounded. Dusk on the wharf: Mama Nsimba and Davis sitting on crates, Davis writing in a notebook, the steamboat behind them. Mama Nsimba: Kongo market woman aged about fifty, deep brown skin, warm calm watchful face, patterned woven wrapper and matching head-tie in indigo and rust with restrained geometric lozenges. Holds a tray of cassava bread wrapped in leaves. Davis is a Black teenage boy, sixteen, short tightly curled hair, warm brown skin, orange hoodie, blue jeans, white sneakers, brown canvas crossbody satchel. Keep exactly his reference identity. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-nsimba.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "Mama Nsimba with a tray of cassava bread.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Mama Nsimba with a tray of cassava bread. Mama Nsimba: Kongo market woman aged about fifty, deep brown skin, warm calm watchful face, patterned woven wrapper and matching head-tie in indigo and rust with restrained geometric lozenges. Holds a tray of cassava bread wrapped in leaves. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-lukeni.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "Lukeni holding a dark rubber ball.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Lukeni holding a dark rubber ball. Lukeni: Kongo boy aged nine, deep brown skin, short tightly curled hair, simple ochre cotton shirt and dark knee-length shorts, holding a small dark handmade vine-rubber ball. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-vanacker.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "Mr. Van Acker in white tropical clothes with a ledger.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. Mr. Van Acker in white tropical clothes with a ledger. Mr. Van Acker: Belgian trading-house agent aged forty, light skin, neatly trimmed beard, white tropical suit, ledger. Busy and practical, neutral expression, never a cartoon villain. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-croc.png",
    "size": "1024x1024",
    "part": "Congo 1897: Top sprite",
    "use": "A small, cute, young crocodile with a big toothy grin. Cheeky, not scary.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. A small, cute, young crocodile with a big toothy grin. Cheeky, not scary. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-croc-frames.png",
    "size": "2 horizontal frames",
    "part": "Congo 1897: Top sprite",
    "use": "The crocodile: resting, then snapping forward.",
    "prompt": "One isolated full-body cozy pixel-art game sprite matching the supplied Martha reference. Three-quarter top-down, facing down, readable chunky pixels, complete head and feet, minimal margins, transparent background, no ground or shadow. The crocodile: resting, then snapping forward. Exactly two equal-sized square cells side by side, one complete creature per cell, same individual, same scale and foot baseline, centered in each half, no divider. Poses as specified, no other subjects. Transparent alpha. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-bangura-side.png",
    "size": "1024x1536",
    "part": "Congo 1897: Side character",
    "use": "Captain Bangura at the wheel, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. Captain Bangura at the wheel, facing left. Captain Bangura: Sierra Leonean steamboat pilot aged forty, deep brown skin, navy work cap and blue work shirt, steady competent expression. For the side sprite holds the outer rim of a modest wooden steering wheel; full body visible. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "spr-clerk-side.png",
    "size": "1024x1536",
    "part": "Congo 1897: Side character",
    "use": "The young clerk with a lamp, facing left.",
    "prompt": "One isolated painted full-body character matching the supplied painted character reference, facing left, standing, complete head to feet, filling height with minimal margins. Transparent background, no ground or shadow. The young clerk with a lamp, facing left. The cargo clerk: young Kongo man aged about twenty, deep brown skin, short tightly curled black hair, plain cream cotton shirt, brown trousers and dark suspenders, holding a small oil lamp; thoughtful slightly nervous expression. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-nsimba.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Mama Nsimba",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mama Nsimba Mama Nsimba: Kongo market woman aged about fifty, deep brown skin, warm calm watchful face, patterned woven wrapper and matching head-tie in indigo and rust with restrained geometric lozenges. Holds a tray of cassava bread wrapped in leaves. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-lukeni.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Lukeni",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Lukeni Lukeni: Kongo boy aged nine, deep brown skin, short tightly curled hair, simple ochre cotton shirt and dark knee-length shorts, holding a small dark handmade vine-rubber ball. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-vanacker.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Mr. Van Acker",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Mr. Van Acker Mr. Van Acker: Belgian trading-house agent aged forty, light skin, neatly trimmed beard, white tropical suit, ledger. Busy and practical, neutral expression, never a cartoon villain. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-bangura.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "Captain Bangura",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. Captain Bangura Captain Bangura: Sierra Leonean steamboat pilot aged forty, deep brown skin, navy work cap and blue work shirt, steady competent expression. For the side sprite holds the outer rim of a modest wooden steering wheel; full body visible. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "face-clerk.png",
    "size": "1024x1024",
    "part": "Congo 1897: Face",
    "use": "The clerk",
    "prompt": "Warm anime head-and-shoulders dialogue portrait matching the supplied Martha portrait reference, plain soft warm background, individual dignified face. The clerk The cargo clerk: young Kongo man aged about twenty, deep brown skin, short tightly curled black hair, plain cream cotton shirt, brown trousers and dark suspenders, holding a small oil lamp; thoughtful slightly nervous expression. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-ball.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A small dark rubber ball, slightly uneven, made by hand.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A small dark rubber ball, slightly uneven, made by hand. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-advert.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A colorful 1890s poster of a smiling cyclist on a bicycle with fat tires (no words).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A colorful 1890s poster of a smiling cyclist on a bicycle with fat tires (no words). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-chart.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A rolled river chart tied with string.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A rolled river chart tied with string. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-ledger.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A copied page of columns and tally marks (no readable words).",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A copied page of columns and tally marks (no readable words). No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  },
  {
    "file": "item-notebook.png",
    "size": "1024x1024",
    "part": "Congo 1897: Icon",
    "use": "A worn cloth notebook with a pencil.",
    "prompt": "One isolated warm storybook-painted inventory object, centered, filling 80% of frame, transparent background, no shadow or border. A worn cloth notebook with a pencil. No readable letters, words, numerals, signs, captions, speech bubbles, UI or watermark. Accurate late-nineteenth-century West/Central African setting as specified. People are dignified individuals, never caricatures or exotic stereotypes. No chains, wounds, punishments, weapons in use or suffering shown."
  }
];
G.ASSET_SPEC.push(...list);G.ASSETS.push(...list.map(a=>a.file));
})();

;
/* ===== content/berlin-assets.js ===== */
/* Davis Unit 4 · Berlin 1871 picture slots (Unit 4.2 Nationalism). Same rules as content/assets.js.
   Missing pictures show a stand-in; drop the PNG into assets/ with the exact file name and it appears. */
(function () {
  const DAVIS = 'Davis, a 16-year-old Black teenage boy from Alexandria, Virginia, whose family is from Zimbabwe: short black hair, warm brown skin, orange hoodie, blue jeans, white sneakers, a brown canvas satchel worn across his body';
  const COZY = 'Cozy top-down pixel-art game map in the style of Stardew Valley (HD version): three-quarter top-down view, soft warm colors, crisp clean pixel art at roughly 32-pixel tiles, gentle shadows, no text, no labels, no UI, no people or animals.';
  const TOP = 'Single cozy pixel-art game character sprite in the style of Stardew Valley (HD version), three-quarter top-down view, full body, chibi proportions (big head), centered, the figure fills the whole height of the image with the head near the top edge and the feet touching the bottom edge, transparent background, no text, no ground shadow.';
  const SIDE = 'Single full-body character for a side-view point-and-click adventure scene, painted in the warm storybook style of King’s Quest V/VI remastered, seen from the side facing left, standing, the figure fills the whole height of the image, transparent background, no text, no ground shadow.';
  const PANEL = 'Wide painted background panel for a side-view point-and-click adventure game, in the warm hand-painted storybook style of King’s Quest V/VI remastered, eye-level side view, flat floor along the bottom fifth of the image where characters walk, no people, no text, no UI.';
  const ANIME = 'Anime-style illustration in the art style of the “Davis and the Dispatches” decolonization chapters (warm hand-painted backgrounds like a Studio Ghibli film, clean line art, soft cel shading, cinematic lighting), gentle and respectful tone, historically grounded 19th-century setting with accurate clothing and buildings, no text, no speech bubbles, no captions.';
  const FACE = 'Anime-style bust portrait for a dialogue box, head and shoulders, facing the viewer at a slight angle, friendly expression, clean line art and soft cel shading (the Davis decolonization art style), plain soft warm background, no text.';
  const ICON = 'Single game inventory icon, painted in a warm storybook style, the object alone, centered, filling about 80% of the image, transparent background, no text, no border.';
  const P = 'Berlin 1871';
  const list = [
    { file: 'map-berlin.png', size: '1536x1024', part: P + ': cozy map', use: 'A Berlin street in 1871, top-down (drawn 1920x1280, a 48x32 grid of 40-pixel tiles). Claude lines up the walls after it is made.',
      prompt: COZY + ' Berlin, Prussia, in spring 1871, bright morning, black-white-red flags and garlands on many windows. Layout on a 48 by 32 tile grid: a wide tree-lined cobbled avenue (Unter den Linden) runs left to right across the whole map at rows 14 to 16; at the far left above the avenue, the sandstone Brandenburg Gate with its columns and the four-horse chariot on top (columns 1 to 9, rows 3 to 12); next to it a narrow brick-and-timber print shop with a big front window full of posters (columns 11 to 19); then the cream-coloured Royal Opera House with a green roof (columns 21 to 28); at the upper right, a long red-brick locomotive factory with tall chimneys, a glass roof and a big arched iron gate at the bottom middle of its front (columns 30 to 44, gate at columns 36 to 37, row 11), a short lane leading down from the gate to the avenue; three linden trees on the upper edge of the avenue. Below the avenue: tall grey rental tenement blocks with front steps at the lower left (columns 1 to 12, rows 19 to 24); a cobbled street running down the middle to the river (columns 22 to 24); a round advertising column covered in posters (column 27, rows 17 to 18); a café with a striped awning and little outdoor tables at the lower right (columns 30 to 39); the River Spree with a coal barge and a stone quay along the whole bottom edge (rows 26 to 31). Keep the avenue and the street to the river clear and walkable.' },
    { file: 'map-berlin-evening.png', size: '1536x1024', part: P + ': cozy map', use: 'The same street after Frau Lindner’s story. Same footprints, evening light.',
      prompt: 'Exactly the same Berlin street map as map-berlin.png, every building, tree and path in the same place, but in warm evening light: gas street lamps lit along the avenue, glowing windows, long blue shadows, a few flags taken down. No new objects or text.' },
    { file: 'borsig-1.png', size: '1536x1024', part: P + ': Borsig works (side view)', use: 'Left half of the locomotive works hall (shown 960x540). Gate at the far left, a half-built locomotive in the middle.',
      prompt: PANEL + ' Inside the Borsig locomotive works in Berlin, 1871: a huge brick-and-iron factory hall with a glass roof, smoky light shafts, rails on the floor. At the far left edge a big open wooden gate showing the bright street outside. In the middle an almost finished dark green steam locomotive with red wheels on a track, scaffolding and chains around it. Tools, crates, coal dust.' },
    { file: 'borsig-2.png', size: '1536x1024', part: P + ': Borsig works (side view)', use: 'Right half of the hall (shown 960x540). A furnace at the left, an empty space for Paul in the middle, a wall map at the right.',
      prompt: PANEL + ' Continues the same Borsig locomotive works hall from borsig-1.png (same floor height, same light). At the left a roaring brick furnace with an orange glow and a coal heap; in the middle open floor space with a workbench and drawings pinned up; at the upper right a large framed wall map of the German states in many pastel colours (no readable words) above an office door.' },
    { file: 'spr-lindner.png', pixel: true, size: '1024x1024', part: P + ': top-down sprites', use: 'Frau Lindner, the old printer and storyteller (drawn about 49x68).', prompt: TOP + ' An old German woman printer in 1871 Berlin: grey hair in a bun, dark grey dress, a long ink-stained apron, a dark red shawl, a bundle of newspapers under one arm. Facing down.' },
    { file: 'spr-jan.png', pixel: true, size: '1024x1024', part: P + ': top-down sprites', use: 'Jan, a young Polish factory worker.', prompt: TOP + ' A young Polish factory worker in 1871 Berlin: flat cap, blue-grey work jacket, dark trousers, sandy brown hair, holding a piece of bread. Facing down.' },
    { file: 'spr-greta.png', pixel: true, size: '1024x1024', part: P + ': top-down sprites', use: 'Greta, a schoolgirl of about ten.', prompt: TOP + ' A German schoolgirl of about ten in 1871 Berlin: blond braids, plum-coloured dress, a leather school satchel on her back, holding a small paper flag. Facing down.' },
    { file: 'spr-paul-side.png', size: '1024x1536', part: P + ': side-view people', use: 'Paul, a young engineer at Borsig, standing in the works hall (shown about 112x180).', prompt: SIDE + ' A young German engineer of about 22 in 1871: brown hair, rolled-up white shirt sleeves with oil stains, a grey-blue waistcoat, dark trousers, holding a rolled drawing.' },
    { file: 'face-lindner.png', size: '1024x1024', part: P + ': dialogue faces', use: 'Frau Lindner.', prompt: FACE + ' An old German woman printer with grey hair in a bun, kind sharp eyes, a dark red shawl, a smudge of ink on her cheek.' },
    { file: 'face-jan.png', size: '1024x1024', part: P + ': dialogue faces', use: 'Jan.', prompt: FACE + ' A young Polish factory worker of about 19 with a flat cap, sandy hair and a tired, friendly smile.' },
    { file: 'face-greta.png', size: '1024x1024', part: P + ': dialogue faces', use: 'Greta.', prompt: FACE + ' A curious German schoolgirl of about ten with blond braids and a plum dress.' },
    { file: 'face-paul.png', size: '1024x1024', part: P + ': dialogue faces', use: 'Paul.', prompt: FACE + ' A young German engineer of about 22 with brown hair, an oil smudge on his forehead, white shirt and waistcoat.' },
    { file: 'fb-lindner-1.png', size: '1536x1024', part: P + ': flashback (Frau Lindner)', use: 'Beat 1: 1806 to 1815, after Napoleon; the Grimm brothers; the Congress of Vienna.',
      prompt: ANIME + ' German lands around 1812: in a cosy candle-lit room, two scholars (the Grimm brothers) write down a folk tale told by an old village woman by the fire; through the window, French soldiers of Napoleon march down a German village street. A young girl (the future Frau Lindner) listens from the doorway. Thoughtful mood.' },
    { file: 'fb-lindner-2.png', size: '1536x1024', part: P + ': flashback (Frau Lindner)', use: 'Beat 2: 1834 to the 1840s, the customs union (Zollverein) and the first railways.',
      prompt: ANIME + ' Germany in the late 1830s: a customs barrier pole on a country road is lifted while ox carts loaded with crates roll through; behind it on a hill, an early steam train with open carriages crosses a new stone bridge; merchants in top hats shake hands. Bright, hopeful mood.' },
    { file: 'fb-lindner-3.png', size: '1536x1024', part: P + ': flashback (Frau Lindner)', use: 'Beat 3: March 1848, the revolution; barricades in Berlin. Calm: no fighting shown.',
      prompt: ANIME + ' Berlin, March 1848, night: citizens, students and workers stand on a barricade of carts and paving stones holding black-red-gold flags; a teenage girl printer in an apron hands out freshly printed pamphlets by lantern light. Tense but hopeful mood, no weapons fired, no injuries.' },
    { file: 'fb-lindner-4.png', size: '1536x1024', part: P + ': flashback (Frau Lindner)', use: 'Beat 4: 1862 to 1870, Bismarck and the three wars. Calm: no fighting shown.',
      prompt: ANIME + ' Prussia in the 1860s: Otto von Bismarck (bald, thick grey moustache, dark military-style coat) stands at a table covered with a big map of the German states, moving small flags with his hand; through a tall window behind him, columns of Prussian soldiers in spiked helmets march toward the horizon. Serious, cold mood, no fighting shown.' },
    { file: 'fb-lindner-5.png', size: '1536x1024', part: P + ': flashback (Frau Lindner)', use: 'Beat 5: 18 January 1871, the German Empire proclaimed at Versailles; then Davis with Frau Lindner.',
      prompt: ANIME + ' Split scene. Left: the Hall of Mirrors at Versailles, 18 January 1871, princes and officers in uniform raise their swords to cheer King Wilhelm of Prussia on a small stage, golden chandeliers. Right: a quiet Berlin print shop at evening where an old woman printer (Frau Lindner: grey bun, red shawl, ink-stained apron) talks with ' + DAVIS + ' beside a printing press, a newspaper Extra on the table. Bittersweet mood.' },
    { file: 'item-extra.png', size: '1024x1024', part: P + ': items', use: 'Extra edition newspaper (word: nationalism).', prompt: ICON + ' A single folded 1871 newspaper sheet with abstract grey rectangles suggesting print columns; no emblem, lettering or readable words.' },
    { file: 'item-zollmap.png', size: '1024x1024', part: P + ': items', use: 'Customs union map (word: unification). Opens the road to Port Said.', prompt: ICON + ' A worn folded paper map of the German states in pastel colours with thin black railway lines drawn across it, slightly torn at one corner, no readable words.' }
  ];
  G.ASSET_SPEC.push(...list);
  G.ASSETS.push(...list.map(a => a.file));
})();

;
/* ===== content/motion-assets.js ===== */
/* Additional painted character animation; the previous 158 play pictures are preserved. */
(function () {
  const entry = {
    file:'spr-davis-side-walk.png', size:'2172x724', part:'Interface motion: painted walking cycle',
    use:'Four equal side-profile walking frames, feet aligned, transparent background.',
    prompt:'See tools/interface-motion-art.json for the exact built-in image-generation prompt and reference.'
  };
  const extras=[entry,
    {file:'spr-chai-serve-frames.png',size:'2172x724',frames:4,registerFeet:true,part:'Living scenes: tea-serving routine',use:'Four registered tea-serving gestures.',prompt:'Exact prompts and source references: tools/living-scenes-art.json.'},
    {file:'spr-bangura-steer-frames.png',size:'2172x724',frames:4,registerFeet:true,part:'Living scenes: steering routine',use:'Four registered steering gestures.',prompt:'Exact prompts and source references: tools/living-scenes-art.json.'}
  ];
  extras.push(
    {file:'spr-teacher-explain-frames.png',size:'1536x1024',frames:8,columns:4,registerFeet:true,pixel:true,part:'Motion polish: teacher explanation',use:'Eight cels, four-by-two source grid, flattened and registered for playback.',prompt:'Exact prompt and transparency edit: tools/motion-polish-art.json.'},
    {file:'spr-quayson-read-frames.png',size:'1536x1024',frames:8,columns:4,registerFeet:true,part:'Motion polish: Quayson reading',use:'Eight cels, four-by-two source grid, flattened and registered for playback.',prompt:'Exact prompt and transparency edit: tools/motion-polish-art.json.'}
  );
  G.ASSET_SPEC.push(...extras); G.ASSETS.push(...extras.map(e=>e.file));
})();

;
/* ===== content/england-room-assets.js ===== */
(function(){
 const files=['home','chapel','office','coal','barge','railway'].map(id=>({file:'room-england-'+id+'.png',size:'960x540',part:'England walk-in rooms',use:'Painted room and educational cutscene',prompt:'Exact built-in imagegen prompts: tools/england-room-art.json'}));
 G.ASSET_SPEC.push(...files);G.ASSETS.push(...files.map(r=>r.file));
})();

;
/* ===== content/fun-b-assets.js ===== */
(function(){const specs=[{'file': 'spr-room-teacher.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-weaver.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-mother.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-organizer.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-clerk.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-coalheaver.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-bargewoman.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'spr-room-porter.png', 'size': '1024x1536', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'sign-room-story.png', 'size': '1024x512', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'sign-exit.png', 'size': '512x512', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'hud-heart-full.png', 'size': '256x256', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'hud-heart-half.png', 'size': '256x256', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'hud-heart-empty.png', 'size': '256x256', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'hud-coin.png', 'size': '256x256', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}, {'file': 'hud-artifact.png', 'size': '256x256', 'transparent': true, 'part': 'Fun art B: rooms and HUD', 'prompt': 'Exact prompts and generation status: tools/fun-art-b-generation.json.'}];G.FUN_ART_B=specs;})();

;
/* ===== content/terrarium-assets.js ===== */
/* Optional cinematic pictures; existing gameplay art remains in its original catalog. */
(function(){
 const stills=['cs-travel','cs-terr-base','cs-return','cs-terr-wake-1','cs-terr-gift','cs-terr-wake-2','cs-terr-wake-3','cs-terr-wake-4',
 'cs-arrive-manchester-1','cs-arrive-manchester-2','cs-arrive-delhi-1','cs-arrive-delhi-2','cs-arrive-tea-1','cs-arrive-tea-2',
 'cs-arrive-goldcoast-1','cs-arrive-goldcoast-2','cs-arrive-congo-1','cs-arrive-congo-2','cs-quiet','cs-end-1','cs-end-2','cs-arrive-berlin-1','cs-arrive-berlin-2'];
 const plants=['manchester','delhi','tea','goldcoast','congo','berlin'].map(p=>'terr-plant-'+p);
 G.CUTSCENE_ASSET_SPEC=[...stills.map(n=>({file:n+'.png',size:'1536x1024',part:/berlin/.test(n)?'Berlin 1871: terrarium cut-scenes':'Terrarium cinematic',prompt:'Generation history: tools/terrarium-art-generation.json; Berlin and revisions: tools/berlin-art-generation.json'})),
 ...plants.map(n=>({file:n+'.png',size:'1024x1024',part:/berlin/.test(n)?'Berlin 1871: terrarium cut-scenes':'Terrarium plant overlay',transparent:true,prompt:'Generation history: tools/terrarium-art-generation.json; Berlin and revisions: tools/berlin-art-generation.json'}))];
 G.CUTSCENE_ASSET_SPEC.push(...['manchester','delhi','tea','goldcoast','congo','berlin'].map(p=>({file:'cs-arrive-'+p+'-2-fg.png',size:'1536x1024',transparent:true,part:'Cinematic foreground',prompt:'tools/berlin-art-generation.json'})));
 G.ASSET_SPEC.push(...G.CUTSCENE_ASSET_SPEC);
})();

;
/* ===== content/unit4.js ===== */
/* Davis Unit 4 slice · content: Unit 4.3 Imperialism, Asia region, Delhi 1886.
   Story chain:
     Alexandria classroom: the terrarium glows -> world map
     World map: Alexandria -> Port Said -> Delhi
     Delhi (cozy map): Sushila the weaver wants a length of the mill cloth everyone buys now
     Bazaar (landmark, side view): chai seller gives roasted chana -> feed the monkey, get the brass weight
       -> cotton trader pays a silver rupee -> cloth merchant sells mill cloth
     Sushila's flashback: guided conversation + recap + quick check -> journal page + railway ticket
     Railway ticket opens the station gate -> train -> the Tea Hills path opens on the world map
   History: written from standard World History II content for 4.3. Gabriel to check against his readings. */
(function () {
  const G = window.G, T = 40;
  const S = G.S, f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);
  const goal = t => G.setGoal(t);

  /* ---------- items: the era's words and technology ---------- */
  G.ITEMS = {
    chana: { name: 'Roasted chana', icon: '🫘', img: 'item-chana.png', look: 'Crunchy roasted chickpeas in a paper twist, a gift from the chai seller.' },
    weight: { name: 'Brass weight', icon: '⚖️', img: 'item-weight.png', look: 'A heavy brass weight from the cotton trader’s scale. Cotton is sold by weight before it is sent away.',
      word: 'Export', def: 'a good sent out of a country to be sold somewhere else. India exported raw cotton to Britain.' },
    rupee: { name: 'Silver rupee', icon: '🪙', img: 'item-rupee.png', look: 'A silver coin. One side shows Queen Victoria, whose title as Empress of India was proclaimed at Delhi in 1877.',
      word: 'Raj', def: 'British rule over India. The British government ruled India directly from 1858 to 1947.' },
    cloth: { name: 'Mill cloth', icon: '🧵', img: 'item-cloth.png', look: 'Smooth, even cotton cloth made by steam-powered machines in a mill in Manchester, England.',
      word: 'Manufactured goods', def: 'things made in factories, often by machines. Britain sold its mill cloth in India.' },
    ticket: { name: 'Railway ticket', icon: '🎫', img: 'item-ticket.png', look: 'A cardboard ticket: Delhi to the tea hills. Sushila’s grandson works on the railway.',
      word: 'Railroad', def: 'tracks and trains that move goods and people. Britain built India’s railways to carry raw materials to the ports.' }
  };

  // Recover rewards if a refresh interrupted the conversation that delivered them.
  const owed = f('fbDone') && !f('gateOpen') ? 'ticket'
    : f('gotCloth') && !f('fbDone') ? 'cloth'
    : f('gotRupee') && !f('gotCloth') ? 'rupee'
    : f('gotWeight') && !f('gotRupee') ? 'weight' : null;
  if (owed && !G.has(owed)) G.give(owed, true);

  /* ---------- the goal line and hints follow the story ---------- */
  function step() {
    if (!f('fbDone')) {
      if (!f('metWeaver')) return 'weaver';
      if (!G.has('cloth')) {
        if (!G.has('chana') && !f('gotWeight')) return 'chai';
        if (!f('gotWeight')) return 'monkey';
        if (!f('gotRupee')) return 'trader';
        return 'merchant';
      }
      return 'bring';
    }
    if (!f('gateOpen')) return 'gate';
    if (!f('rode')) return 'train';
    return 'done';
  }
  const GOALS = {
    weaver: 'Find the storyteller in Delhi. Try the weaver by her loom.',
    chai: 'Get a length of mill cloth from the bazaar for Sushila.',
    monkey: 'Get the brass weight back from the monkey on the awning.',
    trader: 'Return the brass weight to the cotton trader.',
    merchant: 'Buy a length of mill cloth from the cloth merchant.',
    bring: 'Bring the mill cloth to Sushila the weaver.',
    gate: 'Show your railway ticket at the station gate (east side).',
    train: 'Walk onto the platform and board the train.',
    done: 'The Tea Hills path is open on the world map.'
  };
  const HINTS = {
    weaver: 'Sushila sits by her loom in the lower left of Delhi, in front of her house.',
    chai: 'Go into the bazaar (the big arched door at the top) and talk to the chai seller.',
    monkey: 'Monkeys love snacks. Pick the roasted chana in your satchel, then tap the monkey.',
    trader: 'Pick the brass weight in your satchel, then tap the cotton trader in the middle of the bazaar.',
    merchant: 'Pick the silver rupee, then tap the cloth merchant at the far right of the bazaar.',
    bring: 'Walk back out of the bazaar and talk to Sushila. She will take the cloth.',
    gate: 'The gate is on the road at the east side of Delhi. Talk to Mr. Singh beside it.',
    train: 'Walk through the open gate and onto the station platform by the tracks.',
    done: 'Leave Delhi by the road on the left. On the world map, the Tea Hills dot is open.'
  };
  G.goalText = () => step() === 'chai' && f('metMerchant') ? 'You need one rupee. Talk to the chai seller.' : GOALS[step()];
  const NUDGES = {
    weaver: 'Someone near a silent loom may have a story to share.',
    chai: 'Talk to the chai seller. She knows everyone.',
    monkey: 'A snack might be worth more to a monkey than a shiny object.',
    trader: 'Who needs an accurate scale to sell cotton?',
    merchant: 'You have earned something the cloth merchant wants.',
    bring: 'Someone outside the bazaar is waiting to feel the cloth.',
    gate: 'A ticket is useful only if someone checks it.',
    train: 'The gate is open. Listen for the whistle.',
    done: 'Look for the newly opened route on your map.'
  };
  const PLACES = {
    weaver: 'Look in the southwest of Delhi, beside Sushila’s house.',
    chai: 'Visit the chai stall at the left end of the bazaar.',
    monkey: 'Look above the striped awning near the chai stall.',
    trader: 'The cotton trader is in the middle of the bazaar.',
    merchant: 'The cloth merchant is at the right end of the bazaar.',
    bring: 'Return through the left archway, then head southwest to Sushila.',
    gate: 'Mr. Singh is beside the station fence on the east side of Delhi.',
    train: 'The platform is east of the gate, beside the railway tracks.',
    done: 'Exit Delhi along the road to the west.'
  };
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    let text;
    if (G.sceneName === 'hub') text = [
      'Something on my desk looks different today.',
      'The glass terrarium on my desk is glowing.',
      'Tap the glowing terrarium. Choose “Touch the glass.”'
    ][level];
    else if (G.sceneName === 'world') text = f('rode')
      ? ['A new route is open.', 'Look northeast of Delhi.', 'Tap the Tea Hills to go there.'][level]
      : ['The terrarium pointed me toward India.', 'Delhi is the open dot in Asia.', 'Tap Delhi to go there.'][level];
    else text = [NUDGES[step()], PLACES[step()], HINTS[step()]][level];
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + text]]);
  };
  G.guideTarget = function () {
    if (G.sceneName === 'hub') return {x: 860, y: 556, label: 'Terrarium'};
    const k = step();
    if (G.sceneName === 'delhi') {
      if (['chai','monkey','trader','merchant'].includes(k)) return {x: 960, y: 460, label: 'Bazaar'};
      if (['weaver','bring'].includes(k)) return {x: 500, y: 876, label: 'Sushila'};
      if (k === 'gate') return {x: 1420, y: 636, label: 'Station gate'};
      if (k === 'train') return {x: 1640, y: 664, label: 'Platform'};
      return {x: 30, y: 664, label: 'World map'};
    }
    if (G.sceneName === 'bazaar') {
      const ids = {chai:'chai', monkey:'monkey', trader:'trader', merchant:'merchant'};
      const h = G.scene.def.hotspots.find(h => h.id === (ids[k] || 'exit'));
      return h && {x: h.x + h.w / 2, y: h.y + h.h / 2, label: h.name};
    }
  };
  const refreshGoal = () => goal(G.goalText());

  /* ---------- world map ---------- */
  G.WORLD = {
    art: 'worldmap-unit4.png', song: 'realm8',
    goal: () => f('rode') ? 'The Tea Hills path is open.' : 'Travel to Delhi in Asia.',
    land: [
      [20, 70, 200, 50, 250, 150, 220, 250, 160, 330, 110, 340, 60, 270, 30, 170],
      [350, 80, 520, 70, 565, 140, 520, 205, 410, 215, 345, 160],
      [380, 245, 560, 235, 610, 320, 545, 470, 470, 505, 420, 410, 360, 320],
      [570, 60, 945, 55, 950, 250, 880, 335, 790, 320, 720, 350, 650, 300, 590, 235, 565, 150]
    ],
    labels: [['North America', 130, 200], ['Europe', 450, 120], ['Africa', 480, 330], ['Asia', 790, 140]],
    nodes: {
      alex: { x: 202, y: 198, name: 'Alexandria, VA (home)', icon: '🏠', big: true, enter: () => G.go('hub', 'terr') },
      manchester: { x: 400, y: 135, name: 'Manchester mill', icon: '🏭', open: () => false },
      berlin: { x: 555, y: 135, name: 'Berlin', icon: '🏛️', open: () => false },
      portsaid: { x: 535, y: 250, name: 'Port Said harbor', icon: '⚓' }, // a mini-game: content/portsaid.js,
      goldcoast: { x: 410, y: 345, name: 'Gold Coast', icon: '🌴', open: () => false },
      congo: { x: 490, y: 385, name: 'Congo River', icon: '🛶', open: () => false },
      delhi: { x: 665, y: 250, name: 'Delhi, India · 1886', icon: '🕌', big: true, done: () => f('fbDone'), enter: () => G.go('delhi', 'west') },
      tea: { x: 715, y: 205, name: 'Tea Hills', icon: '🍃', open: () => f('rode'), lockText: 'Find a way to travel north-east from Delhi.', enter: teaHills },
      tokyo: { x: 890, y: 207, name: 'Tokyo', icon: '🗻', open: () => false },
      canton: { x: 805, y: 255, name: 'Canton, China', icon: '🏮', open: () => false }
    },
    links: [['alex', 'manchester'], ['alex', 'goldcoast'], ['alex', 'portsaid'], ['manchester', 'berlin'], ['berlin', 'portsaid'], ['goldcoast', 'congo'],
      ['portsaid', 'delhi'], ['delhi', 'tea'], ['tea', 'tokyo'], ['delhi', 'canton']],
    onEnter() { if (!f('seenWorld')) { set('seenWorld'); setTimeout(() => G.toast('Tap a place to go there.', 4000), 300); } }
  };
  function teaHills() { G.go('tea'); }

  /* ---------- Alexandria hub: the Earth Science classroom ---------- */
  const hubRects = [
    { t: 'c', x: 1, y: 3, w: 34, h: 20 },
    { t: 'W', x: 0, y: 0, w: 36, h: 7, label: 'Whiteboard', look: 'Today’s board: “UNIT 4: Industry, Nations and Empires, 1750–1914.”' },
    { t: 'W', x: 0, y: 0, w: 1, h: 24 }, { t: 'W', x: 35, y: 0, w: 1, h: 24 }, { t: 'W', x: 0, y: 23, w: 36, h: 1 },
    { t: 'z', x: 3, y: 6, w: 7, h: 4, label: 'Teacher’s desk', look: 'Stacks of graded lab reports. One has a gold star. Not mine.' },
    { t: 'z', x: 6, y: 10, w: 5, h: 4 }, { t: 'z', x: 13, y: 10, w: 5, h: 4 }, { t: 'z', x: 24, y: 10, w: 5, h: 4 },
    { t: 'z', x: 6, y: 15, w: 5, h: 4 }, { t: 'z', x: 13, y: 15, w: 5, h: 4 }, { t: 'z', x: 24, y: 15, w: 5, h: 4 },
    { t: 'z', x: 19, y: 13, w: 4, h: 3, label: 'Davis’s desk', look: () => G.classroom.desk() },
    { t: 'z', x: 27, y: 3, w: 6, h: 5, label: 'Rock shelf', look: 'Rock samples: granite, basalt, a lump of coal. Coal… that’s what ran the steam engines.' },
    { t: 'x', x: 33, y: 3, w: 2, h: 19, label: 'Windows', look: 'Old Town Alexandria outside, and the river beyond it.' }
  ];
  hubRects.push({t:'z',x:1,y:10,w:3,h:12},{t:'z',x:12,y:21,w:3,h:2},{t:'z',x:20,y:21,w:3,h:2});
  const hub = G.makeTopdown({
    id: 'hub', name: 'Alexandria, VA · Earth Science classroom, 2026', art: 'map-hub-classroom.png', song: 'realm1', charH: 74,
    w: 1440, h: 960, rects: hubRects,
    spawns: { start: [17 * T, 20 * T, 'up'], terr: [21 * T, 15 * T, 'up'] },
    zones: [],
    goal: () => Object.values(G.PLACES).every(P => f(P.done)) ? 'You finished every place! You can visit any place again.'
      : Object.values(G.PLACES).some(P => P.done !== 'fbDone' && f(P.done)) ? 'Step into the terrarium for the world map.'
      : f('fbDone') ? 'Delhi is done. Step back into the terrarium for the world map.' : 'Check the glowing terrarium on your desk.',
    npcs: [
      { id: 'teacher', name: 'Ms. Coughlin', x: 11, y: 8, pal: G.PAL.teacher, spr: 'spr-teacher.png', mark: () => !f('metTeacher'),
        look: 'Ms. Coughlin, my Earth Science teacher. She gave me the terrarium.',
        talk() { G.classroom.teacher(); } }, // who says what, and when: content/story.js
      { id: 'jaylen', name: 'Jaylen', x: 30, y: 14, pal: G.PAL.classmate, spr: 'spr-classmate.png',
        look: 'Jaylen. He sits two tables over. You kind of like him, but you kind of hate him.',
        talk() { G.classroom.jaylen(); } },
      { id: 'terr', name: 'Terrarium', x: 21, y: 13, sw: 36, sh: 40, reach: 110, spr: 'spr-terrarium.png', mark: () => !f('fbDone'),
        drawFn: (k, t) => {
          k.fillStyle = `rgba(120,255,170,${.25 + Math.sin(t * 3) * .15})`; k.beginPath(); k.arc(0, -20, 26, 0, 7); k.fill();
          k.fillStyle = '#d8f2e4'; k.fillRect(-14, -34, 28, 30); k.fillStyle = '#6b4423'; k.fillRect(-14, -12, 28, 8);
          k.fillStyle = '#3f9a4a'; k.beginPath(); k.ellipse(-3, -20, 4, 8, 0, 0, 7); k.fill();
          if (f('fbDone')) { k.fillStyle = '#e8503a'; k.beginPath(); k.arc(7, -22, 3, 0, 7); k.fill(); }
          k.strokeStyle = '#fff'; k.lineWidth = 2; k.strokeRect(-14, -34, 28, 30);
        },
        look: 'A little garden inside glass: moss, a fern and stones. It’s glowing green.',
        talk() { G.classroom.glass(); } }
    ]
  });
  G.scenes.hub = hub;
  // Gabriel's own classroom lines: they stay word for word. content/story.js decides when each one plays.
  G.CLASS_LINES = {
    morning: [['Ms. Coughlin', 'Morning, Davis. History class next door with the bald teacher Mr. Elias. I know you are tired of that class, but it is what it is lil bro.'],
      ['Ms. Coughlin', 'And your terrarium is doing that thing again. Glowing. Looks like a Marvel movie.'], ['Davis', 'Yeah… I noticed.']],
    delhi: [['Ms. Coughlin', 'Davis, you look like you’ve been somewhere far away. And your terrarium grew a new sprout.'],
      ['Davis', 'Delhi. 1886. Did you know a mill in England could put a whole town of weavers out of work? Sounds a lot like AI and your future!'], ['Ms. Coughlin', 'That sounds like our current unit. Write it in your journal before you forget. No journal!? I guess make a voice note.']],
    jaylen: [['Jaylen', 'Last time your plant glowed like that, you came back all different. Just stay away from me.']],
    glass: [['Terrarium', 'The moss shimmers. Lines spread across the glass: coastlines, rivers… a map of the whole world. It’s like Super Mario 3 but with better graphics.'],
      ['Terrarium', 'Three routes glow: Delhi, Manchester, and the Gold Coast. Sounds familiar - like something from the bald History teacher’s class.'],
      ['Davis', 'Here we go again. I should have gone skipping at Bradlee.']],
    desk: 'My desk. The terrarium is on it, and it’s glowing again.'
  };

  /* ---------- Delhi, 1886: the cozy top-down map ---------- */
  const delhiRects = [
    { t: 't', x: 0, y: 0, w: 48, h: 1 }, { t: 't', x: 0, y: 1, w: 2, h: 12 }, { t: 't', x: 0, y: 19, w: 2, h: 10 },
    { t: 'w', x: 0, y: 29, w: 48, h: 3, label: 'Yamuna River', look: 'The Yamuna River. Boats carry goods downstream.' },
    { t: 'r', x: 0, y: 15, w: 48, h: 3 },
    { t: 'r', x: 22, y: 10, w: 4, h: 5 },
    { t: 'r', x: 9, y: 18, w: 3, h: 2 },
    { t: 'b', x: 15, y: 1, w: 19, h: 10, label: 'Chandni Chowk Bazaar', roof: '#c0703a', wall: '#efd9a8', goIn: { x: 960, y: 460 }, look: 'The great bazaar. Merchants have traded here since the days of the Mughal emperors.' },
    { t: 'D', x: 23, y: 10, w: 2, h: 1, label: 'Bazaar gate (go in)' },
    { t: 'b', x: 3, y: 2, w: 10, h: 9, label: 'Haveli', roof: '#c0605a', wall: '#f0c8b0', look: 'A grand old house of pink sandstone with carved balconies.' },
    { t: 'b', x: 3, y: 21, w: 7, h: 5, label: 'Sushila’s house', roof: '#8a5a3a', wall: '#e0c49a', look: 'A small mud-brick house. The courtyard is swept clean.' },
    { t: 'z', x: 12, y: 19, w: 3, h: 2, label: 'Handloom', look: 'A wooden handloom with half-finished cloth on it. It hasn’t moved in a while.',
      paint: (c, X, Y, W, H) => { c.strokeStyle = '#f2e6c4'; c.lineWidth = 1; for (let x = X + 6; x < X + W - 4; x += 4) { c.beginPath(); c.moveTo(x, Y + 6); c.lineTo(x, Y + H - 6); c.stroke(); } } },
    { t: 's', x: 4, y: 11, w: 4, h: 3, label: 'Fruit', col: '#e08a2a', look: 'Mangoes, bananas and guavas piled high.' },
    { t: 's', x: 27, y: 11, w: 5, h: 3, label: 'Spices', col: '#2f7a6b', look: 'Turmeric, cumin and chili in open sacks. It smells amazing.' },
    { t: 't', x: 18, y: 21, w: 4, h: 4, label: 'Banyan tree', look: 'A huge banyan tree. Its roots hang down from the branches like ropes.' },
    { t: 'x', x: 24, y: 22, w: 1, h: 1, label: 'Well', look: 'A stone well. The water is cool and deep.',
      paint: (c, X, Y) => { c.fillStyle = '#9b958a'; c.beginPath(); c.arc(X + 20, Y + 20, 18, 0, 7); c.fill(); c.fillStyle = '#2f5f80'; c.beginPath(); c.arc(X + 20, Y + 20, 11, 0, 7); c.fill(); } },
    { t: 'x', x: 3, y: 19, w: 9, h: 1 }, { t: 'x', x: 3, y: 20, w: 1, h: 1 },
    { t: 'x', x: 13, y: 22, w: 1, h: 4 }, { t: 'x', x: 10, y: 25, w: 3, h: 1 },
    { t: 'b', x: 27, y: 21, w: 7, h: 5, label: 'Dyer’s shop', roof: '#5a6fa0', wall: '#e8dcc0', look: 'A dyer’s shop. Indigo-blue cloth hangs drying.' },
    // the railway: fence, gate, platform, tracks
    { t: 'p', x: 37, y: 1, w: 7, h: 28 },
    { t: 'k', x: 44, y: 0, w: 2, h: 29, label: 'Railway tracks', look: 'Railway tracks. They run all the way to the port of Bombay, and north-east to the tea hills.' },
    { t: 'b', x: 37, y: 2, w: 7, h: 9, label: 'Delhi Station', roof: '#8a3a2a', wall: '#d8a070', look: 'The railway station, red brick with a clock over the door.' },
    { t: 'f', x: 36, y: 1, w: 1, h: 14 }, { t: 'f', x: 36, y: 18, w: 1, h: 11 },
    { t: 'f', x: 36, y: 15, w: 1, h: 1 }, { t: 'f', x: 36, y: 17, w: 1, h: 1 },
    { t: 'x', x: 36, y: 16, w: 1, h: 1, label: 'Station gate', look: 'The station gate. Only passengers with tickets may pass.' }
  ];
  const delhi = G.makeTopdown({
    id: 'delhi', name: 'Delhi, India · 1886', art: 'map-delhi.png', eveningArt: 'map-delhi-evening.png', song: 'realm6', charH: 78,
    w: 1920, h: 1280, rects: delhiRects,
    spawns: { start: [2 * T + 10, 16 * T + 24, 'right'], west: [2 * T + 10, 16 * T + 24, 'right'], bazaar: [24 * T, 12 * T + 10, 'down'], platform: [40 * T, 16 * T + 24, 'right'] },
    foes: [{ type: 'soot', x: 34, y: 6 }, { type: 'soot', x: 34, y: 25 }, { type: 'monkey', x: 8, y: 11 }, { type: 'monkey', x: 22, y: 26 }],
    ouchText: 'Ouch! Soot sprites and monkeys slow you down. Tap 👜 Swing to chase them off.',
    goal: G.goalText,
    zones: [
      { x: 0, y: 14, w: 1, h: 5, fn: () => { G.sfx('door'); G.S.node = 'delhi'; G.go('world'); } },
      { x: 23, y: 10, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('bazaar', 'fresh'); } },
      { x: 40, y: 12, w: 3, h: 9, fn: boardTrain }
    ],
    npcs: [
      { id: 'weaver', accepts: ['cloth'], name: 'Sushila', x: 12, y: 21, pal: G.PAL.weaver, opts: { scarf: '#c23b54' }, spr: 'spr-weaver.png', mark: () => !f('metWeaver') || (G.has('cloth') && !f('fbDone')),
        look: 'An older woman sits beside a silent loom, spinning thread by hand.', talk: talkWeaver },
      { id: 'kid', name: 'Arjun', x: 23, y: 24, pal: G.PAL.kid, spr: 'spr-kid.png',
        look: 'A boy with a paper kite.',
        talk() {
          const n = (S.f.kidTalk || 0) % 3; S.f.kidTalk = n + 1; G.save();
          say([[['Arjun', 'Careful near the station! Puffs of coal smoke from the engines turn into soot sprites. Swing your bag at them, they hate that.'],
            ['Arjun', 'The monkeys here steal anything shiny. Yesterday one took a brass weight right off the cotton scale!'],
            ['Arjun', 'My uncle says the trains carry cotton all the way to Bombay, then ships take it to England. Then it comes back as cloth. Funny, right?']][n]]);
        } },
      { id: 'guard', accepts: ['ticket'], name: 'Mr. Singh', x: 35, y: 14, reach: 84, pal: G.PAL.guard, opts: { turban: '#2f3f6b' }, spr: 'spr-guard.png', mark: () => G.has('ticket') && !f('gateOpen'),
        look: 'The station gatekeeper, in a blue uniform with brass buttons.', talk: talkGuard }
    ],
    drawUnder(c) { // the gate opens once the ticket is shown
      const X = 36 * T + 20, Y = 15 * T;
      c.fillStyle = '#6b4c2a';
      if (f('gateOpen')) { c.fillRect(X, Y - 4, 42, 7); c.fillStyle='#c39b59';c.fillRect(X,Y-4,42,2); }
      else { c.fillRect(X-5,Y,10,80); for(let y=Y+8;y<Y+80;y+=18)c.fillRect(X-16,y,32,5); c.fillStyle='#c39b59';c.fillRect(X-5,Y,3,80); }
    },
    onEnter(spawn) {
      if (f('gateOpen')) { delhi.setTile(36, 15, 'r'); delhi.setTile(36, 16, 'r'); }
      if (f('flashbackPending') && !f('fbDone')) { startFlashback(); return; }
      if (!f('seenDelhi')) {
        set('seenDelhi');
        say([['Davis', 'Whoa. Horse carts, a train whistle, spices… and nobody staring at a phone.'],
          ['Davis', 'India is part of the British Empire right now. An older woman is sitting beside a loom. But the loom is not moving.']]);
      }
    }
  });
  G.scenes.delhi = delhi;

  function talkWeaver() {
    if (f('fbDone')) return G.placeOwed('delhi') ? G.placeEnd('delhi') : G.storyAgain('Sushila', G.WEAVER_FB, () => say([['Sushila', 'Go and see the tea hills, traveler. And remember what you heard by my loom.']]));
    if (G.has('cloth')) {
      return say([['Sushila', 'So you found it. Feel it: smooth, even, every thread the same. A machine made this, far away in Manchester.'],
        ['Sushila', 'It costs less than the thread I would need to weave it. Sit with me. I will tell you how it came to be, the way my grandmother told me, and the parts I lived myself.']],
        () => { startFlashback(); });
    }
    if (!f('metWeaver')) {
      set('metWeaver'); refreshGoal();
      return say([['Sushila', 'Namaste, young traveler. A man wants to buy my loom. He only wants the wood.'],
        ['Davis', 'Why sell it? Is it broken?'],
        ['Sushila', 'No. But the shops are full of cloth from British mills. It is cheaper than mine. I must give the man my answer tonight.'],
        ['Sushila', 'First, I want to hold that mill cloth in my hands. Bring me some from the bazaar. Then I will tell you how this happened.']]);
    }
    say([['Sushila', 'The mill cloth is sold in the bazaar, through the big gate at the top of the road.']]);
  }
  function talkGuard() {
    if (f('gateOpen')) return say([['Mr. Singh', 'The train to the tea hills is waiting. Mind the gap, young man.']]);
    if (G.has('ticket')) {
      return say([['Davis', 'I have a ticket. Sushila’s grandson gave it to her for me.'],
        ['Mr. Singh', 'Ah, young Raman’s ticket! He works the signals on this line. Through you go.']],
        () => { G.take('ticket'); set('gateOpen'); delhi.setTile(36, 15, 'r'); delhi.setTile(36, 16, 'r'); G.sfx('door'); refreshGoal(); G.toast('🚪 The station gate is open.'); });
    }
    say([['Mr. Singh', 'Platform for ticket holders only. The next train goes north-east, up to the tea hills.'],
      ['Mr. Singh', 'These tracks carry cotton to Bombay, and tea and grain to the ports. Most of the trains carry goods, not people.']]);
    G.note('Indian railways mostly carried raw materials (cotton, tea, grain) to the ports.');
  }
  function boardTrain() {
    if (!f('gateOpen') || f('rode')) return;
    G.panel(`<h2>🚂 All aboard</h2>
      <p>India’s first passenger train ran in <b>1853</b>, near Bombay. By the 1880s, thousands of miles of track tied the country together, and tied its farms and mines to British factories and ports.</p>
      <p>The whistle blows. The train pulls out toward the hills in the north-east.</p>`,
      [{ text: 'Ride to the Tea Hills ▶', fn: () => { set('rode'); G.S.node = 'tea'; G.save(); G.WORLD.nodes.tea.enter(); G.toast('🍃 A new path is open: Delhi to the Tea Hills.', 4000); } }]);
  }

  /* ---------- the bazaar: landmark adventure, side view ---------- */
  const GY = 500;
  const flipFallback = fn => k => { k.scale(-1, 1); fn(k); };
  const bazaar = G.makeSide({
    id: 'bazaar', name: 'Chandni Chowk Bazaar · Delhi, 1886', song: 'realm6',
    panels: ['bazaar-1.png', 'bazaar-2.png', 'bazaar-3.png'], panelW: 810, groundY: GY, davisH: 190, startX: 140, minX: 60, maxX: 2360,
    goal: G.goalText,
    lookAround: 'Lanterns, sacks of spice, bolts of cloth, and noise everywhere. The bazaar goes on and on.',
    noUse: () => 'That item does not help with this trade. Try a different person or object.',
    onEnter() {
      if (!f('seenBazaar')) { set('seenBazaar'); setTimeout(() => G.toast('Tap people and things to talk, look and give.', 5000), 400); }
    },
    paint: paintBazaar,
    hotspots: [
      { id: 'exit', name: 'Way out to the street', x: 0, y: 140, w: 100, h: 380, at: 70,
        look: 'The archway back out to the street.', act: () => { G.sfx('door'); G.go('delhi', 'bazaar'); } },
      { id: 'stall', name: 'Chai stall', x: 230, y: 330, w: 120, h: 140, at: 300, look: 'A brass kettle bubbles on a little charcoal stove. It smells of ginger and cardamom.' },
      { id: 'chai', name: 'Chai seller', x: 370, y: 300, w: 80, h: 200, at: 300,
        draw: c => G.sprite(c, 'spr-chai.png', 410, GY, 112, 180, flipFallback(k => G.sideNpc(k, 'chai', 180))),
        look: 'A smiling woman pouring tea into clay cups.', act: talkChai, use: id => { if (id === 'chana') { say([['Chai seller', 'Keep them, keep them! That monkey will want them more than I do.']]); return true; } } },
      { id: 'monkey', name: 'Monkey on the awning', x: 560, y: 120, w: 110, h: 120, at: 610,
        draw: (c, t) => G.sprite(c, f('gotWeight') ? 'spr-monkey-fed.png' : 'spr-monkey-side.png', 615, 222, 100, 100, k => G.sideMonkey(k, t, !f('gotWeight'))),
        look: () => f('gotWeight') ? 'The monkey is happily munching chana. It has forgotten all about the weight.' : 'A monkey sits on the awning, hugging a shiny brass weight. It’s way too high to reach.',
        act: () => G.has('chana') && !f('gotWeight') ? bazaar.def.hotspots.find(h => h.id === 'monkey').use('chana') : say([['Davis', f('gotWeight') ? 'He’s busy with his snack now.' : 'Hey! Give that back! …He just stuck his tongue out at me. Maybe he’d trade for something.']]),
        use: id => {
          if (id !== 'chana' || f('gotWeight')) return false;
          G.take('chana'); set('gotWeight');
          say([['Davis', 'Here, buddy. Want some chana?'], ['Davis', 'He grabbed the snack… and dropped the weight! Got it.']], () => { G.give('weight'); refreshGoal(); });
          return true;
        } },
      { id: 'bales', name: 'Cotton bales', x: 860, y: 230, w: 300, h: 260, at: 1000,
        look: 'Huge bales of raw cotton, picked in the fields and pressed tight. Each one is stamped for the port of Bombay.' },
      { id: 'trader', name: 'Cotton trader', x: 1170, y: 300, w: 80, h: 200, at: 1120,
        draw: c => G.sprite(c, 'spr-trader.png', 1210, GY, 112, 180, flipFallback(k => G.sideNpc(k, 'trader', 180))),
        look: 'A worried man with an account book, staring at an empty scale pan.', act: talkTrader,
        use: id => {
          if (id !== 'weight') return false;
          G.take('weight'); set('gotRupee');
          say([['Cotton trader', 'My weight! You got it back from that thief? Bless you, child.'],
            ['Cotton trader', 'Now I can weigh the bales before the railway agent comes. Here, a rupee for your trouble.'],
            ['Cotton trader', 'Look at the coin: Queen Victoria, Empress of India. Her face is on our money, and our cotton is on her ships.']],
            () => { G.give('rupee'); refreshGoal(); G.note('Raw cotton goes from India by train to Bombay, then by ship to the mills of Britain.'); });
          return true;
        } },
      { id: 'scale', draw: c => { if (f('gotRupee')) G.sprite(c, 'item-weight.png', 1400, 330, 22, 26, () => {}); }, name: 'Hanging scale', x: 1270, y: 200, w: 140, h: 220, at: 1300,
        look: () => f('gotRupee') ? 'The scale is working again. A bale of cotton is being weighed.' : 'A big balance scale. One pan is empty: the brass weight is missing.' },
      { id: 'bolts', name: 'Bolts of mill cloth', x: 1720, y: 200, w: 220, h: 280, at: 1820,
        look: 'Shelf after shelf of cloth, every bolt exactly the same. Machine-made.' },
      { id: 'merchant', name: 'Cloth merchant', x: 1970, y: 300, w: 80, h: 200, at: 1920,
        draw: c => G.sprite(c, 'spr-merchant.png', 2010, GY, 112, 180, flipFallback(k => G.sideNpc(k, 'merchant', 180))),
        look: 'A cloth merchant in a purple coat, measuring cloth with his arm.', act: talkMerchant,
        use: id => {
          if (id !== 'rupee') return false;
          G.take('rupee'); set('gotCloth');
          say([['Cloth merchant', 'One rupee? For you, a good length of the best Manchester cotton.']], () => { G.give('cloth'); refreshGoal(); });
          return true;
        } },
      { id: 'sign', name: 'Shop sign', x: 2180, y: 120, w: 160, h: 170, at: 2240,
        look: 'A painted sign of a smoking factory chimney. The merchant is proud that his cloth comes from a mill.' }
    ]
  });
  G.scenes.bazaar = bazaar;

  function talkChai() {
    if (G.has('chana') || f('gotWeight')) return say([['Chai seller', f('gotWeight') ? 'You got the weight back? Clever! That monkey has eaten better than me today.' : 'Try the chana on that monkey. He can’t say no to a snack.']]);
    say([['Chai seller', 'Chai! Hot and sweet! You look lost, young man.'],
      ['Davis', 'I’m looking for cloth. The machine-made kind.'],
      ['Chai seller', 'Then go to the merchant at the far end. Everyone buys his Manchester cloth now. My cousin was a weaver. Now he carries bales for the cotton trader.'],
      ['Chai seller', 'Speaking of the cotton trader, that rascal monkey on the awning stole the brass weight right off his scale. The poor man can’t sell a thing.'],
      ['Chai seller', 'Here, take some roasted chana. On the house. You look hungry, and so does that monkey.']],
      () => { G.give('chana'); refreshGoal(); });
  }
  function talkTrader() {
    if (f('gotRupee')) return say([['Cotton trader', 'Weighing, weighing! These bales go by train to Bombay, and by ship to England.']]);
    const pay = G.has('weight') ? () => bazaar.def.hotspots.find(h => h.id === 'trader').use('weight') : undefined; // one click: Davis hands it over
    if (pay && f('metTrader')) return pay();
    set('metTrader');
    say([...(pay ? [] : [['Cotton trader', 'Ruined! That monkey took the brass weight from my scale. The railway agent pays by weight, and without it I cannot sell.']]),
      ['Davis', 'Where does all this cotton go?'],
      ['Cotton trader', 'By train to the port of Bombay. Then by ship to the mills of Britain. India grows the cotton; Britain makes the cloth.'],
      ['Cotton trader', 'Then they sell the cloth back to us. Funny how that works.']], pay);
    G.note('India grew raw cotton; British mills turned it into cloth and sold it back to India.');
  }
  function talkMerchant() {
    if (f('gotCloth')) return say([['Cloth merchant', 'Fine cloth, fair price! Tell your friends.']]);
    const pay = G.has('rupee') ? () => bazaar.def.hotspots.find(h => h.id === 'merchant').use('rupee') : undefined;
    if (pay && f('metMerchant')) return pay();
    set('metMerchant'); refreshGoal();
    say([['Cloth merchant', 'Cloth from the mills of Manchester! Cheaper than anything from a Delhi loom!'],
      ['Davis', 'How can it be cheaper? It came all the way from England.'],
      ['Cloth merchant', 'Machines, my young friend. One steam mill makes more cloth in a day than a hundred weavers. And the railways bring it to every town.'],
      ['Cloth merchant', G.has('rupee') ? 'You have a rupee? Then let us do business.' : 'A good length costs one rupee. Come back when you have one.']], pay);
  }

  // placeholder painting for the three bazaar panels
  function paintBazaar(c, i, x0) {
    const W = 810;
    const sky = c.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, '#f7d9a0'); sky.addColorStop(1, '#f1c27a');
    c.fillStyle = sky; c.fillRect(x0, 0, W, 540);
    // back wall of shops
    c.fillStyle = ['#d9a86c', '#cf9d60', '#d6a46a'][i]; c.fillRect(x0, 60, W, 380);
    for (let a = 0; a < 4; a++) { // arches
      const ax = x0 + 60 + a * 190;
      c.fillStyle = '#9a6a3a'; c.beginPath(); c.moveTo(ax, 420); c.lineTo(ax, 230); c.quadraticCurveTo(ax + 60, 150, ax + 120, 230); c.lineTo(ax + 120, 420); c.fill();
      c.fillStyle = '#5a3a1a'; c.beginPath(); c.moveTo(ax + 12, 420); c.lineTo(ax + 12, 238); c.quadraticCurveTo(ax + 60, 172, ax + 108, 238); c.lineTo(ax + 108, 420); c.fill();
    }
    c.fillStyle = '#b07a46'; c.fillRect(x0, 50, W, 16);
    // lanterns
    for (let l = 0; l < 5; l++) { const lx = x0 + 80 + l * 160; c.strokeStyle = '#3a2a18'; c.beginPath(); c.moveTo(lx, 66); c.lineTo(lx, 96); c.stroke(); c.fillStyle = l % 2 ? '#e8503a' : '#f3c34a'; c.beginPath(); c.ellipse(lx, 108, 10, 14, 0, 0, 7); c.fill(); }
    // ground
    c.fillStyle = '#c9a678'; c.fillRect(x0, 430, W, 110);
    c.fillStyle = '#b8956a'; for (let x = 0; x < W; x += 48) for (let y = 440; y < 540; y += 26) c.fillRect(x0 + x + (y % 52 ? 0 : 24), y, 40, 3);
    if (i === 0) {
      c.fillStyle = '#b5543a'; c.fillRect(x0, 120, 100, 330); c.fillStyle = '#f7d9a0'; c.beginPath(); c.moveTo(x0 + 10, 440); c.lineTo(x0 + 10, 220); c.quadraticCurveTo(x0 + 50, 150, x0 + 90, 220); c.lineTo(x0 + 90, 440); c.fill();
      c.fillStyle = '#7a4a22'; c.fillRect(x0 + 230, 380, 130, 70); c.fillStyle = '#9a6a3a'; c.fillRect(x0 + 224, 372, 142, 12);
      c.fillStyle = '#c99a3a'; c.beginPath(); c.ellipse(x0 + 280, 360, 18, 14, 0, 0, 7); c.fill(); c.fillRect(x0 + 292, 350, 16, 5);
      for (let s = 0; s < 8; s++) { c.fillStyle = s % 2 ? '#f2e6c4' : '#d2452f'; c.fillRect(x0 + 520 + s * 20, 200, 20, 40); }
      c.fillStyle = '#7a4a22'; c.fillRect(x0 + 516, 196, 168, 6); c.fillRect(x0 + 520, 240, 4, 190); c.fillRect(x0 + 676, 240, 4, 190);
    }
    if (i === 1) {
      for (let b = 0; b < 9; b++) { const bx = 860 - x0 + x0 + (b % 3) * 95, by = 400 - Math.floor(b / 3) * 70; c.fillStyle = '#f4f0e6'; G.rr(c, bx, by, 90, 66, 10); c.fill(); c.strokeStyle = '#8a6a43'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + 30, by); c.lineTo(bx + 30, by + 66); c.moveTo(bx + 60, by); c.lineTo(bx + 60, by + 66); c.stroke(); }
      c.strokeStyle = '#5a3a1a'; c.lineWidth = 8; c.beginPath(); c.moveTo(1340, 440); c.lineTo(1340, 200); c.moveTo(1270, 210); c.lineTo(1410, 210); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.moveTo(1280, 210); c.lineTo(1280, 320); c.moveTo(1400, 210); c.lineTo(1400, 320); c.stroke();
      c.fillStyle = '#c99a3a'; c.beginPath(); c.ellipse(1280, 325, 30, 8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(1400, 325, 30, 8, 0, 0, 7); c.fill();
      if (f('gotRupee')) { c.fillStyle = '#f4f0e6'; G.rr(c, 1255, 290, 50, 32, 6); c.fill(); c.fillStyle = '#c99a3a'; G.rr(c, 1390, 300, 20, 22, 3); c.fill(); }
    }
    if (i === 2) {
      c.fillStyle = '#6b4423'; c.fillRect(1720, 190, 230, 260);
      for (let r = 0; r < 4; r++) for (let b = 0; b < 5; b++) { c.fillStyle = ['#f4f0e6', '#e8e0f0', '#f0e0d0', '#dfeaf2'][r]; G.rr(c, 1728 + b * 44, 200 + r * 60, 40, 50, 4); c.fill(); }
      c.fillStyle = '#8a3b12'; c.fillRect(1940, 420, 140, 30);
      c.fillStyle = '#f2e6c4'; c.fillRect(2190, 130, 140, 150); c.strokeStyle = '#5a3a1a'; c.lineWidth = 4; c.strokeRect(2190, 130, 140, 150);
      c.fillStyle = '#5a5a5a'; c.fillRect(2245, 170, 26, 90); c.fillStyle = '#8a8a8a'; c.beginPath(); c.arc(2262, 160, 16, 0, 7); c.arc(2280, 145, 12, 0, 7); c.fill();
      c.fillStyle = '#a08060'; c.fillRect(2380, 60, 50, 390);
    }
  }

  /* ---------- Sushila's flashback ---------- */
  const WEAVER_FB = {
    who: 'Sushila', song: 'flashback', backTo: 'Delhi',
    beats: [
      { img: 'fb-weaver-1.png', band: 'Delhi, about 1800 · Sushila’s grandmother at her loom',
        lines: ['When my grandmother was a girl, cloth woven by hand in India was famous all over the world.',
          'Fine Indian cotton was sold in Africa, across Asia, and in Europe. Weavers like her were proud of their work.'],
        asks: [{ q: 'Who bought all that cloth?', a: ['Traders from many lands. The British East India Company bought it too, and sold it in Britain. For a long time, Indian cloth was some of the most wanted cloth in the world.'] },
          { q: 'Did she teach you to weave?', a: ['Yes. My hands learned on her loom. That is why it hurts to hear it so quiet now.'] }] },
      { img: 'fb-weaver-2.png', band: 'The early 1800s · Company ships and British mills',
        lines: ['Then things changed. In Britain, people built machines that could spin and weave cotton. Huge mills in cities like Manchester ran day and night on steam.',
          'The East India Company already ruled large parts of India. Its ships carried our <b>raw cotton</b> to those mills, and brought back cheap machine-made cloth.'],
        asks: [{ q: 'So the cotton left India and came back as cloth?', a: ['Yes. The <b>raw materials</b> went out. The <b>manufactured goods</b> came back, and we were made to buy them. That is how a <b>colony</b> was made to work for the factories.'] },
          { q: 'Why couldn’t the weavers just sell their cloth for less?', a: ['A machine is faster than any hand. And the rules of trade were written in Britain. Our cloth was taxed heavily when it went to Britain, while British cloth came into India with low taxes.'] }] },
      { img: 'fb-weaver-3.png', band: 'May 1857 · The rebellion reaches Delhi',
        lines: ['In 1857, when I was a young woman, Indian soldiers in the Company’s army, the <b>sepoys</b>, rose up against their British officers.',
          'They marched to Delhi, and many people joined them. After months of fighting, the British took the city back.'],
        asks: [{ q: 'Why did the soldiers rise up?', a: ['Anger had been growing for years, over land, taxes, and the British pushing aside old ways.', 'The spark was a rumor that new rifle cartridges were greased with cow and pig fat. That insulted both Hindus and Muslims.'] },
          { q: 'What happened to Delhi afterward?', a: ['Many people were killed or driven out of the city. The old Mughal emperor, Bahadur Shah Zafar, was sent away to Burma.', 'I do not like to speak of those months for long.'] }] },
      { img: 'fb-weaver-4.png', band: '1858 to 1877 · The British Raj',
        lines: ['After the rebellion, the British government ended the Company’s rule. In <b>1858</b> the Crown itself took direct control of India. We call it the <b>Raj</b>, which means “rule.”',
          'Queen Victoria took the title Empress of India in 1876; it was proclaimed at Delhi in 1877. The British called India the “jewel in the crown.”'],
        asks: [{ q: 'Did British rule change everyday life?', a: ['Very much. The British built <b>railways</b> and telegraph lines across India. The trains carry cotton, tea and grain to the ports, and carry British goods to every town.', 'They help people travel, too. But ask yourself: whose needs were the tracks built for?'] },
          { q: 'Why did Britain want India so much?', a: ['Raw materials for its factories. Millions of people to buy its goods. Soldiers for its army. A strong country growing rich by ruling other lands: that is <b>imperialism</b>.'] }] },
      { img: 'fb-weaver-5.png', band: 'Delhi, 1886 · Now',
        lines: ['Now it is 1886. My loom is quiet, but the young people are not.',
          'Last year, in Bombay, educated Indians formed the <b>Indian National Congress</b>. They want Indians to have a voice in how India is ruled.',
          ['Davis', 'Who pays for an empire?'],
          'I pay with my work. My grandmother taught these hands to make fine cloth.',
          'Now few people buy it. The mills in Britain get the money.'],
        asks: [{ q: 'Will India be free one day?', a: ['Who can say? You have a strange look about you, traveler, as if you already know the answer.', 'If freedom comes, I think it will come from many people working together, not from one person alone.'] },
          { q: 'How can I help?', a: ['Remember what you heard, and tell it.', 'And take this. My grandson Raman works on the railway. It is a ticket to the tea hills in the north-east, where our land grows tea for British cups. Go and see.'] }] }
    ],
    recap: {
      title: 'Imperialism in India (Unit 4.3)',
      ideas: [
        '<b>Imperialism</b> is when a strong country takes control of another land’s government, trade or people. Britain’s rule of India is a main example.',
        'India once sold handwoven cloth around the world. British mills made cheaper cloth with machines, and many Indian weavers lost their buyers.',
        'The colony sent <b>raw materials</b> such as cotton and tea to Britain and bought <b>manufactured goods</b> such as mill cloth.',
        'After the Sepoy Rebellion of 1857, the British government took direct control in 1858: the British <b>Raj</b>.',
        'Railways and telegraph lines tied India’s economy to Britain’s factories and ports.',
        'In 1885 the Indian National Congress formed, an early step in Indian <b>nationalism</b>.',
        '<b>Who paid?</b> Indian weavers paid with their work. Mills and merchants in Britain got richer.'
      ],
      timeline: [['1853', 'First passenger railway'], ['1857', 'Sepoy Rebellion'], ['1858', 'British Raj begins'], ['1869', 'Suez Canal opens'], ['1877', 'Delhi proclamation: Empress of India'], ['1885', 'Indian National Congress']],
      terms: [['Imperialism', 'a strong nation controlling other lands'], ['Colony', 'a land ruled by another country'], ['Raw materials', 'cotton, tea and other goods used to make products'],
        ['Manufactured goods', 'things made in factories'], ['Sepoy', 'an Indian soldier in the British army'], ['Raj', 'British rule over India, 1858 to 1947'],
        ['Cash crop', 'a crop grown to sell, like cotton or tea'], ['Nationalism', 'pride in your nation and the wish for it to rule itself']]
    },
    check: [
      { q: 'What did India send to the mills in Britain?', opts: ['Raw cotton', 'Finished cloth', 'Steam engines'], ok: 0,
        why: 'India sent raw cotton, a raw material. The mills turned it into cloth.' },
      { q: 'Why did many Indian hand-weavers lose their work?', opts: ['India made weaving against the law', 'Cheap machine-made cloth from British mills took their buyers', 'Cotton stopped growing in India'], ok: 1,
        why: 'Machine-made cloth from British mills was cheaper, and trade rules favored Britain, so buyers stopped buying handwoven cloth.' },
      { q: 'What happened after the Sepoy Rebellion of 1857?', opts: ['India became independent', 'The East India Company got more power', 'The British government took direct control of India (the Raj)'], ok: 2,
        why: 'In 1858 the British Crown took over from the East India Company. That began the British Raj.' },
      { q: 'Who were the sepoys?', opts: ['Indian soldiers in the British army', 'British factory owners', 'Tea farmers in the hills'], ok: 0,
        why: 'Sepoys were Indian soldiers serving in the army of the East India Company, and later the British.' },
      { q: 'Why did Britain build railways in India?', opts: ['Only so Indian families could visit each other', 'To carry raw materials to the ports and British goods inland', 'To win a race with France'], ok: 1,
        why: 'The railways mainly moved raw materials like cotton and tea to the ports, and British goods into India. People rode them too.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> Imperialism in India<br>🎫 <b>Item:</b> Railway ticket (word: <b>railroad</b>). Show it at the station gate to open the path to the Tea Hills.<br>🌱 A new sprout grows in the terrarium back home.</p>'
  };
  G.WEAVER_FB = WEAVER_FB;
  function startFlashback() {
    set('flashbackPending');
    G.flashback(WEAVER_FB, () => {
      G.take('cloth'); delete S.f.flashbackPending;
      set('fbDone');
      if (!S.journal.some(p => p.title === 'Imperialism in India')) {
        S.journal.push({ title: 'Imperialism in India', html: '<ul>' + WEAVER_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      }
      G.give('ticket'); refreshGoal();
      G.placeEnd('delhi');
    });
  }
  G.teacherFlashback = () => { G.go('delhi', 'west'); G.closePanel(); startFlashback(); };
})();

/* Tea Hills now lives in content/teahills.js (cozy garden map + station landmark + Mira's flashback). */

// Short connections between the places; shown below the world map after a completed story.
G.WORLD.reflection = () => G.S.f.teaFbDone ? 'Tea and opium link India, China and Britain; railways carry crops toward overseas markets.'
  : G.S.f.manDone ? 'Manchester’s mills need cotton and distant markets; Indian weavers face competing factory cloth.'
  : G.S.f.fbDone ? 'India’s weavers face competition from British factory cloth. The same trade connects distant lives.' : '';

;
/* ===== content/manchester.js ===== */
/* Davis Unit 4 slice · expansion 1: Europe, Manchester 1842 (Unit 4.1 The Industrial Revolution).
   Story chain:
     World map: Alexandria -> Manchester (open from the start, so students choose Delhi or Manchester first)
     Manchester (cozy map): Martha by the workers' houses asks Davis to take a dinner pail to her granddaughter Annie in the mill
     Canal wharf: chase two rats out of the cotton -> the bargeman gives a sack of raw cotton for the mill (word: raw materials)
     Hartley's Mill (landmark, side view): Mr. Pike the timekeeper signs for the cotton, lets Davis in, hands him an oil can
       -> Mr. Hughes oils the steam engine; the line shaft runs smooth (word: steam engine)
       -> Annie takes her dinner and gives Davis her fines slip for Martha (word: factory system)
     Martha's flashback: guided conversation + recap + quick check -> journal page + locomotive drawing (word: locomotive)
     The locomotive drawing opens the road to Berlin (4.2 Nationalism)
   People and the mill are fictional. Dates, laws and numbers are standard World History II content; Gabriel to check. */
(function () {
  const G = window.G, T = 40, S = G.S;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);

  /* ---------- items ---------- */
  Object.assign(G.ITEMS, {
    pail: { name: 'Dinner pail', icon: '🥣', img: 'item-pail.png', look: 'A small tin pail with a lid: bread, a bit of cheese and cold tea. Annie’s dinner.' },
    cotton: { name: 'Raw cotton sack', icon: '🧺', img: 'item-cotton.png', look: 'A sack of raw cotton, still full of seeds and bits of leaf. The bale it came from was stamped “New Orleans.”',
      word: 'Raw materials', def: 'natural things used to make products. In 1842 most of Britain’s raw cotton came from the American South, grown by enslaved people.' },
    oilcan: { name: 'Oil can', icon: '🛢️', img: 'item-oilcan.png', look: 'A brass oil can with a long thin spout, for the engine’s moving parts.',
      word: 'Steam engine', def: 'a machine that burns coal to boil water; the steam pushes parts that turn wheels. James Watt’s improved engines powered factories.' },
    slip: { name: 'Fines slip', icon: '🧾', img: 'item-slip.png', look: 'A paper slip from the mill office: “A. Platt, piecer. Talking at work: fined 2d.” Two pennies is a lot when you earn a few shillings a week.',
      word: 'Factory system', def: 'making goods in large buildings with machines, workers, set hours and strict rules, instead of at home by hand.' },
    drawing: { name: 'Locomotive drawing', icon: '📜', img: 'item-drawing.png', look: 'A folded drawing of a steam locomotive, made by Martha’s son Will. Engines like this were sold across Europe.',
      word: 'Locomotive', def: 'a steam engine on wheels that pulls a train. The Liverpool and Manchester Railway opened in 1830.' }
  });
  Object.assign(G.FACES, { Martha: 'face-martha.png', Bargeman: 'face-bargeman.png', Tom: 'face-newsboy.png', 'Mr. Pike': 'face-timekeeper.png',
    'Mr. Hughes': 'face-engineer.png', Annie: 'face-annie.png', Overseer: 'face-overseer.png' });

  // Recover rewards if a refresh interrupted the conversation that delivered them.
  [['pail', f('metMartha') && !f('gotSlip')], ['cotton', f('gotCotton') && !f('millIn')], ['oilcan', f('gotOil') && !f('engineFixed')],
    ['slip', f('gotSlip') && !f('manDone') && !f('manFbPending')], ['drawing', f('gotDrawing')]]
    .forEach(([id, owed]) => { if (owed && !G.has(id)) G.give(id, true); });

  /* ---------- goal line and hints ---------- */
  const ratsLeft = () => Math.max(0, 2 - ((S.f.chased_rat || 0) - (S.f.ratBase || 0)));
  function step() {
    if (!f('manDone')) {
      if (!f('metMartha')) return 'martha';
      if (!f('gotCotton')) return !f('metBarge') ? 'barge' : ratsLeft() ? 'rats' : 'bargeBack';
      if (!f('millIn')) return 'pike';
      if (!f('engineFixed')) return 'engine';
      if (!f('beltFixed') && !f('gotSlip')) return 'belts';
      if (!f('gotSlip')) return 'annie';
      return 'bring';
    }
    return 'done';
  }
  const GOALS = {
    martha: 'Somebody in Manchester has a story. Look around the workers’ houses.',
    barge: 'The mill gate is shut to strangers. Find a reason to go in.',
    rats: () => ratsLeft() > 1 ? 'Pests are chewing the cotton on the wharf. (2 left)' : 'Pests are chewing the cotton on the wharf. (1 left)',
    bargeBack: 'The wharf is clear. Someone will be pleased.',
    pike: 'Now you have business at the mill.',
    engine: 'The whole mill is shaking. Find out why.',
    belts: 'The big spinning machines have stopped. Help get the power flowing again.',
    annie: 'Annie still hasn’t had her dinner.',
    bring: 'Martha is waiting for news of Annie.',
    done: 'Manchester is done. The road to Berlin is open on the world map.'
  };
  const goalText = () => { const g = GOALS[step()]; return typeof g === 'function' ? g() : g; };
  const refreshGoal = () => G.setGoal(goalText());
  const HINTS = {
    martha: ['Someone near the little brick houses is waiting for help.', 'Look in the lower left of Manchester, in front of the terraced houses.', 'Walk to Martha by the terraces and tap her.'],
    barge: ['The mill needs cotton to run. Where does the cotton arrive?', 'The canal wharf is at the bottom of the map.', 'Walk down the lane to the wharf and talk to the bargeman beside the cotton bales.'],
    rats: ['Something is nibbling the cotton.', 'The rats run around the wharf near the bales.', 'Walk close to a rat and tap 👜 Swing to chase it off. Two rats will do.'],
    bargeBack: ['The rats are gone. Someone will be pleased.', 'The bargeman is by the bales on the wharf.', 'Talk to the bargeman again. He will give you a sack of cotton for the mill.'],
    pike: ['Mills always need more cotton.', 'Go into the mill through the big door at the top of the map. Mr. Pike stands at the gate.', 'In the mill yard, pick the raw cotton sack in your satchel, then tap Mr. Pike.'],
    engine: ['Every machine in the mill is driven by one engine.', 'The engine house is in the middle of the mill scene.', 'Pick the oil can in your satchel, then tap the steam engine (or Mr. Hughes).'],
    belts: ['The engine runs, but the power isn’t reaching the machines.', 'The line shaft runs along the ceiling past the engine. Mr. Hughes knows how it works.', 'Tap the line shaft (or talk to Mr. Hughes), then put the steps in order: from the coal to the spinning mules.'],
    annie: ['Annie has not eaten since six this morning.', 'The spinning room is at the far right of the mill.', 'Pick the dinner pail in your satchel, then tap Annie.'],
    bring: ['Martha will want to know how Annie is.', 'Leave the mill and go to Martha by the terraces.', 'Walk out of the mill on the left, then talk to Martha. She will take the slip.'],
    done: ['Your journal has a new page.', 'The exit is at the left end of the main street.', 'Walk off the left edge of the street, then pick Berlin on the world map.']
  };
  const PLACES = {
    martha: { x: 7 * T + 20, y: 25 * T + 36, label: 'Martha' },
    barge: { x: 31 * T, y: 25 * T + 20, label: 'Bargeman' },
    rats: { x: 28 * T, y: 25 * T + 20, label: 'Rats' },
    bargeBack: { x: 31 * T, y: 25 * T + 20, label: 'Bargeman' },
    bring: { x: 7 * T + 20, y: 25 * T + 36, label: 'Martha' },
    done: { x: 30, y: 15 * T + 20, label: 'World map' }
  };
  const MILL_SPOTS = { pike: 'pike', engine: 'hughes', belts: 'shaft', annie: 'annie', bring: 'exit', done: 'exit', martha: 'exit', barge: 'exit', rats: 'exit', bargeBack: 'exit' };

  G.holdEvents = () => G.sceneName === 'manchester' && step() === 'rats'; // one thing at a time: no rally while the rats run
  const prevGuide = G.guideTarget;
  G.guideTarget = function () {
    const k = step();
    if (G.sceneName === 'manchester' && k === 'rats' && G.scene.davis) { // the nearest rat, wherever it runs
      const D = G.scene.davis, rat = (G.scene.foes || []).filter(e => e.type === 'rat' && e.dead <= 0).sort((a, b) => Math.hypot(a.x - D.x, a.y - D.y) - Math.hypot(b.x - D.x, b.y - D.y))[0];
      if (rat) return { x: rat.x, y: rat.y, label: 'Rats', foe: rat };
    }
    if (G.sceneName === 'manchester') return PLACES[k] || { x: 24 * T + 40, y: 11 * T, label: 'Mill door' };
    if (G.sceneName === 'mill') {
      const h = G.scene.def.hotspots.find(h => h.id === MILL_SPOTS[k]);
      return h && { x: h.x + h.w / 2, y: h.y + h.h / 2, label: h.name };
    }
    return prevGuide && prevGuide();
  };
  const prevHint = G.hint;
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    if (G.sceneName !== 'manchester' && G.sceneName !== 'mill') return prevHint();
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + HINTS[step()][level]]]);
  };

  /* ---------- world map: Manchester and Berlin ---------- */
  const W = G.WORLD.nodes;
  delete W.manchester.open;
  Object.assign(W.manchester, { name: 'Manchester, England · 1842', big: true, done: () => f('manDone'), enter: () => G.go('manchester', 'west') });
  Object.assign(W.berlin, { open: () => f('manDone'), lockText: 'Finish Manchester to open the road to Berlin.', enter: berlin });
  const prevWorldGoal = G.WORLD.goal;
  G.WORLD.goal = () => !f('fbDone') && !f('manDone') ? 'Pick a place: Delhi in Asia or Manchester in Europe.'
    : f('manDone') && !f('fbDone') ? 'Berlin is open. Delhi in Asia is waiting too.'
    : f('fbDone') && !f('manDone') ? 'Manchester in Europe is waiting. ' + prevWorldGoal()
    : f('berlinFbDone') && f('teaFbDone') ? 'You finished every place! You can visit any place again.'
    : G.openPlaces();
  // every open place whose story is not finished
  G.openPlaces = () => 'Still waiting for you: ' + Object.values(G.PLACES).filter(P => !f(P.done) && (!W[P.node].open || W[P.node].open())).map(P => P.name).join(' · ');
  function berlin() {
    G.panel(`<h2>🏛️ Berlin, Prussia</h2>
      <p>Will’s drawing shows the kind of engine British works sold all over Europe. In Berlin, the Borsig works built its first locomotive in <b>1841</b>, and the German states were soon laying railways of their own.</p>
      <p>In 1842 there is no country called Germany yet, only dozens of German states. Railways, factories and a shared language would help pull them together.</p>`);
    G.note('In 1842 there was no single Germany, only many German states. Railways and industry helped tie them together.');
  }

  /* ---------- Manchester, 1842: the cozy top-down map ---------- */
  const rects = [
    { t: 't', x: 0, y: 0, w: 48, h: 1 },
    { t: 'W', x: 0, y: 1, w: 1, h: 13 }, { t: 'W', x: 0, y: 17, w: 1, h: 9 },
    { t: 'r', x: 0, y: 14, w: 45, h: 3 },                              // the main street, cobbled
    { t: 'r', x: 22, y: 11, w: 5, h: 3 },                              // the mill yard lane
    { t: 'r', x: 28, y: 17, w: 3, h: 8 },                              // the lane down to the canal
    { t: 'r', x: 1, y: 17, w: 15, h: 2 },                              // the lane in front of the terraces
    { t: 'b', x: 2, y: 1, w: 10, h: 11, label: 'Chapel', roof: '#5a5a66', wall: '#b8a890', look: 'A plain stone chapel. On Sundays it is the only quiet place in town; some children learn to read at Sunday school here.' },
    { t: 'b', x: 13, y: 0, w: 22, h: 12, label: 'Hartley’s Cotton Mill', roof: '#4a4a52', wall: '#a2503a', look: 'Six floors of red brick and rows of windows. Hundreds of people work inside. People call Manchester “Cottonopolis.”' },
    { t: 'D', x: 24, y: 11, w: 2, h: 1, label: 'Mill gate (go in)' },
    { t: 'b', x: 35, y: 1, w: 2, h: 11, label: 'Mill chimney', roof: '#3a3a40', wall: '#8a4030', look: 'The mill chimney. Smoke pours out day and night. The whole town smells of coal.' },
    { t: 's', x: 37, y: 5, w: 6, h: 7, label: 'Coal yard', col: '#2b2b30', look: 'Heaps of coal brought in by canal and rail. Coal boils the water that drives the engine.' },
    { t: 'f', x: 37, y: 12, w: 6, h: 1 },
    { t: 'p', x: 43, y: 1, w: 2, h: 13 }, { t: 'p', x: 43, y: 17, w: 2, h: 10 },
    { t: 'k', x: 45, y: 0, w: 2, h: 32, label: 'Railway to Liverpool', look: 'The Liverpool and Manchester Railway, opened in 1830: the first railway between two cities where steam trains carried passengers and goods.' },
    { t: 'x', x: 47, y: 0, w: 1, h: 32 },
    { t: 'b', x: 2, y: 17, w: 13, h: 8, label: 'Workers’ terraced houses', roof: '#6a3a2a', wall: '#9a4a36', look: 'Rows of small brick houses built back to back, quick and cheap, for the mill workers. Whole families share two rooms.' },
    { t: 'x', x: 17, y: 19, w: 1, h: 1, label: 'Street pump', look: 'The one water pump for the whole street. In 1832 cholera spread through Manchester from dirty water like this.',
      paint: (c, X, Y) => { c.fillStyle = '#4a4a52'; c.fillRect(X + 14, Y + 2, 12, 34); c.fillRect(X + 22, Y + 8, 14, 5); c.fillStyle = '#7a8a9a'; c.fillRect(X + 10, Y + 34, 20, 4); } },
    { t: 'b', x: 19, y: 17, w: 8, h: 7, label: 'Mill office', roof: '#4a3a30', wall: '#c8b49a', look: 'The mill office. Wages are paid here on Saturdays, minus any fines.' },
    { t: 'p', x: 14, y: 24, w: 30, h: 3 },                             // the wharf (stone)
    { t: 's', x: 31, y: 22, w: 6, h: 2, label: 'Cotton bales', col: '#efe8d8', look: 'Bales of raw cotton just off the barge, stamped “New Orleans.” They crossed the Atlantic to Liverpool, then came up by canal.' },
    { t: 'z', x: 37, y: 23, w: 4, h: 2, label: 'Crane', look: 'A wooden hand crane for lifting bales off the barges.' },
    { t: 'w', x: 0, y: 27, w: 47, h: 5, label: 'The canal', look: 'The canal. Since the Bridgewater Canal opened in 1761, barges have brought cheap coal into Manchester. Now they bring cotton too.' },
    { t: 'z', x: 30, y: 27, w: 7, h: 2, label: 'Barge', look: 'A long, narrow canal barge, pulled by a horse along the towpath.' },
    { t: 'r', x: 1, y: 25, w: 14, h: 2 }
  ];
  const man = G.makeTopdown({
    id: 'manchester', name: 'Manchester, England · 1842', art: 'map-manchester.png', eveningArt: 'map-manchester-evening.png', eveningWhen: () => f('manDone'), song: 'manchester', charH: 76,
    w: 1920, h: 1280, rects,
    spawns: { start: [1 * T + 20, 15 * T + 20, 'right'], west: [1 * T + 20, 15 * T + 20, 'right'], mill: [24 * T + 40, 12 * T + 10, 'down'] },
    foes: [{ type: 'rat', x: 22, y: 25 }, { type: 'rat', x: 27, y: 26 }, { type: 'rat', x: 40, y: 26 }, { type: 'soot', x: 13, y: 12 }, { type: 'soot', x: 38, y: 13 }],
    ouchText: 'Ouch! Rats and soot sprites slow you down. Tap 👜 Swing to chase them off.',
    goal: goalText,
    zones: [
      { x: 0, y: 14, w: 1, h: 3, fn: () => { G.sfx('door'); G.S.node = 'manchester'; G.go('world'); } },
      { x: 24, y: 11, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('mill', 'fresh'); } }
    ],
    npcs: [
      { id: 'martha', accepts: ['slip'], name: 'Martha', x: 7, y: 25, reach: 70, pal: { skin: '#e8c0a0', hair: '#bdb6aa', top: '#5a4a6a', bottom: '#4a3a3a' }, opts: { scarf: '#8a8a7a' }, spr: 'spr-martha.png',
        mark: () => !f('metMartha') || (G.has('slip') && !f('manDone')),
        look: 'A woman of about fifty in a gray shawl, sitting on a doorstep. Her hands are rough and quick.', talk: talkMartha },
      { id: 'barge', name: 'Bargeman', x: 31, y: 25, reach: 70, pal: { skin: '#d8a080', hair: '#5a3a20', top: '#3a5a7a', bottom: '#4a4038' }, spr: 'spr-bargeman.png',
        mark: () => f('metMartha') && !f('gotCotton'),
        look: 'A big man in a blue jacket and a flat cap, guarding a pile of cotton bales.', talk: talkBarge },
      { id: 'tom', name: 'Tom', x: 20, y: 16, pal: { skin: '#f0c8a8', hair: '#8a5a2a', top: '#7a6a50', bottom: '#3a3a40' }, spr: 'spr-newsboy.png',
        look: 'A newsboy with a bundle of papers under his arm.', talk: talkTom }
    ],
    onEnter() {
      if (f('manFbPending') && !f('manDone')) { startFlashback(); return; }
      if (!f('seenMan')) {
        set('seenMan');
        say([['Davis', 'Coal smoke, rain, and a noise like a thousand sewing machines. So this is the Industrial Revolution.'],
          ['Davis', 'A woman is sitting by the little brick houses. She looks at the mill again and again. Something is wrong.']]);
      }
    }
  });
  G.scenes.manchester = man;

  function talkMartha() {
    if (f('manDone')) return G.placeOwed('manchester') ? G.placeEnd('manchester') : G.storyAgain('Martha', G.MARTHA_FB, () => say([['Martha', 'Mind how you go, lad. And if you meet Will’s engines on your travels, wave for me.']]));
    if (G.has('slip')) {
      return say([['Martha', 'You saw our Annie? A fines slip… two pennies for talking. Two pennies is bread for a day.'],
        ['Martha', 'Sit down, lad. I started in a mill younger than Annie. I’ll tell you how it all came to be, from the village to these chimneys.']],
        () => { G.take('slip'); startFlashback(); });
    }
    if (!f('metMartha')) {
      set('metMartha'); set('gotPail');
      return say([['Martha', 'You’re not from round here, love. Nobody in Manchester has shoes that clean.'],
        ['Davis', 'I’m… visiting. Is everything OK?'],
        ['Martha', 'No, lad. My granddaughter Annie forgot her dinner. She’s twelve. She went to the mill at six, and she works till seven tonight.'],
        ['Martha', 'They won’t let me through the gate. I’m too old for the mill now. They might let you in if you have business there. Will you take her this pail?']],
        () => { G.give('pail'); refreshGoal(); });
    }
    say([['Martha', f('millIn') ? 'Annie’s in the spinning room, at the top of the mill. Bless you.' : 'The gate only opens for workers and deliveries. The cotton comes up the canal; maybe the wharf can help you.']]);
  }
  function talkBarge() {
    if (f('gotCotton')) return say([['Bargeman', 'Liverpool and back, every week. This cotton has seen more of the world than I have.']]);
    if (!f('metBarge')) {
      set('metBarge'); S.f.ratBase = S.f.chased_rat || 0; G.save();
      return say([['Bargeman', 'Watch yourself, lad, the wharf’s crawling with rats. They nest in the bales and chew the cotton to bits.'],
        ['Davis', 'Where does all this cotton come from?'],
        ['Bargeman', 'Across the ocean from New Orleans, in America, to Liverpool. Then up here by canal. Most of the cotton in Manchester comes from the American South.'],
        ['Bargeman', 'Picked by enslaved people, they say. Britain freed the enslaved in its own colonies years ago, but the mills still buy what slavery grows.'],
        ['Bargeman', 'Chase off a couple of those rats and I’ll find you a job. Hartley’s mill is waiting on a sample sack.']], refreshGoal);
    }
    if (ratsLeft()) return say([['Bargeman', ratsLeft() > 1 ? 'Still two rats at my bales! Give them a swing of that bag.' : 'One more rat at my bales! Give it a swing of that bag.']]);
    set('gotCotton');
    say([['Bargeman', 'That’s enough. The others will hide now. Good lad. Here: a sample sack for Hartley’s mill.'],
      ['Bargeman', 'Take it to Mr. Pike at the mill gate. He signs for every pound of cotton that goes in.']],
      () => { G.give('cotton'); refreshGoal(); G.note('In 1842 most of Britain’s raw cotton came from the American South, grown by enslaved people.'); });
  }
  function talkTom() {
    const n = (S.f.tomTalk || 0) % 3; S.f.tomTalk = n + 1; G.save();
    say([[['Tom', 'Northern Star! Read all about it! Parliament said no to the Charter! Three million names on the petition, and they said no!'],
      ['Tom', 'The Chartists want every man to have the vote, not just the rich. My dad signed. He can’t vote, but he can sign.'],
      ['Tom', 'I sell papers so I don’t have to go in the mill. Mind the rats by the canal; they’re as big as cats.']][n]]);
    if (n === 0) G.note('1842: the Chartists’ petition for votes for all men had over 3 million signatures. Parliament rejected it.');
  }

  /* ---------- Hartley's Mill: landmark adventure, side view ---------- */
  const GY = 500, PW = 810;
  const pals = {
    pike: [{ skin: '#e8c0a0', hair: '#4a3a30', top: '#2a2a30', bottom: '#2a2a30' }, {}],
    hughes: [{ skin: '#7a4a2c', hair: '#1c120a', top: '#6a5a40', bottom: '#3a3a40' }, {}],
    annie: [{ skin: '#f0c8a8', hair: '#a0602a', top: '#7a8a9a', bottom: '#7a8a9a' }, { robe: true }],
    overseer: [{ skin: '#e0b090', hair: '#3a2a1a', top: '#4a3a5a', bottom: '#3a3a3a' }, {}]
  };
  const person = (who, x, h = 180, flip = true) => c => G.sprite(c, 'spr-' + who + '-side.png', x, GY, h * .62, h,
    k => { if (flip) k.scale(-1, 1); G.sidePerson(k, pals[who][0], h, 0, pals[who][1]); });
  const millDef = {
    id: 'mill', name: 'Hartley’s Cotton Mill · Manchester, 1842', song: 'mill',
    panels: ['mill-1.png', 'mill-2.png', 'mill-3.png'], panelW: PW, groundY: GY, davisH: 190, startX: 140, minX: 60, maxX: 2360,
    goal: goalText,
    get lookAround() { return f('millIn') ? 'Belts, wheels and spinning machines as far as I can see. The noise is so loud people talk with their hands.' : 'A walled yard, a clock tower and a gate. Nobody gets in without business here.'; },
    noUse: () => 'That doesn’t help here. Think about who needs what in the mill.',
    onEnter() {
      if (!f('seenMill')) { set('seenMill'); setTimeout(() => G.toast('Tap people and things to talk, look and give.', 5000), 400); }
    },
    paint: paintMill,
    // the mill door stops Davis until Mr. Pike signs for the cotton, and says why (it used to stop him without a word)
    barriers: [{ at: 700, open: () => f('millIn'), onBlock: () => say([['Davis', G.S.inv.includes('cotton')
      ? 'The mill door is locked. I have the cotton sack. I should give it to Mr. Pike.'
      : 'The mill door is locked. Mr. Pike only lets in workers and deliveries. Maybe the wharf on the canal can help.']]) }],
    hotspots: [
      { id: 'exit', name: 'Way out to the street', x: 0, y: 140, w: 100, h: 380, at: 70,
        look: 'The yard gate back out to the street.', act: () => { G.sfx('door'); G.go('manchester', 'mill'); } },
      { id: 'clock', draw: c => { c.save(); c.strokeStyle='#43372a';c.lineWidth=2.5;c.beginPath();c.moveTo(281,142);c.lineTo(281,116);c.moveTo(281,142);c.lineTo(281,161);c.stroke();c.restore(); }, name: 'Mill clock', x: 200, y: 60, w: 150, h: 170, at: 270,
        look: 'The mill clock. Workers say it runs slow at dinner time and fast in the morning, so the day gets longer. Late by five minutes? Fined.' },
      { id: 'bell', name: 'Mill bell', x: 380, y: 60, w: 90, h: 120, at: 420, look: 'The bell rings at half past five in the morning to wake the whole street.' },
      { id: 'pike', name: 'Mr. Pike, the timekeeper', x: 520, y: 300, w: 80, h: 200, at: 470, draw: person('pike', 560),
        look: 'A thin man in a black coat with a big pocket watch and a ledger of names and minutes.', act: talkPike,
        use: id => {
          if (id !== 'cotton' || f('millIn')) return false;
          G.take('cotton'); set('millIn'); set('gotOil'); millDef.maxX = 2360;
          say([['Mr. Pike', 'A sample from the wharf? About time. One sack, signed for.'],
            ['Mr. Pike', 'You may go in, but make yourself useful. The engine’s been shaking all morning and Mr. Hughes wants oil. Take him this can.'],
            ['Davis', 'Also, I have a dinner pail for Annie Platt.'],
            ['Mr. Pike', 'Dinner break is not till one. Quick about it, then. The overseer fines for idling.']],
            () => { G.give('oilcan'); refreshGoal(); G.toast('🚪 The mill door is open.'); });
          return true;
        } },
      { id: 'gate', name: 'Mill door', x: 640, y: 160, w: 170, h: 320, at: 690,
        look: () => f('millIn') ? 'The mill door is open. The noise pours out.' : 'Heavy wooden doors, locked. A notice lists the rules and the fines.',
        act: () => say([['Davis', f('millIn') ? 'In we go.' : 'Locked. Mr. Pike decides who gets in.']]) },
      { id: 'engine', draw: (c,t) => {
          const smooth=f('engineFixed'),a=t*(smooth?2.4:.35);
          c.save();c.translate(1350+(smooth?0:Math.sin(t*24)*1.5),295);c.scale(1,1.1);c.strokeStyle='rgba(174,139,83,.7)';c.lineWidth=2;
          for(let i=0;i<6;i++){const q=a+i*Math.PI/3;c.beginPath();c.moveTo(Math.cos(q)*18,Math.sin(q)*18);c.lineTo(Math.cos(q)*101,Math.sin(q)*101);c.stroke();}c.restore();
          c.save();c.strokeStyle='rgba(235,187,115,.8)';c.lineWidth=3;
          for(let i=0;i<4;i++){const q=((f('beltFixed') ? t*.8 : smooth ? 0 : t*.12)+i/4)%1;c.beginPath();c.moveTo(1478+67*q,75+225*q);c.lineTo(1478+67*(q+.035),75+225*(q+.035));c.stroke();}c.restore();
        }, name: 'Steam engine', x: 870, y: 120, w: 610, h: 360, at: 1100,
        look: () => f('engineFixed') ? 'The great beam rocks up and down, smooth and steady. One engine drives every machine on six floors.' : 'A huge beam engine, taller than a house. It shudders and squeals; the whole floor shakes.',
        act: () => G.has('oilcan') && !f('engineFixed') ? useOil('oilcan') : say([['Davis', f('engineFixed') ? 'Running smooth now.' : 'It’s squealing like it needs oil. I shouldn’t touch it without the engine man.']]),
        use: id => useOil(id) },
      { id: 'hughes', name: 'Mr. Hughes, the engine man', x: 1320, y: 300, w: 80, h: 200, at: 1270, draw: person('hughes', 1360),
        look: 'The engine man, in a leather apron, covered in grease and coal dust.', act: talkHughes, use: id => useOil(id) },
      { id: 'shaft', name: 'Line shaft and belts', x: 1420, y: 40, w: 190, h: 160, at: 1500,
        look: 'An iron shaft runs along the ceiling. Leather belts drop from it to every machine. When the engine turns, everything turns.',
        act: () => f('engineFixed') && !f('beltFixed') ? G.powerPuzzle() : say([['Davis', f('beltFixed') ? 'Every belt is spinning. Clack-clack-clack.' : 'The shaft shudders with the engine. Something has to be fixed first.']]) },
      { id: 'mules', name: 'Spinning mules', x: 1640, y: 200, w: 300, h: 260, at: 1780, hidden: () => !f('millIn'),
        look: 'Spinning mules: each machine spins hundreds of threads at once. One spinner and a few children run a pair of them.' },
      { id: 'annie', name: 'Annie', x: 1990, y: 330, w: 70, h: 170, at: 1940, draw: person('annie', 2025, 150),
        look: 'A girl of twelve, barefoot on the oily floor, darting in to tie broken threads while the machine moves.', act: talkAnnie,
        use: id => {
          if (id !== 'pail') return false;
          if (!f('engineFixed')) { say([['Annie', 'Not now! The threads keep snapping. If I stop, I’m fined. Can’t someone fix that shaking?']]); return true; }
          if (!f('beltFixed')) { say([['Annie', 'The big machines have stopped, and the overseer is shouting. The belt’s off the shaft! Mr. Hughes can fix it.']]); return true; }
          G.take('pail'); set('gotSlip');
          say([['Annie', 'My dinner! Gran sent you? Thank you!'],
            ['Annie', 'The engine’s quiet now, so the threads aren’t snapping and the overseer’s calmed down. I can eat at one.'],
            ['Annie', 'Give Gran this, will you? It’s my fines slip. Two pennies for talking. She keeps them all in a tin; she says one day someone will want to read them.']],
            () => { G.give('slip'); refreshGoal(); G.note('Mill workers were fined for being late, talking, or a broken thread. Fines came out of their wages.'); });
          return true;
        } },
      { id: 'overseer', name: 'The overseer', x: 2200, y: 300, w: 80, h: 200, at: 2150, draw: person('overseer', 2240),
        look: 'The overseer, with a watch in one hand and a strap in his belt. He walks the rows all day.', act: talkOverseer },
      { id: 'notice', name: 'Notice of fines', x: 2300, y: 110, w: 110, h: 140, at: 2330,
        look: 'RULES: Doors locked at 6 o’clock. Late: fined. Talking, whistling, or opening a window: fined. Leaving without notice: lose a week’s wages.' }
    ]
  };
  function useOil(id, asked) {
    if (id !== 'oilcan' || f('engineFixed')) return false;
    G.take('oilcan'); set('engineFixed');
    say([...(asked === true ? [] : [['Mr. Hughes', 'The oil! Pass it here, lad.']]),
      ['Mr. Hughes', '…There. Hear that? Smooth as a hymn. When this engine shakes, the shaft shakes, and every thread upstairs snaps.'],
      ['Mr. Hughes', 'But she shook so hard the main belt jumped off the line shaft. The spinning room upstairs has stopped dead.'],
      ['Mr. Hughes', 'I’ll climb up and fix it. First, show me you understand the mill. Tell me how the power gets from the coal to Annie’s machine. Tap the line shaft when you’re ready.']],
      () => { refreshGoal(); G.note('One steam engine turned a line shaft that drove every machine in the mill.'); });
    return true;
  }
  function talkPike() {
    // one-click play: if Davis already carries the cotton sack, clicking Mr. Pike hands it over
    if (!f('millIn') && G.S.inv.includes('cotton')) { const h = millDef.hotspots.find(h => h.id === 'pike'); if (h && h.use('cotton')) return; }
    if (f('millIn')) return say([['Mr. Pike', 'Thirty-two late this week. Fined, every one. Time is money, young man.']]);
    say([['Mr. Pike', 'Halt. Workers only. The doors were locked at six.'],
      ['Davis', 'I just need to bring something to a girl named Annie.'],
      ['Mr. Pike', 'No business, no entry. If you were bringing cotton, now, that would be business.']]);
  }
  function talkHughes() {
    if (f('engineFixed') && !f('beltFixed')) return G.powerPuzzle();
    const oil = () => useOil('oilcan', true);
    if (f('engineFixed')) return say([['Mr. Hughes', 'My son’s apprenticed at the locomotive works. Same idea as this engine, but on wheels. That’s the future, lad.']]);
    say([['Mr. Hughes', G.has('oilcan') ? 'Is that oil? Give it here, quick!' : 'She’s squealing for oil and Pike’s got the can.'],
      ['Mr. Hughes', 'Before engines, mills had to sit beside fast rivers to turn a water wheel. Steam means you can build a mill anywhere there’s coal.']], G.has('oilcan') ? oil : undefined);
  }
  function talkAnnie() {
    if (f('gotSlip')) return say([['Annie', 'Tell Gran I’m all right. Twelve hours, then home. Under the new law I’m only meant to work nine, but who’s counting?']]);
    const annie = millDef.hotspots.find(h => h.id === 'annie');
    say([['Annie', 'Can’t talk, I’ll be fined! I’m a piecer: when a thread breaks, I tie it while the machine’s still moving.'],
      ['Annie', f('beltFixed') ? 'It’s calmer now. Have you got something for me?' : f('engineFixed') ? 'The big machines have stopped! The belt’s off the shaft.' : 'And the whole room is shaking today. The threads won’t stop snapping.']], f('beltFixed') && G.has('pail') ? () => annie.use('pail') : undefined);
  }
  function talkOverseer() {
    say([['Overseer', f('engineFixed') ? 'Machines are running smooth. Good. Back to work, everyone.' : 'Broken threads, broken threads! Every one costs Mr. Hartley money.'],
      ['Overseer', 'Since the Factory Act, inspectors come round checking the children’s ages and hours. Four inspectors for all the mills in England. They can’t be everywhere.']]);
    G.note('The Factory Act of 1833 limited children’s hours in textile mills and sent inspectors to check.');
  }
  // placeholder painting for the three mill panels
  function paintMill(c, i, x0) {
    const brick = '#9a4a36';
    if (i === 0) {
      c.fillStyle = '#9aa4ae'; c.fillRect(x0, 0, PW, 540); // rainy sky
      c.fillStyle = brick; c.fillRect(x0, 40, PW, 400);
      c.fillStyle = '#7a3a2a'; for (let y = 60; y < 440; y += 24) c.fillRect(x0, y, PW, 2);
      c.fillStyle = '#b5543a'; c.fillRect(x0, 120, 100, 330); c.fillStyle = '#9aa4ae'; c.fillRect(x0 + 12, 200, 76, 240);
      c.fillStyle = '#5a3a2a'; c.fillRect(x0 + 200, 40, 150, 200); c.fillStyle = '#f2eee0'; c.beginPath(); c.arc(x0 + 275, 130, 50, 0, 7); c.fill();
      c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 + 275, 130); c.lineTo(x0 + 275, 95); c.moveTo(x0 + 275, 130); c.lineTo(x0 + 300, 140); c.stroke();
      c.fillStyle = '#c99a3a'; c.beginPath(); c.arc(x0 + 425, 120, 30, Math.PI, 0); c.lineTo(x0 + 455, 150); c.lineTo(x0 + 395, 150); c.fill();
      c.fillStyle = '#4a2e1a'; c.fillRect(x0 + 640, 160, 170, 290); c.fillStyle = f('millIn') ? '#2a1a10' : '#6b4423'; c.fillRect(x0 + 655, 175, 140, 275);
    } else {
      c.fillStyle = '#5a5048'; c.fillRect(x0, 0, PW, 540);
      c.fillStyle = '#6a6058'; for (let w = 0; w < 4; w++) { c.fillStyle = '#9aa4ae'; c.fillRect(x0 + 60 + w * 200, 60, 90, 120); }
      c.fillStyle = '#3a3430'; c.fillRect(x0, 40, PW, 14);
      if (i === 1) {
        c.fillStyle = '#3a3a40'; c.fillRect(x0 + 80, 140, 40, 300); c.fillRect(x0 + 300, 140, 40, 300);
        c.save(); c.translate(x0 + 210, 150); c.rotate(f('engineFixed') ? Math.sin(G.t * 2) * .12 : Math.sin(G.t * 9) * .05); c.fillStyle = '#2a2a30'; c.fillRect(-170, -14, 340, 28); c.restore();
        c.strokeStyle = '#2a2a30'; c.lineWidth = 14; c.beginPath(); c.arc(x0 + 360, 330, 90, 0, 7); c.stroke();
      } else {
        for (let m = 0; m < 2; m++) { c.fillStyle = '#6b4423'; c.fillRect(x0 + 20 + m * 200, 280, 180, 150); c.fillStyle = '#efe8d8'; for (let s = 0; s < 14; s++) c.fillRect(x0 + 28 + m * 200 + s * 12, 260, 3, 30); }
        c.fillStyle = '#f2eee0'; c.fillRect(x0 + 680, 110, 110, 140);
      }
      c.fillStyle = '#4a4038'; c.fillRect(x0, 430, PW, 110);
      c.strokeStyle = '#2a2420'; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, 70); c.lineTo(x0 + PW, 70); c.stroke();
    }
    if (i === 0) { c.fillStyle = '#5a5a5a'; c.fillRect(x0, 430, PW, 110); }
  }
  // code-drawn dialogue faces until the ChatGPT portraits arrive
  const facePal = { Martha: [{ skin: '#e8c0a0', hair: '#bdb6aa', top: '#5a4a6a', bottom: '#4a3a3a' }, { scarf: '#8a8a7a' }],
    Bargeman: [{ skin: '#d8a080', hair: '#5a3a20', top: '#3a5a7a', bottom: '#4a4038' }, {}], Tom: [{ skin: '#f0c8a8', hair: '#8a5a2a', top: '#7a6a50', bottom: '#3a3a40' }, {}],
    'Mr. Pike': pals.pike, 'Mr. Hughes': pals.hughes, Annie: pals.annie, Overseer: pals.overseer };
  const drawFace = G.drawFace;
  G.drawFace = function (k, who) {
    drawFace(k, who);
    if (!facePal[who]) return;
    k.save(); k.translate(48, 190); G.sidePerson(k, facePal[who][0], 190, 0, facePal[who][1]); k.restore();
  };
  const mill = G.makeSide(millDef);
  G.scenes.mill = mill;

  /* ---------- Martha's flashback ---------- */
  const MARTHA_FB = {
    id: 'manchester', who: 'Martha', song: 'flashback', backTo: 'Manchester',
    beats: [
      { img: 'fb-martha-1.png', band: 'A Lancashire village, about 1797 · Martha as a little girl',
        lines: ['When I was small, we lived in a village. Mam spun thread at a wheel by the fire, and Dad wove it into cloth on a loom in our cottage.',
          'A merchant brought the raw cotton and paid us for the cloth. Work and home were the same place. We call that the <b>cottage industry</b> now.'],
        asks: [{ q: 'Why did your family leave?', a: ['The landowners fenced off the common fields where we grazed our cow. It was all legal; Parliament passed the acts. We call it <b>enclosure</b>.', 'Big farms with new methods grew more food with fewer hands. So the hands went to the towns.'] },
          { q: 'Was village life better?', a: ['Harder than you’d think, and poorer. But we kept our own hours. Nobody rang a bell at us.'] }] },
      { img: 'fb-martha-2.png', band: 'Manchester, about 1800 · The mills rise',
        lines: ['Then came the machines. The spinning jenny, then <b>Arkwright’s water frame</b> in 1769, then <b>Crompton’s mule</b> in 1779. One machine spun what a hundred women spun at home.',
          'And <b>James Watt’s steam engine</b> meant a mill didn’t need a river anymore. It needed coal. Manchester had coal close by, canals, and the port of Liverpool. So the mills came here.'],
        asks: [{ q: 'Why did all this start in Britain?', a: ['Lots of coal and iron. Rivers, canals and ports. Money to invest, which you call <b>capital</b>. Colonies and trade to buy raw cotton and sell cloth.', 'And people pushed off the land, needing work. Put it all together and you get the <b>Industrial Revolution</b>.'] },
          { q: 'Who owned the mills?', a: ['Men with money to build them and buy the machines. The workers owned nothing but their hands and their hours.'] }] },
      { img: 'fb-martha-3.png', band: 'Hartley’s Mill, 1801 · Martha, nine years old, a piecer',
        lines: ['I went into the mill at nine. The bell rang at half past five. We worked from six in the morning till seven or eight at night.',
          'I was a <b>piecer</b>, like Annie: tying broken threads while the machine moved. Small hands, small wages. If you were late, you were fined. If you fell asleep, you were strapped.'],
        asks: [{ q: 'Why did they hire children?', a: ['Children were cheap, quick and small enough to crawl under the machines. Many families needed every wage just to pay rent and buy bread.', 'That is what we mean by <b>child labor</b>.'] },
          { q: 'Were you ever hurt?', a: ['I lost the tip of this finger to a mule carriage when I was ten. Others lost far more. There were no guards on the machines then.'] }] },
      { img: 'fb-martha-4.png', band: '1830 to 1833 · Reformers and the Factory Act',
        lines: ['Some people spoke up. Richard Oastler wrote that children in the mills lived worse than slaves. Michael Sadler’s committee heard mill children tell their stories in Parliament.',
          'In <b>1833</b> Parliament passed the <b>Factory Act</b>: no children under nine in textile mills, no more than nine hours a day for children nine to thirteen, and four inspectors to check.'],
        asks: [{ q: 'Did the law work?', a: ['Some. Four inspectors for thousands of mills. Masters forged ages and fiddled the clocks. But it was a start, and more laws came after.', 'This very year a new law stopped women, girls and young boys from working down the coal mines.'] },
          { q: 'Could workers fight back themselves?', a: ['We formed <b>labor unions</b>, workers joining together to bargain for better pay and hours. They became legal in 1824. Bosses still sacked people for joining.'] }] },
      { img: 'fb-martha-5.png', band: 'Manchester, 1842 · Now',
        lines: ['Now look at it. Smoke so thick the sun goes brown. Houses built back to back with one pump for the whole street. Cholera killed hundreds here in 1832. Cities grew faster than anyone could build drains. That is <b>urbanization</b>.',
          'And workers want a say. The <b>Chartists</b> asked for the vote for every man. This May, over three million people signed the petition. Parliament said no.',
          ['Davis', 'Who pays for an empire?'],
          'Children pay, lad. A machine took the end of this finger. I was ten.',
          'And enslaved people in America pick our cotton. Nobody pays them. The mill owner gets rich.'],
        asks: [{ q: 'Will things ever change?', a: ['You’ve a strange look, lad, as if you know already. I think change comes slow, from many people pushing. <b>Reform</b>, one law at a time.'] },
          { q: 'What about your family now?', a: ['My son Will builds locomotives at the engine works. Steam on wheels! British engines are being sold all over Europe now, even to the German states.', 'Here. Will drew this one for me. Take it. Maybe you’ll see where it goes.'] }] }
    ],
    recap: {
      title: 'The Industrial Revolution in Britain (Unit 4.1)',
      ideas: [
        'The <b>Industrial Revolution</b> was the shift from making goods by hand at home to making them with machines in factories. It began in Britain in the late 1700s.',
        'Britain had coal and iron, rivers, canals and ports, money to invest (<b>capital</b>), colonies and trade, and workers pushed off the land by <b>enclosure</b>.',
        'Inventions such as the water frame, the spinning mule and Watt’s steam engine made the <b>factory system</b> possible, with strict hours, rules and fines.',
        'Cities like Manchester grew fast (<b>urbanization</b>), with crowded housing, smoke and disease.',
        'Children worked long hours. Reformers pushed for laws such as the <b>Factory Act of 1833</b>.',
        'Workers organized in <b>labor unions</b> and the <b>Chartist</b> movement to demand better conditions and the vote.',
        '<b>Who paid?</b> Mill children paid with their health. Enslaved people in America picked the cotton for no pay.'
      ],
      timeline: [['1769', 'Arkwright’s water frame; Watt’s engine patent'], ['1779', 'Crompton’s spinning mule'], ['1830', 'Liverpool and Manchester Railway'], ['1833', 'Factory Act limits child labor'], ['1842', 'Chartist petition rejected; Mines Act']],
      terms: [['Industrial Revolution', 'the change to making goods with machines in factories'], ['Factory system', 'work in large buildings with machines, set hours and rules'],
        ['Enclosure', 'fencing common land into large private farms'], ['Urbanization', 'the growth of cities as people move from the countryside'],
        ['Capital', 'money used to build businesses and buy machines'], ['Child labor', 'children working for wages, often in dangerous jobs'],
        ['Labor union', 'workers joining together to bargain for better pay and conditions'], ['Reform', 'changing laws to make things fairer']]
    },
    check: [
      { q: 'Which of these helped the Industrial Revolution begin in Britain?', opts: ['Large supplies of coal and iron', 'A ban on all trade with other countries', 'Having no rivers or ports'], ok: 0,
        why: 'Britain had coal and iron close together, plus rivers, canals, ports and money to invest.' },
      { q: 'How did enclosure change the countryside?', opts: ['It gave every family more land', 'It fenced off common land, and many farm families moved to towns for work', 'It stopped farmers growing food'], ok: 1,
        why: 'Enclosure turned shared fields into private farms. Many families lost their land and moved to factory towns.' },
      { q: 'What is the factory system?', opts: ['Spinning and weaving by hand at home', 'Selling goods at a market stall', 'Making goods with machines in large buildings, with set hours and rules'], ok: 2,
        why: 'In the factory system, workers ran machines in mills, with long fixed hours, bells and fines.' },
      { q: 'What did the Factory Act of 1833 do?', opts: ['Limited children’s work in textile mills and sent inspectors', 'Gave every worker the vote', 'Closed all the mills'], ok: 0,
        why: 'It banned children under nine from textile mills, limited hours for older children, and created factory inspectors.' },
      { q: 'What did the Chartists want?', opts: ['Lower prices for cotton', 'The vote for all men', 'More colonies for Britain'], ok: 1,
        why: 'The Chartists petitioned Parliament for the vote for every man. Parliament rejected their petitions in 1839 and 1842.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> The Industrial Revolution in Britain<br>📜 <b>Item:</b> Locomotive drawing (word: <b>locomotive</b>). It opens the road to Berlin on the world map.<br>🌱 A new sprout grows in the terrarium back home.</p>'
  };
  G.MARTHA_FB = MARTHA_FB;
  if (G.WEAVER_FB && !G.WEAVER_FB.id) G.WEAVER_FB.id = 'delhi';
  function startFlashback() {
    set('manFbPending');
    G.flashback(MARTHA_FB, () => {
      delete S.f.manFbPending; set('manDone');
      if (!S.journal.some(p => p.title === 'The Industrial Revolution in Britain')) {
        S.journal.push({ title: 'The Industrial Revolution in Britain', html: '<ul>' + MARTHA_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      }
      set('gotDrawing'); G.give('drawing'); refreshGoal();
      G.placeEnd('manchester', () => G.toast('🏛️ A new path is open: Manchester to Berlin.', 4000));
    });
  }
  G.teacherFlashbackManchester = () => { G.go('manchester', 'west'); G.closePanel(); startFlashback(); };

  // teacher menu: add Manchester jumps after the Tea Hills button
  const prevMenu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => {
      G.panel = panel;
      const i = btns.findIndex(b => b.text === 'Tea Hills');
      btns.splice(i < 0 ? btns.length - 1 : i + 1, 0,
        { text: 'Manchester', alt: true, fn: () => G.go('manchester') },
        { text: 'Mill', alt: true, fn: () => { set('millIn'); G.go('mill'); } },
        { text: 'Martha flashback', alt: true, fn: () => G.teacherFlashbackManchester() });
      panel(html, btns);
    };
    try { prevMenu(); } finally { G.panel = panel; }
  };
})();

;
/* ===== content/england-rooms.js ===== */
/* Optional walk-in history visits. Fictional rooms; historical sources in ENGLAND-ROOMS.md.
   Visits never award or consume delivery-quest items. */
(function () {
  const G=window.G, S=G.S;
  window.DAVIS_TEXT=window.DAVIS_TEXT || {};
  const t=(en,es,fa)=>{window.DAVIS_TEXT[en]={en,es,fa};return en;};
  t('E · enter ','E · entrar ','E · وارد شدن ');
  const exit=t('Return to Manchester','Volver a Manchester','بازگشت به منچستر');
  const replay=t('Watch the room story again','Ver otra vez la historia de la sala','داستان اتاق را دوباره ببینید');
  const first=t('Watch the room story','Ver la historia de la sala','داستان اتاق را ببینید');
  const sign=id=>S.f[id]||S.f['roomSeen_'+id]?replay:first;
  const goal=t('Explore the room, watch its story, then return through the doorway.','Explora la sala, mira su historia y vuelve por la puerta.','اتاق را بگردید، داستانش را ببینید و از دروازه برگردید.');
  const why=t('Think about the evidence in this room.','Piensa en las pruebas de esta sala.','به شواهد این اتاق فکر کنید.');
  const rows=[
    ['chapel',t('Chapel schoolroom','Escuela de la capilla','صنف درسی کلیسا'),'chapel',[240,500],
      t('Some children learned to read in Sunday schools. Schooling competed with the hours families needed children to earn wages.','Algunos niños aprendían a leer en escuelas dominicales. La escuela competía con las horas de trabajo que las familias necesitaban.','بعضی کودکان در مکتب‌های یکشنبه خواندن می‌آموختند. خانواده‌ها به مزد کودکان نیاز داشتند و کار وقت درس را می‌گرفت.'),
      t('The 1833 Factory Act required two hours of schooling each day for children covered by its education rules. A law still needed people to enforce it.','La Ley de Fábricas de 1833 exigía dos horas diarias de escuela para los niños sujetos a sus normas educativas. Hacía falta vigilar su cumplimiento.','قانون فابریکه‌های ۱۸۳۳ برای کودکان مشمول مقررات آموزشی آن، روزانه دو ساعت درس مقرر کرد. اجرای قانون به نظارت نیاز داشت.'),
      t('Why might a child miss lessons?','¿Por qué podía faltar un niño a clase?','چرا ممکن بود یک کودک از درس باز بماند؟'),
      t('The family needed the child’s wages.','La familia necesitaba su salario.','خانواده به مزد کودک نیاز داشت.'),
      t('Every child owned a factory.','Todos los niños tenían una fábrica.','هر کودک صاحب فابریکه بود.'),
      t('Schooling and work could compete for children’s time.','La escuela y el trabajo podían competir por el tiempo de los niños.','درس و کار می‌توانستند برای وقت کودکان رقابت کنند.')],
    ['home-west',t('Terrace house · home workshop','Casa obrera · taller doméstico','خانهٔ کارگری · کارگاه خانگی'),'home',[180,1036],
      t('Before factories, many families spun thread and wove cloth at home. Merchants supplied materials and collected the finished work.','Antes de las fábricas, muchas familias hilaban y tejían en casa. Los comerciantes llevaban materiales y recogían el trabajo.','پیش از فابریکه‌ها، بسیاری خانواده‌ها در خانه نخ می‌ریسیدند و پارچه می‌بافتند. تاجران مواد می‌آوردند و محصول را می‌بردند.'),
      t('Powered machines concentrated textile work in mills. Workers followed the mill clock instead of organizing all work around the household.','Las máquinas concentraron el trabajo textil en molinos fabriles. Los obreros seguían el reloj de la fábrica.','ماشین‌ها کار نساجی را در فابریکه‌ها متمرکز کردند. کارگران از ساعت فابریکه پیروی می‌کردند.'),
      t('What changed with the factory system?','¿Qué cambió con el sistema fabril?','با نظام فابریکه‌ای چه تغییر کرد؟'),
      t('Work moved into mills with machines and fixed hours.','El trabajo pasó a fábricas con máquinas y horarios fijos.','کار به فابریکه‌های دارای ماشین و ساعت معین انتقال یافت.'),
      t('All work moved back into cottages.','Todo el trabajo volvió a las casas.','تمام کار دوباره به خانه‌ها برگشت.'),
      t('Machines, shared workplaces and fixed hours changed how people worked.','Las máquinas, los lugares compartidos y los horarios cambiaron el trabajo.','ماشین‌ها، محل کار مشترک و ساعت معین شیوهٔ کار را تغییر دادند.')],
    ['home-middle',t('Terrace house · city life','Casa obrera · vida urbana','خانهٔ کارگری · زندگی شهری'),'home',[380,1036],
      t('Manchester’s mills attracted workers. Rapid urban growth often outpaced the building of decent homes, drains and clean water supplies.','Las fábricas atrajeron obreros a Manchester. El crecimiento urbano superó a menudo la construcción de viviendas, desagües y agua limpia.','فابریکه‌ها کارگران را به منچستر جذب کردند. رشد سریع شهر اغلب از ساخت خانه، فاضلاب و آب پاک پیشی گرفت.'),
      t('Crowded rooms and shared water supplies made daily life difficult. Industrial growth created wealth while many workers lived in poor conditions.','Las habitaciones llenas y el agua compartida dificultaban la vida. La industria creó riqueza, pero muchos obreros vivían mal.','اتاق‌های مزدحم و آب مشترک زندگی را دشوار می‌کرد. صنعت ثروت می‌آفرید، اما بسیاری کارگران شرایط نامناسب داشتند.'),
      t('What does urbanization mean?','¿Qué significa urbanización?','شهرنشینی چه معنا دارد؟'),
      t('The growth of towns and cities.','El crecimiento de pueblos y ciudades.','رشد شهرها.'),
      t('The disappearance of every town.','La desaparición de todas las ciudades.','ناپدیدشدن تمام شهرها.'),
      t('Urbanization describes the growth of towns and cities as populations shift.','La urbanización es el crecimiento de las ciudades al desplazarse la población.','شهرنشینی رشد شهرها در نتیجهٔ جابه‌جایی جمعیت است.')],
    ['home-east',t('Terrace house · workers organize','Casa obrera · organización obrera','خانهٔ کارگری · سازمان‌یابی کارگران'),'home',[540,1036],
      t('Workers could join together to seek better wages and hours. Acting together could give them more bargaining power than asking alone.','Los obreros podían unirse para pedir mejores salarios y horarios. Juntos podían negociar con más fuerza.','کارگران می‌توانستند برای مزد و ساعت بهتر متحد شوند. اتحاد قدرت مذاکره را بیشتر می‌کرد.'),
      t('Chartists also sought political reform, including votes for all adult men. Parliament rejected their great petition in 1842.','Los cartistas pedían reformas políticas, incluido el voto de todos los hombres adultos. El Parlamento rechazó su gran petición de 1842.','چارتیست‌ها اصلاح سیاسی، از جمله حق رأی همهٔ مردان بالغ را می‌خواستند. پارلمان درخواست بزرگ آنان را در ۱۸۴۲ رد کرد.'),
      t('What did the Chartists seek?','¿Qué pedían los cartistas?','چارتیست‌ها چه می‌خواستند؟'),
      t('Political reform and wider voting rights.','Reformas políticas y ampliar el voto.','اصلاح سیاسی و گسترش حق رأی.'),
      t('An end to all reading and writing.','El fin de la lectura y la escritura.','پایان تمام خواندن و نوشتن.'),
      t('Chartism linked workers’ grievances to demands for political representation.','El cartismo vinculaba las quejas obreras con la representación política.','چارتیسم شکایت‌های کارگران را به خواست نمایندگی سیاسی پیوند می‌داد.')],
    ['office',t('Mill wage office','Oficina de salarios','دفتر مزد فابریکه'),'office',[940,996],
      t('A wage book records what a worker earns. A fine or deduction reduces the money taken home, even after a full week of work.','El libro salarial registra lo ganado. Una multa reduce el dinero llevado a casa, incluso tras una semana completa.','دفتر مزد درآمد کارگر را ثبت می‌کند. جریمه پولی را که کارگر به خانه می‌برد کاهش می‌دهد.'),
      t('Factory owners invested capital in buildings and machines. Workers sold their labor for wages, but did not usually own the machines they used.','Los dueños invertían capital en edificios y máquinas. Los obreros vendían su trabajo por un salario y no solían poseer las máquinas.','مالکان سرمایه را در ساختمان و ماشین مصرف می‌کردند. کارگران در برابر مزد کار می‌کردند و معمولاً مالک ماشین نبودند.'),
      t('What is capital in this setting?','¿Qué es el capital aquí?','سرمایه در این‌جا چیست؟'),
      t('Money invested in buildings, machines and a business.','Dinero invertido en edificios, máquinas y un negocio.','پولی که در ساختمان، ماشین و کسب‌وکار سرمایه‌گذاری می‌شود.'),
      t('Only the name of a city.','Solo el nombre de una ciudad.','فقط نام یک شهر.'),
      t('Capital financed factories; wages paid workers for their labor.','El capital financiaba fábricas; los salarios pagaban el trabajo.','سرمایه فابریکه‌ها را تأمین می‌کرد؛ مزد در برابر کار پرداخت می‌شد.')],
    ['coal',t('Coal yard','Patio de carbón','محوطهٔ ذغال'),'coal',[1740,540],
      t('Coal was fuel for steam power. It was burned to heat water; the expanding steam could drive an engine.','El carbón alimentaba el vapor. Se quemaba para calentar agua; el vapor podía mover un motor.','ذغال سوخت نیروی بخار بود. آن را برای گرم‌کردن آب می‌سوزاندند؛ بخار می‌توانست ماشین را به حرکت آورد.'),
      t('Coal linked mines, transport and factories. Its smoke also polluted the air that workers and their families breathed.','El carbón conectaba minas, transporte y fábricas. Su humo contaminaba el aire de los obreros y sus familias.','ذغال معادن، ترانسپورت و فابریکه‌ها را پیوند می‌داد. دود آن هوای کارگران و خانواده‌های‌شان را آلوده می‌کرد.'),
      t('Why did mills need coal?','¿Para qué necesitaban carbón las fábricas?','چرا فابریکه‌ها به ذغال نیاز داشتند؟'),
      t('To heat water for steam engines.','Para calentar agua para máquinas de vapor.','برای گرم‌کردن آب ماشین بخار.'),
      t('To replace every worker’s meal.','Para sustituir la comida de los obreros.','برای جایگزین‌کردن غذای کارگران.'),
      t('Burning coal supplied heat for steam power and produced smoke.','Quemar carbón daba calor para el vapor y producía humo.','سوختن ذغال گرمای نیروی بخار را تأمین و دود تولید می‌کرد.')],
    ['barge',t('Canal barge cabin','Camarote de la barcaza','کابین کشتی کانال'),'barge',[1380,1056],
      t('Canals let barges move heavy loads of coal and cotton. Carrying bulk goods by water could cost less than carrying them on rough roads.','Los canales llevaban carbón y algodón en barcazas. Transportar grandes cargas por agua podía costar menos que por caminos malos.','کانال‌ها انتقال بار سنگین ذغال و پنبه را ممکن می‌کردند. انتقال بار زیاد از راه آب می‌توانست ارزان‌تر از جاده‌های خراب باشد.'),
      t('Manchester’s cotton economy depended on global trade. Much raw cotton came from plantations in the American South where enslaved people were forced to work.','La economía algodonera dependía del comercio mundial. Mucho algodón venía del sur de Estados Unidos, donde personas esclavizadas eran obligadas a trabajar.','اقتصاد پنبه به تجارت جهانی وابسته بود. مقدار زیادی پنبه از جنوب امریکا می‌آمد، جایی که افراد به‌بردگی‌گرفته‌شده مجبور به کار بودند.'),
      t('Why were canals useful to industry?','¿Por qué eran útiles los canales para la industria?','چرا کانال‌ها برای صنعت مفید بودند؟'),
      t('They carried heavy raw materials and goods.','Transportaban materias primas y mercancías pesadas.','مواد خام و کالای سنگین را انتقال می‌دادند.'),
      t('They made raw cotton grow in Manchester streets.','Hacían crecer algodón en las calles de Manchester.','باعث روییدن پنبه در سرک‌های منچستر می‌شدند.'),
      t('Transport connected factories to fuel, raw materials and markets.','El transporte conectaba fábricas con combustible, materias primas y mercados.','ترانسپورت فابریکه‌ها را به سوخت، مواد خام و بازار پیوند می‌داد.')],
    ['railway',t('Railway station','Estación ferroviaria','ایستگاه راه‌آهن'),'railway',[1760,620],
      t('The Liverpool and Manchester Railway opened in 1830. Steam trains carried passengers and goods between the port and the manufacturing city.','El ferrocarril Liverpool-Manchester abrió en 1830. Los trenes de vapor llevaban pasajeros y mercancías entre el puerto y la ciudad industrial.','راه‌آهن لیورپول و منچستر در ۱۸۳۰ افتتاح شد. قطارهای بخار مسافر و کالا را میان بندر و شهر صنعتی انتقال می‌دادند.'),
      t('Railways helped goods reach markets and people travel faster. Building engines and tracks also increased demand for coal, iron and skilled labor.','El ferrocarril aceleró los viajes y el comercio. Construir trenes y vías aumentaba la demanda de carbón, hierro y trabajo especializado.','راه‌آهن سفر و تجارت را سریع‌تر ساخت. ساخت ماشین و ریل تقاضا برای ذغال، آهن و کار ماهر را افزایش داد.'),
      t('What did the railway connect?','¿Qué conectaba el ferrocarril?','راه‌آهن چه جاهایی را وصل می‌کرد؟'),
      t('Liverpool’s port and Manchester’s industrial city.','El puerto de Liverpool y la ciudad industrial de Manchester.','بندر لیورپول و شهر صنعتی منچستر.'),
      t('Only two rooms inside one house.','Solo dos habitaciones de una casa.','فقط دو اتاق یک خانه.'),
      t('The railway linked a major port to Manchester’s mills.','El ferrocarril unía un gran puerto con las fábricas de Manchester.','راه‌آهن یک بندر بزرگ را به فابریکه‌های منچستر پیوند می‌داد.')]
  ];
  // The three mill rooms use their existing paintings and retain the delivery puzzle separately.
  rows.push(
    ['gatehouse',t('Mill gatehouse','Portería de la fábrica','دروازه‌بانی فابریکه'),'mill-1',[1000,500],rows[1][5],rows[4][4],rows[1][6],rows[1][7],rows[1][8],rows[1][9]],
    ['engine-house',t('Engine house','Sala de máquinas','اتاق ماشین بخار'),'mill-2',[1000,500],rows[5][4],rows[5][5],rows[5][6],rows[5][7],rows[5][8],rows[5][9]],
    ['spinning-room',t('Spinning room','Sala de hilado','اتاق نخ‌ریسی'),'mill-3',[1000,500],rows[1][5],rows[0][5],rows[1][6],rows[1][7],rows[1][8],rows[1][9]]
  );
  rows[8][4]=t('The gatehouse clock and bell organize the working day. Workers arrive together and follow the mill’s timetable.','El reloj y la campana organizan la jornada. Los obreros llegan juntos y siguen el horario de la fábrica.','ساعت و زنگ دروازه‌بانی روز کاری را تنظیم می‌کنند. کارگران با هم می‌آیند و از تقسیم اوقات فابریکه پیروی می‌کنند.');
  rows[8][5]=t('A timekeeper records attendance. A fine for arriving late can reduce the wages a family takes home.','El encargado registra la asistencia. Una multa por llegar tarde puede reducir el salario que una familia lleva a casa.','وقت‌نگهدار حاضری را ثبت می‌کند. جریمهٔ ناوقت‌آمدن می‌تواند مزد خانواده را کاهش دهد.');
  rows[9][4]=t('Steam pushes a piston that rocks the great beam. A flywheel and line shaft carry the engine’s motion through the mill.','El vapor empuja un pistón que mueve la gran viga. Un volante y un eje transmiten el movimiento por la fábrica.','بخار پیستون را تیله می‌کند و تیر بزرگ حرکت می‌کند. چرخ لنگر و میلهٔ انتقال حرکت را در فابریکه پخش می‌کنند.');
  rows[9][5]=t('Leather belts connect the line shaft to the spinning machines. An engine can run while a disconnected machine remains still.','Las correas conectan el eje con las hiladoras. El motor puede funcionar mientras una máquina desconectada sigue parada.','تسمه‌های چرمی میلهٔ انتقال را به ماشین‌های ریسندگی وصل می‌کنند. ماشین بخار می‌تواند کار کند اما ماشین جداشده ساکن بماند.');
  rows[10][4]=t('A spinning mule makes many threads at once. Piecers tie broken threads; the work is dangerous when machinery is moving.','Una hiladora produce muchos hilos a la vez. Los empalmadores atan los hilos rotos; trabajar con máquinas en movimiento es peligroso.','ماشین ریسندگی هم‌زمان نخ‌های زیاد می‌سازد. نخ‌پیوندها نخ‌های پاره را گره می‌زنند؛ کار هنگام حرکت ماشین خطرناک است.');
  rows[10][5]=t('Spinners and piecers share a workplace and fixed hours under the factory system. The machines set a pace that workers have little power to change.','Hiladores y empalmadores comparten lugar y horarios fijos en el sistema fabril. Las máquinas imponen un ritmo que los obreros apenas pueden cambiar.','در نظام فابریکه‌ای، ریسندگان و نخ‌پیوندها محل کار و ساعت معین دارند. ماشین‌ها سرعت کاری را تعیین می‌کنند که کارگران قدرت کمی برای تغییر آن دارند.');
  const rooms=rows.map(([id,name,art,spawn,fact1,fact2,q,right,wrong,explanation])=>({id,name,art:art.startsWith('mill-')?art+'.png':'room-england-'+art+'.png',spawn,fact1,fact2,q,right,wrong,explanation}));
  const residentNames=[t('Sunday-school teacher','Maestra de escuela dominical','معلم مکتب یکشنبه'),t('Weaver','Tejedor','بافنده'),t('Mother','Madre','مادر'),t('Organizer','Organizadora','سازمان‌دهنده'),t('Wage clerk','Empleado de salarios','کاتب مزد'),t('Coal heaver','Cargador de carbón','باربر ذغال'),t('Boatwoman','Barquera','کشتی‌بان زن'),t('Railway porter','Mozo de estación','باربر راه‌آهن'),'Mr. Pike','Mr. Hughes','Annie'];
  const residents=['teacher','weaver','mother','organizer','clerk','coalheaver','bargewoman','porter','pike-side','hughes-side','annie-side'];
  rooms.forEach((r,i)=>{r.residentName=residentNames[i];r.resident=i<8?'spr-room-'+residents[i]+'.png':'spr-'+residents[i]+'.png';
    if(i<8)G.NPC_ACTORS[r.resident]={name:r.residentName,side:true,nativeFacingRight:true,rigidComposite:['mother','porter'].includes(residents[i]),pace:28,depth:14,floor:486};
  });
  G.ENGLAND_ROOMS=rooms;
  const idFor=r=>'england-'+r.id;
  function lesson(r) {
    const id=idFor(r); S.f.englandRoomPending=id; G.save();
    G.flashback({id,who:'Davis',song:'realm3',backTo:r.name,
      beats:[{img:(G.img('fb-room-'+r.id+'.png') || G.PLAY_ASSETS?.['fb-room-'+r.id+'.png'])?'fb-room-'+r.id+'.png':r.art,band:r.name,lines:[r.fact1,r.fact2],asks:[{q:r.q,a:[r.right,r.explanation]}]}],
      recap:{title:r.name,ideas:[r.fact1,r.fact2],timeline:[['1842',r.name]],terms:[[r.name,r.explanation]]},
      check:[{q:r.q,opts:r.id.length%2?[r.right,r.wrong]:[r.wrong,r.right],ok:r.id.length%2?0:1,why:r.explanation}],
      rewardHtml:''},()=>{
        delete S.f.englandRoomPending; S.f[id]=1;
        if(!S.journal.some(p=>p.room===id))S.journal.push({room:id,title:r.name,html:'<p>'+r.fact1+'</p><p>'+r.fact2+'</p>'});
        G.save();G.setGoal(S.f[id]?exit:goal);
      });
  }
  rooms.forEach(r=>{
    const id=idFor(r), leave=()=>['gatehouse','engine-house','spinning-room'].includes(r.id)?G.go('mill'):G.go('manchester',id);
    G.scenes[id]=G.makeSide({id,name:r.name,panels:[r.art],panelW:960,groundY:500,davisH:184,startX:230,minX:65,maxX:890,song:'realm3',goal:()=>S.f[id]?exit:goal,lookAround:r.fact1,
      paint(c){c.fillStyle='#4c3c31';c.fillRect(0,0,960,540);},
      hotspots:[{id:'resident',name:r.residentName,x:710,y:270,w:125,h:230,at:680,look:r.fact2,act:()=>!S.f[id]&&!G.phone?lesson(r):G.say([{who:r.residentName,text:r.fact1},{who:r.residentName,text:r.fact2}]),draw(c){G.sprite(c,r.resident,770,486,110,196,k=>G.sidePerson(k,{skin:'#c89b7b',hair:'#554337',top:'#706754',bottom:'#443c35'},196,0,{}));}},
        {id:'exit',name:exit,x:0,y:190,w:110,h:340,at:85,look:exit,act:leave,draw(c){c.save();c.fillStyle='rgba(25,20,15,.8)';c.fillRect(15,452,95,34);const im=G.img('sign-exit.png');if(im)c.drawImage(im,15,430,95,70);c.fillStyle='#ffe6a3';c.font='bold 22px Georgia';c.fillText('←',49,477);c.restore();}},
        {id:'story',get name(){return sign(id);},x:355,y:110,w:360,h:290,at:480,look:r.fact1,act:()=>lesson(r),draw(c){c.save();c.fillStyle='rgba(25,20,15,.8)';c.fillRect(355,110,360,42);const im=G.img('sign-room-story.png');if(im)c.drawImage(im,345,95,380,75);c.fillStyle=im?'#3b2412':'#ffe6a3';c.font='bold 17px Georgia';c.textAlign='center';c.fillText(G.tr(sign(id)),535,137,335);c.restore();}}],
      onEnter(){if(G.phone&&!S.f[id]&&!S.f['roomSeen_'+id]){S.f['roomSeen_'+id]=1;G.save();lesson(r);}} // on a computer Davis walks in first; the person in the room or the story sign starts the story (2026-12-26)
    });
    G.scenes.manchester.def.spawns[id]=[...r.spawn,'down'];
  });
  function enter(r){G.sfx('door');G.go(idFor(r),'fresh');}
  rooms.filter(r=>!['gatehouse','engine-house','spinning-room'].includes(r.id)).forEach(r=>{
    const [x,y]=r.spawn;
    G.scenes.manchester.def.npcs.push({id:'door-'+r.id,door:true,name:r.name,x:(x-20)/40,y:(y-36)/40,sw:70,sh:100,reach:48,look:r.fact1,talk:()=>enter(r)});
  });
  const directory=t('Visit the mill rooms','Visitar las salas de la fábrica','دیدن اتاق‌های فابریکه');
  const millRooms=()=>G.choose('Davis',directory,rooms.filter(r=>['gatehouse','engine-house','spinning-room'].includes(r.id)).map(r=>({text:r.name,fn:()=>enter(r)})).concat([{text:exit,fn:()=>G.go('manchester','mill')},{text:'Not now',fn(){}}]));
  G.scenes.mill.def.hotspots.push({id:'room-directory',hidden:()=>!S.f.millIn,name:directory,x:105,y:245,w:220,h:170,at:230,look:directory,act:millRooms,draw(c){c.save();c.fillStyle='rgba(32,23,15,.9)';G.rr(c,110,310,226,48,10);c.fill();c.strokeStyle='#f1d17c';c.lineWidth=2.5;c.stroke();c.fillStyle='#ffe2a0';c.font='bold 15px Georgia';c.textAlign='center';c.fillText('🚪 '+G.tr(directory)+' ▸',223,339,212);c.restore();}});
  const prevHint=G.hint,prevGuide=G.guideTarget;
  G.hint=()=>G.sceneName.startsWith('england-')?G.say([{who:'Davis',text:S.f[G.sceneName]?exit:goal}]):prevHint();
  G.guideTarget=()=>{if(!G.sceneName.startsWith('england-'))return prevGuide();if(S.f[G.sceneName])return {x:65,y:420,label:exit};const h=G.scene.def.hotspots.find(h=>h.id==='resident');return {x:h.x+h.w/2,y:h.y+h.h/2,label:h.name};};
})();

;
/* ===== content/teahills.js ===== */
/* Davis Unit 4 · Tea Hills, Darjeeling 1886 (Unit 4.3 Imperialism), rebuilt as a full stop.
   Story chain:
     World map: the train from Delhi opens the Tea Hills dot
     Tea garden (cozy map): Mira the tea picker gives Davis a basket of fresh leaves; leeches on the wet paths, a monkey by the bungalow
     Station and packing shed (landmark, side view): Raman explains the route; use the leaves at the packing shed
       and choose processing -> train -> port (word: cash crop)
     Back to Mira: her flashback (China tea, opium, the Opium War, Fortune's tea plants, plantations and contract labor)
       -> journal page + tea auction catalog (word: plantation) -> the Tokyo preview opens
   People and the garden are fictional; dates are standard World History II content. Gabriel to check. */
(function () {
  const G = window.G, T = 40, S = G.S;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);

  Object.assign(G.ITEMS, {
    tea: { name: 'Tea leaves', icon: '🍃', img: 'item-tea.png', word: 'Cash crop', def: 'a crop grown mainly to sell, rather than to feed the grower’s household.',
      look: 'A small basket of freshly picked tea leaves. They must be processed before they can be packed for export.' },
    catalog: { name: 'Tea auction catalog', icon: '📒', img: 'item-catalog.png', word: 'Plantation',
      def: 'a large estate that grows one cash crop for sale, worked by many laborers for low wages. British companies owned the tea plantations of India.',
      look: 'A printed catalog from the Calcutta tea auctions, where Indian tea has been sold since 1861. Each garden’s chests are listed by number.' }
  });
  Object.assign(G.FACES, { Mira: 'face-mira.png', Raman: 'face-raman.png', Dawa: 'face-dawa.png' });
  if (f('teaBasket') && !f('teaDone') && !G.has('tea')) G.give('tea', true);
  if (f('teaFbDone') && !G.has('catalog')) G.give('catalog', true);

  function step() {
    if (!f('teaBasket')) return 'mira';
    if (!f('teaDone')) return f('metRaman') ? 'pack' : 'raman';
    if (!f('teaFbDone')) return 'back';
    return 'done';
  }
  const GOALS = {
    mira: 'Speak with Mira in the tea garden.',
    raman: 'Take the leaves down to the station and ask Raman how the tea travels.',
    pack: 'Take the leaves to the tea packing shed and explain their route.',
    back: 'Tell Mira where her tea is going.',
    done: 'Tea Hills is done. Tokyo is open on the world map.'
  };
  const goalText = () => GOALS[step()];
  const refreshGoal = () => G.setGoal(goalText());

  /* ---------- cozy map: the tea garden ---------- */
  const rects = [
    { t: 'x', x: 0, y: 0, w: 48, h: 3, label: 'Kanchenjunga', look: 'Snow mountains above the clouds: Kanchenjunga, one of the highest mountains in the world.' },
    { t: 't', x: 0, y: 3, w: 48, h: 1 },
    { t: 'r', x: 0, y: 15, w: 40, h: 3 },                               // the cart road
    { t: 'r', x: 22, y: 4, w: 3, h: 11 },                               // the path up through the terraces
    { t: 'r', x: 6, y: 18, w: 3, h: 9 },                                // the path to the workers' lines
    // tea terraces: rows of bushes with walkable paths between
    // the painted stone steps between the rows are open
    ...[5, 8, 11].flatMap(y => [[2, y === 5 ? 8 : 7], y === 5 ? [12, 9] : [11, 10]].map(([x, w]) => ({ t: 'z', x, y, w, h: 2, label: 'Tea bushes', col: '#3f7a3a', look: 'Rows of tea bushes, waist high, cut flat on top so the pickers can reach the newest leaves: “two leaves and a bud.”' }))),
    ...[[5, 26, 3], [5, 30, 6], [8, 26, 2], [8, 29, 7], [11, 26, 4], [11, 31, 5]].map(([y, x, w]) => ({ t: 'z', x, y, w, h: 2, label: 'Tea bushes', col: '#3f7a3a', look: 'Rows of tea bushes on the steep hillside. Forest was cut down to plant them.' })),
    { t: 'b', x: 37, y: 4, w: 9, h: 7, label: 'Planter’s bungalow', roof: '#7a3a2a', wall: '#f0e6d0', look: 'The British manager’s bungalow, with a garden and a view of the mountains. The company that owns the garden is in London.' },
    { t: 'b', x: 10, y: 17, w: 15, h: 6, label: 'Tea factory', roof: '#8a8a90', wall: '#c8b490', look: 'The tea factory: fresh leaves are spread out to wither, then rolled, dried and sorted here.' },
    { t: 'b', x: 0, y: 20, w: 8, h: 7, label: 'Workers’ lines', roof: '#6a5a40', wall: '#b8a080', look: 'Rows of small houses for the garden workers and their families, built by the company.' },
    { t: 'b', x: 8, y: 24, w: 6, h: 3, label: 'Workers’ lines', roof: '#6a5a40', wall: '#b8a080', look: 'Many families here came from eastern Nepal to work in the gardens.' },
    { t: 'p', x: 40, y: 12, w: 6, h: 18 },                              // station platform
    { t: 'k', x: 46, y: 3, w: 1, h: 29, label: 'Darjeeling Himalayan Railway', look: 'The “toy train” line, only two feet wide, opened in 1881. It zigzags up the mountain from the plains.' },
    { t: 'x', x: 47, y: 3, w: 1, h: 29 },
    { t: 'b', x: 39, y: 19, w: 6, h: 4, label: 'Station and packing shed', roof: '#8a3a2a', wall: '#d8a070', look: 'The little station. Tea chests are stacked in the packing shed beside it, ready for the train.' },
    { t: 'b', x: 39, y: 16, w: 6, h: 3, label: 'Tea packing shed', roof: '#8a8a90', wall: '#8a6a4a', look: 'A packing shed. Leaves are processed before the finished tea is crated for transport.' },
    { t: 'D', x: 42, y: 22, w: 2, h: 1, label: 'Station door (go in)' },
    { t: 't', x: 27, y: 20, w: 9, h: 7, label: 'Forest', look: 'What is left of the old forest. Leeches wait in the wet leaves for anyone passing.' },
    { t: 'w', x: 14, y: 28, w: 24, h: 4, label: 'Mountain stream', look: 'A cold stream that rushes down to the plains.' },
    { t: 'x', x: 0, y: 28, w: 14, h: 4 }, { t: 'x', x: 38, y: 28, w: 8, h: 4 }
  ];
  const garden = G.makeTopdown({
    id: 'teahills', name: 'Tea garden · Darjeeling, 1886', art: 'map-teahills.png', eveningArt: 'map-teahills-evening.png', eveningWhen: () => f('teaFbDone'), song: 'realm6', charH: 78,
    w: 1920, h: 1280, rects,
    spawns: { start: [1 * T + 20, 16 * T + 20, 'right'], west: [1 * T + 20, 16 * T + 20, 'right'], station: [43 * T, 26 * T, 'down'] },
    foes: [{ type: 'leech', x: 13, y: 13 }, { type: 'leech', x: 28, y: 15 }, { type: 'leech', x: 36, y: 17 }, { type: 'leech', x: 8, y: 21 }, { type: 'monkey', x: 36, y: 12 }],
    ouchText: 'Ouch! Leeches and monkeys slow you down. Tap 👜 Swing to chase them off.',
    goal: goalText,
    zones: [
      { x: 0, y: 15, w: 1, h: 3, fn: () => { G.sfx('door'); G.S.node = 'tea'; G.go('world'); } },
      { x: 42, y: 22, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('tea', 'fresh'); } }
    ],
    npcs: [
      { id: 'mira', name: 'Mira', x: 22, y: 7, reach: 70, pal: { skin: '#b07a50', hair: '#1c120a', top: '#2f6a3a', bottom: '#2f6a3a' }, opts: { scarf: '#b5542f' }, spr: 'spr-mira-top.png',
        mark: () => !f('teaBasket') || (f('teaDone') && !f('teaFbDone')),
        look: 'Mira, a tea picker, with a basket on her back held by a strap across her forehead.', talk: talkMira },
      { id: 'dawa', name: 'Dawa', x: 30, y: 16, pal: { skin: '#c08a5a', hair: '#1c120a', top: '#8a3a2a', bottom: '#4a4a3a' }, spr: 'spr-dawa.png',
        look: 'A boy with a bundle of firewood, watching the road.', talk: talkDawa }
    ],
    onEnter() {
      G.S.node = 'tea';
      if (f('teaFbPending') && !f('teaFbDone')) { startFlashback(); return; }
      if (!f('seenTea')) { set('seenTea'); say([['Davis', 'Sushila’s ticket brought me here. Cold air, clouds below me, and green rows all the way down the mountain.'], ['Davis', 'Somebody is calling from up the hill. She sounds worried.']]); }
    }
  });
  G.scenes.teahills = garden;

  function talkMira() {
    if (f('teaFbDone')) return G.placeOwed('tea') ? G.placeEnd('tea') : G.storyAgain('Mira', G.MIRA_FB, () => say([['Mira', 'Remember the people whose work fills every crate, as well as the people who earn the profit.']]));
    if (f('teaDone')) return say([['Mira', 'The leaves were in time! Thank you, Davis. I will get my pay. Do you know how far this tea will go?'],
      ['Mira', 'Sit with me while I pick. I will tell you why there is tea on this mountain at all.']], startFlashback);
    if (G.has('tea')) return say([['Mira', 'Please hurry. Take the basket down to the station. The leaves must be processed today.']]);
    say([['Mira', 'You, on the path! I am Mira. Can you carry this basket? My leaves are late.'],
      ['Davis', 'I’m Davis. What happens if they are late?'],
      ['Mira', 'They go bad, and I get no pay today. I cannot leave my work.'],
      ['Mira', 'We grow tea to sell, not for our families. That makes it a <b>cash crop</b>. Take these leaves to the packing shed. Ask Raman how the tea travels.']], () => { set('teaBasket'); G.give('tea'); refreshGoal(); });
  }
  function talkDawa() {
    const n = (S.f.dawaTalk || 0) % 3; S.f.dawaTalk = n + 1; G.save();
    say([[['Dawa', 'Watch out for the leeches on the wet paths! My grandmother puts salt on them. You can just swing your bag.'],
      ['Dawa', 'My family walked here from Nepal when my father was small. The garden pays wages, but the manager decides everything.'],
      ['Dawa', 'The toy train is so slow I can run beside it on the zigzags. It still carries every chest of tea down the mountain.']][n]]);
  }

  /* ---------- landmark: the station and packing shed (side view) ---------- */
  function railway() {
    set('metRaman'); refreshGoal();
    G.say([{ who: 'Raman', text: 'You met my grandmother Sushila! I work the signals here. This hill railway opened in 1881.' },
      { who: 'Raman', text: 'The hill line connects with the plains. Finished tea can go onward by rail to a port, then by ship to buyers overseas.' },
      { who: 'Raman', text: 'A cash crop is grown for sale. Railways connect the gardens to distant markets. Think about who controls the land, the work and the trade.' }]);
  }
  function finish() {
    S.f.teaDone = 1; G.take('tea');
    const title = 'Tea, railways and cash crops';
    const html = '<ul><li>Tea is a cash crop: it is grown mainly for sale.</li><li>Fresh leaves are processed, packed, and sent through railway and shipping networks to markets.</li><li>Colonial trade enriched owners while many plantation workers faced harsh conditions and restrictions.</li></ul>';
    if (!S.journal.some(p => p.title === title)) S.journal.push({ title, html });
    G.note('The Darjeeling hill railway opened in 1881. Tea linked Indian farms and workers to overseas markets.'); G.save(); refreshGoal();
    G.say([{ who: 'Raman', text: 'That is the route. The shed will process and pack the leaves. Once packed, the tea can travel to the port.' },
      { who: 'Davis', text: 'The railway connects the garden to the world. But the people doing the work do not all share equally in its wealth.' }],
      () => G.panel('<h2>Tea packed</h2><p>A new journal page connects cash crops, railways and imperial trade. Go back up the garden and tell Mira where her tea is going.</p>',
        [{ text: 'Back to the garden', fn: () => G.go('teahills', 'station') }, { text: 'Export my work', alt: true, fn: () => G.exportWork() }]));
  }
  function packing(id) {
    if (id !== 'tea') return false;
    if (!f('metRaman')) { G.say([{ who: 'Davis', text: 'I should ask Raman how the finished tea travels before choosing a route.' }]); return true; }
    G.askOnce('Davis', 'Which route explains how this tea becomes an export?', [
      { text: 'Send the fresh leaves straight onto an ocean ship.', why: { who: 'Raman', text: 'Fresh leaves must be processed first. Think about the shed, the railway, and the port.' } },
      { text: 'Process and pack it, then send it by train to a port for overseas sale.', ok: true, fn: finish },
      { text: 'Keep the entire crop only for the grower’s household.', why: { who: 'Raman', text: 'That would be food for the household. A cash crop is grown mainly to sell. Try the route to a market.' } }
    ]); return true;
  }
  G.scenes.tea = G.makeSide({
    id: 'tea', name: 'Tea Hills station · Darjeeling, 1886', song: 'realm6', panels: ['tea-station.png'], panelW: 960, groundY: 500, davisH: 190, startX: 110, minX: 60, maxX: 900,
    goal: goalText,
    lookAround: 'Tea bushes cover the hills. The station and packing shed connect the gardens to the railway.',
    paint(c) { c.fillStyle = '#7eab73'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#c4ab83'; c.fillRect(0, 430, 960, 110); },
    noUse: () => 'That item does not help with this shipment.',
    onEnter() { G.S.node = 'tea'; },
    hotspots: [
      { id: 'exit', name: 'Back to the garden', x: 0, y: 100, w: 100, h: 420, at: 70, look: 'The path back up to the tea garden.', act: () => { G.sfx('door'); G.go('teahills', 'station'); } },
      { id: 'packing', name: 'Tea packing shed', x: 470, y: 250, w: 150, h: 200, at: 450, look: 'A packing shed. Leaves are processed before the finished tea is crated for transport.',
        act: () => G.has('tea') && !f('teaDone') ? packing('tea') : G.say([{ who: 'Davis', text: f('teaDone') ? 'This shipment’s route is recorded in my journal.' : 'I can bring Mira’s tea leaves here, then choose the route to the buyers.' }]), use: packing },
      // the painted shed itself, on the right of the picture, does the same as the crate in front of it
      { id: 'shed', name: 'Tea packing shed', x: 790, y: 130, w: 170, h: 300, at: 850, look: 'A packing shed. Leaves are processed before the finished tea is crated for transport.',
        act: () => G.scenes.tea.act(G.scenes.tea.def.hotspots.find(h => h.id === 'packing')), use: packing },
      { id: 'raman', name: 'Raman', x: 700, y: 300, w: 90, h: 200, at: 650, look: 'Raman, Sushila’s grandson and a railway signal worker.', act: railway,
        draw: c => G.sprite(c, 'spr-raman.png', 745, 500, 112, 180, k => { k.scale(-1, 1); G.sidePerson(k, { skin: '#9a6440', hair: '#1c120a', top: '#6a4a2a', bottom: '#f2e6c4' }, 180, 0, {}); }) }
    ]
  });

  /* ---------- Mira's flashback ---------- */
  const MIRA_FB = {
    id: 'tea', who: 'Mira', song: 'flashback', backTo: 'the tea garden',
    beats: [
      { img: 'fb-mira-1.png', band: 'Canton, China, about 1800 · Tea for Britain',
        lines: ['For a long time, all the tea in British cups came from China. The British drank so much that buying it took mountains of silver.',
          'China sold to foreigners at only one port, Canton, and China wanted little that Britain made. The trade was all one way.'],
        asks: [{ q: 'Why didn’t China want British goods?', a: ['China made its own silk, porcelain and cotton cloth, and its emperors felt they needed nothing from outside. So the British paid in silver.'] },
          { q: 'Did anyone grow tea outside China then?', a: ['Not for the British market. China kept its tea plants and its methods to itself.'] }] },
      { img: 'fb-mira-2.png', band: '1839 to 1842 · Opium and war',
        lines: ['The East India Company found something China would buy: <b>opium</b>, a drug grown in British India. Smugglers carried it into China, and the silver flowed back to Britain.',
          'When China’s government seized and destroyed the opium in 1839, Britain went to war. Britain won the <b>Opium War</b>, and in 1842 China had to give up Hong Kong and open more ports to foreign trade.'],
        asks: [{ q: 'Why would a country fight a war over a drug?', a: ['Because the trade made huge profits, and because Britain wanted China open on Britain’s terms. Many people in Britain were ashamed of it, even then.'] },
          { q: 'What happened to the people who used the opium?', a: ['Millions in China became addicted. Families lost their savings and their health. That is part of why China’s government fought it so hard.'] }] },
      { img: 'fb-mira-3.png', band: '1835 to 1850s · Britain takes the hills and the tea',
        lines: ['Britain wanted its own tea, grown in its own empire. In 1835 the British took this hillside from the kingdom of Sikkim. Wild tea had been found in Assam, and planters tried tea here too.',
          'Around 1850 a British plant hunter, Robert Fortune, secretly carried thousands of tea plants and seeds out of China, and brought Chinese tea workers to teach the planters.'],
        asks: [{ q: 'Wasn’t that stealing?', a: ['China saw it that way. Its secrets left in crates and in disguise. Empires often took plants and knowledge as well as land.'] },
          { q: 'Who owned this land before?', a: ['The kingdom of Sikkim, and the forests belonged to the Lepcha people who lived in them. The forest you see by the stream is what is left.'] }] },
      { img: 'fb-mira-4.png', band: 'The 1850s to 1880s · The plantations',
        lines: ['The British cleared forests and planted tea in long rows, on huge estates owned by companies in London. We call them <b>plantations</b>.',
          'They needed many hands. My grandparents walked here from Nepal for wages. In Assam, recruiters signed workers to contracts so harsh that leaving the garden could mean prison.'],
        asks: [{ q: 'Is life fair for the workers here?', a: ['We are paid, and we are free to leave, which is more than some in Assam. But the wages are low, the manager decides everything, and the profit goes to London.'] },
          { q: 'Where is the tea sold?', a: ['At the great auctions in Calcutta, since 1861, and then in London. Each garden’s chests are listed and sold to the highest bidder.'] }] },
      { img: 'fb-mira-5.png', band: 'Darjeeling, 1886 · Now',
        lines: ['Now the toy train carries our chests down the mountain, and Indian tea fills more British cups every year. Soon Britain will buy more tea from India than from China.',
          'Britain wanted China’s tea, opened China with a war, then grew the tea in its own colony. That is how an empire works: it bends the world’s trade toward itself.',
          ['Davis', 'Who pays for an empire?'],
          'The Lepcha people paid first. They lost their forest to the tea gardens.',
          'I pay, too. This basket strap marks my head. My pay is small.'],
        asks: [{ q: 'What happened to China after the war?', a: ['More wars, more treaties, more foreign ports. Other countries watched closely. Japan, across the sea, decided it would build its own factories and railways so no one could do the same to it.'] },
          { q: 'What can I take with me?', a: ['Take this catalog from the Calcutta auction. Every number in it is a chest of tea, and every chest is the work of people like us.', 'If you are going east, to Japan, look at what they are building there.'] }] }
    ],
    recap: {
      title: 'Tea, opium and empire (Unit 4.3)',
      ideas: [
        'Britain bought huge amounts of tea from China and paid in silver, because China wanted few British goods.',
        'The East India Company sold <b>opium</b> grown in India to China. When China fought the trade, Britain won the <b>Opium War</b> (1839–1842); China gave up Hong Kong and opened more ports.',
        'Britain then grew its own tea in India, using land taken from local rulers and tea plants taken from China.',
        'Tea grew on <b>plantations</b>: large estates owned by British companies, worked by many laborers for low wages, some on harsh contracts.',
        'Railways and auctions tied the gardens to world markets. This is <b>imperialism</b>: a strong country bending land, labor and trade toward itself.',
        '<b>Who paid?</b> The Lepcha people lost land. Pickers worked for low pay. Some fought back: in Assam, workers stopped work for better pay, and thousands ran away.'
      ],
      timeline: [['1835', 'Britain takes the Darjeeling hills'], ['1839', 'Opium War begins'], ['1842', 'Treaty of Nanjing: Hong Kong to Britain'], ['1850s', 'Darjeeling tea plantations'], ['1861', 'Calcutta tea auctions'], ['1881', 'Darjeeling railway opens']],
      terms: [['Plantation', 'a large estate growing one cash crop for sale, with many laborers'], ['Cash crop', 'a crop grown to sell, like tea or cotton'],
        ['Opium War', 'Britain’s war with China (1839–1842) over the opium trade'], ['Treaty port', 'a Chinese port forced open to foreign trade by treaty'],
        ['Migrant labor', 'workers who move far from home for wages'], ['Imperialism', 'a strong nation controlling other lands, people and trade']]
    },
    check: [
      { q: 'Why did Britain want to grow its own tea in India?', opts: ['To stop depending on China and paying it silver', 'Because tea would not grow anywhere in China', 'Because India asked Britain to plant tea'], ok: 0,
        why: 'Britain paid China huge amounts of silver for tea. Growing tea in its own colony kept the profit inside the empire.' },
      { q: 'What was the Opium War about?', opts: ['China invading Britain', 'Britain forcing China to keep its markets open, including to opium from India', 'Who would own the Darjeeling railway'], ok: 1,
        why: 'China tried to stop the opium trade. Britain went to war and won, and China had to open ports and give up Hong Kong.' },
      { q: 'What is a plantation?', opts: ['A small family vegetable garden', 'A city market', 'A large estate growing one cash crop, worked by many laborers'], ok: 2,
        why: 'Plantations grew one crop for sale, like tea, and needed many workers.' },
      { q: 'Who did most of the work on the tea plantations?', opts: ['Laborers, many of them migrants on low wages', 'British soldiers', 'The planters themselves'], ok: 0,
        why: 'Workers, many from Nepal or recruited from other parts of India, did the picking and processing. In Assam, many were bound by harsh contracts.' },
      { q: 'How did the tea get from the garden to buyers overseas?', opts: ['Fresh leaves were carried straight onto ships', 'It was processed, packed, sent by train to a port, then shipped', 'Buyers came up the mountain to pick it'], ok: 1,
        why: 'The leaves were processed and packed, the railway carried them to the plains and a port, and ships took the chests overseas.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> Tea, opium and empire<br>📒 <b>Item:</b> Tea auction catalog (word: <b>plantation</b>). It opens the path to Tokyo on the world map.<br>🌱 A new sprout grows in the terrarium back home.</p>'
  };
  G.MIRA_FB = MIRA_FB;
  function startFlashback() {
    set('teaFbPending');
    G.flashback(MIRA_FB, () => {
      delete S.f.teaFbPending; set('teaFbDone');
      if (!S.journal.some(p => p.title === 'Tea, opium and empire')) S.journal.push({ title: 'Tea, opium and empire', html: '<ul>' + MIRA_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      G.give('catalog'); refreshGoal();
      G.placeEnd('tea', () => G.toast('🗻 A new path is open: Tea Hills to Tokyo.', 4000));
    });
  }
  G.teacherFlashbackTea = () => { G.go('teahills', 'west'); G.closePanel(); startFlashback(); };

  /* ---------- world map: Tea Hills and the Tokyo preview ---------- */
  const W = G.WORLD.nodes;
  Object.assign(W.tea, { enter: () => G.go('teahills', 'west'), done: () => f('teaFbDone') });
  Object.assign(W.tokyo, { name: 'Tokyo, Japan', open: () => f('teaFbDone'), lockText: 'Finish the Tea Hills to open the road to Japan.', enter: tokyo });
  function tokyo() {
    G.panel(`<h2>🗻 Tokyo, Japan</h2>
      <p>Japan watched China lose the Opium War and sign treaties it did not want. After American warships arrived in 1853, Japan’s leaders chose a different path.</p>
      <p>From 1868, in the <b>Meiji Restoration</b>, Japan built railways, factories, schools and a modern army, copying ideas from Europe and the United States so that no empire could take it over.</p>`);
    G.note('Japan modernized quickly after 1868 (the Meiji Restoration) so that it would not be colonized like China and India.');
  }

  /* ---------- hints and the guide arrow ---------- */
  const HINTS = {
    mira: ['The people in the garden know what grows here.', 'Mira is picking on the terraces, beside the path up the middle.', 'Walk up the middle path to Mira and tap her. She will give you the tea leaves.'],
    raman: ['A railway worker knows where the crop goes next.', 'The station is at the bottom right of the garden.', 'Walk through the station door, then talk to Raman on the right.'],
    pack: ['Fresh leaves are not ready for the ship yet.', 'The packing shed is in the center of the station scene.', 'Select Tea leaves in the satchel and tap the packing shed. Choose processing, then train to port.'],
    back: ['Mira will want to know where her tea is going.', 'Go back up the middle path to the terraces.', 'Walk to Mira and talk to her. She will tell you her story.'],
    done: ['Your journal has a new page.', 'The exit is at the left end of the road.', 'Walk off the left edge of the road, then pick Tokyo on the world map.']
  };
  const prevGuide = G.guideTarget;
  G.guideTarget = function () {
    const k = step();
    if (G.sceneName === 'teahills') return { mira: { x: 22 * T + 20, y: 7 * T + 20, label: 'Mira' }, back: { x: 22 * T + 20, y: 7 * T + 20, label: 'Mira' },
      done: { x: 30, y: 16 * T + 20, label: 'World map' } }[k] || { x: 43 * T, y: 22 * T + 20, label: 'Station' };
    if (G.sceneName === 'tea') return { raman: { x: 745, y: 330, label: 'Raman' }, pack: { x: 545, y: 300, label: 'Tea packing shed' } }[k] || { x: 65, y: 300, label: 'Back to the garden' };
    return prevGuide && prevGuide();
  };
  const prevHint = G.hint;
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    if (G.sceneName !== 'teahills' && G.sceneName !== 'tea') return prevHint();
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + HINTS[step()][level]]]);
  };

  // code-drawn faces until the ChatGPT portraits arrive
  const facePal = { Dawa: [{ skin: '#c08a5a', hair: '#1c120a', top: '#8a3a2a', bottom: '#4a4a3a' }, {}], Mira: [{ skin: '#b07a50', hair: '#1c120a', top: '#2f6a3a', bottom: '#2f6a3a' }, { scarf: '#b5542f' }] };
  const drawFace = G.drawFace;
  G.drawFace = function (k, who) {
    drawFace(k, who);
    if (!facePal[who]) return;
    k.save(); k.translate(48, 190); G.sidePerson(k, facePal[who][0], 190, 0, facePal[who][1]); k.restore();
  };
  // teacher menu
  const prevMenu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => {
      G.panel = panel;
      const i = btns.findIndex(b => b.text === 'Tea Hills');
      if (i >= 0) btns.splice(i, 1, { text: 'Tea garden', alt: true, fn: () => G.go('teahills') }, { text: 'Tea station', alt: true, fn: () => G.go('tea') },
        { text: 'Mira flashback', alt: true, fn: () => G.teacherFlashbackTea() });
      panel(html, btns);
    };
    try { prevMenu(); } finally { G.panel = panel; }
  };
})();

;
/* ===== content/goldcoast.js ===== */
/* Africa episode: generated from tools/goldcoast-copy.tsv and goldcoast-runtime.js. Fictional people; verified historical setting. */
(function(){
const G=window.G,S=G.S,T=40;
const C={
  "place": "Cape Coast, Gold Coast · 1900",
  "castle": "Cape Coast Castle · 1900",
  "storyTitle": "Imperialism in Africa: the Gold Coast (Unit 4.3)",
  "journalTitle": "Imperialism in Africa: the Gold Coast",
  "startGoal": "Meet Nana Ama in her courtyard.",
  "kofiGoal": "Take the brass goldweight to Kofi by the cocoa store.",
  "quaysonGoal": "Take the cocoa to Mr. Quayson in the castle courtyard.",
  "hammondGoal": "Use the screened passage to reach Mr. Hammond and the telegraph.",
  "backGoal": "Bring the telegram back to Nana Ama.",
  "doneGoal": "The Gold Coast is complete. The Congo River path is open.",
  "arrive": "Traders, fishing canoes, and a castle. An older woman is watching the road. She looks worried.",
  "amaLook": "An older woman in a courtyard, beside a bench of small brass weights. She is watching the road.",
  "amaIntro1": "I am Nana Ama. My sister lives in Kumasi. Her letters have stopped, and I am afraid.",
  "amaIntro2": "My brass weights once measured gold dust. Take this bird weight to my nephew Kofi at the cocoa store. He can help.",
  "amaWait": "Follow the trade from Kofi to the castle. If news arrives from Kumasi, please bring it to me.",
  "amaBack": "So there is fighting in Kumasi. It says nothing about my sister. Sit with me. I will tell you how this began.",
  "amaDone": "Remember our work and our resistance, as well as the lines outsiders drew on their maps.",
  "kofiNeed": "Have you met Nana Ama? Go and see her first. She has a little brass bird, and I will know it.",
  "kofiBird": "Nana Ama’s bird! She wants news from Kumasi. The telegraph is in the castle.",
  "kofiTrade": "Now cocoa brings money to farmers and traders. Take these pods to Mr. Quayson at the castle store. Then you can go in.",
  "kofiDone": "A cash crop is grown mainly to sell. Its price and the people controlling trade affect the grower’s income.",
  "esiTip": "Mr. Quayson works in the castle courtyard. The telegraph room is beyond the mosquito screen. Ask him about that passage.",
  "quaysonNeed": "The cocoa buyer is sending samples. Speak with Kofi first; the store cannot receive a delivery you do not have.",
  "quaysonTrade1": "These pods are for the store. Here is quinine, a medicine from cinchona bark, historically used against malaria.",
  "quaysonTrade2": "Quinine does not repel mosquitoes. I will open the screened passage to the telegraph room. Keep the bottle in your satchel.",
  "quaysonDone": "The screened passage is open. Mr. Hammond can tell you how the telegraph connects the coast with inland offices.",
  "gate": "Mosquito screen",
  "gateBlocked": "Mosquitoes crowd the open passage. Ask Mr. Quayson, the castle storekeeper, for help with the screened route.",
  "gateOpen": "The screen keeps mosquitoes outside; quinine is medicine, not an insect repellent.",
  "hammondNeed": "Please use the screened passage after speaking with Mr. Quayson. The mosquitoes outside make this office difficult enough.",
  "hammondTrade": "A message from Kumasi. The governor demanded the Golden Stool, and Yaa Asantewaa is leading resistance. Take this news to Nana Ama.",
  "hammondDone": "Wires carry messages quickly. The same technology serves trade, families, and colonial control.",
  "wrongAma": "Nana Ama needs news from Kumasi, not this item. It stays in your satchel.",
  "wrongKofi": "Kofi needs Nana Ama’s bird-shaped goldweight. Keep this item for another task.",
  "wrongEsi": "Esi is here to offer directions. This item stays in your satchel.",
  "wrongQuayson": "Mr. Quayson is waiting for Kofi’s cocoa sample. This item is not that delivery.",
  "wrongHammond": "Mr. Hammond has news to deliver. He does not need this item; keep it.",
  "wrongPlace": "That item does not help here. It remains in your satchel.",
  "memorial": "The dungeon passage · a place to remember",
  "memorial1": "For about two hundred years, captured Africans were held in rooms like this before being forced onto ships across the Atlantic.",
  "memorial2": "Britain ended its slave trade in 1807. The rooms are still here.",
  "memorial3": "I’m just going to stand here a minute.",
  "memorialNoUse": "This is a place to remember people. There are no objects to use or rewards to collect here. Your item stays with you.",
  "exitCastle": "Back to Cape Coast",
  "courtyard": "Castle courtyard",
  "telegraphRoom": "Telegraph room",
  "school": "Methodist school",
  "cocoaStore": "Cocoa buyer’s store",
  "market": "Coastal market",
  "amaCompound": "Nana Ama’s courtyard",
  "beach": "Fishing beach",
  "castleDoor": "Castle gate",
  "goldweightName": "Brass goldweight",
  "tradeWord": "Trade",
  "tradeDef": "buying and selling goods; traders weighed gold dust with small brass weights on the Gold Coast.",
  "goldweightLook": "A small brass bird used as a weight for gold dust.",
  "cocoaName": "Cocoa pods",
  "cashcropWord": "Cash crop",
  "cashcropDef": "a crop grown mainly to sell, often for export. Tetteh Quarshie helped spread cocoa growing on the Gold Coast after 1879.",
  "cocoaLook": "Ripe cocoa pods in a small basket, a sample for the castle store.",
  "quinineName": "Quinine bottle",
  "quinineWord": "Quinine",
  "quinineDef": "medicine from cinchona bark, historically used to prevent and treat malaria. It helped Europeans expand inland; it does not repel mosquitoes.",
  "quinineLook": "A corked brown medicine bottle. Davis keeps it as evidence of the technology of empire, without taking any medicine.",
  "telegramName": "Telegraph slip",
  "telegraphWord": "Telegraph",
  "telegraphDef": "technology that sends messages along wires quickly; colonial governments used it to control distant territories.",
  "telegramLook": "News from Kumasi, copied onto a telegraph slip for Nana Ama.",
  "atlasName": "Atlas page: Africa after Berlin",
  "scrambleWord": "Scramble for Africa",
  "scrambleDef": "European powers’ rush, about 1880–1914, to claim most of Africa as colonies, opposed by African resistance.",
  "atlasLook": "An atlas page showing colonial claims. Borders on a map do not tell the whole story of the people living there.",
  "band1": "Kumasi, about 1845 · Nana Ama’s childhood",
  "b1a": "As a child, I knew Kumasi as a rich Asante capital. Traders brought gold, cloth, salt, and news from many roads.",
  "b1b": "The Golden Stool held the spirit of our nation. It was not a chair for a governor, or even for our king.",
  "b1q1": "What is the Golden Stool?",
  "b1r1": "A sacred symbol of the Asante people. Nobody sits on it, not even the king.",
  "b1q2": "Where did the gold go?",
  "b1r2": "Through trade routes to the coast. Traders exchanged it for cloth, guns, salt, and other goods.",
  "band2": "The coastal castles · A grandmother’s memory",
  "b2a": "My grandmother told me about the coastal forts. Captured people were held there before being forced across the Atlantic.",
  "b2b": "Britain ended its slave trade in 1807. That did not immediately end slavery, or slave trading by everyone else.",
  "b2q1": "Who was taken?",
  "b2r1": "Millions of Africans over centuries. European traders, Asante rulers, and other African states took part. We must tell that truth honestly.",
  "b2q2": "What changed after 1807?",
  "b2r2": "Britain’s legal coastal trade turned increasingly toward gold, palm oil, and later cocoa. The forts and their memories remained.",
  "band3": "1874 · Kumasi and the Gold Coast Colony",
  "b3a": "In 1874, British soldiers reached Kumasi and burned the city. My family left with what we could carry. I settled on the coast.",
  "b3b": "Britain made the coast the Gold Coast Colony that year. Military power and trade changed who ruled and who collected customs money.",
  "b3q1": "Why did Britain want control?",
  "b3r1": "Gold, trade routes, markets, and political power. Customs duties on coastal trade also mattered.",
  "b3q2": "How did they win?",
  "b3r2": "Their armies had better rifles and supplies. Quinine helped Europeans survive malaria. Later, Maxim machine guns, invented in 1884, were used too.",
  "band4": "1884–1896 · Berlin and Prempeh I",
  "b4a": "In 1884–85, powers met in Berlin and agreed rules for colonial claims in Africa. No African representatives were invited.",
  "b4b": "In 1896, the British arrested our king, Prempeh I. They sent him away. Claiming land on a map did not make people accept conquest.",
  "b4q1": "How could people in Berlin decide about Africa?",
  "b4r1": "They made rules among themselves for claiming land. They never asked the people who lived there.",
  "b4q2": "What happened to the king?",
  "b4r2": "He was sent to Sierra Leone. Exile removed a leader; it did not erase a nation.",
  "band5": "Cape Coast, 1900 · News of Yaa Asantewaa",
  "b5a": "Now the governor demands the Golden Stool. Yaa Asantewaa, queen mother of Ejisu, leads resistance. Our people have not simply stood aside.",
  "b5b": "Farmers plant cocoa while war news travels to the coast. Trade, conquest, and resistance are part of the same changing world.",
  "b5q1": "Will they win?",
  "b5r1": "I do not know what will happen. But the Golden Stool is hidden. Our people defend more than an object: they defend belonging.",
  "b5q2": "What happens to the Gold Coast later?",
  "b5r2": "That future is not mine to tell. Keep listening to the people here; the recap can connect our story with later history.",
  "idea1": "Imperialism means a strong country taking control of other lands and peoples. Empires wanted raw materials, markets and power, and claimed they were “civilizing” others.",
  "idea2": "The Berlin Conference set rules for colonial claims without African representation. It did not draw every African border in one meeting.",
  "idea3": "Steamships, telegraphs, quinine, and later Maxim guns supported imperial expansion. African people traded, negotiated, and resisted.",
  "idea4": "Britain annexed Asante in 1901, but did not capture the Golden Stool. The Gold Coast became independent Ghana in 1957.",
  "t1807": "Britain ends its slave trade.",
  "t1874": "Kumasi burned; Gold Coast Colony established.",
  "t1879": "Tetteh Quarshie helps spread cocoa growing.",
  "tBerlin": "Berlin Conference: rules for colonial claims.",
  "t1896": "Prempeh I arrested and exiled. Later, his exile continued in the Seychelles.",
  "t1900": "Yaa Asantewaa leads resistance in the War of the Golden Stool.",
  "t1957": "Ghana becomes independent.",
  "imperialism": "Imperialism",
  "imperialismDef": "extending a country’s power over other lands and peoples.",
  "colony": "Colony",
  "colonyDef": "a territory directly ruled by a foreign power.",
  "protectorate": "Protectorate",
  "protectorateDef": "a territory where local rulers remain but a foreign power controls important decisions.",
  "resistance": "Resistance",
  "resistanceDef": "actions opposing conquest or outside control.",
  "berlinTerm": "Berlin Conference",
  "berlinDef": "the 1884–85 meeting that set rules for colonial claims in Africa without African representatives.",
  "cq1": "What was the Berlin Conference of 1884–85?",
  "c1a": "Powers set rules for colonial claims in Africa, without African representatives.",
  "c1b": "African kings met to plan trade.",
  "c1c": "A treaty ended the slave trade everywhere.",
  "c1why": "The powers agreed colonial rules among themselves. African peoples were excluded from decisions about their own lands.",
  "cq2": "Why was quinine important to imperialism?",
  "c2a": "It was a cash crop sold in Europe.",
  "c2b": "It helped protect Europeans from malaria, supporting inland expansion.",
  "c2c": "It made steamships faster.",
  "c2why": "Quinine was used against malaria. It was not a mosquito repellent and did not power ships.",
  "cq3": "Who led Asante resistance in 1900 when the British demanded the Golden Stool?",
  "c3a": "King Leopold II",
  "c3b": "Yaa Asantewaa",
  "c3c": "Tetteh Quarshie",
  "c3why": "Yaa Asantewaa, queen mother of Ejisu, led resistance to the British demand for the Golden Stool.",
  "cq4": "What is a cash crop?",
  "c4a": "A crop grown mainly to sell, often for export, like cocoa.",
  "c4b": "A crop used only to pay taxes in gold.",
  "c4c": "Food grown only for the farmer’s family.",
  "c4why": "Cash crops connect growers to markets. Prices and the control of trade influence who benefits.",
  "cq5": "How did the telegraph help empires?",
  "c5a": "It carried soldiers inland.",
  "c5b": "It sent messages quickly, helping governments control distant colonies.",
  "c5c": "It replaced money in trade.",
  "c5why": "Messages along wires linked offices across long distances. Fast communication supported colonial control as well as other uses.",
  "reward": "An atlas page and a journal entry are yours. A new sprout grows in the terrarium. The Congo River path is open.",
  "toast": "🛶 A new path is open: Gold Coast to the Congo River.",
  "worldGoal": "Pick a place: Delhi in Asia, Manchester in Europe, or the Gold Coast in Africa.",
  "worldDone": "Congo is open. Delhi and Manchester remain available too.",
  "reflection": "Gold, cocoa, medicine, and messages connect coastal trade with conquest and resistance.",
  "hintAma1": "Someone in the shaded courtyard knows the town’s history.",
  "hintAma2": "Nana Ama sits below the main road, on the left.",
  "hintAma3": "Talk to Nana Ama by her brass-weight bench to receive the bird-shaped weight.",
  "hintKofi1": "The weight belongs at a trading store.",
  "hintKofi2": "Find Kofi outside the cocoa buyer’s store near the main road.",
  "hintKofi3": "Select the brass goldweight and talk to Kofi. He will give you the cocoa sample.",
  "hintCastle1": "The delivery belongs to the castle store.",
  "hintCastle2": "Enter the castle gate at the upper right. Mr. Quayson is in the courtyard.",
  "hintCastle3": "Select Cocoa pods and speak to Mr. Quayson. He gives quinine and opens the screened passage.",
  "hintWire1": "A wire carries the next part of the story.",
  "hintWire2": "The telegraph officer is in the middle castle panel.",
  "hintWire3": "After Mr. Quayson opens the screen, walk right to Mr. Hammond and ask for the message.",
  "hintBack1": "News belongs with someone waiting to hear it.",
  "hintBack2": "Return from the castle to Nana Ama’s courtyard.",
  "hintBack3": "Select the Telegraph slip and talk to Nana Ama to hear her story.",
  "hintDone1": "Your atlas page opens a new journey.",
  "hintDone2": "The world-map exit is at the left end of the main road.",
  "hintDone3": "Leave by the left road, choose the Congo River dot, then enter it.",
  "terrChoice": "Three routes glow: Delhi, Manchester, and the Gold Coast.",
  "titleIntro": "The glowing terrarium opens a world map. Choose Delhi, Manchester, or the Gold Coast, and listen to the people whose work shaped an age of empires.",
  "genericOuch": "Ouch! That slowed you down. Tap 👜 Swing to chase them off.",
  "fb": {
    "id": "goldcoast",
    "who": "Nana Ama",
    "song": "flashback",
    "backTo": "Gold Coast",
    "beats": [
      {
        "img": "fb-ama-1.png",
        "band": "Kumasi, about 1845 · Nana Ama’s childhood",
        "lines": [
          "As a child, I knew Kumasi as a rich Asante capital. Traders brought gold, cloth, salt, and news from many roads.",
          "The Golden Stool held the spirit of our nation. It was not a chair for a governor, or even for our king."
        ],
        "asks": [
          {
            "q": "What is the Golden Stool?",
            "a": [
              "A sacred symbol of the Asante people. Nobody sits on it, not even the king."
            ]
          },
          {
            "q": "Where did the gold go?",
            "a": [
              "Through trade routes to the coast. Traders exchanged it for cloth, guns, salt, and other goods."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-2.png",
        "band": "The coastal castles · A grandmother’s memory",
        "lines": [
          "My grandmother told me about the coastal forts. Captured people were held there before being forced across the Atlantic.",
          "Britain ended its slave trade in 1807. That did not immediately end slavery, or slave trading by everyone else."
        ],
        "asks": [
          {
            "q": "Who was taken?",
            "a": [
              "Millions of Africans over centuries. European traders, Asante rulers, and other African states took part. We must tell that truth honestly."
            ]
          },
          {
            "q": "What changed after 1807?",
            "a": [
              "Britain’s legal coastal trade turned increasingly toward gold, palm oil, and later cocoa. The forts and their memories remained."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-3.png",
        "band": "1874 · Kumasi and the Gold Coast Colony",
        "lines": [
          "In 1874, British soldiers reached Kumasi and burned the city. My family left with what we could carry. I settled on the coast.",
          "Britain made the coast the Gold Coast Colony that year. Military power and trade changed who ruled and who collected customs money."
        ],
        "asks": [
          {
            "q": "Why did Britain want control?",
            "a": [
              "Gold, trade routes, markets, and political power. Customs duties on coastal trade also mattered."
            ]
          },
          {
            "q": "How did they win?",
            "a": [
              "Their armies had better rifles and supplies. Quinine helped Europeans survive malaria. Later, Maxim machine guns, invented in 1884, were used too."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-4.png",
        "band": "1884–1896 · Berlin and Prempeh I",
        "lines": [
          "In 1884–85, powers met in Berlin and agreed rules for colonial claims in Africa. No African representatives were invited.",
          "In 1896, the British arrested our king, Prempeh I. They sent him away. Claiming land on a map did not make people accept conquest."
        ],
        "asks": [
          {
            "q": "How could people in Berlin decide about Africa?",
            "a": [
              "They made rules among themselves for claiming land. They never asked the people who lived there."
            ]
          },
          {
            "q": "What happened to the king?",
            "a": [
              "He was sent to Sierra Leone. Exile removed a leader; it did not erase a nation."
            ]
          }
        ]
      },
      {
        "img": "fb-ama-5.png",
        "band": "Cape Coast, 1900 · News of Yaa Asantewaa",
        "lines": [
          "Now the governor demands the Golden Stool. Yaa Asantewaa, queen mother of Ejisu, leads resistance. Our people have not simply stood aside.",
          "Farmers plant cocoa while war news travels to the coast. Trade, conquest, and resistance are part of the same changing world.",
          ["Davis", "Who pays for an empire?"],
          "British soldiers burned my city. Then Britain told us to pay for the war, in gold.",
          "They took our king, too. But they do not have the Golden Stool."
        ],
        "asks": [
          {
            "q": "Will they win?",
            "a": [
              "I do not know what will happen. But the Golden Stool is hidden. Our people defend more than an object: they defend belonging."
            ]
          },
          {
            "q": "What happens to the Gold Coast later?",
            "a": [
              "That future is not mine to tell. Keep listening to the people here; the recap can connect our story with later history."
            ]
          }
        ]
      }
    ],
    "recap": {
      "title": "Imperialism in Africa: the Gold Coast (Unit 4.3)",
      "ideas": [
        "Imperialism means a strong country taking control of other lands and peoples. Empires wanted raw materials, markets and power, and claimed they were “civilizing” others.",
        "The Berlin Conference set rules for colonial claims without African representation. It did not draw every African border in one meeting.",
        "Steamships, telegraphs, quinine, and later Maxim guns supported imperial expansion. African people traded, negotiated, and resisted.",
        "Britain annexed Asante in 1901, but did not capture the Golden Stool. The Gold Coast became independent Ghana in 1957.",
        "<b>Who paid?</b> The Asante lost their city and their king. Britain also made them promise 50,000 ounces of gold."
      ],
      "timeline": [
        [
          "1807",
          "Britain ends its slave trade."
        ],
        [
          "1874",
          "Kumasi burned; Gold Coast Colony established."
        ],
        [
          "1879",
          "Tetteh Quarshie helps spread cocoa growing."
        ],
        [
          "1884–85",
          "Berlin Conference: rules for colonial claims."
        ],
        [
          "1896",
          "Prempeh I arrested and exiled. Later, his exile continued in the Seychelles."
        ],
        [
          "1900",
          "Yaa Asantewaa leads resistance in the War of the Golden Stool."
        ],
        [
          "1957",
          "Ghana becomes independent."
        ]
      ],
      "terms": [
        [
          "Imperialism",
          "extending a country’s power over other lands and peoples."
        ],
        [
          "Colony",
          "a territory directly ruled by a foreign power."
        ],
        [
          "Protectorate",
          "a territory where local rulers remain but a foreign power controls important decisions."
        ],
        [
          "Scramble for Africa",
          "European powers’ rush, about 1880–1914, to claim most of Africa as colonies, opposed by African resistance."
        ],
        [
          "Berlin Conference",
          "the 1884–85 meeting that set rules for colonial claims in Africa without African representatives."
        ],
        [
          "Cash crop",
          "a crop grown mainly to sell, often for export. Tetteh Quarshie helped spread cocoa growing on the Gold Coast after 1879."
        ],
        [
          "Quinine",
          "medicine from cinchona bark, historically used to prevent and treat malaria. It helped Europeans expand inland; it does not repel mosquitoes."
        ],
        [
          "Resistance",
          "actions opposing conquest or outside control."
        ]
      ]
    },
    "check": [
      {
        "q": "What was the Berlin Conference of 1884–85?",
        "opts": [
          "Powers set rules for colonial claims in Africa, without African representatives.",
          "African kings met to plan trade.",
          "A treaty ended the slave trade everywhere."
        ],
        "ok": 0,
        "why": "The powers agreed colonial rules among themselves. African peoples were excluded from decisions about their own lands."
      },
      {
        "q": "Why was quinine important to imperialism?",
        "opts": [
          "It was a cash crop sold in Europe.",
          "It helped protect Europeans from malaria, supporting inland expansion.",
          "It made steamships faster."
        ],
        "ok": 1,
        "why": "Quinine was used against malaria. It was not a mosquito repellent and did not power ships."
      },
      {
        "q": "Who led Asante resistance in 1900 when the British demanded the Golden Stool?",
        "opts": [
          "King Leopold II",
          "Yaa Asantewaa",
          "Tetteh Quarshie"
        ],
        "ok": 1,
        "why": "Yaa Asantewaa, queen mother of Ejisu, led resistance to the British demand for the Golden Stool."
      },
      {
        "q": "What is a cash crop?",
        "opts": [
          "A crop grown mainly to sell, often for export, like cocoa.",
          "A crop used only to pay taxes in gold.",
          "Food grown only for the farmer’s family."
        ],
        "ok": 0,
        "why": "Cash crops connect growers to markets. Prices and the control of trade influence who benefits."
      },
      {
        "q": "How did the telegraph help empires?",
        "opts": [
          "It carried soldiers inland.",
          "It sent messages quickly, helping governments control distant colonies.",
          "It replaced money in trade."
        ],
        "ok": 1,
        "why": "Messages along wires linked offices across long distances. Fast communication supported colonial control as well as other uses."
      }
    ],
    "rewardHtml": "<h3>Rewards</h3><p>An atlas page and a journal entry are yours. A new sprout grows in the terrarium. The Congo River path is open.</p>"
  }
};
const f=k=>!!S.f[k],set=k=>{S.f[k]=1;G.save();};
const say=(who,lines,done)=>G.say(lines.map(text=>({who,text})),done);
const item=(id,name,word,def,look,icon)=>G.ITEMS[id]={name,word,def,look,icon,img:'item-'+id+'.png'};
item('goldweight',C.goldweightName,C.tradeWord,C.tradeDef,C.goldweightLook,'🐦');
item('cocoa',C.cocoaName,C.cashcropWord,C.cashcropDef,C.cocoaLook,'🧺');
item('quinine',C.quinineName,C.quinineWord,C.quinineDef,C.quinineLook,'🧴');
item('telegram',C.telegramName,C.telegraphWord,C.telegraphDef,C.telegramLook,'📨');
item('atlas',C.atlasName,C.scrambleWord,C.scrambleDef,C.atlasLook,'🗺️');
Object.assign(G.FACES,{'Nana Ama':'face-ama.png',Kofi:'face-kofi.png',Esi:'face-esi.png','Mr. Quayson':'face-quayson.png','Mr. Hammond':'face-hammond.png'});
// Recover atomic deliveries if an older save was interrupted between flag and gift.
if(f('gcStarted')&&!f('gcWeightReturned')&&!G.has('goldweight'))G.give('goldweight',true);
if(f('gcWeightReturned')&&!f('gcCocoaDelivered')&&!G.has('cocoa'))G.give('cocoa',true);
if(f('gcCocoaDelivered')&&!G.has('quinine'))G.give('quinine',true);
if(f('gcTelegram')&&!f('gcDone')&&!f('gcFbPending')&&!G.has('telegram'))G.give('telegram',true);
if(f('gcDone')&&!G.has('atlas'))G.give('atlas',true);
function step(){return f('gcDone')?'done':f('gcTelegram')?'back':f('gcCocoaDelivered')?'wire':f('gcWeightReturned')?'castle':f('gcStarted')?'kofi':'ama';}
const goals={ama:C.startGoal,kofi:C.kofiGoal,castle:C.quaysonGoal,wire:C.hammondGoal,back:C.backGoal,done:C.doneGoal};
const refresh=()=>G.setGoal(goals[step()]);
function useOn(accepted,action,wrong){return id=>{if(id===accepted){action();return true;}say('Davis',[wrong]);return true;};}
function ama(){
 if(f('gcDone'))return G.placeOwed('goldcoast')?G.placeEnd('goldcoast'):G.storyAgain('Nana Ama',G.AMA_FB,()=>say('Nana Ama',[C.amaDone]));
 if(f('gcTelegram')&&G.has('telegram')){G.take('telegram');return say('Nana Ama',[C.amaBack],startFlashback);}
 if(!f('gcStarted')){set('gcStarted');G.give('goldweight');refresh();return say('Nana Ama',[C.amaIntro1,C.amaIntro2]);}
 say('Nana Ama',[C.amaWait]);
}
function kofi(){
 if(f('gcWeightReturned'))return say('Kofi',[C.kofiDone]);
 if(!G.has('goldweight'))return say('Kofi',[C.kofiNeed]);
 G.take('goldweight');set('gcWeightReturned');G.give('cocoa');refresh();say('Kofi',[C.kofiBird,C.kofiTrade]);
}
function quayson(){
 if(f('gcCocoaDelivered'))return say('Mr. Quayson',[C.quaysonDone]);
 if(!G.has('cocoa'))return say('Mr. Quayson',[C.quaysonNeed]);
 G.take('cocoa');set('gcCocoaDelivered');G.give('quinine');refresh();say('Mr. Quayson',[C.quaysonTrade1,C.quaysonTrade2]);
}
function hammond(){
 if(!f('gcCocoaDelivered'))return say('Mr. Hammond',[C.hammondNeed]);
 if(f('gcTelegram'))return say('Mr. Hammond',[C.hammondDone]);
 set('gcTelegram');G.give('telegram');refresh();say('Mr. Hammond',[C.hammondTrade]);
}
const rects=[
 {t:'t',x:0,y:0,w:27,h:3},{t:'b',x:1,y:3,w:9,h:9,label:C.school,look:'A mission school. Children learn to read and write in English here.'},
 {t:'b',x:12,y:6,w:7,h:6,label:C.telegraphRoom,look:'The telegraph room. A message can travel from here to London by wire.'},
 {t:'b',x:21,y:6,w:11,h:7,label:C.cocoaStore,look:'Sacks of cocoa beans. Farmers here grow them, and ships take them to Europe.'},
 {t:'b',x:27,y:0,w:20,h:11,label:C.castle,look:'Cape Coast Castle. Long ago, enslaved Africans were held here before ships took them away. Now British officials work here.'},
 {t:'D',x:38,y:10,w:2,h:1,label:C.castleDoor},
 {t:'r',x:37,y:11,w:4,h:4},{t:'r',x:0,y:14,w:48,h:3},
 {t:'b',x:2,y:17,w:18,h:4,label:C.amaCompound,look:'Nana Ama’s home. A big family lives together around one yard.'},
 {t:'b',x:1,y:18,w:6,h:5},{t:'f',x:1,y:23,w:10,h:2},{t:'f',x:14,y:23,w:7,h:2},
 {t:'f',x:20,y:17,w:1,h:6},{t:'D',x:11,y:23,w:3,h:2},
 {t:'s',x:26,y:17,w:19,h:5,label:C.market,look:'The market: cloth, fish, fruit and pots.'},
 {t:'w',x:0,y:29,w:48,h:3,label:C.beach,look:'The beach. Each fishing canoe is cut from one big tree.'},
 {t:'x',x:0,y:3,w:1,h:11},{t:'x',x:0,y:17,w:1,h:12},
 {t:'x',x:41,y:11,w:7,h:2},{t:'x',x:45,y:13,w:3,h:1},{t:'x',x:44,y:27,w:4,h:2},{t:'x',x:47,y:25,w:1,h:2} // the rocks and the sea
];
G.scenes.goldcoast=G.makeTopdown({id:'goldcoast',name:C.place,art:'map-goldcoast.png',eveningArt:'map-goldcoast-evening.png',eveningWhen:()=>f('gcDone'),song:'realm4',charH:78,w:1920,h:1280,rects,
 spawns:{start:[60,620,'right'],west:[60,620,'right'],castle:[1560,490,'down']},
 foes:[{type:'mosquito',x:19,y:13},{type:'mosquito',x:34,y:23},{type:'crab',x:8,y:26},{type:'crab',x:33,y:26}],goal:()=>goals[step()],
 zones:[{x:0,y:14,w:1,h:3,fn:()=>{S.node='goldcoast';G.go('world');}},{x:38,y:10,w:2,h:1,fn:()=>G.go('castle','fresh')}],
 npcs:[
 {id:'ama',name:'Nana Ama',x:14,y:22,reach:76,spr:'spr-ama.png',pal:{skin:'#663e25',hair:'#bbb4a1',top:'#b67425',bottom:'#995c2b'},mark:()=>!f('gcStarted')||(f('gcTelegram')&&!f('gcDone')),look:C.amaLook,talk:ama,accepts:['telegram'],use:useOn('telegram',ama,C.wrongAma)},
 {id:'kofi',name:'Kofi',x:28,y:13,reach:70,spr:'spr-kofi.png',pal:{skin:'#704829',hair:'#241a14',top:'#f3ead3',bottom:'#956828'},look:C.kofiDone,talk:kofi,accepts:['goldweight'],use:useOn('goldweight',kofi,C.wrongKofi)},
 {id:'esi',name:'Esi',x:10,y:13,spr:'spr-esi.png',pal:{skin:'#714329',hair:'#221a18',top:'#446594',bottom:'#34587c'},look:C.esiTip,talk:()=>say('Esi',[C.esiTip]),use:id=>{say('Davis',[C.wrongEsi]);return true;}}
 ],onEnter(){S.node='goldcoast';if(f('gcFbPending')&&!f('gcDone'))return startFlashback();if(!f('seenGc')){set('seenGc');say('Davis',[C.arrive]);}}
});
const painted=(file,x,h=184)=>(c)=>G.sprite(c,file,x,500,h*.62,h,k=>G.sidePerson(k,{skin:'#70462b',hair:'#211a17',top:'#4b4c51',bottom:'#33383b'},h,0,{}));
G.scenes.castle=G.makeSide({id:'castle',name:C.castle,panels:['castle-1.png','castle-2.png','castle-3.png'],panelW:810,groundY:500,davisH:190,startX:140,minX:60,maxX:2360,song:'realm4',goal:()=>goals[step()],lookAround:C.castle,noUse:()=>C.wrongPlace,
 barriers:[{at:790,open:()=>f('gcCocoaDelivered'),onBlock:()=>say('Davis',[C.gateBlocked])}],
 regions:[{from:1620,to:2430,quiet:true,noUse:C.memorialNoUse}],
 hotspots:[
 {id:'exit',name:C.exitCastle,x:0,y:140,w:100,h:380,at:70,act:()=>G.go('goldcoast','castle'),look:C.exitCastle},
 {id:'quayson',name:'Mr. Quayson',x:480,y:300,w:90,h:200,at:440,draw:painted('spr-quayson-side.png',525),act:quayson,use:useOn('cocoa',quayson,C.wrongQuayson),look:C.quaysonDone},
 {id:'screen',name:C.gate,x:710,y:145,w:100,h:350,at:680,act:()=>say('Davis',[f('gcCocoaDelivered')?C.gateOpen:C.gateBlocked]),look:C.gateOpen,
  draw(c,t){if(f('gcCocoaDelivered'))return;for(let i=0;i<5;i++){const x=752+Math.sin(t*2+i*2)*26,y=260+i*30+Math.cos(t*3+i)*8;G.sprite(c,'spr-mosquito.png',x,y,30,34,k=>G.drawFoe(k,'soot',t+i,false));}}},
 {id:'hammond',name:'Mr. Hammond',x:1210,y:300,w:90,h:200,at:1170,draw:painted('spr-hammond-side.png',1255),act:hammond,use:id=>{say('Davis',[C.wrongHammond]);return true;},look:C.hammondDone},
 {id:'memorial',name:C.memorial,x:1810,y:140,w:430,h:340,at:1870,look:C.memorial,act:()=>G.say([{who:'Narrator',text:C.memorial1},{who:'Narrator',text:C.memorial2},{who:'Davis',text:C.memorial3}])}
 ]
});
G.AMA_FB=C.fb;
function startFlashback(){set('gcFbPending');G.flashback(C.fb,()=>{delete S.f.gcFbPending;set('gcDone');G.give('atlas');if(!S.journal.some(p=>p.title===C.journalTitle))S.journal.push({title:C.journalTitle,html:'<ul>'+C.fb.recap.ideas.map(x=>'<li>'+x+'</li>').join('')+'</ul>'});G.save();refresh();G.placeEnd('goldcoast',()=>G.toast(C.toast,4500));});}
G.teacherFlashbackGoldcoast=()=>{G.go('goldcoast','west');G.closePanel();startFlashback();};
Object.assign(G.WORLD.nodes.goldcoast,{open:()=>true,done:()=>f('gcDone'),enter:()=>G.go('goldcoast','west')});
Object.assign(G.WORLD.nodes.congo,{open:()=>f('gcDone'),lockText:'Finish the Gold Coast to open the Congo River.'});
const oldGoal=G.WORLD.goal;G.WORLD.goal=()=>!f('gcDone')?(f('manDone')||f('fbDone')||f('rode')?newest():C.worldGoal):!f('congoDone')?G.openPlaces():oldGoal();
// after Delhi or Manchester, name the road that just opened instead of the first choice again
function newest(){return f('manDone')||f('fbDone')||f('teaFbDone')?G.openPlaces():C.worldGoal;}
const oldReflection=G.WORLD.reflection;G.WORLD.reflection=()=>f('gcDone')?C.reflection:oldReflection?.();
const hints={ama:[C.hintAma1,C.hintAma2,C.hintAma3],kofi:[C.hintKofi1,C.hintKofi2,C.hintKofi3],castle:[C.hintCastle1,C.hintCastle2,C.hintCastle3],wire:[C.hintWire1,C.hintWire2,C.hintWire3],back:[C.hintBack1,C.hintBack2,C.hintBack3],done:[C.hintDone1,C.hintDone2,C.hintDone3]};
const oldHint=G.hint;let hintKey='',hintLevel=0;
G.hint=()=>{if(G.sceneName==='world'&&!f('gcDone')&&!f('fbDone')&&!f('manDone'))return say('Davis',[C.worldGoal]);if(!['goldcoast','castle'].includes(G.sceneName))return oldHint();const key=G.sceneName+':'+step();if(key!==hintKey){hintKey=key;hintLevel=0;}const i=Math.min(hintLevel++,2);say('Davis',['<span class="muted">Hint '+(i+1)+' of 3</span><br>'+hints[step()][i]]);};
const oldGuide=G.guideTarget;G.guideTarget=()=>{if(G.sceneName==='goldcoast'){if(step()==='ama'||step()==='back')return{x:580,y:916,label:'Nana Ama'};if(step()==='kofi')return{x:1140,y:556,label:'Kofi'};if(step()==='done')return{x:20,y:620,label:'World map'};return{x:1560,y:420,label:C.castleDoor};}if(G.sceneName==='castle'){const id=step()==='castle'?'quayson':step()==='wire'?'hammond':'exit',h=G.scenes.castle.def.hotspots.find(h=>h.id===id);return{x:h.x+h.w/2,y:h.y+h.h/2,label:h.name};}return oldGuide?.();};
const oldMenu=G.menu;G.menu=()=>{const panel=G.panel;G.panel=(html,btns)=>{G.panel=panel;btns.splice(Math.max(0,btns.length-1),0,{text:'Gold Coast',alt:true,fn:()=>G.go('goldcoast')},{text:C.castle,alt:true,fn:()=>G.go('castle')},{text:'Nana Ama flashback',alt:true,fn:G.teacherFlashbackGoldcoast});panel(html,btns);};try{oldMenu();}finally{G.panel=panel;}};
// A content-owned sprout overlay, without replacing the original terrarium picture.
const hub=G.scenes.hub.def,oldDraw=hub.drawOver;hub.drawOver=(c,t)=>{oldDraw?.(c,t);if(!f('gcDone'))return;const n=hub.npcs.find(n=>n.id==='terr');c.fillStyle='#6cce6a';c.fillRect(n.px-8,n.py-29,2,12);c.beginPath();c.ellipse(n.px-11,n.py-28,5,2,-.5,0,7);c.ellipse(n.px-4,n.py-32,5,2,.5,0,7);c.fill();};

})();

;
/* ===== content/congo.js ===== */
/* Africa episode: generated from tools/congo-copy.tsv and congo-runtime.js. Fictional people; verified historical setting. */
(function(){
const G=window.G,S=G.S,T=40;
const C={
  "place": "Boma, Congo River · 1897",
  "boat": "Congo river steamboat · 1897",
  "storyTitle": "Imperialism in Africa: the Congo (Unit 4.3)",
  "journalTitle": "Imperialism in Africa: the Congo",
  "startGoal": "Meet Mama Nsimba by the wharf.",
  "lukeniGoal": "Ask Lukeni about his rubber ball.",
  "agentGoal": "Show the rubber ball to Mr. Van Acker at the trading house.",
  "captainGoal": "Take the bicycle advertisement to Captain Bangura in the steamboat wheelhouse.",
  "clerkGoal": "Take the river chart to the clerk by the cargo-hold entrance.",
  "backGoal": "Bring the copied quota page to Mama Nsimba.",
  "doneGoal": "The Congo story is complete. Go back to the world map.",
  "arrive": "Rubber and ivory wait at the wharf, beside a steamboat. A woman is selling bread and watching the boat.",
  "nsimbaIntro1": "I am Mama Nsimba. The state’s agents make my home village bring rubber. That boat has a book about it.",
  "nsimbaIntro2": "The boat leaves at sunrise, and they will not show me the book. Ask my grandson Lukeni about his rubber ball. Then follow the rubber.",
  "nsimbaWait": "A list of goods cannot tell you how people were treated. Ask questions, and look at what the cargo book records.",
  "nsimbaBack": "You copied it. Good. A quota is an amount they force us to bring. Sit beside me. I will explain what it means for our villages.",
  "nsimbaDone": "Remember it. Write it down. That is what witnesses do.",
  "lukeniNeed": "Please talk to my grandmother first. She is selling cassava bread by the wharf.",
  "lukeniTrade": "I made this from vine rubber. You may take it to the trader. Why does something I play with matter to him?",
  "lukeniDone": "I want to know what happens after the rubber leaves our river.",
  "agentNeed": "Rubber is valuable now. If you have a sample, I can show you what buyers overseas want it for.",
  "agentTrade": "Rubber is money. Bicycle tires need it. Here is an advertisement in exchange for that ball; take it to the pilot.",
  "agentDone": "Overseas demand raises the value of rubber. That tells you its price, not whether the people collecting it are treated fairly.",
  "captainNeed": "I pilot this river, but I am from Sierra Leone. Have you seen a picture of the new bicycles?",
  "captainTrade": "I am saving for a bicycle. Thank you. Take this chart to the cargo clerk; river knowledge keeps the boat moving.",
  "captainDone": "Crews bring skill from many places. Explorers did not discover an empty river; people already lived, traded, and traveled here.",
  "clerkNeed": "The hold is closed until the pilot’s chart is returned. Captain Bangura has it in the wheelhouse.",
  "clerkTrade1": "The chart is back. This cargo book records rubber quotas imposed on villages. The numbers do not show what collecting them costs people.",
  "clerkTrade2": "You may copy this page. Ask Mama Nsimba what a quota means to the families upriver.",
  "clerkDone": "Keep the copy. A careful record can help someone else understand what is happening.",
  "wrongNsimba": "Mama Nsimba needs the copied quota page to explain the rubber trade. Your item stays with you.",
  "wrongLukeni": "Lukeni offers his own ball willingly. He does not need this item in exchange.",
  "wrongAgent": "Mr. Van Acker wants a rubber sample, not this item. Keep it.",
  "wrongCaptain": "Captain Bangura is interested in the bicycle advertisement. This item stays in your satchel.",
  "wrongClerk": "The clerk needs the pilot’s river chart. Keep this item for another task.",
  "wrongPlace": "That item does not help with this cargo. It stays in your satchel.",
  "exitBoat": "Back to Boma",
  "wheelhouse": "Steamboat wheelhouse",
  "hold": "Cargo hold",
  "holdGate": "Cargo-hold door",
  "wharf": "River wharf",
  "tradingHouse": "Trading house",
  "stateOffice": "Congo Free State offices",
  "school": "Mission school",
  "village": "Village and cassava gardens",
  "boatDoor": "Steamboat gangplank",
  "ballName": "Rubber ball",
  "rawWord": "Raw materials",
  "rawDef": "natural things used to make products. European factories wanted African rubber, copper, palm oil, and ivory.",
  "ballLook": "Lukeni’s handmade ball of vine rubber. He lends it willingly so Davis can ask about the trade.",
  "advertName": "Bicycle tire advertisement",
  "demandWord": "Demand",
  "demandDef": "how much people want to buy something. Bicycles and later cars increased demand for rubber tires.",
  "advertLook": "A picture of a cyclist and pneumatic tires. A small advertisement connects this river with distant factories and buyers.",
  "chartName": "Pilot’s river chart",
  "explorationWord": "Exploration",
  "explorationDef": "travel to learn about places. Stanley mapped routes on the Congo for Leopold, using existing African knowledge and labor.",
  "chartLook": "A working river chart showing channels and bends. It belongs with the steamboat’s records.",
  "ledgerName": "Copied quota page",
  "exploitationWord": "Exploitation",
  "exploitationDef": "using people or land unfairly for profit. Rubber quotas forced villages to work for Leopold’s agents.",
  "ledgerLook": "Davis’s copy of a cargo-book page. Its quota columns need to be understood alongside people’s testimony.",
  "notebookName": "Witness notebook",
  "reformWord": "Reform",
  "reformDef": "changes intended to correct injustice. Witness reports and protest helped force Belgium to take the Congo from Leopold in 1908.",
  "notebookLook": "A notebook for careful observations. Remembering witnesses does not make Davis the person who changes the past.",
  "band1": "The Kongo kingdom and the river trade",
  "b1a": "Our river has connected people for centuries. Canoes carried cloth, salt, fish, copper, and ivory between markets.",
  "b1b": "We had kingdoms, skilled workers, and trading networks long before Europeans claimed the river as theirs.",
  "b1q1": "How old is your kingdom?",
  "b1r1": "The Kingdom of Kongo is centuries old. Its kings wrote to Portuguese rulers in the 1500s. This was never an empty land.",
  "b1q2": "What did people trade?",
  "b1r2": "Cloth, salt, copper, ivory, fish, and other goods. River travelers brought knowledge as well as cargo.",
  "band2": "About 1879–1884 · Stanley’s agreements",
  "b2a": "Then Stanley came for Leopold. He collected agreements from chiefs, claiming land and labor in words many signers did not understand.",
  "b2b": "Some chiefs were told the papers meant friendship. Really, the papers gave away their land and their work.",
  "b2q1": "What did the papers say?",
  "b2r1": "They gave Leopold’s men rights over the land and the people’s work. The chiefs thought they were promising friendship.",
  "b2q2": "Who was Leopold?",
  "b2r2": "King Leopold II of Belgium. He wanted a colony controlled personally by him, not by the people living there.",
  "band3": "1884–1885 · Recognition in Europe",
  "b3a": "In Berlin, European leaders agreed that the Congo belonged to Leopold. No Africans were at the table.",
  "b3b": "In 1885, the Congo Free State became his personal colony. Its name promised freedom, while its rulers denied people control over their own lives.",
  "b3q1": "Why did they agree?",
  "b3r1": "Leopold promised free trade and an end to slave raiding. Other powers accepted his claims as part of their own rivalries and bargains.",
  "b3q2": "Did he keep his promise?",
  "b3r2": "Listen to the next part.",
  "band4": "The 1890s · Rubber quotas",
  "b4a": "Agents demand wild rubber under quotas. They take women as hostages until men bring it in, and punish people who fall short.",
  "b4b": "Food growing and family life suffer. This is forced labor, not free trade between equal partners.",
  "b4q1": "What happened to people who could not meet the quota?",
  "b4r1": "Terrible punishments. I won’t say more to a child.",
  "nsimbaLook": "A woman selling cassava bread by the wharf. She is watching the steamboat.",
  "b4q2": "Why rubber?",
  "b4r2": "Factories need tires for bicycles and new motor cars. Growing demand brings profit to owners while villages bear the cost.",
  "band5": "Boma, 1897 · Witnesses and records",
  "b5a": "People are writing things down. Missionaries take notes and photographs. Their reports show the world what officials hide.",
  "b5b": "In 1890, George Washington Williams, a Black American visitor, wrote an open letter to Leopold exposing abuses. We need people to listen.",
  "b5q1": "Did anyone listen?",
  "b5r1": "Some are beginning to listen. A record can travel farther than a single voice. The recap will explain what happened after our meeting.",
  "b5q2": "What can I do?",
  "b5r2": "Remember it. Write it down. That’s what witnesses do.",
  "idea1": "The Congo Free State was Leopold II’s personal colony from 1885 to 1908, not a government chosen by Congolese people.",
  "idea2": "The rubber boom connected overseas demand with forced labor and exploitation. Quotas, hostage-taking, and violence harmed communities.",
  "idea3": "Africans resisted and told what happened. Williams, missionaries and other witnesses wrote it down, and their reports helped force change.",
  "idea4": "Belgium took the colony from Leopold in 1908 after international pressure. That was a change of colonial rule, not Congolese independence.",
  "tStanley": "Stanley obtains agreements for Leopold.",
  "t1885": "The Congo Free State becomes Leopold’s personal colony.",
  "t1888": "Pneumatic bicycle tires help increase demand for rubber.",
  "t1890": "George Washington Williams writes his open letter.",
  "t1908": "Belgium takes the colony from Leopold after pressure and protest.",
  "forcedLabor": "Forced labor",
  "forcedDef": "work demanded under threats or punishment rather than freely chosen.",
  "witness": "Witness",
  "witnessDef": "a person who observes events and can give an account of them.",
  "cq1": "Who controlled the Congo Free State from 1885 to 1908?",
  "c1a": "The people of the Congo",
  "c1b": "King Leopold II of Belgium, as his personal property",
  "c1c": "Britain",
  "c1why": "Leopold controlled the Congo Free State personally. Belgium took over the colony in 1908.",
  "cq2": "Why did demand for rubber rise in the 1890s?",
  "c2a": "Europe needed tires for bicycles and later cars.",
  "c2b": "Rubber replaced money throughout Europe.",
  "c2c": "Africans stopped growing food by choice.",
  "c2why": "Pneumatic tires increased demand. Rubber’s value to distant buyers did not make forced labor fair.",
  "cq3": "How did Leopold’s agents force people to collect rubber?",
  "c3a": "They paid everyone high wages.",
  "c3b": "They imposed quotas and used hostage-taking and violence.",
  "c3c": "They asked communities to vote freely.",
  "c3why": "Food growing and family life suffer. This is forced labor, not free trade between equal partners.",
  "cq4": "What did George Washington Williams do in 1890?",
  "c4a": "He explored the Congo River for Leopold.",
  "c4b": "He wrote an open letter exposing abuses.",
  "c4c": "He signed the Berlin Conference treaty.",
  "c4why": "Williams’s open letter told the world about Leopold’s abuses. African witnesses also spoke out.",
  "cq5": "What happened in 1908?",
  "c5a": "The Congo became independent.",
  "c5b": "After international pressure, Belgium took the colony from Leopold.",
  "c5c": "Leopold gave the colony to Britain.",
  "c5why": "International campaigning helped force a transfer to Belgian rule. Independence came much later, in 1960.",
  "reward": "A witness notebook and journal page record what you learned. A new sprout grows in the terrarium.",
  "toast": "📓 The Congo story is recorded.",
  "locked": "Finish the Gold Coast to open the Congo River.",
  "reflection": "Rubber demand links distant factories to forced labor. Witnesses and resistance challenge imperial claims.",
  "hintMama1": "Someone by the wharf knows the villages upriver.",
  "hintMama2": "Mama Nsimba sells cassava bread near the river landing.",
  "hintMama3": "Talk to Mama Nsimba before following the rubber trade.",
  "hintLukeni1": "A child’s toy begins the trail.",
  "hintLukeni2": "Lukeni is near the village, holding a rubber ball.",
  "hintLukeni3": "Talk to Lukeni after meeting his grandmother. He willingly lends the ball.",
  "hintAgent1": "A trading agent wants rubber.",
  "hintAgent2": "Mr. Van Acker stands by the trading-house veranda.",
  "hintAgent3": "Select Rubber ball and speak to Mr. Van Acker. He trades a bicycle advertisement for it.",
  "hintCaptain1": "A river pilot has another connection to bicycles.",
  "hintCaptain2": "Enter the steamboat by the wharf. Captain Bangura is in its middle wheelhouse panel.",
  "hintCaptain3": "Select the bicycle advertisement and speak to Captain Bangura. Take his river chart to the cargo clerk.",
  "hintClerk1": "The cargo records are beyond a closed door.",
  "hintClerk2": "The clerk waits just before the cargo hold at the right of the boat.",
  "hintClerk3": "Show the pilot’s chart to the clerk. He opens the hold and lets you copy the quota page.",
  "hintBack1": "A list needs a witness to explain it.",
  "hintBack2": "Return from the boat to Mama Nsimba by the wharf.",
  "hintBack3": "Select Copied quota page and speak to Mama Nsimba to hear her story.",
  "hintDone1": "Your notebook keeps the witness’s story.",
  "hintDone2": "Return to the world map by the road at the left.",
  "hintDone3": "Go to another open place on the world map.",
  "cargoGoal": "Go into the hold and copy a quota page from the cargo ledger.",
  "hintCargo2": "The cargo hold is the boat’s right-hand room.",
  "fb": {
    "id": "congo",
    "who": "Mama Nsimba",
    "song": "flashback",
    "backTo": "Congo River",
    "beats": [
      {
        "img": "fb-nsimba-1.png",
        "band": "The Kongo kingdom and the river trade",
        "lines": [
          "Our river has connected people for centuries. Canoes carried cloth, salt, fish, copper, and ivory between markets.",
          "We had kingdoms, skilled workers, and trading networks long before Europeans claimed the river as theirs."
        ],
        "asks": [
          {
            "q": "How old is your kingdom?",
            "a": [
              "The Kingdom of Kongo is centuries old. Its kings wrote to Portuguese rulers in the 1500s. This was never an empty land."
            ]
          },
          {
            "q": "What did people trade?",
            "a": [
              "Cloth, salt, copper, ivory, fish, and other goods. River travelers brought knowledge as well as cargo."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-2.png",
        "band": "About 1879–1884 · Stanley’s agreements",
        "lines": [
          "Then Stanley came for Leopold. He collected agreements from chiefs, claiming land and labor in words many signers did not understand.",
          "Some chiefs were told the papers meant friendship. Really, the papers gave away their land and their work."
        ],
        "asks": [
          {
            "q": "What did the papers say?",
            "a": [
              "They gave Leopold’s men rights over the land and the people’s work. The chiefs thought they were promising friendship."
            ]
          },
          {
            "q": "Who was Leopold?",
            "a": [
              "King Leopold II of Belgium. He wanted a colony controlled personally by him, not by the people living there."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-3.png",
        "band": "1884–1885 · Recognition in Europe",
        "lines": [
          "In Berlin, European leaders agreed that the Congo belonged to Leopold. No Africans were at the table.",
          "In 1885, the Congo Free State became his personal colony. Its name promised freedom, while its rulers denied people control over their own lives."
        ],
        "asks": [
          {
            "q": "Why did they agree?",
            "a": [
              "Leopold promised free trade and an end to slave raiding. Other powers accepted his claims as part of their own rivalries and bargains."
            ]
          },
          {
            "q": "Did he keep his promise?",
            "a": [
              "Listen to the next part."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-4.png",
        "band": "The 1890s · Rubber quotas",
        "lines": [
          "Agents demand wild rubber under quotas. They take women as hostages until men bring it in, and punish people who fall short.",
          "Food growing and family life suffer. This is forced labor, not free trade between equal partners."
        ],
        "asks": [
          {
            "q": "What happened to people who could not meet the quota?",
            "a": [
              "Terrible punishments. I won’t say more to a child."
            ]
          },
          {
            "q": "Why rubber?",
            "a": [
              "Factories need tires for bicycles and new motor cars. Growing demand brings profit to owners while villages bear the cost."
            ]
          }
        ]
      },
      {
        "img": "fb-nsimba-5.png",
        "band": "Boma, 1897 · Witnesses and records",
        "lines": [
          "People are writing things down. Missionaries take notes and photographs. Their reports show the world what officials hide.",
          "In 1890, George Washington Williams, a Black American visitor, wrote an open letter to Leopold exposing abuses. We need people to listen.",
          ["Davis", "Who pays for an empire?"],
          "Agents took my sister. They kept her until her husband brought enough rubber.",
          "She came home. Many people did not. We pay with our families and our lives."
        ],
        "asks": [
          {
            "q": "Did anyone listen?",
            "a": [
              "Some are beginning to listen. A record can travel farther than a single voice. The recap will explain what happened after our meeting."
            ]
          },
          {
            "q": "What can I do?",
            "a": [
              "Remember it. Write it down. That’s what witnesses do."
            ]
          }
        ]
      }
    ],
    "recap": {
      "title": "Imperialism in Africa: the Congo (Unit 4.3)",
      "ideas": [
        "The Congo Free State was Leopold II’s personal colony from 1885 to 1908, not a government chosen by Congolese people.",
        "The rubber boom connected overseas demand with forced labor and exploitation. Quotas, hostage-taking, and violence harmed communities.",
        "Africans resisted and told what happened. Williams, missionaries and other witnesses wrote it down, and their reports helped force change.",
        "Belgium took the colony from Leopold in 1908 after international pressure. That was a change of colonial rule, not Congolese independence.",
        "Historians estimate that millions of people died from violence, hunger and disease under Leopold’s rule.",
        "<b>Who paid?</b> Villages paid with their families and their lives. Some people hid in the forest. Some fought back."
      ],
      "timeline": [
        [
          "1879–84",
          "Stanley obtains agreements for Leopold."
        ],
        [
          "1885",
          "The Congo Free State becomes Leopold’s personal colony."
        ],
        [
          "1888",
          "Pneumatic bicycle tires help increase demand for rubber."
        ],
        [
          "1890",
          "George Washington Williams writes his open letter."
        ],
        [
          "1908",
          "Belgium takes the colony from Leopold after pressure and protest."
        ]
      ],
      "terms": [
        [
          "Exploitation",
          "using people or land unfairly for profit. Rubber quotas forced villages to work for Leopold’s agents."
        ],
        [
          "Forced labor",
          "work demanded under threats or punishment rather than freely chosen."
        ],
        [
          "Raw materials",
          "natural things used to make products. European factories wanted African rubber, copper, palm oil, and ivory."
        ],
        [
          "Demand",
          "how much people want to buy something. Bicycles and later cars increased demand for rubber tires."
        ],
        [
          "Reform",
          "changes intended to correct injustice. Witness reports and protest helped force Belgium to take the Congo from Leopold in 1908."
        ],
        [
          "Witness",
          "a person who observes events and can give an account of them."
        ]
      ]
    },
    "check": [
      {
        "q": "Who controlled the Congo Free State from 1885 to 1908?",
        "opts": [
          "The people of the Congo",
          "King Leopold II of Belgium, as his personal property",
          "Britain"
        ],
        "ok": 1,
        "why": "Leopold controlled the Congo Free State personally. Belgium took over the colony in 1908."
      },
      {
        "q": "Why did demand for rubber rise in the 1890s?",
        "opts": [
          "Europe needed tires for bicycles and later cars.",
          "Rubber replaced money throughout Europe.",
          "Africans stopped growing food by choice."
        ],
        "ok": 0,
        "why": "Pneumatic tires increased demand. Rubber’s value to distant buyers did not make forced labor fair."
      },
      {
        "q": "How did Leopold’s agents force people to collect rubber?",
        "opts": [
          "They paid everyone high wages.",
          "They imposed quotas and used hostage-taking and violence.",
          "They asked communities to vote freely."
        ],
        "ok": 1,
        "why": "Food growing and family life suffer. This is forced labor, not free trade between equal partners."
      },
      {
        "q": "What did George Washington Williams do in 1890?",
        "opts": [
          "He explored the Congo River for Leopold.",
          "He wrote an open letter exposing abuses.",
          "He signed the Berlin Conference treaty."
        ],
        "ok": 1,
        "why": "Williams’s open letter told the world about Leopold’s abuses. African witnesses also spoke out."
      },
      {
        "q": "What happened in 1908?",
        "opts": [
          "The Congo became independent.",
          "After international pressure, Belgium took the colony from Leopold.",
          "Leopold gave the colony to Britain."
        ],
        "ok": 1,
        "why": "International campaigning helped force a transfer to Belgian rule. Independence came much later, in 1960."
      }
    ],
    "rewardHtml": "<h3>Rewards</h3><p>A witness notebook and journal page record what you learned. A new sprout grows in the terrarium.</p>"
  }
};
const f=k=>!!S.f[k],set=k=>{S.f[k]=1;G.save();};
const say=(who,lines,done)=>G.say(lines.map(text=>({who,text})),done);
const item=(id,name,word,def,look,icon)=>G.ITEMS[id]={name,word,def,look,icon,img:'item-'+id+'.png'};
item('ball',C.ballName,C.rawWord,C.rawDef,C.ballLook,'⚫');item('advert',C.advertName,C.demandWord,C.demandDef,C.advertLook,'🚲');
item('chart',C.chartName,C.explorationWord,C.explorationDef,C.chartLook,'🗺️');item('ledger',C.ledgerName,C.exploitationWord,C.exploitationDef,C.ledgerLook,'📃');item('notebook',C.notebookName,C.reformWord,C.reformDef,C.notebookLook,'📓');
Object.assign(G.FACES,{'Mama Nsimba':'face-nsimba.png',Lukeni:'face-lukeni.png','Mr. Van Acker':'face-vanacker.png','Captain Bangura':'face-bangura.png',Clerk:'face-clerk.png'});
if(f('congoBall')&&!f('congoAdvert')&&!G.has('ball'))G.give('ball',true);
if(f('congoAdvert')&&!f('congoChart')&&!G.has('advert'))G.give('advert',true);
if(f('congoChart')&&!f('congoHoldOpen')&&!G.has('chart'))G.give('chart',true);
if(f('congoLedger')&&!f('congoDone')&&!f('congoFbPending')&&!G.has('ledger'))G.give('ledger',true);
if(f('congoDone')&&!G.has('notebook'))G.give('notebook',true);
function step(){return f('congoDone')?'done':f('congoLedger')?'back':f('congoHoldOpen')?'cargo':f('congoChart')?'clerk':f('congoAdvert')?'captain':f('congoBall')?'agent':f('congoStarted')?'lukeni':'mama';}
const goals={mama:C.startGoal,lukeni:C.lukeniGoal,agent:C.agentGoal,captain:C.captainGoal,clerk:C.clerkGoal,cargo:C.cargoGoal,back:C.backGoal,done:C.doneGoal},refresh=()=>G.setGoal(goals[step()]);
function useOn(accepted,action,wrong){return id=>{if(id===accepted){action();return true;}say('Davis',[wrong]);return true;};}
function nsimba(){if(f('congoDone'))return G.placeOwed('congo')?G.placeEnd('congo'):G.storyAgain('Mama Nsimba',G.NSIMBA_FB,()=>say('Mama Nsimba',[C.nsimbaDone]));if(f('congoLedger')&&G.has('ledger')){G.take('ledger');return say('Mama Nsimba',[C.nsimbaBack],startFlashback);}if(!f('congoStarted')){set('congoStarted');refresh();return say('Mama Nsimba',[C.nsimbaIntro1,C.nsimbaIntro2]);}say('Mama Nsimba',[C.nsimbaWait]);}
function lukeni(){if(!f('congoStarted'))return say('Lukeni',[C.lukeniNeed]);if(f('congoBall'))return say('Lukeni',[C.lukeniDone]);set('congoBall');G.give('ball');refresh();say('Lukeni',[C.lukeniTrade]);}
function agent(){if(f('congoAdvert'))return say('Mr. Van Acker',[C.agentDone]);if(!G.has('ball'))return say('Mr. Van Acker',[C.agentNeed]);G.take('ball');set('congoAdvert');G.give('advert');refresh();say('Mr. Van Acker',[C.agentTrade]);}
function captain(){if(f('congoChart'))return say('Captain Bangura',[C.captainDone]);if(!G.has('advert'))return say('Captain Bangura',[C.captainNeed]);G.take('advert');set('congoChart');G.give('chart');refresh();say('Captain Bangura',[C.captainTrade]);}
function clerk(){if(f('congoLedger'))return say('Clerk',[C.clerkDone]);if(f('congoHoldOpen'))return say('Clerk',[C.cargoGoal]);if(!G.has('chart'))return say('Clerk',[C.clerkNeed]);G.take('chart');set('congoHoldOpen');refresh();say('Clerk',[C.clerkTrade1,C.cargoGoal]);}
function copyLedger(){if(!f('congoHoldOpen'))return say('Clerk',[C.clerkNeed]);if(f('congoLedger'))return say('Clerk',[C.clerkDone]);set('congoLedger');G.give('ledger');refresh();say('Clerk',[C.clerkTrade2]);}
const rects=[
 {t:'t',x:0,y:0,w:48,h:3},{t:'b',x:2,y:5,w:3,h:3,label:C.village,look:'A village near the river. People here fish, farm and trade.'},
 {t:'b',x:4,y:4,w:3,h:3},{t:'b',x:6,y:3,w:3,h:3},{t:'b',x:8,y:6,w:4,h:3},{t:'b',x:11,y:3,w:3,h:3},{t:'b',x:13,y:5,w:3,h:2},
 {t:'z',x:16,y:4,w:6,h:5,label:C.village,look:'Gardens behind the village. Families grow cassava, a root that they cook every day.'},
 {t:'b',x:3,y:9,w:10,h:6,label:C.school,look:'A mission school. Teachers came here from Europe and America.'},{t:'b',x:16,y:8,w:10,h:7,label:C.stateOffice,look:'The office of the Congo Free State. King Leopold of Belgium says this land is his, but he never came here.'},
 {t:'b',x:28,y:7,w:18,h:8,label:C.tradingHouse,look:'The company keeps rubber and ivory here. Ships take them to Europe.'},
 {t:'r',x:0,y:16,w:48,h:3},{t:'r',x:35,y:18,w:4,h:6},
 {t:'s',x:12,y:20,w:9,h:4,label:C.wharf,look:'The wharf. Workers load rubber onto the steamboat here.'},{t:'p',x:21,y:23,w:26,h:4,label:C.wharf,look:'The wharf. Workers load rubber onto the steamboat here.'},
 {t:'w',x:0,y:27,w:48,h:5},{t:'D',x:37,y:25,w:2,h:1,label:C.boatDoor},
 {t:'x',x:0,y:3,w:1,h:13},{t:'x',x:0,y:19,w:1,h:8},
 {t:'x',x:24,y:25,w:13,h:2},{t:'x',x:39,y:25,w:8,h:2},{t:'x',x:37,y:26,w:2,h:1} // the posts under the wharf
];
G.scenes.congo=G.makeTopdown({id:'congo',name:C.place,art:'map-congo.png',eveningArt:'map-congo-evening.png',eveningWhen:()=>f('congoDone'),song:'realm4',charH:78,w:1920,h:1280,rects,boxes:[{x:262,y:862,w:112,h:98}],goal:()=>goals[step()],
 spawns:{start:[60,700,'right'],west:[60,700,'right'],boat:[1520,980,'up']},
 foes:[{type:'mosquito',x:14,y:17},{type:'mosquito',x:31,y:21},{type:'croc',x:8,y:26},{type:'croc',x:17,y:26}],
 zones:[{x:0,y:16,w:1,h:3,fn:()=>{S.node='congo';G.go('world');}},{x:37,y:25,w:2,h:1,fn:()=>G.go('boat','fresh')}],
 npcs:[
 {id:'nsimba',name:'Mama Nsimba',x:21,y:24,reach:76,spr:'spr-nsimba.png',pal:{skin:'#593623',hair:'#262020',top:'#674b83',bottom:'#854836'},mark:()=>!f('congoStarted')||(f('congoLedger')&&!f('congoDone')),talk:nsimba,accepts:['ledger'],use:useOn('ledger',nsimba,C.wrongNsimba),look:C.nsimbaLook},
 {id:'lukeni',name:'Lukeni',x:13,y:8,reach:64,spr:'spr-lukeni.png',pal:{skin:'#623c25',hair:'#201c18',top:'#c0944a',bottom:'#3f4b46'},talk:lukeni,look:C.lukeniDone,use:id=>{say('Davis',[C.wrongLukeni]);return true;}},
 {id:'vanacker',name:'Mr. Van Acker',x:36,y:15,reach:72,spr:'spr-vanacker.png',pal:{skin:'#d5b292',hair:'#6f5440',top:'#eee6d2',bottom:'#ddd3bc'},talk:agent,accepts:['ball'],use:useOn('ball',agent,C.wrongAgent),look:C.agentDone}
 ],onEnter(){S.node='congo';if(f('congoFbPending')&&!f('congoDone'))return startFlashback();if(!f('seenCongo')){set('seenCongo');say('Davis',[C.arrive]);}}
});
const painted=(file,x,h=184)=>(c)=>G.sprite(c,file,x,500,h*.62,h,k=>G.sidePerson(k,{skin:'#68432d',hair:'#221b18',top:'#4b6375',bottom:'#4b4438'},h,0,{}));
G.scenes.boat=G.makeSide({id:'boat',name:C.boat,panels:['boat-1.png','boat-2.png','boat-3.png'],panelW:810,groundY:500,davisH:190,startX:140,minX:60,maxX:2360,song:'realm4',goal:()=>goals[step()],lookAround:C.boat,noUse:()=>C.wrongPlace,
 barriers:[{at:1610,open:()=>f('congoHoldOpen'),onBlock:()=>say('Clerk',[C.clerkNeed])}],
 hotspots:[
 {id:'exit',name:C.exitBoat,x:0,y:140,w:100,h:380,at:70,act:()=>G.go('congo','boat'),look:C.exitBoat},
 {id:'captain',name:'Captain Bangura',x:1160,y:300,w:90,h:200,at:1110,draw:painted('spr-bangura-side.png',1205),act:captain,use:useOn('advert',captain,C.wrongCaptain),look:C.captainDone},
 {id:'clerk',name:'Clerk',hidden:()=>f('congoHoldOpen'),x:1550,y:300,w:90,h:200,at:1500,draw:c=>{if(!f('congoHoldOpen'))painted('spr-clerk-side.png',1595)(c);},act:clerk,use:useOn('chart',clerk,C.wrongClerk),look:C.clerkDone},
 {id:'hold',name:C.holdGate,x:1640,y:180,w:110,h:300,at:1540,act:()=>say('Clerk',[f('congoHoldOpen')?C.cargoGoal:C.clerkNeed]),use:useOn('chart',clerk,C.wrongClerk),look:C.hold},
 {id:'cargo',get name(){return f('congoHoldOpen')?'Clerk':C.hold;},x:2010,y:180,w:400,h:300,at:1980,act:copyLedger,use:id=>{say('Davis',[C.wrongClerk]);return true;},draw:c=>{if(f('congoHoldOpen'))painted('spr-clerk-side.png',2150)(c);},look:C.clerkTrade1}
 ]});
G.NSIMBA_FB=C.fb;
function startFlashback(){set('congoFbPending');G.flashback(C.fb,()=>{delete S.f.congoFbPending;set('congoDone');G.give('notebook');if(!S.journal.some(p=>p.title===C.journalTitle))S.journal.push({title:C.journalTitle,html:'<ul>'+C.fb.recap.ideas.map(x=>'<li>'+x+'</li>').join('')+'</ul>'});G.save();refresh();G.placeEnd('congo',()=>G.toast(C.toast,4500));});}
G.teacherFlashbackCongo=()=>{G.go('congo','west');G.closePanel();startFlashback();};
Object.assign(G.WORLD.nodes.congo,{open:()=>f('gcDone'),done:()=>f('congoDone'),lockText:C.locked,enter:()=>G.go('congo','west')});
const oldReflection=G.WORLD.reflection;G.WORLD.reflection=()=>f('congoDone')?C.reflection:oldReflection?.();
const hints={mama:[C.hintMama1,C.hintMama2,C.hintMama3],lukeni:[C.hintLukeni1,C.hintLukeni2,C.hintLukeni3],agent:[C.hintAgent1,C.hintAgent2,C.hintAgent3],captain:[C.hintCaptain1,C.hintCaptain2,C.hintCaptain3],clerk:[C.hintClerk1,C.hintClerk2,C.hintClerk3],cargo:[C.nsimbaWait,C.hintCargo2,C.cargoGoal],back:[C.hintBack1,C.hintBack2,C.hintBack3],done:[C.hintDone1,C.hintDone2,C.hintDone3]};
const oldHint=G.hint;let hintKey='',hintLevel=0;G.hint=()=>{if(!['congo','boat'].includes(G.sceneName))return oldHint();const key=G.sceneName+':'+step();if(key!==hintKey){hintKey=key;hintLevel=0;}const i=Math.min(hintLevel++,2);say('Davis',['<span class="muted">Hint '+(i+1)+' of 3</span><br>'+hints[step()][i]]);};
const oldGuide=G.guideTarget;G.guideTarget=()=>{if(G.sceneName==='congo'){if(step()==='mama'||step()==='back')return{x:860,y:996,label:'Mama Nsimba'};if(step()==='lukeni')return{x:540,y:356,label:'Lukeni'};if(step()==='agent')return{x:1460,y:636,label:'Mr. Van Acker'};if(step()==='done')return{x:20,y:700,label:'World map'};return{x:1520,y:1020,label:C.boatDoor};}if(G.sceneName==='boat'){const id=step()==='captain'?'captain':step()==='clerk'?'clerk':step()==='cargo'?'cargo':'exit',h=G.scenes.boat.def.hotspots.find(h=>h.id===id);return{x:h.x+h.w/2,y:h.y+h.h/2,label:h.name};}return oldGuide?.();};
const oldMenu=G.menu;G.menu=()=>{const panel=G.panel;G.panel=(html,btns)=>{G.panel=panel;btns.splice(Math.max(0,btns.length-1),0,{text:'Congo River',alt:true,fn:()=>G.go('congo')},{text:C.boat,alt:true,fn:()=>G.go('boat')},{text:'Mama Nsimba flashback',alt:true,fn:G.teacherFlashbackCongo});panel(html,btns);};try{oldMenu();}finally{G.panel=panel;}};
const hub=G.scenes.hub.def,oldDraw=hub.drawOver;hub.drawOver=(c,t)=>{oldDraw?.(c,t);if(!f('congoDone'))return;const n=hub.npcs.find(n=>n.id==='terr');c.fillStyle='#9ad569';c.fillRect(n.px+6,n.py-31,2,14);c.beginPath();c.ellipse(n.px+3,n.py-30,5,2,-.5,0,7);c.ellipse(n.px+11,n.py-34,5,2,.5,0,7);c.fill();};

})();

;
/* ===== content/berlin.js ===== */
/* Davis Unit 4 · Berlin, 1871 (Unit 4.2 Nationalism: the unification of Germany). Started by Claude 2026-12-20.
   Story chain:
     World map: finishing Manchester opens Berlin (Will's locomotive drawing points there: Borsig built engines in Berlin)
     Berlin street (cozy map): Frau Lindner, an old printer, gives Davis an Extra edition: "German Empire proclaimed" (word: nationalism)
       and asks him to take it to her grandson Paul at the Borsig locomotive works. Jan, a Polish worker, and Greta, a schoolgirl, add other views.
     Borsig works (landmark, side view): Paul and the foreman explain railways, coal, iron and the customs union.
       Use the Extra on Paul and choose what pulled the German states together -> Zollverein map (word: unification)
     Back to Frau Lindner: her flashback (1815 confederation, 1834 Zollverein, 1848 revolution, Bismarck and three wars, 1871 empire)
       -> journal page + recap quote (Bismarck 1862, in content/lessons-extra.js) -> the road to Port Said opens
   People and the print shop are fictional; dates are standard World History II content. Pictures: content/berlin-assets.js. */
(function () {
  const G = window.G, T = 40, S = G.S;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);

  Object.assign(G.ITEMS, {
    extra: { name: 'Extra edition', icon: '📰', img: 'item-extra.png', word: 'Nationalism',
      def: 'the belief that people who share a language, culture and history should have their own nation and government.',
      look: 'A one-page Extra edition, January 1871, still smelling of ink: “German Empire proclaimed! King Wilhelm of Prussia is German Emperor.”' },
    zollmap: { name: 'Customs union map', icon: '🗺️', img: 'item-zollmap.png', word: 'Unification',
      def: 'joining separate states into one country. Germany was unified in 1871, Italy in 1861.',
      look: 'A worn map from the Borsig office. The German states in the customs union, the Zollverein, are colored in, with the railways drawn on top.' }
  });
  Object.assign(G.FACES, { 'Frau Lindner': 'face-lindner.png', Jan: 'face-jan.png', Greta: 'face-greta.png', Paul: 'face-paul.png' });
  if (f('berlinExtra') && !f('berlinDone') && !G.has('extra')) G.give('extra', true);
  if (f('berlinDone') && !G.has('zollmap')) G.give('zollmap', true);

  function step() {
    if (!f('berlinExtra')) return 'lindner';
    if (!f('berlinDone')) return f('metPaul') ? 'show' : 'paul';
    if (!f('berlinFbDone')) return 'back';
    return 'done';
  }
  const GOALS = {
    lindner: 'Meet Frau Lindner outside the print shop.',
    paul: 'Take the Extra edition to Paul at the Borsig locomotive works.',
    show: 'Show Paul the Extra edition. What pulled the German states together?',
    back: 'Go back to Frau Lindner at the print shop.',
    done: 'Berlin is done. The road to Port Said is open on the world map.'
  };
  const goalText = () => GOALS[step()];
  const refreshGoal = () => G.setGoal(goalText());

  /* ---------- cozy map: a Berlin street, 1871 ---------- */
  const rects = [
    { t: 'x', x: 0, y: 0, w: 48, h: 1 },
    { t: 'r', x: 0, y: 14, w: 48, h: 3 },                               // Unter den Linden, the great avenue
    { t: 'r', x: 22, y: 17, w: 3, h: 9 },                               // the street down to the river
    { t: 'r', x: 36, y: 11, w: 2, h: 3 },                               // the lane to the works gate
    { t: 'b', x: 1, y: 3, w: 10, h: 9, label: 'Brandenburg Gate', roof: '#a8a090', wall: '#d8d0bc', look: 'The Brandenburg Gate, built in 1791. In June 1871 the victorious army marched through it, and crowds cheered the new German Empire.' },
    // the linden pits are look-only; only the trunks are solid (def.boxes below), so Davis can walk the avenue past them
    ...[11, 23, 33].map(x => ({ t: 'r', x, y: 14, w: 2, h: 2, label: 'Linden trees', look: 'Linden trees line the avenue. That is why it is called Unter den Linden: “under the lindens.”' })),
    { t: 'b', x: 11, y: 4, w: 9, h: 8, label: 'Lindner & Daughter, Printers', roof: '#6a4a3a', wall: '#c8a878', look: 'A small print shop. Posters, handbills and newspaper Extras come off its press every day.' },
    { t: 'b', x: 19, y: 2, w: 10, h: 10, label: 'Royal Opera House', roof: '#5a6a5a', wall: '#e4d6b8', look: 'The opera house on Unter den Linden. Berlin is the capital of Prussia, and now of all Germany.' },
    { t: 'b', x: 29, y: 2, w: 16, h: 10, label: 'Borsig Locomotive Works', roof: '#4a4a52', wall: '#9a5a44', look: 'The Borsig works. Its first locomotive ran in 1841, and by 1858 it had built a thousand. Germany no longer has to buy its engines from Britain.' },
    { t: 'D', x: 36, y: 11, w: 2, h: 1, label: 'Works gate (go in)' },
    { t: 'z', x: 27, y: 18, w: 1, h: 4, label: 'Advertising column', look: 'A round advertising column, invented in Berlin in 1855. Today it is covered in posters for the victory parade.' },
    { t: 'b', x: 1, y: 17, w: 17, h: 8, label: 'Tenement houses', roof: '#6a6a6a', wall: '#b0a08a', look: 'Tall rental blocks with back courtyards. Berlin is growing fast as people come from the countryside, and from Prussia’s Polish lands, to work in the factories.' },
    { t: 'b', x: 30, y: 17, w: 12, h: 8, label: 'Café', roof: '#7a3a3a', wall: '#e0c8a0', look: 'A café full of people reading the newspapers aloud. Everyone is talking about the Kaiser.' },
    { t: 'w', x: 0, y: 26, w: 48, h: 6, label: 'River Spree', look: 'The River Spree. Barges bring coal and iron into the city for the factories.' },
    { t: 'x', x: 46, y: 1, w: 2, h: 13 }, { t: 'x', x: 46, y: 17, w: 2, h: 9 }
  ];
  const street = G.makeTopdown({
    id: 'berlin', name: 'Berlin · 1871', art: 'map-berlin.png', eveningArt: 'map-berlin-evening.png', eveningWhen: () => f('berlinFbDone'), song: 'realm4', charH: 78,
    w: 1920, h: 1280, rects, boxes: [480, 960, 1360].map(cx => ({ x: cx - 15, y: 596, w: 30, h: 26 })),
    spawns: { start: [1 * T + 20, 15 * T + 20, 'right'], west: [1 * T + 20, 15 * T + 20, 'right'], works: [37 * T, 13 * T, 'down'] },
    foes: [{ type: 'rat', x: 20, y: 24 }, { type: 'rat', x: 24, y: 22 }, { type: 'rat', x: 42, y: 17 }],
    ouchText: 'Ouch! Rats come up from the river. Tap 👜 Swing to chase them off.',
    goal: goalText,
    zones: [
      { x: 0, y: 14, w: 1, h: 3, fn: () => { G.sfx('door'); G.S.node = 'berlin'; G.go('world'); } },
      { x: 36, y: 11, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('borsig', 'fresh'); } }
    ],
    npcs: [
      { id: 'lindner', name: 'Frau Lindner', x: 16, y: 16, reach: 70, spr: 'spr-lindner.png', pal: { skin: '#ecc6a4', hair: '#d8d4cc', top: '#3a3a4a', bottom: '#3a3a4a' }, opts: { scarf: '#7a2a2a' },
        mark: () => !f('berlinExtra') || (f('berlinDone') && !f('berlinFbDone')),
        look: 'Frau Lindner, an old printer with ink on her fingers and a bundle of newspapers.', talk: talkLindner },
      { id: 'jan', name: 'Jan', x: 14, y: 25, spr: 'spr-jan.png', pal: { skin: '#e4b896', hair: '#8a6a3a', top: '#5a6a7a', bottom: '#3a3a3a' },
        look: 'Jan, a young factory worker, eating his lunch on the tenement steps.', talk: talkJan },
      { id: 'greta', name: 'Greta', x: 29, y: 16, kid: true, spr: 'spr-greta.png', pal: { skin: '#f0cfae', hair: '#c89a4a', top: '#7a3a5a', bottom: '#4a3a4a' },
        look: 'Greta, a schoolgirl with a satchel, staring at the posters.', talk: talkGreta }
    ],
    onEnter() {
      G.S.node = 'berlin';
      if (f('berlinFbPending') && !f('berlinFbDone')) { startFlashback(); return; }
      if (!f('seenBerlin')) { set('seenBerlin'); say([['Davis', 'Flags on every window, and a newspaper in every hand. Will’s drawing brought me here.'], ['Davis', 'Everybody looks happy. But one old woman with ink on her hands does not.']]); }
    }
  });
  G.scenes.berlin = street;

  function talkLindner() {
    if (f('berlinFbDone')) return G.placeOwed('berlin') ? G.placeEnd('berlin') : G.storyAgain('Frau Lindner', G.LINDNER_FB, () => say([['Frau Lindner', 'Print the truth, Davis, even when the crowds are cheering for something else.']]));
    if (f('berlinDone')) return say([['Frau Lindner', 'So Paul showed you the map. Railways, a customs union, and three wars. That is how they did it.'],
      ['Frau Lindner', 'Sit with me. I set type for fifty years. I will tell you how the Germans became one nation, and what it cost.']], startFlashback);
    if (G.has('extra')) return say([['Frau Lindner', 'Take the Extra to Paul at the Borsig works. The gate is up the lane on the right.']]);
    say([['Frau Lindner', 'The city wants five hundred victory posters tonight. My helper Emil was killed in the war in France.'],
      ['Davis', 'I’m sorry. I’m Davis. What are the posters for?'],
      ['Frau Lindner', 'Since January, our German states are one empire. Many dreamed of one language, one nation. That is called <b>nationalism</b>.'],
      ['Frau Lindner', 'Was the dream enough? Take this Extra to my grandson Paul at the Borsig locomotive works. Ask him what really pulled the states together.']], () => { set('berlinExtra'); G.give('extra'); refreshGoal(); });
  }
  function talkJan() {
    const n = (S.f.janTalk || 0) % 3; S.f.janTalk = n + 1; G.save();
    say([[['Jan', 'I am Polish. My village is in Posen, which Prussia took when Poland was divided. Now they say I am a German citizen.'],
      ['Jan', 'One nation, one language, they say. At school my little brother must speak German. Nationalism makes some people feel at home and others feel like strangers.'],
      ['Jan', 'I build boilers at Borsig. Good work, long hours. Half the men in my shift came from the farms in the east.']][n]]);
  }
  function talkGreta() {
    const n = (S.f.gretaTalk || 0) % 3; S.f.gretaTalk = n + 1; G.save();
    say([[['Greta', 'Our teacher says the Grimm brothers collected German fairy tales to show we are one people. Do you know Hansel and Gretel? I am named after her!'],
      ['Greta', 'There will be a victory parade through the Brandenburg Gate. Papa says Germany beat France, and the new empire was proclaimed in the palace at Versailles, in France itself!'],
      ['Greta', 'Italy became one country ten years ago. Papa says now we have caught up.']][n]]);
  }

  /* ---------- landmark: the Borsig locomotive works (side view) ---------- */
  function paul() {
    if (f('berlinDone')) return say([['Paul', 'Keep the map. Grandmother will want to tell you the rest.']]);
    if (f('metPaul') && G.has('extra')) return showExtra('extra');
    set('metPaul'); refreshGoal();
    G.say([{ who: 'Paul', text: 'Grandmother sent you? Welcome to Borsig! We build locomotives here. Thirty years ago Germany bought its engines from England. Now we sell ours.' },
      { who: 'Paul', text: 'Locomotives need coal and iron. The coal comes from the Ruhr, the iron from Silesia. The railways cross a dozen borders to get here.' },
      { who: 'Paul', text: 'Show me that Extra. Then tell me: what really pulled the German states together?' }], G.has('extra') ? () => showExtra('extra') : undefined);
  }
  function finish() {
    set('berlinDone'); G.take('extra'); G.give('zollmap');
    const title = 'Railways, customs and a new nation';
    const html = '<ul><li>Before 1871 there was no Germany: dozens of German states shared a language but not a government.</li><li>The <b>Zollverein</b> (1834), a customs union led by Prussia, let goods move between states without taxes. Railways and industry tied the states together.</li><li>Prussia’s army and three short wars finished the job. In 1871 the German Empire was proclaimed.</li></ul>';
    if (!S.journal.some(p => p.title === title)) S.journal.push({ title, html });
    G.note('The Zollverein customs union (1834), railways and Prussia’s wars helped unify Germany in 1871.'); G.save(); refreshGoal();
    G.say([{ who: 'Paul', text: 'Exactly. Take this map from the office: the customs union, with the railways drawn on top. Trade and iron came first; the army came last.' },
      { who: 'Davis', text: 'So the states were tied together by railways and trade before they were one country. Then war finished it.' }],
      () => G.panel('<h2>Germany on the map</h2><p>A new journal page explains how trade, railways and war unified Germany. Go back to Frau Lindner at the print shop.</p>',
        [{ text: 'Back to the street', fn: () => G.go('berlin', 'works') }, { text: 'Export my work', alt: true, fn: () => G.exportWork() }]));
  }
  function showExtra(id) {
    if (id === 'drawing') { G.say([{ who: 'Paul', text: 'An English engine! Borsig copied engines like that in the 1840s. Now we build better ones ourselves. That is how industry spread across Europe.' }]); return true; }
    if (id !== 'extra') return false;
    if (!f('metPaul')) { paul(); return true; }
    G.askOnce('Paul', 'What really pulled the German states together?', [
      { text: 'All the German people voted to unite in a free election.', why: { who: 'Paul', text: 'People tried that in 1848, and it failed. Nobody voted in 1871. Think about trade, railways and the army.' } },
      { text: 'A shared language, trade with no border taxes, railways, and then Prussia’s wars.', ok: true, fn: finish },
      { text: 'Britain and France asked the German states to unite.', why: { who: 'Paul', text: 'France fought hard to stop it! The pull came from inside: trade, railways, a shared language, and Prussia.' } }
    ]); return true;
  }
  G.scenes.borsig = G.makeSide({
    id: 'borsig', name: 'Borsig Locomotive Works · Berlin, 1871', song: 'realm4', panels: ['borsig-1.png', 'borsig-2.png'], panelW: 960, groundY: 500, davisH: 190, startX: 110, minX: 60, maxX: 1860,
    goal: goalText,
    lookAround: 'A huge hall full of smoke, sparks and noise. Half-built locomotives stand in a row.',
    paint(c) { c.fillStyle = '#5a4a44'; c.fillRect(0, 0, 1920, 540); c.fillStyle = '#7a6a5a'; c.fillRect(0, 430, 1920, 110); c.fillStyle = '#3a302a'; for (let x = 60; x < 1920; x += 240) c.fillRect(x, 60, 30, 370); },
    noUse: () => 'That doesn’t help here.',
    onEnter() { G.S.node = 'berlin'; },
    hotspots: [
      { id: 'exit', name: 'Back to the street', x: 0, y: 100, w: 100, h: 420, at: 70, look: 'The works gate, back to the street.', act: () => { G.sfx('door'); G.go('berlin', 'works'); } },
      { id: 'loco', name: 'Locomotive', x: 420, y: 200, w: 360, h: 250, at: 600, look: 'A new locomotive, almost finished. Borsig built its thousandth engine in 1858. Many will be sold to railways across Germany, Russia and beyond.',
        act: () => G.say([{ who: 'Davis', text: 'Manchester taught the world to build these. Now Berlin builds its own.' }]), use: id => id === 'drawing' ? showExtra('drawing') : false },
      { id: 'furnace', name: 'Furnace', x: 900, y: 220, w: 200, h: 230, at: 1000, look: 'A furnace roaring with Ruhr coal. Iron and coal are what make a modern state strong.',
        act: () => G.say([{ who: 'Davis', text: 'Too hot to get close. Coal and iron really are power here.' }]) },
      { id: 'paul', name: 'Paul', x: 1300, y: 300, w: 90, h: 200, at: 1250, look: 'Paul, Frau Lindner’s grandson, a young engineer with oil on his sleeves.', act: paul, use: showExtra,
        draw: c => G.sprite(c, 'spr-paul-side.png', 1345, 500, 112, 180, k => { k.scale(-1, 1); G.sidePerson(k, { skin: '#ecc6a4', hair: '#6a4a2a', top: '#4a5a6a', bottom: '#3a3a3a' }, 180, 0, {}); }) },
      { id: 'wallmap', name: 'Wall map', x: 1600, y: 150, w: 180, h: 140, at: 1650, look: 'A wall map of the German states. Prussia stretches across the north. The colored ones joined the Zollverein, the customs union.',
        act: () => G.say([{ who: 'Davis', text: f('berlinDone') ? 'Prussia, Bavaria, Saxony and the rest: now one empire.' : 'So many little states. Paul can explain what tied them together.' }]) }
    ]
  });

  /* ---------- Frau Lindner's flashback ---------- */
  const LINDNER_FB = {
    id: 'berlin', who: 'Frau Lindner', song: 'flashback', backTo: 'Berlin',
    beats: [
      { img: 'fb-lindner-1.png', band: '1806 to 1815 · After Napoleon',
        lines: ['I was born in 1806, the year Napoleon’s armies beat Prussia. Being ruled by the French made many Germans feel, for the first time, that they were one people.',
          'Writers collected German songs and fairy tales, like the Grimm brothers. After Napoleon was beaten in 1815, the kings at the <b>Congress of Vienna</b> left us 39 separate states in a loose confederation, led by Austria.'],
        asks: [{ q: 'Why didn’t they make one Germany in 1815?', a: ['The kings and princes wanted to keep their thrones. And Austria and Prussia each wanted to be the leader.'] },
          { q: 'What made people feel German?', a: ['The same language, the same songs and stories, and a shared enemy. That feeling is nationalism.'] }] },
      { img: 'fb-lindner-2.png', band: '1834 to 1840s · Customs union and railways',
        lines: ['Every border had a customs post, and every state charged its own taxes on goods. In 1834 Prussia led most states into a customs union, the <b>Zollverein</b>. Goods could move freely. Austria stayed outside.',
          'Then came the railways, from 1835. Coal from the Ruhr, iron from Silesia, trains from Borsig. Trade tied the states together before any king did.'],
        asks: [{ q: 'Why does a customs union matter?', a: ['Because merchants and factories began to think of all the member states as one market. And they looked to Prussia, which led it.'] },
          { q: 'Why did Austria stay out?', a: ['Austria ruled many peoples who were not German, like Hungarians and Czechs. It did not want to tie itself to a German market led by Prussia.'] }] },
      { img: 'fb-lindner-3.png', band: '1848 to 1849 · The revolution',
        lines: ['In March 1848 we built barricades in these very streets. I set type for pamphlets all night, and my daughter gave them out. We wanted a free, united Germany with a constitution.',
          'A parliament met in Frankfurt and wrote one. In 1849 it offered the crown of all Germany to the king of Prussia. He refused a crown from the people. The soldiers came back, and many of my friends fled to America.'],
        asks: [{ q: 'Why did the king say no?', a: ['He believed a crown came from God and from other princes, not from an elected parliament. He called it “a crown from the gutter.”'] },
          { q: 'Did the revolution change anything?', a: ['Germany did not unite in 1848. But Germans now knew that many people wanted one nation. Someone would use that.'] }] },
      { img: 'fb-lindner-4.png', band: '1862 to 1870 · Bismarck’s three wars',
        lines: ['In 1862 the king chose <b>Otto von Bismarck</b> to lead Prussia. He said the great questions would be decided not by speeches and votes, but by “iron and blood.”',
          'Then came three short wars: against Denmark in 1864, against Austria in 1866, against France in 1870. Each war pulled more German states behind Prussia. Bismarck did whatever worked. People call that <b>Realpolitik</b>.'],
        asks: [{ q: 'Why fight Austria, another German state?', a: ['To push Austria out of German affairs, so that Prussia alone would lead. After 1866 Austria was left outside.'] },
          { q: 'Why fight France?', a: ['Bismarck knew a war with France would make the southern German states, like Bavaria, join Prussia against a common enemy. It worked.'] }] },
      { img: 'fb-lindner-5.png', band: '18 January 1871 · The empire',
        lines: ['On 18 January 1871, in the Hall of Mirrors at Versailles, outside Paris, the princes proclaimed King Wilhelm of Prussia the <b>German Emperor</b>, the Kaiser. Berlin became the capital.',
          'We got our one Germany. But it was made by the king and the army, from above, not by us in 1848. Poles, Danes and the people of Alsace were pulled in whether they wanted it or not. And soon this new empire will want colonies of its own.',
          ['Davis', 'Who pays for an empire?'],
          'We won three wars. I printed the names of our dead soldiers.',
          'Emil was on the list. He was nineteen. The winners pay, too.'],
        asks: [{ q: 'Is that good or bad?', a: ['Both. Germans have one country, one market and great industry. But a nation made by war likes its army very much. Keep your eyes open.'] },
          { q: 'What do you mean, colonies?', a: ['Other empires have colonies in Africa and Asia. Some men here want colonies, too.', 'Take your map, Davis. The road south leads to Port Said and the canal.'] }] }
    ],
    recap: {
      title: 'Nationalism and the unification of Germany (Unit 4.2)',
      ideas: [
        '<b>Nationalism</b> is the belief that people who share a language, culture and history should have their own nation. Fighting Napoleon helped it grow in the German lands.',
        'After 1815 there were 39 German states in a loose confederation led by Austria.',
        'The <b>Zollverein</b> (1834), a customs union led by Prussia, and the railways tied the German states together through trade and industry.',
        'The revolution of 1848 tried to unite Germany from below, with a parliament. It failed.',
        '<b>Otto von Bismarck</b> used <b>Realpolitik</b> and three wars (1864, 1866, 1870–71) to unite Germany under Prussia. The <b>German Empire</b> was proclaimed in 1871, ten years after Italy was unified.',
        'In 1884 and 1885, European leaders met in Berlin and made rules to divide Africa. No African leaders were invited.',
        '<b>Who paid?</b> Soldiers paid with their lives. Poles, Danes and the people of Alsace had no choice.'
      ],
      timeline: [['1815', 'Congress of Vienna: 39 German states'], ['1834', 'Zollverein customs union'], ['1848', 'Revolution and Frankfurt Parliament'], ['1862', 'Bismarck leads Prussia'], ['1866', 'Prussia defeats Austria'], ['1871', 'German Empire proclaimed']],
      terms: [['Nationalism', 'the belief that a people who share a language and culture should have their own nation'], ['Unification', 'joining separate states into one country'],
        ['Zollverein', 'the German customs union of 1834, led by Prussia'], ['Realpolitik', 'politics based on power and practical goals, not ideals'],
        ['Kaiser', 'the German word for emperor'], ['Confederation', 'a loose union of independent states']]
    },
    check: [
      { q: 'What is nationalism?', opts: ['Loyalty to one king above all', 'The belief that people who share a language and culture should have their own nation', 'A plan to share colonies fairly'], ok: 1,
        why: 'Nationalism is the belief that a people with a shared language, culture and history should have their own nation.' },
      { q: 'What was the Zollverein?', opts: ['A customs union that let goods move freely between German states', 'The German army', 'A railway company in Berlin'], ok: 0,
        why: 'The Zollverein (1834) removed customs taxes between member states. Prussia led it; Austria stayed out.' },
      { q: 'What happened to the revolution of 1848 in Germany?', opts: ['It united Germany at once', 'It made Austria the leader of Germany', 'It failed: the king of Prussia refused the crown offered by the parliament'], ok: 2,
        why: 'The Frankfurt Parliament offered the crown in 1849. The king refused a crown from the people, and the revolution was put down.' },
      { q: 'How did Bismarck unite Germany?', opts: ['Through Realpolitik and three short wars', 'By holding a free vote in every state', 'By asking Britain for help'], ok: 0,
        why: 'Bismarck used “iron and blood”: wars with Denmark, Austria and France pulled the German states behind Prussia.' },
      { q: 'Who was left out of, or pulled unwillingly into, the new Germany?', opts: ['Nobody: everyone agreed', 'Austria’s Germans were left out; Poles, Danes and people in Alsace were pulled in', 'Only the people of Berlin'], ok: 1,
        why: 'Austria stayed outside. Minorities like Poles, Danes and the people of Alsace were made part of Germany without being asked.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> Nationalism and the unification of Germany<br>🗺️ <b>Item:</b> Customs union map (word: <b>unification</b>). The road to Port Said is open on the world map.</p>'
  };
  G.LINDNER_FB = LINDNER_FB;
  function startFlashback() {
    set('berlinFbPending');
    G.flashback(LINDNER_FB, () => {
      delete S.f.berlinFbPending; set('berlinFbDone');
      if (!S.journal.some(p => p.title === 'Nationalism and the unification of Germany')) S.journal.push({ title: 'Nationalism and the unification of Germany', html: '<ul>' + LINDNER_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      refreshGoal();
      G.placeEnd('berlin');
    });
  }
  G.teacherFlashbackBerlin = () => { G.go('berlin', 'west'); G.closePanel(); startFlashback(); };

  /* ---------- world map: Berlin is now a real stop ---------- */
  const W = G.WORLD.nodes;
  Object.assign(W.berlin, { name: 'Berlin, Germany · 1871', big: true, open: () => f('manDone'), done: () => f('berlinFbDone'), enter: () => G.go('berlin', 'west'),
    lockText: 'Finish Manchester to open the road to Berlin.' });

  /* ---------- hints and the guide arrow ---------- */
  const HINTS = {
    lindner: ['Someone is selling newspapers on the avenue.', 'Frau Lindner stands below her print shop, on the left side of the avenue.', 'Walk to Frau Lindner and tap her. She will give you the Extra edition.'],
    paul: ['Frau Lindner’s grandson works where they build locomotives.', 'The Borsig works is at the top right. Its gate is up the little lane.', 'Walk through the works gate, then go right to Paul.'],
    show: ['Paul wants to see the newspaper.', 'Paul is in the middle of the works hall, past the furnace.', 'Select the Extra edition in your satchel and tap Paul. Choose trade, railways and wars.'],
    back: ['Frau Lindner will want to hear what Paul said.', 'Go back out of the works gate and along the avenue to the print shop.', 'Walk to Frau Lindner and talk to her. She will tell you her story.'],
    done: ['Your journal has a new page.', 'The exit is at the left end of the avenue, past the Brandenburg Gate.', 'Walk off the left edge of the avenue, then pick Port Said on the world map.']
  };
  const prevGuide = G.guideTarget;
  G.guideTarget = function () {
    const k = step();
    if (G.sceneName === 'berlin') return { lindner: { x: 16 * T + 20, y: 16 * T + 20, label: 'Frau Lindner' }, back: { x: 16 * T + 20, y: 16 * T + 20, label: 'Frau Lindner' },
      done: { x: 30, y: 15 * T + 20, label: 'World map' } }[k] || { x: 37 * T, y: 11 * T + 20, label: 'Borsig works' };
    if (G.sceneName === 'borsig') return { paul: { x: 1345, y: 330, label: 'Paul' }, show: { x: 1345, y: 330, label: 'Paul' } }[k] || { x: 65, y: 300, label: 'Back to the street' };
    return prevGuide && prevGuide();
  };
  const prevHint = G.hint;
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    if (G.sceneName !== 'berlin' && G.sceneName !== 'borsig') return prevHint();
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + HINTS[step()][level]]]);
  };

  // code-drawn faces until the ChatGPT portraits arrive
  const facePal = { 'Frau Lindner': [{ skin: '#ecc6a4', hair: '#d8d4cc', top: '#3a3a4a', bottom: '#3a3a4a' }, { scarf: '#7a2a2a' }],
    Jan: [{ skin: '#e4b896', hair: '#8a6a3a', top: '#5a6a7a', bottom: '#3a3a3a' }, {}], Greta: [{ skin: '#f0cfae', hair: '#c89a4a', top: '#7a3a5a', bottom: '#4a3a4a' }, {}],
    Paul: [{ skin: '#ecc6a4', hair: '#6a4a2a', top: '#4a5a6a', bottom: '#3a3a3a' }, {}] };
  const drawFace = G.drawFace;
  G.drawFace = function (k, who) {
    drawFace(k, who);
    if (!facePal[who] || G.img(G.FACES[who])) return;
    k.save(); k.translate(48, 190); G.sidePerson(k, facePal[who][0], 190, 0, facePal[who][1]); k.restore();
  };
  // teacher menu
  const prevMenu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => {
      G.panel = panel;
      const i = btns.findIndex(b => b.text === 'Tea garden');
      const add = [{ text: 'Berlin street', alt: true, fn: () => { S.f.manDone = 1; G.go('berlin'); } }, { text: 'Borsig works', alt: true, fn: () => { S.f.manDone = 1; G.go('borsig'); } },
        { text: 'Lindner flashback', alt: true, fn: () => G.teacherFlashbackBerlin() }];
      if (i >= 0) btns.splice(i, 0, ...add); else btns.push(...add);
      panel(html, btns);
    };
    try { prevMenu(); } finally { G.panel = panel; }
  };
})();


;