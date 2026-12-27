/* Shared controls and student work. Lesson-specific routes and text live in content/. */
(function () {
  const G = window.G, $ = G.$;
  const plain = html => { const el = document.createElement('div'); el.innerHTML = html || ''; return el.textContent.trim(); };
  const escape = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  G.touchKeys = {};
  if (G.S.touch == null) G.S.touch = matchMedia('(pointer: coarse)').matches;
  G.applySettings = function () {
    document.body.classList.toggle('large-text', !!G.S.largeText);
    document.body.classList.toggle('touch-enabled', !!G.S.touch);
  };
  G.applySettings();

  const controls = document.createElement('div'); controls.id = 'touchControls';
  controls.setAttribute('aria-label', 'Movement controls');
  controls.innerHTML = '<div class="dpad"><button data-key="ArrowUp" aria-label="Walk up">▲</button><button data-key="ArrowLeft" aria-label="Walk left">◀</button><button data-key="ArrowDown" aria-label="Walk down">▼</button><button data-key="ArrowRight" aria-label="Walk right">▶</button></div><button class="touchTalk" data-key="e" aria-label="Talk or enter">Talk / Enter</button>';
  $('stage').appendChild(controls);
  const pointers = new Map();
  controls.querySelectorAll('button').forEach(button => {
    const key = button.dataset.key;
    button.addEventListener('pointerdown', e => {
      e.stopPropagation(); G.wakeAudio();
      if (key === 'e') return;
      e.preventDefault();
      if (G.busy()) return;
      button.setPointerCapture(e.pointerId); pointers.set(e.pointerId, key); G.touchKeys[key] = true;
      if (G.scene && G.scene.key) G.scene.key(key);
    });
    button.addEventListener('click', e => {
      e.preventDefault();e.stopPropagation();
      if(key === 'e' && !G.busy() && G.scene && G.scene.key)G.scene.key(key);
    });
    const release = e => { const key = pointers.get(e.pointerId); pointers.delete(e.pointerId); if (![...pointers.values()].includes(key)) delete G.touchKeys[key]; };
    button.addEventListener('pointerup', release); button.addEventListener('pointercancel', release); button.addEventListener('lostpointercapture', release);
  });
  const clear = () => { pointers.clear(); G.touchKeys = {}; G.keys = {}; };
  addEventListener('blur', clear); document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  const updateControls = () => {
    const on = !G.busy() && (!!(G.scene && G.scene.davis) || G.sceneName === 'world');
    controls.classList.toggle('hidden', !on);
  };
  G.updateControls = updateControls;

  let speechRequest = 0, cancelVoiceWait = null;
  G.stopSpeech = () => {
    speechRequest++;
    if (cancelVoiceWait) cancelVoiceWait();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  };
  G.readAloud = function (text) {
    G.stopSpeech();
    const unavailable = () => G.toast('No voice for this language is available on this device. You can keep reading the text.');
    if (!('speechSynthesis' in window)) { unavailable(); return; }
    const request = speechRequest, lang = document.documentElement.lang || 'en';
    const family = code => code.toLowerCase().split(/[-_]/)[0];
    const matches = voice => family(voice.lang) === family(lang) || (family(lang) === 'fa' && family(voice.lang) === 'prs');
    function speak() {
      if (request !== speechRequest) return;
      const voices = speechSynthesis.getVoices().filter(matches);
      voices.sort((a,b) => rank(b)-rank(a));
      function rank(v) { return (v.lang.toLowerCase() === lang.toLowerCase() ? 4 : 0) + (/^(fa|prs)[-_]af$/i.test(v.lang) && family(lang) === 'fa' ? 8 : 0) + (v.default ? 2 : 0) + (v.localService ? 1 : 0); }
      if (!voices.length) { unavailable(); return; }
      const u = new SpeechSynthesisUtterance(plain(text)); u.voice = voices[0]; u.lang = voices[0].lang; u.rate = .9;
      u.onerror = e => { if (request === speechRequest && !['canceled','interrupted'].includes(e.error)) unavailable(); };
      speechSynthesis.speak(u);
    }
    if (speechSynthesis.getVoices().length) { speak(); return; }
    const changed = () => { if (!speechSynthesis.getVoices().length) return; cleanup(); speak(); };
    const timer = setTimeout(() => { cleanup(); speak(); }, 1200);
    function cleanup() { clearTimeout(timer); speechSynthesis.removeEventListener('voiceschanged', changed); cancelVoiceWait = null; }
    cancelVoiceWait = cleanup;
    speechSynthesis.addEventListener('voiceschanged', changed);
  };
  addEventListener('pagehide', G.stopSpeech);

  function speaker(host, source) {
    const b = document.createElement('button'); b.className = 'speaker'; b.textContent = '🔊 Read'; b.setAttribute('aria-label', 'Read this text aloud');
    b.onclick = e => { e.stopPropagation(); if (e.detail) b.blur(); G.readAloud(source()); }; host.appendChild(b); // after a mouse click, Enter goes on with the talk
  }
  const choicesIn = id => [...$(id).querySelectorAll('.choice')].map(b => '. ' + b.textContent).join('');
  speaker($('talkbody'), () => $('talkname').textContent + '. ' + $('talktext').innerHTML + choicesIn('talkchoices'));
  const speechWatch = new MutationObserver(() => {
    G.stopSpeech();
    const box = $('fbbox'); if (box && !box.querySelector('.speaker')) speaker(box, () => $('fbname').textContent + '. ' + $('fbtext').innerHTML + choicesIn('fbchoices'));
    const card = $('fbcard'); if (card && !card.querySelector('.speaker')) speaker(card.querySelector('.card'), () => card.querySelector('.card').innerText.replace('🔊 Read',''));
  });
  speechWatch.observe($('flash'), {childList:true, subtree:true});
  new MutationObserver(G.stopSpeech).observe($('talktext'), {childList:true});

  G.exportText = function (pending) {
    const r = G.S.lastCheck, checks = Object.values(G.S.checks || {});
    const rows = ['Davis · Unit 4: Industry, Nations and Empires', ''];
    if (checks.length) checks.forEach(k => rows.push(k.title + ' · quick check: best ' + k.firstTry + '/' + k.total + ' correct on the first try; all questions corrected to complete.'));
    else rows.push('Quick check: ' + (r ? r.firstTry + '/' + r.total + ' correct on the first try; all questions corrected to complete.' : 'Not completed yet.'),
      'Best first-try score: ' + (G.S.fbBest == null ? 'Not completed yet.' : G.S.fbBest + '/' + (r ? r.total : 5)));
    rows.push('', 'Questions I asked Davis to ask:');
    rows.push(...(G.S.questions || []).map(x => '• ' + x.q));
    if (!(G.S.questions || []).length) rows.push('None recorded yet.');
    rows.push('', 'Words of the era:');
    G.S.words.forEach(id => { const it = G.ITEMS[id]; if (it) rows.push(it.word + ': ' + it.def); });
    rows.push('', 'Journal:');
    G.S.journal.forEach(p => rows.push(p.title, plain(G.tr(p.html).replace(/<\/li>/g,'</li>\n')))); // translate before tags are stripped
    if (pending && !G.S.journal.some(p => pending.recap.title.startsWith(p.title))) rows.push(pending.recap.title, ...pending.recap.ideas.map(t => plain(G.tr(t))));
    rows.push('', 'Notes:', ...G.S.notes.map(plain));
    return rows.join('\n');
  };
  G.exportWork = function (pending) {
    const text = G.exportText(pending);
    G.panel('<h2>Export my work</h2><p>Copy this record into your Canvas submission, or download it as a text file.</p><textarea id="workText" aria-label="Student work record" readonly>' + escape(text) + '</textarea><p id="copyStatus" role="status"></p>', [
      {text:'Copy', keep:true, fn: async () => {
        const area = $('workText'); area.select(); area.focus();
        try { await navigator.clipboard.writeText(text); $('copyStatus').textContent = 'Copied. Paste it into your assignment.'; }
        catch (_) { $('copyStatus').textContent = 'Text selected. Press Ctrl+C (or Command+C) to copy.'; }
      }},
      {text:'Download .txt', keep:true, fn: () => { const url = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'})); const a = document.createElement('a'); a.href = url; a.download = 'davis-unit4-work.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }},
      {text:'Close'}
    ]);
  };
  // Keep the export above the flashback when opened on the completion card.
  $('panel').style.zIndex = 20;

  let itemTimer;
  // a card never covers the yellow mark of the next goal: it moves to the other side
  const sideOf = el => { const pins = G.scene && G.scene.goalPins ? G.scene.goalPins() : []; if (!pins.length) return; el.classList.toggle('left', pins.some(p => p.x > 500 && p.y > 240) && !pins.some(p => p.x < 460 && p.y > 240)); };
  const itemCard = document.createElement('div'); itemCard.id = 'itemCard'; itemCard.className = 'hidden'; itemCard.setAttribute('role','status'); $('stage').appendChild(itemCard);
  const give = G.give;
  G.give = function (id, quiet) {
    const fresh = !G.has(id); give(id, quiet || !G.phone); // the card says it all: no second message on top
    if (!fresh || quiet) return;
    const it = G.ITEMS[id]; if (!it) return;
    itemCard.innerHTML = '<div class="pickup-icon">' + G.itemIcon(id, 32) + '</div><div><b>' + escape(it.name) + '</b><br>' + (it.word ? '<strong>' + escape(it.word) + '</strong> · ' + escape(it.def) : escape(it.look)) + '</div><button aria-label="Dismiss item card">×</button>';
    // the card waits until the person has finished talking
    // and steps aside when the next talk starts; it is dropped if the item has been handed over by then
    let left = Math.max(6500, 2500 + 330 * itemCard.textContent.split(/\s+/).length);
    const show = () => {
      if (G.phone) { itemCard.classList.remove('hidden'); itemTimer = setTimeout(() => itemCard.classList.add('hidden'), left); return; }
      const wait = G.busy() || !!G.scene?.isQuiet?.(); itemCard.classList.toggle('hidden', wait || left <= 0 || !G.has(id)); sideOf(itemCard);
      if (left > 0 && (wait || G.has(id))) { if (!wait) left -= 120; itemTimer = setTimeout(show, 120); }
    };
    clearTimeout(itemTimer); if (G.phone) show(); else { itemCard.classList.add('hidden'); itemTimer = setTimeout(show, 30); }
    itemCard.querySelector('button').onclick = () => { clearTimeout(itemTimer); itemCard.classList.add('hidden'); };
  };

  // Davis hands something over: which word of the era goes with it? A small card, never in the way, one coin, once for each item.
  const named = document.createElement('div'); named.id = 'wordAsk'; named.className = 'hidden'; $('stage').appendChild(named);
  let namedTimer; const take = G.take;
  G.take = function (id) {
    const had = G.has(id), it = G.ITEMS[id]; take(id);
    G.S.named = G.S.named || {};
    if (!had || !it || !it.word || it.food || G.phone || G.S.named[id] || navigator.webdriver && !window.__word) return;
    const known = G.S.words.filter(w => w !== id && G.ITEMS[w] && G.ITEMS[w].word !== it.word), all = known.concat(Object.keys(G.ITEMS).filter(w => G.ITEMS[w].word && G.ITEMS[w].word !== it.word && !known.includes(w)));
    const three = [id, ...all.slice(0, Math.max(2, Math.min(5, known.length))).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
    named.innerHTML = '<div class="pickup-icon">' + G.itemIcon(id, 32) + '</div><div class="ask"><b>' + escape(it.name) + '</b><br><span>Which word goes with it?</span><div class="words"></div></div><button class="shut" aria-label="Dismiss item card">×</button>';
    let left = 14000, first = true, free = 0, seen = 0;
    const close = () => { clearTimeout(namedTimer); named.classList.add('hidden'); };
    three.forEach((w, i) => { const b = document.createElement('button'); b.className = 'word'; b.dataset.n = i + 1; b.textContent = (i + 1) + '. ' + G.ITEMS[w].word; named.querySelector('.words').appendChild(b);
      b.onclick = e => { e.stopPropagation(); b.blur(); if (performance.now() - seen < 700) return; /* a walking click that landed here */ const say = named.querySelector('span');
        if (w !== id) { first = false; G.sfx('no'); b.disabled = true; say.innerHTML = '<b>' + escape(G.ITEMS[w].word) + '</b>: ' + escape(G.ITEMS[w].def); left = Math.max(left, 12000); return; }
        G.S.named[id] = 1; G.sfx('right'); if (first) G.addCoins(1); G.save(); named.querySelectorAll('.word').forEach(x => { if (x !== b) x.remove(); else { x.disabled = true; x.classList.add('yes'); } }); say.textContent = it.def; left = 6000; }; });
    named.querySelector('.shut').onclick = e => { e.stopPropagation(); close(); };
    const show = () => {
      const wait = G.busy() || !!G.scene?.isQuiet?.() || !itemCard.classList.contains('hidden');
      const shut = named.classList.contains('hidden'), talk = G.busy();
      // it belongs to the moment of the hand-over: later it only gets in the way
      if (left <= 0 || G.flashbackId && G.flashbackId() || shut && free && talk || shut && free > 14000) return close();
      if (!talk) free += 150;
      if (shut && !wait) seen = performance.now();
      named.classList.toggle('hidden', wait); sideOf(named); if (!wait) left -= 150; namedTimer = setTimeout(show, 150);
    };
    clearTimeout(namedTimer); named.classList.add('hidden'); namedTimer = setTimeout(show, 1200);
  };

  G.drawGuide = function (c, cx, cy) {
    if (G.busy() || !G.guideTarget) return;
    const target = G.guideTarget(); if (!target) return;
    const z = G.Z || 1, x = (target.x - cx) * z, y = (target.y - cy) * z;
    const onscreen = x > 55 && x < 905 && y > 65 && y < 470;
    const px = Math.max(48, Math.min(912, x)), py = Math.max(70, Math.min(470, y));
    c.save(); c.translate(px, py - (onscreen ? 48 : 0));
    c.fillStyle = '#ffd94a'; c.strokeStyle = '#352414'; c.lineWidth = 3;
    if (onscreen) { c.translate(0, Math.sin(G.t * 3) * 3); c.beginPath(); c.moveTo(-9,-7); c.lineTo(9,-7); c.lineTo(0,7); c.closePath(); c.fill(); c.stroke(); }
    else { c.rotate(Math.atan2(y - py, x - px)); c.beginPath(); c.moveTo(12,0); c.lineTo(-8,-9); c.lineTo(-8,9); c.closePath(); c.fill(); c.stroke(); }
    c.restore(); c.save(); c.font = 'bold 13px system-ui'; c.textAlign = px > 820 ? 'right' : px < 140 ? 'left' : 'center'; c.strokeStyle = '#21170f'; c.lineWidth = 4; c.fillStyle = '#fff6d5';
    c.strokeText(target.label, px, py - (onscreen ? 65 : 19)); c.fillText(target.label, px, py - (onscreen ? 65 : 19)); c.restore();
  };
  // Save a current walking position on refresh, without saving transient combat state.
  function checkpoint() { if (G.scene && !G.titleLive && G.scene.davis) { const d = G.scene.davis; G.S.pos[G.scene.def.id] = d.y == null ? [Math.round(d.x)] : [Math.round(d.x),Math.round(d.y),d.dir]; G.save(); } }
  addEventListener('pagehide', checkpoint); setInterval(checkpoint, 5000);
})();
