/* Davis Unit 4 slice · expansion 1: Europe, Manchester 1842 (Unit 4.1 The Industrial Revolution).
   Story chain:
     World map: Alexandria -> Manchester (open from the start, so students choose Delhi or Manchester first)
     Manchester (cozy map): Martha by the workers' houses asks Davis to take a dinner pail to her granddaughter Annie in the mill
     Canal wharf: chase two rats out of the cotton -> the bargeman gives a sack of raw cotton for the mill (word: raw materials)
     Hartley's Mill (landmark, side view): Mr. Pike the timekeeper signs for the cotton, lets Davis in, hands him an oil can
       -> Mr. Hughes oils the steam engine; the line shaft runs smooth (word: steam engine)
       -> Annie takes her dinner and gives Davis her fines slip for Martha (word: factory system)
     Martha's flashback: guided conversation + recap + quick check -> journal page + locomotive drawing (word: locomotive)
     The locomotive drawing opens the road to Berlin (4.2 Nationalism)
   People and the mill are fictional. Dates, laws and numbers are standard World History II content; Gabriel to check. */
(function () {
  const G = window.G, T = 40, S = G.S;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);

  /* ---------- items ---------- */
  Object.assign(G.ITEMS, {
    pail: { name: 'Dinner pail', icon: '🥣', img: 'item-pail.png', look: 'A small tin pail with a lid: bread, a bit of cheese and cold tea. Annie’s dinner.' },
    cotton: { name: 'Raw cotton sack', icon: '🧺', img: 'item-cotton.png', look: 'A sack of raw cotton, still full of seeds and bits of leaf. The bale it came from was stamped “New Orleans.”',
      word: 'Raw materials', def: 'natural things used to make products. In 1842 most of Britain’s raw cotton came from the American South, grown by enslaved people.' },
    oilcan: { name: 'Oil can', icon: '🛢️', img: 'item-oilcan.png', look: 'A brass oil can with a long thin spout, for the engine’s moving parts.',
      word: 'Steam engine', def: 'a machine that burns coal to boil water; the steam pushes parts that turn wheels. James Watt’s improved engines powered factories.' },
    slip: { name: 'Fines slip', icon: '🧾', img: 'item-slip.png', look: 'A paper slip from the mill office: “A. Platt, piecer. Talking at work: fined 2d.” Two pennies is a lot when you earn a few shillings a week.',
      word: 'Factory system', def: 'making goods in large buildings with machines, workers, set hours and strict rules, instead of at home by hand.' },
    drawing: { name: 'Locomotive drawing', icon: '📜', img: 'item-drawing.png', look: 'A folded drawing of a steam locomotive, made by Martha’s son Will. Engines like this were sold across Europe.',
      word: 'Locomotive', def: 'a steam engine on wheels that pulls a train. The Liverpool and Manchester Railway opened in 1830.' }
  });
  Object.assign(G.FACES, { Martha: 'face-martha.png', Bargeman: 'face-bargeman.png', Tom: 'face-newsboy.png', 'Mr. Pike': 'face-timekeeper.png',
    'Mr. Hughes': 'face-engineer.png', Annie: 'face-annie.png', Overseer: 'face-overseer.png' });

  // Recover rewards if a refresh interrupted the conversation that delivered them.
  [['pail', f('metMartha') && !f('gotSlip')], ['cotton', f('gotCotton') && !f('millIn')], ['oilcan', f('gotOil') && !f('engineFixed')],
    ['slip', f('gotSlip') && !f('manDone') && !f('manFbPending')], ['drawing', f('gotDrawing')]]
    .forEach(([id, owed]) => { if (owed && !G.has(id)) G.give(id, true); });

  /* ---------- goal line and hints ---------- */
  const ratsLeft = () => Math.max(0, 2 - ((S.f.chased_rat || 0) - (S.f.ratBase || 0)));
  function step() {
    if (!f('manDone')) {
      if (!f('metMartha')) return 'martha';
      if (!f('gotCotton')) return !f('metBarge') ? 'barge' : ratsLeft() ? 'rats' : 'bargeBack';
      if (!f('millIn')) return 'pike';
      if (!f('engineFixed')) return 'engine';
      if (!f('beltFixed') && !f('gotSlip')) return 'belts';
      if (!f('gotSlip')) return 'annie';
      return 'bring';
    }
    return 'done';
  }
  const GOALS = {
    martha: 'Somebody in Manchester has a story. Look around the workers’ houses.',
    barge: 'The mill gate is shut to strangers. Find a reason to go in.',
    rats: () => ratsLeft() > 1 ? 'Pests are chewing the cotton on the wharf. (2 left)' : 'Pests are chewing the cotton on the wharf. (1 left)',
    bargeBack: 'The wharf is clear. Someone will be pleased.',
    pike: 'Now you have business at the mill.',
    engine: 'The whole mill is shaking. Find out why.',
    belts: 'The big spinning machines have stopped. Help get the power flowing again.',
    annie: 'Annie still hasn’t had her dinner.',
    bring: 'Martha is waiting for news of Annie.',
    done: 'Manchester is done. The road to Berlin is open on the world map.'
  };
  const goalText = () => { const g = GOALS[step()]; return typeof g === 'function' ? g() : g; };
  const refreshGoal = () => G.setGoal(goalText());
  const HINTS = {
    martha: ['Someone near the little brick houses is waiting for help.', 'Look in the lower left of Manchester, in front of the terraced houses.', 'Walk to Martha by the terraces and press E, or click her.'],
    barge: ['The mill needs cotton to run. Where does the cotton arrive?', 'The canal wharf is at the bottom of the map.', 'Walk down the lane to the wharf and talk to the bargeman beside the cotton bales.'],
    rats: ['Something is nibbling the cotton.', 'The rats run around the wharf near the bales.', 'Walk close to a rat and press Space (or 👜 Swing) to chase it off. Two rats will do.'],
    bargeBack: ['The rats are gone. Someone will be pleased.', 'The bargeman is by the bales on the wharf.', 'Talk to the bargeman again. He will give you a sack of cotton for the mill.'],
    pike: ['Mills always need more cotton.', 'Go into the mill through the big door at the top of the map. Mr. Pike stands at the gate.', 'In the mill yard, pick the raw cotton sack in your satchel, then click Mr. Pike.'],
    engine: ['Every machine in the mill is driven by one engine.', 'The engine house is in the middle of the mill scene.', 'Pick the oil can in your satchel, then click the steam engine (or Mr. Hughes).'],
    belts: ['The engine runs, but the power isn’t reaching the machines.', 'The line shaft runs along the ceiling past the engine. Mr. Hughes knows how it works.', 'Click the line shaft (or talk to Mr. Hughes), then put the steps in order: from the coal to the spinning mules.'],
    annie: ['Annie has not eaten since six this morning.', 'The spinning room is at the far right of the mill.', 'Pick the dinner pail in your satchel, then click Annie.'],
    bring: ['Martha will want to know how Annie is.', 'Leave the mill and go to Martha by the terraces.', 'Walk out of the mill on the left, then talk to Martha. She will take the slip.'],
    done: ['Your journal has a new page.', 'The exit is at the left end of the main street.', 'Walk off the left edge of the street, then pick Berlin on the world map.']
  };
  const PLACES = {
    martha: { x: 7 * T + 20, y: 25 * T + 36, label: 'Martha' },
    barge: { x: 31 * T, y: 25 * T + 20, label: 'Bargeman' },
    rats: { x: 28 * T, y: 25 * T + 20, label: 'Rats' },
    bargeBack: { x: 31 * T, y: 25 * T + 20, label: 'Bargeman' },
    bring: { x: 7 * T + 20, y: 25 * T + 36, label: 'Martha' },
    done: { x: 30, y: 15 * T + 20, label: 'World map' }
  };
  const MILL_SPOTS = { pike: 'pike', engine: 'hughes', belts: 'shaft', annie: 'annie', bring: 'exit', done: 'exit', martha: 'exit', barge: 'exit', rats: 'exit', bargeBack: 'exit' };

  G.holdEvents = () => G.sceneName === 'manchester' && step() === 'rats'; // one thing at a time: no rally while the rats run
  const prevGuide = G.guideTarget;
  G.guideTarget = function () {
    const k = step();
    if (G.sceneName === 'manchester' && k === 'rats' && G.scene.davis) { // the nearest rat, wherever it runs
      const D = G.scene.davis, rat = (G.scene.foes || []).filter(e => e.type === 'rat' && e.dead <= 0).sort((a, b) => Math.hypot(a.x - D.x, a.y - D.y) - Math.hypot(b.x - D.x, b.y - D.y))[0];
      if (rat) return { x: rat.x, y: rat.y, label: 'Rats', foe: rat };
    }
    if (G.sceneName === 'manchester') return PLACES[k] || { x: 24 * T + 40, y: 11 * T, label: 'Mill door' };
    if (G.sceneName === 'mill') {
      const h = G.scene.def.hotspots.find(h => h.id === MILL_SPOTS[k]);
      return h && { x: h.x + h.w / 2, y: h.y + h.h / 2, label: h.name };
    }
    return prevGuide && prevGuide();
  };
  const prevHint = G.hint;
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    if (G.sceneName !== 'manchester' && G.sceneName !== 'mill') return prevHint();
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + HINTS[step()][level]]]);
  };

  /* ---------- world map: Manchester and Berlin ---------- */
  const W = G.WORLD.nodes;
  delete W.manchester.open;
  Object.assign(W.manchester, { name: 'Manchester, England · 1842', big: true, done: () => f('manDone'), enter: () => G.go('manchester', 'west') });
  Object.assign(W.berlin, { open: () => f('manDone'), lockText: 'Finish Manchester to open the road to Berlin.', enter: berlin });
  const prevWorldGoal = G.WORLD.goal;
  G.WORLD.goal = () => !f('fbDone') && !f('manDone') ? 'Pick a place: Delhi in Asia or Manchester in Europe.'
    : f('manDone') && !f('fbDone') ? 'Berlin is open. Delhi in Asia is waiting too.'
    : f('fbDone') && !f('manDone') ? 'Manchester in Europe is waiting. ' + prevWorldGoal()
    : f('berlinFbDone') && f('teaFbDone') ? 'You finished every place! You can visit any place again.'
    : G.openPlaces();
  // every open place whose story is not finished
  G.openPlaces = () => 'Still waiting for you: ' + Object.values(G.PLACES).filter(P => !f(P.done) && (!W[P.node].open || W[P.node].open())).map(P => P.name).join(' · ');
  function berlin() {
    G.panel(`<h2>🏛️ Berlin, Prussia</h2>
      <p>Will’s drawing shows the kind of engine British works sold all over Europe. In Berlin, the Borsig works built its first locomotive in <b>1841</b>, and the German states were soon laying railways of their own.</p>
      <p>In 1842 there is no country called Germany yet, only dozens of German states. Railways, factories and a shared language would help pull them together.</p>`);
    G.note('In 1842 there was no single Germany, only many German states. Railways and industry helped tie them together.');
  }

  /* ---------- Manchester, 1842: the cozy top-down map ---------- */
  const rects = [
    { t: 't', x: 0, y: 0, w: 48, h: 1 },
    { t: 'W', x: 0, y: 1, w: 1, h: 13 }, { t: 'W', x: 0, y: 17, w: 1, h: 9 },
    { t: 'r', x: 0, y: 14, w: 45, h: 3 },                              // the main street, cobbled
    { t: 'r', x: 22, y: 11, w: 5, h: 3 },                              // the mill yard lane
    { t: 'r', x: 28, y: 17, w: 3, h: 8 },                              // the lane down to the canal
    { t: 'r', x: 1, y: 17, w: 15, h: 2 },                              // the lane in front of the terraces
    { t: 'b', x: 2, y: 1, w: 10, h: 11, label: 'Chapel', roof: '#5a5a66', wall: '#b8a890', look: 'A plain stone chapel. On Sundays it is the only quiet place in town; some children learn to read at Sunday school here.' },
    { t: 'b', x: 13, y: 0, w: 22, h: 12, label: 'Hartley’s Cotton Mill', roof: '#4a4a52', wall: '#a2503a', look: 'Six floors of red brick and rows of windows. Hundreds of people work inside. People call Manchester “Cottonopolis.”' },
    { t: 'D', x: 24, y: 11, w: 2, h: 1, label: 'Mill gate (go in)' },
    { t: 'b', x: 35, y: 1, w: 2, h: 11, label: 'Mill chimney', roof: '#3a3a40', wall: '#8a4030', look: 'The mill chimney. Smoke pours out day and night. The whole town smells of coal.' },
    { t: 's', x: 37, y: 5, w: 6, h: 7, label: 'Coal yard', col: '#2b2b30', look: 'Heaps of coal brought in by canal and rail. Coal boils the water that drives the engine.' },
    { t: 'f', x: 37, y: 12, w: 6, h: 1 },
    { t: 'p', x: 43, y: 1, w: 2, h: 13 }, { t: 'p', x: 43, y: 17, w: 2, h: 10 },
    { t: 'k', x: 45, y: 0, w: 2, h: 32, label: 'Railway to Liverpool', look: 'The Liverpool and Manchester Railway, opened in 1830: the first railway between two cities where steam trains carried passengers and goods.' },
    { t: 'x', x: 47, y: 0, w: 1, h: 32 },
    { t: 'b', x: 2, y: 17, w: 13, h: 8, label: 'Workers’ terraced houses', roof: '#6a3a2a', wall: '#9a4a36', look: 'Rows of small brick houses built back to back, quick and cheap, for the mill workers. Whole families share two rooms.' },
    { t: 'x', x: 17, y: 19, w: 1, h: 1, label: 'Street pump', look: 'The one water pump for the whole street. In 1832 cholera spread through Manchester from dirty water like this.',
      paint: (c, X, Y) => { c.fillStyle = '#4a4a52'; c.fillRect(X + 14, Y + 2, 12, 34); c.fillRect(X + 22, Y + 8, 14, 5); c.fillStyle = '#7a8a9a'; c.fillRect(X + 10, Y + 34, 20, 4); } },
    { t: 'b', x: 19, y: 17, w: 8, h: 7, label: 'Mill office', roof: '#4a3a30', wall: '#c8b49a', look: 'The mill office. Wages are paid here on Saturdays, minus any fines.' },
    { t: 'p', x: 14, y: 24, w: 30, h: 3 },                             // the wharf (stone)
    { t: 's', x: 31, y: 22, w: 6, h: 2, label: 'Cotton bales', col: '#efe8d8', look: 'Bales of raw cotton just off the barge, stamped “New Orleans.” They crossed the Atlantic to Liverpool, then came up by canal.' },
    { t: 'z', x: 37, y: 23, w: 4, h: 2, label: 'Crane', look: 'A wooden hand crane for lifting bales off the barges.' },
    { t: 'w', x: 0, y: 27, w: 47, h: 5, label: 'The canal', look: 'The canal. Since the Bridgewater Canal opened in 1761, barges have brought cheap coal into Manchester. Now they bring cotton too.' },
    { t: 'z', x: 30, y: 27, w: 7, h: 2, label: 'Barge', look: 'A long, narrow canal barge, pulled by a horse along the towpath.' },
    { t: 'r', x: 1, y: 25, w: 14, h: 2 }
  ];
  const man = G.makeTopdown({
    id: 'manchester', name: 'Manchester, England · 1842', art: 'map-manchester.png', eveningArt: 'map-manchester-evening.png', eveningWhen: () => f('manDone'), song: 'manchester', charH: 76,
    w: 1920, h: 1280, rects,
    spawns: { start: [1 * T + 20, 15 * T + 20, 'right'], west: [1 * T + 20, 15 * T + 20, 'right'], mill: [24 * T + 40, 12 * T + 10, 'down'] },
    foes: [{ type: 'rat', x: 22, y: 25 }, { type: 'rat', x: 27, y: 26 }, { type: 'rat', x: 40, y: 26 }, { type: 'soot', x: 13, y: 12 }, { type: 'soot', x: 38, y: 13 }],
    ouchText: 'Ouch! Rats and soot sprites slow you down. Press Space (or 👜 Swing) to chase them off.',
    goal: goalText,
    zones: [
      { x: 0, y: 14, w: 1, h: 3, fn: () => { G.sfx('door'); G.S.node = 'manchester'; G.go('world'); } },
      { x: 24, y: 11, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('mill', 'fresh'); } }
    ],
    npcs: [
      { id: 'martha', accepts: ['slip'], name: 'Martha', x: 7, y: 25, reach: 70, pal: { skin: '#e8c0a0', hair: '#bdb6aa', top: '#5a4a6a', bottom: '#4a3a3a' }, opts: { scarf: '#8a8a7a' }, spr: 'spr-martha.png',
        mark: () => !f('metMartha') || (G.has('slip') && !f('manDone')),
        look: 'A woman of about fifty in a gray shawl, sitting on a doorstep. Her hands are rough and quick.', talk: talkMartha },
      { id: 'barge', name: 'Bargeman', x: 31, y: 25, reach: 70, pal: { skin: '#d8a080', hair: '#5a3a20', top: '#3a5a7a', bottom: '#4a4038' }, spr: 'spr-bargeman.png',
        mark: () => f('metMartha') && !f('gotCotton'),
        look: 'A big man in a blue jacket and a flat cap, guarding a pile of cotton bales.', talk: talkBarge },
      { id: 'tom', name: 'Tom', x: 20, y: 16, pal: { skin: '#f0c8a8', hair: '#8a5a2a', top: '#7a6a50', bottom: '#3a3a40' }, spr: 'spr-newsboy.png',
        look: 'A newsboy with a bundle of papers under his arm.', talk: talkTom }
    ],
    onEnter() {
      if (f('manFbPending') && !f('manDone')) { startFlashback(); return; }
      if (!f('seenMan')) {
        set('seenMan');
        say([['Davis', 'Coal smoke, rain, and a noise like a thousand sewing machines. So this is the Industrial Revolution.'],
          ['Davis', 'A woman is sitting by the little brick houses. She looks at the mill again and again. Something is wrong.']]);
      }
    }
  });
  G.scenes.manchester = man;

  function talkMartha() {
    if (f('manDone')) return G.placeOwed('manchester') ? G.placeEnd('manchester') : G.storyAgain('Martha', G.MARTHA_FB, () => say([['Martha', 'Mind how you go, lad. And if you meet Will’s engines on your travels, wave for me.']]));
    if (G.has('slip')) {
      return say([['Martha', 'You saw our Annie? A fines slip… two pennies for talking. Two pennies is bread for a day.'],
        ['Martha', 'Sit down, lad. I started in a mill younger than Annie. I’ll tell you how it all came to be, from the village to these chimneys.']],
        () => { G.take('slip'); startFlashback(); });
    }
    if (!f('metMartha')) {
      set('metMartha'); set('gotPail');
      return say([['Martha', 'You’re not from round here, love. Nobody in Manchester has shoes that clean.'],
        ['Davis', 'I’m… visiting. Is everything OK?'],
        ['Martha', 'No, lad. My granddaughter Annie forgot her dinner. She’s twelve. She went to the mill at six, and she works till seven tonight.'],
        ['Martha', 'They won’t let me through the gate. I’m too old for the mill now. They might let you in if you have business there. Will you take her this pail?']],
        () => { G.give('pail'); refreshGoal(); });
    }
    say([['Martha', f('millIn') ? 'Annie’s in the spinning room, at the top of the mill. Bless you.' : 'The gate only opens for workers and deliveries. The cotton comes up the canal; maybe the wharf can help you.']]);
  }
  function talkBarge() {
    if (f('gotCotton')) return say([['Bargeman', 'Liverpool and back, every week. This cotton has seen more of the world than I have.']]);
    if (!f('metBarge')) {
      set('metBarge'); S.f.ratBase = S.f.chased_rat || 0; G.save();
      return say([['Bargeman', 'Watch yourself, lad, the wharf’s crawling with rats. They nest in the bales and chew the cotton to bits.'],
        ['Davis', 'Where does all this cotton come from?'],
        ['Bargeman', 'Across the ocean from New Orleans, in America, to Liverpool. Then up here by canal. Most of the cotton in Manchester comes from the American South.'],
        ['Bargeman', 'Picked by enslaved people, they say. Britain freed the enslaved in its own colonies years ago, but the mills still buy what slavery grows.'],
        ['Bargeman', 'Chase off a couple of those rats and I’ll find you a job. Hartley’s mill is waiting on a sample sack.']], refreshGoal);
    }
    if (ratsLeft()) return say([['Bargeman', ratsLeft() > 1 ? 'Still two rats at my bales! Give them a swing of that bag.' : 'One more rat at my bales! Give it a swing of that bag.']]);
    set('gotCotton');
    say([['Bargeman', 'That’s enough. The others will hide now. Good lad. Here: a sample sack for Hartley’s mill.'],
      ['Bargeman', 'Take it to Mr. Pike at the mill gate. He signs for every pound of cotton that goes in.']],
      () => { G.give('cotton'); refreshGoal(); G.note('In 1842 most of Britain’s raw cotton came from the American South, grown by enslaved people.'); });
  }
  function talkTom() {
    const n = (S.f.tomTalk || 0) % 3; S.f.tomTalk = n + 1; G.save();
    say([[['Tom', 'Northern Star! Read all about it! Parliament said no to the Charter! Three million names on the petition, and they said no!'],
      ['Tom', 'The Chartists want every man to have the vote, not just the rich. My dad signed. He can’t vote, but he can sign.'],
      ['Tom', 'I sell papers so I don’t have to go in the mill. Mind the rats by the canal; they’re as big as cats.']][n]]);
    if (n === 0) G.note('1842: the Chartists’ petition for votes for all men had over 3 million signatures. Parliament rejected it.');
  }

  /* ---------- Hartley's Mill: landmark adventure, side view ---------- */
  const GY = 500, PW = 810;
  const pals = {
    pike: [{ skin: '#e8c0a0', hair: '#4a3a30', top: '#2a2a30', bottom: '#2a2a30' }, {}],
    hughes: [{ skin: '#7a4a2c', hair: '#1c120a', top: '#6a5a40', bottom: '#3a3a40' }, {}],
    annie: [{ skin: '#f0c8a8', hair: '#a0602a', top: '#7a8a9a', bottom: '#7a8a9a' }, { robe: true }],
    overseer: [{ skin: '#e0b090', hair: '#3a2a1a', top: '#4a3a5a', bottom: '#3a3a3a' }, {}]
  };
  const person = (who, x, h = 180, flip = true) => c => G.sprite(c, 'spr-' + who + '-side.png', x, GY, h * .62, h,
    k => { if (flip) k.scale(-1, 1); G.sidePerson(k, pals[who][0], h, 0, pals[who][1]); });
  const millDef = {
    id: 'mill', name: 'Hartley’s Cotton Mill · Manchester, 1842', song: 'mill',
    panels: ['mill-1.png', 'mill-2.png', 'mill-3.png'], panelW: PW, groundY: GY, davisH: 190, startX: 140, minX: 60, maxX: 2360,
    goal: goalText,
    get lookAround() { return f('millIn') ? 'Belts, wheels and spinning machines as far as I can see. The noise is so loud people talk with their hands.' : 'A walled yard, a clock tower and a gate. Nobody gets in without business here.'; },
    noUse: () => 'That doesn’t help here. Think about who needs what in the mill.',
    onEnter() {
      if (!f('seenMill')) { set('seenMill'); setTimeout(() => G.toast('Click people and things to talk, look and give. With keys: walk, then press E.', 5000), 400); }
    },
    paint: paintMill,
    // the mill door stops Davis until Mr. Pike signs for the cotton, and says why (it used to stop him without a word)
    barriers: [{ at: 700, open: () => f('millIn'), onBlock: () => say([['Davis', G.S.inv.includes('cotton')
      ? 'The mill door is locked. I have the cotton sack. I should give it to Mr. Pike.'
      : 'The mill door is locked. Mr. Pike only lets in workers and deliveries. Maybe the wharf on the canal can help.']]) }],
    hotspots: [
      { id: 'exit', name: 'Way out to the street', x: 0, y: 140, w: 100, h: 380, at: 70,
        look: 'The yard gate back out to the street.', act: () => { G.sfx('door'); G.go('manchester', 'mill'); } },
      { id: 'clock', draw: c => { c.save(); c.strokeStyle='#43372a';c.lineWidth=2.5;c.beginPath();c.moveTo(281,142);c.lineTo(281,116);c.moveTo(281,142);c.lineTo(281,161);c.stroke();c.restore(); }, name: 'Mill clock', x: 200, y: 60, w: 150, h: 170, at: 270,
        look: 'The mill clock. Workers say it runs slow at dinner time and fast in the morning, so the day gets longer. Late by five minutes? Fined.' },
      { id: 'bell', name: 'Mill bell', x: 380, y: 60, w: 90, h: 120, at: 420, look: 'The bell rings at half past five in the morning to wake the whole street.' },
      { id: 'pike', name: 'Mr. Pike, the timekeeper', x: 520, y: 300, w: 80, h: 200, at: 470, draw: person('pike', 560),
        look: 'A thin man in a black coat with a big pocket watch and a ledger of names and minutes.', act: talkPike,
        use: id => {
          if (id !== 'cotton' || f('millIn')) return false;
          G.take('cotton'); set('millIn'); set('gotOil'); millDef.maxX = 2360;
          say([['Mr. Pike', 'A sample from the wharf? About time. One sack, signed for.'],
            ['Mr. Pike', 'You may go in, but make yourself useful. The engine’s been shaking all morning and Mr. Hughes wants oil. Take him this can.'],
            ['Davis', 'Also, I have a dinner pail for Annie Platt.'],
            ['Mr. Pike', 'Dinner break is not till one. Quick about it, then. The overseer fines for idling.']],
            () => { G.give('oilcan'); refreshGoal(); G.toast('🚪 The mill door is open.'); });
          return true;
        } },
      { id: 'gate', name: 'Mill door', x: 640, y: 160, w: 170, h: 320, at: 690,
        look: () => f('millIn') ? 'The mill door is open. The noise pours out.' : 'Heavy wooden doors, locked. A notice lists the rules and the fines.',
        act: () => say([['Davis', f('millIn') ? 'In we go.' : 'Locked. Mr. Pike decides who gets in.']]) },
      { id: 'engine', draw: (c,t) => {
          const smooth=f('engineFixed'),a=t*(smooth?2.4:.35);
          c.save();c.translate(1350+(smooth?0:Math.sin(t*24)*1.5),295);c.scale(1,1.1);c.strokeStyle='rgba(174,139,83,.7)';c.lineWidth=2;
          for(let i=0;i<6;i++){const q=a+i*Math.PI/3;c.beginPath();c.moveTo(Math.cos(q)*18,Math.sin(q)*18);c.lineTo(Math.cos(q)*101,Math.sin(q)*101);c.stroke();}c.restore();
          c.save();c.strokeStyle='rgba(235,187,115,.8)';c.lineWidth=3;
          for(let i=0;i<4;i++){const q=((f('beltFixed') ? t*.8 : smooth ? 0 : t*.12)+i/4)%1;c.beginPath();c.moveTo(1478+67*q,75+225*q);c.lineTo(1478+67*(q+.035),75+225*(q+.035));c.stroke();}c.restore();
        }, name: 'Steam engine', x: 870, y: 120, w: 610, h: 360, at: 1100,
        look: () => f('engineFixed') ? 'The great beam rocks up and down, smooth and steady. One engine drives every machine on six floors.' : 'A huge beam engine, taller than a house. It shudders and squeals; the whole floor shakes.',
        act: () => G.has('oilcan') && !f('engineFixed') ? useOil('oilcan') : say([['Davis', f('engineFixed') ? 'Running smooth now.' : 'It’s squealing like it needs oil. I shouldn’t touch it without the engine man.']]),
        use: id => useOil(id) },
      { id: 'hughes', name: 'Mr. Hughes, the engine man', x: 1320, y: 300, w: 80, h: 200, at: 1270, draw: person('hughes', 1360),
        look: 'The engine man, in a leather apron, covered in grease and coal dust.', act: talkHughes, use: id => useOil(id) },
      { id: 'shaft', name: 'Line shaft and belts', x: 1420, y: 40, w: 190, h: 160, at: 1500,
        look: 'An iron shaft runs along the ceiling. Leather belts drop from it to every machine. When the engine turns, everything turns.',
        act: () => f('engineFixed') && !f('beltFixed') ? G.powerPuzzle() : say([['Davis', f('beltFixed') ? 'Every belt is spinning. Clack-clack-clack.' : 'The shaft shudders with the engine. Something has to be fixed first.']]) },
      { id: 'mules', name: 'Spinning mules', x: 1640, y: 200, w: 300, h: 260, at: 1780, hidden: () => !f('millIn'),
        look: 'Spinning mules: each machine spins hundreds of threads at once. One spinner and a few children run a pair of them.' },
      { id: 'annie', name: 'Annie', x: 1990, y: 330, w: 70, h: 170, at: 1940, draw: person('annie', 2025, 150),
        look: 'A girl of twelve, barefoot on the oily floor, darting in to tie broken threads while the machine moves.', act: talkAnnie,
        use: id => {
          if (id !== 'pail') return false;
          if (!f('engineFixed')) { say([['Annie', 'Not now! The threads keep snapping. If I stop, I’m fined. Can’t someone fix that shaking?']]); return true; }
          if (!f('beltFixed')) { say([['Annie', 'The big machines have stopped, and the overseer is shouting. The belt’s off the shaft! Mr. Hughes can fix it.']]); return true; }
          G.take('pail'); set('gotSlip');
          say([['Annie', 'My dinner! Gran sent you? Thank you!'],
            ['Annie', 'The engine’s quiet now, so the threads aren’t snapping and the overseer’s calmed down. I can eat at one.'],
            ['Annie', 'Give Gran this, will you? It’s my fines slip. Two pennies for talking. She keeps them all in a tin; she says one day someone will want to read them.']],
            () => { G.give('slip'); refreshGoal(); G.note('Mill workers were fined for being late, talking, or a broken thread. Fines came out of their wages.'); });
          return true;
        } },
      { id: 'overseer', name: 'The overseer', x: 2200, y: 300, w: 80, h: 200, at: 2150, draw: person('overseer', 2240),
        look: 'The overseer, with a watch in one hand and a strap in his belt. He walks the rows all day.', act: talkOverseer },
      { id: 'notice', name: 'Notice of fines', x: 2300, y: 110, w: 110, h: 140, at: 2330,
        look: 'RULES: Doors locked at 6 o’clock. Late: fined. Talking, whistling, or opening a window: fined. Leaving without notice: lose a week’s wages.' }
    ]
  };
  function useOil(id, asked) {
    if (id !== 'oilcan' || f('engineFixed')) return false;
    G.take('oilcan'); set('engineFixed');
    say([...(asked === true ? [] : [['Mr. Hughes', 'The oil! Pass it here, lad.']]),
      ['Mr. Hughes', '…There. Hear that? Smooth as a hymn. When this engine shakes, the shaft shakes, and every thread upstairs snaps.'],
      ['Mr. Hughes', 'But she shook so hard the main belt jumped off the line shaft. The spinning room upstairs has stopped dead.'],
      ['Mr. Hughes', 'I’ll climb up and fix it. First, show me you understand the mill. Tell me how the power gets from the coal to Annie’s machine. Click the line shaft when you’re ready.']],
      () => { refreshGoal(); G.note('One steam engine turned a line shaft that drove every machine in the mill.'); });
    return true;
  }
  function talkPike() {
    // one-click play: if Davis already carries the cotton sack, clicking Mr. Pike hands it over
    if (!f('millIn') && G.S.inv.includes('cotton')) { const h = millDef.hotspots.find(h => h.id === 'pike'); if (h && h.use('cotton')) return; }
    if (f('millIn')) return say([['Mr. Pike', 'Thirty-two late this week. Fined, every one. Time is money, young man.']]);
    say([['Mr. Pike', 'Halt. Workers only. The doors were locked at six.'],
      ['Davis', 'I just need to bring something to a girl named Annie.'],
      ['Mr. Pike', 'No business, no entry. If you were bringing cotton, now, that would be business.']]);
  }
  function talkHughes() {
    if (f('engineFixed') && !f('beltFixed')) return G.powerPuzzle();
    const oil = () => useOil('oilcan', true);
    if (f('engineFixed')) return say([['Mr. Hughes', 'My son’s apprenticed at the locomotive works. Same idea as this engine, but on wheels. That’s the future, lad.']]);
    say([['Mr. Hughes', G.has('oilcan') ? 'Is that oil? Give it here, quick!' : 'She’s squealing for oil and Pike’s got the can.'],
      ['Mr. Hughes', 'Before engines, mills had to sit beside fast rivers to turn a water wheel. Steam means you can build a mill anywhere there’s coal.']], G.has('oilcan') ? oil : undefined);
  }
  function talkAnnie() {
    if (f('gotSlip')) return say([['Annie', 'Tell Gran I’m all right. Twelve hours, then home. Under the new law I’m only meant to work nine, but who’s counting?']]);
    const annie = millDef.hotspots.find(h => h.id === 'annie');
    say([['Annie', 'Can’t talk, I’ll be fined! I’m a piecer: when a thread breaks, I tie it while the machine’s still moving.'],
      ['Annie', f('beltFixed') ? 'It’s calmer now. Have you got something for me?' : f('engineFixed') ? 'The big machines have stopped! The belt’s off the shaft.' : 'And the whole room is shaking today. The threads won’t stop snapping.']], f('beltFixed') && G.has('pail') ? () => annie.use('pail') : undefined);
  }
  function talkOverseer() {
    say([['Overseer', f('engineFixed') ? 'Machines are running smooth. Good. Back to work, everyone.' : 'Broken threads, broken threads! Every one costs Mr. Hartley money.'],
      ['Overseer', 'Since the Factory Act, inspectors come round checking the children’s ages and hours. Four inspectors for all the mills in England. They can’t be everywhere.']]);
    G.note('The Factory Act of 1833 limited children’s hours in textile mills and sent inspectors to check.');
  }
  // placeholder painting for the three mill panels
  function paintMill(c, i, x0) {
    const brick = '#9a4a36';
    if (i === 0) {
      c.fillStyle = '#9aa4ae'; c.fillRect(x0, 0, PW, 540); // rainy sky
      c.fillStyle = brick; c.fillRect(x0, 40, PW, 400);
      c.fillStyle = '#7a3a2a'; for (let y = 60; y < 440; y += 24) c.fillRect(x0, y, PW, 2);
      c.fillStyle = '#b5543a'; c.fillRect(x0, 120, 100, 330); c.fillStyle = '#9aa4ae'; c.fillRect(x0 + 12, 200, 76, 240);
      c.fillStyle = '#5a3a2a'; c.fillRect(x0 + 200, 40, 150, 200); c.fillStyle = '#f2eee0'; c.beginPath(); c.arc(x0 + 275, 130, 50, 0, 7); c.fill();
      c.strokeStyle = '#222'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0 + 275, 130); c.lineTo(x0 + 275, 95); c.moveTo(x0 + 275, 130); c.lineTo(x0 + 300, 140); c.stroke();
      c.fillStyle = '#c99a3a'; c.beginPath(); c.arc(x0 + 425, 120, 30, Math.PI, 0); c.lineTo(x0 + 455, 150); c.lineTo(x0 + 395, 150); c.fill();
      c.fillStyle = '#4a2e1a'; c.fillRect(x0 + 640, 160, 170, 290); c.fillStyle = f('millIn') ? '#2a1a10' : '#6b4423'; c.fillRect(x0 + 655, 175, 140, 275);
    } else {
      c.fillStyle = '#5a5048'; c.fillRect(x0, 0, PW, 540);
      c.fillStyle = '#6a6058'; for (let w = 0; w < 4; w++) { c.fillStyle = '#9aa4ae'; c.fillRect(x0 + 60 + w * 200, 60, 90, 120); }
      c.fillStyle = '#3a3430'; c.fillRect(x0, 40, PW, 14);
      if (i === 1) {
        c.fillStyle = '#3a3a40'; c.fillRect(x0 + 80, 140, 40, 300); c.fillRect(x0 + 300, 140, 40, 300);
        c.save(); c.translate(x0 + 210, 150); c.rotate(f('engineFixed') ? Math.sin(G.t * 2) * .12 : Math.sin(G.t * 9) * .05); c.fillStyle = '#2a2a30'; c.fillRect(-170, -14, 340, 28); c.restore();
        c.strokeStyle = '#2a2a30'; c.lineWidth = 14; c.beginPath(); c.arc(x0 + 360, 330, 90, 0, 7); c.stroke();
      } else {
        for (let m = 0; m < 2; m++) { c.fillStyle = '#6b4423'; c.fillRect(x0 + 20 + m * 200, 280, 180, 150); c.fillStyle = '#efe8d8'; for (let s = 0; s < 14; s++) c.fillRect(x0 + 28 + m * 200 + s * 12, 260, 3, 30); }
        c.fillStyle = '#f2eee0'; c.fillRect(x0 + 680, 110, 110, 140);
      }
      c.fillStyle = '#4a4038'; c.fillRect(x0, 430, PW, 110);
      c.strokeStyle = '#2a2420'; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, 70); c.lineTo(x0 + PW, 70); c.stroke();
    }
    if (i === 0) { c.fillStyle = '#5a5a5a'; c.fillRect(x0, 430, PW, 110); }
  }
  // code-drawn dialogue faces until the ChatGPT portraits arrive
  const facePal = { Martha: [{ skin: '#e8c0a0', hair: '#bdb6aa', top: '#5a4a6a', bottom: '#4a3a3a' }, { scarf: '#8a8a7a' }],
    Bargeman: [{ skin: '#d8a080', hair: '#5a3a20', top: '#3a5a7a', bottom: '#4a4038' }, {}], Tom: [{ skin: '#f0c8a8', hair: '#8a5a2a', top: '#7a6a50', bottom: '#3a3a40' }, {}],
    'Mr. Pike': pals.pike, 'Mr. Hughes': pals.hughes, Annie: pals.annie, Overseer: pals.overseer };
  const drawFace = G.drawFace;
  G.drawFace = function (k, who) {
    drawFace(k, who);
    if (!facePal[who]) return;
    k.save(); k.translate(48, 190); G.sidePerson(k, facePal[who][0], 190, 0, facePal[who][1]); k.restore();
  };
  const mill = G.makeSide(millDef);
  G.scenes.mill = mill;

  /* ---------- Martha's flashback ---------- */
  const MARTHA_FB = {
    id: 'manchester', who: 'Martha', song: 'flashback', backTo: 'Manchester',
    beats: [
      { img: 'fb-martha-1.png', band: 'A Lancashire village, about 1797 · Martha as a little girl',
        lines: ['When I was small, we lived in a village. Mam spun thread at a wheel by the fire, and Dad wove it into cloth on a loom in our cottage.',
          'A merchant brought the raw cotton and paid us for the cloth. Work and home were the same place. We call that the <b>cottage industry</b> now.'],
        asks: [{ q: 'Why did your family leave?', a: ['The landowners fenced off the common fields where we grazed our cow. It was all legal; Parliament passed the acts. We call it <b>enclosure</b>.', 'Big farms with new methods grew more food with fewer hands. So the hands went to the towns.'] },
          { q: 'Was village life better?', a: ['Harder than you’d think, and poorer. But we kept our own hours. Nobody rang a bell at us.'] }] },
      { img: 'fb-martha-2.png', band: 'Manchester, about 1800 · The mills rise',
        lines: ['Then came the machines. The spinning jenny, then <b>Arkwright’s water frame</b> in 1769, then <b>Crompton’s mule</b> in 1779. One machine spun what a hundred women spun at home.',
          'And <b>James Watt’s steam engine</b> meant a mill didn’t need a river anymore. It needed coal. Manchester had coal close by, canals, and the port of Liverpool. So the mills came here.'],
        asks: [{ q: 'Why did all this start in Britain?', a: ['Lots of coal and iron. Rivers, canals and ports. Money to invest, which you call <b>capital</b>. Colonies and trade to buy raw cotton and sell cloth.', 'And people pushed off the land, needing work. Put it all together and you get the <b>Industrial Revolution</b>.'] },
          { q: 'Who owned the mills?', a: ['Men with money to build them and buy the machines. The workers owned nothing but their hands and their hours.'] }] },
      { img: 'fb-martha-3.png', band: 'Hartley’s Mill, 1801 · Martha, nine years old, a piecer',
        lines: ['I went into the mill at nine. The bell rang at half past five. We worked from six in the morning till seven or eight at night.',
          'I was a <b>piecer</b>, like Annie: tying broken threads while the machine moved. Small hands, small wages. If you were late, you were fined. If you fell asleep, you were strapped.'],
        asks: [{ q: 'Why did they hire children?', a: ['Children were cheap, quick and small enough to crawl under the machines. Many families needed every wage just to pay rent and buy bread.', 'That is what we mean by <b>child labor</b>.'] },
          { q: 'Were you ever hurt?', a: ['I lost the tip of this finger to a mule carriage when I was ten. Others lost far more. There were no guards on the machines then.'] }] },
      { img: 'fb-martha-4.png', band: '1830 to 1833 · Reformers and the Factory Act',
        lines: ['Some people spoke up. Richard Oastler wrote that children in the mills lived worse than slaves. Michael Sadler’s committee heard mill children tell their stories in Parliament.',
          'In <b>1833</b> Parliament passed the <b>Factory Act</b>: no children under nine in textile mills, no more than nine hours a day for children nine to thirteen, and four inspectors to check.'],
        asks: [{ q: 'Did the law work?', a: ['Some. Four inspectors for thousands of mills. Masters forged ages and fiddled the clocks. But it was a start, and more laws came after.', 'This very year a new law stopped women, girls and young boys from working down the coal mines.'] },
          { q: 'Could workers fight back themselves?', a: ['We formed <b>labor unions</b>, workers joining together to bargain for better pay and hours. They became legal in 1824. Bosses still sacked people for joining.'] }] },
      { img: 'fb-martha-5.png', band: 'Manchester, 1842 · Now',
        lines: ['Now look at it. Smoke so thick the sun goes brown. Houses built back to back with one pump for the whole street. Cholera killed hundreds here in 1832. Cities grew faster than anyone could build drains. That is <b>urbanization</b>.',
          'And workers want a say. The <b>Chartists</b> asked for the vote for every man. This May, over three million people signed the petition. Parliament said no.',
          ['Davis', 'Who pays for an empire?'],
          'Children pay, lad. A machine took the end of this finger. I was ten.',
          'And enslaved people in America pick our cotton. Nobody pays them. The mill owner gets rich.'],
        asks: [{ q: 'Will things ever change?', a: ['You’ve a strange look, lad, as if you know already. I think change comes slow, from many people pushing. <b>Reform</b>, one law at a time.'] },
          { q: 'What about your family now?', a: ['My son Will builds locomotives at the engine works. Steam on wheels! British engines are being sold all over Europe now, even to the German states.', 'Here. Will drew this one for me. Take it. Maybe you’ll see where it goes.'] }] }
    ],
    recap: {
      title: 'The Industrial Revolution in Britain (Unit 4.1)',
      ideas: [
        'The <b>Industrial Revolution</b> was the shift from making goods by hand at home to making them with machines in factories. It began in Britain in the late 1700s.',
        'Britain had coal and iron, rivers, canals and ports, money to invest (<b>capital</b>), colonies and trade, and workers pushed off the land by <b>enclosure</b>.',
        'Inventions such as the water frame, the spinning mule and Watt’s steam engine made the <b>factory system</b> possible, with strict hours, rules and fines.',
        'Cities like Manchester grew fast (<b>urbanization</b>), with crowded housing, smoke and disease.',
        'Children worked long hours. Reformers pushed for laws such as the <b>Factory Act of 1833</b>.',
        'Workers organized in <b>labor unions</b> and the <b>Chartist</b> movement to demand better conditions and the vote.',
        '<b>Who paid?</b> Mill children paid with their health. Enslaved people in America picked the cotton for no pay.'
      ],
      timeline: [['1769', 'Arkwright’s water frame; Watt’s engine patent'], ['1779', 'Crompton’s spinning mule'], ['1830', 'Liverpool and Manchester Railway'], ['1833', 'Factory Act limits child labor'], ['1842', 'Chartist petition rejected; Mines Act']],
      terms: [['Industrial Revolution', 'the change to making goods with machines in factories'], ['Factory system', 'work in large buildings with machines, set hours and rules'],
        ['Enclosure', 'fencing common land into large private farms'], ['Urbanization', 'the growth of cities as people move from the countryside'],
        ['Capital', 'money used to build businesses and buy machines'], ['Child labor', 'children working for wages, often in dangerous jobs'],
        ['Labor union', 'workers joining together to bargain for better pay and conditions'], ['Reform', 'changing laws to make things fairer']]
    },
    check: [
      { q: 'Which of these helped the Industrial Revolution begin in Britain?', opts: ['Large supplies of coal and iron', 'A ban on all trade with other countries', 'Having no rivers or ports'], ok: 0,
        why: 'Britain had coal and iron close together, plus rivers, canals, ports and money to invest.' },
      { q: 'How did enclosure change the countryside?', opts: ['It gave every family more land', 'It fenced off common land, and many farm families moved to towns for work', 'It stopped farmers growing food'], ok: 1,
        why: 'Enclosure turned shared fields into private farms. Many families lost their land and moved to factory towns.' },
      { q: 'What is the factory system?', opts: ['Spinning and weaving by hand at home', 'Selling goods at a market stall', 'Making goods with machines in large buildings, with set hours and rules'], ok: 2,
        why: 'In the factory system, workers ran machines in mills, with long fixed hours, bells and fines.' },
      { q: 'What did the Factory Act of 1833 do?', opts: ['Limited children’s work in textile mills and sent inspectors', 'Gave every worker the vote', 'Closed all the mills'], ok: 0,
        why: 'It banned children under nine from textile mills, limited hours for older children, and created factory inspectors.' },
      { q: 'What did the Chartists want?', opts: ['Lower prices for cotton', 'The vote for all men', 'More colonies for Britain'], ok: 1,
        why: 'The Chartists petitioned Parliament for the vote for every man. Parliament rejected their petitions in 1839 and 1842.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> The Industrial Revolution in Britain<br>📜 <b>Item:</b> Locomotive drawing (word: <b>locomotive</b>). It opens the road to Berlin on the world map.<br>🌱 A new sprout grows in the terrarium back home.</p>'
  };
  G.MARTHA_FB = MARTHA_FB;
  if (G.WEAVER_FB && !G.WEAVER_FB.id) G.WEAVER_FB.id = 'delhi';
  function startFlashback() {
    set('manFbPending');
    G.flashback(MARTHA_FB, () => {
      delete S.f.manFbPending; set('manDone');
      if (!S.journal.some(p => p.title === 'The Industrial Revolution in Britain')) {
        S.journal.push({ title: 'The Industrial Revolution in Britain', html: '<ul>' + MARTHA_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      }
      set('gotDrawing'); G.give('drawing'); refreshGoal();
      G.placeEnd('manchester', () => G.toast('🏛️ A new path is open: Manchester to Berlin.', 4000));
    });
  }
  G.teacherFlashbackManchester = () => { G.go('manchester', 'west'); G.closePanel(); startFlashback(); };

  // teacher menu: add Manchester jumps after the Tea Hills button
  const prevMenu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => {
      G.panel = panel;
      const i = btns.findIndex(b => b.text === 'Tea Hills');
      btns.splice(i < 0 ? btns.length - 1 : i + 1, 0,
        { text: 'Manchester', alt: true, fn: () => G.go('manchester') },
        { text: 'Mill', alt: true, fn: () => { set('millIn'); G.go('mill'); } },
        { text: 'Martha flashback', alt: true, fn: () => G.teacherFlashbackManchester() });
      panel(html, btns);
    };
    try { prevMenu(); } finally { G.panel = panel; }
  };
})();
