/* Davis Unit 4 · Tea Hills, Darjeeling 1886 (Unit 4.3 Imperialism), rebuilt as a full stop.
   Story chain:
     World map: the train from Delhi opens the Tea Hills dot
     Tea garden (cozy map): Mira the tea picker gives Davis a basket of fresh leaves; leeches on the wet paths, a monkey by the bungalow
     Station and packing shed (landmark, side view): Raman explains the route; use the leaves at the packing shed
       and choose processing -> train -> port (word: cash crop)
     Back to Mira: her flashback (China tea, opium, the Opium War, Fortune's tea plants, plantations and contract labor)
       -> journal page + tea auction catalog (word: plantation) -> the Tokyo preview opens
   People and the garden are fictional; dates are standard World History II content. Gabriel to check. */
(function () {
  const G = window.G, T = 40, S = G.S;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(l => Array.isArray(l) ? { who: l[0], text: l[1] } : l), done);

  Object.assign(G.ITEMS, {
    tea: { name: 'Tea leaves', icon: '🍃', img: 'item-tea.png', word: 'Cash crop', def: 'a crop grown mainly to sell, rather than to feed the grower’s household.',
      look: 'A small basket of freshly picked tea leaves. They must be processed before they can be packed for export.' },
    catalog: { name: 'Tea auction catalog', icon: '📒', img: 'item-catalog.png', word: 'Plantation',
      def: 'a large estate that grows one cash crop for sale, worked by many laborers for low wages. British companies owned the tea plantations of India.',
      look: 'A printed catalog from the Calcutta tea auctions, where Indian tea has been sold since 1861. Each garden’s chests are listed by number.' }
  });
  Object.assign(G.FACES, { Mira: 'face-mira.png', Raman: 'face-raman.png', Dawa: 'face-dawa.png' });
  if (f('teaBasket') && !f('teaDone') && !G.has('tea')) G.give('tea', true);
  if (f('teaFbDone') && !G.has('catalog')) G.give('catalog', true);

  function step() {
    if (!f('teaBasket')) return 'mira';
    if (!f('teaDone')) return f('metRaman') ? 'pack' : 'raman';
    if (!f('teaFbDone')) return 'back';
    return 'done';
  }
  const GOALS = {
    mira: 'Speak with Mira in the tea garden.',
    raman: 'Take the leaves down to the station and ask Raman how the tea travels.',
    pack: 'Take the leaves to the tea packing shed and explain their route.',
    back: 'Tell Mira where her tea is going.',
    done: 'Tea Hills is done. Tokyo is open on the world map.'
  };
  const goalText = () => GOALS[step()];
  const refreshGoal = () => G.setGoal(goalText());

  /* ---------- cozy map: the tea garden ---------- */
  const rects = [
    { t: 'x', x: 0, y: 0, w: 48, h: 3, label: 'Kanchenjunga', look: 'Snow mountains above the clouds: Kanchenjunga, one of the highest mountains in the world.' },
    { t: 't', x: 0, y: 3, w: 48, h: 1 },
    { t: 'r', x: 0, y: 15, w: 40, h: 3 },                               // the cart road
    { t: 'r', x: 22, y: 4, w: 3, h: 11 },                               // the path up through the terraces
    { t: 'r', x: 6, y: 18, w: 3, h: 9 },                                // the path to the workers' lines
    // tea terraces: rows of bushes with walkable paths between
    // the painted stone steps between the rows are open
    ...[5, 8, 11].flatMap(y => [[2, y === 5 ? 8 : 7], y === 5 ? [12, 9] : [11, 10]].map(([x, w]) => ({ t: 'z', x, y, w, h: 2, label: 'Tea bushes', col: '#3f7a3a', look: 'Rows of tea bushes, waist high, cut flat on top so the pickers can reach the newest leaves: “two leaves and a bud.”' }))),
    ...[[5, 26, 3], [5, 30, 6], [8, 26, 2], [8, 29, 7], [11, 26, 4], [11, 31, 5]].map(([y, x, w]) => ({ t: 'z', x, y, w, h: 2, label: 'Tea bushes', col: '#3f7a3a', look: 'Rows of tea bushes on the steep hillside. Forest was cut down to plant them.' })),
    { t: 'b', x: 37, y: 4, w: 9, h: 7, label: 'Planter’s bungalow', roof: '#7a3a2a', wall: '#f0e6d0', look: 'The British manager’s bungalow, with a garden and a view of the mountains. The company that owns the garden is in London.' },
    { t: 'b', x: 10, y: 17, w: 15, h: 6, label: 'Tea factory', roof: '#8a8a90', wall: '#c8b490', look: 'The tea factory: fresh leaves are spread out to wither, then rolled, dried and sorted here.' },
    { t: 'b', x: 0, y: 20, w: 8, h: 7, label: 'Workers’ lines', roof: '#6a5a40', wall: '#b8a080', look: 'Rows of small houses for the garden workers and their families, built by the company.' },
    { t: 'b', x: 8, y: 24, w: 6, h: 3, label: 'Workers’ lines', roof: '#6a5a40', wall: '#b8a080', look: 'Many families here came from eastern Nepal to work in the gardens.' },
    { t: 'p', x: 40, y: 12, w: 6, h: 18 },                              // station platform
    { t: 'k', x: 46, y: 3, w: 1, h: 29, label: 'Darjeeling Himalayan Railway', look: 'The “toy train” line, only two feet wide, opened in 1881. It zigzags up the mountain from the plains.' },
    { t: 'x', x: 47, y: 3, w: 1, h: 29 },
    { t: 'b', x: 39, y: 19, w: 6, h: 4, label: 'Station and packing shed', roof: '#8a3a2a', wall: '#d8a070', look: 'The little station. Tea chests are stacked in the packing shed beside it, ready for the train.' },
    { t: 'b', x: 39, y: 16, w: 6, h: 3, label: 'Tea packing shed', roof: '#8a8a90', wall: '#8a6a4a', look: 'A packing shed. Leaves are processed before the finished tea is crated for transport.' },
    { t: 'D', x: 42, y: 22, w: 2, h: 1, label: 'Station door (go in)' },
    { t: 't', x: 27, y: 20, w: 9, h: 7, label: 'Forest', look: 'What is left of the old forest. Leeches wait in the wet leaves for anyone passing.' },
    { t: 'w', x: 14, y: 28, w: 24, h: 4, label: 'Mountain stream', look: 'A cold stream that rushes down to the plains.' },
    { t: 'x', x: 0, y: 28, w: 14, h: 4 }, { t: 'x', x: 38, y: 28, w: 8, h: 4 }
  ];
  const garden = G.makeTopdown({
    id: 'teahills', name: 'Tea garden · Darjeeling, 1886', art: 'map-teahills.png', eveningArt: 'map-teahills-evening.png', eveningWhen: () => f('teaFbDone'), song: 'realm6', charH: 78,
    w: 1920, h: 1280, rects,
    spawns: { start: [1 * T + 20, 16 * T + 20, 'right'], west: [1 * T + 20, 16 * T + 20, 'right'], station: [43 * T, 26 * T, 'down'] },
    foes: [{ type: 'leech', x: 13, y: 13 }, { type: 'leech', x: 28, y: 15 }, { type: 'leech', x: 36, y: 17 }, { type: 'leech', x: 8, y: 21 }, { type: 'monkey', x: 36, y: 12 }],
    ouchText: 'Ouch! Leeches and monkeys slow you down. Press Space (or 👜 Swing) to chase them off.',
    goal: goalText,
    zones: [
      { x: 0, y: 15, w: 1, h: 3, fn: () => { G.sfx('door'); G.S.node = 'tea'; G.go('world'); } },
      { x: 42, y: 22, w: 2, h: 1, fn: () => { G.sfx('door'); G.go('tea', 'fresh'); } }
    ],
    npcs: [
      { id: 'mira', name: 'Mira', x: 22, y: 7, reach: 70, pal: { skin: '#b07a50', hair: '#1c120a', top: '#2f6a3a', bottom: '#2f6a3a' }, opts: { scarf: '#b5542f' }, spr: 'spr-mira-top.png',
        mark: () => !f('teaBasket') || (f('teaDone') && !f('teaFbDone')),
        look: 'Mira, a tea picker, with a basket on her back held by a strap across her forehead.', talk: talkMira },
      { id: 'dawa', name: 'Dawa', x: 30, y: 16, pal: { skin: '#c08a5a', hair: '#1c120a', top: '#8a3a2a', bottom: '#4a4a3a' }, spr: 'spr-dawa.png',
        look: 'A boy with a bundle of firewood, watching the road.', talk: talkDawa }
    ],
    onEnter() {
      G.S.node = 'tea';
      if (f('teaFbPending') && !f('teaFbDone')) { startFlashback(); return; }
      if (!f('seenTea')) { set('seenTea'); say([['Davis', 'Sushila’s ticket brought me here. Cold air, clouds below me, and green rows all the way down the mountain.'], ['Davis', 'Somebody is calling from up the hill. She sounds worried.']]); }
    }
  });
  G.scenes.teahills = garden;

  function talkMira() {
    if (f('teaFbDone')) return G.placeOwed('tea') ? G.placeEnd('tea') : G.storyAgain('Mira', G.MIRA_FB, () => say([['Mira', 'Remember the people whose work fills every crate, as well as the people who earn the profit.']]));
    if (f('teaDone')) return say([['Mira', 'The leaves were in time! Thank you, Davis. I will get my pay. Do you know how far this tea will go?'],
      ['Mira', 'Sit with me while I pick. I will tell you why there is tea on this mountain at all.']], startFlashback);
    if (G.has('tea')) return say([['Mira', 'Please hurry. Take the basket down to the station. The leaves must be processed today.']]);
    say([['Mira', 'You, on the path! I am Mira. Can you carry this basket? My leaves are late.'],
      ['Davis', 'I’m Davis. What happens if they are late?'],
      ['Mira', 'They go bad, and I get no pay today. I cannot leave my work.'],
      ['Mira', 'We grow tea to sell, not for our families. That makes it a <b>cash crop</b>. Take these leaves to the packing shed. Ask Raman how the tea travels.']], () => { set('teaBasket'); G.give('tea'); refreshGoal(); });
  }
  function talkDawa() {
    const n = (S.f.dawaTalk || 0) % 3; S.f.dawaTalk = n + 1; G.save();
    say([[['Dawa', 'Watch out for the leeches on the wet paths! My grandmother puts salt on them. You can just swing your bag.'],
      ['Dawa', 'My family walked here from Nepal when my father was small. The garden pays wages, but the manager decides everything.'],
      ['Dawa', 'The toy train is so slow I can run beside it on the zigzags. It still carries every chest of tea down the mountain.']][n]]);
  }

  /* ---------- landmark: the station and packing shed (side view) ---------- */
  function railway() {
    set('metRaman'); refreshGoal();
    G.say([{ who: 'Raman', text: 'You met my grandmother Sushila! I work the signals here. This hill railway opened in 1881.' },
      { who: 'Raman', text: 'The hill line connects with the plains. Finished tea can go onward by rail to a port, then by ship to buyers overseas.' },
      { who: 'Raman', text: 'A cash crop is grown for sale. Railways connect the gardens to distant markets. Think about who controls the land, the work and the trade.' }]);
  }
  function finish() {
    S.f.teaDone = 1; G.take('tea');
    const title = 'Tea, railways and cash crops';
    const html = '<ul><li>Tea is a cash crop: it is grown mainly for sale.</li><li>Fresh leaves are processed, packed, and sent through railway and shipping networks to markets.</li><li>Colonial trade enriched owners while many plantation workers faced harsh conditions and restrictions.</li></ul>';
    if (!S.journal.some(p => p.title === title)) S.journal.push({ title, html });
    G.note('The Darjeeling hill railway opened in 1881. Tea linked Indian farms and workers to overseas markets.'); G.save(); refreshGoal();
    G.say([{ who: 'Raman', text: 'That is the route. The shed will process and pack the leaves. Once packed, the tea can travel to the port.' },
      { who: 'Davis', text: 'The railway connects the garden to the world. But the people doing the work do not all share equally in its wealth.' }],
      () => G.panel('<h2>Tea packed</h2><p>A new journal page connects cash crops, railways and imperial trade. Go back up the garden and tell Mira where her tea is going.</p>',
        [{ text: 'Back to the garden', fn: () => G.go('teahills', 'station') }, { text: 'Export my work', alt: true, fn: () => G.exportWork() }]));
  }
  function packing(id) {
    if (id !== 'tea') return false;
    if (!f('metRaman')) { G.say([{ who: 'Davis', text: 'I should ask Raman how the finished tea travels before choosing a route.' }]); return true; }
    G.askOnce('Davis', 'Which route explains how this tea becomes an export?', [
      { text: 'Send the fresh leaves straight onto an ocean ship.', why: { who: 'Raman', text: 'Fresh leaves must be processed first. Think about the shed, the railway, and the port.' } },
      { text: 'Process and pack it, then send it by train to a port for overseas sale.', ok: true, fn: finish },
      { text: 'Keep the entire crop only for the grower’s household.', why: { who: 'Raman', text: 'That would be food for the household. A cash crop is grown mainly to sell. Try the route to a market.' } }
    ]); return true;
  }
  G.scenes.tea = G.makeSide({
    id: 'tea', name: 'Tea Hills station · Darjeeling, 1886', song: 'realm6', panels: ['tea-station.png'], panelW: 960, groundY: 500, davisH: 190, startX: 110, minX: 60, maxX: 900,
    goal: goalText,
    lookAround: 'Tea bushes cover the hills. The station and packing shed connect the gardens to the railway.',
    paint(c) { c.fillStyle = '#7eab73'; c.fillRect(0, 0, 960, 540); c.fillStyle = '#c4ab83'; c.fillRect(0, 430, 960, 110); },
    noUse: () => 'That item does not help with this shipment.',
    onEnter() { G.S.node = 'tea'; },
    hotspots: [
      { id: 'exit', name: 'Back to the garden', x: 0, y: 100, w: 100, h: 420, at: 70, look: 'The path back up to the tea garden.', act: () => { G.sfx('door'); G.go('teahills', 'station'); } },
      { id: 'packing', name: 'Tea packing shed', x: 470, y: 250, w: 150, h: 200, at: 450, look: 'A packing shed. Leaves are processed before the finished tea is crated for transport.',
        act: () => G.has('tea') && !f('teaDone') ? packing('tea') : G.say([{ who: 'Davis', text: f('teaDone') ? 'This shipment’s route is recorded in my journal.' : 'I can bring Mira’s tea leaves here, then choose the route to the buyers.' }]), use: packing },
      // the painted shed itself, on the right of the picture, does the same as the crate in front of it
      { id: 'shed', name: 'Tea packing shed', x: 790, y: 130, w: 170, h: 300, at: 850, look: 'A packing shed. Leaves are processed before the finished tea is crated for transport.',
        act: () => G.scenes.tea.act(G.scenes.tea.def.hotspots.find(h => h.id === 'packing')), use: packing },
      { id: 'raman', name: 'Raman', x: 700, y: 300, w: 90, h: 200, at: 650, look: 'Raman, Sushila’s grandson and a railway signal worker.', act: railway,
        draw: c => G.sprite(c, 'spr-raman.png', 745, 500, 112, 180, k => { k.scale(-1, 1); G.sidePerson(k, { skin: '#9a6440', hair: '#1c120a', top: '#6a4a2a', bottom: '#f2e6c4' }, 180, 0, {}); }) }
    ]
  });

  /* ---------- Mira's flashback ---------- */
  const MIRA_FB = {
    id: 'tea', who: 'Mira', song: 'flashback', backTo: 'the tea garden',
    beats: [
      { img: 'fb-mira-1.png', band: 'Canton, China, about 1800 · Tea for Britain',
        lines: ['For a long time, all the tea in British cups came from China. The British drank so much that buying it took mountains of silver.',
          'China sold to foreigners at only one port, Canton, and China wanted little that Britain made. The trade was all one way.'],
        asks: [{ q: 'Why didn’t China want British goods?', a: ['China made its own silk, porcelain and cotton cloth, and its emperors felt they needed nothing from outside. So the British paid in silver.'] },
          { q: 'Did anyone grow tea outside China then?', a: ['Not for the British market. China kept its tea plants and its methods to itself.'] }] },
      { img: 'fb-mira-2.png', band: '1839 to 1842 · Opium and war',
        lines: ['The East India Company found something China would buy: <b>opium</b>, a drug grown in British India. Smugglers carried it into China, and the silver flowed back to Britain.',
          'When China’s government seized and destroyed the opium in 1839, Britain went to war. Britain won the <b>Opium War</b>, and in 1842 China had to give up Hong Kong and open more ports to foreign trade.'],
        asks: [{ q: 'Why would a country fight a war over a drug?', a: ['Because the trade made huge profits, and because Britain wanted China open on Britain’s terms. Many people in Britain were ashamed of it, even then.'] },
          { q: 'What happened to the people who used the opium?', a: ['Millions in China became addicted. Families lost their savings and their health. That is part of why China’s government fought it so hard.'] }] },
      { img: 'fb-mira-3.png', band: '1835 to 1850s · Britain takes the hills and the tea',
        lines: ['Britain wanted its own tea, grown in its own empire. In 1835 the British took this hillside from the kingdom of Sikkim. Wild tea had been found in Assam, and planters tried tea here too.',
          'Around 1850 a British plant hunter, Robert Fortune, secretly carried thousands of tea plants and seeds out of China, and brought Chinese tea workers to teach the planters.'],
        asks: [{ q: 'Wasn’t that stealing?', a: ['China saw it that way. Its secrets left in crates and in disguise. Empires often took plants and knowledge as well as land.'] },
          { q: 'Who owned this land before?', a: ['The kingdom of Sikkim, and the forests belonged to the Lepcha people who lived in them. The forest you see by the stream is what is left.'] }] },
      { img: 'fb-mira-4.png', band: 'The 1850s to 1880s · The plantations',
        lines: ['The British cleared forests and planted tea in long rows, on huge estates owned by companies in London. We call them <b>plantations</b>.',
          'They needed many hands. My grandparents walked here from Nepal for wages. In Assam, recruiters signed workers to contracts so harsh that leaving the garden could mean prison.'],
        asks: [{ q: 'Is life fair for the workers here?', a: ['We are paid, and we are free to leave, which is more than some in Assam. But the wages are low, the manager decides everything, and the profit goes to London.'] },
          { q: 'Where is the tea sold?', a: ['At the great auctions in Calcutta, since 1861, and then in London. Each garden’s chests are listed and sold to the highest bidder.'] }] },
      { img: 'fb-mira-5.png', band: 'Darjeeling, 1886 · Now',
        lines: ['Now the toy train carries our chests down the mountain, and Indian tea fills more British cups every year. Soon Britain will buy more tea from India than from China.',
          'Britain wanted China’s tea, opened China with a war, then grew the tea in its own colony. That is how an empire works: it bends the world’s trade toward itself.',
          ['Davis', 'Who pays for an empire?'],
          'The Lepcha people paid first. They lost their forest to the tea gardens.',
          'I pay, too. This basket strap marks my head. My pay is small.'],
        asks: [{ q: 'What happened to China after the war?', a: ['More wars, more treaties, more foreign ports. Other countries watched closely. Japan, across the sea, decided it would build its own factories and railways so no one could do the same to it.'] },
          { q: 'What can I take with me?', a: ['Take this catalog from the Calcutta auction. Every number in it is a chest of tea, and every chest is the work of people like us.', 'If you are going east, to Japan, look at what they are building there.'] }] }
    ],
    recap: {
      title: 'Tea, opium and empire (Unit 4.3)',
      ideas: [
        'Britain bought huge amounts of tea from China and paid in silver, because China wanted few British goods.',
        'The East India Company sold <b>opium</b> grown in India to China. When China fought the trade, Britain won the <b>Opium War</b> (1839–1842); China gave up Hong Kong and opened more ports.',
        'Britain then grew its own tea in India, using land taken from local rulers and tea plants taken from China.',
        'Tea grew on <b>plantations</b>: large estates owned by British companies, worked by many laborers for low wages, some on harsh contracts.',
        'Railways and auctions tied the gardens to world markets. This is <b>imperialism</b>: a strong country bending land, labor and trade toward itself.',
        '<b>Who paid?</b> The Lepcha people lost land. Pickers worked for low pay. Some fought back: in Assam, workers stopped work for better pay, and thousands ran away.'
      ],
      timeline: [['1835', 'Britain takes the Darjeeling hills'], ['1839', 'Opium War begins'], ['1842', 'Treaty of Nanjing: Hong Kong to Britain'], ['1850s', 'Darjeeling tea plantations'], ['1861', 'Calcutta tea auctions'], ['1881', 'Darjeeling railway opens']],
      terms: [['Plantation', 'a large estate growing one cash crop for sale, with many laborers'], ['Cash crop', 'a crop grown to sell, like tea or cotton'],
        ['Opium War', 'Britain’s war with China (1839–1842) over the opium trade'], ['Treaty port', 'a Chinese port forced open to foreign trade by treaty'],
        ['Migrant labor', 'workers who move far from home for wages'], ['Imperialism', 'a strong nation controlling other lands, people and trade']]
    },
    check: [
      { q: 'Why did Britain want to grow its own tea in India?', opts: ['To stop depending on China and paying it silver', 'Because tea would not grow anywhere in China', 'Because India asked Britain to plant tea'], ok: 0,
        why: 'Britain paid China huge amounts of silver for tea. Growing tea in its own colony kept the profit inside the empire.' },
      { q: 'What was the Opium War about?', opts: ['China invading Britain', 'Britain forcing China to keep its markets open, including to opium from India', 'Who would own the Darjeeling railway'], ok: 1,
        why: 'China tried to stop the opium trade. Britain went to war and won, and China had to open ports and give up Hong Kong.' },
      { q: 'What is a plantation?', opts: ['A small family vegetable garden', 'A city market', 'A large estate growing one cash crop, worked by many laborers'], ok: 2,
        why: 'Plantations grew one crop for sale, like tea, and needed many workers.' },
      { q: 'Who did most of the work on the tea plantations?', opts: ['Laborers, many of them migrants on low wages', 'British soldiers', 'The planters themselves'], ok: 0,
        why: 'Workers, many from Nepal or recruited from other parts of India, did the picking and processing. In Assam, many were bound by harsh contracts.' },
      { q: 'How did the tea get from the garden to buyers overseas?', opts: ['Fresh leaves were carried straight onto ships', 'It was processed, packed, sent by train to a port, then shipped', 'Buyers came up the mountain to pick it'], ok: 1,
        why: 'The leaves were processed and packed, the railway carried them to the plains and a port, and ships took the chests overseas.' }
    ],
    rewardHtml: '<h3>Rewards</h3><p>📄 <b>Journal page:</b> Tea, opium and empire<br>📒 <b>Item:</b> Tea auction catalog (word: <b>plantation</b>). It opens the path to Tokyo on the world map.<br>🌱 A new sprout grows in the terrarium back home.</p>'
  };
  G.MIRA_FB = MIRA_FB;
  function startFlashback() {
    set('teaFbPending');
    G.flashback(MIRA_FB, () => {
      delete S.f.teaFbPending; set('teaFbDone');
      if (!S.journal.some(p => p.title === 'Tea, opium and empire')) S.journal.push({ title: 'Tea, opium and empire', html: '<ul>' + MIRA_FB.recap.ideas.map(t => `<li>${t}</li>`).join('') + '</ul>' });
      G.give('catalog'); refreshGoal();
      G.placeEnd('tea', () => G.toast('🗻 A new path is open: Tea Hills to Tokyo.', 4000));
    });
  }
  G.teacherFlashbackTea = () => { G.go('teahills', 'west'); G.closePanel(); startFlashback(); };

  /* ---------- world map: Tea Hills and the Tokyo preview ---------- */
  const W = G.WORLD.nodes;
  Object.assign(W.tea, { enter: () => G.go('teahills', 'west'), done: () => f('teaFbDone') });
  Object.assign(W.tokyo, { name: 'Tokyo, Japan', open: () => f('teaFbDone'), lockText: 'Finish the Tea Hills to open the road to Japan.', enter: tokyo });
  function tokyo() {
    G.panel(`<h2>🗻 Tokyo, Japan</h2>
      <p>Japan watched China lose the Opium War and sign treaties it did not want. After American warships arrived in 1853, Japan’s leaders chose a different path.</p>
      <p>From 1868, in the <b>Meiji Restoration</b>, Japan built railways, factories, schools and a modern army, copying ideas from Europe and the United States so that no empire could take it over.</p>`);
    G.note('Japan modernized quickly after 1868 (the Meiji Restoration) so that it would not be colonized like China and India.');
  }

  /* ---------- hints and the guide arrow ---------- */
  const HINTS = {
    mira: ['The people in the garden know what grows here.', 'Mira is picking on the terraces, beside the path up the middle.', 'Walk up the middle path to Mira and press E, or click her. She will give you the tea leaves.'],
    raman: ['A railway worker knows where the crop goes next.', 'The station is at the bottom right of the garden.', 'Walk through the station door, then talk to Raman on the right.'],
    pack: ['Fresh leaves are not ready for the ship yet.', 'The packing shed is in the center of the station scene.', 'Select Tea leaves in the satchel and click the packing shed. Choose processing, then train to port.'],
    back: ['Mira will want to know where her tea is going.', 'Go back up the middle path to the terraces.', 'Walk to Mira and talk to her. She will tell you her story.'],
    done: ['Your journal has a new page.', 'The exit is at the left end of the road.', 'Walk off the left edge of the road, then pick Tokyo on the world map.']
  };
  const prevGuide = G.guideTarget;
  G.guideTarget = function () {
    const k = step();
    if (G.sceneName === 'teahills') return { mira: { x: 22 * T + 20, y: 7 * T + 20, label: 'Mira' }, back: { x: 22 * T + 20, y: 7 * T + 20, label: 'Mira' },
      done: { x: 30, y: 16 * T + 20, label: 'World map' } }[k] || { x: 43 * T, y: 22 * T + 20, label: 'Station' };
    if (G.sceneName === 'tea') return { raman: { x: 745, y: 330, label: 'Raman' }, pack: { x: 545, y: 300, label: 'Tea packing shed' } }[k] || { x: 65, y: 300, label: 'Back to the garden' };
    return prevGuide && prevGuide();
  };
  const prevHint = G.hint;
  let hintKey = '', hintLevel = 0;
  G.hint = function () {
    if (G.sceneName !== 'teahills' && G.sceneName !== 'tea') return prevHint();
    G.sfx('talk');
    const key = G.sceneName + ':' + step();
    if (key !== hintKey) { hintKey = key; hintLevel = 0; }
    const level = Math.min(hintLevel++, 2);
    say([['Davis', '<span class="muted">Hint ' + (level + 1) + ' of 3</span><br>' + HINTS[step()][level]]]);
  };

  // code-drawn faces until the ChatGPT portraits arrive
  const facePal = { Dawa: [{ skin: '#c08a5a', hair: '#1c120a', top: '#8a3a2a', bottom: '#4a4a3a' }, {}], Mira: [{ skin: '#b07a50', hair: '#1c120a', top: '#2f6a3a', bottom: '#2f6a3a' }, { scarf: '#b5542f' }] };
  const drawFace = G.drawFace;
  G.drawFace = function (k, who) {
    drawFace(k, who);
    if (!facePal[who]) return;
    k.save(); k.translate(48, 190); G.sidePerson(k, facePal[who][0], 190, 0, facePal[who][1]); k.restore();
  };
  // teacher menu
  const prevMenu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => {
      G.panel = panel;
      const i = btns.findIndex(b => b.text === 'Tea Hills');
      if (i >= 0) btns.splice(i, 1, { text: 'Tea garden', alt: true, fn: () => G.go('teahills') }, { text: 'Tea station', alt: true, fn: () => G.go('tea') },
        { text: 'Mira flashback', alt: true, fn: () => G.teacherFlashbackTea() });
      panel(html, btns);
    };
    try { prevMenu(); } finally { G.panel = panel; }
  };
})();
