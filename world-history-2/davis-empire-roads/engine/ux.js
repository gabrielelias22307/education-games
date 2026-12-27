/* Davis Unit 4 · student-facing UI tidy-up (Claude, 2026-12-19)
   - Menu: teacher-only controls (jump buttons, flashback shortcuts, slot names, events) fold into one closed "Teacher tools" box.
   - Phone held upright: a "turn your device sideways" card, because the 960x600 stage is too small to read in portrait. */
(function () {
  const G = window.G, $ = G.$;

  /* ---------- menu: fold teacher controls ---------- */
  const menu = G.menu;
  G.menu = function () {
    menu();
    const card = document.querySelector('#panel .card'), btns = card && card.querySelector('.btns'); if (!btns) return;
    // every .alt button is a teacher jump, except the ones marked .student (Start over)
    const jumps = [...btns.querySelectorAll('.btn.alt:not(.student)')], tools = [...btns.querySelectorAll('.btn.teacher')];
    const extras = [...card.querySelectorAll('.teacher-only')];
    if (!jumps.length && !tools.length && !extras.length) return;
    const box = document.createElement('details'); box.className = 'teacherbox';
    if (G.S.teacherOpen) box.open = true;
    box.ontoggle = () => { G.S.teacherOpen = box.open; G.save(); };
    box.innerHTML = `<summary>${G.tr('Teacher tools')}</summary><h3>${G.tr('Jump to a part')}</h3><div class="evbtns jumps"></div>`;
    const row = box.querySelector('.jumps');
    jumps.forEach(b => row.appendChild(b));
    if (tools.length) { const t = document.createElement('div'); t.className = 'evbtns'; tools.forEach(b => { b.classList.add('alt'); t.appendChild(b); }); box.appendChild(t); }
    extras.forEach(x => box.appendChild(x));
    card.insertBefore(box, btns);
  };

  /* ---------- phone held upright ---------- */
  // built after i18n.js has loaded, so the line is translated
  window.addEventListener('DOMContentLoaded', () => {
    const turn = document.createElement('div'); turn.id = 'turnDevice'; turn.setAttribute('role', 'status');
    turn.innerHTML = `<div class="turn-icon" aria-hidden="true">📱 ↻</div><p>${G.tr('Turn your device sideways to play.')}</p>`;
    if (document.body.classList.contains('rtl-text')) turn.dir = 'rtl';
    document.body.appendChild(turn);
  });

  /* ---------- Leave: Davis can walk out of any side scene at any time (Gabriel, 20 Dec) ---------- */
  const DOOR = '<span class="command-graphic" aria-hidden="true"><svg class="command-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M13 4h13v24H13" fill="currentColor" fill-opacity=".12"/><path d="M13 4 6 7v19l7 2Z"/><path d="M10 16h1M19 16H3m4-4-4 4 4 4"/></svg></span>';
  const leaveBtn = document.createElement('button'); leaveBtn.id = 'bLeave'; leaveBtn.className = 'bb'; leaveBtn.title = 'Leave this place';
  leaveBtn.innerHTML = DOOR + 'Leave';
  const bar = $('bar'); bar.insertBefore(leaveBtn, $('bHint'));
  const lessonBtn = document.createElement('button'); lessonBtn.id = 'leaveLesson'; lessonBtn.className = 'btn alt hidden'; lessonBtn.type = 'button';
  lessonBtn.textContent = '⬅ Leave the room'; $('stage').appendChild(lessonBtn);
  const isSide = () => !!(G.scene && G.scene.totalW && G.scene.def && G.scene.def.hotspots);
  const exitOf = () => isSide() && G.scene.def.hotspots.find(h => h.id === 'exit' && (!h.hidden || !h.hidden()));
  function leave() {
    if (G.csOpen && G.csOpen()) return;
    const ex = exitOf(); if (!ex || !ex.act) return;
    G.finishTalk();
    if (G.flashbackId && G.flashbackId()) leaveStory();
    G.closePanel(); G.hideTag && G.hideTag();
    if (isSide()) ex.act();
  }
  leaveBtn.onclick = e => { e.stopPropagation(); leaveBtn.blur(); leave(); };
  lessonBtn.onclick = e => { e.stopPropagation(); lessonBtn.blur(); if (isSide()) leave(); else leaveStory(); }; // blur: the next Enter must go on with a story, not press Leave again
  lessonBtn.style.left = 'auto'; lessonBtn.style.right = '10px'; lessonBtn.style.top = '44px'; // clear of the language buttons

  /* ---------- Leave a storyteller's flashback too (Gabriel, 26 Dec): the story waits where it stopped.
     Talk to the storyteller again to go on. S.fbPaused = { scene, who } while a story is waiting. ---------- */
  const PEND = { delhi: ['flashbackPending', 'Sushila'], manchester: ['manFbPending', 'Martha'], teahills: ['teaFbPending', 'Mira'],
    goldcoast: ['gcFbPending', 'Nana Ama'], congo: ['congoFbPending', 'Mama Nsimba'], berlin: ['berlinFbPending', 'Frau Lindner'] };
  const lang = (en, i) => ((window.DAVIS_TEXT || {})[en] || {})[i] || en;
  const waitText = who => 'Talk to ' + who + ' to finish the story.';
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  Object.values(PEND).forEach(([, who]) => { const en = waitText(who); window.DAVIS_TEXT[en] = { en, es: 'Habla con ' + lang(who, 'es') + ' para terminar la historia.', fa: 'برای تمام کردن داستان با ' + lang(who, 'fa') + ' گپ بزن.' }; });
  const waiting = name => PEND[name] && G.S.fbPaused === name && G.S.f[PEND[name][0]];
  function leaveStory() {
    const id = G.flashbackId && G.flashbackId(); if (!id) return;
    if (/^england-/.test(id) || !PEND[G.sceneName]) { G.flashbackLeave(); return; }
    const progress = G.S.fbProgress; G.flashbackLeave();
    G.S.fbProgress = progress; G.S.fbPaused = G.sceneName; G.save();
    G.setGoal(G.scene.def.goal ? G.scene.def.goal() : '');
  }
  Object.keys(PEND).forEach(name => {
    const [flag, who] = PEND[name], def = G.scenes[name] && G.scenes[name].def; if (!def) return;
    const enter = def.onEnter, goal = def.goal, teller = def.npcs.find(n => n.name === who);
    def.goal = function () { return waiting(name) ? waitText(who) : goal ? goal.apply(this, arguments) : ''; };
    def.onEnter = function () { // a waiting story does not start again by itself
      const wait = waiting(name), was = G.S.f[flag]; if (wait) G.S.f[flag] = 0;
      try { if (enter) return enter.apply(this, arguments); } finally { if (wait) { G.S.f[flag] = was; G.save(); } }
    };
    if (!teller) return;
    const talk = teller.talk, use = teller.use, mark = teller.mark;
    const resume = () => { delete G.S.fbPaused; G.save(); G.setGoal(goal ? goal() : ''); enter.call(def); };
    teller.talk = function () { return waiting(name) ? resume() : talk.apply(this, arguments); };
    if (use) teller.use = function () { if (waiting(name)) { resume(); return true; } return use.apply(this, arguments); };
    teller.mark = function () { return waiting(name) ? true : mark ? mark.apply(this, arguments) : false; };
  });
  // a hint while a story waits says the same as the goal line
  const hint = G.hint;
  G.hint = function () {
    if (waiting(G.sceneName)) return G.say([{ who: 'Davis', text: waitText(PEND[G.sceneName][1]) }]);
    return hint();
  };
  const flashback = G.flashback;
  if (flashback) G.flashback = function () { delete G.S.fbPaused; return flashback.apply(this, arguments); };
  setInterval(() => {
    leaveBtn.style.display = exitOf() ? '' : 'none';
    lessonBtn.classList.toggle('hidden', !(G.flashbackId && G.flashbackId() && !$('fbend'))); // not on the last card, which gives the reward
    if (G.tr && !leaveBtn.dataset.tr) { leaveBtn.dataset.tr = 1; leaveBtn.lastChild.textContent = G.tr('Leave'); leaveBtn.title = G.tr('Leave this place'); }
    const label = '⬅ ' + G.tr(isSide() ? 'Leave the room' : 'Leave'); if (lessonBtn.textContent !== label) lessonBtn.textContent = label;
  }, 250);

  /* ---------- Map: warp out of any place to the world map and choose where to go next (Gabriel, 21 Dec) ---------- */
  const MAPICON = '<span class="command-graphic" aria-hidden="true"><svg class="command-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3Z" fill="currentColor" fill-opacity=".12"/><path d="M12 5v19M20 8v19"/><circle cx="24" cy="13" r="2.2"/></svg></span>';
  const mapBtn = document.createElement('button'); mapBtn.id = 'bMap'; mapBtn.className = 'bb'; mapBtn.title = 'Warp to the world map';
  mapBtn.innerHTML = MAPICON + 'World'; // "Map" sounded like a map of the town (first-time student test)
  bar.insertBefore(mapBtn, $('bHint'));
  const placeOfScene = name => G.PLACES && Object.keys(G.PLACES).find(p => G.PLACES[p].scenes.includes(name)) || (G.FINALE && G.FINALE.scenes.includes(name) ? 'canton' : undefined);
  const place = p => G.PLACES[p] || G.FINALE;
  const go0 = G.go;
  G.go = function (name, arg) { if (name === 'world' && G.S && !G.S.f.mapOpen) { G.S.f.mapOpen = 1; G.save(); } if (G.S && name !== 'world') { const back = G.S.mapFrom; delete G.S.mapFrom; if (back === name && arg === 'west') return go0.call(this, name); } return go0.apply(this, arguments); }; // a look at the map costs nothing: he comes back to where he stood
  const canWarp = () => G.sceneName !== 'world' && !(G.csOpen && G.csOpen()) && (placeOfScene(G.sceneName) || (G.sceneName === 'hub' && G.S.f.mapOpen));
  G.warpToMap = function () {
    if (G.csOpen && G.csOpen()) return;
    const p = placeOfScene(G.sceneName);
    G.finishTalk(); // the map works at any time, also while someone is talking
    if (G.flashbackId && G.flashbackId()) leaveStory();
    G.closePanel(); G.hideTag && G.hideTag();
    G.S.node = p ? place(p).node : G.sceneName === 'hub' ? 'alex' : G.S.node; G.save();
    const town = p && place(p).scenes.find(n => G.scenes[n] && G.scenes[n].zooms); if (town && G.S.pos[town]) G.S.mapFrom = town;
    if (town && town === G.sceneName) G.S.mapFrom = town;
    G.go('world');
  };
  mapBtn.onclick = e => { e.stopPropagation(); mapBtn.blur(); G.warpToMap(); };
  if (!G.phone) [['bSwing', 'Space'], ['bMap', 'M'], ['bHint', 'H'], ['bNotes', 'J'], ['bMenu', 'Esc']].forEach(([id, key]) => { if ($(id)) $(id).dataset.key = key; }); // the key for each button, small in its corner
  setInterval(() => {
    mapBtn.style.display = canWarp() ? '' : 'none';
    if (G.tr && !mapBtn.dataset.tr) { mapBtn.dataset.tr = 1; mapBtn.lastChild.textContent = G.tr('World'); mapBtn.title = G.tr('Warp to the world map'); }
  }, 250);
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  [['World', 'Mundo', 'جهان'], ['Map', 'Mapa', 'نقشه'], ['Warp to the world map', 'Viajar al mapa del mundo', 'رفتن به نقشهٔ جهان']]
    .forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
