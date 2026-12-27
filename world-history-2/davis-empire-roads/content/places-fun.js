/* Davis Unit 4 · fun layer for Delhi, the Tea Hills, the Gold Coast and the Congo (2026-12-20).
   Built by Claude from ChatGPT's drafts (drafts/claude-review-2026-12-20/): the coin, food and
   artifact spots are the drafts' spots, which were checked against each map's walls.
   Each place gets: 5 coins, 1 local food, 5 hidden artifacts, a named neighbour with questions,
   a food seller (food or artifact lantern), weather, and an animal that steals coins.
   Pictures are optional and load quietly (see PLACE_ART below and CHATGPT-ART-REQUEST-2026-12-20.md):
   spr-<place>-<person>.png, art-<artifact id>.png, item-<food id>.png, spr-hornbill-frames.png.
   Until a picture exists the game draws a chibi person or an emoji, as before.
   Sources for every fact: drafts/claude-review-2026-12-20/tools/*-notes.md. */
(function () {
  const G = window.G, S = G.S, T = 40;
  const at = (x, y) => ({ x: x * T + 20, y: y * T + 30 });
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const PLACES = [
    { place: 'delhi', scene: 'delhi',
      coinFact: 'A pice: four pice made an anna, and sixteen annas made a rupee. Earnings varied by trade, skill and place.',
      coins: [[5, 16], [14, 27], [24, 16], [34, 16], [31, 26]], foodAt: [12, 16],
      food: { id: 'delhi_roti', name: 'Roti', icon: '🫓', food: 2, look: 'A soft flatbread wrapped in a clean cloth.', eat: 'Davis eats the warm roti and rests a moment.' },
      asker: { id: 'kamala', name: 'Kamala', x: 18, y: 16, spr: 'spr-delhi-kamala.png', pal: { skin: '#b07a52', hair: '#1e140c', top: '#2f4f8a', bottom: '#2f4f8a' },
        look: 'Kamala, a schoolteacher, with a slate under her arm.', title: 'Kamala the schoolteacher has a question for you. A right answer earns three coins.',
        hello: 'I teach the children near the bazaar. Let me test you, too.', right: 'Well done! Three coins for a good memory.', wrong: 'Not quite. Remember it for next time.' },
      seller: { id: 'ram', name: 'Ram', x: 10, y: 16, spr: 'spr-delhi-ram.png', pal: { skin: '#9c6a45', hair: '#20160e', top: '#eeeade', bottom: '#eeeade' },
        look: 'Ram cooks roti on an iron griddle over a clay stove.', title: 'Ram the roti seller has set up his stove. Bring coins!',
        shop: 'Hot roti, or a lantern to find hidden things?', foodBtn: 'Roti · 2 🪙 (+1 ♥)', short: 'You need a few more coins. Look along the road.', faint: 'You fainted in the heat! Sit in the shade by my stove and eat something.' },
      faintWho: 'Ram',
      weather: { id: 'dust', label: 'Dust storm', title: 'A dust storm blows down the road. Wait for it to pass.', color: 'rgba(190,145,80,.32)', streaks: 'rgba(222,190,130,.7)', fall: .2 },
      thief: { kind: 'monkey', label: 'Coin thief', title: 'A monkey is sneaking up on you. Guard your coins!', stolen: 'A monkey grabbed your coins! Chase it, or swing at it, to get them back.', back: 'The monkey dropped your coins. You got them back, plus one!', gone: 'The monkey got away with your coins. Watch out for monkeys!' },
      arts: [
        { id: 'd_rupee', scene: 'delhi', at: [20, 16], icon: '🪙', name: 'Empress rupee', clue: 'On the road below the bazaar.',
          fact: 'Queen Victoria took the title Empress of India in 1876. It was announced in Delhi on 1 January 1877.' },
        { id: 'd_clothmark', scene: 'bazaar', x: 380, y: 490, icon: '🏷️', name: 'Manchester cloth mark', clue: 'Inside the bazaar, beside the cloth stalls.',
          fact: 'Manchester mills stamped trade marks on cloth they sold in India. Cheap machine cloth hurt India’s hand weavers.' },
        { id: 'd_timetable', scene: 'delhi', at: [34, 17], icon: '📋', name: 'Railway timetable', clue: 'Along the road toward the railway.',
          fact: 'British-built railways carried people and goods. They moved cotton and grain from inland India to the ports and on to Britain.' },
        { id: 'd_indigo', scene: 'delhi', at: [26, 26], icon: '🟦', name: 'Indigo cake', clue: 'On the path below the dyer’s shop.',
          fact: 'Indigo makes blue dye. In Bengal in 1859 and 1860, farmers refused to grow indigo for British planters.' },
        { id: 'd_report', scene: 'delhi', at: [15, 18], icon: '📰', name: 'Congress meeting report', clue: 'On the road above the handloom.',
          fact: 'Dadabhai Naoroji led the Indian National Congress meeting in Calcutta in December 1886. He argued that British rule drained India’s wealth to Britain.' }
      ],
      questions: [
        { q: 'Who led the Indian National Congress meeting in 1886?', opts: ['Dadabhai Naoroji', 'Queen Victoria', 'A Manchester mill owner'], why: 'Dadabhai Naoroji led the meeting in Calcutta.' },
        { q: 'What did Naoroji say British rule did to India’s wealth?', opts: ['Drained it away to Britain', 'Doubled it for Indian farmers', 'Nothing at all'], why: 'He called it the “drain”: taxes and profits flowed from India to Britain.' },
        { q: 'Why did India’s hand weavers lose work?', opts: ['Cheap machine cloth from Britain', 'Nobody wore cloth', 'Cotton stopped growing'], why: 'Machine-made cloth from mills like Manchester’s sold for less.' }
      ] },

    { place: 'tea', scene: 'teahills',
      coinFact: 'These are pice. Four pice made an anna, and sixteen annas made a rupee. Plantation pay was low, and money was taken out for food and debts.',
      coins: [[4, 16], [9, 7], [24, 10], [32, 10], [42, 25]], foodAt: [20, 16],
      food: { id: 'tea_rice', name: 'Rice parcel', icon: '🍚', food: 2, look: 'Cooked rice wrapped in a leaf.', eat: 'Davis eats the rice and takes a quiet rest.' },
      asker: { id: 'pema', size: 1.22, name: 'Pema', x: 24, y: 16, spr: 'spr-tea-pema.png', pal: { skin: '#c08a5e', hair: '#1e140c', top: '#7a3a3a', bottom: '#3a4a5a' },
        look: 'Pema, a tea plucker, resting with her basket.', title: 'Pema the tea plucker has a question for you. A right answer earns three coins.',
        hello: 'I pick leaves from dawn until dark. Do you know about these hills?', right: 'That’s right! Three coins for you.', wrong: 'Not quite. Remember it for next time.' },
      seller: { id: 'tamang', size: .95, name: 'Mrs. Tamang', x: 8, y: 16, spr: 'spr-tea-tamang.png', pal: { skin: '#c49066', hair: '#6a6060', top: '#8a5a2a', bottom: '#4a3a2a' },
        look: 'Mrs. Tamang sells rice parcels beside the road.', title: 'Mrs. Tamang is selling food beside the road. Bring coins!',
        shop: 'A rice parcel, or a lantern to find hidden things?', foodBtn: 'Rice parcel · 2 🪙 (+1 ♥)', short: 'You need a few more coins. Look along the paths.', faint: 'You fainted on the steep path! Sit down and eat. The hills are hard work.' },
      faintWho: 'Mrs. Tamang',
      weather: { id: 'mist', label: 'Mountain mist', title: 'Mist rolls across the tea garden. Wait and watch it pass.', color: 'rgba(232,238,242,.46)', streaks: 'rgba(255,255,255,.4)', fall: .2 },
      thief: { kind: 'monkey', label: 'Coin thief', title: 'A monkey is sneaking up on you. Guard your coins!', stolen: 'A monkey grabbed your coins! Chase it, or swing at it, to get them back.', back: 'The monkey dropped your coins. You got them back, plus one!', gone: 'The monkey got away with your coins. Watch out for monkeys!' },
      arts: [
        { id: 't_label', scene: 'teahills', at: [38, 24], icon: '🏷️', name: 'London tea label', clue: 'On the path below the packing shed.',
          fact: 'Tea chests carried Indian tea to Britain. By the 1880s Britain bought more tea from India than from China.' },
        { id: 't_token', scene: 'teahills', at: [8, 18], icon: '🪙', name: 'Plantation work token', clue: 'On the path near the workers’ houses.',
          fact: 'Some plantations paid workers with tokens that only the plantation shop took. This token is made up, but low pay and debts were real.' },
        { id: 't_ticket', scene: 'teahills', at: [42, 14], icon: '🎫', name: 'Himalayan Railway ticket', clue: 'On the station platform north of the shed.',
          fact: 'The Darjeeling Himalayan Railway reached Darjeeling in 1881. It carried tea down to the plains and British visitors up to the hills.' },
        { id: 't_strap', scene: 'teahills', at: [24, 7], icon: '🧺', name: 'Basket strap', clue: 'Between the tea rows, beside the middle path.',
          fact: 'Pluckers carried big baskets with a strap across the forehead. Most pluckers were women.' },
        { id: 't_seal', scene: 'teahills', at: [37, 18], icon: '📦', name: 'Opium chest seal', clue: 'Beside the road west of the station.',
          fact: 'Britain sold Indian opium in China to pay for Chinese tea. This seal is made up. Opium did not grow in these hills.' }
      ],
      questions: [
        { q: 'When did the railway reach Darjeeling?', opts: ['1881', '1750', '1914'], why: 'The Darjeeling Himalayan Railway opened in 1881.' },
        { q: 'Who did most of the tea picking?', opts: ['Women workers', 'British soldiers', 'Machines'], why: 'Most pluckers were women, paid very little.' },
        { q: 'What did Britain sell in China to pay for tea?', opts: ['Opium grown in India', 'Tea from Darjeeling', 'Steam engines'], why: 'Indian opium paid for Chinese tea. China fought two wars to stop it.' }
      ] },

    { place: 'goldcoast', scene: 'goldcoast',
      coinFact: 'British coins were used here next to gold dust and cowrie shells. These game coins are tokens, not a real wage.',
      coins: [[5, 15], [16, 22], [24, 15], [21, 27], [40, 24]], foodAt: [16, 15],
      food: { id: 'gc_plantain', name: 'Roasted plantain', icon: '🍌', food: 2, look: 'Slices of plantain roasted over charcoal.', eat: 'Davis eats the sweet roasted plantain and rests.' },
      asker: { id: 'kwame', size: 1, name: 'Kwame', x: 18, y: 15, spr: 'spr-goldcoast-kwame.png', pal: { skin: '#6e4630', hair: '#1a1210', top: '#f2efe6', bottom: '#2f6a6a' },
        look: 'Kwame, a mission-school pupil, holding a slate.', title: 'Kwame from the mission school has a question for you. A right answer earns three coins.',
        hello: 'Our teacher asks hard questions. Now it is my turn to ask you!', right: 'Correct! Three coins for you.', wrong: 'Not quite. Remember it for next time.' },
      seller: { id: 'efua', name: 'Auntie Efua', x: 20, y: 15, spr: 'spr-goldcoast-efua.png', pal: { skin: '#6a4430', hair: '#1a1210', top: '#c8682a', bottom: '#2a6a3a' },
        look: 'Auntie Efua roasts plantain over a charcoal grill.', title: 'Auntie Efua is roasting plantain by the road. Bring coins!',
        shop: 'Roasted plantain, or a lantern to find hidden things?', foodBtn: 'Roasted plantain · 2 🪙 (+1 ♥)', short: 'You need a few more coins. Look along the road.', faint: 'You fainted in the sun! Sit in the shade and eat a little.' },
      faintWho: 'Auntie Efua',
      weather: { id: 'rain', label: 'Tropical rain', title: 'A sudden tropical rain! It will pass soon.', color: 'rgba(120,140,150,.22)', streaks: 'rgba(225,238,248,.65)', fall: 1 },
      thief: { kind: 'hornbill', label: 'Coin thief', title: 'A hornbill is eyeing your shiny coins!', stolen: 'A hornbill snatched your coins! Chase it, or swing at it, to get them back.', back: 'The hornbill dropped your coins. You got them back, plus one!', gone: 'The hornbill flew off with your coins. Watch the birds!' },
      arts: [
        { id: 'g_pod', scene: 'goldcoast', at: [26, 13], icon: '🌱', name: 'Cocoa pod', clue: 'Near the road below the cocoa store.',
          fact: 'Tetteh Quarshie brought cocoa seeds home in 1879 and helped cocoa farming spread. Soon the Gold Coast grew more cocoa than anywhere else.' },
        { id: 'g_weight', scene: 'goldcoast', at: [32, 15], icon: '⚖️', name: 'Brass gold weight', clue: 'Beside the road, near the traders.',
          fact: 'Akan traders weighed gold dust with small brass weights. Many weights are shaped like animals or people and stand for proverbs.' },
        { id: 'g_kente', scene: 'goldcoast', at: [40, 16], icon: '🧵', name: 'Kente cloth sample', clue: 'Along the road above the market.',
          fact: 'Asante and Ewe weavers make kente from narrow woven strips sewn together. Colors and patterns carry meaning.' },
        { id: 'g_share', scene: 'castle', x: 1400, y: 470, icon: '📜', name: 'Ashanti Goldfields certificate copy', clue: 'In the castle office, before the memorial rooms.',
          fact: 'Ashanti Goldfields was a British company started in 1897 to mine gold. A share made owners in Britain rich; it says nothing about the miners.' },
        { id: 'g_horn', scene: 'castle', x: 340, y: 470, icon: '📯', name: 'Asante horn drawing', clue: 'Near the first castle office.',
          fact: 'Carved ivory horns were royal Asante instruments. In 1896 and 1900 British soldiers took many Asante royal treasures to Britain.' }
      ],
      questions: [
        { q: 'What did Akan traders weigh with small brass weights?', opts: ['Gold dust', 'Tea leaves', 'Rubber'], why: 'Brass weights measured gold dust.' },
        { q: 'Who led the Asante fight against the British in 1900?', opts: ['Yaa Asantewaa', 'Queen Victoria', 'King Leopold'], why: 'Queen mother Yaa Asantewaa led the war to protect the Golden Stool.' },
        { q: 'Which crop did Tetteh Quarshie help spread?', opts: ['Cocoa', 'Cotton', 'Tea'], why: 'He brought cocoa seeds home in 1879.' }
      ] },

    { place: 'congo', scene: 'congo',
      coinFact: 'These are game tokens. Under Leopold’s rule many people were forced to work for no pay at all.',
      coins: [[5, 17], [14, 13], [24, 17], [44, 24], [10, 25]], foodAt: [16, 17],
      food: { id: 'co_cassava', name: 'Cassava bread', icon: '🥖', food: 2, look: 'Cassava bread wrapped in green leaves.', eat: 'Davis eats the chewy cassava bread and rests.' },
      asker: { id: 'mbemba', name: 'Mr. Mbemba', x: 18, y: 17, spr: 'spr-congo-mbemba.png', pal: { skin: '#5e3c28', hair: '#161010', top: '#f2efe6', bottom: '#3a3a5a' },
        look: 'Mr. Mbemba, a teacher, with a book under his arm.', title: 'Mr. Mbemba the teacher has a question for you. A right answer earns three coins.',
        hello: 'People far away must learn what is happening here. Do you know?', right: 'Yes. Remember it, and tell others. Three coins for you.', wrong: 'Not quite. Remember it for next time.' },
      seller: { id: 'nzuzi', size: .95, name: 'Mama Nzuzi', x: 20, y: 17, spr: 'spr-congo-nzuzi.png', pal: { skin: '#5a3a26', hair: '#161010', top: '#7a3a6a', bottom: '#c89a3a' },
        look: 'Mama Nzuzi sells cassava bread at the market.', title: 'Mama Nzuzi is selling cassava bread. Bring coins!',
        shop: 'Cassava bread, or a lantern to find hidden things?', foodBtn: 'Cassava bread · 2 🪙 (+1 ♥)', short: 'You need a few more coins. Look along the road.', faint: 'You fainted in the heat by the river! Sit and eat something.' },
      faintWho: 'Mama Nzuzi',
      weather: { id: 'fog', label: 'River fog', title: 'Fog rises off the river. Wait for it to clear.', color: 'rgba(214,222,226,.42)', streaks: 'rgba(255,255,255,.35)', fall: .2 },
      thief: { kind: 'hornbill', label: 'Coin thief', title: 'A hornbill is eyeing your shiny coins!', stolen: 'A hornbill snatched your coins! Chase it, or swing at it, to get them back.', back: 'The hornbill dropped your coins. You got them back, plus one!', gone: 'The hornbill flew off with your coins. Watch the birds!' },
      arts: [
        { id: 'c_rubber', scene: 'congo', at: [33, 17], icon: '📄', name: 'Rubber sample drawing', clue: 'On the road below the trading house.',
          fact: 'Rubber comes from the sap of a wild vine. Leopold’s agents forced villages to collect it and punished people cruelly when they fell short.' },
        { id: 'c_quota', scene: 'congo', at: [24, 17], icon: '📋', name: 'Quota tally copy', clue: 'Near the road below the state office.',
          fact: 'A quota is an amount people are forced to bring. This tally is made up. The numbers hide the people who suffered.' },
        { id: 'c_stamp', scene: 'boat', x: 400, y: 470, icon: '✉️', name: 'Congo Free State stamp copy', clue: 'On the front deck, before the wheelhouse.',
          fact: 'The Congo Free State printed stamps to look like a proud, peaceful country. Letters from the Congo told a different story.' },
        { id: 'c_slate', scene: 'congo', at: [9, 16], icon: '✏️', name: 'School slate drawing', clue: 'Along the road south of the school.',
          fact: 'Children wrote lessons on slates. Mission schools taught reading, but also taught that European rule was good.' },
        { id: 'c_letter', scene: 'boat', x: 1350, y: 470, icon: '📜', name: 'Williams letter copy', clue: 'In the wheelhouse, before the cargo hold.',
          fact: 'In 1890 George Washington Williams, an African American writer, sent an open letter to King Leopold. He told the world about the abuses he saw.' }
      ],
      questions: [
        { q: 'Who ruled the Congo Free State as his own property?', opts: ['King Leopold II of Belgium', 'Queen Victoria', 'The Congolese people'], why: 'King Leopold II owned it himself from 1885 to 1908.' },
        { q: 'What were villages forced to collect?', opts: ['Wild rubber', 'Tea leaves', 'Coal'], why: 'Agents set rubber quotas and punished people who fell short.' },
        { q: 'Who wrote an open letter to Leopold in 1890?', opts: ['George Washington Williams', 'Henry Ford', 'A Manchester mill owner'], why: 'Williams wrote about the abuses he saw on his trip.' }
      ] }
  ];

  /* ---------- optional pictures: load quietly, never a placeholder ---------- */
  const PLACE_ART = ['spr-hornbill-frames.png'];
  PLACES.forEach(P => {
    PLACE_ART.push(P.asker.spr, P.seller.spr, 'item-' + P.food.id + '.png');
    P.arts.forEach(a => PLACE_ART.push('art-' + a.id + '.png'));
  });
  G.PLACE_ART = PLACE_ART;
  PLACE_ART.forEach(n => {
    if (G.imgs[n]) return;
    const im = new Image(); let retried = false;
    im.onload = () => { G.imgs[n] = im; };
    im.onerror = () => { if (!retried && G.PLAY_ASSETS && G.PLAY_ASSETS[n]) { retried = true; im.src = 'assets/' + n; } };
    im.src = (G.PLAY_ASSETS && G.PLAY_ASSETS[n]) || 'assets/' + n;
  });

  /* ---------- build one place ---------- */
  function build(P) {
    const map = G.scenes[P.scene]; if (!map) return;
    const say = (who, text, done) => G.say([{ who, text }], done);
    const addNpc = n => { const d = map.def; removeNpc(n.id); n.px = n.x * T + T / 2; n.py = n.y * T + T - 4; d.npcs.push(n); return n; };
    const removeNpc = id => { const d = map.def; d.npcs.splice(0, d.npcs.length, ...d.npcs.filter(n => n.id !== id)); };
    const person = (who, talk) => addNpc({ id: who.id, name: who.name, x: who.x, y: who.y, reach: 74, spr: who.spr, sh: who.size ? Math.round((map.def.charH || 56) * who.size) : undefined, look: who.look, mark: () => true, talk,
      drawFn: k => { k.scale(1.3, 1.3); G.chibi(k, who.pal, 'down', 0, {}); } });

    G.ITEMS[P.food.id] = { name: P.food.name, icon: P.food.icon, img: 'item-' + P.food.id + '.png', food: P.food.food, look: P.food.look, eat: P.food.eat };

    const A = P.asker, qKey = 'streetQ_' + P.place;
    const asker = { id: P.place + '-asker', label: 'Street question', weight: 3, scene: P.scene, title: A.title,
      start(ev) { ev.npc = person(A, () => ask(ev)); }, end() { removeNpc(A.id); } };
    function ask(ev, not) {
      const q = P.questions[(S[qKey] || 0) % P.questions.length];
      const opts = shuffle(q.opts.map((t, i) => ({ t, ok: i === 0 }))).filter(o => o.t !== not);
      say(A.name, not ? 'Not that one. Try once more!' : A.hello, () => G.choose(A.name, q.q, opts.map(o => ({ text: o.t, fn: () => {
        if (ev.answered) return;
        if (!o.ok && !not) { G.sfx('no'); return ask(ev, o.t); }
        ev.answered = true;
        if (o.ok) { S[qKey] = (S[qKey] || 0) + 1; G.save(); G.sfx('right'); G.addCoins(not ? 1 : 3); }
        else G.sfx('no');
        G.say([{ who: A.name, text: o.ok ? (not ? 'That’s right! One coin for the second try.' : A.right) : A.wrong }, { who: A.name, text: q.why }], () => G.endEvent(ev));
      } }))));
    }

    const B = P.seller;
    const seller = { id: P.place + '-seller', label: 'Food seller', weight: 3, scene: P.scene, title: B.title,
      start(ev) { ev.npc = person(B, shop); }, end() { removeNpc(B.id); } };
    function shop() {
      const buy = (cost, fn) => () => { if (S.coins < cost) { G.sfx('no'); return say(B.name, B.short); } G.addCoins(-cost); G.sfx('buy'); fn(); };
      G.choose(B.name, B.shop, [
        { text: B.foodBtn, fn: () => G.has(P.food.id) ? say(B.name, 'You already have some in your bag. Eat that first.') : buy(2, () => G.give(P.food.id))() },
        G.artsHere().length && { text: 'Artifact lantern · 5 🪙 (hidden artifacts glow for 30 seconds)', fn: buy(5, () => { G.lantern(30); G.toast('🏮 The lantern glows. Hidden artifacts sparkle for 30 seconds. Click them!', 6000); }) },
        { text: 'Just looking', fn: () => {} }
      ].filter(Boolean));
    }

    const W = P.weather;
    const weather = { weather: true, id: P.place + '-' + W.id, label: W.label, weight: 2, scene: P.scene, title: W.title,
      start(ev) { ev.timer = 14; }, update(ev, dt) { ev.timer -= dt; if (ev.timer <= 0) G.endEvent(ev); },
      draw(c, t, ev) {
        const [x, y] = map.cam || [0, 0], fade = Math.min(1, (14 - ev.timer) / 1.5, ev.timer / 1.5);
        c.save(); c.globalAlpha = Math.max(0, fade); c.fillStyle = W.color; c.fillRect(x, y, G.VW, G.VH);
        if (W.streaks) { c.strokeStyle = W.streaks; c.beginPath();
          for (let i = 0; i < 60; i++) { const a = x + (i * 97 + t * (W.fall > .5 ? 150 : 420)) % G.VW, b = y + (i * 53 + t * (W.fall > .5 ? 650 : 60)) % G.VH;
            c.moveTo(a, b); if (W.fall > .5) c.lineTo(a - 4, b + 13); else c.lineTo(a - 16, b + 2); } c.stroke(); }
        c.restore();
      } };

    const H = P.thief;
    const thief = { id: P.place + '-thief', label: H.label, weight: 2, scene: P.scene, title: H.title, when: () => S.coins >= 2,
      start(ev) { const d = map.davis; const a = Math.random() * 6.28; ev.x = d.x + Math.cos(a) * 260; ev.y = d.y + Math.sin(a) * 200; ev.mode = 'come'; ev.timer = 20; ev.life = 0; ev.took = 0; G.thiefEvent = ev; },
      update(ev, dt, d) {
        if (!d) return; ev.life += dt; ev.timer -= dt;
        const dx = d.x - ev.x, dy = d.y - ev.y, len = Math.hypot(dx, dy) || 1;
        if (ev.mode === 'come') {
          if (d.swing > 0 && len < 65) { ev.caught = true; G.endEvent(ev); G.sfx('poof'); G.addCoins(2); G.toast('You guarded your coins!', 3500, true); return; }
          const nx = ev.x + dx / len * 110 * dt, ny = ev.y + dy / len * 110 * dt; ev.x = nx; ev.y = ny;
          if (len < 30) { ev.took = Math.min(2, S.coins); G.addCoins(-ev.took, true); ev.mode = 'run'; ev.grace = .8; G.sfx('no'); G.toast(H.stolen, 4500); }
          if (ev.timer <= 0) G.endEvent(ev);
          return;
        }
        ev.grace -= dt;
        if (ev.grace <= 0 && (len < 30 || (d.swing > 0 && len < 65))) { ev.caught = true; G.addCoins(ev.took + 1); G.sfx('poof'); G.toast(H.back, 4000); return G.endEvent(ev); }
        const ang = Math.atan2(-dy, -dx) + Math.sin(ev.life * 3) * .7, sp = H.kind === 'hornbill' ? 105 : 95;
        const nx = ev.x + Math.cos(ang) * sp * dt, ny = ev.y + Math.sin(ang) * sp * dt;
        if (H.kind === 'hornbill' || map.walkable(nx, ev.y)) ev.x = nx;
        if (H.kind === 'hornbill' || map.walkable(ev.x, ny)) ev.y = ny;
        if (ev.timer <= 0) { G.toast(H.gone, 4000); G.endEvent(ev); }
      },
      draw(c, t, ev) {
        const moving = ev.mode === 'run' || ev.mode === 'come', flip = (map.davis && map.davis.x < ev.x) !== (ev.mode === 'run');
        if (H.kind === 'monkey') G.sprite(c, 'spr-monkey.png', ev.x, ev.y + 10, 44, 44, k => { k.font = '30px serif'; k.textAlign = 'center'; k.fillText('🐒', 0, -6); }, flip);
        else {
          const im = G.img('spr-hornbill-frames.png');
          if (im) { const fw = im.width / 4, fr = ev.mode === 'run' ? 3 : (moving ? Math.floor(t * 8) % 3 : 0);
            c.save(); c.translate(ev.x, ev.y + 8); if (flip) c.scale(-1, 1); c.drawImage(im, fr * fw, 0, fw, im.height, -26, -52, 52, 52); c.restore(); }
          else { c.save(); c.font = '28px serif'; c.textAlign = 'center'; c.fillText('🐦', ev.x, ev.y - 8); c.restore(); }
        }
        if (ev.mode === 'run' && ev.took) { c.save(); c.font = '16px system-ui'; c.textAlign = 'center'; c.fillText('🪙', ev.x + 12, ev.y - 40); c.restore(); }
      },
      end(ev) { if (!ev.caught && ev.mode === 'run' && ev.timer > 0 && ev.took) G.addCoins(ev.took, true); } // leaving the map early gives the coins back
    };

    G.addFun(P.place, {
      coinFact: P.coinFact,
      faint: { who: P.faintWho, text: B.faint },
      pickups: P.coins.map((p, i) => Object.assign({ id: P.place + '_c' + (i + 1), scene: P.scene, kind: 'coin' }, at(p[0], p[1])))
        .concat([Object.assign({ id: P.place + '_food', scene: P.scene, kind: 'item', item: P.food.id }, at(P.foodAt[0], P.foodAt[1]))]),
      arts: P.arts.map(a => Object.assign({ id: a.id, scene: a.scene, icon: a.icon, name: a.name, clue: a.clue, fact: a.fact }, a.at ? at(a.at[0], a.at[1]) : { x: a.x, y: a.y })),
      events: [asker, seller, weather, thief]
    });
  }
  PLACES.forEach(build);
  G.PLACES_FUN = PLACES;
})();
