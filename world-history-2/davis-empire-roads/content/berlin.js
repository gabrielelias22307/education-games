/* Davis Unit 4 · Berlin, 1871 (Unit 4.2 Nationalism: the unification of Germany). Started by Claude 2026-12-20.
   Story chain:
     World map: finishing Manchester opens Berlin (Will's locomotive drawing points there: Borsig built engines in Berlin)
     Berlin street (cozy map): Frau Lindner, an old printer, gives Davis an Extra edition: "German Empire proclaimed" (word: nationalism)
       and asks him to take it to her grandson Paul at the Borsig locomotive works. Jan, a Polish worker, and Greta, a schoolgirl, add other views.
     Borsig works (landmark, side view): Paul and the foreman explain railways, coal, iron and the customs union.
       Use the Extra on Paul and choose what pulled the German states together -> Zollverein map (word: unification)
     Back to Frau Lindner: her flashback (1815 confederation, 1834 Zollverein, 1848 revolution, Bismarck and three wars, 1871 empire)
       -> journal page + recap quote (Bismarck 1862, in content/lessons-extra.js) -> the road to Port Said opens
   People and the print shop are fictional; dates are standard World History II content. Pictures: content/berlin-assets.js. */
(function () {
  const G = window.G, T = 40, S = G.S;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);

  Object.assign(G.ITEMS, {
    extra: { name: 'Extra edition', icon: '📰', img: 'item-extra.png', word: 'Nationalism',
      def: 'the belief that people who share a language, culture and history should have their own nation and government.',
      look: 'A one-page Extra edition, January 1871, still smelling of ink: “German Empire proclaimed! King Wilhelm of Prussia is German Emperor.”' },
    zollmap: { name: 'Customs union map', icon: '🗺️', img: 'item-zollmap.png', word: 'Unification',
      def: 'joining separate states into one country. Germany was unified in 1871, Italy in 1861.',
      look: 'A worn map from the Borsig office. The German states in the customs union, the Zollverein, are colored in, with the railways drawn on top.' }
  });
  Object.assign(G.FACES, { 'Frau Lindner': 'face-lindner.png', Jan: 'face-jan.png', Greta: 'face-greta.png', Paul: 'face-paul.png' });
  if (f('berlinExtra') && !f('berlinDone') && !G.has('extra')) G.give('extra', true);
  if (f('berlinDone') && !G.has('zollmap')) G.give('zollmap', true);

  function step() {
    if (!f('berlinExtra')) return 'lindner';
    if (!f('berlinDone')) return f('metPaul') ? 'show' : 'paul';
    if (!f('berlinFbDone')) return 'back';
    return 'done';
  }
  const GOALS = {
    lindner: 'Meet Frau Lindner outside the print shop.',
    paul: 'Take the Extra edition to Paul at the Borsig locomotive works.',
    show: 'Show Paul the Extra edition. What pulled the German states together?',
    back: 'Go back to Frau Lindner at the print shop.',
    done: 'Berlin is done. The road to Port Said is open on the world map.'
  };
  const goalText = () => GOALS[step()];
  const refreshGoal = () => G.setGoal(goalText());

  /* ---------- cozy map: a Berlin street, 1871 ---------- */
  const rects = [
    { t: 'x', x: 0, y: 0, w: 48, h: 1 },
    { t: 'r', x: 0, y: 14, w: 48, h: 3 },                               // Unter den Linden, the great avenue
    { t: 'r', x: 22, y: 17, w: 3, h: 9 },                               // the street down to the river
    { t: 'r', x: 36, y: 11, w: 2, h: 3 },                               // the lane to the works gate
    { t: 'b', x: 1, y: 3, w: 10, h: 9, label: 'Brandenburg Gate', roof: '#a8a090', wall: '#d8d0bc', look: 'The Brandenburg Gate, built in 1791. In June 1871 the victorious army marched through it, and crowds cheered the new German Empire.' },
    // the linden pits are look-only; only the trunks are solid (def.boxes below), so Davis can walk the avenue past them
    ...[11, 23, 33].map(x => ({ t: 'r', x, y: 14, w: 2, h: 2, label: 'Linden trees', look: 'Linden trees line the avenue. That is why it is called Unter den Linden: “under the lindens.”' })),
    { t: 'b', x: 11, y: 4, w: 9, h: 8, label: 'Lindner & Daughter, Printers', roof: '#6a4a3a', wall: '#c8a878', look: 'A small print shop. Posters, handbills and newspaper Extras come off its press every day.' },
    { t: 'b', x: 19, y: 2, w: 10, h: 10, label: 'Royal Opera House', roof: '#5a6a5a', wall: '#e4d6b8', look: 'The opera house on Unter den Linden. Berlin is the capital of Prussia, and now of all Germany.' },
    { t: 'b', x: 29, y: 2, w: 16, h: 10, label: 'Borsig Locomotive Works', roof: '#4a4a52', wall: '#9a5a44', look: 'The Borsig works. Its first locomotive ran in 1841, and by 1858 it had built a thousand. Germany no longer has to buy its engines from Britain.' },
    { t: 'D', x: 36, y: 11, w: 2, h: 1, label: 'Works gate (go in)' },
    { t: 'z', x: 27, y: 18, w: 1, h: 4, label: 'Advertising column', look: 'A round advertising column, invented in Berlin in 1855. Today it is covered in posters for the victory parade.' },
    { t: 'b', x: 1, y: 17, w: 17, h: 8, label: 'Tenement houses', roof: '#6a6a6a', wall: '#b0a08a', look: 'Tall rental blocks with back courtyards. Berlin is growing fast as people come from the countryside, and from Prussia’s Polish lands, to work in the factories.' },
    { t: 'b', x: 30, y: 17, w: 12, h: 8, label: 'Café', roof: '#7a3a3a', wall: '#e0c8a0', look: 'A café full of people reading the newspapers aloud. Everyone is talking about the Kaiser.' },
    { t: 'w', x: 0, y: 26, w: 48, h: 6, label: 'River Spree', look: 'The River Spree. Barges bring coal and iron into the city for the factories.' },
    { t: 'x', x: 46, y: 1, w: 2, h: 13 }, { t: 'x', x: 46, y: 17, w: 2, h: 9 }
  ];
  const street = G.makeTopdown({
    id: 'berlin', name: 'Berlin · 1871', art: 'map-berlin.png', eveningArt: 'map-berlin-evening.png', eveningWhen: () => f('berlinFbDone'), song: 'realm4', charH: 78,
    w: 1920, h: 1280, rects, boxes: [480, 960, 1360].map(cx => ({ x: cx - 15, y: 596, w: 30, h: 26 })),
    spawns: { start: [1 * T + 20, 15 * T + 20, 'right'], west: [1 * T + 20, 15 * T + 20, 'right'], works: [37 * T, 13 * T, 'down'] },
    foes: [{ type: 'rat', x: 20, y: 24 }, { type: 'rat', x: 24, y: 22 }, { type: 'rat', x: 42, y: 17 }],
    ouchText: 'Ouch! Rats come up from the river. Press Space (or 👜 Swing) to chase them off.',
    goal: goalText,
    zones: [
      { x: 0, y: 14, w: 1, h: 3, fn: () => { G.sfx('door'); G.S.node = 'berlin'; G.go('world'); } },
      { x: 36, y: 11, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('borsig', 'fresh'); } }
    ],
    npcs: [
      { id: 'lindner', name: 'Frau Lindner', x: 16, y: 16, reach: 70, spr: 'spr-lindner.png', pal: { skin: '#ecc6a4', hair: '#d8d4cc', top: '#3a3a4a', bottom: '#3a3a4a' }, opts: { scarf: '#7a2a2a' },
        mark: () => !f('berlinExtra') || (f('berlinDone') && !f('berlinFbDone')),
        look: 'Frau Lindner, an old printer with ink on her fingers and a bundle of newspapers.', talk: talkLindner },
      { id: 'jan', name: 'Jan', x: 14, y: 25, spr: 'spr-jan.png', pal: { skin: '#e4b896', hair: '#8a6a3a', top: '#5a6a7a', bottom: '#3a3a3a' },
        look: 'Jan, a young factory worker, eating his lunch on the tenement steps.', talk: talkJan },
      { id: 'greta', name: 'Greta', x: 29, y: 16, kid: true, spr: 'spr-greta.png', pal: { skin: '#f0cfae', hair: '#c89a4a', top: '#7a3a5a', bottom: '#4a3a4a' },
        look: 'Greta, a schoolgirl with a satchel, staring at the posters.', talk: talkGreta }
    ],
    onEnter() {
      G.S.node = 'berlin';
      if (f('berlinFbPending') && !f('berlinFbDone')) { startFlashback(); return; }
      if (!f('seenBerlin')) { set('seenBerlin'); say([['Davis', 'Flags on every window, and a newspaper in every hand. Will’s drawing brought me here.'], ['Davis', 'Everybody looks happy. But one old woman with ink on her hands does not.']]); }
    }
  });
  G.scenes.berlin = street;

  function talkLindner() {
    if (f('berlinFbDone')) return G.placeOwed('berlin') ? G.placeEnd('berlin') : G.storyAgain('Frau Lindner', G.LINDNER_FB, () => say([['Frau Lindner', 'Print the truth, Davis, even when the crowds are cheering for something else.']]));
    if (f('berlinDone')) return say([['Frau Lindner', 'So Paul showed you the map. Railways, a customs union, and three wars. That is how they did it.'],
      ['Frau Lindner', 'Sit with me. I set type for fifty years. I will tell you how the Germans became one nation, and what it cost.']], startFlashback);
    if (G.has('extra')) return say([['Frau Lindner', 'Take the Extra to Paul at the Borsig works. The gate is up the lane on the right.']]);
    say([['Frau Lindner', 'The city wants five hundred victory posters tonight. My helper Emil was killed in the war in France.'],
      ['Davis', 'I’m sorry. I’m Davis. What are the posters for?'],
      ['Frau Lindner', 'Since January, our German states are one empire. Many dreamed of one language, one nation. That is called <b>nationalism</b>.'],
      ['Frau Lindner', 'Was the dream enough? Take this Extra to my grandson Paul at the Borsig locomotive works. Ask him what really pulled the states together.']], () => { set('berlinExtra'); G.give('extra'); refreshGoal(); });
  }
  function talkJan() {
    const n = (S.f.janTalk || 0) % 3; S.f.janTalk = n + 1; G.save();
    say([[['Jan', 'I am Polish. My village is in Posen, which Prussia took when Poland was divided. Now they say I am a German citizen.'],
      ['Jan', 'One nation, one language, they say. At school my little brother must speak German. Nationalism makes some people feel at home and others feel like strangers.'],
      ['Jan', 'I build boilers at Borsig. Good work, long hours. Half the men in my shift came from the farms in the east.']][n]]);
  }
  function talkGreta() {
    const n = (S.f.gretaTalk || 0) % 3; S.f.gretaTalk = n + 1; G.save();
    say([[['Greta', 'Our teacher says the Grimm brothers collected German fairy tales to show we are one people. Do you know Hansel and Gretel? I am named after her!'],
      ['Greta', 'There will be a victory parade through the Brandenburg Gate. Papa says Germany beat France, and the new empire was proclaimed in the palace at Versailles, in France itself!'],
      ['Greta', 'Italy became one country ten years ago. Papa says now we have caught up.']][n]]);
  }

  /* ---------- landmark: the Borsig locomotive works (side view) ---------- */
  function paul() {
    if (f('berlinDone')) return say([['Paul', 'Keep the map. Grandmother will want to tell you the rest.']]);
    if (f('metPaul') && G.has('extra')) return showExtra('extra');
    set('metPaul'); refreshGoal();
    G.say([{ who: 'Paul', text: 'Grandmother sent you? Welcome to Borsig! We build locomotives here. Thirty years ago Germany bought its engines from England. Now we sell ours.' },
      { who: 'Paul', text: 'Locomotives need coal and iron. The coal comes from the Ruhr, the iron from Silesia. The railways cross a dozen borders to get here.' },
      { who: 'Paul', text: 'Show me that Extra. Then tell me: what really pulled the German states together?' }], G.has('extra') ? () => showExtra('extra') : undefined);
  }
  function finish() {
    set('berlinDone'); G.take('extra'); G.give('zollmap');
    const title = 'Railways, customs and a new nation';
    const html = '<ul><li>Before 1871 there was no Germany: dozens of German states shared a language but not a government.</li><li>The <b>Zollverein</b> (1834), a customs union led by Prussia, let goods move between states without taxes. Railways and industry tied the states together.</li><li>Prussia’s army and three short wars finished the job. In 1871 the German Empire was proclaimed.</li></ul>';
    if (!S.journal.some(p => p.title === title)) S.journal.push({ title, html });
    G.note('The Zollverein customs union (1834), railways and Prussia’s wars helped unify Germany in 1871.'); G.save(); refreshGoal();
    G.say([{ who: 'Paul', text: 'Exactly. Take this map from the office: the customs union, with the railways drawn on top. Trade and iron came first; the army came last.' },
      { who: 'Davis', text: 'So the states were tied together by railways and trade before they were one country. Then war finished it.' }],
      () => G.panel('<h2>Germany on the map</h2><p>A new journal page explains how trade, railways and war unified Germany. Go back to Frau Lindner at the print shop.</p>',
        [{ text: 'Back to the street', fn: () => G.go('berlin', 'works') }, { text: 'Export my work', alt: true, fn: () => G.exportWork() }]));
  }
  function showExtra(id) {
    if (id === 'drawing') { G.say([{ who: 'Paul', text: 'An English engine! Borsig copied engines like that in the 1840s. Now we build better ones ourselves. That is how industry spread across Europe.' }]); return true; }
    if (id !== 'extra') return false;
    if (!f('metPaul')) { paul(); return true; }
    G.askOnce('Paul', 'What really pulled the German states together?', [
      { text: 'All the German people voted to unite in a free election.', why: { who: 'Paul', text: 'People tried that in 1848, and it failed. Nobody voted in 1871. Think about trade, railways and the army.' } },
      { text: 'A shared language, trade with no border taxes, railways, and then Prussia’s wars.', ok: true, fn: finish },
      { text: 'Britain and France asked the German states to unite.', why: { who: 'Paul', text: 'France fought hard to stop it! The pull came from inside: trade, railways, a shared language, and Prussia.' } }
    ]); return true;
  }
  G.scenes.borsig = G.makeSide({
    id: 'borsig', name: 'Borsig Locomotive Works · Berlin, 1871', song: 'realm4', panels: ['borsig-1.png', 'borsig-2.png'], panelW: 960, groundY: 500, davisH: 190, startX: 110, minX: 60, maxX: 1860,
    goal: goalText,
    lookAround: 'A huge hall full of smoke, sparks and noise. Half-built locomotives stand in a row.',
    paint(c) { c.fillStyle = '#5a4a44'; c.fillRect(0, 0, 1920, 540); c.fillStyle = '#7a6a5a'; c.fillRect(0, 430, 1920, 110); c.fillStyle = '#3a302a'; for (let x = 60; x < 1920; x += 240) c.fillRect(x, 60, 30, 370); },
    noUse: () => 'That doesn’t help here.',
    onEnter() { G.S.node = 'berlin'; },
    hotspots: [
      { id: 'exit', name: 'Back to the street', x: 0, y: 100, w: 100, h: 420, at: 70, look: 'The works gate, back to the street.', act: () => { G.sfx('door'); G.go('berlin', 'works'); } },
      { id: 'loco', name: 'Locomotive', x: 420, y: 200, w: 360, h: 250, at: 600, look: 'A new locomotive, almost finished. Borsig built its thousandth engine in 1858. Many will be sold to railways across Germany, Russia and beyond.',
        act: () => G.say([{ who: 'Davis', text: 'Manchester taught the world to build these. Now Berlin builds its own.' }]), use: id => id === 'drawing' ? showExtra('drawing') : false },
      { id: 'furnace', name: 'Furnace', x: 900, y: 220, w: 200, h: 230, at: 1000, look: 'A furnace roaring with Ruhr coal. Iron and coal are what make a modern state strong.',
        act: () => G.say([{ who: 'Davis', text: 'Too hot to get close. Coal and iron really are power here.' }]) },
      { id: 'paul', name: 'Paul', x: 1300, y: 300, w: 90, h: 200, at: 1250, look: 'Paul, Frau Lindner’s grandson, a young engineer with oil on his sleeves.', act: paul, use: showExtra,
        draw: c => G.sprite(c, 'spr-paul-side.png', 1345, 500, 112, 180, k => { k.scale(-1, 1); G.sidePerson(k, { skin: '#ecc6a4', hair: '#6a4a2a', top: '#4a5a6a', bottom: '#3a3a3a' }, 180, 0, {}); }) },
      { id: 'wallmap', name: 'Wall map', x: 1600, y: 150, w: 180, h: 140, at: 1650, look: 'A wall map of the German states. Prussia stretches across the north. The colored ones joined the Zollverein, the customs union.',
        act: () => G.say([{ who: 'Davis', text: f('berlinDone') ? 'Prussia, Bavaria, Saxony and the rest: now one empire.' : 'So many little states. Paul can explain what tied them together.' }]) }
    ]
  });

  /* ---------- Frau Lindner's flashback ---------- */
  const LINDNER_FB = {
    id: 'berlin', who: 'Frau Lindner', song: 'flashback', backTo: 'Berlin',
    beats: [
      { img: 'fb-lindner-1.png', band: '1806 to 1815 · After Napoleon',
        lines: ['I was born in 1806, the year Napoleon’s armies beat Prussia. Being ruled by the French made many Germans feel, for the first time, that they were one people.',
          'Writers collected German songs and fairy tales, like the Grimm brothers. After Napoleon was beaten in 1815, the kings at the <b>Congress of Vienna</b> left us 39 separate states in a loose confederation, led by Austria.'],
        asks: [{ q: 'Why didn’t they make one Germany in 1815?', a: ['The kings and princes wanted to keep their thrones. And Austria and Prussia each wanted to be the leader.'] },
          { q: 'What made people feel German?', a: ['The same language, the same songs and stories, and a shared enemy. That feeling is nationalism.'] }] },
      { img: 'fb-lindner-2.png', band: '1834 to 1840s · Customs union and railways',
        lines: ['Every border had a customs post, and every state charged its own taxes on goods. In 1834 Prussia led most states into a customs union, the <b>Zollverein</b>. Goods could move freely. Austria stayed outside.',
          'Then came the railways, from 1835. Coal from the Ruhr, iron from Silesia, trains from Borsig. Trade tied the states together before any king did.'],
        asks: [{ q: 'Why does a customs union matter?', a: ['Because merchants and factories began to think of all the member states as one market. And they looked to Prussia, which led it.'] },
          { q: 'Why did Austria stay out?', a: ['Austria ruled many peoples who were not German, like Hungarians and Czechs. It did not want to tie itself to a German market led by Prussia.'] }] },
      { img: 'fb-lindner-3.png', band: '1848 to 1849 · The revolution',
        lines: ['In March 1848 we built barricades in these very streets. I set type for pamphlets all night, and my daughter gave them out. We wanted a free, united Germany with a constitution.',
          'A parliament met in Frankfurt and wrote one. In 1849 it offered the crown of all Germany to the king of Prussia. He refused a crown from the people. The soldiers came back, and many of my friends fled to America.'],
        asks: [{ q: 'Why did the king say no?', a: ['He believed a crown came from God and from other princes, not from an elected parliament. He called it “a crown from the gutter.”'] },
          { q: 'Did the revolution change anything?', a: ['Germany did not unite in 1848. But Germans now knew that many people wanted one nation. Someone would use that.'] }] },
      { img: 'fb-lindner-4.png', band: '1862 to 1870 · Bismarck’s three wars',
        lines: ['In 1862 the king chose <b>Otto von Bismarck</b> to lead Prussia. He said the great questions would be decided not by speeches and votes, but by “iron and blood.”',
          'Then came three short wars: against Denmark in 1864, against Austria in 1866, against France in 1870. Each war pulled more German states behind Prussia. Bismarck did whatever worked. People call that <b>Realpolitik</b>.'],
        asks: [{ q: 'Why fight Austria, another German state?', a: ['To push Austria out of German affairs, so that Prussia alone would lead. After 1866 Austria was left outside.'] },
          { q: 'Why fight France?', a: ['Bismarck knew a war with France would make the southern German states, like Bavaria, join Prussia against a common enemy. It worked.'] }] },
      { img: 'fb-lindner-5.png', band: '18 January 1871 · The empire',
        lines: ['On 18 January 1871, in the Hall of Mirrors at Versailles, outside Paris, the princes proclaimed King Wilhelm of Prussia the <b>German Emperor</b>, the Kaiser. Berlin became the capital.',
          'We got our one Germany. But it was made by the king and the army, from above, not by us in 1848. Poles, Danes and the people of Alsace were pulled in whether they wanted it or not. And soon this new empire will want colonies of its own.',
          ['Davis', 'Who pays for an empire?'],
          'We won three wars. I printed the names of our dead soldiers.',
          'Emil was on the list. He was nineteen. The winners pay, too.'],
        asks: [{ q: 'Is that good or bad?', a: ['Both. Germans have one country, one market and great industry. But a nation made by war likes its army very much. Keep your eyes open.'] },
          { q: 'What do you mean, colonies?', a: ['Other empires have colonies in Africa and Asia. Some men here want colonies, too.', 'Take your map, Davis. The road south leads to Port Said and the canal.'] }] }
    ],
    recap: {
      title: 'Nationalism and the unification of Germany (Unit 4.2)',
      ideas: [
        '<b>Nationalism</b> is the belief that people who share a language, culture and history should have their own nation. Fighting Napoleon helped it grow in the German lands.',
        'After 1815 there were 39 German states in a loose confederation led by Austria.',
        'The <b>Zollverein</b> (1834), a customs union led by Prussia, and the railways tied the German states together through trade and industry.',
        'The revolution of 1848 tried to unite Germany from below, with a parliament. It failed.',
        '<b>Otto von Bismarck</b> used <b>Realpolitik</b> and three wars (1864, 1866, 1870–71) to unite Germany under Prussia. The <b>German Empire</b> was proclaimed in 1871, ten years after Italy was unified.',
        'In 1884 and 1885, European leaders met in Berlin and made rules to divide Africa. No African leaders were invited.',
        '<b>Who paid?</b> Soldiers paid with their lives. Poles, Danes and the people of Alsace had no choice.'
      ],
      timeline: [['1815', 'Congress of Vienna: 39 German states'], ['1834', 'Zollverein customs union'], ['1848', 'Revolution and Frankfurt Parliament'], ['1862', 'Bismarck leads Prussia'], ['1866', 'Prussia defeats Austria'], ['1871', 'German Empire proclaimed']],
      terms: [['Nationalism', 'the belief that a people who share a language and culture should have their own nation'], ['Unification', 'joining separate states into one country'],
        ['Zollverein', 'the German customs union of 1834, led by Prussia'], ['Realpolitik', 'politics based on power and practical goals, not ideals'],
        ['Kaiser', 'the German word for emperor'], ['Confederation', 'a loose union of independent states']]
    },
    check: [
      { q: 'What is nationalism?', opts: ['Loyalty to one king above all', 'The belief that people who share a language and culture should have their own nation', 'A plan to share colonies fairly'], ok: 1,
        why: 'Nationalism is the belief that a people with a shared language, culture and history should have their own nation.' },
      { q: 'What was the Zollverein?', opts: ['A customs union that let goods move freely between German states', 'The German army', 'A railway company in Berlin'], ok: 0,
        why: 'The Zollverein (1834) removed customs taxes between member states. Prussia led it; Austria stayed out.' },
      { q: 'What happened to the revolution of 1848 in Germany?', opts: ['It united Germany at once', 'It made Austria the leader of Germany', 'It failed: the king of Prussia refused the crown offered by the parliament'], ok: 2,
        why: 'The Frankfurt Parliament offered the crown in 1849. The king refused a crown from the people, and the revolution was put down.' },
      { q: 'How did Bismarck unite Germany?', opts: ['Through Realpolitik and three short wars', 'By holding a free vote in every state', 'By asking Britain for help'], ok: 0,
        why: 'Bismarck used “iron and blood”: wars with Denmark, Austria and France pulled the German states behind Prussia.' },
      { q: 'Who was left out of, or pulled unwillingly into, the new Germany?', opts: ['Nobody: everyone agreed', 'Austria’s Germans were left out; Poles, Danes and people in Alsace were pulled in', 'Only the people of Berlin'], ok: 1,
        why: 'Austria stayed outside. Minorities like Poles, Danes and the people of Alsace were made part of Germany without being asked.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> Nationalism and the unification of Germany<br>🗺️ <b>Item:</b> Customs union map (word: <b>unification</b>). The road to Port Said is open on the world map.</p>'
  };
  G.LINDNER_FB = LINDNER_FB;
  function startFlashback() {
    set('berlinFbPending');
    G.flashback(LINDNER_FB, () => {
      delete S.f.berlinFbPending; set('berlinFbDone');
      if (!S.journal.some(p => p.title === 'Nationalism and the unification of Germany')) S.journal.push({ title: 'Nationalism and the unification of Germany', html: '<ul>' + LINDNER_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      refreshGoal();
      G.placeEnd('berlin');
    });
  }
  G.teacherFlashbackBerlin = () => { G.go('berlin', 'west'); G.closePanel(); startFlashback(); };

  /* ---------- world map: Berlin is now a real stop ---------- */
  const W = G.WORLD.nodes;
  Object.assign(W.berlin, { name: 'Berlin, Germany · 1871', big: true, open: () => f('manDone'), done: () => f('berlinFbDone'), enter: () => G.go('berlin', 'west'),
    lockText: 'Finish Manchester to open the road to Berlin.' });

  /* ---------- hints and the guide arrow ---------- */
  const HINTS = {
    lindner: ['Someone is selling newspapers on the avenue.', 'Frau Lindner stands below her print shop, on the left side of the avenue.', 'Walk to Frau Lindner and press E, or click her. She will give you the Extra edition.'],
    paul: ['Frau Lindner’s grandson works where they build locomotives.', 'The Borsig works is at the top right. Its gate is up the little lane.', 'Walk through the works gate, then go right to Paul.'],
    show: ['Paul wants to see the newspaper.', 'Paul is in the middle of the works hall, past the furnace.', 'Select the Extra edition in your satchel and click Paul. Choose trade, railways and wars.'],
    back: ['Frau Lindner will want to hear what Paul said.', 'Go back out of the works gate and along the avenue to the print shop.', 'Walk to Frau Lindner and talk to her. She will tell you her story.'],
    done: ['Your journal has a new page.', 'The exit is at the left end of the avenue, past the Brandenburg Gate.', 'Walk off the left edge of the avenue, then pick Port Said on the world map.']
  };
  const prevGuide = G.guideTarget;
  G.guideTarget = function () {
    const k = step();
    if (G.sceneName === 'berlin') return { lindner: { x: 16 * T + 20, y: 16 * T + 20, label: 'Frau Lindner' }, back: { x: 16 * T + 20, y: 16 * T + 20, label: 'Frau Lindner' },
      done: { x: 30, y: 15 * T + 20, label: 'World map' } }[k] || { x: 37 * T, y: 11 * T + 20, label: 'Borsig works' };
    if (G.sceneName === 'borsig') return { paul: { x: 1345, y: 330, label: 'Paul' }, show: { x: 1345, y: 330, label: 'Paul' } }[k] || { x: 65, y: 300, label: 'Back to the street' };
    return prevGuide && prevGuide();
  };
  const prevHint = G.hint;
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    if (G.sceneName !== 'berlin' && G.sceneName !== 'borsig') return prevHint();
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + HINTS[step()][level]]]);
  };

  // code-drawn faces until the ChatGPT portraits arrive
  const facePal = { 'Frau Lindner': [{ skin: '#ecc6a4', hair: '#d8d4cc', top: '#3a3a4a', bottom: '#3a3a4a' }, { scarf: '#7a2a2a' }],
    Jan: [{ skin: '#e4b896', hair: '#8a6a3a', top: '#5a6a7a', bottom: '#3a3a3a' }, {}], Greta: [{ skin: '#f0cfae', hair: '#c89a4a', top: '#7a3a5a', bottom: '#4a3a4a' }, {}],
    Paul: [{ skin: '#ecc6a4', hair: '#6a4a2a', top: '#4a5a6a', bottom: '#3a3a3a' }, {}] };
  const drawFace = G.drawFace;
  G.drawFace = function (k, who) {
    drawFace(k, who);
    if (!facePal[who] || G.img(G.FACES[who])) return;
    k.save(); k.translate(48, 190); G.sidePerson(k, facePal[who][0], 190, 0, facePal[who][1]); k.restore();
  };
  // teacher menu
  const prevMenu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => {
      G.panel = panel;
      const i = btns.findIndex(b => b.text === 'Tea garden');
      const add = [{ text: 'Berlin street', alt: true, fn: () => { S.f.manDone = 1; G.go('berlin'); } }, { text: 'Borsig works', alt: true, fn: () => { S.f.manDone = 1; G.go('borsig'); } },
        { text: 'Lindner flashback', alt: true, fn: () => G.teacherFlashbackBerlin() }];
      if (i >= 0) btns.splice(i, 0, ...add); else btns.push(...add);
      panel(html, btns);
    };
    try { prevMenu(); } finally { G.panel = panel; }
  };
})();

