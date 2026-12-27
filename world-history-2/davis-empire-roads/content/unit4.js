/* Davis Unit 4 slice · content: Unit 4.3 Imperialism, Asia region, Delhi 1886.
   Story chain:
     Alexandria classroom: the terrarium glows -> world map
     World map: Alexandria -> Port Said -> Delhi
     Delhi (cozy map): Sushila the weaver wants a length of the mill cloth everyone buys now
     Bazaar (landmark, side view): chai seller gives roasted chana -> feed the monkey, get the brass weight
       -> cotton trader pays a silver rupee -> cloth merchant sells mill cloth
     Sushila's flashback: guided conversation + recap + quick check -> journal page + railway ticket
     Railway ticket opens the station gate -> train -> the Tea Hills path opens on the world map
   History: written from standard World History II content for 4.3. Gabriel to check against his readings. */
(function () {
  const G = window.G, T = 40;
  const S = G.S, f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);
  const goal = t => G.setGoal(t);

  /* ---------- items: the era's words and technology ---------- */
  G.ITEMS = {
    chana: { name: 'Roasted chana', icon: '🫘', img: 'item-chana.png', look: 'Crunchy roasted chickpeas in a paper twist, a gift from the chai seller.' },
    weight: { name: 'Brass weight', icon: '⚖️', img: 'item-weight.png', look: 'A heavy brass weight from the cotton trader’s scale. Cotton is sold by weight before it is sent away.',
      word: 'Export', def: 'a good sent out of a country to be sold somewhere else. India exported raw cotton to Britain.' },
    rupee: { name: 'Silver rupee', icon: '🪙', img: 'item-rupee.png', look: 'A silver coin. One side shows Queen Victoria, whose title as Empress of India was proclaimed at Delhi in 1877.',
      word: 'Raj', def: 'British rule over India. The British government ruled India directly from 1858 to 1947.' },
    cloth: { name: 'Mill cloth', icon: '🧵', img: 'item-cloth.png', look: 'Smooth, even cotton cloth made by steam-powered machines in a mill in Manchester, England.',
      word: 'Manufactured goods', def: 'things made in factories, often by machines. Britain sold its mill cloth in India.' },
    ticket: { name: 'Railway ticket', icon: '🎫', img: 'item-ticket.png', look: 'A cardboard ticket: Delhi to the tea hills. Sushila’s grandson works on the railway.',
      word: 'Railroad', def: 'tracks and trains that move goods and people. Britain built India’s railways to carry raw materials to the ports.' }
  };

  // Recover rewards if a refresh interrupted the conversation that delivered them.
  const owed = f('fbDone') && !f('gateOpen') ? 'ticket'
    : f('gotCloth') && !f('fbDone') ? 'cloth'
    : f('gotRupee') && !f('gotCloth') ? 'rupee'
    : f('gotWeight') && !f('gotRupee') ? 'weight' : null;
  if (owed && !G.has(owed)) G.give(owed, true);

  /* ---------- the goal line and hints follow the story ---------- */
  function step() {
    if (!f('fbDone')) {
      if (!f('metWeaver')) return 'weaver';
      if (!G.has('cloth')) {
        if (!G.has('chana') && !f('gotWeight')) return 'chai';
        if (!f('gotWeight')) return 'monkey';
        if (!f('gotRupee')) return 'trader';
        return 'merchant';
      }
      return 'bring';
    }
    if (!f('gateOpen')) return 'gate';
    if (!f('rode')) return 'train';
    return 'done';
  }
  const GOALS = {
    weaver: 'Find the storyteller in Delhi. Try the weaver by her loom.',
    chai: 'Get a length of mill cloth from the bazaar for Sushila.',
    monkey: 'Get the brass weight back from the monkey on the awning.',
    trader: 'Return the brass weight to the cotton trader.',
    merchant: 'Buy a length of mill cloth from the cloth merchant.',
    bring: 'Bring the mill cloth to Sushila the weaver.',
    gate: 'Show your railway ticket at the station gate (east side).',
    train: 'Walk onto the platform and board the train.',
    done: 'The Tea Hills path is open on the world map.'
  };
  const HINTS = {
    weaver: 'Sushila sits by her loom in the lower left of Delhi, in front of her house.',
    chai: 'Go into the bazaar (the big arched door at the top) and talk to the chai seller.',
    monkey: 'Monkeys love snacks. Pick the roasted chana in your satchel, then click the monkey.',
    trader: 'Pick the brass weight in your satchel, then click the cotton trader in the middle of the bazaar.',
    merchant: 'Pick the silver rupee, then click the cloth merchant at the far right of the bazaar.',
    bring: 'Walk back out of the bazaar and talk to Sushila. She will take the cloth.',
    gate: 'The gate is on the road at the east side of Delhi. Talk to Mr. Singh beside it.',
    train: 'Walk through the open gate and onto the station platform by the tracks.',
    done: 'Leave Delhi by the road on the left. On the world map, the Tea Hills dot is open.'
  };
  G.goalText = () => step() === 'chai' && f('metMerchant') ? 'You need one rupee. Talk to the chai seller.' : GOALS[step()];
  const NUDGES = {
    weaver: 'Someone near a silent loom may have a story to share.',
    chai: 'Talk to the chai seller. She knows everyone.',
    monkey: 'A snack might be worth more to a monkey than a shiny object.',
    trader: 'Who needs an accurate scale to sell cotton?',
    merchant: 'You have earned something the cloth merchant wants.',
    bring: 'Someone outside the bazaar is waiting to feel the cloth.',
    gate: 'A ticket is useful only if someone checks it.',
    train: 'The gate is open. Listen for the whistle.',
    done: 'Look for the newly opened route on your map.'
  };
  const PLACES = {
    weaver: 'Look in the southwest of Delhi, beside Sushila’s house.',
    chai: 'Visit the chai stall at the left end of the bazaar.',
    monkey: 'Look above the striped awning near the chai stall.',
    trader: 'The cotton trader is in the middle of the bazaar.',
    merchant: 'The cloth merchant is at the right end of the bazaar.',
    bring: 'Return through the left archway, then head southwest to Sushila.',
    gate: 'Mr. Singh is beside the station fence on the east side of Delhi.',
    train: 'The platform is east of the gate, beside the railway tracks.',
    done: 'Exit Delhi along the road to the west.'
  };
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    let text;
    if (G.sceneName === 'hub') text = [
      'Something on my desk looks different today.',
      'The glass terrarium on my desk is glowing.',
      'Click the glowing terrarium, or walk beside it and press E. Choose “Touch the glass.”'
    ][level];
    else if (G.sceneName === 'world') text = f('rode')
      ? ['A new route is open.', 'Look northeast of Delhi.', 'Click the Tea Hills to go there.'][level]
      : ['The terrarium pointed me toward India.', 'Delhi is the open dot in Asia.', 'Click Delhi to go there.'][level];
    else text = [NUDGES[step()], PLACES[step()], HINTS[step()]][level];
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + text]]);
  };
  G.guideTarget = function () {
    if (G.sceneName === 'hub') return {x: 860, y: 556, label: 'Terrarium'};
    const k = step();
    if (G.sceneName === 'delhi') {
      if (['chai','monkey','trader','merchant'].includes(k)) return {x: 960, y: 460, label: 'Bazaar'};
      if (['weaver','bring'].includes(k)) return {x: 500, y: 876, label: 'Sushila'};
      if (k === 'gate') return {x: 1420, y: 636, label: 'Station gate'};
      if (k === 'train') return {x: 1640, y: 664, label: 'Platform'};
      return {x: 30, y: 664, label: 'World map'};
    }
    if (G.sceneName === 'bazaar') {
      const ids = {chai:'chai', monkey:'monkey', trader:'trader', merchant:'merchant'};
      const h = G.scene.def.hotspots.find(h => h.id === (ids[k] || 'exit'));
      return h && {x: h.x + h.w / 2, y: h.y + h.h / 2, label: h.name};
    }
  };
  const refreshGoal = () => goal(G.goalText());

  /* ---------- world map ---------- */
  G.WORLD = {
    art: 'worldmap-unit4.png', song: 'realm8',
    goal: () => f('rode') ? 'The Tea Hills path is open.' : 'Travel to Delhi in Asia.',
    land: [
      [20, 70, 200, 50, 250, 150, 220, 250, 160, 330, 110, 340, 60, 270, 30, 170],
      [350, 80, 520, 70, 565, 140, 520, 205, 410, 215, 345, 160],
      [380, 245, 560, 235, 610, 320, 545, 470, 470, 505, 420, 410, 360, 320],
      [570, 60, 945, 55, 950, 250, 880, 335, 790, 320, 720, 350, 650, 300, 590, 235, 565, 150]
    ],
    labels: [['North America', 130, 200], ['Europe', 450, 120], ['Africa', 480, 330], ['Asia', 790, 140]],
    nodes: {
      alex: { x: 202, y: 198, name: 'Alexandria, VA (home)', icon: '🏠', big: true, enter: () => G.go('hub', 'terr') },
      manchester: { x: 400, y: 135, name: 'Manchester mill', icon: '🏭', open: () => false },
      berlin: { x: 555, y: 135, name: 'Berlin', icon: '🏛️', open: () => false },
      portsaid: { x: 535, y: 250, name: 'Port Said harbor', icon: '⚓' }, // a mini-game: content/portsaid.js,
      goldcoast: { x: 410, y: 345, name: 'Gold Coast', icon: '🌴', open: () => false },
      congo: { x: 490, y: 385, name: 'Congo River', icon: '🛶', open: () => false },
      delhi: { x: 665, y: 250, name: 'Delhi, India · 1886', icon: '🕌', big: true, done: () => f('fbDone'), enter: () => G.go('delhi', 'west') },
      tea: { x: 715, y: 205, name: 'Tea Hills', icon: '🍃', open: () => f('rode'), lockText: 'Find a way to travel north-east from Delhi.', enter: teaHills },
      tokyo: { x: 890, y: 207, name: 'Tokyo', icon: '🗻', open: () => false },
      canton: { x: 805, y: 255, name: 'Canton, China', icon: '🏮', open: () => false }
    },
    links: [['alex', 'manchester'], ['alex', 'goldcoast'], ['alex', 'portsaid'], ['manchester', 'berlin'], ['berlin', 'portsaid'], ['goldcoast', 'congo'],
      ['portsaid', 'delhi'], ['delhi', 'tea'], ['tea', 'tokyo'], ['delhi', 'canton']],
    onEnter() { if (!f('seenWorld')) { set('seenWorld'); setTimeout(() => G.toast('Click a place to go there. With keys: arrows, then Enter.', 4000), 300); } }
  };
  function teaHills() { G.go('tea'); }

  /* ---------- Alexandria hub: the Earth Science classroom ---------- */
  const hubRects = [
    { t: 'c', x: 1, y: 3, w: 34, h: 20 },
    { t: 'W', x: 0, y: 0, w: 36, h: 7, label: 'Whiteboard', look: 'Today’s board: “UNIT 4: Industry, Nations and Empires, 1750–1914.”' },
    { t: 'W', x: 0, y: 0, w: 1, h: 24 }, { t: 'W', x: 35, y: 0, w: 1, h: 24 }, { t: 'W', x: 0, y: 23, w: 36, h: 1 },
    { t: 'z', x: 3, y: 6, w: 7, h: 4, label: 'Teacher’s desk', look: 'Stacks of graded lab reports. One has a gold star. Not mine.' },
    { t: 'z', x: 6, y: 10, w: 5, h: 4 }, { t: 'z', x: 13, y: 10, w: 5, h: 4 }, { t: 'z', x: 24, y: 10, w: 5, h: 4 },
    { t: 'z', x: 6, y: 15, w: 5, h: 4 }, { t: 'z', x: 13, y: 15, w: 5, h: 4 }, { t: 'z', x: 24, y: 15, w: 5, h: 4 },
    { t: 'z', x: 19, y: 13, w: 4, h: 3, label: 'Davis’s desk', look: 'My desk. The terrarium is on it, and it’s glowing again.' },
    { t: 'z', x: 27, y: 3, w: 6, h: 5, label: 'Rock shelf', look: 'Rock samples: granite, basalt, a lump of coal. Coal… that’s what ran the steam engines.' },
    { t: 'x', x: 33, y: 3, w: 2, h: 19, label: 'Windows', look: 'Old Town Alexandria outside, and the river beyond it.' }
  ];
  hubRects.push({t:'z',x:1,y:10,w:3,h:12},{t:'z',x:12,y:21,w:3,h:2},{t:'z',x:20,y:21,w:3,h:2});
  const hub = G.makeTopdown({
    id: 'hub', name: 'Alexandria, VA · Earth Science classroom, 2026', art: 'map-hub-classroom.png', song: 'realm1', charH: 74,
    w: 1440, h: 960, rects: hubRects,
    spawns: { start: [17 * T, 20 * T, 'up'], terr: [21 * T, 15 * T, 'up'] },
    zones: [],
    goal: () => Object.values(G.PLACES).every(P => f(P.done)) ? 'You finished every place! You can visit any place again.'
      : Object.values(G.PLACES).some(P => P.done !== 'fbDone' && f(P.done)) ? 'Step into the terrarium for the world map.'
      : f('fbDone') ? 'Delhi is done. Step back into the terrarium for the world map.' : 'Check the glowing terrarium on your desk.',
    npcs: [
      { id: 'teacher', name: 'Ms. Coughlin', x: 11, y: 8, pal: G.PAL.teacher, spr: 'spr-teacher.png', mark: () => !f('metTeacher'),
        look: 'Ms. Coughlin, my Earth Science teacher. She gave me the terrarium.',
        talk() {
          if (f('fbDone')) return say([['Ms. Coughlin', 'Davis, you look like you’ve been somewhere far away. And your terrarium grew a new sprout.'],
            ['Davis', 'Delhi. 1886. Did you know a mill in England could put a whole town of weavers out of work? Sounds a lot like AI and your future!'], ['Ms. Coughlin', 'That sounds like our current unit. Write it in your journal before you forget. No journal!? I guess make a voice note.']]);
          set('metTeacher');
          say([['Ms. Coughlin', 'Morning, Davis. History class next door with the bald teacher Mr. Elias. I know you are tired of that class, but it is what it is lil bro.'],
            ['Ms. Coughlin', 'And your terrarium is doing that thing again. Glowing. Looks like a Marvel movie.'], ['Davis', 'Yeah… I noticed.']]);
        } },
      { id: 'jaylen', name: 'Jaylen', x: 30, y: 14, pal: G.PAL.classmate, spr: 'spr-classmate.png',
        look: 'Jaylen. He sits two tables over. You kind of like him, but you kind of hate him.',
        talk() { say([['Jaylen', 'Last time your plant glowed like that, you came back all different. Just stay away from me.']]); } },
      { id: 'terr', name: 'Terrarium', x: 21, y: 13, sw: 36, sh: 40, reach: 110, spr: 'spr-terrarium.png', mark: () => !f('fbDone'),
        drawFn: (k, t) => {
          k.fillStyle = `rgba(120,255,170,${.25 + Math.sin(t * 3) * .15})`; k.beginPath(); k.arc(0, -20, 26, 0, 7); k.fill();
          k.fillStyle = '#d8f2e4'; k.fillRect(-14, -34, 28, 30); k.fillStyle = '#6b4423'; k.fillRect(-14, -12, 28, 8);
          k.fillStyle = '#3f9a4a'; k.beginPath(); k.ellipse(-3, -20, 4, 8, 0, 0, 7); k.fill();
          if (f('fbDone')) { k.fillStyle = '#e8503a'; k.beginPath(); k.arc(7, -22, 3, 0, 7); k.fill(); }
          k.strokeStyle = '#fff'; k.lineWidth = 2; k.strokeRect(-14, -34, 28, 30);
        },
        look: 'A little garden inside glass: moss, a fern and stones. It’s glowing green.',
        talk() {
          const go = () => { G.sfx('door'); G.go('world'); };
          if (f('seenTerr')) return G.choose('Terrarium', 'The glass shimmers. A map of the world swims across it. You start to feel dizzy.', [{ text: 'Touch the glass (open the world map)', fn: go }, { text: 'Not yet', fn: () => { } }]);
          set('seenTerr');
          say([['Terrarium', 'The moss shimmers. Lines spread across the glass: coastlines, rivers… a map of the whole world. It’s like Super Mario 3 but with better graphics.'],
            ['Terrarium', 'Three routes glow: Delhi, Manchester, and the Gold Coast. Sounds familiar - like something from the bald History teacher’s class.'],
            ['Davis', 'Here we go again. I should have gone skipping at Bradlee.']],
            () => G.choose('Terrarium', 'The glass is warm under your hand. Feels a little sus tbh.', [{ text: 'Touch the glass (open the world map)', fn: go }, { text: 'Not yet', fn: () => { } }]));
        } }
    ]
  });
  G.scenes.hub = hub;

  /* ---------- Delhi, 1886: the cozy top-down map ---------- */
  const delhiRects = [
    { t: 't', x: 0, y: 0, w: 48, h: 1 }, { t: 't', x: 0, y: 1, w: 2, h: 12 }, { t: 't', x: 0, y: 19, w: 2, h: 10 },
    { t: 'w', x: 0, y: 29, w: 48, h: 3, label: 'Yamuna River', look: 'The Yamuna River. Boats carry goods downstream.' },
    { t: 'r', x: 0, y: 15, w: 48, h: 3 },
    { t: 'r', x: 22, y: 10, w: 4, h: 5 },
    { t: 'r', x: 9, y: 18, w: 3, h: 2 },
    { t: 'b', x: 15, y: 1, w: 19, h: 10, label: 'Chandni Chowk Bazaar', roof: '#c0703a', wall: '#efd9a8', goIn: { x: 960, y: 460 }, look: 'The great bazaar. Merchants have traded here since the days of the Mughal emperors.' },
    { t: 'D', x: 23, y: 10, w: 2, h: 1, label: 'Bazaar gate (go in)' },
    { t: 'b', x: 3, y: 2, w: 10, h: 9, label: 'Haveli', roof: '#c0605a', wall: '#f0c8b0', look: 'A grand old house of pink sandstone with carved balconies.' },
    { t: 'b', x: 3, y: 21, w: 7, h: 5, label: 'Sushila’s house', roof: '#8a5a3a', wall: '#e0c49a', look: 'A small mud-brick house. The courtyard is swept clean.' },
    { t: 'z', x: 12, y: 19, w: 3, h: 2, label: 'Handloom', look: 'A wooden handloom with half-finished cloth on it. It hasn’t moved in a while.',
      paint: (c, X, Y, W, H) => { c.strokeStyle = '#f2e6c4'; c.lineWidth = 1; for (let x = X + 6; x < X + W - 4; x += 4) { c.beginPath(); c.moveTo(x, Y + 6); c.lineTo(x, Y + H - 6); c.stroke(); } } },
    { t: 's', x: 4, y: 11, w: 4, h: 3, label: 'Fruit', col: '#e08a2a', look: 'Mangoes, bananas and guavas piled high.' },
    { t: 's', x: 27, y: 11, w: 5, h: 3, label: 'Spices', col: '#2f7a6b', look: 'Turmeric, cumin and chili in open sacks. It smells amazing.' },
    { t: 't', x: 18, y: 21, w: 4, h: 4, label: 'Banyan tree', look: 'A huge banyan tree. Its roots hang down from the branches like ropes.' },
    { t: 'x', x: 24, y: 22, w: 1, h: 1, label: 'Well', look: 'A stone well. The water is cool and deep.',
      paint: (c, X, Y) => { c.fillStyle = '#9b958a'; c.beginPath(); c.arc(X + 20, Y + 20, 18, 0, 7); c.fill(); c.fillStyle = '#2f5f80'; c.beginPath(); c.arc(X + 20, Y + 20, 11, 0, 7); c.fill(); } },
    { t: 'x', x: 3, y: 19, w: 9, h: 1 }, { t: 'x', x: 3, y: 20, w: 1, h: 1 },
    { t: 'x', x: 13, y: 22, w: 1, h: 4 }, { t: 'x', x: 10, y: 25, w: 3, h: 1 },
    { t: 'b', x: 27, y: 21, w: 7, h: 5, label: 'Dyer’s shop', roof: '#5a6fa0', wall: '#e8dcc0', look: 'A dyer’s shop. Indigo-blue cloth hangs drying.' },
    // the railway: fence, gate, platform, tracks
    { t: 'p', x: 37, y: 1, w: 7, h: 28 },
    { t: 'k', x: 44, y: 0, w: 2, h: 29, label: 'Railway tracks', look: 'Railway tracks. They run all the way to the port of Bombay, and north-east to the tea hills.' },
    { t: 'b', x: 37, y: 2, w: 7, h: 9, label: 'Delhi Station', roof: '#8a3a2a', wall: '#d8a070', look: 'The railway station, red brick with a clock over the door.' },
    { t: 'f', x: 36, y: 1, w: 1, h: 14 }, { t: 'f', x: 36, y: 18, w: 1, h: 11 },
    { t: 'f', x: 36, y: 15, w: 1, h: 1 }, { t: 'f', x: 36, y: 17, w: 1, h: 1 },
    { t: 'x', x: 36, y: 16, w: 1, h: 1, label: 'Station gate', look: 'The station gate. Only passengers with tickets may pass.' }
  ];
  const delhi = G.makeTopdown({
    id: 'delhi', name: 'Delhi, India · 1886', art: 'map-delhi.png', eveningArt: 'map-delhi-evening.png', song: 'realm6', charH: 78,
    w: 1920, h: 1280, rects: delhiRects,
    spawns: { start: [2 * T + 10, 16 * T + 24, 'right'], west: [2 * T + 10, 16 * T + 24, 'right'], bazaar: [24 * T, 12 * T + 10, 'down'], platform: [40 * T, 16 * T + 24, 'right'] },
    foes: [{ type: 'soot', x: 34, y: 6 }, { type: 'soot', x: 34, y: 25 }, { type: 'monkey', x: 8, y: 11 }, { type: 'monkey', x: 22, y: 26 }],
    ouchText: 'Ouch! Soot sprites and monkeys slow you down. Press Space (or 👜 Swing) to chase them off.',
    goal: G.goalText,
    zones: [
      { x: 0, y: 14, w: 1, h: 5, fn: () => { G.sfx('door'); G.S.node = 'delhi'; G.go('world'); } },
      { x: 23, y: 10, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('bazaar', 'fresh'); } },
      { x: 40, y: 12, w: 3, h: 9, fn: boardTrain }
    ],
    npcs: [
      { id: 'weaver', accepts: ['cloth'], name: 'Sushila', x: 12, y: 21, pal: G.PAL.weaver, opts: { scarf: '#c23b54' }, spr: 'spr-weaver.png', mark: () => !f('metWeaver') || (G.has('cloth') && !f('fbDone')),
        look: 'An older woman sits beside a silent loom, spinning thread by hand.', talk: talkWeaver },
      { id: 'kid', name: 'Arjun', x: 23, y: 24, pal: G.PAL.kid, spr: 'spr-kid.png',
        look: 'A boy with a paper kite.',
        talk() {
          const n = (S.f.kidTalk || 0) % 3; S.f.kidTalk = n + 1; G.save();
          say([[['Arjun', 'Careful near the station! Puffs of coal smoke from the engines turn into soot sprites. Swing your bag at them, they hate that.'],
            ['Arjun', 'The monkeys here steal anything shiny. Yesterday one took a brass weight right off the cotton scale!'],
            ['Arjun', 'My uncle says the trains carry cotton all the way to Bombay, then ships take it to England. Then it comes back as cloth. Funny, right?']][n]]);
        } },
      { id: 'guard', accepts: ['ticket'], name: 'Mr. Singh', x: 35, y: 14, reach: 84, pal: G.PAL.guard, opts: { turban: '#2f3f6b' }, spr: 'spr-guard.png', mark: () => G.has('ticket') && !f('gateOpen'),
        look: 'The station gatekeeper, in a blue uniform with brass buttons.', talk: talkGuard }
    ],
    drawUnder(c) { // the gate opens once the ticket is shown
      const X = 36 * T + 20, Y = 15 * T;
      c.fillStyle = '#6b4c2a';
      if (f('gateOpen')) { c.fillRect(X, Y - 4, 42, 7); c.fillStyle='#c39b59';c.fillRect(X,Y-4,42,2); }
      else { c.fillRect(X-5,Y,10,80); for(let y=Y+8;y<Y+80;y+=18)c.fillRect(X-16,y,32,5); c.fillStyle='#c39b59';c.fillRect(X-5,Y,3,80); }
    },
    onEnter(spawn) {
      if (f('gateOpen')) { delhi.setTile(36, 15, 'r'); delhi.setTile(36, 16, 'r'); }
      if (f('flashbackPending') && !f('fbDone')) { startFlashback(); return; }
      if (!f('seenDelhi')) {
        set('seenDelhi');
        say([['Davis', 'Whoa. Horse carts, a train whistle, spices… and nobody staring at a phone.'],
          ['Davis', 'The terrarium said Delhi, 1886. India is part of the British Empire right now. Somebody here has a story. I should find them.']]);
      }
    }
  });
  G.scenes.delhi = delhi;

  function talkWeaver() {
    if (f('fbDone')) return G.storyAgain('Sushila', G.WEAVER_FB, () => say([['Sushila', 'Go and see the tea hills, traveler. And remember what you heard by my loom.']]));
    if (G.has('cloth')) {
      return say([['Sushila', 'So you found it. Feel it: smooth, even, every thread the same. A machine made this, far away in Manchester.'],
        ['Sushila', 'It costs less than the thread I would need to weave it. Sit with me. I will tell you how it came to be, the way my grandmother told me, and the parts I lived myself.']],
        () => { startFlashback(); });
    }
    if (!f('metWeaver')) {
      set('metWeaver'); refreshGoal();
      return say([['Sushila', 'Namaste, young traveler. You are not from here. Your clothes say so.'],
        ['Davis', 'No, I’m from… far away. Why is your loom so quiet?'],
        ['Sushila', 'Because fewer people buy my handwoven cloth now. The shops are full of cloth from British mills, and it is cheaper than mine.'],
        ['Sushila', 'Bring me a length of that mill cloth from the bazaar. Then I will show you why, and tell you how it came to be.']]);
    }
    say([['Sushila', 'The mill cloth is sold in the bazaar, through the big gate at the top of the road.']]);
  }
  function talkGuard() {
    if (f('gateOpen')) return say([['Mr. Singh', 'The train to the tea hills is waiting. Mind the gap, young man.']]);
    if (G.has('ticket')) {
      return say([['Davis', 'I have a ticket. Sushila’s grandson gave it to her for me.'],
        ['Mr. Singh', 'Ah, young Raman’s ticket! He works the signals on this line. Through you go.']],
        () => { G.take('ticket'); set('gateOpen'); delhi.setTile(36, 15, 'r'); delhi.setTile(36, 16, 'r'); G.sfx('door'); refreshGoal(); G.toast('🚪 The station gate is open.'); });
    }
    say([['Mr. Singh', 'Platform for ticket holders only. The next train goes north-east, up to the tea hills.'],
      ['Mr. Singh', 'These tracks carry cotton to Bombay, and tea and grain to the ports. Most of the trains carry goods, not people.']]);
    G.note('Indian railways mostly carried raw materials (cotton, tea, grain) to the ports.');
  }
  function boardTrain() {
    if (!f('gateOpen') || f('rode')) return;
    G.panel(`<h2>🚂 All aboard</h2>
      <p>India’s first passenger train ran in <b>1853</b>, near Bombay. By the 1880s, thousands of miles of track tied the country together, and tied its farms and mines to British factories and ports.</p>
      <p>The whistle blows. The train pulls out toward the hills in the north-east.</p>`,
      [{ text: 'Ride to the Tea Hills ▶', fn: () => { set('rode'); G.S.node = 'tea'; G.save(); G.WORLD.nodes.tea.enter(); G.toast('🍃 A new path is open: Delhi to the Tea Hills.', 4000); } }]);
  }

  /* ---------- the bazaar: landmark adventure, side view ---------- */
  const GY = 500;
  const flipFallback = fn => k => { k.scale(-1, 1); fn(k); };
  const bazaar = G.makeSide({
    id: 'bazaar', name: 'Chandni Chowk Bazaar · Delhi, 1886', song: 'realm6',
    panels: ['bazaar-1.png', 'bazaar-2.png', 'bazaar-3.png'], panelW: 810, groundY: GY, davisH: 190, startX: 140, minX: 60, maxX: 2360,
    goal: G.goalText,
    lookAround: 'Lanterns, sacks of spice, bolts of cloth, and noise everywhere. The bazaar goes on and on.',
    noUse: () => 'That item does not help with this trade. Try a different person or object.',
    onEnter() {
      if (!f('seenBazaar')) { set('seenBazaar'); setTimeout(() => G.toast('Click people and things to talk, look and give. With keys: walk, then press E.', 5000), 400); }
    },
    paint: paintBazaar,
    hotspots: [
      { id: 'exit', name: 'Way out to the street', x: 0, y: 140, w: 100, h: 380, at: 70,
        look: 'The archway back out to the street.', act: () => { G.sfx('door'); G.go('delhi', 'bazaar'); } },
      { id: 'stall', name: 'Chai stall', x: 230, y: 330, w: 120, h: 140, at: 300, look: 'A brass kettle bubbles on a little charcoal stove. It smells of ginger and cardamom.' },
      { id: 'chai', name: 'Chai seller', x: 370, y: 300, w: 80, h: 200, at: 300,
        draw: c => G.sprite(c, 'spr-chai.png', 410, GY, 112, 180, flipFallback(k => G.sideNpc(k, 'chai', 180))),
        look: 'A smiling woman pouring tea into clay cups.', act: talkChai, use: id => { if (id === 'chana') { say([['Chai seller', 'Keep them, keep them! That monkey will want them more than I do.']]); return true; } } },
      { id: 'monkey', name: 'Monkey on the awning', x: 560, y: 120, w: 110, h: 120, at: 610,
        draw: (c, t) => G.sprite(c, f('gotWeight') ? 'spr-monkey-fed.png' : 'spr-monkey-side.png', 615, 222, 100, 100, k => G.sideMonkey(k, t, !f('gotWeight'))),
        look: () => f('gotWeight') ? 'The monkey is happily munching chana. It has forgotten all about the weight.' : 'A monkey sits on the awning, hugging a shiny brass weight. It’s way too high to reach.',
        act: () => G.has('chana') && !f('gotWeight') ? bazaar.def.hotspots.find(h => h.id === 'monkey').use('chana') : say([['Davis', f('gotWeight') ? 'He’s busy with his snack now.' : 'Hey! Give that back! …He just stuck his tongue out at me. Maybe he’d trade for something.']]),
        use: id => {
          if (id !== 'chana' || f('gotWeight')) return false;
          G.take('chana'); set('gotWeight');
          say([['Davis', 'Here, buddy. Want some chana?'], ['Davis', 'He grabbed the snack… and dropped the weight! Got it.']], () => { G.give('weight'); refreshGoal(); });
          return true;
        } },
      { id: 'bales', name: 'Cotton bales', x: 860, y: 230, w: 300, h: 260, at: 1000,
        look: 'Huge bales of raw cotton, picked in the fields and pressed tight. Each one is stamped for the port of Bombay.' },
      { id: 'trader', name: 'Cotton trader', x: 1170, y: 300, w: 80, h: 200, at: 1120,
        draw: c => G.sprite(c, 'spr-trader.png', 1210, GY, 112, 180, flipFallback(k => G.sideNpc(k, 'trader', 180))),
        look: 'A worried man with an account book, staring at an empty scale pan.', act: talkTrader,
        use: id => {
          if (id !== 'weight') return false;
          G.take('weight'); set('gotRupee');
          say([['Cotton trader', 'My weight! You got it back from that thief? Bless you, child.'],
            ['Cotton trader', 'Now I can weigh the bales before the railway agent comes. Here, a rupee for your trouble.'],
            ['Cotton trader', 'Look at the coin: Queen Victoria, Empress of India. Her face is on our money, and our cotton is on her ships.']],
            () => { G.give('rupee'); refreshGoal(); G.note('Raw cotton goes from India by train to Bombay, then by ship to the mills of Britain.'); });
          return true;
        } },
      { id: 'scale', draw: c => { if (f('gotRupee')) G.sprite(c, 'item-weight.png', 1400, 330, 22, 26, () => {}); }, name: 'Hanging scale', x: 1270, y: 200, w: 140, h: 220, at: 1300,
        look: () => f('gotRupee') ? 'The scale is working again. A bale of cotton is being weighed.' : 'A big balance scale. One pan is empty: the brass weight is missing.' },
      { id: 'bolts', name: 'Bolts of mill cloth', x: 1720, y: 200, w: 220, h: 280, at: 1820,
        look: 'Shelf after shelf of cloth, every bolt exactly the same. Machine-made.' },
      { id: 'merchant', name: 'Cloth merchant', x: 1970, y: 300, w: 80, h: 200, at: 1920,
        draw: c => G.sprite(c, 'spr-merchant.png', 2010, GY, 112, 180, flipFallback(k => G.sideNpc(k, 'merchant', 180))),
        look: 'A cloth merchant in a purple coat, measuring cloth with his arm.', act: talkMerchant,
        use: id => {
          if (id !== 'rupee') return false;
          G.take('rupee'); set('gotCloth');
          say([['Cloth merchant', 'One rupee? For you, a good length of the best Manchester cotton.']], () => { G.give('cloth'); refreshGoal(); });
          return true;
        } },
      { id: 'sign', name: 'Shop sign', x: 2180, y: 120, w: 160, h: 170, at: 2240,
        look: 'A painted sign of a smoking factory chimney. The merchant is proud that his cloth comes from a mill.' }
    ]
  });
  G.scenes.bazaar = bazaar;

  function talkChai() {
    if (G.has('chana') || f('gotWeight')) return say([['Chai seller', f('gotWeight') ? 'You got the weight back? Clever! That monkey has eaten better than me today.' : 'Try the chana on that monkey. He can’t say no to a snack.']]);
    say([['Chai seller', 'Chai! Hot and sweet! You look lost, young man.'],
      ['Davis', 'I’m looking for cloth. The machine-made kind.'],
      ['Chai seller', 'Then go to the merchant at the far end. Everyone buys his Manchester cloth now. My cousin was a weaver. Now he carries bales for the cotton trader.'],
      ['Chai seller', 'Speaking of the cotton trader, that rascal monkey on the awning stole the brass weight right off his scale. The poor man can’t sell a thing.'],
      ['Chai seller', 'Here, take some roasted chana. On the house. You look hungry, and so does that monkey.']],
      () => { G.give('chana'); refreshGoal(); });
  }
  function talkTrader() {
    if (f('gotRupee')) return say([['Cotton trader', 'Weighing, weighing! These bales go by train to Bombay, and by ship to England.']]);
    const pay = G.has('weight') ? () => bazaar.def.hotspots.find(h => h.id === 'trader').use('weight') : undefined; // one click: Davis hands it over
    if (pay && f('metTrader')) return pay();
    set('metTrader');
    say([...(pay ? [] : [['Cotton trader', 'Ruined! That monkey took the brass weight from my scale. The railway agent pays by weight, and without it I cannot sell.']]),
      ['Davis', 'Where does all this cotton go?'],
      ['Cotton trader', 'By train to the port of Bombay. Then by ship to the mills of Britain. India grows the cotton; Britain makes the cloth.'],
      ['Cotton trader', 'Then they sell the cloth back to us. Funny how that works.']], pay);
    G.note('India grew raw cotton; British mills turned it into cloth and sold it back to India.');
  }
  function talkMerchant() {
    if (f('gotCloth')) return say([['Cloth merchant', 'Fine cloth, fair price! Tell your friends.']]);
    const pay = G.has('rupee') ? () => bazaar.def.hotspots.find(h => h.id === 'merchant').use('rupee') : undefined;
    if (pay && f('metMerchant')) return pay();
    set('metMerchant'); refreshGoal();
    say([['Cloth merchant', 'Cloth from the mills of Manchester! Cheaper than anything from a Delhi loom!'],
      ['Davis', 'How can it be cheaper? It came all the way from England.'],
      ['Cloth merchant', 'Machines, my young friend. One steam mill makes more cloth in a day than a hundred weavers. And the railways bring it to every town.'],
      ['Cloth merchant', G.has('rupee') ? 'You have a rupee? Then let us do business.' : 'A good length costs one rupee. Come back when you have one.']], pay);
  }

  // placeholder painting for the three bazaar panels
  function paintBazaar(c, i, x0) {
    const W = 810;
    const sky = c.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, '#f7d9a0'); sky.addColorStop(1, '#f1c27a');
    c.fillStyle = sky; c.fillRect(x0, 0, W, 540);
    // back wall of shops
    c.fillStyle = ['#d9a86c', '#cf9d60', '#d6a46a'][i]; c.fillRect(x0, 60, W, 380);
    for (let a = 0; a < 4; a++) { // arches
      const ax = x0 + 60 + a * 190;
      c.fillStyle = '#9a6a3a'; c.beginPath(); c.moveTo(ax, 420); c.lineTo(ax, 230); c.quadraticCurveTo(ax + 60, 150, ax + 120, 230); c.lineTo(ax + 120, 420); c.fill();
      c.fillStyle = '#5a3a1a'; c.beginPath(); c.moveTo(ax + 12, 420); c.lineTo(ax + 12, 238); c.quadraticCurveTo(ax + 60, 172, ax + 108, 238); c.lineTo(ax + 108, 420); c.fill();
    }
    c.fillStyle = '#b07a46'; c.fillRect(x0, 50, W, 16);
    // lanterns
    for (let l = 0; l < 5; l++) { const lx = x0 + 80 + l * 160; c.strokeStyle = '#3a2a18'; c.beginPath(); c.moveTo(lx, 66); c.lineTo(lx, 96); c.stroke(); c.fillStyle = l % 2 ? '#e8503a' : '#f3c34a'; c.beginPath(); c.ellipse(lx, 108, 10, 14, 0, 0, 7); c.fill(); }
    // ground
    c.fillStyle = '#c9a678'; c.fillRect(x0, 430, W, 110);
    c.fillStyle = '#b8956a'; for (let x = 0; x < W; x += 48) for (let y = 440; y < 540; y += 26) c.fillRect(x0 + x + (y % 52 ? 0 : 24), y, 40, 3);
    if (i === 0) {
      c.fillStyle = '#b5543a'; c.fillRect(x0, 120, 100, 330); c.fillStyle = '#f7d9a0'; c.beginPath(); c.moveTo(x0 + 10, 440); c.lineTo(x0 + 10, 220); c.quadraticCurveTo(x0 + 50, 150, x0 + 90, 220); c.lineTo(x0 + 90, 440); c.fill();
      c.fillStyle = '#7a4a22'; c.fillRect(x0 + 230, 380, 130, 70); c.fillStyle = '#9a6a3a'; c.fillRect(x0 + 224, 372, 142, 12);
      c.fillStyle = '#c99a3a'; c.beginPath(); c.ellipse(x0 + 280, 360, 18, 14, 0, 0, 7); c.fill(); c.fillRect(x0 + 292, 350, 16, 5);
      for (let s = 0; s < 8; s++) { c.fillStyle = s % 2 ? '#f2e6c4' : '#d2452f'; c.fillRect(x0 + 520 + s * 20, 200, 20, 40); }
      c.fillStyle = '#7a4a22'; c.fillRect(x0 + 516, 196, 168, 6); c.fillRect(x0 + 520, 240, 4, 190); c.fillRect(x0 + 676, 240, 4, 190);
    }
    if (i === 1) {
      for (let b = 0; b < 9; b++) { const bx = 860 - x0 + x0 + (b % 3) * 95, by = 400 - Math.floor(b / 3) * 70; c.fillStyle = '#f4f0e6'; G.rr(c, bx, by, 90, 66, 10); c.fill(); c.strokeStyle = '#8a6a43'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + 30, by); c.lineTo(bx + 30, by + 66); c.moveTo(bx + 60, by); c.lineTo(bx + 60, by + 66); c.stroke(); }
      c.strokeStyle = '#5a3a1a'; c.lineWidth = 8; c.beginPath(); c.moveTo(1340, 440); c.lineTo(1340, 200); c.moveTo(1270, 210); c.lineTo(1410, 210); c.stroke();
      c.lineWidth = 2; c.beginPath(); c.moveTo(1280, 210); c.lineTo(1280, 320); c.moveTo(1400, 210); c.lineTo(1400, 320); c.stroke();
      c.fillStyle = '#c99a3a'; c.beginPath(); c.ellipse(1280, 325, 30, 8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(1400, 325, 30, 8, 0, 0, 7); c.fill();
      if (f('gotRupee')) { c.fillStyle = '#f4f0e6'; G.rr(c, 1255, 290, 50, 32, 6); c.fill(); c.fillStyle = '#c99a3a'; G.rr(c, 1390, 300, 20, 22, 3); c.fill(); }
    }
    if (i === 2) {
      c.fillStyle = '#6b4423'; c.fillRect(1720, 190, 230, 260);
      for (let r = 0; r < 4; r++) for (let b = 0; b < 5; b++) { c.fillStyle = ['#f4f0e6', '#e8e0f0', '#f0e0d0', '#dfeaf2'][r]; G.rr(c, 1728 + b * 44, 200 + r * 60, 40, 50, 4); c.fill(); }
      c.fillStyle = '#8a3b12'; c.fillRect(1940, 420, 140, 30);
      c.fillStyle = '#f2e6c4'; c.fillRect(2190, 130, 140, 150); c.strokeStyle = '#5a3a1a'; c.lineWidth = 4; c.strokeRect(2190, 130, 140, 150);
      c.fillStyle = '#5a5a5a'; c.fillRect(2245, 170, 26, 90); c.fillStyle = '#8a8a8a'; c.beginPath(); c.arc(2262, 160, 16, 0, 7); c.arc(2280, 145, 12, 0, 7); c.fill();
      c.fillStyle = '#a08060'; c.fillRect(2380, 60, 50, 390);
    }
  }

  /* ---------- Sushila's flashback ---------- */
  const WEAVER_FB = {
    who: 'Sushila', song: 'flashback', backTo: 'Delhi',
    beats: [
      { img: 'fb-weaver-1.png', band: 'Delhi, about 1800 · Sushila’s grandmother at her loom',
        lines: ['When my grandmother was a girl, cloth woven by hand in India was famous all over the world.',
          'Fine Indian cotton was sold in Africa, across Asia, and in Europe. Weavers like her were proud of their work.'],
        asks: [{ q: 'Who bought all that cloth?', a: ['Traders from many lands. The British East India Company bought it too, and sold it in Britain. For a long time, Indian cloth was some of the most wanted cloth in the world.'] },
          { q: 'Did she teach you to weave?', a: ['Yes. My hands learned on her loom. That is why it hurts to hear it so quiet now.'] }] },
      { img: 'fb-weaver-2.png', band: 'The early 1800s · Company ships and British mills',
        lines: ['Then things changed. In Britain, people built machines that could spin and weave cotton. Huge mills in cities like Manchester ran day and night on steam.',
          'The East India Company already ruled large parts of India. Its ships carried our <b>raw cotton</b> to those mills, and brought back cheap machine-made cloth.'],
        asks: [{ q: 'So the cotton left India and came back as cloth?', a: ['Yes. The <b>raw materials</b> went out. The <b>manufactured goods</b> came back, and we were made to buy them. That is how a <b>colony</b> was made to work for the factories.'] },
          { q: 'Why couldn’t the weavers just sell their cloth for less?', a: ['A machine is faster than any hand. And the rules of trade were written in Britain. Our cloth was taxed heavily when it went to Britain, while British cloth came into India with low taxes.'] }] },
      { img: 'fb-weaver-3.png', band: 'May 1857 · The rebellion reaches Delhi',
        lines: ['In 1857, when I was a young woman, Indian soldiers in the Company’s army, the <b>sepoys</b>, rose up against their British officers.',
          'They marched to Delhi, and many people joined them. After months of fighting, the British took the city back.'],
        asks: [{ q: 'Why did the soldiers rise up?', a: ['Anger had been growing for years, over land, taxes, and the British pushing aside old ways.', 'The spark was a rumor that new rifle cartridges were greased with cow and pig fat. That insulted both Hindus and Muslims.'] },
          { q: 'What happened to Delhi afterward?', a: ['Many people were killed or driven out of the city. The old Mughal emperor, Bahadur Shah Zafar, was sent away to Burma.', 'I do not like to speak of those months for long.'] }] },
      { img: 'fb-weaver-4.png', band: '1858 to 1877 · The British Raj',
        lines: ['After the rebellion, the British government ended the Company’s rule. In <b>1858</b> the Crown itself took direct control of India. We call it the <b>Raj</b>, which means “rule.”',
          'Queen Victoria took the title Empress of India in 1876; it was proclaimed at Delhi in 1877. The British called India the “jewel in the crown.”'],
        asks: [{ q: 'Did British rule change everyday life?', a: ['Very much. The British built <b>railways</b> and telegraph lines across India. The trains carry cotton, tea and grain to the ports, and carry British goods to every town.', 'They help people travel, too. But ask yourself: whose needs were the tracks built for?'] },
          { q: 'Why did Britain want India so much?', a: ['Raw materials for its factories. Millions of people to buy its goods. Soldiers for its army. A strong country growing rich by ruling other lands: that is <b>imperialism</b>.'] }] },
      { img: 'fb-weaver-5.png', band: 'Delhi, 1886 · Now',
        lines: ['Now it is 1886. My loom is quiet, but the young people are not.',
          'Last year, in Bombay, educated Indians formed the <b>Indian National Congress</b>. They want Indians to have a voice in how India is ruled.'],
        asks: [{ q: 'Will India be free one day?', a: ['Who can say? You have a strange look about you, traveler, as if you already know the answer.', 'If freedom comes, I think it will come from many people working together, not from one person alone.'] },
          { q: 'How can I help?', a: ['Remember what you heard, and tell it.', 'And take this. My grandson Raman works on the railway. It is a ticket to the tea hills in the north-east, where our land grows tea for British cups. Go and see.'] }] }
    ],
    recap: {
      title: 'Imperialism in India (Unit 4.3)',
      ideas: [
        '<b>Imperialism</b> is when a strong country takes control of another land’s government, trade or people. Britain’s rule of India is a main example.',
        'India once sold handwoven cloth around the world. British mills made cheaper cloth with machines, and many Indian weavers lost their buyers.',
        'The colony sent <b>raw materials</b> such as cotton and tea to Britain and bought <b>manufactured goods</b> such as mill cloth.',
        'After the Sepoy Rebellion of 1857, the British government took direct control in 1858: the British <b>Raj</b>.',
        'Railways and telegraph lines tied India’s economy to Britain’s factories and ports.',
        'In 1885 the Indian National Congress formed, an early step in Indian <b>nationalism</b>.'
      ],
      timeline: [['1853', 'First passenger railway'], ['1857', 'Sepoy Rebellion'], ['1858', 'British Raj begins'], ['1869', 'Suez Canal opens'], ['1877', 'Delhi proclamation: Empress of India'], ['1885', 'Indian National Congress']],
      terms: [['Imperialism', 'a strong nation controlling other lands'], ['Colony', 'a land ruled by another country'], ['Raw materials', 'cotton, tea and other goods used to make products'],
        ['Manufactured goods', 'things made in factories'], ['Sepoy', 'an Indian soldier in the British army'], ['Raj', 'British rule over India, 1858 to 1947'],
        ['Cash crop', 'a crop grown to sell, like cotton or tea'], ['Nationalism', 'pride in your nation and the wish for it to rule itself']]
    },
    check: [
      { q: 'What did India send to the mills in Britain?', opts: ['Raw cotton', 'Finished cloth', 'Steam engines'], ok: 0,
        why: 'India sent raw cotton, a raw material. The mills turned it into cloth.' },
      { q: 'Why did many Indian hand-weavers lose their work?', opts: ['India made weaving against the law', 'Cheap machine-made cloth from British mills took their buyers', 'Cotton stopped growing in India'], ok: 1,
        why: 'Machine-made cloth from British mills was cheaper, and trade rules favored Britain, so buyers stopped buying handwoven cloth.' },
      { q: 'What happened after the Sepoy Rebellion of 1857?', opts: ['India became independent', 'The East India Company got more power', 'The British government took direct control of India (the Raj)'], ok: 2,
        why: 'In 1858 the British Crown took over from the East India Company. That began the British Raj.' },
      { q: 'Who were the sepoys?', opts: ['Indian soldiers in the British army', 'British factory owners', 'Tea farmers in the hills'], ok: 0,
        why: 'Sepoys were Indian soldiers serving in the army of the East India Company, and later the British.' },
      { q: 'Why did Britain build railways in India?', opts: ['Only so Indian families could visit each other', 'To carry raw materials to the ports and British goods inland', 'To win a race with France'], ok: 1,
        why: 'The railways mainly moved raw materials like cotton and tea to the ports, and British goods into India. People rode them too.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> Imperialism in India<br>🎫 <b>Item:</b> Railway ticket (word: <b>railroad</b>). Show it at the station gate to open the path to the Tea Hills.<br>🌱 A new sprout grows in the terrarium back home.</p>'
  };
  G.WEAVER_FB = WEAVER_FB;
  function startFlashback() {
    set('flashbackPending');
    G.flashback(WEAVER_FB, () => {
      G.take('cloth'); delete S.f.flashbackPending;
      set('fbDone');
      if (!S.journal.some(p => p.title === 'Imperialism in India')) {
        S.journal.push({ title: 'Imperialism in India', html: '<ul>' + WEAVER_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      }
      G.give('ticket'); refreshGoal();
      say([['Sushila', 'Go on, then. Mr. Singh at the station gate will let you through with that ticket.']]);
    });
  }
  G.teacherFlashback = () => { G.go('delhi', 'west'); G.closePanel(); startFlashback(); };
})();

/* Tea Hills now lives in content/teahills.js (cozy garden map + station landmark + Mira's flashback). */

// Short connections between the places; shown below the world map after a completed story.
G.WORLD.reflection = () => G.S.f.teaFbDone ? 'Tea and opium link India, China and Britain; railways carry crops toward overseas markets.'
  : G.S.f.manDone ? 'Manchester’s mills need cotton and distant markets; Indian weavers face competing factory cloth.'
  : G.S.f.fbDone ? 'India’s weavers face competition from British factory cloth. The same trade connects distant lives.' : '';
