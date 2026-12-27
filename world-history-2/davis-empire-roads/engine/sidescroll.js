/* Davis Unit 4 slice · landmark scenes: side-view King's Quest rooms (Timewalker style) that scroll sideways.
   G.makeSide(def):
     def.panels     picture slots, painted left to right; each is drawn def.panelW wide and 540 high
     def.paint      placeholder painting for panel i when its picture is missing: paint(c, i, x0)
     def.hotspots   [{id, name, x, y, w, h, at, look, act(), use(itemId) -> true if it worked, draw(c, t), hidden()}]
                    x, y, w, h are in scene pixels; at = where Davis stands to use it
   Click the ground to walk, click a thing to walk over and use it. Pick an item in the bar, then click a thing to use it there. */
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
    let D, cam = 0, pending = null, hoverHs = null, quiet = false, edge = 0, clicked = false;
    const motion = G.makeMotionTrack(true);
    const regionAt = x => (def.regions || []).find(r => x >= r.from && x < r.to);
    const vis = h => !h.hidden || !h.hidden();
    const contains=(b,x,y)=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h;
    // the floor band belongs to walking: a click there walks Davis to that spot unless it lands on a person
    // (big objects such as the engine, the bales or the cargo used to swallow floor clicks and pull Davis back to them)
    const FLOOR = 46;
    const hsAt = (wx, wy) => def.hotspots.filter(vis).reverse().find(h=>h.actorBounds && contains(h.actorBounds,wx,wy))
      || (wy >= def.groundY - FLOOR && G.mode !== 'look' ? def.hotspots.filter(vis).find(h => h.id === 'exit' && contains(h,wx,wy)) || null
        : def.hotspots.filter(vis).reverse().find(h => contains(h,wx,wy)));

    // a long walk speeds up: after half a second Davis hurries, so an empty stretch of floor is short
    let run = 0, gait = 1;
    function pace(dt) { run += dt; const v = 190 + 150 * Math.max(0, Math.min(1, (run - .5) / .5)); gait = v / 190; return v; }
    // the camera follows softly; without dt it jumps straight to Davis
    function aim(dt) {
      const x = Math.max(0, Math.min(totalW - 960, (shown && shown.t < .95 ? shown.x : D.x) - 480));
      cam = !dt || !G.motionEnabled() || (Math.abs(x - cam) > 700 && !shown) ? x : Math.abs(x - cam) < .3 ? x : cam + (x - cam) * (1 - Math.exp(-(shown ? 5.5 : 9) * dt));
    }
    // what E uses: whoever stands next to Davis, people before things. The way out only counts right at the door.
    function nearest() {
      let best = null, rank = 1e9;
      def.hotspots.filter(vis).forEach(h => {
        if (!h.name || h.w <= 0 || (!h.act && !h.look)) return;
        const b = h.actorBounds || h;
        if (h.id === 'exit') { if (D.x > Math.min(h.x + h.w, def.minX + 45)) return; }
        const d = Math.min(Math.abs(h.at - D.x), Math.max(b.x - D.x, 0, D.x - (b.x + b.w)));
        if (d > 75) return;
        const r = (h.actorBounds ? 0 : 1000) + d * 10 + Math.abs(b.x + b.w / 2 - D.x) * .1;
        if (r < rank) { rank = r; best = h; }
      });
      return best;
    }
    // "Look what you did": when the goal changes, the picture glides to the next thing and back. Any key or click ends it.
    let shown = null, lastGoal = null;
    const gates = (def.barriers || []).map(b => ({ b, open: null, t: 9 }));
    function reveal(dt) {
      gates.forEach(g => { const o = !!(g.b.open && g.b.open()); if (g.open === false && o) { g.t = 0; G.sfx('door'); } g.open = o; g.t += dt; });
      const now = def.goal ? def.goal() : ''; const fresh = lastGoal !== null && now !== lastGoal; lastGoal = now;
      if (shown) { shown.t += dt; if (shown.t > 1.7 || D.tx != null || D.walk || Object.values(G.keys).some(Boolean)) shown = null; }
      if (!fresh || !G.motionEnabled() || G.phone || quiet || (navigator.webdriver && !window.__reveal)) return;
      const p = goalPin(); if (!p || p.h.id === 'exit') return;
      const gate = gates.find(g => g.t < .5), b = p.h.actorBounds || p.h, x = gate ? gate.b.at : b.x + b.w / 2;
      shown = { t: 0, x: Math.abs(x - D.x) > 380 ? x : D.x, at: b.x + b.w / 2, y: Math.max(120, b.y + Math.min(60, b.h / 2)) }; G.sfx('glass');
    }
    // a rope across the way in; it drops when the way is open
    function drawGates(c) {
      gates.forEach(({ b, open, t }) => {
        if (open && t > .9) return;
        const y = def.groundY + 2, x0 = b.at + 34, x1 = x0 + 104, k = open ? Math.min(1, t / .8) : 0;
        c.save(); c.globalAlpha = 1 - k; c.lineCap = 'round';
        c.strokeStyle = '#4a3018'; c.lineWidth = 8; const sag = 26 + k * 70; c.beginPath(); c.moveTo(x0, y - 78); c.quadraticCurveTo((x0 + x1) / 2, y - 78 + sag * 1.6, x1, y - 78 + k * 60); c.stroke();
        c.strokeStyle = '#c29a5e'; c.lineWidth = 4; c.stroke();
        [x0, x1].forEach(x => { c.fillStyle = '#0005'; c.beginPath(); c.ellipse(x, y + 1, 17, 5, 0, 0, 7); c.fill(); const g = c.createLinearGradient(x - 6, 0, x + 6, 0); g.addColorStop(0, '#3a2414'); g.addColorStop(.4, '#8a5f38'); g.addColorStop(1, '#2c1a0e'); c.fillStyle = g; G.rr(c, x - 7, y - 92, 14, 93, 3); c.fill(); });
        c.restore();
      });
    }
    // the yellow "!" over the next person or thing; at the edge of the picture when it is further along
    let pin = null;
    function goalPin() {
      const g = G.guideTarget && G.guideTarget(); if (!g) return null;
      const list = def.hotspots.filter(vis), h = list.find(h => h.name === g.label && h.w > 0) || list.slice().reverse().find(h => h.w > 0 && contains(h, g.x, g.y)); if (!h) return null;
      const b = h.actorBounds || h, x = b.x + b.w / 2 - cam, y = Math.max(74, Math.min(400, b.y - 26));
      if (x >= 60 && x <= 900) return { h, x, y: x < 330 ? Math.max(y, 190) : y, a: Math.PI / 2, over: true, label: g.label };
      return { h, x: x < 60 ? 40 : 920, y: 226, a: x < 60 ? Math.PI : 0, label: g.label };
    }
    const canLeft = () => cam > 10, canRight = () => cam < totalW - 970;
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
      if (h.id === 'exit' && G.mode !== 'look') return goOut();
      if (G.mode === 'look') { G.setMode(null); G.say([{ who: 'Davis', text: typeof h.look === 'function' ? h.look() : h.look }]); return; }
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
        shown = null; lastGoal = null; gates.forEach(g => { g.open = null; g.t = 9; }); run = 0;
        G.setView(1); aim();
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
        const lead = !dir && G.steer();
        if (dir) G.dropHold();
        if (lead) { D.tx = null; pending = null; const off = lead[0] + cam - D.x; if (Math.abs(off) > 22) dir = Math.sign(off); }
        const vertical = k.ArrowUp || k.w ? -1 : k.ArrowDown || k.s ? 1 : 0;
        if(vertical){D.ty=null;D.y=Math.max(def.groundY-48,Math.min(def.groundY+14,D.y+vertical*75*dt));D.walk+=dt;}
        if (dir) { D.tx = null; D.ty = null; pending = null; clicked = false; D.x = Math.max(def.minX, Math.min(def.maxX, D.x + dir * pace(dt) * dt)); D.face = dir; D.walk += dt * gait; }
        else if (D.tx != null) {
          const d = D.tx - D.x, s = Math.min(pace(dt), Math.max(150, Math.abs(d) * 2.6)) * dt;
          D.face = d > 0 ? 1 : -1; D.walk += dt * gait;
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
            if(!b._told || clicked){b._told=true;clicked=false;G.keys={};G.touchKeys={};if(b.onBlock)b.onBlock();}
          }
          else if(b._told && D.x < b.at-80) b._told=false;
        }
        const nowQuiet=!!regionAt(D.x)?.quiet;if(nowQuiet!==quiet){quiet=nowQuiet;G.song(quiet?null:def.song);}
        reveal(dt); aim(dt);
        if(D.ty!=null && !vertical){const dy=D.ty-D.y; D.y+=Math.sign(dy)*Math.min(Math.abs(dy),75*dt); if(Math.abs(dy)<1)D.ty=null;else D.walk+=dt;}
        if (Math.hypot(D.x-beforeX,D.y-beforeY) < .01) D.walk = 0;
        if (Math.abs(D.x-beforeX) < .01) run = 0;
        motion.move(D.x,D.y,D.walk > 0,quiet);
        if (dir) motion.clearTarget();
        if (def.onUpdate) def.onUpdate(dt, D);
      },
      key(k) {
        if (k === 'e' || k === 'Enter') {
          const art = G.artsHere && G.artsHere().find(a => Math.abs(a.x - D.x) < 45); if (art) return G.findArt(art.id); // a treasure right here comes before the people
          const h = nearest(); if (!h) return;
          const b = h.actorBounds || h; D.face = b.x + b.w / 2 >= D.x ? 1 : -1; D.tx = null; pending = null; act(h);
        }
      },
      click(x, y) {
        // the arrows at the sides are buttons: walk on that way, with the chosen item still in hand
        if (Math.abs(y - 290) < 34 && ((x < 48 && canLeft()) || (x > 912 && canRight()))) { D.ty = null; walkTo(D.x + (x < 480 ? -620 : 620)); return; }
        const wx = x + cam, h = pin && Math.hypot(pin.x - x, pin.y - y) < 26 ? pin.h : hsAt(wx, y);
        if (h) { D.ty = null; walkTo(standAt(h), () => { D.face = (h.x + h.w / 2) >= D.x ? 1 : -1; act(h); }); return; }
        if (G.mode === 'look') { G.setMode(null); G.say([{ who: 'Davis', text: def.lookAround }]); return; }
        walkTo(wx); D.ty=Math.max(def.groundY-48,Math.min(def.groundY+14,y));
      },
      move(x, y) {
        const h = hsAt(x + cam, y); hoverHs = h;
        if (h) G.showTag((G.S.sel ? 'Use ' + G.ITEMS[G.S.sel].name + ' on ' : G.mode === 'look' ? 'Look at ' : '') + h.name, x, y); else G.hideTag();
      },
      draw(c) {
        G.sidePeopleScale=G.sideScaleFor(def);
        c.save(); c.translate(-cam, 0);
        def.panels.forEach((slot, i) => {
          const x0 = i * def.panelW; if (x0 > cam + 960 || x0 + def.panelW < cam) return;
          const im = G.img(slot);
          if (im) c.drawImage(im, x0, 0, def.panelW, 540);
          else { c.save(); c.beginPath(); c.rect(x0, 0, def.panelW, 540); c.clip(); def.paint(c, i, x0); c.restore(); }
          G.slotLabel(c, slot, x0 + def.panelW / 2, 20);
        });
        G.drawSceneMotion(c,def);
        motion.draw(c,quiet);
        // Scenery first; people sorted by foot position so crossing depth reads naturally.
        G.sideActorQueue=[];
        def.hotspots.filter(vis).forEach(h=>{if(h.draw){G.sideActorHotspot=h;h.draw(c,G.t);}});
        G.sideActorHotspot=null;
        if (!G.phone) drawGates(c);
        if (shown && shown.t > .25) { const q = (shown.t - .25) % .7 / .7; c.save(); c.globalAlpha = 1 - q; c.strokeStyle = '#ffd94a'; c.lineWidth = 5; c.beginPath(); c.arc(shown.at, shown.y, 30 + q * 70, 0, 7); c.stroke(); c.restore(); }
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
        if (G.showWalls) {
          // side scenes have no solid pictures at all: only the ends of the floor and story gates stop Davis
          c.save();
          def.hotspots.filter(vis).forEach(h => { c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.5; c.strokeRect(h.x, h.y, h.w, h.h); c.setLineDash([]); c.fillStyle = '#00e0ff'; c.fillRect(h.at - 2, def.groundY - 6, 4, 12);
            if (h.actorBounds) { c.strokeStyle = '#2060ff'; c.lineWidth = 2; const b = h.actorBounds; c.strokeRect(b.x, b.y, b.w, b.h); } });
          c.fillStyle = 'rgba(255,230,0,.25)'; c.fillRect(def.minX, def.groundY - 46, def.maxX - def.minX, 60);
          c.fillStyle = '#ff3030'; [def.minX, def.maxX].forEach(x => c.fillRect(x - 3, def.groundY - 260, 6, 280));
          (def.barriers || []).forEach(b => { const open = b.open && b.open(); c.fillStyle = open ? 'rgba(0,208,0,.8)' : 'rgba(255,0,0,.85)'; c.fillRect(b.at - 4, def.groundY - 300, 8, 320); });
          c.fillStyle = '#ffe600'; c.fillRect(D.x - 9, D.y - 5, 18, 9);
          c.restore();
        }
        c.restore();
        pin = !quiet && !G.busy() ? goalPin() : null; if (pin) G.drawPin(c, pin.x, pin.y, pin.a, pin.label, pin.over);
        // edge arrows
        const arrow = (x, d) => { const over = !G.busy() && G.mouse && Math.abs(G.mouse[1] - 290) < 34 && Math.abs(G.mouse[0] - x) < 26; c.save(); c.translate(x, 290); c.scale(d * (over ? 1.12 : 1), over ? 1.12 : 1);
          c.fillStyle = 'rgba(32,24,14,.78)'; c.strokeStyle = '#cfad70'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 20, 0, 7); c.fill(); c.stroke();
          c.fillStyle = '#ffd94a'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -10); c.lineTo(-6, 10); c.closePath(); c.fill(); c.restore(); };
        if (canLeft()) arrow(26, -1);
        if (canRight()) arrow(934, 1);
        const near = !G.busy() && !quiet && nearest();
        const art = !G.phone && !G.busy() && !quiet && G.artsHere && G.artsHere().find(a => Math.abs(a.x - D.x) < 45);
        if (art) G.prompt('E · ' + G.tr('pick up')); else if (near) G.prompt((near.actorBounds ? G.tr('E · talk to ') : 'E · ') + G.tr(near.name));
      },
      respawn() {
        D.x=def.startX; D.y=def.groundY; D.tx=null; D.ty=null; D.walk=0; pending=null;
        aim();
        quiet=!!regionAt(D.x)?.quiet; motion.reset(D.x,D.y);
        G.S.pos[def.id]=[Math.round(D.x),Math.round(D.y)];
      },
      isQuiet: () => !!regionAt(D.x)?.quiet,
      get davis() { return D; }, get cam() { return cam; }, totalW, walkTo, act
    };
    return scene;
  };
})();
