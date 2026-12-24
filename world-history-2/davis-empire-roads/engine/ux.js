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
    if (G.flashbackId && /^england-/.test(G.flashbackId() || '')) G.flashbackLeave();
    G.closePanel(); G.hideTag && G.hideTag();
    ex.act();
  }
  leaveBtn.onclick = e => { e.stopPropagation(); leave(); };
  lessonBtn.onclick = e => { e.stopPropagation(); leave(); };
  setInterval(() => {
    leaveBtn.style.display = exitOf() ? '' : 'none';
    lessonBtn.classList.toggle('hidden', !(G.flashbackId && /^england-/.test(G.flashbackId() || '') && exitOf()));
    if (G.tr && !leaveBtn.dataset.tr) { leaveBtn.dataset.tr = 1; leaveBtn.lastChild.textContent = G.tr('Leave'); leaveBtn.title = G.tr('Leave this place'); lessonBtn.textContent = '⬅ ' + G.tr('Leave the room'); }
  }, 250);

  /* ---------- Map: warp out of any place to the world map and choose where to go next (Gabriel, 21 Dec) ---------- */
  const MAPICON = '<span class="command-graphic" aria-hidden="true"><svg class="command-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3Z" fill="currentColor" fill-opacity=".12"/><path d="M12 5v19M20 8v19"/><circle cx="24" cy="13" r="2.2"/></svg></span>';
  const mapBtn = document.createElement('button'); mapBtn.id = 'bMap'; mapBtn.className = 'bb'; mapBtn.title = 'Warp to the world map';
  mapBtn.innerHTML = MAPICON + 'Map';
  bar.insertBefore(mapBtn, $('bHint'));
  const placeOfScene = name => G.PLACES && Object.keys(G.PLACES).find(p => G.PLACES[p].scenes.includes(name));
  const go0 = G.go;
  G.go = function (name, arg) { if (name === 'world' && G.S && !G.S.f.mapOpen) { G.S.f.mapOpen = 1; G.save(); } return go0.apply(this, arguments); };
  const canWarp = () => G.sceneName !== 'world' && !(G.csOpen && G.csOpen()) && (placeOfScene(G.sceneName) || (G.sceneName === 'hub' && G.S.f.mapOpen));
  G.warpToMap = function () {
    if (G.csOpen && G.csOpen()) return;
    const p = placeOfScene(G.sceneName);
    if (G.flashbackId && G.flashbackId() && /^england-/.test(G.flashbackId())) G.flashbackLeave();
    G.closePanel(); G.hideTag && G.hideTag();
    G.S.node = p ? G.PLACES[p].node : G.sceneName === 'hub' ? 'alex' : G.S.node; G.save();
    G.go('world');
  };
  mapBtn.onclick = e => { e.stopPropagation(); if (!G.busy() || (G.flashbackId && /^england-/.test(G.flashbackId() || ''))) G.warpToMap(); };
  setInterval(() => {
    mapBtn.style.display = canWarp() ? '' : 'none';
    if (G.tr && !mapBtn.dataset.tr) { mapBtn.dataset.tr = 1; mapBtn.lastChild.textContent = G.tr('Map'); mapBtn.title = G.tr('Warp to the world map'); }
  }, 250);
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  [['Map', 'Mapa', 'نقشه'], ['Warp to the world map', 'Viajar al mapa del mundo', 'رفتن به نقشهٔ جهان']]
    .forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
