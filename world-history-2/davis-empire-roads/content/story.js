/* Davis Unit 4 · the story that joins the places (2026-12-27, from the script Gabriel approved the same day).
   One question goes through the whole game: "Who pays for an empire?"
   1. Classroom: Ms. Coughlin's hoodie talk, new talks with her and Jaylen after 1, 3 and 5 finished places, the call to Grandma, the desk.
   2. Each place: a closing scene with one small choice (G.placeEnd). No choice is wrong. The finale brings it back as a memory.
   3. Travel lines: one line about what joins the last finished place and the next one (G.linkLine), and the captions when Davis comes home.
   4. Journal page "Who pays for an empire?": one row for every finished place. World map: goal, lock, hints, the short thought below.
   Gabriel's own lines are in content/unit4.js (G.CLASS_LINES) and stay word for word.
   Saved: S.choices[place] 'a'|'b', S.doneOrder, S.linkFrom, S.returnN, S.lastPlace, S.rowSeen and flags bigQ, metJaylen, cDelhi, c1/c3/c5, j1/j3/j5, grandmaCalled.
   Spanish and Dari: content/story-locales.js. The finale: content/canton.js. */
(function () {
  const G = window.G, S = G.S, PL = G.PLACES, ORDER = G.CS_PLANTS;
  const f = k => !!S.f[k], set = k => { S.f[k] = 1; G.save(); };
  const say = (lines, done) => G.say(lines.map(([who, text]) => ({ who, text })), done);
  const done = p => f(PL[p].done), count = () => ORDER.filter(done).length, all = () => count() === ORDER.length;
  // like the cut-scenes, the detours stay out of automated tests that do not ask for them
  const auto = () => window.__forceCutscenes || !(navigator.webdriver || /[?&]nocutscenes\b/.test(location.search));
  S.choices = S.choices || {}; S.linkFrom = S.linkFrom || {}; S.returnN = S.returnN || {}; S.rowSeen = S.rowSeen || {};
  G.storyCount = count;

  /* ---------- the order of the places ----------
     An older save does not know its order: those places are listed together, followed by null ("not known"). */
  function order() {
    const list = S.doneOrder = S.doneOrder || [], fresh = ORDER.filter(p => done(p) && !list.includes(p));
    if (fresh.length) { list.push(...fresh); if (fresh.length > 1) list.push(null); G.save(); }
    return list;
  }
  const lastDone = () => { const list = order().filter(p => p === null || done(p)); return list[list.length - 1] || null; };
  order();
  G.leftPlace = p => { order(); if (PL[p]) { S.lastPlace = p; G.save(); } };

  /* ---------- travel lines ---------- */
  const LINK = {
    first: {
      manchester: 'There is coal on the rock shelf in our classroom. In 1842, coal like that ran the machines in Manchester.',
      delhi: 'I have pajamas at home. English people learned that word in India, when the British traded and ruled there.',
      goldcoast: 'I have a chocolate bar in my bag. Most of the world’s cocoa comes from West Africa, and the Gold Coast is there.'
    },
    manchester: {
      delhi: 'Annie’s mill turns American cotton into cloth. British ships carry cloth like that to India.',
      tea: 'Annie had cold tea in her dinner pail. British workers drank a lot of tea, and somebody had to pick it.',
      goldcoast: 'The engine at Annie’s mill needed oil. British factories also bought palm oil from West Africa for their machines.',
      congo: 'It rained in Manchester, and a factory there made raincoats with rubber. By the 1890s, factories wanted much more rubber.',
      berlin: 'I have Will’s drawing of a locomotive. In 1842, British engines were sold all over Europe.',
      canton: 'Steam ran Martha’s mill. In 1839, a shipyard near Liverpool built a steam warship, and it went to China.'
    },
    delhi: {
      manchester: 'The mill cloth in Delhi came from Manchester. Now I am going to see who makes it.',
      tea: 'Sushila gave me a train ticket to the tea hills. Trains bring people up and carry tea down.',
      goldcoast: 'The silver coin in Delhi had Queen Victoria’s face on it. In 1900, she was queen of the Gold Coast too.',
      congo: 'In India, trains carried cotton to the ports. In 1897, workers were building a railway in the Congo too.',
      berlin: 'In 1870, a telegraph wire joined London to India. It went through the city that I see in the glass.',
      canton: 'Opium grew in British India too. By 1839, ships carried thousands of chests of it to China.'
    },
    tea: {
      manchester: 'Mira picks tea for British cups. In 1842, factory workers in England already drank tea with their bread.',
      goldcoast: 'Near Mira’s hills, the British grew trees to make quinine, a malaria medicine. They used quinine in Africa too.',
      congo: 'In India, steamboats carried tea down the rivers. On the Congo River, steamboats carried rubber and ivory.',
      berlin: 'After the Opium War, China had to open more ports. In 1861, Prussia sent ships and got a trade treaty too.',
      canton: 'For many years, Britain paid silver for its tea. Mira told me where they bought it: Canton.'
    },
    goldcoast: {
      manchester: 'Ships took enslaved people from the Gold Coast to America. In 1842, enslaved people in America picked Manchester’s cotton.',
      delhi: 'Mr. Hammond’s telegraph wire brought the news fast. The British had wires like that across India by 1856.',
      tea: 'Gold Coast farmers grew cocoa to sell across the sea. In India’s hills, the British wanted a crop to sell too: tea.',
      congo: 'My atlas page has a new border around the Congo. Nana Ama said no Africans were invited to the Berlin meeting.',
      berlin: 'My atlas page shows the empires that claimed Africa. In 1871, one of those empires was brand new.',
      canton: 'European traders had castles on the Gold Coast. In Canton, China only let them rent houses near the river.'
    },
    congo: {
      manchester: 'Lukeni made his ball from rubber. In 1842, a factory in Manchester was already making raincoats with rubber.',
      delhi: 'I saw ivory at the wharf in Boma. African ivory went to India too, and artists in Delhi carved it.',
      tea: 'On the Congo River, steamboats carried rubber to sell in Europe. In India, steamboats carried tea.',
      berlin: 'European leaders gave the Congo to King Leopold at a meeting. I am going to that city, 13 years before the meeting.',
      canton: 'In the Congo, a trader wanted rubber and ivory. In Canton, British traders wanted tea, and they sold opium.'
    },
    berlin: {
      delhi: 'In 1871, the king of Prussia became an emperor. Five years later, Queen Victoria became Empress of India.',
      tea: 'Paul builds big locomotives in Berlin. The first little engines for the tea hills came from Manchester, where Will worked.',
      goldcoast: 'In 1683, the ruler of the land around Berlin sent ships to the Gold Coast. His men built a fort there.',
      congo: 'In 1884, leaders from many countries came to Frau Lindner’s city for a big meeting. They talked about the Congo.',
      canton: 'Karl Gützlaff was a missionary from Prussia, and he spoke Chinese. In the 1830s, he translated for British opium ships.'
    }
  };
  const SURE = { berlin: 'manchester', tea: 'delhi', congo: 'goldcoast' }; // the map only opens these three after the place named here
  G.linkLine = function (to) {
    let from = S.linkFrom[to]; // "watch again" shows the same line
    if (!from) {
      from = to === 'canton' ? S.lastPlace || lastDone() || 'tea' : lastDone();
      if (!from || !LINK[from] || !LINK[from][to]) from = SURE[to] || 'first';
      S.linkFrom[to] = from; G.save();
    }
    return LINK[from][to];
  };

  /* ---------- home again: the first picture ---------- */
  const HOME = [
    'The terrarium glowed again. I was back in class. My hands were shaking. The clock said only three minutes had passed.',
    'The terrarium glowed again. I was back in class. Everyone was still on question two.',
    'The terrarium glowed again. I was back in class. Jaylen was looking at me. Then he looked away.',
    'The terrarium glowed again. I was back in class. Nobody asked where I was. I almost told them.',
    'The terrarium glowed again. I was back in class. I was thinking about my grandma.',
    'The terrarium glowed again. I was back in class. My hands were shaking again. This time I did not hide them.'
  ];
  G.returnLine = p => { if (!S.returnN[p]) { S.returnN[p] = Math.max(1, count()); G.save(); } return HOME[Math.min(6, S.returnN[p]) - 1]; };
  // after places 1, 3, 5 and 6 he comes home to the classroom, and not to the map
  G.landsInClass = function (p) {
    if (!PL[p] || !done(p) || S.f['home_' + p] || !auto()) return false;
    const first = !G.csSeen('return-' + p); set('home_' + p);
    return first && [1, 3, 5, 6].includes(count());
  };

  /* ---------- the end of each place: something stays lost, and the student makes one small choice ---------- */
  const END = {
    manchester: { who: 'Martha',
      lines: [['Martha', 'That’s the seven o’clock bell. Annie will be home soon.'],
        ['Martha', 'I keep all her fines slips in this old tin. There are twenty-five now.'],
        ['Davis', 'Can she get the two pennies back?'],
        ['Martha', 'No, love. They’re gone. And she starts again at six tomorrow.'],
        ['Martha', 'You can take today’s slip, if you want. Or it can stay here with the others.']],
      ask: 'What do I do with Annie’s slip?',
      a: ['Take the slip home with me.', 'Then somebody far away will read it. But my tin will always be one short.', 'I took Annie’s fines slip home. Two pennies, for talking.'],
      b: ['Leave it in the tin.', 'Then they stay together. But not many people will ever open this tin.', 'I left Annie’s fines slip in the tin with the others.'],
      bye: [['Martha', 'Keep Will’s drawing dry. Follow the railway east. That’s where his engines are going.']],
      old: 'I carried Annie’s pay slip in my hand.' },
    delhi: { who: 'Sushila',
      lines: [['Sushila', 'I have my answer for the man. He can have the loom. He will come for it tomorrow.'],
        ['Davis', 'But your grandmother was a weaver, too.'],
        ['Sushila', 'Yes. And my family needs rice.'],
        ['Sushila', 'Your orange shirt is bright, like a marigold. Tell me. Did it cost a lot?']],
      ask: 'My hoodie cost eight dollars. A machine made it. What do I tell her?',
      a: ['Tell her the truth. It was very cheap.', 'Thank you for the truth. It hurts a little. Somebody made it, child. Do you know who?', 'I told Sushila my hoodie was cheap. The truth hurt her.'],
      b: ['Say nothing.', 'You are quiet. That is all right. But I think it was cheap, and I wanted to hear it from you.', 'I did not tell Sushila that my hoodie was cheap.'],
      bye: [['Sushila', 'Go on, then. Mr. Singh at the station gate will let you through with that ticket.']],
      old: 'I saw Sushila’s loom. It was quiet.' },
    tea: { who: 'Mira',
      lines: [['Mira', 'Here is my pay for today. Two small coins.'],
        ['Davis', 'That’s all? For the whole day?'],
        ['Mira', 'That is all. The catalog lists every chest of tea. It does not say what they pay us.'],
        ['Mira', 'Tomorrow I pick again, early in the morning.']],
      ask: 'Somebody should know about those two coins. Who do I tell?',
      a: ['Tell Raman at the station.', 'Raman is kind. He will listen. But he cannot change my pay.', 'I told Raman about Mira’s two coins. He could not help.'],
      b: ['Tell people back home.', 'Then people far away will know. But here, nobody will hear it.', 'I promised to tell people at home about Mira’s two coins.'],
      bye: [['Mira', 'Go well, Davis. The road east leads to Japan.']],
      old: 'I carried one small basket for Mira.' },
    goldcoast: { who: 'Nana Ama',
      lines: [['Nana Ama', 'Tomorrow I will watch the road again. Maybe a letter will come. Maybe not.'],
        ['Nana Ama', 'Take this atlas page. It shows the lines that Europe drew. It does not show my sister.'],
        ['Nana Ama', 'Do you have an old person at home? Someone who remembers?'],
        ['Davis', 'My grandma. Her family is from Africa, too, far south of here. I never asked her about it.']],
      ask: 'What do I promise Nana Ama?',
      a: ['I will ask Grandma soon.', 'Good. But some memories hurt. If she cries, stay and listen.', 'I promised to ask Grandma about her family in Zimbabwe.'],
      b: ['I will wait until Grandma wants to talk.', 'That is kind. But do not wait too long. My mother died, and I never heard all her stories.', 'I promised to wait until Grandma is ready to talk.'],
      bye: [['Nana Ama', 'There is another road now, to the Congo River. Go well, child.']],
      old: 'I listened to Nana Ama talk about Kumasi.' },
    congo: { who: 'Mama Nsimba',
      lines: [['Mama Nsimba', 'At sunrise the boat will go, and the book will go with it. Your page stays here with me.'],
        ['Mama Nsimba', 'It does not help my village tonight. They must still bring the rubber.'],
        ['Mama Nsimba', 'Take this notebook. It is empty.'],
        ['Davis', 'I don’t know how to start.'],
        ['Mama Nsimba', 'Start with one true thing.']],
      ask: 'What do I write first?',
      a: ['The numbers from the page.', 'Write them carefully. But numbers do not show the people. Leave room for them.', 'I wrote down the numbers. They do not show the people.'],
      b: ['The words you told me.', 'Write them the way I said them. Some people will not believe you. Write them anyway.', 'I wrote down Mama Nsimba’s words, just as she said them.'],
      bye: [],
      old: 'I copied the page of numbers.' },
    berlin: { who: 'Frau Lindner',
      lines: [['Frau Lindner', 'The poster is almost ready. It says “One Germany!” There is a little space at the bottom.'],
        ['Frau Lindner', 'I could print Emil’s name there. He was learning my job.'],
        ['Davis', 'Will the city like that?'],
        ['Frau Lindner', 'No. They want flags, not dead soldiers. Maybe they will not pay me.'],
        ['Frau Lindner', 'I have thought about it all day. What would you do?']],
      ask: 'What do I say about Emil’s name?',
      a: ['“Print his name.”', 'Then help me with the letters. I may lose the money. But people will read his name.', 'I helped Frau Lindner print Emil’s name. She may lose money.'],
      b: ['“Leave it out. I will write his name in my notebook.”', 'Then I can pay for my paper. But people will see only the flags, not him.', 'I wrote Emil’s name in my notebook. The poster left him out.'],
      bye: [['Frau Lindner', 'Go well, Davis. Remember who gets left out when a nation is made.']],
      old: 'I heard about people nobody asked.' }
  };
  G.PLACE_END = END;
  G.placeOwed = p => done(p) && !S.choices[p];
  G.placeEnd = function (p, then) {
    const E = END[p]; order();
    const ask = () => { set('endHeard_' + p); G.choose('Davis', E.ask, ['a', 'b'].map(k => ({ text: E[k][0], fn: () => {
      S.choices[p] = k; G.save();
      const six = all() && !f('sixSaid'); if (six) set('sixSaid');
      say([[E.who, E[k][1]], ...E.bye, ...(six ? [['Davis', 'Six places. The same question. I think I can answer it now.']] : [])], () => { if (then) then(); rowNews(); if (G.scene && G.scene.def && G.scene.def.goal) G.setGoal(G.scene.def.goal()); });
    } }))); };
    if (f('endHeard_' + p)) ask(); else say(E.lines, ask); // Escape leaves the question: the storyteller asks it again
  };
  // what Davis remembers in the finale: his own choice, or a line for a save from before the choices
  G.memoryOf = p => S.choices[p] ? END[p][S.choices[p]][2] : END[p].old;

  /* ---------- the journal page ---------- */
  const ROWS = {
    manchester: ['Manchester, 1842', 'Mill owners and cotton merchants.', 'Children in the mills. Enslaved people who picked cotton in America.', 'Workers joined labor unions. The Chartists asked for the vote.'],
    delhi: ['Delhi, 1886', 'Mills and merchants in Britain.', 'Weavers like Sushila lost their work.', 'The rebellion of 1857. The Indian National Congress in 1885.'],
    tea: ['Tea Hills, 1886', 'Tea companies in London.', 'The Lepcha people lost land. Tea pickers got low pay.', 'In Assam, workers stopped work for better pay. Thousands ran away.'],
    goldcoast: ['Gold Coast, 1900', 'British traders and the British government.', 'The Asante: a burned city, a lost king, and gold.', 'Yaa Asantewaa led a war. The Asante hid the Golden Stool.'],
    congo: ['Congo, 1897', 'King Leopold and the rubber companies.', 'Villages forced to collect rubber. Millions of people died.', 'Villages hid or fought. Witnesses told the world.'],
    berlin: ['Berlin, 1871', 'Factory owners. The king of Prussia got more power.', 'Dead soldiers. Poles, Danes and Alsace had no choice.', 'The 1848 revolution. Polish families taught Polish at home.'],
    canton: ['Canton, 1839–1842', 'Opium traders.', 'Chinese families, and China: silver and Hong Kong.', 'Lin Zexu destroyed the opium. Villagers fought.']
  };
  const HEADS = ['Who got rich?', 'Who paid?', 'How did they fight back?'];
  G.payRow = p => `<div class="payrow${S.rowSeen[p] ? '' : ' new'}"><b>${ROWS[p][0]}</b>${HEADS.map((h, i) => `<div><i>${h}</i> <span>${ROWS[p][i + 1]}</span></div>`).join('')}</div>`;
  function payPage() {
    const rows = ORDER.map(p => done(p) ? G.payRow(p) : `<div class="payrow empty"><b>${ROWS[p][0]}</b><div>You have not finished this place yet.</div></div>`);
    if (f('canRow')) rows.push(G.payRow('canton'));
    return `<h3>📓 Who pays for an empire?</h3><p>My hoodie cost eight dollars. Who paid the rest?<br>An empire is a country that rules other lands and people.<br>“Pay” can mean money. It can also mean losing work, land, health, freedom or family.</p><div class="paypage">${rows.join('')}</div>`;
  }
  function rowNews() { const t = `📓 New in your journal: Who pays for an empire? (${count()} of 6)`; if (G.toastQ) G.toastQ(t, 4500, true); else G.toast(t, 4500); }
  const css = document.createElement('style');
  css.textContent = `.payrow{display:grid;grid-template-columns:1fr 1.2fr 1.5fr 1.5fr;gap:4px 12px;padding:8px 6px;border-top:1px solid rgba(120,90,50,.4);text-align:start;line-height:1.35}
    .payrow i{display:block;font-size:.82em;opacity:.8}.payrow.empty{opacity:.65}.payrow.empty div{grid-column:2/5}.payrow.new{animation:payin 1.6s ease-out}
    @keyframes payin{from{background:rgba(255,214,80,.65);clip-path:inset(0 100% 0 0)}to{background:transparent;clip-path:inset(0)}}
    [dir=rtl] .payrow.new,.rtl-text .payrow.new{animation-name:payinr}@keyframes payinr{from{background:rgba(255,214,80,.65);clip-path:inset(0 0 0 100%)}to{background:transparent;clip-path:inset(0)}}
    @media (prefers-reduced-motion:reduce){.payrow.new{animation:none}}
    ${G.phone ? '.payrow{display:block;border:1px solid rgba(120,90,50,.4);border-radius:10px;margin:8px 0;padding:10px}.payrow>div{margin-top:6px}' : ''}
    .memory .payrow{display:block;border:1px solid rgba(120,90,50,.5);border-radius:10px;padding:10px}.memory .payrow>div{margin-top:5px}.memory .payrow i{display:inline;font-weight:bold}`;
  document.head.appendChild(css);
  const journal = G.journal;
  G.journal = function () {
    journal.apply(this, arguments);
    const card = G.$('panel').querySelector('.card'), h2 = card && card.querySelector('h2'); if (!card) return;
    const box = document.createElement('div'); box.id = 'payPage'; box.innerHTML = G.tr(payPage());
    card.insertBefore(box, h2 ? h2.nextSibling : card.firstChild);
    ORDER.concat('canton').forEach(p => { if (p === 'canton' ? f('canRow') : done(p)) S.rowSeen[p] = 1; }); G.save();
  };
  const segs = G.exportSegments;
  G.exportSegments = function (pending) {
    const rows = segs(pending), list = ORDER.filter(done).concat(f('canRow') ? ['canton'] : []);
    if (list.length) rows.push({ text: '' }, { text: 'Who pays for an empire?' });
    list.forEach(p => { rows.push({ text: '• ' + G.tr(ROWS[p][0]) }); HEADS.forEach((h, i) => rows.push({ text: '  ' + G.tr(h) + ' ' + G.tr(ROWS[p][i + 1]) })); if (END[p]) rows.push({ text: '  ' + G.tr('Davis remembers:') + ' ' + G.tr(G.memoryOf(p)) }); });
    return rows;
  };

  /* ---------- the notebook: why he writes ---------- */
  G.notebookLine = p => {
    const list = order().filter(Boolean), n = list.includes(p) ? list.indexOf(p) + 1 : count();
    return n <= 1 ? 'I grab my notebook. Nobody will believe me, so I write it down.'
      : n === 2 ? 'Before the terrarium takes me back, I grab my notebook. I want to write down what I saw.'
      : n <= 4 ? 'I grab my notebook. I write the names first. I don’t want to forget them.'
      : 'I grab my notebook. I was there. Somebody should know this.';
  };

  /* ---------- the classroom ---------- */
  const L = G.CLASS_LINES, HUB = G.scenes.hub.def, npc = id => HUB.npcs.find(n => n.id === id);
  const MS = 'Ms. Coughlin', J = 'Jaylen', D = 'Davis', GM = 'Grandma';
  const HOODIE = [[D, 'Yeah. Only eight dollars!'], [MS, 'That is cheap. Maybe the workers got very little money.'], [D, 'So who paid the rest?'],
    [MS, 'Mr. Elias asks, “Who pays for an empire?” An empire rules many lands.'], [D, 'Not my problem. I just bought a hoodie.']];
  const SEED = [[MS, 'Is that hoodie new?'], ...HOODIE], SEED2 = [[MS, 'Wait, Davis! Is that hoodie new?'], ...HOODIE];
  const NOTEBOOK = [[D, 'I have a notebook. I just don’t show people.'], [MS, 'Show me sometime.']];
  const C = {
    1: [[MS, 'You are quiet today, Davis. Are you sick?'], [D, 'No. I met people who work harder than me.'], [MS, 'That is a lot of people, Davis.'], [D, 'I know. But now I know their names.']],
    3: [[D, 'Can I ask a question?'], [MS, 'You? A question? In my class?'], [D, 'I met people who paid for everything. Why are they not in our books?'], [MS, 'Somebody has to write them down. You have a pen.']]
  };
  const REST = [[D, 'What did people do?'], [GM, 'In 1896 they fought back. They lost that war. But she remembered it, and she told me.'], [GM, 'Now I am telling you.'], [D, 'Slow down, Grandma. I am writing.']];
  const CALL = { // he asks her, or he waits until she is ready: what he promised Nana Ama
    a: [[D, 'Can I go out and call my grandma?'], [MS, 'Now? This is Earth Science, Davis.'], [D, 'It is about Zimbabwe. I never asked her.'], [MS, 'Go. You have three minutes.'],
      [D, 'Grandma, what happened to our family in the 1890s?'], [GM, 'You never asked me that before.'], [GM, 'My grandmother was a little girl then. Rhodes’s company took our land and our cattle.'], ...REST],
    b: [[D, 'My grandma is calling me. She never calls me at school. Can I go out?'], [MS, 'Go. You have three minutes.'], [GM, 'Davis, I want to tell you about our family. It is time.'], [D, 'I am ready, Grandma.'],
      [GM, 'My grandmother was a little girl in the 1890s. Rhodes’s company took our land and our cattle.'], ...REST]
  };
  const JT = {
    1: [[[J, 'You did it again. You look all different.'], [D, 'I was only gone three minutes.'], [J, 'I am moving my chair.'], [D, 'Your chair is already far away.']], 'I can still see that plant from here.'],
    3: [[[J, 'I watched you this time. What do you write in that notebook?'], [D, 'Names. People I met.'], [J, 'Can I read it?'], [D, 'Yes. Don’t get pizza on it.']], 'I read one page. I am still not touching that plant.'],
    5: [[[J, 'I read your notebook. All of it.'], [D, 'And?'], [J, 'My shoes were twelve dollars. Now I keep looking at them.'], [D, 'Sit down. I will tell you what I saw.']], 'Go on. I am listening. But keep the plant over there.']
  };
  const next = k => [1, 3, 5].find(n => count() >= n && !f(k + n)); // the oldest talk that is ready and not heard
  const newTalk = { teacher: () => count() ? (f('fbDone') && !f('cDelhi')) || !!next('c') : !f('metTeacher'), jaylen: () => count() > 0 && (!f('metJaylen') || !!next('j')) };
  const refresh = () => { if (G.sceneName === 'hub') G.setGoal(HUB.goal()); };
  G.callGrandma = then => { set('c5'); set('grandmaCalled'); say(CALL[S.choices.goldcoast === 'b' ? 'b' : 'a'], () => { refresh(); if (then) then(); }); };

  G.classroom = {
    teacher() {
      if (G.finaleClass && G.finaleClass()) return;
      if (!f('metTeacher') && !f('fbDone')) { set('metTeacher'); return say(L.morning, () => { if (!count() && !f('bigQ')) say(SEED, () => set('bigQ')); }); }
      if (f('fbDone') && !f('cDelhi')) { set('cDelhi'); if (count() === 1) set('c1'); return say([...L.delhi, ...NOTEBOOK], refresh); }
      const k = next('c');
      if (k === 5) return G.callGrandma();
      if (k) { set('c' + k); return say(C[k], refresh); }
      say(f('fbDone') ? L.delhi : f('c3') ? C[3] : f('c1') ? C[1] : count() ? L.morning : SEED, () => { if (!count()) set('bigQ'); });
    },
    jaylen() {
      if (!f('metJaylen')) { set('metJaylen'); return say(L.jaylen, refresh); }
      const k = next('j'); if (k) { set('j' + k); return say(JT[k][0], refresh); }
      const h = [5, 3, 1].find(n => f('j' + n)); say(h ? [[J, JT[h][1]]] : L.jaylen);
    },
    glass() {
      if (G.finaleGlass && G.finaleGlass()) return;
      const go = () => { G.sfx('door'); G.go('world'); };
      const ask = text => G.choose('Terrarium', text, [{ text: 'Touch the glass (open the world map)', fn: go }, { text: 'Not yet', fn: () => { } }]);
      const asks = !f('bigQ') && !count(); // she calls from her desk if he never talked to her
      if (f('seenTerr')) { const open = () => ask('The glass shimmers. A map of the world swims across it. You start to feel dizzy.'); return asks ? say(SEED2, () => { set('bigQ'); open(); }) : open(); }
      set('seenTerr');
      say(asks ? [...L.glass, ...SEED2] : L.glass, () => { set('bigQ'); ask('The glass is warm under your hand. Feels a little sus tbh.'); });
    },
    // the desk: his own line first, then his notebook. The pizza goes, and the names stay.
    desk() {
      const n = count(), t = S.f.deskTalk = (S.f.deskTalk || 0) + 1; G.save();
      if (!n || t % 2) return L.desk;
      if (n >= 3) setTimeout(function names() { if (G.sceneName !== 'hub') return; if (G.talking()) return setTimeout(names, 150); if (G.busy()) return;
        G.panel(`<h2>📓 People I met</h2><ul class="met">${order().filter(p => p && done(p)).map(p => `<li>${END[p].who}</li>`).join('')}</ul>`); }, 300);
      return n <= 2 ? 'My notebook. On the first page I drew a pizza. It is a good pizza.' : n === 3 ? 'I tore out the pizza page. I needed a clean page for names.'
        : n <= 5 ? 'First page: the names of the people I met. My water cycle worksheet is still blank.' : 'First page: all the names. I can say them without looking.';
    }
  };
  npc('teacher').mark = () => newTalk.teacher() || !!(G.finaleWaits && G.finaleWaits());
  npc('jaylen').mark = newTalk.jaylen;
  npc('terr').mark = () => !count() || all() && !f('canMet');
  // Jaylen first moves his chair away, and at the end he stands beside Davis's desk
  const enter = G.scenes.hub.enter;
  G.scenes.hub.enter = function () { const j = npc('jaylen'); [j.x, j.y] = f('j5') ? [24, 14] : f('j1') ? [31, 16] : [30, 14]; return enter.apply(this, arguments); };
  HUB.goal = () => G.finaleWaits && G.finaleWaits() ? 'Talk to Ms. Coughlin and write your answer.'
    : f('canAnswer') ? 'You finished the story. Visit any place again, or export your work.'
    : all() && !f('canMet') ? 'All six places are finished. Touch the glass.'
    : !count() ? 'Check the glowing terrarium on your desk.'
    : newTalk.teacher() || newTalk.jaylen() ? 'Talk to Ms. Coughlin and Jaylen, or touch the glass.' : 'Step into the terrarium for the world map.';
  const guide = G.guideTarget;
  G.guideTarget = function () {
    if (G.sceneName === 'hub' && G.finaleWaits && G.finaleWaits()) { const n = npc('teacher'); return { x: n.px, y: n.py, label: n.name }; }
    return guide.apply(this, arguments);
  };

  /* ---------- the world map ---------- */
  const W = G.WORLD, SHORT = { manchester: 'Manchester', delhi: 'Delhi', tea: 'the Tea Hills', goldcoast: 'the Gold Coast', congo: 'the Congo', berlin: 'Berlin' };
  const isOpen = p => { const n = W.nodes[PL[p].node]; return !n.open || n.open(); };
  W.goal = () => f('canAnswer') ? 'You finished the story. Visit any place again, or export your work.'
    : f('canDone') ? 'Go to class and finish your answer.'
    : f('canMet') ? 'Go back to Canton. Auntie Leung is waiting.'
    : all() ? 'All six places are finished. Canton is open.'
    : !count() ? 'Pick a place: Delhi in Asia, Manchester in Europe, or the Gold Coast in Africa.'
    : 'Open now: ' + ORDER.filter(p => !done(p) && isOpen(p)).map(p => G.tr(SHORT[p])).join(' · ');
  const thought = W.reflection;
  W.reflection = () => {
    if (f('canDone')) return 'You asked one question in seven places: Who pays for an empire?';
    if (all()) return 'Six places are finished. Tea, silver and opium lead to one more place: Canton.';
    const p = lastDone();
    return p === 'manchester' ? 'Manchester’s mills need cotton from America. They sell cloth to many countries.'
      : p === 'berlin' ? 'Railways, trade and three wars made one Germany. Soon it wanted colonies too.'
      : p === 'delhi' ? 'India’s weavers face competition from British factory cloth. The same trade connects distant lives.'
      : p === 'tea' ? 'Tea and opium link India, China and Britain; railways carry crops toward overseas markets.'
      : p === 'goldcoast' ? 'Gold, cocoa, medicine, and messages connect coastal trade with conquest and resistance.' : thought();
  };
  const hint = G.hint; let level = 0;
  G.hint = function () {
    if (G.sceneName === 'hub' && (count() || G.finaleWaits && G.finaleWaits())) { G.sfx('talk'); return say([[D, HUB.goal()]]); }
    if (G.sceneName !== 'world') return hint.apply(this, arguments);
    G.sfx('talk'); if (all()) return say([[D, W.goal()]]);
    const i = level++ % 3;
    say([[D, '<span class="muted">Hint ' + (i + 1) + ' of 3</span><br>' + ['Some places are open. Some are finished.', 'A gold circle means finished. A red circle means open.', 'Click a place with a red circle.'][i]]]);
  };
  // Canton used to open after the Congo. One message for a save from that time; no work is lost.
  const mapIn = W.onEnter;
  W.onEnter = function () {
    if (mapIn) mapIn.apply(this, arguments);
    if (done('congo') && !S.choices.congo && !all() && !f('cantonTold')) { set('cantonTold'); setTimeout(() => G.toast('Canton has a new story now. Finish all six places to open it.', 6500), 900); }
  };
})();
