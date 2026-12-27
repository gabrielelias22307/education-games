/* Davis Unit 4 · one-click play (Claude, 2026-12-23, Gabriel: "click only format where talk, look, use is all just with one click
   and places where active clicks can happen and events can happen have an indicator appear when you first get close to them").
   - No Look mode: one click on a person talks, on a door goes in, on a thing looks at it or uses it, on a sparkle picks up the artifact.
     To use an item, pick it in the satchel first, then click the person or thing (that click does it).
   - Click a pest (rat, mosquito, monkey...) and Davis runs over and swings his satchel at it.
   - Markers: the first time Davis comes near something he can click (a person, door, thing to look at, hidden artifact, an event),
     a small bubble pops up over it with a soft chime. It stays while he is near and goes away for good once he clicks it or walks on.
   Keyboard walking and the E / Space keys still work for students who need them. */
(function () {
  const G = window.G, S = () => G.S;

  /* ---------- 1. no Look mode ---------- */
  // One-click play is on unless the player turns it off in Menu > Play settings (then the old Look button comes back).
  const on = G.oneClickOn = () => !G.S || G.S.oneClick !== false;
  const setMode = G.setMode;
  G.setMode = m => setMode(m === 'look' && on() ? null : m);
  const hideLook = () => { const b = document.getElementById('bLook'); if (b) b.style.display = on() ? 'none' : ''; };
  hideLook(); addEventListener('load', hideLook);
  const menu = G.menu;
  G.menu = function () {
    menu.apply(this, arguments);
    const box = document.querySelector('#panel .funmenu'); if (!box) return;
    const lab = document.createElement('label');
    lab.innerHTML = '<input type="checkbox" id="optOneClick"' + (on() ? ' checked' : '') + '> ' + G.tr('One-click play: click to talk, look and use (arrow keys still walk)');
    const h = box.querySelector('h3'); h ? h.after(lab) : box.prepend(lab);
    lab.querySelector('input').onchange = e => { G.S.oneClick = e.target.checked; if (!e.target.checked) showing.clear(); else if (G.mode === 'look') setMode(null); G.save(); hideLook(); };
  };

  const seen = () => (S().seenSpots = S().seenSpots || {});
  const key = id => G.sceneName + ':' + id;
  const T = 40;

  /* ---------- what can be clicked here, in world coordinates ---------- */
  function topSpots(sc) {
    const d = sc.def, out = [];
    d.npcs.forEach(n => {
      if (n.hidden || n.px == null) return;
      const h = G.npcH ? G.npcH(n, d) : 60;
      out.push({ id: 'npc:' + n.id, kind: n.door ? 'door' : 'talk', x: n.px + (n.door ? 0 : 24), y: n.py - (n.door ? 30 : h) - 12, cx: n.px, cy: n.py - h / 2, r: n.door ? 34 : 30 });
    });
    (d.rects || []).forEach((r, i) => {
      if (!r.look || r.look === r.label) return; // nothing to say
      out.push({ id: 'rect:' + i, kind: 'look', x: (r.x + r.w / 2) * T, y: G.phone || !sc.cam ? r.y * T + 6 : Math.min((r.y + r.h) * T - 8, Math.max(r.y * T + 6, sc.cam[1] + 96)), rect: { x: r.x * T, y: r.y * T, w: r.w * T, h: r.h * T } });
    });
    return out;
  }
  function sideSpots(sc) {
    const out = [];
    sc.def.hotspots.forEach(h => {
      if (h.id === '_fun' || h.id === '_mark' || h.w <= 0 || (h.hidden && h.hidden())) return;
      const b = h.actorBounds || h;
      out.push({ id: 'hs:' + h.id, kind: h.id === 'exit' ? 'door' : h.actorBounds ? 'talk' : 'look', x: b.x + b.w / 2, y: Math.max(70, b.y - 10), at: h.at, rect: b });
    });
    return out;
  }
  function funSpots() {
    const out = [];
    (G.artsHere ? G.artsHere() : []).forEach(a => out.push({ id: 'art:' + a.id, kind: 'art', x: a.x, y: a.y - 34, cx: a.x, cy: a.y, r: a.r || 46 }));
    // moving events (a monkey or hornbill after your coins): marked while they are close, each time they come
    (G.liveEvents ? G.liveEvents() : []).forEach(ev => { if (typeof ev.x === 'number' && typeof ev.y === 'number') out.push({ id: 'ev:' + ev.id + ':' + Math.round(ev.t0 || 0), kind: 'event', x: ev.x, y: ev.y - 56, cx: ev.x, cy: ev.y, r: 36 }); });
    return out;
  }
  function spotsFor(sc) {
    if (!sc || !sc.def) return [];
    const list = sc.def.hotspots ? sideSpots(sc) : sc.def.npcs ? topSpots(sc) : [];
    return list.concat(funSpots());
  }
  // how far Davis is from a spot (side scenes only count left-right distance)
  function distTo(sc, s) {
    const D = sc.davis; if (!D) return 1e9;
    if (sc.def.hotspots) return Math.abs((s.at != null ? s.at : s.x) - D.x);
    if (s.rect) { const r = s.rect, dx = Math.max(r.x - D.x, 0, D.x - (r.x + r.w)), dy = Math.max(r.y - D.y, 0, D.y - (r.y + r.h)); return Math.hypot(dx, dy); }
    return Math.hypot(s.cx - D.x, (s.cy != null ? s.cy + 20 : s.y) - D.y);
  }
  const NEAR = { top: 120, side: 170 };
  G.artNear = a => { const sc = G.scene, D = sc && sc.davis; if (!D) return false; return sc.def.hotspots ? Math.abs(a.x - D.x) < 150 : Math.hypot(a.x - D.x, a.y - D.y) < 70; };

  /* ---------- 2. markers ---------- */
  const showing = new Map(); // spot key -> time it appeared
  function updateMarkers() {
    const sc = G.scene; if (!sc || !sc.def || !on() || G.busy() || (sc.isQuiet && sc.isQuiet())) return;
    const near = sc.def.hotspots ? NEAR.side : NEAR.top, s = seen();
    const list = spotsFor(sc); let busy = list.filter(sp => sp.kind !== 'art' && sp.kind !== 'event' && showing.has(key(sp.id))).length; // two bubbles at a time are enough
    list.sort((a, b) => distTo(sc, a) - distTo(sc, b)).forEach(sp => {
      const k = key(sp.id); if (s[k]) return;
      const d = distTo(sc, sp);
      if (!showing.has(k)) { const small = sp.kind !== 'art' && sp.kind !== 'event'; if (d < near && !(small && busy >= 2)) { if (small) busy++; showing.set(k, G.t); if (G.sfx) G.sfx('glass'); } }
      else if (d > near * 1.5) { showing.delete(k); if (sp.kind !== 'art') { s[k] = 1; G.save(); } } // walked on: it was seen (a treasure keeps calling)
    });
  }
  const ICON = { talk: '💬', door: '🚪', look: '👀', art: '✨', event: '❗' };
  function drawMarker(c, sp, born) {
    const age = G.t - born, pop = Math.min(1, age * 4), bob = Math.sin(G.t * 4) * 3;
    c.save(); c.translate(sp.x, sp.y - 12 + bob); c.scale(pop, pop);
    c.globalAlpha = .95; c.fillStyle = '#fff8e6'; c.strokeStyle = '#c98a1b'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(0, -14, 15, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, -1); c.lineTo(6, -1); c.lineTo(0, 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff8e6'; c.fillRect(-5, -4, 10, 4);
    c.globalAlpha = 1; c.font = '16px system-ui, "Apple Color Emoji", "Segoe UI Emoji"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(ICON[sp.kind] || '✨', 0, -14);
    const ring = (age * 1.2) % 1.2; if (ring < 1) { c.globalAlpha = 1 - ring; c.strokeStyle = '#ffd36b'; c.lineWidth = 2; c.beginPath(); c.arc(0, -14, 15 + ring * 14, 0, 7); c.stroke(); }
    c.restore();
  }
  function drawMarkers(c) {
    const sc = G.scene; if (!sc || !on() || G.busy() || (sc.isQuiet && sc.isQuiet())) return;
    spotsFor(sc).forEach(sp => { const b = showing.get(key(sp.id)); if (b != null) drawMarker(c, sp, b); });
  }
  // a click on (or right next to) a spot uses up its marker
  function clicked(sc, wx, wy) {
    const s = seen();
    spotsFor(sc).forEach(sp => {
      const hit = sp.rect ? (wx >= sp.rect.x - 12 && wx <= sp.rect.x + sp.rect.w + 12 && wy >= sp.rect.y - 30 && wy <= sp.rect.y + sp.rect.h + 12)
        : Math.hypot((sp.cx != null ? sp.cx : sp.x) - wx, (sp.cy != null ? sp.cy : sp.y) - wy) < (sp.r || 40) + 12;
      if (hit) { const k = key(sp.id); if (!s[k]) { s[k] = 1; G.save(); } showing.delete(k); }
    });
  }
  // a click on the bubble itself counts as a click on its person or thing
  function bubbleAt(sc, wx, wy) {
    const s = !sc.isQuiet?.() && spotsFor(sc).find(sp => showing.has(key(sp.id)) && Math.hypot(sp.x - wx, sp.y - 26 - wy) < 19); if (!s) return null;
    return s.rect ? [s.rect.x + s.rect.w / 2, s.rect.y + s.rect.h / 2, s] : [s.cx, s.cy, s];
  }
  // talking or looking with E uses up the bubble too
  function usedWithKey(sc) {
    const D = sc.davis; if (!D || !G.busy()) return;
    let best = null, bd = sc.def.hotspots ? 90 : 75;
    spotsFor(sc).forEach(sp => { if (!showing.has(key(sp.id))) return; const d = distTo(sc, sp); if (d < bd) { bd = d; best = sp; } });
    if (best) { seen()[key(best.id)] = 1; showing.delete(key(best.id)); G.save(); }
  }
  G.markerSpots = () => spotsFor(G.scene).map(sp => ({ ...sp, showing: showing.has(key(sp.id)), seen: !!seen()[key(sp.id)] }));

  /* ---------- 3. hook every scene ---------- */
  function hook(name, sc) {
    if (!sc || sc._oneClick || !sc.def) return; sc._oneClick = true;
    const d = sc.def;
    const click = sc.click, update = sc.update;
    let pendingLook = null, chase = null, still = 0, lastPos = null;
    const useKey = sc.key; if (useKey) sc.key = function (k) { const r = useKey.call(this, k); if (k === 'e' || k === 'Enter') usedWithKey(sc); return r; };

    if (d.hotspots) {
      d.hotspots.push({ id: '_mark', name: '', x: -9999, y: -9999, w: 0, h: 0, at: -9999, look: '', draw: c => drawMarkers(c) });
      sc.click = function (x, y) { if (on()) { const b = bubbleAt(sc, x + sc.cam, y); if (b) { x = b[0] - sc.cam; y = b[1]; } clicked(sc, x + sc.cam, y); } return click.call(this, x, y); };
    } else if (d.npcs) {
      const over = d.drawOver; d.drawOver = (c, t) => { if (over) over(c, t); drawMarkers(c); };
      sc.click = function (x, y) {
        if (!on()) return click.call(this, x, y);
        if (sc.pointerAt && sc.pointerAt(x, y)) { pendingLook = null; chase = null; const g = G.guideTarget && G.guideTarget(); if (g && g.foe) { chase = { foe: g.foe, t: 0, next: 0 }; return; } return click.call(this, x, y); } // the "!" always wins
        const cam = sc.cam, z = G.Z || 1, D = sc.davis; let wx = x / z + cam[0], wy = y / z + cam[1];
        const bub = bubbleAt(sc, wx, wy); if (bub) { [wx, wy] = bub; x = (wx - cam[0]) * z; y = (wy - cam[1]) * z; }
        clicked(sc, wx, wy); pendingLook = null; chase = null;
        // a pest anywhere on screen: run over and swing at it
        const foe = (sc.foes || []).find(e => e.dead <= 0 && Math.hypot(e.x - wx, e.y - 20 - wy) < 30);
        const thief = !foe && G.liveEvents && G.liveEvents().find(e => (e.mode === 'run' || e.mode === 'come') && Math.hypot(e.x - wx, e.y - 22 - wy) < 40);
        if ((foe || thief) && D) { chase = { foe: foe || thief, thief: !!thief, t: 0, next: 0 }; return; } // never the building behind it
        // a building, tree or sign with something to say: walk there, then Davis says it
        const onNpc = d.npcs.some(n => !n.hidden && n.px != null && Math.abs(n.px - wx) < 30 && wy > n.py - 90 && wy < n.py + 8);
        // a click on open ground or at a doorway just walks: no line in the way (Congo wharf, map doors; 2026-12-23)
        const atDoor = (d.zones || []).some(z => wx >= (z.x - 1) * T && wx < (z.x + z.w + 1) * T && wy >= (z.y - 2) * T && wy < (z.y + z.h + 2) * T);
        const justWalk = bub ? bub[2].kind !== 'look' : atDoor || (sc.walkable && sc.walkable(wx, wy));
        const said = !onNpc && !bub && !G.S.sel && (d.rects || []).find(r => r.say && wx >= r.x * T && wx < (r.x + r.w) * T && wy >= r.y * T && wy < (r.y + r.h) * T);
        const r = said || !onNpc && !justWalk && !G.S.sel && (d.rects || []).find(r => r.look && !(r.goIn && !G.phone) && r.look !== r.label && wx >= r.x * T && wx < (r.x + r.w) * T && wy >= r.y * T && wy < (r.y + r.h) * T);
        const res = click.call(this, x, y);
        if (r) { pendingLook = { r, t: 0 }; still = 0; }
        return res;
      };
      sc.update = function (dt) {
        const res = update.call(this, dt), D = sc.davis;
        if (sc.steering || Object.values(G.keys || {}).some(Boolean)) { pendingLook = null; chase = null; } // the player leads now
        if (D && !G.busy()) {
          const moved = lastPos ? Math.hypot(D.x - lastPos[0], D.y - lastPos[1]) : 1; lastPos = [D.x, D.y];
          still = moved < .5 ? still + dt : 0;
          if (pendingLook) {
            const r = pendingLook.r; pendingLook.t += dt;
            const dx = Math.max(r.x * T - D.x, 0, D.x - (r.x + r.w) * T), dy = Math.max(r.y * T - D.y, 0, D.y - (r.y + r.h) * T);
            const far = Math.hypot(dx, dy);
            if (far >= 70 && (still > .25 || pendingLook.t > 14) && far >= 130) pendingLook = null; // could not get there: say nothing
            else if (far < 70 || still > .25) { pendingLook = null; if (r.act) r.act(); else G.say([{ who: 'Davis', text: typeof r.look === 'function' ? r.look() : r.look }]); }
          }
          if (chase) {
            const e = chase.foe; chase.t += dt; chase.next -= dt;
            if (e.dead > 0 || chase.t > (chase.thief ? 20 : 8) || chase.thief && !G.liveEvents().includes(e)) { chase = null; if (sc.go) sc.go(D.x, D.y); }
            else if (Math.hypot(e.x - D.x, e.y - D.y) < (G.phone ? 46 : 62)) {
              const dx = e.x - D.x, dy = e.y - D.y; D.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
              if (!(e.hurt > 0)) sc.key(' '); // again and again until the pest is gone
            } else if (chase.next <= 0) { chase.next = .25; sc.go(e.x, e.y); }
          }
        } else lastPos = null;
        return res;
      };
    }
  }
  // Every hint of Davis ends with the rule that always works (the first-time students read a hint and still did not know where to go).
  if (!G.phone) {
    const hint = G.hint;
    G.hint = function () {
      const say = G.say, g = G.sceneName !== 'world' && G.guideTarget && G.guideTarget();
      if (g) G.say = function (lines, done) { const l = [].concat(lines); if (l.length === 1) l[0] = Object.assign({}, l[0], { text: l[0].text + '<br><span class="muted">💡 Follow the yellow mark on the screen. Click it and Davis goes there.</span>' }); return say(l, done); };
      try { return hint.apply(this, arguments); } finally { G.say = say; }
    };
  }
  const hookAll = () => { for (const n in G.scenes) hook(n, G.scenes[n]); };
  hookAll(); addEventListener('load', hookAll);

  // the marker check runs on its own clock, so it never touches movement or saves while a story box is open
  let last = performance.now();
  (function tick(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (dt > 0) try { updateMarkers(); } catch (e) { }
    requestAnimationFrame(tick);
  })(last);
  // a new scene starts with no markers up
  const go = G.go; G.go = function () { showing.clear(); return go.apply(this, arguments); };
})();
