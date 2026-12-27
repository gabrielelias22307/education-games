/* Davis Unit 4 slice · cozy top-down maps (Worldwalker style): walk, talk, swing at enemies, walk through doors.
   A map is G.makeTopdown(def):
     def.art          picture slot for the whole painted map (drawn at def.w x def.h)
     def.rects        [{t, x, y, w, h, label, look}] in tiles of 40 px. Types decide walls and the placeholder drawing:
                      g grass · r road · c floor · p platform (walkable)
                      b building · t trees · w water · f fence · k railway · s stall · z desk · W wall · x invisible wall (solid)
     def.npcs         [{id, name, x, y, dir, pal, opts, spr, talk(), look, mark()}] (x, y in tiles)
     def.foes         [{type: 'soot' | 'monkey' | 'rat', x, y}]  (picture slots spr-<type>.png and spr-<type>-frames.png)
     def.charH        how tall people are drawn on this map (default 56)
     def.zones        [{x, y, w, h, fn, name}] walking in runs fn (doors, exits)
   Enemies never take hearts: a hit knocks Davis back and slows him for a moment (see FLAG in the notes). */
(function () {
  const G = window.G, T = 40;
  // people's heights on a cozy map: Davis is a kid, so grown-ups stand a little taller and younger children a little shorter (Gabriel, 21 Dec)
  G.npcH = (n, def) => n.sh || Math.round((def.charH || 56) * (n.kid ? .86 : n.door || n.same ? 1 : 1.1));
  // pests are small next to people; crocodiles are big (scale of the 48-pixel enemy picture)
  const FOE_SCALE = { mosquito: .6, leech: .62, rat: .8, crab: .8, soot: .9, croc: 1.3 };
  const FOE_HP = { monkey: 2 }; // hits to chase each enemy type off (others take 1)
  const SOLID = new Set(['b', 't', 'w', 'f', 'k', 's', 'z', 'W', 'x']);
  const FOOT = { l: -9, r: 9, t: -5, b: 4 }, NPC_R = 12, CORNER = 14;
  const REACH = 70;                 // how far Davis's satchel swings
  const CALM_STILL = 1;             // a student who stands still this long is left alone
  const CALM = 2.5;                 // seconds without bites after a talk or a hit
  G.COLLIDE = { SOLID, FOOT, NPC_R, CORNER };

  G.makeTopdown = function (def) {
    const cols = Math.ceil(def.w / T), rows = Math.ceil(def.h / T);
    let grid, bake = null, D, foes, cam = [0, 0], look = [0, 0], inZone = new Set(), target = null, puffs = [], pointers = [], seenAt = 0;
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
    // Debug overlay (Shift+C, ?walls, or the developer console): everything that can stop Davis, in one colour each
    function drawColliders(c) {
      c.save();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (SOLID.has(grid[y][x])) {
        c.fillStyle = grid[y][x] === 'x' ? 'rgba(255,0,255,.28)' : 'rgba(255,0,0,.28)'; c.fillRect(x * T, y * T, T, T);
        c.strokeStyle = 'rgba(160,0,0,.6)'; c.lineWidth = 1; c.strokeRect(x * T + .5, y * T + .5, T - 1, T - 1);
      }
      (def.boxes || []).forEach(b => { c.fillStyle = 'rgba(255,140,0,.45)'; c.fillRect(b.x, b.y, b.w, b.h); c.strokeStyle = '#ff8c00'; c.lineWidth = 2; c.strokeRect(b.x, b.y, b.w, b.h); });
      def.zones.forEach(z => { c.strokeStyle = '#00d000'; c.lineWidth = 3; c.strokeRect(z.x * T, z.y * T, z.w * T, z.h * T); });
      c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5;
      def.rects.forEach(r => { if (r.look && !SOLID.has(r.t)) c.strokeRect(r.x * T, r.y * T, r.w * T, r.h * T); });
      c.setLineDash([]);
      def.npcs.forEach(n => { if (n.hidden || n.px == null) return; c.strokeStyle = n.door ? '#00d000' : '#2060ff'; c.lineWidth = 2.5; c.beginPath(); c.arc(n.px, n.py, n.door ? (n.reach || 48) : NPC_R, 0, 7); c.stroke(); });
      foes.forEach(e => { if (e.dead > 0) return; c.strokeStyle = '#a040ff'; c.lineWidth = 2; c.beginPath(); c.arc(e.x, e.y, 24, 0, 7); c.stroke(); });
      c.fillStyle = 'rgba(255,230,0,.75)'; c.fillRect(D.x + FOOT.l, D.y + FOOT.t, FOOT.r - FOOT.l, FOOT.b - FOOT.t);
      if (target && target.path) { c.strokeStyle = '#00e0ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(D.x, D.y); target.path.forEach(p => c.lineTo(p.x, p.y)); c.stroke(); }
      c.restore();
      // legend, fixed to the screen
      c.save(); c.translate(cam[0], cam[1]); c.scale(1 / G.Z, 1 / G.Z); c.font = '12px sans-serif'; c.textBaseline = 'middle';
      const keys = [['#ff4040', 'wall tile'], ['#ff00ff', 'invisible wall'], ['#ff8c00', 'object box'], ['#2060ff', 'person'], ['#a040ff', 'pest'], ['#00d000', 'door/exit'], ['#ffe600', 'Davis feet'], ['#00e0ff', 'click route']];
      const lw = keys.reduce((w, k) => w + 22 + c.measureText(G.tr ? G.tr(k[1]) : k[1]).width, 12);
      c.fillStyle = 'rgba(0,0,0,.72)'; c.fillRect(8, 470, lw, 22);
      let lx = 14;
      keys.forEach(([col, txt]) => { c.fillStyle = col; c.fillRect(lx, 476, 10, 10); c.fillStyle = '#fff'; c.fillText(G.tr ? G.tr(txt) : txt, lx + 13, 481); lx += 22 + c.measureText(G.tr ? G.tr(txt) : txt).width; });
      c.restore();
    }
    // people who stand in the way of a route (not the one Davis is going to)
    let around = null; // {npc} while a route keeps clear of people
    const crowd = (px, py) => !!around && def.npcs.some(n => { if (n.hidden || n.door || n.px == null || n === around.npc) return false; const d = Math.hypot(n.px - px, n.py - py); return d < NPC_R + 7 && d < Math.hypot(n.px - D.x, n.py - D.y); });
    function routeTo(x, y, npc) {
      const reach = r => r && (npc || Math.hypot((r.path.length ? r.path[r.path.length - 1].x : D.x) - x, (r.path.length ? r.path[r.path.length - 1].y : D.y) - y) < T);
      around = { npc }; let r = findRoute(x, y, npc, true); around = null;
      return reach(r) ? r : findRoute(x, y, npc);
    }
    // Route clicks around buildings; never require a touchpad user to steer around every corner.
    function findRoute(x, y, npc, quiet) {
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
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || prev.has(id) || !free(nx * T + T/2, ny * T + T/2, true) || crowd(nx * T + T/2, ny * T + T/2)) continue;
          prev.set(id, key(tx, ty)); queue.push([nx, ny]);
        }
      }
      if (end == null || (npc && best > (npc.reach || 52))) { if (!quiet) G.toast('Try approaching from the path.'); return null; }
      const path = [];
      for (let at = end; at != null && at !== start; at = prev.get(at)) path.unshift({x:(at % cols)*T+T/2, y:Math.floor(at/cols)*T+T/2});
      if (free(sx*T+T/2,sy*T+T/2,true)) path.unshift({x:sx*T+T/2,y:sy*T+T/2});
      if (!npc && free(x, y) && best < T) path.push({x,y});
      // walk straight where nothing is in the way, not along the tiles
      const straight = []; let from = {x:D.x,y:D.y}, i = 0;
      while (i < path.length) { let j = path.length - 1; while (j > i && !clearLine(from, path[j])) j--; straight.push(path[j]); from = path[j]; i = j + 1; }
      return {x,y,npc,path:straight};
    }
    function clearLine(a, b) {
      const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(L / 4);
      for (let i = 1; i <= n; i++) { const px = a.x + (b.x - a.x) * i / n, py = a.y + (b.y - a.y) * i / n; if (!free(px, py, true) || crowd(px, py)) return false; }
      return true;
    }
    // something to look at or pick up with E when nobody is near
    function nearThing() {
      const art = G.artsHere && G.artsHere().find(a => Math.hypot(a.x - D.x, a.y - D.y) < 70);
      if (art) return { name: 'pick up', act: () => G.findArt(art.id) };
      const edge = z => z.x <= 1 || z.y <= 1 || z.x + z.w >= cols - 1 || z.y + z.h >= rows - 1;
      const door = def.zones.find(z => !edge(z) && !inZone.has(z) && Math.hypot(Math.max(z.x * T - D.x, 0, D.x - (z.x + z.w) * T), Math.max(z.y * T - D.y, 0, D.y - (z.y + z.h) * T)) < 34);
      if (door) return { name: 'go in', act: () => door.fn(door) };
      let best = null, bd = 34;
      def.rects.forEach(r => {
        if (!r.look || !r.label || r.look === r.label) return;
        const d = Math.hypot(Math.max(r.x * T - D.x, 0, D.x - (r.x + r.w) * T), Math.max(r.y * T - D.y, 0, D.y - (r.y + r.h) * T));
        if (d < bd) { bd = d; best = r; }
      });
      return best && { name: best.label, act: () => best.act ? best.act() : G.say([{ who: 'Davis', text: typeof best.look === 'function' ? best.look() : best.look }]) };
    }
    function nearNpc(r) {
      let best = null, bd = Infinity;
      def.npcs.forEach(n => { if (n.hidden) return; const d = Math.hypot(n.px - D.x, n.py - D.y); const rank = d + (n.door ? 16 : 0); if (d < (n.reach || r || 52) && rank < bd) { bd = rank; best = n; } });
      return best;
    }
    // Davis stands at the place the "!" points to: go through its door, or use what is there
    function doHere(g) {
      const far = z => Math.hypot(Math.max(z.x * T - g.x, 0, g.x - (z.x + z.w) * T), Math.max(z.y * T - g.y, 0, g.y - (z.y + z.h) * T));
      const z = def.zones.filter(z => far(z) < 80).sort((a, b) => far(a) - far(b))[0];
      if (z) { inZone.add(z); z.fn(z); return; }
      const n = nearNpc(90); if (n) return talkTo(n);
      if (def.onUse) def.onUse(D);
    }
    function talkTo(n) {
      target = null;
      if (Math.abs(n.px - D.x) > Math.abs(n.py - D.y)) D.dir = n.px > D.x ? 'right' : 'left'; else D.dir = n.py > D.y ? 'down' : 'up';
      if (G.mode === 'look') { G.setMode(null); G.say([{ who: 'Davis', text: n.look || n.name }]); return; }
      if (n.door) { n.talk(n); return; }
      const selected = G.S.sel;
      if (selected) { G.S.sel = null; G.drawInv(); if (n.use) { if (n.use(selected)) return; } else if (n.accepts && n.accepts.includes(selected)) return n.talk(n); G.say([{who:'Davis',text:'That item does not help here. Your item is still in your satchel.'}]); return; }
      n.talk(n);
    }
    function swing() {
      if (D.swing > 0) return;
      D.swing = 0.28; G.sfx('swing');
      // Davis turns to the nearest pest in reach and hits everything on that side
      const close = foes.filter(e => e.dead <= 0).map(e => ({ e, d: Math.hypot(e.x - D.x, e.y - D.y) })).filter(o => o.d < REACH).sort((a, b) => a.d - b.d);
      let f = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[D.dir];
      if (close.length && close[0].d > 1) { const o = close[0]; f = [(o.e.x - D.x) / o.d, (o.e.y - D.y) / o.d]; D.dir = Math.abs(f[0]) > Math.abs(f[1]) ? (f[0] > 0 ? 'right' : 'left') : (f[1] > 0 ? 'down' : 'up'); }
      // a pest that is about to jump, or is jumping, loses its nerve when the satchel comes out in time
      foes.forEach(e => {
        const d = Math.hypot(e.x - D.x, e.y - D.y); if (e.dead > 0 || !(e.wt > 0 || e.dash > 0) || d < REACH || d > 170) return;
        e.wt = e.dash = 0; e.cd = 2.5; e.flee = .8; if (!close.length) D.dir = Math.abs(e.x - D.x) > Math.abs(e.y - D.y) ? (e.x > D.x ? 'right' : 'left') : (e.y > D.y ? 'down' : 'up');
      });
      close.forEach(({ e, d }) => {
        if (d < 26 || ((e.x - D.x) * f[0] + (e.y - D.y) * f[1]) / d > .5) {
          if (e.wt > 0 || e.dash > 0) e.brave = true; // a swing at the right moment earns more
          e.hp--; e.hurt = 0.25; e.vx = f[0] * 260; e.vy = f[1] * 260; G.sfx('hit');
          if (e.hp <= 0) {
            e.dead = 14; G.S.f.foesChased = (G.S.f.foesChased || 0) + 1; G.S.f['chased_' + e.type] = (G.S.f['chased_' + e.type] || 0) + 1;
            if (G.onFoeChased) G.onFoeChased(e, scene);
            e.brave = false;
            if (def.goal) G.setGoal(def.goal()); // "2 rats left" counts down at once
            setTimeout(() => G.sfx('poof'), 90);
            for (let i = 0; i < 10; i++) puffs.push({ x: e.x, y: e.y - 16, vx: (Math.random() - .5) * 120, vy: (Math.random() - .8) * 120, t: .6 });
          }
        }
      });
    }
    function ouch(e) {
      if (D.inv > 0 || D.safe > 0 || D.still > CALM_STILL) return;
      const dx = D.x - e.x, dy = D.y - e.y, L = Math.hypot(dx, dy) || 1;
      D.kx = dx / L * 300; D.ky = dy / L * 300; D.inv = 1.6; D.safe = CALM;
      e.flee = 3; e.wt = e.dash = 0; e.cd = 3; // it got its bite: now it runs off
      if (G.onHurt) { D.slow = .8; G.onHurt(e.type, scene); return; } // hearts (engine/fun.js)
      D.slow = 2.5; G.sfx('ouch');
      if (!G.S.f.toldOuch) { G.S.f.toldOuch = 1; G.save(); G.toast(def.ouchText || 'Ouch! That slowed you down. Press Space (or 👜 Swing) to chase them off.', 4200); }
    }

    // The camera follows Davis softly and looks a little ahead of him. Without dt it jumps straight there (entering, fainting, tests).
    function updateCamera(dt, mx, my) {
      const z = G.townZoom(); G.setView(dt && G.motionEnabled() ? Math.abs(G.Z - z) < .005 ? z : G.Z + (z - G.Z) * (1 - Math.exp(-9 * dt)) : z);
      const soft = dt && G.motionEnabled(), ease = 1 - Math.exp(-3.5 * (dt || 0));
      if (soft) { look[0] += ((mx || 0) * 56 - look[0]) * ease; look[1] += ((my || 0) * 36 - look[1]) * ease; } else look = [0, 0];
      const zx = G.VW, zy = G.VH, lim = (v, max) => Math.max(0, Math.min(max, v));
      const x = lim(D.x + look[0] - zx / 2, def.w - zx), y = lim(D.y - 24 + look[1] - zy * .5, def.h - zy);
      if (!soft || G.Z !== z || Math.hypot(x - cam[0], y - cam[1]) > 400) { cam[0] = x; cam[1] = y; return; }
      const k = 1 - Math.exp(-9 * dt); cam[0] = lim(cam[0] + (x - cam[0]) * k, def.w - zx); cam[1] = lim(cam[1] + (y - cam[1]) * k, def.h - zy);
    }
    const inView = (e, pad) => e.x > cam[0] + pad && e.x < cam[0] + G.VW - pad && e.y - 20 > cam[1] + pad && e.y < cam[1] + G.VH - pad;
    // The next goal, from the same table as the hint arrow: a person or a place.
    function goalSpot() {
      const g = G.guideTarget && G.guideTarget(); if (!g) return null;
      const n = !g.foe && def.npcs.find(n => !n.hidden && !n.door && n.px != null && (n.name === g.label || Math.hypot(n.px - g.x, n.py - g.y) < 50));
      return { n, label: n ? n.name : g.label, x: n ? n.px : g.x, y: n ? n.py : g.y };
    }
    // When the next goal is outside the picture (or behind the hearts), a pointer at the edge shows the way: click it to walk there.
    // A place inside the picture gets a small arrow over it. (Only the goal: pointers to other people sent players the wrong way.)
    function edgePointers() {
      const g = !G.busy() && goalSpot(); if (!g) return [];
      const x = (g.x - cam[0]) * G.Z, y = (g.y - (g.n ? 40 : 0) - cam[1]) * G.Z;
      const under = x < 170 && y < 150, out = x < 0 || x > 960 || y < 10 || y > 530;
      if (!out && !under) return g.n ? [] : [{ g, x, y: Math.max(98, y - 34), over: true, a: Math.PI / 2 }];
      const px = Math.max(34, Math.min(926, x)), py = Math.max(px < 190 ? 176 : 122, Math.min(462, y));
      return [{ g, x: px, y: py, a: Math.atan2(y - py, x - px) }];
    }
    // The arrow points straight at the goal, but walls and hedges are often in between. When the real way is a detour, small golden steps on the ground show it.
    let steps = { at: -9, dots: [] };
    function trail() {
      if (G.t - steps.at < .5 && G.t >= steps.at) return steps.dots;
      steps = { at: G.t, dots: [] }; const g = !G.titleLive && goalSpot(); if (!g) return steps.dots;
      const far = Math.hypot(g.x - D.x, g.y - D.y); if (far < 90) return steps.dots;
      const r = findRoute(g.x, g.y, g.n, true); if (!r || !r.path.length) return steps.dots;
      let len = 0, from = D; r.path.forEach(p => { len += Math.hypot(p.x - from.x, p.y - from.y); from = p; });
      if (len < far * 1.25 + 30 || Math.hypot(from.x - g.x, from.y - g.y) > 130) return steps.dots;
      let next = 46, walked = 0; from = D; // a step every 30 pixels, for the first part of the way
      for (const p of r.path) { const L = Math.hypot(p.x - from.x, p.y - from.y); while (next <= walked + L && steps.dots.length < 9) { const k = (next - walked) / L; steps.dots.push([from.x + (p.x - from.x) * k, from.y + (p.y - from.y) * k]); next += 30; } walked += L; from = p; }
      return steps.dots;
    }
    const drawPointer = (c, p) => G.drawPin(c, p.x, p.y, p.a, p.g.label, p.over);
    const motion = G.makeMotionTrack(false);
    const scene = {
      def, zooms: true,
      enter(spawn) {
        if (!grid) build();
        def.npcs.forEach(n => { n.px = n.x * T + T / 2; n.py = n.y * T + T - 4; });
        const p = (spawn && def.spawns[spawn]) || G.S.pos[def.id] || def.spawns.start;
        D = { x: p[0], y: p[1], dir: p[2] || 'down', step: 0, swing: 0, slow: 0, inv: 0, safe: CALM, still: 0, kx: 0, ky: 0 };
        if (!free(D.x,D.y)) { let found = false; for (let r=1;r<Math.max(cols,rows)&&!found;r++) for (let y=Math.max(0,Math.floor(D.y/T)-r);y<Math.min(rows,Math.floor(D.y/T)+r+1)&&!found;y++) for (let x=Math.max(0,Math.floor(D.x/T)-r);x<Math.min(cols,Math.floor(D.x/T)+r+1);x++) if (free(x*T+T/2,y*T+T/2)) {D.x=x*T+T/2;D.y=y*T+T/2;found=true;break;} }
        foes = (def.foes || []).map(f => ({ type: f.type, x: f.x * T + 20, y: f.y * T + 30, hx: f.x * T + 20, hy: f.y * T + 30, hp: (FOE_HP[f.type] || 1), dead: 0, hurt: 0, vx: 0, vy: 0, wt: 0, dash: 0, cd: 1 + Math.random() * 2, ang: Math.random() * 6 }));
        motion.reset(D.x,D.y);
        inZone = new Set(def.zones.filter(z => inside(z)).map(z => z)); target = null;
        G.setPlace(def.name); G.bar(true); G.song(def.song);
        G.setGoal(def.goal ? def.goal() : '');
        updateCamera();
        if (def.onEnter) def.onEnter(spawn);
      },
      leave() { G.S.pos[def.id] = [Math.round(D.x), Math.round(D.y), D.dir]; G.save(); },
      update(dt) {
        if (def.onUpdate) def.onUpdate(dt, D);
        if (G.t - seenAt > .3) D.safe = Math.max(D.safe, CALM); // someone was just talking, or a card was open
        seenAt = G.t; D.safe = Math.max(0, D.safe - dt);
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
        const lead = !(mx || my) && G.steer();
        scene.steering = !!lead;
        if (mx || my) { target = null; G.dropHold(); }
        else if (lead) {
          target = null; motion.clearTarget();
          const dx = lead[0] / G.Z + cam[0] - D.x, dy = lead[1] / G.Z + cam[1] - (D.y - 12), L = Math.hypot(dx, dy);
          if (L > 18) { mx = dx / L; my = dy / L; }
        }
        else if (target) {
          const npc = target.npc;
          if (npc && Math.hypot(npc.px - D.x, npc.py - D.y) < (npc.reach || 52)) { target = null; talkTo(npc); }
          else {
            const next = target.path && target.path[0] || target;
            const dx = next.x - D.x, dy = next.y - D.y, L = Math.hypot(dx, dy);
            if (L < Math.max(4, sp)) { if (target.path && target.path.length > 1) target.path.shift(); else { const g = target.goal; target = null; if (g && Math.hypot(g.x - D.x, g.y - D.y) < 75) { doHere(g); if (G.scene !== scene || G.busy()) return; } } }
            else { mx = dx / L; my = dy / L; }
          }
        }
        if (mx || my) {
          const L = Math.hypot(mx, my); mx /= L; my /= L;
          const bx = D.x, by = D.y;
          moveBy(mx * sp, my * sp);
          if (lead) { // led along a wall: keep the walking speed instead of creeping
            const left = sp - Math.hypot(D.x - bx, D.y - by);
            if (left > sp * .2 && Math.abs(D.x - bx) < .1 && Math.abs(my) > .15) moveBy(0, Math.sign(my) * left);
            else if (left > sp * .2 && Math.abs(D.y - by) < .1 && Math.abs(mx) > .15) moveBy(Math.sign(mx) * left, 0);
          }
          if (target && Math.hypot(D.x - bx, D.y - by) < sp * .2) {
            // snagged: plan the route again from here once, then give up
            if (!target.retried) { const t2 = routeTo(target.x, target.y, target.npc); target = t2 ? Object.assign(t2, { retried: true, goal: target.goal }) : null; }
            else target = null;
          } else if (target) target.retried = target.retried && Math.hypot(D.x - bx, D.y - by) < sp * .5;
          D.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
          const travelled = Math.hypot(D.x-bx,D.y-by);
          D.step = travelled > .01 ? D.step + travelled / 150 : 0;
        } else D.step = 0;
        D.still = mx || my || D.swing > 0 ? 0 : D.still + dt;
        const calm = D.safe > 0 || D.still > CALM_STILL; // a student who stops to read is left alone
        motion.move(D.x,D.y,D.step > 0,false);
        if (k.ArrowLeft || k.a || k.ArrowRight || k.d || k.ArrowUp || k.w || k.ArrowDown || k.s) motion.clearTarget();
        // zones (doors, exits)
        def.zones.forEach(z => {
          const now = inside(z);
          if (now && !inZone.has(z)) { inZone.add(z); z.fn(z); }
          if (!now) inZone.delete(z);
        });
        if (G.scene !== scene) return; // he went through a door: this town is not on screen any more
        // enemies
        foes.forEach(e => {
          if (e.dead > 0) { e.dead -= dt; if (e.dead <= 0) { e.x = e.hx; e.y = e.hy; e.hp = (FOE_HP[e.type] || 1); } return; }
          e.hurt = Math.max(0, e.hurt - dt); if (calm) e.wt = e.dash = 0;
          const dx = D.x - e.x, dy = D.y - e.y, L = Math.hypot(dx, dy) || 1;
          let vx = e.vx, vy = e.vy; e.vx *= Math.pow(.01, dt); e.vy *= Math.pow(.01, dt);
          e.cd -= dt; e.flee = Math.max(0, (e.flee || 0) - dt);
          let ready = !calm && e.cd <= 0 && inView(e, 24);
          if (ready && L < 115 && !G.S.f.foeTold && (!navigator.webdriver || window.__guard)) { // the very first pest only shows itself: a new player learns what to do before anything hurts
            G.S.f.foeTold = 1; G.save(); ready = false; foes.forEach(o => { o.cd = Math.max(o.cd, 4); }); e.flee = .6; G.toast(G.tr('⚠️ Watch out! Some animals can hurt you. Click them, or press Space, to swing your bag.'), 5000);
          }
          if (e.type === 'soot') { // floats over anything; drifts up to Davis, shows a yellow ring, then puffs at him
            e.ang += dt * .8;
            if (e.flee > 0 || (calm && L < 110)) { vx -= dx / L * 60; vy -= dy / L * 60; }
            else if (e.dash > 0) { e.dash -= dt; vx += e.dx * 190; vy += e.dy * 190; if (e.dash <= 0) e.cd = 2.2; }
            else if (e.wt > 0) { e.wt = Math.max(0, e.wt - dt); if (!e.wt) { e.dash = .5; e.dx = dx / L; e.dy = dy / L; } }
            else if (ready && L < 80) e.wt = .7;
            else if (!calm && L < 230 && L > 62) { vx += dx / L * 55; vy += dy / L * 55; }
            else { vx += Math.cos(e.ang) * 30 + (e.hx - e.x) * .3; vy += Math.sin(e.ang * 1.3) * 30 + (e.hy - e.y) * .3; }
            e.x += vx * dt; e.y += vy * dt;
          } else { // monkey: wanders, then dashes
            if (e.flee > 0) { vx -= dx / L * 90; vy -= dy / L * 90; }
            else if (e.dash > 0) { e.dash -= dt; vx += e.dx * 230; vy += e.dy * 230; }
            else if (e.wt > 0) { e.wt = Math.max(0, e.wt - dt); if (!e.wt) e.dash = .55; }
            else if (L < 115 && ready) { e.wt = .65; e.cd = 2.7; e.dx = dx / L; e.dy = dy / L; }
            else { e.ang += (Math.random() - .5) * dt * 4; vx += Math.cos(e.ang) * 40 + (e.hx - e.x) * .4; vy += Math.sin(e.ang) * 40 + (e.hy - e.y) * .4; }
            const nx = e.x + vx * dt, ny = e.y + vy * dt;
            if (!SOLID.has(tile(Math.floor(nx / T), Math.floor(e.y / T)))) e.x = nx; else e.ang += 2;
            if (!SOLID.has(tile(Math.floor(e.x / T), Math.floor(ny / T)))) e.y = ny; else e.ang += 2;
          }
          if (Math.hypot(D.x - e.x, D.y - e.y) < 24 && !e.hurt) { if (e.dash > 0) ouch(e); else if (!e.wt) e.flee = Math.max(e.flee || 0, .5); } // only a jump hurts, and a jump always shows its yellow ring first
        });
        puffs.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); puffs = puffs.filter(p => p.t > 0);
        // camera
        updateCamera(dt, D.step ? mx : 0, D.step ? my : 0);
      },
      key(k) {
        if (k === ' ') return swing();
        if (k === 'e' || k === 'Enter') { const n = nearNpc(); if (n) talkTo(n); else if (def.onUse) def.onUse(D); else { const s = nearThing(); if (s) s.act(); } }
      },
      click(x, y) {
        const p = pointers.find(p => Math.hypot(p.x - x, p.y - y) < 26);
        if (p) { // one click on the "!" goes there and does it: talk, or go in
          if (p.g.n) { if (Math.hypot(p.g.n.px - D.x, p.g.n.py - D.y) < (p.g.n.reach || 52)) talkTo(p.g.n); else target = routeTo(p.g.x, p.g.y, p.g.n); return; }
          if (Math.hypot(p.g.x - D.x, p.g.y - D.y) < 60) { doHere(p.g); return; }
          target = routeTo(p.g.x, p.g.y); if (target) target.goal = p.g; return;
        }
        let wx = x / G.Z + cam[0], wy = y / G.Z + cam[1];
        const house = G.mode !== 'look' && def.rects.find(r => r.goIn && wx >= r.x * T && wx < (r.x + r.w) * T && wy >= r.y * T && wy < (r.y + r.h) * T);
        if (house) { target = routeTo(house.goIn.x, house.goIn.y); if (target) target.goal = house.goIn; return; }
        // enemies: swing if near
        const foe = foes.find(e => e.dead <= 0 && Math.hypot(e.x - wx, e.y - 20 - wy) < 30);
        if (foe && Math.hypot(foe.x - D.x, foe.y - D.y) < REACH) return swing();
        const n = def.npcs.find(n => !n.hidden && Math.abs(n.px - wx) < Math.max(26,(n.sw || G.npcH(n, def)*.75)/2) && wy > n.py - (G.npcH(n, def)) - 4 && wy < n.py + 8);
        if (n) { if (Math.hypot(n.px - D.x, n.py - D.y) < (n.reach || 52)) talkTo(n); else target = routeTo(n.px, n.py, n); return; }
        if (G.mode === 'look') {
          const r = def.rects.find(r => r.look && wx >= r.x * T && wx < (r.x + r.w) * T && wy >= r.y * T && wy < (r.y + r.h) * T);
          G.setMode(null);
          if (r) { if (r.act) r.act(); else G.say([{ who: 'Davis', text: typeof r.look === 'function' ? r.look() : r.look }]); }
          return;
        }
        target = routeTo(wx, wy);
        if (target) motion.target(target.x,target.y);
      },
      move(x, y) {
        const p = pointers.find(p => Math.hypot(p.x - x, p.y - y) < 26);
        if (p) return G.showTag(p.g.label, x, y);
        const wx = x / G.Z + cam[0], wy = y / G.Z + cam[1];
        const n = def.npcs.find(n => !n.hidden && Math.abs(n.px - wx) < Math.max(26,(n.sw || G.npcH(n, def)*.75)/2) && wy > n.py - (G.npcH(n, def)) - 4 && wy < n.py + 8);
        if (n) return G.showTag(n.name, x, y);
        const r = def.rects.find(r => r.label && wx >= r.x * T && wx < (r.x + r.w) * T && wy >= r.y * T && wy < (r.y + r.h) * T);
        if (r) return G.showTag(r.label, x, y);
        G.hideTag();
      },
      draw(c) {
        const art = def.eveningArt && (def.eveningWhen ? def.eveningWhen() : G.S.f.fbDone) ? def.eveningArt : def.art;
        const im = G.img(art);
        c.save(); c.scale(G.Z, G.Z); c.translate(-cam[0], -cam[1]);
        const near = !G.busy() && nearNpc(), thing = !G.busy() && !near && nearThing();
        if (im) c.drawImage(im, 0, 0, def.w, def.h);
        else { if (!bake) bake = bakeMap(def, grid, cols, rows); c.drawImage(bake, 0, 0, def.w, def.h); }
        if (def.drawUnder) def.drawUnder(c, G.t);
        G.drawSceneMotion(c,def);
        motion.draw(c,false);
        if (!G.busy() && !target) trail().forEach(([x, y], i) => { c.save(); c.globalAlpha = (.95 - i * .08) * (.7 + .3 * Math.sin(G.t * 5 - i * .8)); c.fillStyle = '#ffd94a'; c.strokeStyle = '#5a3a10'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 5.5, 4, 0, 0, 7); c.fill(); c.stroke(); c.restore(); });
        if (near && !near.door) { c.save(); c.strokeStyle = 'rgba(255,227,160,.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(near.px, near.py - 1, 19, 7, 0, 0, 7); c.stroke(); c.restore(); }
        // people, enemies and Davis, back to front
        const list = [];
        def.npcs.forEach(n => { if (!n.hidden) list.push({ y: n.py, f: () => drawNpc(c, n) }); });
        foes.forEach(e => { if (e.dead <= 0) list.push({ y: e.y, f: () => { c.save(); c.translate(e.x + (e.wt > 0 ? Math.sin(G.t * 45) * 3 : 0), e.y); if (e.wt > 0) { c.strokeStyle = '#ffd94a'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 25, 12, 0, 0, 7); c.stroke(); c.fillStyle = '#ffd94a'; c.font = 'bold 22px system-ui'; c.textAlign = 'center'; c.fillText('!', 0, -62); } const fs = FOE_SCALE[e.type] || 1; if (fs !== 1) c.scale(fs, fs); const sheet = 'spr-' + e.type + '-frames.png'; if (G.img(sheet) && G.drawSheet) G.drawSheet(c, sheet, 2, e.type !== 'soot' ? (e.dash > 0 ? 1 : 0) : Math.floor(G.t * 3) % 2, 0, 0, 48); else G.sprite(c, 'spr-' + e.type + '.png', 0, 0, 44, 48, k => G.drawFoe(k, e.type, G.t + e.ang, e.hurt > 0)); c.restore(); } }); });
        list.push({ y: D.y, f: () => drawDavis(c) });
        list.sort((a, b) => a.y - b.y).forEach(o => o.f());
        puffs.forEach(p => { c.fillStyle = `rgba(60,60,70,${p.t})`; c.beginPath(); c.arc(p.x, p.y, 6 + (0.6 - p.t) * 14, 0, 7); c.fill(); });
        if (def.drawOver) def.drawOver(c, G.t);
        // sparkles on things you can talk to (Show button)
        if (G.showWalls) drawColliders(c);
        if (G.showUntil > G.t) { // people, things and doors; what is partly outside the picture gets its star at the edge
          const edge = (x, y) => star(c, Math.max(cam[0] + 14, Math.min(cam[0] + G.VW - 14, x)), Math.max(cam[1] + 14, Math.min(cam[1] + G.VH - 14, y)));
          def.npcs.forEach(n => { if (!n.hidden && inView({ x: n.px, y: n.py }, -30)) edge(n.px, n.py - G.npcH(n, def) - 14); });
          if (G.markerSpots) G.markerSpots().forEach(s => { if (/^npc:/.test(s.id)) return; const r = s.rect || { x: s.cx - 20, y: s.cy - 20, w: 40, h: 40 }; if (r.x < cam[0] + G.VW && r.x + r.w > cam[0] && r.y < cam[1] + G.VH && r.y + r.h > cam[1]) edge(r.x + r.w / 2, Math.max(r.y + Math.min(24, r.h / 2), cam[1] + 20)); });
        }
        c.restore();
        pointers = edgePointers(); if (!G.titleLive) pointers.forEach(p => drawPointer(c, p));
        if (near) G.prompt((near.door ? G.tr('E · enter ') : G.tr('E · talk to ')) + G.tr(near.name));
        else if (thing) G.prompt('E · ' + G.tr(thing.name));
        G.slotLabel(c, art, 480, 524);
      },
      // for tests and scripted scenes
      get davis() { return D; }, get camera() { return cam; }, get walking() { return !!target; }, get foes() { return foes; }, place(x, y, dir) { D.x = x; D.y = y; if (dir) D.dir = dir; updateCamera(); },
      respawn() {
        const p=def.spawns.west || def.spawns.start;
        D.x=p[0]; D.y=p[1]; D.dir=p[2] || 'down'; D.kx=D.ky=0; D.slow=D.swing=0; D.inv=1.6;
        target=null; inZone=new Set(def.zones.filter(z=>inside(z))); motion.reset(D.x,D.y); updateCamera();
        G.S.pos[def.id]=[Math.round(D.x),Math.round(D.y),D.dir];
      },
      goalPins: () => pointers.map(p => ({ x: p.x, y: p.y })),
      walkable: (px, py) => free(px, py), pointerAt: (x, y) => pointers.some(p => Math.hypot(p.x - x, p.y - y) < 26),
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
        c.fillStyle = '#8a5426'; c.fillRect(n.px-8,n.py-30,16,21); c.strokeStyle = '#ffe6a3'; c.lineWidth = 1.5; c.strokeRect(n.px-8,n.py-30,16,21); // a little door: he can go in here
        c.fillStyle = '#ffd94a'; c.beginPath(); c.arc(n.px+4,n.py-19,1.8,0,7); c.fill();
        if (D && Math.hypot(n.px-D.x,n.py-D.y) < 170 && !G.busy()) {
          const say = G.tr('Go in'); c.font = 'bold 11px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(say).width + 12;
          c.fillStyle = 'rgba(33,23,15,.88)'; G.rr(c,n.px-w/2,n.py-4,w,16,5); c.fill(); c.fillStyle = '#ffe6a3'; c.fillText(say,n.px,n.py+4.5);
        }
        c.restore(); return;
      }
      G.idleSprite(c, n.spr, n.px, n.py, n.sw || G.npcH(n, def) * 40 / 56, G.npcH(n, def), n.drawFn ? k => n.drawFn(k, G.t) : k => G.chibi(k, n.pal, n.dir || 'down', 0, n.opts));
      const g = !G.titleLive && goalSpot(), goal = g && g.n === n; // gold ! = the next goal, pale ? = someone else with something for Davis
      if (goal || (n.mark && !G.titleLive && n.mark())) {
        const pose = G.npcPose(n.spr,n.px,n.py,G.npcH(n, def),false);
        const px=n.px+(pose ? pose.offsetX : 0), py=n.py+(pose ? pose.offsetY : 0);
        const y = py - (G.npcH(n, def)) - 14 + Math.sin(G.t * 4) * 3;
        c.fillStyle = goal ? '#ffd94a' : '#fff3d6'; G.rr(c, px - 8, y - 12, 16, 22, 4); c.fill(); c.strokeStyle = '#7a4a10'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#7a2a10'; c.font = 'bold 16px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(goal ? '!' : '?', px, y);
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

  /* ---------- placeholder painting of a map, made once from its rects ---------- */
  function bakeMap(def, grid, cols, rows) {
    const k = document.createElement('canvas'); k.width = def.w; k.height = def.h; const c = k.getContext('2d');
    const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    // grass everywhere
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      c.fillStyle = (x + y) % 2 ? '#7cbf5a' : '#76b955'; c.fillRect(x * T, y * T, T, T);
      if (rnd(x, y) > .7) { c.fillStyle = '#5e9e45'; c.fillRect(x * T + rnd(y, x) * 30, y * T + rnd(x + 1, y) * 30, 4, 6); }
      if (rnd(x + 3, y) > .93) { c.fillStyle = ['#f6e05a', '#f08aa0', '#fff'][Math.floor(rnd(y, x + 2) * 3)]; c.beginPath(); c.arc(x * T + 20, y * T + 20, 3, 0, 7); c.fill(); }
    }
    def.rects.forEach(r => {
      const X = r.x * T, Y = r.y * T, W = r.w * T, H = r.h * T;
      switch (r.t) {
        case 'r': c.fillStyle = '#d9bf8a'; c.fillRect(X, Y, W, H); c.fillStyle = '#cdb07a';
          for (let i = 0; i < r.w * r.h; i++) c.fillRect(X + rnd(i, r.x) * W, Y + rnd(r.y, i) * H, 5, 3); break;
        case 'c': for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) { c.fillStyle = (y % 2) ? '#c99a63' : '#c0915b'; c.fillRect(X + x * T, Y + y * T, T, T); c.fillStyle = '#a97c49'; c.fillRect(X + x * T, Y + y * T + T - 2, T, 2); } break;
        case 'p': c.fillStyle = '#9b8a72'; c.fillRect(X, Y, W, H); c.fillStyle = '#86765f'; for (let y = Y; y < Y + H; y += 10) c.fillRect(X, y, W, 1); break;
        case 'w': c.fillStyle = '#4f9fd0'; c.fillRect(X, Y, W, H); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2;
          for (let y = Y + 12; y < Y + H; y += 22) for (let x = X + (y % 44 ? 0 : 20); x < X + W; x += 44) { c.beginPath(); c.arc(x, y, 8, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); } break;
        case 't': for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
          const cx = X + x * T + 20, cy = Y + y * T + 20;
          c.fillStyle = '#6b4423'; c.fillRect(cx - 4, cy + 4, 8, 14);
          c.fillStyle = '#3f8a3c'; c.beginPath(); c.arc(cx, cy - 2, 19, 0, 7); c.fill();
          c.fillStyle = '#4fa24a'; c.beginPath(); c.arc(cx - 5, cy - 7, 10, 0, 7); c.fill();
        } break;
        case 'f': c.fillStyle = '#8a6a43'; c.fillRect(X + (r.w === 1 ? 16 : 0), Y + (r.h === 1 ? 18 : 0), r.w === 1 ? 8 : W, r.h === 1 ? 6 : H);
          for (let i = 0; i <= Math.max(r.w, r.h); i++) { c.fillStyle = '#6b4c2a'; if (r.w === 1) c.fillRect(X + 14, Y + i * T - 4, 12, 10); else c.fillRect(X + i * T - 4, Y + 14, 10, 16); } break;
        case 'k': c.fillStyle = '#8f8270'; c.fillRect(X, Y, W, H); c.fillStyle = '#5a3d22';
          for (let y = Y + 4; y < Y + H; y += 14) c.fillRect(X + 4, y, W - 8, 6);
          c.fillStyle = '#c7c7cf'; c.fillRect(X + 10, Y, 4, H); c.fillRect(X + W - 14, Y, 4, H); break;
        case 'b': {
          const wallH = Math.min(H * .45, 60);
          c.fillStyle = r.wall || '#e8d2a8'; c.fillRect(X, Y + H - wallH, W, wallH);
          c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(X, Y + H - wallH, W, 6);
          c.fillStyle = r.roof || '#b5543a'; c.fillRect(X - 6, Y, W + 12, H - wallH);
          c.fillStyle = 'rgba(255,255,255,.12)'; for (let y = Y + 8; y < Y + H - wallH; y += 14) c.fillRect(X - 6, y, W + 12, 3);
          // windows
          for (let x = X + 24; x < X + W - 30; x += 56) { c.fillStyle = '#4a6b8a'; c.fillRect(x, Y + H - wallH + 16, 22, 22); c.fillStyle = '#f2e6c4'; c.fillRect(x + 10, Y + H - wallH + 16, 2, 22); }
          if (r.label) { c.font = 'bold 18px Georgia'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,248,230,.95)'; c.fillText(r.label, X + W / 2, Y + (H - wallH) / 2 + 6); }
          break;
        }
        case 'D': c.fillStyle = '#5a3a1a'; G.rr(c, X + 4, Y - 26, W - 8, H + 22, 8); c.fill(); c.fillStyle = '#2a1a0a'; c.fillRect(X + 10, Y - 18, W - 20, H + 12);
          c.fillStyle = '#ffd94a'; c.font = '13px Georgia'; c.textAlign = 'center'; c.fillText('▲', X + W / 2, Y + H - 4); break;
        case 's': { c.fillStyle = '#8a6a43'; c.fillRect(X + 4, Y + H - 20, W - 8, 18);
          for (let i = 0; i < r.w * 2; i++) { c.fillStyle = i % 2 ? '#f2e6c4' : (r.col || '#d2452f'); c.fillRect(X + i * 20, Y, 20, H - 22); }
          if (r.label) { c.font = 'bold 13px Georgia'; c.textAlign = 'center'; c.fillStyle = '#2b2116'; c.fillText(r.label, X + W / 2, Y + H - 6); } break; }
        case 'z': c.fillStyle = '#8a5a30'; c.fillRect(X + 2, Y + 4, W - 4, H - 8); c.fillStyle = '#a97040'; c.fillRect(X + 2, Y + 4, W - 4, 8); break;
        case 'W': c.fillStyle = '#d8cbb0'; c.fillRect(X, Y, W, H); c.fillStyle = '#b8a888'; c.fillRect(X, Y + H - 6, W, 6); break;
      }
      if (r.paint) r.paint(c, X, Y, W, H);
    });
    return k;
  }
})();
