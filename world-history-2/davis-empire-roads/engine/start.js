/* Davis Unit 4 · title screen inside the game world, and start-up (2026-12-26)
   The title is not a separate picture. It is the real classroom map (scenes.hub), seen by a closer camera before class:
   the lights are off and the projector shows the title on the whiteboard.

     loading -> title -> pan   -> play    Start, or Continue in the classroom: the projector goes off, the lights come on
                                          and the camera glides down to Davis. He can walk from the first frame.
                      -> glass -> play    Continue in any other place: the camera goes into the glowing terrarium,
                                          and the saved place opens behind the green light.

   G.view is the camera while it is not the normal one: {x, y, z} = map point in the middle of the picture, and zoom.
   null = normal play (engine/topdown.js draws as always).
   Tests (navigator.webdriver), index.html?nointro and "reduce motion" skip the camera moves, not the title.
   A test can set window.__forceIntro = true to play them. */
(function () {
  const G = window.G, $ = G.$, hub = G.scenes.hub, title = $('title');

  /* ---------- the set: everything is measured on the classroom map (1440 x 960) ---------- */
  const SHOT = { x: 650, y: 189, z: 1.85 };               // the title camera: whiteboard, projector, globe and wall map
  const SLIDE = { x: 490, y: 109, w: 320, h: 118 };       // the white part of the whiteboard
  const LENS = { x: 672, y: 78 };                         // the projector on the ceiling
  const GLASS = { x: 860, y: 538, z: 7 };                 // the terrarium on Davis's desk
  const PAN = 2.6, INTO_GLASS = 1.25, HURRY = 4;          // seconds, seconds, and how much faster the pan runs once the player moves
  const FIRST = ['map-hub-classroom.png', 'worldmap-unit4.png', 'spr-teacher.png', 'spr-teacher-explain-frames.png', 'spr-classmate.png', 'spr-terrarium.png', 'spr-davis-up.png'];

  const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const moves = () => window.__forceIntro || (!navigator.webdriver && !/[?&]nointro\b/.test(location.search) && G.motionEnabled());

  let state = 'loading', t = 0, last = 0, light = 0, lamp = 0, from = null;
  G.view = null; G.titleState = () => state;

  /* ---------- the title and menu: real buttons, pinned to the whiteboard ---------- */
  const saved = !!(G.S.f.seenTerr || G.S.f.metTeacher || G.S.inv.length || G.S.scene !== 'hub');
  title.innerHTML = `
    <div id="slide">
      <h1>Davis and the Empire Roads</h1>
      <h2>Unit 4 · Industry, Nations and Empires</h2>
      <button type="button" id="startBtn">${saved ? 'Continue ▶' : 'Start ▶'}</button>
      <div id="slideMenu">
        ${saved ? '<button type="button" id="againBtn">Start over</button>' : ''}
        <button type="button" id="howBtn">How to play</button>
        <button type="button" id="soundBtn"></button>
      </div>
    </div>
    <div id="loading" role="status">Loading pictures…</div>`;
  document.body.classList.add('on-title');
  const slide = $('slide'), startBtn = $('startBtn');
  const glow = document.createElement('div'); glow.id = 'glassGlow'; $('stage').appendChild(glow);
  const soundLabel = () => { $('soundBtn').textContent = G.tr(G.S.music ? 'Sound off' : 'Sound on'); };
  soundLabel();
  startBtn.disabled = true; G.assetsReady = false;

  startBtn.onclick = e => { e.stopPropagation(); G.startGame(); };
  $('soundBtn').onclick = e => { e.stopPropagation(); G.wakeAudio(); WW.music.toggle(); soundLabel(); };
  G.howToPlay = () => {
    G.panel(`<h2>How to play</h2><ul>
      <li><b>Click the yellow ! to go to your next goal.</b></li>
      <li>Click the floor to walk. Arrow keys work too.</li>
      <li>Hold the mouse button and Davis follows the pointer.</li>
      <li>Click a person to talk.</li>
      <li>Click a thing to look at it or use it.</li>
      <li>Click a pest and Davis chases it away. The Space key works too.</li>
      <li>Click a word with dots to see what it means.</li>
      <li>Press H for a hint. Press J for your journal.</li></ul>`);
  };
  $('howBtn').onclick = e => { e.stopPropagation(); G.howToPlay(); };
  if (saved) $('againBtn').onclick = e => {
    e.stopPropagation();
    G.panel('<h2>Start over?</h2><p>This clears everything saved in this browser.</p>', [{ text: 'Yes, start over', fn: G.reset }, { text: 'No', alt: true }]);
  };
  // Up and Down (or Left and Right) move through the menu; Enter with nothing chosen starts (engine/core.js)
  addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (state !== 'title' || !step || !$('panel').classList.contains('hidden')) return;
    const list = [...slide.querySelectorAll('button')], at = list.indexOf(document.activeElement);
    list[at < 0 ? 0 : (at + step + list.length) % list.length].focus();
  });

  // The slide is on the wall, so it follows the camera like the wall does.
  function pin(el) {
    const v = G.view || SHOT;
    el.style.transform = `translate(${480 + (SLIDE.x - v.x) * v.z}px, ${270 + (SLIDE.y - v.y) * v.z}px) scale(${v.z / SHOT.z})`;
  }

  /* ---------- light: drawn on the map, so it moves with the room ---------- */
  function drawLight(c) {
    const dark = 1 - light, on = lamp * (.94 + (G.motionEnabled() ? Math.sin(G.t * 9) * .015 + Math.sin(G.t * 2.3) * .025 : 0));
    // the picture on the whiteboard (it hides today's lesson until the projector goes off)
    if (lamp > 0) {
      const im = G.img('worldmap-unit4.png');
      c.save(); c.globalAlpha = Math.min(1, lamp * 1.6); c.beginPath(); c.rect(SLIDE.x, SLIDE.y, SLIDE.w, SLIDE.h); c.clip();
      c.fillStyle = '#16323a'; c.fillRect(SLIDE.x, SLIDE.y, SLIDE.w, SLIDE.h);
      if (im) { const h = im.width * SLIDE.h / SLIDE.w; c.drawImage(im, 0, (im.height - h) * .45, im.width, h, SLIDE.x, SLIDE.y, SLIDE.w, SLIDE.h); }
      c.fillStyle = 'rgba(6,22,34,.68)'; c.fillRect(SLIDE.x, SLIDE.y, SLIDE.w, SLIDE.h);
      c.restore();
    }
    if (dark > 0) { // evening-blue room, cut open around the slide
      c.save(); c.fillStyle = `rgba(13,16,44,${.7 * dark})`; c.beginPath();
      c.rect(-600, -600, 2640, 2160);
      if (lamp > 0) { c.moveTo(SLIDE.x, SLIDE.y); c.lineTo(SLIDE.x, SLIDE.y + SLIDE.h); c.lineTo(SLIDE.x + SLIDE.w, SLIDE.y + SLIDE.h); c.lineTo(SLIDE.x + SLIDE.w, SLIDE.y); c.closePath(); }
      c.fill('evenodd'); c.restore();
    }
    c.save(); c.globalCompositeOperation = 'lighter';
    if (on > 0) {
      const halo = c.createRadialGradient(650, 190, 60, 650, 190, 330);
      halo.addColorStop(0, `rgba(120,190,205,${.26 * on * dark})`); halo.addColorStop(1, 'rgba(120,190,205,0)');
      c.fillStyle = halo; c.beginPath(); c.rect(300, -100, 700, 640); c.rect(SLIDE.x, SLIDE.y, SLIDE.w, SLIDE.h); c.fill('evenodd'); // light on the wall around the slide
      const beam = c.createLinearGradient(0, LENS.y, 0, SLIDE.y + SLIDE.h);
      beam.addColorStop(0, `rgba(225,245,255,${.3 * on})`); beam.addColorStop(1, 'rgba(225,245,255,0)');
      c.fillStyle = beam; c.beginPath(); c.moveTo(LENS.x - 7, LENS.y); c.lineTo(LENS.x + 7, LENS.y);
      c.lineTo(SLIDE.x + SLIDE.w, SLIDE.y + SLIDE.h); c.lineTo(SLIDE.x, SLIDE.y + SLIDE.h); c.fill();
      if (G.motionEnabled()) for (let i = 0; i < 16; i++) { // dust in the beam
        const k = (i * .618 + G.t * (.012 + i % 4 * .004)) % 1, y = mix(LENS.y + 6, SLIDE.y + SLIDE.h, k), half = mix(7, SLIDE.w / 2, k);
        c.fillStyle = `rgba(235,250,255,${.4 * on * Math.sin(k * Math.PI)})`;
        c.beginPath(); c.arc(mix(LENS.x, SLIDE.x + SLIDE.w / 2, k) + Math.sin(i * 2.4 + G.t * .15) * half * .8, y, .8 + i % 3 * .3, 0, 7); c.fill();
      }
    }
    if (dark > 0) { // the terrarium is the only other light in the room
      const r = 150 + (G.motionEnabled() ? Math.sin(G.t * 2) * 12 : 0), g = c.createRadialGradient(GLASS.x, GLASS.y, 6, GLASS.x, GLASS.y, r);
      g.addColorStop(0, `rgba(120,255,150,${.75 * dark})`); g.addColorStop(1, 'rgba(120,255,150,0)');
      c.fillStyle = g; c.fillRect(GLASS.x - r, GLASS.y - r, r * 2, r * 2);
    }
    c.restore();
  }

  /* ---------- the camera, one step per frame ---------- */
  const home = () => { const k = hub.camera; return { x: k[0] + G.VW / 2, y: k[1] + G.VH / 2, z: G.Z }; }; // where the normal camera is right now
  const between = (a, b, k) => { // zoom by ratio, so the speed feels even
    const z = a.z * Math.pow(b.z / a.z, k), s = Math.abs(a.z - b.z) < .01 ? k : (1 / z - 1 / a.z) / (1 / b.z - 1 / a.z);
    return { x: mix(a.x, b.x, s), y: mix(a.y, b.y, s), z };
  };
  function step() {
    const dt = Math.min(.05, Math.max(0, G.t - last)); last = G.t;
    if (state === 'loading' || state === 'title') {
      lamp += ((state === 'title' ? 1 : .25 + .6 * Object.keys(G.imgs).length / G.ASSETS.length) - lamp) * Math.min(1, dt * 4); // the projector warms up as pictures load
      G.view = SHOT; // the camera stands still so the buttons do too; the dust, the lamp and the people move
      pin(slide);
    } else if (state === 'pan') {
      const moving = Object.values(G.keys).some(Boolean) || Object.values(G.touchKeys || {}).some(Boolean) || hub.walking;
      t += dt / PAN * (moving ? HURRY : 1);
      lamp = clamp(1 - t / .16);
      light = t < .08 ? 0 : t < .13 ? .55 : t < .17 ? .2 : clamp(.35 + (t - .17) / .3); // the ceiling lights blink once, then stay on
      G.view = between(from, home(), ease(clamp(t)));
      if (t >= 1) { state = 'play'; G.view = null; }
    } else if (state === 'glass') {
      t += dt / INTO_GLASS;
      lamp = clamp(1 - t * 2);
      G.view = between(from, GLASS, ease(clamp(t)));
      slide.style.opacity = clamp(1 - t * 3); pin(slide);
      glow.style.opacity = clamp((t - .5) / .45);
      if (t >= 1) arrive();
    }
  }
  const drawRoom = hub.draw;
  hub.draw = function (c) {
    if (state !== 'play') step();
    if (!G.view) return drawRoom.call(hub, c);
    const v = G.view, k = hub.camera;
    c.save(); c.fillStyle = '#0d0a18'; c.fillRect(0, 0, 960, 540);
    c.translate(480, 270); c.scale(v.z / G.Z, v.z / G.Z); c.translate((k[0] - v.x) * G.Z, (k[1] - v.y) * G.Z);
    drawRoom.call(hub, c);
    c.scale(G.Z, G.Z); c.translate(-k[0], -k[1]); drawLight(c);
    c.restore();
    const shade = c.createLinearGradient(0, 470, 0, 540); // the picture melts into the dark strip where the satchel bar will slide in
    shade.addColorStop(0, 'rgba(20,16,28,0)'); shade.addColorStop(1, 'rgba(20,16,28,1)');
    c.save(); c.globalAlpha = (1 - light) * (state === 'glass' ? clamp(1 - t) : 1); c.fillStyle = shade; c.fillRect(0, 470, 960, 70); c.restore();
  };

  /* ---------- from the title into play ---------- */
  function open(scene) { // the same door every start goes through: hide the title, then enter the scene normally
    title.classList.add('hidden'); document.body.classList.remove('on-title');
    G.titleLive = false; G.scene = null; G.sceneName = '';
    G.go(scene);
  }
  const place = () => G.S.scene in G.scenes && G.S.scene !== 'flashback' ? G.S.scene : 'hub';
  function arrive() {
    state = 'play'; G.view = null; open(place());
    glow.style.opacity = ''; glow.classList.add('clear');
  }
  G.startGame = function () {
    if (!G.assetsReady || title.classList.contains('hidden')) return;
    if (state === 'glass') return arrive(); // a second press skips the trip
    G.wakeAudio();
    if (!moves()) { state = 'play'; G.view = null; open(place()); return; }
    from = G.view || SHOT; t = 0;
    if (place() !== 'hub') { state = 'glass'; slide.inert = true; $('loading').textContent = ''; G.sfx('terrarium'); return; }
    state = 'pan';
    open('hub'); // Davis is in play from here on; only the camera still has to catch up
    G.sfx('door');
    document.body.classList.add('hud-in'); setTimeout(() => document.body.classList.remove('hud-in'), 2200);
    if (!saved) setTimeout(() => { if (G.sceneName === 'hub' && !G.busy()) G.toast('Click the floor to walk. Arrow keys work too.', 5000); }, PAN * 1000);
  };
  // While the camera is still moving, the pointer means the spot that is drawn under it.
  for (const name of ['click', 'move']) {
    const normal = hub[name];
    hub[name] = function (x, y) {
      const v = G.view, k = hub.camera;
      return v ? normal.call(hub, ((x - 480) / v.z + v.x - k[0]) * G.Z, ((y - 270) / v.z + v.y - k[1]) * G.Z) : normal.call(hub, x, y);
    };
  }
  const leaveRoom = hub.leave;
  hub.leave = function () { state = 'play'; G.view = null; return leaveRoom.call(hub); };

  /* ---------- load the classroom first, then everything else behind the title ---------- */
  const first = G.ASSETS.filter(n => FIRST.includes(n));
  G.loadAll(first, () => {
    G.scene = hub; G.titleLive = true; hub.enter();       // the real room, with its people moving
    G.setPlace(''); G.setGoal(''); G.bar(false);
    title.classList.add('ready');
    G.loadAll(G.ASSETS.filter(n => !first.includes(n)), () => {
      if (G.csLoad) G.csLoad(); // Optional scenes/plants also load when resuming directly in the classroom.
      G.assetsReady = true; startBtn.disabled = false;
      if (state === 'loading') state = 'title';
      $('loading').textContent = G.missing.size ? `${G.ASSETS.length - G.missing.size} of ${G.ASSETS.length} pictures made · the rest are marked placeholders` : '';
      G.updateBadge(); G.drawInv();
      // only the language was changed: back into the same place, without the title (tests press Start themselves)
      try { const stay = sessionStorage.getItem('davisStay'); sessionStorage.removeItem('davisStay'); if (stay && saved && (!navigator.webdriver || window.__stay)) G.startGame();
        const left = JSON.parse(sessionStorage.getItem('davisTalk') || 'null'); sessionStorage.removeItem('davisTalk'); // the talk goes on in the new language
        if (stay && left) { let tries = 0; const t = setInterval(() => { if (++tries > 40) return clearInterval(t); if (G.busy() || G.titleLive) return; clearInterval(t); G.say(left); }, 150); } } catch (e) { }
    });
  });
  G.bar(false);
  G.run();
  window.__game = G; // for tests
})();
