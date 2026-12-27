/* Davis Unit 4 · cut-scene player (2026-12-19).
   G.cutscene(id, done, opts) plays the still pictures listed in G.CUTSCENES[id] (content/cutscenes.js):
   a slow pan and cross-fade per still, the caption in the caption strip (translated with G.tr, Read button),
   Skip (button or Escape), Enter / Space / click for the next still.
   A still whose PNG is not in assets/ yet is drawn as a glowing terrarium stand-in, so scenes work before the art exists.
   Press P (picture slot names) to see which file each stand-in is waiting for.
   Cut-scenes are skipped automatically under browser automation (navigator.webdriver) so the existing
   Playwright tests are unaffected (index.html?nocutscenes also turns them off); set window.__forceCutscenes = true in a test to play them. */
(function () {
  const G = window.G, $ = id => document.getElementById(id);
  G.CUTSCENES = G.CUTSCENES || {};

  const box = document.createElement('div'); box.id = 'cs'; box.className = 'hidden';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cut-scene');
  box.innerHTML = `<div class="cs-layer a"></div><div class="cs-layer b"></div><div class="cs-fg"></div><div class="cs-air"></div><div class="cs-plants"></div>
    <div class="cs-slot"></div>
    <button type="button" class="cs-skip">Skip ⏭</button>
    <div class="cs-cap"><p></p><div class="cs-row"><button type="button" class="cs-read">🔊 Read</button><span class="cs-more">▶ click or press Enter</span><button type="button" class="btn cs-go hidden">Continue</button></div></div>`;
  $('stage').appendChild(box);
  const layers = [box.querySelector('.cs-layer.a'), box.querySelector('.cs-layer.b')];
  const cap = box.querySelector('.cs-cap p'), plantsEl = box.querySelector('.cs-plants'), slotEl = box.querySelector('.cs-slot');
  const goBtn = box.querySelector('.cs-go'), more = box.querySelector('.cs-more');
  const fg=box.querySelector('.cs-fg'), air=box.querySelector('.cs-air');
  let cur = null, timer = null, front = 0;
  G.csAmbience=()=>cur?.ambience || '';
  G.csQuiet=()=>!!cur?.quiet;

  G.csOpen = () => !!cur;
  const busy = G.busy; G.busy = () => busy() || !!cur;
  G.csSeen = id => !!(G.S.csSeen && G.S.csSeen[id]);
  G.csEnabled = () => window.__forceCutscenes || (!navigator.webdriver && !/[?&]nocutscenes/.test(location.search) && G.S.cutscenes !== false);

  // quiet loader for every still and plant named in G.CUTSCENES (missing files are simply stand-ins)
  G.csLoad = function () {
    const names = new Set();
    Object.values(G.CUTSCENES).forEach(d => d.shots.forEach(s => {if(s.img)names.add(s.img);if(s.fg)names.add(s.fg);}));
    (G.CS_PLANTS || []).forEach(p => names.add('terr-plant-' + p + '.png'));
    names.forEach(n => {
      if (G.imgs[n]) return;
      const im = new Image(); im.slot = n; let retried = false;
      im.onload = () => { G.imgs[n] = im; };
      im.onerror = () => { if (!retried && G.PLAY_ASSETS && G.PLAY_ASSETS[n]) { retried = true; im.src = 'assets/' + n; } };
      im.src = (G.PLAY_ASSETS && G.PLAY_ASSETS[n]) || 'assets/' + n;
    });
  };

  function standIn(el, shot) {
    el.style.backgroundImage = '';
    el.className = el.className.replace(/ ?cs-stand-\w+/g, '') + ' cs-stand cs-stand-' + (shot.mood || 'glow');
    el.innerHTML = '<div class="jar"><i></i><i></i><i></i></div>';
  }
  function showShot(shot, i) {
    const el = layers[front = 1 - front], old = layers[1 - front];
    const im = shot.img && G.img(shot.img), src = im && im.src || G.PLAY_ASSETS?.[shot.img];
    el.innerHTML = '';
    el.className = 'cs-layer ' + (front ? 'b' : 'a') + (shot.plants ? ' terrarium-base' : '');
    if (src) el.style.backgroundImage = `url("${src}")`; else standIn(el, shot);
    const pan = cur.quiet || shot.plants || (G.motionEnabled && !G.motionEnabled()) ? 'still' : (shot.pan || ['in', 'left', 'right', 'out'][i % 4]);
    void el.offsetWidth; el.classList.add('on', 'pan-' + pan);
    el.style.animationDuration = (shot.hold || 6) + 2 + 's';
    old.classList.remove('on');
    showEffects(shot,pan);
    slotEl.textContent = !src && shot.img ? 'picture coming: ' + shot.img : '';
    slotEl.classList.toggle('hidden', !G.showSlots || !!src);
    // terrarium plants: one for each finished place, the new one grows in
    plantsEl.innerHTML = '';
    const roots=G.csPlantLayout(box.clientWidth || 960,box.clientHeight || 600,!src);
    if (shot.plants) (G.CS_PLANTS || []).filter(p => G.S.f[G.PLACES[p].done] || p === shot.newPlant).forEach(p => {
      const pim = G.img('terr-plant-' + p + '.png'), d = document.createElement('div');
      d.className = 'plant p-' + p + (p === shot.newPlant ? ' grow' : '');
      d.dataset.plant=p;placePlant(d,roots[p]);
      const plantSrc=pim && pim.src || G.PLAY_ASSETS?.['terr-plant-'+p+'.png'];
      if (plantSrc) d.innerHTML = `<img src="${plantSrc}" alt="">`; else d.innerHTML = '<span class="sprout"></span>';
      plantsEl.appendChild(d);
    });
    const text = typeof shot.cap === 'function' ? shot.cap() : shot.cap;
    cap.textContent = G.tr(text || '');
    if (shot.own) { const own = document.createElement('span'); own.dataset.userText = '1'; own.dir = 'auto'; own.textContent = '“' + shot.own() + '”'; cap.append(' ', own); } // the student's own words are never translated
    cap.dataset.en = text || '';
    if (G.stopSpeech) G.stopSpeech();
    goBtn.classList.toggle('hidden', !shot.wait);
    more.classList.toggle('hidden', !!shot.wait);
    clearTimeout(timer);
    if (!shot.wait) timer = setTimeout(autoNext, (shot.hold || Math.max(4.5, (text || '').split(/\s+/).length * .38)) * 1000);
    if (G.sfx && i > 0 && !cur.quiet && shot.sound !== false) G.sfx(shot.sound || 'glass');
  }
  function showEffects(shot,pan) {
    const motion=!G.motionEnabled || G.motionEnabled();
    const src=!cur.quiet && shot.fg && (G.img(shot.fg)?.src || G.PLAY_ASSETS?.[shot.fg]);
    fg.style.backgroundImage=src ? `url("${src}")` : '';
    fg.className='cs-fg';void fg.offsetWidth;
    if(src)fg.classList.add('on',motion&&pan!=='still'?'depth-move':'depth-still');
    fg.style.animationDuration=(shot.hold || 6)+2+'s';
    const kind=motion&&!cur.quiet&&['rain','dust','mist','smoke'].includes(shot.air)?shot.air:'none';
    air.className='cs-air air-'+kind;
    air.innerHTML=kind==='none'?'':Array.from({length:kind==='rain'?22:kind==='mist'?7:12},(_,i)=>`<i style="left:${(i*37+11)%100}%;top:${(i*23)%85}%;--delay:-${i*.63}s;--duration:${kind==='rain'?1.4+i%3*.2:8+i%5}s"></i>`).join('');
    cur.ambience=cur.quiet?'':shot.ambience || '';
  }
  function placePlant(node,at) {
    node.style.left=(at.x-at.size/2)+'px';node.style.top=(at.y-at.size)+'px';node.style.width=node.style.height=at.size+'px';
  }
  addEventListener('resize', () => {
    if (!cur || !cur.shots[cur.i].plants) return;
    const shot=cur.shots[cur.i],hasBase=G.img(shot.img)?.src || G.PLAY_ASSETS?.[shot.img];
    const roots=G.csPlantLayout(box.clientWidth || 960,box.clientHeight || 600,!hasBase);
    Array.from(plantsEl.children).forEach(node=>placePlant(node,roots[node.dataset.plant]));
  });
  function autoNext() {
    if (!cur) return;
    const voice=window.speechSynthesis;
    if(voice && (voice.speaking || voice.pending)){timer=setTimeout(autoNext,250);return;}
    next();
  }
  function next() {
    if (!cur) return;
    cur.i++;
    if (cur.i >= cur.shots.length) return end();
    showShot(cur.shots[cur.i], cur.i);
  }
  function end() {
    if (!cur) return;
    clearTimeout(timer); if (G.stopSpeech) G.stopSpeech();
    const { id, done, song } = cur; cur = null;
    fg.style.backgroundImage='';fg.className='cs-fg';air.innerHTML='';air.className='cs-air air-none';
    if (WW.music) { if (song && !G.scene?.isQuiet?.()) WW.music.play(song); else WW.music.stop(); }
    G.S.csSeen = G.S.csSeen || {}; G.S.csSeen[id] = 1; G.save();
    box.classList.add('hidden'); layers.forEach(l => l.classList.remove('on'));
    if (done) done();
  }
  G.cutscene = function (id, done, opts) {
    const def = G.CUTSCENES[id];
    if (!def || cur || (!G.csEnabled() && !(opts && opts.replay))) { if (done) done(); return; }
    G.csLoad();
    G.keys = {}; G.touchKeys = {};
    if (G.closePanel) G.closePanel();
    cur = { id, done, i: 0, shots: def.shots, quiet:def.song===false || id.startsWith('quiet-') };
    box.querySelector('.cs-skip').textContent = G.tr('Skip ⏭'); goBtn.textContent = G.tr('Continue');
    box.querySelector('.cs-read').textContent = '🔊 ' + G.tr('Read'); more.textContent = '▶ ' + G.tr('click or press Enter');
    box.classList.remove('hidden');
    // sound: each scene names its start sound (content/cutscenes.js); the music box plays underneath, then the place's song comes back
    if (G.sfx) G.sfx(def.sound || 'terrarium', {quietGlass:def.song===false && def.sound==='glass'});
    if (WW.music) { cur.song = WW.music.requested !== undefined ? WW.music.requested : WW.music.playing; if (def.song === false) WW.music.stop(); else WW.music.play(def.song || 'terrarium'); }
    showShot(def.shots[0], 0);
  };
  G.cutsceneSkip = end;

  box.querySelector('.cs-skip').onclick = e => { e.stopPropagation(); end(); };
  goBtn.onclick = e => { e.stopPropagation(); next(); };
  box.querySelector('.cs-read').onclick = e => { e.stopPropagation(); if (G.readAloud) G.readAloud(cap.textContent); };
  box.addEventListener('click', () => { if (cur && !cur.shots[cur.i].wait) next(); });
  addEventListener('keydown', e => {
    if (!cur || !['Escape','Enter',' '].includes(e.key)) return;
    if (e.key!=='Escape' && (e.target?.closest?.('button,input,textarea,select,a') || e.ctrlKey || e.metaKey || e.altKey)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key === 'Escape') end();
    else if (e.key === 'Enter' || e.key === ' ') next();
  }, true);
})();
