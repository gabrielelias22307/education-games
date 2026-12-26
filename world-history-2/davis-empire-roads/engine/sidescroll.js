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
      || (wy >= def.groundY - FLOOR && !(G.S.sel || G.mode === 'look') ? def.hotspots.filter(vis).find(h => h.id === 'exit' && contains(h,wx,wy)) || null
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
        cam = Math.max(0, Math.min(totalW - 960, D.x - 480));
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
            if(!b._told || clicked){b._told=true;clicked=false;G.keys={};G.touchKeys={};if(b.onBlock)b.onBlock();}
          }
          else if(b._told && D.x < b.at-80) b._told=false;
        }
        const nowQuiet=!!regionAt(D.x)?.quiet;if(nowQuiet!==quiet){quiet=nowQuiet;G.song(quiet?null:def.song);}
        cam = Math.max(0, Math.min(totalW - 960, D.x - 480));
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
        if (G.mode === 'look') { G.setMode(null); G.say([{ who: 'Davis', text: def.lookAround }]); return; }
        if (G.S.sel) { G.S.sel = null; G.drawInv(); }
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
        if (!quiet && G.drawGuide) G.drawGuide(c, cam, 0);
        // edge arrows
        c.font = '28px serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,217,74,.9)';
        if (cam > 10) c.fillText('◀', 22, 300);
        if (cam < totalW - 970) c.fillText('▶', 938, 300);
      },
      respawn() {
        D.x=def.startX; D.y=def.groundY; D.tx=null; D.ty=null; D.walk=0; pending=null;
        cam=Math.max(0,Math.min(totalW-960,D.x-480));
        quiet=!!regionAt(D.x)?.quiet; motion.reset(D.x,D.y);
        G.S.pos[def.id]=[Math.round(D.x),Math.round(D.y)];
      },
      isQuiet: () => !!regionAt(D.x)?.quiet,
      get davis() { return D; }, get cam() { return cam; }, totalW, walkTo, act
    };
    return scene;
  };
})();
