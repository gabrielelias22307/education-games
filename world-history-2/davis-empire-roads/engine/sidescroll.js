/* Davis Unit 4 slice · landmark scenes: side-view King's Quest rooms (Timewalker style) that scroll sideways.
   G.makeSide(def):
     def.panels     picture slots, painted left to right; each is drawn def.panelW wide and 540 high
     def.paint      placeholder painting for panel i when its picture is missing: paint(c, i, x0)
     def.hotspots   [{id, name, x, y, w, h, at, look, act(), use(itemId) -> true if it worked, draw(c, t), hidden()}]
                    x, y, w, h are in scene pixels; at = where Davis stands to use it
   Click the ground to walk, click a thing to walk over and use it. Pick an item in the bar, then click a thing to use it there. */
(function () {
  const G = window.G;

  G.makeSide = function (def) {
    const totalW = def.panels.length * def.panelW;
    let D, cam = 0, pending = null, hoverHs = null, quiet = false;
    const regionAt = x => (def.regions || []).find(r => x >= r.from && x < r.to);
    const vis = h => !h.hidden || !h.hidden();
    const hsAt = (wx, wy) => def.hotspots.filter(vis).reverse().find(h => wx >= h.x && wx <= h.x + h.w && wy >= h.y && wy <= h.y + h.h);

    function act(h) {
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
      D.tx = Math.max(def.minX, Math.min(def.maxX, x)); pending = then || null;
      if (Math.abs(D.tx - D.x) < 6) { D.tx = null; const p = pending; pending = null; if (p) p(); }
    }

    const scene = {
      def,
      enter(arg) {
        D = { x: arg === 'right' ? def.maxX - 40 : def.startX, tx: null, face: 1, walk: 0 };
        if (G.S.pos[def.id] && arg !== 'fresh') D.x = G.S.pos[def.id][0];
        cam = Math.max(0, Math.min(totalW - 960, D.x - 480));
        quiet = !!regionAt(D.x)?.quiet;
        G.setPlace(def.name); G.bar(true); G.song(quiet ? null : def.song);
        G.setGoal(def.goal ? def.goal() : '');
        if (def.onEnter) def.onEnter();
      },
      leave() { G.S.pos[def.id] = [Math.round(D.x)]; G.save(); },
      update(dt) {
        const beforeX = D.x;
        const k = Object.assign({}, G.keys, G.touchKeys);
        let dir = 0;
        if (k.ArrowLeft || k.a) dir = -1; else if (k.ArrowRight || k.d) dir = 1;
        if (dir) { D.tx = null; pending = null; D.x = Math.max(def.minX, Math.min(def.maxX, D.x + dir * 190 * dt)); D.face = dir; D.walk += dt * 9; }
        else if (D.tx != null) {
          const d = D.tx - D.x, s = 190 * dt;
          D.face = d > 0 ? 1 : -1; D.walk += dt * 9;
          if (Math.abs(d) <= s) { D.x = D.tx; D.tx = null; D.walk = 0; const p = pending; pending = null; if (p) p(); }
          else D.x += Math.sign(d) * s;
        } else D.walk = 0;
        for(const b of (def.barriers || [])) {
          if ((!b.open || !b.open()) && beforeX <= b.at && D.x > b.at) {D.x=b.at;D.tx=null;pending=null;G.keys={};G.touchKeys={};if(b.onBlock)b.onBlock();}
        }
        const nowQuiet=!!regionAt(D.x)?.quiet;if(nowQuiet!==quiet){quiet=nowQuiet;G.song(quiet?null:def.song);}
        cam = Math.max(0, Math.min(totalW - 960, D.x - 480));
        if (def.onUpdate) def.onUpdate(dt, D);
      },
      key(k) {
        if (k === 'e' || k === 'Enter') {
          const nearby = def.hotspots.filter(vis).filter(h => Math.abs(h.at - D.x) < 90)
            .sort((a,b) => Math.abs(a.at-D.x)-Math.abs(b.at-D.x));
          if (nearby.length === 1) act(nearby[0]);
          else if (nearby.length > 1) G.choose('Davis', 'What would you like to interact with?', nearby.map(h => ({text:h.name,fn:()=>act(h)})));
        }
      },
      click(x, y) {
        const wx = x + cam, h = hsAt(wx, y);
        if (h) { walkTo(h.at, () => { D.face = (h.x + h.w / 2) >= D.x ? 1 : -1; act(h); }); return; }
        if (G.mode === 'look') { G.setMode(null); G.say([{ who: 'Davis', text: def.lookAround }]); return; }
        if (G.S.sel) { G.S.sel = null; G.drawInv(); }
        walkTo(wx);
      },
      move(x, y) {
        const h = hsAt(x + cam, y); hoverHs = h;
        if (h) G.showTag((G.S.sel ? 'Use ' + G.ITEMS[G.S.sel].name + ' on ' : G.mode === 'look' ? 'Look at ' : '') + h.name, x, y); else G.hideTag();
      },
      draw(c) {
        c.save(); c.translate(-cam, 0);
        def.panels.forEach((slot, i) => {
          const x0 = i * def.panelW; if (x0 > cam + 960 || x0 + def.panelW < cam) return;
          const im = G.img(slot);
          if (im) c.drawImage(im, x0, 0, def.panelW, 540);
          else { c.save(); c.beginPath(); c.rect(x0, 0, def.panelW, 540); c.clip(); def.paint(c, i, x0); c.restore(); }
          G.slotLabel(c, slot, x0 + def.panelW / 2, 20);
        });
        // things and people, then Davis (in front)
        def.hotspots.filter(vis).forEach(h => { if (h.draw) h.draw(c, G.t); });
        G.sprite(c, 'spr-davis-side.png', D.x, def.groundY, def.davisH * .62, def.davisH, k => G.sideDavis(k, def.davisH, D.walk), D.face < 0);
        if (!quiet && G.showUntil > G.t) def.hotspots.filter(vis).forEach(h => {
          const x = h.x + h.w / 2, y = h.y + Math.min(30, h.h / 2), a = (G.t * 6) % 6.28;
          c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffe14a';
          c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 5 : 13; c.lineTo(Math.cos(i * .785) * r, Math.sin(i * .785) * r); } c.fill(); c.restore();
        });
        if (G.showWalls) def.hotspots.filter(vis).forEach(h => { c.strokeStyle = 'red'; c.strokeRect(h.x, h.y, h.w, h.h); c.fillStyle = 'red'; c.fillRect(h.at - 2, def.groundY - 4, 4, 8); });
        c.restore();
        if (!quiet && G.drawGuide) G.drawGuide(c, cam, 0);
        // edge arrows
        c.font = '28px serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,217,74,.9)';
        if (cam > 10) c.fillText('◀', 22, 300);
        if (cam < totalW - 970) c.fillText('▶', 938, 300);
      },
      isQuiet: () => !!regionAt(D.x)?.quiet,
      get davis() { return D; }, walkTo, act
    };
    return scene;
  };
})();
