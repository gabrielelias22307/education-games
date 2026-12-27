/* Davis Unit 4 slice · the world map (Mario 3 style): places are dots joined by paths.
   Davis hops from dot to dot. Locked dots show a padlock; items earned in a place open new paths.
   Content: G.WORLD = { art, song, nodes: { id: { x, y, name, icon, open(), lockText, enter() } }, links: [[a, b], ...], land: [[x,y,...], ...] } */
(function () {
  const G = window.G;
  let W, at, moving = null, hover = null;

  const open = id => { const n = W.nodes[id]; return !n.open || n.open(); };
  const linkOpen = ([a, b]) => open(a) && open(b);
  const neighbours = id => W.links.filter(l => l.includes(id)).map(l => l[0] === id ? l[1] : l[0]);

  function path(from, to) { // breadth-first search over open dots
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const n = q.shift(); if (n === to) break;
      for (const m of neighbours(n)) if (!(m in prev) && open(m)) { prev[m] = n; q.push(m); }
    }
    if (!(to in prev)) return null;
    const p = []; for (let n = to; n; n = prev[n]) p.unshift(n);
    return p.slice(1);
  }

  function hopTo(list, enter) { if (list && list.length) { moving = { list, t: 0, from: at, enter }; G.sfx('step'); } }
  function enterHere() {
    const n = W.nodes[at];
    if (n.enter) n.enter(); else G.toast(n.lockText || n.name);
  }

  let cameAt = 0;
  G.scenes.world = {
    enter() {
      cameAt = performance.now();
      G.setView(1); W = G.WORLD; at = G.S.node in W.nodes ? G.S.node : 'alex'; moving = null;
      document.getElementById('worldNodes')?.remove();
      const nodes = document.createElement('div'); nodes.id = 'worldNodes'; nodes.setAttribute('aria-label', G.tr('World map'));
      Object.entries(W.nodes).forEach(([id,n]) => {
        const b = document.createElement('button'); b.type='button'; b.dataset.node=id;
        b.style.left=(n.x-22)+'px'; b.style.top=(n.y-22)+'px';
        b.setAttribute('aria-label',G.tr(n.name)); b.setAttribute('aria-disabled',String(!open(id))); b.title=G.tr(n.name);
        b.onclick=e=>{e.stopPropagation();if(!G.busy())G.scenes.world.click(n.x,n.y);};
        b.onfocus=b.onpointerenter=()=>G.showTag(G.tr(n.name),n.x,n.y-30);
        b.onblur=b.onpointerleave=()=>G.hideTag(); nodes.appendChild(b);
      });
      if (W.reflection) { const reflection=document.createElement('div');reflection.id='worldReflection';reflection.textContent=G.tr(W.reflection());nodes.appendChild(reflection); }
      G.$('stage').appendChild(nodes);
      G.setPlace('World map · Unit 4: Industry, Nations and Empires');
      G.setGoal(W.goal());
      G.bar(true); G.$('bar').classList.add('onmap'); G.song(W.song);
      if (W.onEnter) W.onEnter();
    },
    leave() { document.getElementById('worldNodes')?.remove(); G.$('bar').classList.remove('onmap'); },
    update(dt) {
      if (moving) {
        moving.t += dt * 3.2;
        if (moving.t >= 1) {
          at = moving.list.shift(); G.S.node = at; G.save(); moving.from = at; moving.t = 0;
          if (!moving.list.length) { const go = moving.enter; moving = null; if (go) return enterHere(); // one click goes there and in
            G.showTag(W.nodes[at].name, W.nodes[at].x, W.nodes[at].y - 30); setTimeout(G.hideTag, 1200); }
          else G.sfx('step');
        }
      }
    },
    key(k) {
      if (moving) return;
      if ((k === 'Enter' || k === 'e' || k === ' ') && (!navigator.webdriver || window.__guard) && performance.now() - cameAt < 700) return; // one Enter too many at the end of a story does not send him straight back
      if (k === 'Enter' || k === 'e' || k === ' ') return enterHere();
      const d = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }[k];
      if (!d) return;
      const me = W.nodes[at]; let best = null, bs = 0.25;
      for (const m of neighbours(at)) {
        const n = W.nodes[m], dx = n.x - me.x, dy = n.y - me.y, L = Math.hypot(dx, dy), s = (dx * d[0] + dy * d[1]) / L;
        if (s > bs) { bs = s; best = m; }
      }
      if (!best) return;
      if (!open(best)) { G.sfx('no'); G.toast('🔒 ' + W.nodes[best].name + ': ' + W.nodes[best].lockText); return; }
      hopTo([best]);
    },
    click(x, y) {
      if (moving) return;
      const ids = Object.keys(W.nodes), on = id => Math.hypot(W.nodes[id].x - x, W.nodes[id].y - y);
      const id = ids.find(id => on(id) < 24) || ids.find(id => { const n = W.nodes[id]; return open(id) && Math.abs(n.x - x) < 62 && Math.abs(n.y + (n.big ? 38 : 35) - y) < 11; }); // the badge, or the name under it
      if (!id) return;
      if (id === at) return enterHere();
      if (!open(id)) { G.sfx('no'); G.toast('🔒 ' + W.nodes[id].name + ': ' + W.nodes[id].lockText); return; }
      const p = path(at, id); if (p) hopTo(p, true); else G.toast('No open path there yet.');
    },
    move(x, y) {
      hover = null;
      for (const id in W.nodes) { const n = W.nodes[id]; if (Math.hypot(n.x - x, n.y - y) < 22) hover = id; }
      if (hover) G.showTag(W.nodes[hover].name + (open(hover) ? '' : ' 🔒'), x, y); else G.hideTag();
    },
    draw(c) {
      const t = G.t, im = G.img(W.art);
      if (im) { const sh = im.width * 540 / 960; c.drawImage(im, 0, (im.height - sh) / 2, im.width, sh, 0, 0, 960, 540); } // cover: trims top and bottom
      else {
        // placeholder sea and land
        const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#5fb3d9'); g.addColorStop(1, '#2f7fb0');
        c.fillStyle = g; c.fillRect(0, 0, 960, 540);
        c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2;
        for (let y = 20; y < 540; y += 36) for (let x = (y / 36 % 2) * 30; x < 960; x += 60) {
          c.beginPath(); c.arc(x + Math.sin(t + y) * 3, y, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        }
        W.land.forEach(poly => {
          c.fillStyle = '#e9d9a6'; c.beginPath(); c.moveTo(poly[0], poly[1]);
          for (let i = 2; i < poly.length; i += 2) c.lineTo(poly[i], poly[i + 1]);
          c.closePath(); c.fill(); c.strokeStyle = '#a3864f'; c.lineWidth = 3; c.stroke();
          c.fillStyle = '#7fbf6a'; c.save(); c.clip();
          for (let i = 0; i < poly.length; i += 2) { c.beginPath(); c.arc(poly[i] * .7 + poly[(i + 4) % poly.length] * .3, poly[i + 1] * .7 + poly[(i + 5) % poly.length] * .3, 26, 0, 7); c.fill(); }
          c.restore();
        });
        (W.labels || []).forEach(([txt, x, y]) => { c.fillStyle = 'rgba(70,50,20,.55)'; c.font = 'italic bold 18px Georgia'; c.textAlign = 'center'; c.fillText(txt, x, y); });

      }
      // paths
      W.links.forEach(l => {
        const a = W.nodes[l[0]], b = W.nodes[l[1]], on = linkOpen(l);
        const L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.floor(L / 13);
        for (let i = 1; i < n; i++) {
          const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
          c.fillStyle = on ? '#fffbe8' : 'rgba(80,70,60,.45)';
          c.beginPath(); c.arc(x, y, on ? 3.2 : 2.4, 0, 7); c.fill();
          if (on) { c.strokeStyle = '#7a5a2a'; c.lineWidth = 1; c.stroke(); }
        }
      });
      // dots
      for (const id in W.nodes) {
        const n = W.nodes[id], on = open(id), here = id === at;
        const r = n.big ? 18 : 15, pic = G.img('node-' + (on ? id : 'locked') + '.png');
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(n.x, n.y + 6, r, r * .5, 0, 0, 7); c.fill();
        if (pic) { // painted icon on a cream badge: red rim = open, gold = finished, gray = locked
          const R = n.big ? 24 : 21, s = on ? R * 1.75 : R * 1.25;
          c.fillStyle = on ? '#fff6dc' : '#b9b2a4'; c.beginPath(); c.arc(n.x, n.y, R, 0, 7); c.fill();
          c.strokeStyle = '#3a2412'; c.lineWidth = 6; c.stroke();
          c.strokeStyle = on ? (n.done && n.done() ? '#ffc928' : '#e8503a') : '#8d8577'; c.lineWidth = 3.5; c.stroke();
          c.drawImage(pic, n.x - s / 2, n.y - s / 2, s, s);
        } else {
        c.fillStyle = on ? (n.done && n.done() ? '#f3c34a' : '#e8503a') : '#8d8577';
        G.rr(c, n.x - r, n.y - r, r * 2, r * 2, 6); c.fill();
        c.strokeStyle = on ? '#fff3c4' : '#5d574d'; c.lineWidth = 3; c.stroke();
        c.font = '17px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(on ? n.icon : '🔒', n.x, n.y + 1);
        }
        c.textAlign = 'center'; c.textBaseline = 'middle';
        if (here || hover === id || on) {
          c.font = 'bold 13px Georgia'; c.lineWidth = 4; c.strokeStyle = 'rgba(30,20,10,.85)'; c.fillStyle = '#fff8e6';
          c.strokeText(n.name, n.x, n.y + r + 20); c.fillText(n.name, n.x, n.y + r + 20);
        }
      }
      // Davis
      let dx = W.nodes[at].x, dy = W.nodes[at].y;
      if (moving) { const b = W.nodes[moving.list[0]]; dx += (b.x - dx) * moving.t; dy += (b.y - dy) * moving.t; }
      const hop = moving ? Math.sin(moving.t * Math.PI) * 10 : Math.abs(Math.sin(t * 3)) * 2;
      G.sprite(c, 'spr-davis-down.png', dx, dy - 10 - hop, 34, 48, k => G.chibi(k, G.PAL.davis, 'down', moving ? t : 0, { bag: true }));
      c.font = '12px system-ui'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.9)';
      c.fillText('Arrows or click: travel · Tab: choose a place · Enter: travel or enter', 480, 530);
      G.slotLabel(c,W.art,480,500);
    }
  };
})();
