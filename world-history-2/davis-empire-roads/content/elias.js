/* Davis Unit 4 · Mr. Elias, the time-traveling history teacher (Claude, 2026-12-25).
   Gabriel: "surprise character he meets along the way who painted himself across time" and
   "the jokes need to be pretty straight forward. esl kids have limited language skills".
   One gold-framed painting of Mr. Elias stands on each of the six maps. Talk to it and he climbs out, tells a joke
   about his bald head or his lost hat, says one true thing about the place, and climbs back in.
   Students can find the paintings in any order; the sixth one gives the ending (green painted hair and a slice of pizza).
   The Congo is not a place for that joke: when it is the sixth, he asks Davis to find him somewhere else for the ending.
   Writing rule: short sentences, everyday words, no idioms and no wordplay. Spanish and Dari: content/elias-locales.js. */
(function () {
  const G = window.G, T = 40, ME = 'Mr. Elias';
  const f = k => !!G.S.f[k];
  const say = (lines, done) => G.say(lines.map(([who, text]) => ({ who, text })), done);

  /* ---------- pictures: loaded here, so the picture list in content/assets.js stays as it is ---------- */
  const TRIM = {
    'spr-elias.png': { width: 192, height: 192, trim: { x: 44, y: 14, w: 104, h: 178 } }, 'spr-elias-hair.png': { width: 192, height: 192, trim: { x: 44, y: 2, w: 104, h: 190 } },
    'spr-elias-painting.png': { width: 192, height: 240, trim: { x: 16, y: 0, w: 160, h: 238 } }, 'spr-elias-canvas.png': { width: 192, height: 240, trim: { x: 16, y: 0, w: 160, h: 238 } }, 'spr-elias-painting-hair.png': { width: 192, height: 240, trim: { x: 16, y: 0, w: 160, h: 238 } }
  };
  G.ASSET_BOUNDS = Object.assign(G.ASSET_BOUNDS || {}, TRIM);
  const load = (slot, src) => { const im = new Image(); im.slot = slot; im.onload = () => { G.imgs[slot] = im; }; im.src = 'assets/play/' + src; };
  Object.keys(TRIM).forEach(n => load(n, n));
  ['face-elias', 'face-elias-hair'].forEach(n => load(n + '.png', n + '.webp'));

  /* ---------- where the paintings stand (x, y in tiles; side: which way he steps out when both sides are free) and what he says ---------- */
  const PLACES = {
    manchester: { x: 34, y: 20, side: -1, lines: [
      [ME, 'It rains a lot here. I have no hair, so my head is cold.'],
      ['Davis', 'Where is your hat?'],
      [ME, 'A rat took my hat. Now the rat has a hat, and I do not.'],
      [ME, 'Look at the big mill. Children work there all day. That is not funny.']] },
    delhi: { x: 14, y: 12, side: -1, lines: [
      [ME, 'The sun is very hot. My head is red like a tomato.'],
      ['Davis', 'Where is your hat?'],
      [ME, 'A monkey took my hat. It looks better on the monkey.'],
      [ME, 'Machines in England make cheap cloth. Now many weavers here have no work.']] },
    teahills: { x: 22, y: 25, side: -1, lines: [
      [ME, 'I drank ten cups of tea today. I will not sleep tonight.'],
      ['Davis', 'Where is your hat?'],
      [ME, 'The wind took my hat. Now it is on top of a mountain.'],
      [ME, 'Workers here pick the tea by hand. A company in London owns the garden.']] },
    goldcoast: { x: 23, y: 25, side: 1, lines: [
      [ME, 'A bird sat on my head today. It thought my head was an egg.'],
      ['Davis', 'Where is your hat?'],
      [ME, 'A crab took my hat. Now the crab lives in it.'],
      [ME, 'Farmers here grow cocoa. We make chocolate from cocoa. But Britain rules this land.']] },
    congo: { x: 30, y: 20, side: -1, lines: [
      ['Davis', 'Where is your hat?'],
      [ME, 'A crocodile ate my hat. I ran away very fast.'],
      ['Davis', 'Are you okay?'],
      [ME, 'Yes. But many people here are not okay. King Leopold’s men force them to work for rubber.'],
      [ME, 'I have no joke about that. Please listen to Mama Nsimba.']] },
    berlin: { x: 20, y: 20, side: 1, lines: [
      [ME, 'I bought a new hat! But the hat is small, and my head is big.'],
      ['Davis', 'Where is your hat now?'],
      [ME, 'I gave it to a cat. The cat sleeps in it.'],
      [ME, 'Germany is a new country this year. Before, it was many small states.']] }
  };
  const IDS = Object.keys(PLACES);
  const FIRST = [
    ['Davis', 'This man looks like Mr. Elias, my history teacher.'],
    [ME, 'Hello, Davis!'],
    ['Davis', 'The painting can talk!']];
  const FIRST_OUT = [
    [ME, 'I can walk, too!'],
    [ME, 'I have a magic paintbrush. I paint a picture of me. Then I can visit that place and time.'],
    ['Davis', 'Who is teaching your class today?'],
    [ME, 'Oh no. I forgot my class!']];
  const AGAIN = [['Davis', 'Mr. Elias? You are here, too?'], [ME, 'Yes! I painted myself here, too.']];
  const FIND_ALL = [ME, 'I made six paintings of me. Can you find them all?'];
  const BYE = [ME, 'Goodbye, Davis! I am going back into my painting.'];
  const REPEAT = [[ME, 'I am a painting now. Paintings do not talk.'], ['Davis', 'You are talking now.'], [ME, 'Oh no.']];
  const LATER = [ME, 'You found all six paintings! Go and find me in another place. I have a surprise for you.'];
  const PLAN = [
    ['Davis', 'I found all six paintings!'],
    [ME, 'Good job, Davis! Now I have a plan. I do not need a hat.'],
    [ME, 'I will paint hair on my head!']];
  const HAIR = [
    [ME, 'How do I look?'],
    ['Davis', 'Mr. Elias, your hair is green.'],
    [ME, 'Green? I love it! You found me six times, so here is some pizza.']];
  const COUNT = ['You found 1 of 6 paintings of Mr. Elias.', 'You found 2 of 6 paintings of Mr. Elias.', 'You found 3 of 6 paintings of Mr. Elias.',
    'You found 4 of 6 paintings of Mr. Elias.', 'You found 5 of 6 paintings of Mr. Elias.', 'You found all 6 paintings of Mr. Elias!'];

  G.ITEMS.elias_pizza = { name: 'Pizza slice', icon: '🍕', img: 'item-elias_pizza.png', food: 2, look: 'A slice of pizza from Mr. Elias. It is still hot.', eat: 'Davis eats the pizza. It is very good.' };

  if (G.CUTSCENES) G.CUTSCENES['elias-party'] = { title: ME, sound: 'right', shots: [{ img: 'cs-elias-party.png', cap: HAIR[2][1], pan: 'in', hold: 7 }] };

  const found = id => f('elias_' + id), count = () => IDS.filter(found).length;
  G.eliasFound = count;
  const hair = () => f('eliasHair');
  function dress() { G.FACES[ME] = hair() ? 'face-elias-hair.png' : 'face-elias.png'; }
  dress();

  IDS.forEach(id => {
    const p = PLACES[id], sc = G.scenes[id]; if (!sc) return;
    const d = sc.def, tall = Math.round((d.charH || 56) * 1.5);
    let jump = null, walk = null, splash = [], busy = false, side = p.side;
    const art = { id: 'eliasart', name: 'a strange painting', x: p.x, y: p.y, reach: 70, sh: tall, sw: Math.round(tall * .8), spr: 'spr-elias-painting.png',
      look: 'A painting in a gold frame. The man in it is bald. He looks like my history teacher.', talk: meet };
    const man = { id: 'elias', name: ME, x: p.x + p.side * 2, y: p.y, hidden: true, spr: 'spr-elias.png', look: 'Mr. Elias, my history teacher. He has paint on his jacket.', talk() { } };
    d.npcs.push(art, man);

    const paint = () => { art.spr = !man.hidden ? 'spr-elias-canvas.png' : hair() ? 'spr-elias-painting-hair.png' : 'spr-elias-painting.png'; man.spr = hair() ? 'spr-elias-hair.png' : 'spr-elias.png'; };
    const home = () => ({ x: art.px, y: art.py + 2 }), spot = () => ({ x: art.px + side * 72, y: art.py + 6 });
    function drops(x, y) {
      const COL = ['#46be5a', '#46a0dc', '#f0c43c', '#e24a3c'];
      for (let i = 0; i < 18; i++) splash.push({ x, y, vx: (Math.random() - .5) * 190, vy: -60 - Math.random() * 130, col: COL[i % 4], r: 2.5 + Math.random() * 3, t0: G.t });
      G.sfx('poof');
    }
    function move(from, to, then) {
      jump = { from, to, t0: G.t, then }; man.px = from.x; man.py = from.y;
      drops(art.px, art.py - tall * .55);
    }
    function out() { man.hidden = false; paint(); move(home(), spot()); }
    function back() { move(spot(), home(), () => { man.hidden = true; paint(); }); }

    // he steps out on the side away from Davis, and Davis steps to the front so the frame never hides him
    function takePlaces() {
      const D = sc.davis, open = s => sc.walkable(art.px + s * 72, art.py + 6);
      const away = D.x > art.px ? -1 : 1;
      side = open(away) && open(-away) ? away : p.side;
      const x = art.px - side * 66, y = art.py + 8;
      if (sc.walkable(x, y)) walk = { from: { x: D.x, y: D.y }, to: { x, y }, t0: G.t };
    }
    function meet() {
      if (busy) return;
      if (found(id)) {
        if (count() < IDS.length || hair() || id === 'congo') return say(REPEAT);
        busy = true; takePlaces();
        return say(AGAIN, () => { out(); say(PLAN, finale); });
      }
      busy = true; takePlaces();
      const first = !f('eliasMet'), all = count() === IDS.length - 1, last = all && id !== 'congo';
      const lines = (first ? FIRST_OUT : []).concat(p.lines, last ? PLAN : all ? [LATER, BYE] : first ? [FIND_ALL, BYE] : [BYE]);
      say(first ? FIRST : AGAIN, () => { out(); say(lines, last ? finale : finish); });
    }
    function finale() {
      G.S.f.eliasHair = 1; dress(); paint(); drops(man.px, man.py - 70);
      const pizza = () => say([BYE], () => { G.give('elias_pizza', true); finish(); });
      // the pizza picture speaks his last line; without cut-scenes he says it in the talk box
      if (G.csEnabled && G.csEnabled() && G.img('cs-elias-party.png')) say(HAIR.slice(0, 2), () => G.cutscene('elias-party', pizza));
      else say(HAIR, pizza);
    }
    function finish() {
      G.S.f.eliasMet = 1; G.S.f['elias_' + id] = 1; G.save(); busy = false;
      back(); G.toast('🎨 ' + COUNT[count() - 1], 4000);
    }

    // a new visit always starts with him inside the painting
    const enter = sc.enter;
    sc.enter = function () { busy = false; jump = null; walk = null; splash = []; man.hidden = true; dress(); paint(); return enter.apply(this, arguments); };
    // the jump runs on the drawing clock, because the map itself pauses while people talk
    const under = d.drawUnder;
    d.drawUnder = (c, t) => {
      if (under) under(c, t);
      if (walk) {
        const k = G.motionEnabled && !G.motionEnabled() ? 1 : Math.min(1, (G.t - walk.t0) / .4);
        sc.place(walk.from.x + (walk.to.x - walk.from.x) * k, walk.from.y + (walk.to.y - walk.from.y) * k, side > 0 ? 'right' : 'left');
        if (k >= 1) walk = null;
      }
      if (!jump) return;
      const k = G.motionEnabled && !G.motionEnabled() ? 1 : Math.min(1, (G.t - jump.t0) / .55);
      man.px = jump.from.x + (jump.to.x - jump.from.x) * k;
      man.py = jump.from.y + (jump.to.y - jump.from.y) * k - Math.sin(k * Math.PI) * 34;
      if (k >= 1) { const j = jump; jump = null; man.px = j.to.x; man.py = j.to.y; if (j.then) j.then(); }
    };
    const over = d.drawOver;
    d.drawOver = (c, t) => {
      if (over) over(c, t);
      if (G.motionEnabled && !G.motionEnabled()) { splash = []; return; }
      splash = splash.filter(s => G.t - s.t0 < .9);
      splash.forEach(s => { const a = G.t - s.t0; c.globalAlpha = Math.max(0, 1 - a / .9); c.fillStyle = s.col; c.beginPath(); c.arc(s.x + s.vx * a, s.y + s.vy * a + 260 * a * a, s.r, 0, 7); c.fill(); });
      c.globalAlpha = 1;
    };
  });
})();
