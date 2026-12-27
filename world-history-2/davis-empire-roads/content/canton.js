/* Davis Unit 4 · the finale: Canton 1839, the opium pits at Humen, the war, Canton 1842, and the student's own answer
   (2026-12-27, from the script Gabriel approved the same day: "Build Canton into finale").
   It opens when all six places are finished. It is not one of G.PLACES: it has no storyteller, no stars, no pests and no hearts to lose.
   Mr. Reed, a friendly opium trader, gives six excuses. For each one the student opens the jar and picks the plant from the place
   that proved it wrong. Nobody in Canton knows the other stories (most have not happened yet): only the student sees the memory card.
   Lin Zexu is a real person. He never speaks here; his words come only from his real letter.
   Saved flags: canMet, canEx (0 to 6), canLetter, canPaid, canHo, canSalt, canLime, canGate, can42, canAuntie42, canTreaty, canPikeLast,
   canRow, canDone, canClass, canAnswer. Spanish and Dari: content/story-locales.js. Travel lines, classroom, journal: content/story.js.
   The pictures are stand-ins put together from pictures of this game (tools/canton-art). A new picture with the same name replaces one. */
(function () {
  const G = window.G, S = G.S, ORDER = G.CS_PLANTS, T = 40;
  const f = k => !!S.f[k], set = (k, v = 1) => { S.f[k] = v; G.save(); };
  const D = 'Davis', AU = 'Auntie Leung', LAN = 'Lan', REED = 'Mr. Reed', PUN = 'Mr. Pun', HO = 'Ho', MS = 'Ms. Coughlin';
  const say = (lines, done) => G.say(lines.map(([who, text]) => ({ who, text })), done);
  const refresh = () => { const d = G.scene && G.scene.def; if (d && d.goal) G.setGoal(d.goal()); };
  const all = () => ORDER.every(p => f(G.PLACES[p].done));
  G.FINALE = { name: 'Canton', node: 'canton', scenes: ['canton', 'humen'], done: 'canDone' };

  /* ---------- pictures: loaded when the finale opens ---------- */
  Object.assign(G.ASSET_BOUNDS = G.ASSET_BOUNDS || {}, {"spr-leung.png":{"width":192,"height":208,"trim":{"x":30,"y":12,"w":132,"h":196}},"spr-lan.png":{"width":192,"height":204,"trim":{"x":26,"y":12,"w":116,"h":192}},"spr-reed.png":{"width":192,"height":208,"trim":{"x":56,"y":0,"w":79,"h":207}},"spr-pun.png":{"width":192,"height":208,"trim":{"x":60,"y":8,"w":73,"h":196}},"spr-leung-side.png":{"width":341,"height":546,"trim":{"x":10,"y":7,"w":252,"h":539}},"spr-lan-side.png":{"width":341,"height":546,"trim":{"x":87,"y":7,"w":203,"h":539}},"spr-ho-side.png":{"width":341,"height":512,"trim":{"x":81,"y":1,"w":165,"h":511}},"spr-salt.png":{"width":324,"height":138,"trim":{"x":1,"y":1,"w":322,"h":137}},"spr-lime.png":{"width":324,"height":138,"trim":{"x":1,"y":1,"w":322,"h":137}},"item-button.png":{"width":192,"height":192,"trim":{"x":27,"y":27,"w":138,"h":160}}});
  const PICS = {"spr-leung.png":"assets/play/spr-leung.png","spr-lan.png":"assets/play/spr-lan.png","spr-reed.png":"assets/play/spr-reed.png","spr-pun.png":"assets/play/spr-pun.png","spr-leung-side.png":"assets/play/spr-leung-side.png","spr-lan-side.png":"assets/play/spr-lan-side.png","spr-ho-side.png":"assets/play/spr-ho-side.png","spr-salt.png":"assets/play/spr-salt.png","spr-lime.png":"assets/play/spr-lime.png","item-button.png":"assets/play/item-button.png","map-canton.png":"assets/play/map-canton.webp","map-canton-evening.png":"assets/play/map-canton-evening.webp","humen-1.png":"assets/play/humen-1.webp","humen-2.png":"assets/play/humen-2.webp","face-leung.png":"assets/play/face-leung.webp","face-lan.png":"assets/play/face-lan.webp","face-reed.png":"assets/play/face-reed.webp","face-pun.png":"assets/play/face-pun.webp","face-ho.png":"assets/play/face-ho.webp","cs-arrive-canton-1.png":"assets/play/cs-arrive-canton-1.webp","cs-war-letter.png":"assets/play/cs-war-letter.webp","cs-war-ships.png":"assets/play/cs-war-ships.webp","cs-war-rain.png":"assets/play/cs-war-rain.webp","cs-canton-1842.png":"assets/play/cs-canton-1842.webp","cs-finale-hoodie.png":"assets/play/cs-finale-hoodie.webp"};
  Object.assign(G.PLAY_ASSETS = G.PLAY_ASSETS || {}, PICS);
  Object.assign(G.FACES, { [AU]: 'face-leung.png', [LAN]: 'face-lan.png', [REED]: 'face-reed.png', [PUN]: 'face-pun.png', [HO]: 'face-ho.png' });
  let loaded = false;
  function load() {
    if (loaded || G.phone) return; loaded = true; // the phone loads every picture when it is first drawn
    Object.keys(PICS).filter(n => !G.imgs[n]).forEach(n => { const im = new Image(); im.slot = n; im.onload = () => { G.imgs[n] = im; }; im.src = PICS[n]; });
  }
  if (all()) load();
  ['hub', 'world'].forEach(id => { const enter = G.scenes[id].enter; G.scenes[id].enter = function () { if (all()) load(); return enter.apply(this, arguments); }; });
  G.ITEMS.button = { name: 'Button from Lan’s coat', icon: '🔴', img: 'item-button.png', word: 'Cost', def: 'what you lose or pay to get something. It can be money, health or family.',
    look: 'A red button from Lan’s winter coat. It is all they have left of it.' };

  /* ---------- the world map ---------- */
  Object.defineProperties(Object.assign(G.WORLD.nodes.canton, { open: all, done: () => f('canDone'), enter: () => G.go('canton') }), {
    lockText: { configurable: true, enumerable: true, get: () => 'Finish all six places to open Canton. ' + G.storyCount() + ' of 6 finished.' }
  });

  /* ---------- the jar: six plants, one for each place ---------- */
  const PLANT = { manchester: 'Cotton · Manchester', delhi: 'Marigold · Delhi', tea: 'Tea bush · Tea Hills', goldcoast: 'Cocoa · Gold Coast', congo: 'Rubber vine · Congo', berlin: 'Linden · Berlin' };
  // plant: the right one · clues: after a first and a second wrong plant · near: a kinder answer for a good idea
  const EXCUSES = [
    { plant: 'delhi', q: 'Cheap is good for everyone.',
      before: [[REED, 'Look at this cloth. It comes from the mills in England.'], [REED, 'It is very cheap. <i>Cheap is good for everyone.</i>']],
      clues: ['Not that one. Where did cheap cloth take away somebody’s work?', 'I remember a loom. It was quiet. Whose loom was it?'],
      near: { manchester: 'Good idea. The cloth came from there. But where did weavers lose their work?' },
      after: [[D, 'Who made cloth before yours came? Do they still have work?'], [REED, 'I do not know. I never asked.']] },
    { plant: 'manchester', q: 'He is small, and he costs very little.',
      before: [[REED, 'A boy carries my boxes. He is nine years old.'], [REED, '<i>He is small, and he costs very little.</i> His family needs the money.']],
      clues: ['Not that one. Where did children work all day for a few coins?', 'I remember a girl in a loud mill. Her name was Annie.'],
      near: { tea: 'Good idea. The pay was low there, too. But look for a working child.' },
      after: [[D, 'You get rich from his work. What does he get?'], [REED, 'He gets a little rice. That is normal.'], [D, 'Normal for you, or for him?']] },
    { plant: 'congo', q: 'I only write the numbers.',
      before: [[REED, 'This is my book. Forty chests of opium. Sixty chests. Good numbers.'], [REED, 'What happens to the people later? <i>I only write the numbers.</i>']],
      clues: ['Not that one. Where did a book of numbers hide people who were hurt?', 'I copied a page on a boat. Every line was a village.'],
      near: { tea: 'Good idea. The tea catalog had numbers, too. But where were villages forced to work?' },
      after: [[D, 'Where are the people in your book?'], [REED, 'They are not in it.'], [D, 'Auntie Leung is not in it. Ten trips.'], [REED, 'Here. One silver coin for the boat woman. Now please go.']] },
    { plant: 'tea', q: 'The farmers there get paid.',
      before: [[REED, 'Opium comes from a flower. It grows in India.'], [REED, 'It is only a crop. <i>The farmers there get paid.</i>']],
      clues: ['Not that one. Where did workers grow a crop for a company far away?', 'I remember green hills, and a big basket on Mira’s back.'],
      near: Object.fromEntries(['manchester', 'goldcoast', 'congo'].map(p => [p, 'Good idea. That is a crop to sell, too. But where did pickers get low pay on green hills?'])),
      after: [[D, 'How much do the farmers get? Who gets the rest?'], [REED, 'The farmers get a little. The company gets the rest.']] },
    { plant: 'berlin', q: 'Every family is proud.',
      before: [[REED, 'Britain won! There are flags and songs.'], [REED, 'War makes a country strong. <i>Every family is proud.</i>']],
      clues: ['Not that one. Where did I see a flag in every window?', 'I remember a new country, three wars, and Frau Lindner.'],
      near: { goldcoast: 'Good idea. There was a war there, too. But where did people cheer for a new country?' },
      after: [[D, 'Are the families of the dead soldiers proud, too?'], [REED, 'I do not know. Nobody sings about them.']] },
    { plant: 'goldcoast', q: 'When people lose a war, they obey.',
      before: [[REED, 'China lost. So now it is finished.'], [REED, '<i>When people lose a war, they obey.</i>']],
      clues: ['Not that one. Where did people lose, but hide something important?', 'I remember a golden stool. The British never got it.'],
      near: Object.fromEntries(['delhi', 'congo'].map(p => [p, 'Good idea. People fought back there, too. But where did they hide a golden stool?'])),
      after: [[D, 'Do people really stop, Mr. Reed? Are the villages quiet now?'], [REED, 'No. They are still angry. They remember.']] }
  ];
  G.CANTON_EXCUSES = EXCUSES;
  const style = document.createElement('style');
  style.textContent = `.jarcard .excuse{font-size:1.15em;font-style:italic;margin:4px 0 10px}.jarplants{display:grid;grid-template-columns:repeat(${G.phone ? 2 : 3},1fr);gap:10px;margin:10px 0;padding:12px;border:3px solid #b9d8c4;border-radius:${G.phone ? 26 : 60}px;background:linear-gradient(#f2fff4,#cfe9c8)}
    .jarplants button{font:inherit;color:#2b2116;background:#fffbe9;border:2px solid #7c9a62;border-radius:14px;padding:6px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:84px;transition:opacity .3s,filter .3s}
    .jarplants button:hover,.jarplants button:focus-visible{border-color:#e0662a;outline:3px solid #ffd94a}.jarplants img{height:62px;object-fit:contain}.jarplants button:disabled{opacity:.35;filter:grayscale(1) brightness(.6);cursor:default}
    .jarplants.dark{background:linear-gradient(#59655c,#2f3a33)}.jarplants.dark button{opacity:.5;filter:grayscale(1) brightness(.45)}.jarclue{min-height:2.6em;margin:6px 0;font-weight:600}.panelnote{font-size:.95em;opacity:.85}.memory .payrow{animation:none!important}.memory{max-width:520px;margin:0 auto}.memory .own{margin-top:8px}`;
  document.head.appendChild(style);
  const plantPic = p => (G.url && G.url('terr-plant-' + p + '.png')) || (G.PLAY_ASSETS || {})['terr-plant-' + p + '.png'] || 'assets/play/terr-plant-' + p + '.png';
  const jarHtml = (excuse, dark) => `<div class="jarcard"><h2>🫙 The jar</h2><p class="excuse">“${excuse}”</p>${dark ? '' : '<p>Which place taught you that this is not true?</p>'}
    <div class="jarplants${dark ? ' dark' : ''}">${ORDER.map(p => `<button type="button" data-plant="${p}"${dark ? ' disabled' : ''}><img src="${plantPic(p)}" alt=""><span>${PLANT[p]}</span></button>`).join('')}</div>
    <p class="jarclue" role="status"></p></div>`;
  // Escape or "Back" closes the jar. Mr. Reed says his excuse again when Davis talks to him.
  G.jar = function (i, done) {
    const E = EXCUSES[i]; let wrong = 0;
    G.panel(jarHtml(E.q), [{ text: 'Back', alt: true }]);
    const box = G.$('panel').querySelector('.jarplants'), clue = G.$('panel').querySelector('.jarclue'), buttons = [...box.children];
    buttons.forEach(b => b.onclick = e => {
      e.stopPropagation(); const p = b.dataset.plant; S.canTry = S.canTry || {};
      if (p !== E.plant) {
        S.canTry[i] = 1; G.save(); wrong++; b.disabled = true;
        clue.textContent = G.tr('Davis:') + ' ' + G.tr(E.near[p] || E.clues[Math.min(wrong, 2) - 1]);
        // after two wrong plants only two stay bright
        if (wrong === 2) { const left = buttons.filter(x => !x.disabled && x.dataset.plant !== E.plant); left.slice(1).forEach(x => { x.disabled = true; }); }
        return;
      }
      const quiet = p === 'congo'; if (!quiet) G.sfx('glass'); // no sound for the Congo
      G.closePanel(); done();
    });
  };
  const jarRule = then => G.panel(`<h2>🫙 The jar</h2><p>An <b>excuse</b> is a reason people give when they do something wrong.</p><p>Mr. Reed will give you an excuse. Which place taught you that it is not true? Pick the plant from that place.</p>`, [{ text: 'Open the jar', fn: then }]);
  function memory(p, then) {
    G.panel(`<h2>${PLANT[p]}</h2><p class="panelnote">Only you and Davis can see this.</p><div class="memory">${G.payRow(p)}<p class="own"><b>Davis remembers:</b> ${G.memoryOf(p)}</p></div>`, [{ text: 'Go on', fn: then }]);
  }
  function excuse(i, then) {
    const E = EXCUSES[i];
    say(E.before, () => G.jar(i, () => memory(E.plant, () => say(E.after, () => {
      S.f.canEx = i + 1; const tries = S.canTry || {};
      S.checks = S.checks || {}; S.checks.canton = { title: 'Canton: the six excuses', firstTry: i + 1 - Object.keys(tries).filter(k => +k <= i).length, total: 6 };
      G.save(); then();
    }))));
  }
  const excuses = (to, then) => { const i = S.f.canEx || 0; if (i >= to) return then(); excuse(i, () => excuses(to, then)); };

  /* a question with one right answer: a wrong one gets a kind reply, and then the question comes back */
  function ask(who, text, list, then) {
    G.choose(who, text, list.map(([answer, reply, ok]) => ({ text: answer, fn: () => { G.sfx(ok ? 'right' : 'glass'); const go = ok ? then : () => ask(who, text, list, then); if (reply) say([[who, reply]], go); else go(); } })));
  }

  /* ---------- the people of Canton ---------- */
  const FIRST = [[D, 'I should talk to Auntie Leung first.']];
  function auntie() {
    if (f('can42')) return auntie42();
    if (!f('canMet')) return say([
      [AU, 'You carry a garden in a jar. Sit down. You look tired.'], [D, 'Thank you. Do you live on this boat?'],
      [AU, 'Yes, with my granddaughter Lan. We row people across the river.'], [AU, 'We had a big boat before. My son Wing sold it.'], [D, 'Why did he sell it?'],
      [AU, 'To buy <b>opium</b>. It is a strong drug. He could not stop.'], [AU, 'He sold the boat. Then he sold Lan’s winter coat.'], [D, 'Where is he now?'],
      [AU, 'In a house for people who are sick from opium.'], [AU, 'Commissioner Lin works for the emperor. He took the traders’ opium.'],
      [AU, 'Now he is destroying it at Humen, down the river. I want to see it.'], [AU, 'But I need money for rice first. Mr. Reed did not pay me.'], [D, 'I will ask him.']
    ], () => { set('canMet'); refresh(); });
    if (!f('canPaid')) return say([[AU, 'Mr. Reed is at the trading houses. He owes me for ten trips.']]);
    if (!f('canLetter')) return say([[AU, 'Thank you! Now see Mr. Pun at the gate. He has news about Lin.']]);
    if (f('canRowed')) return say([[AU, 'We will row all night. Bring your garden.']], () => G.go('humen'));
    say([[AU, 'He paid! What did you say to him?'], [D, 'I asked him some questions.'], [AU, 'Good. Lan, untie the boat. We are going to Humen.'], [D, 'Is it far?'], [AU, 'We will row all night. Bring your garden.']],
      () => { set('canRowed'); G.go('humen', 'fresh'); });
  }
  function lan() {
    if (f('canDone')) return say([[LAN, 'Goodbye, Davis! Next time, I will row you home!']]);
    if (f('can42')) return say([[LAN, 'I can row this boat alone. Grandma says I am too fast.']]);
    say([[LAN, 'I can row this boat alone. Grandma says I am too fast.'], [D, 'Are you cold on the river in winter?'], [LAN, 'Yes. But I row, and then I am warm.']]);
  }
  function reed() {
    if (!f('canMet') || f('can42') && !f('canAuntie42')) return say(FIRST);
    if (f('can42')) return reed42();
    if (f('canPaid')) return say([[REED, 'Did I forget? I am a busy man. I buy tea. I sell cloth.']]);
    const go = () => excuses(3, () => { set('canPaid'); refresh(); });
    if (f('canReed')) return go();
    say([[REED, 'You speak like an American! I am Mr. Reed, from Boston.'], [D, 'Auntie Leung rowed you ten times. You did not pay her.'], [REED, 'Did I forget? I am a busy man. I buy tea. I sell cloth.'], [D, 'And opium?'],
      [REED, 'Yes, until March. Then Lin took it all.'], [D, 'Opium is against the law here.'], [REED, 'At home, people drink wine. I think it is the same.'], [D, 'Her son sold their boat to buy it.'], [REED, 'That is sad. But I am not a bad man. Let me explain.']],
      () => { set('canReed'); jarRule(go); });
  }
  const LETTER = `<h2>📜 From Lin Zexu’s letter to Queen Victoria, 1839</h2><p class="panelnote">(in easy words)</p><p>Our tea and silk are good for your people. Why do your traders send us poison? You do not let people hurt your country. Do not let them hurt other countries.</p>
    <p>His own words, put into English: “Let us ask, where is your conscience?”</p><p><b>Conscience:</b> the voice inside you that tells you what is right and wrong.</p>`;
  function pun() {
    if (f('can42')) return pun42();
    if (!f('canMet')) return say(FIRST);
    if (f('canLetter')) return say([[PUN, 'We will give copies to ship captains. We hope one will arrive.']]);
    const card = () => { set('canPun'); G.panel(LETTER, [{ text: 'Go on', fn: () => ask(PUN, 'What does he want from the queen?', [
      ['He wants her to stop the opium.', 'Yes. He thinks she can stop it.', true],
      ['He wants her to buy more tea.', 'No, she has a lot of tea. Look at the word “poison.”'],
      ['He wants her to send soldiers.', 'No! He does not want a war. Look at the word “poison.”']],
      () => { set('canLetter'); say([[D, 'Will she read it?'], [PUN, 'I do not know. England is months away.']], refresh); }) }]); };
    if (f('canPun')) return card();
    say([[PUN, 'Careful, please! The ink is wet. I am copying a letter.'], [D, 'Who is it for?'], [PUN, 'The queen of England. It is from Commissioner Lin Zexu. He is still working on it.'],
      [PUN, 'We will give copies to ship captains. We hope one will arrive.'], [PUN, 'Here. I will tell you what it says in easy words.']], card);
  }

  /* ---------- 1842 ---------- */
  function auntie42() {
    if (!f('canAuntie42')) return say([
      [AU, 'It is you! You still have your garden.'], [D, 'Auntie Leung! Are you all right?'], [AU, 'I am here. My brother was a soldier in a river fort. He died there.'], [D, 'I am so sorry. And Wing?'],
      [AU, 'He stopped the opium. It was slow and very hard.'], [AU, 'Then he went to help the villages fight. He came home. He rows with us now.'], [D, 'And the war?'], [AU, 'It is over. Mr. Pun has the paper. Ask him what we lost.']],
      () => { set('canAuntie42'); refresh(); });
    if (!f('canTreaty')) return say([[AU, 'It is over. Mr. Pun has the paper. Ask him what we lost.']]);
    if (!f('canPikeLast')) return say([[AU, 'Mr. Reed is back at the trading houses. Ask him who won.']]);
    if (f('canDone')) return say([[AU, 'Take care of Lan’s button. And write our names.']]);
    const row = () => {
      const Q = [['Who got rich?', [['Opium traders.', '', true], ['Boat families.', 'Us? Look at my boat! Try again.'], ['Commissioner Lin.', 'No. He destroyed the opium. He did not sell it.']]],
        ['Who paid?', [['Mr. Reed.', 'He paid me one coin. Who lost much more?'], ['Chinese families, and China: silver and Hong Kong.', '', true], ['The queen.', 'No. Her country got the silver. Try again.']]],
        ['How did they fight back?', [['They did nothing.', 'No! Ask my son. Try again.'], ['They sold more opium.', 'No, that hurt us. Think about Humen.'], ['Lin Zexu destroyed the opium, and villagers fought.', '', true]]]];
      const i = S.f.canQ || 0; if (i < 3) return ask(AU, Q[i][0], Q[i][1], () => { set('canQ', i + 1); row(); });
      set('canRow'); button();
    };
    const button = () => say([[AU, 'Take this button. It is from Lan’s coat. It is all we have left of it.'], [D, 'I will not lose it.'], [LAN, 'Goodbye, Davis! Next time, I will row you home!']], () => {
      set('canDone'); G.give('button'); refresh(); goHome();
    });
    if (f('canRow')) return button();
    if (f('canBook')) return row();
    say([[AU, 'What do you write in that book?'], [D, 'A question. Who pays for an empire?'], [AU, 'Not the people who get rich. Write that down.'], [D, 'Can I write about you?'], [AU, 'Yes. Write our names. Leung, Wing and Lan.']], () => { set('canBook'); row(); });
  }
  // when the button is his and every card is closed, the glass takes him back to class
  function goHome() { setTimeout(function wait() { if (G.sceneName !== 'canton' || f('canClass')) return; if (G.busy() || G.talking()) return setTimeout(wait, 300); G.go('hub', 'terr'); }, 1500); }
  function pun42() {
    if (!f('canAuntie42')) return say(FIRST);
    if (f('canTreaty')) return say([[PUN, 'The emperor blamed him. He sent him far away, to the west.']]);
    const card = () => { set('canPaper'); G.panel(`<h2>📜 The Treaty of Nanjing, August 1842</h2><ol class="treaty"><li>Britain takes Hong Kong Island.</li><li>Five ports must open to British traders. Canton is one.</li><li>China must pay 21 million silver dollars.</li><li>Six million of that is for the opium that Lin destroyed.</li><li>The treaty does not stop the opium trade.</li></ol>`,
      [{ text: 'Go on', fn: () => ask(PUN, 'So who paid for the opium in the end?', [
        ['The traders.', 'No. The traders will get money back. Read the fourth line again.'],
        ['China.', 'Yes. It hurt our families. Then we had to pay for it.', true],
        ['The queen.', 'No. Britain got the money. Read the fourth line again.']],
        () => say([[D, 'What happened to Commissioner Lin?'], [PUN, 'The emperor blamed him. He sent him far away, to the west.']], () => { set('canTreaty'); refresh(); })) }]); };
    if (f('canPaper')) return card();
    say([[PUN, 'This is the <b>treaty</b>. A treaty is an agreement between countries.'], [D, 'Did China agree?'], [PUN, 'British warships were near the city of Nanjing. So China signed.']], card);
  }
  function reed42() {
    if (!f('canTreaty')) return say([[D, 'I should ask Mr. Pun about the treaty first.']]);
    const last = () => say([[REED, 'Listen, boy. If I stop, another man will sell it.']], () => G.panel(jarHtml('If I stop, another man will sell it.', true), [{ text: 'Close the jar', fn: () =>
      say([[D, 'The jar has no answer. This one is for me.'], [D, 'Maybe. But then it will not be you.'], ['Narrator', 'Mr. Reed says nothing. He picks up his book and goes inside.']], () => { set('canPikeLast'); hideReed(); refresh(); }) }]));
    const go = () => excuses(6, last);
    if (f('canReed42')) return go();
    say([[REED, 'The boy with the jar! Business is good. Soon more ports will open.'], [D, 'People here lost their families, Mr. Reed.'], [REED, 'I did not fight. And it is not so bad. Listen.']], () => { set('canReed42'); go(); });
  }
  const hideReed = () => { G.scenes.canton.def.npcs.find(n => n.id === 'reed').hidden = f('canPikeLast'); };

  /* ---------- the riverfront ---------- */
  const home = () => { S.node = 'canton'; G.save(); if (f('canDone') && !f('canAnswer')) return G.go('hub', 'terr'); G.go('world'); };
  const step = () => !f('can42') ? !f('canMet') ? 'auntie' : !f('canPaid') ? 'reed' : !f('canLetter') ? 'pun' : 'auntie'
    : !f('canAuntie42') ? 'auntie' : !f('canTreaty') ? 'pun' : !f('canPikeLast') ? 'reed' : !f('canDone') ? 'auntie' : 'home';
  const GOAL = { auntie: 'Talk to Auntie Leung at the river steps.', reed: 'Talk to Mr. Reed at the trading houses.', pun: 'Talk to Mr. Pun at the gate.', home: 'Canton is finished. Go home to class.' };
  const goal = () => f('canPaid') && f('canLetter') && !f('can42') ? 'Go to Humen with Auntie Leung.' : f('canAnswer') && step() === 'home' ? 'Canton is finished. Leave by the left side.' : GOAL[step()];
  const trunk = (x, y) => ({ x: x * 1.25 - 14, y: y * 1.25 - 12, w: 28, h: 16 }); // tree trunks, in pixels of the picture
  G.scenes.canton = G.makeTopdown({
    id: 'canton', get name() { return f('can42') ? 'Canton, China · 1842' : 'Canton, China · 1839'; }, art: 'map-canton.png', eveningArt: 'map-canton-evening.png', eveningWhen: () => f('can42'), song: 'realm3', charH: 78, w: 1920, h: 1280, goal,
    rects: [
      { t: 'c', x: 0, y: 12, w: 48, h: 14 }, { t: 't', x: 0, y: 0, w: 48, h: 4 },
      { t: 'b', x: 0, y: 4, w: 48, h: 8, label: 'Trading houses', look: 'Foreign traders must live and work in these houses, next to the river.' },
      { t: 'b', x: 1, y: 14, w: 12, h: 6, label: 'City gate', look: 'The city is behind this gate. Foreign traders may not go in.' },
      { t: 's', x: 15, y: 15, w: 5, h: 3, label: 'Fruit stall', look: 'Oranges and apples. My stomach is making noise.' }, { t: 's', x: 35, y: 15, w: 6, h: 3 }, { t: 'x', x: 20, y: 17, w: 4, h: 2, label: 'Tea boxes', look: 'Boxes of tea. They are going to a ship.' }, { t: 'x', x: 24, y: 16, w: 3, h: 2 },
      { t: 'b', x: 40, y: 17, w: 8, h: 5 }, { t: 'x', x: 32, y: 23, w: 3, h: 2 }, { t: 'x', x: 35, y: 23, w: 4, h: 2 }, { t: 'x', x: 15, y: 23, w: 3, h: 2 },
      { t: 'w', x: 0, y: 26, w: 23, h: 6, label: 'Boats', look: 'Families live on these boats. I can smell rice and fish.' }, { t: 'w', x: 25, y: 26, w: 23, h: 6, label: 'Boats', look: 'Families live on these boats. I can smell rice and fish.' }, { t: 'w', x: 23, y: 27, w: 2, h: 5 }],
    boxes: [trunk(1061, 596), trunk(96, 794), trunk(1504, 834)],
    spawns: { start: [700, 960, 'right'], river: [860, 960, 'right'] },
    zones: [{ x: 0, y: 12, w: 1, h: 14, fn: home }],
    npcs: [
      { id: 'auntie', name: AU, x: 23.5, y: 24.6, reach: 78, spr: 'spr-leung.png', pal: { skin: '#e0b088', hair: '#9a948c', top: '#3f6488', bottom: '#2f4c6a' }, mark: () => step() === 'auntie', look: 'She lives on the river. She has a wide straw hat.', talk: auntie },
      { id: 'lan', name: LAN, kid: true, x: 27, y: 24.4, reach: 66, spr: 'spr-lan.png', pal: { skin: '#e8b48c', hair: '#1c120a', top: '#5f9a90', bottom: '#3c4a72' }, look: 'She is about ten. She is pulling a long rope.', talk: lan },
      { id: 'reed', name: REED, x: 25, y: 13.2, reach: 70, spr: 'spr-reed.png', pal: { skin: '#f0c8a8', hair: '#6a4a2a', top: '#3a5038', bottom: '#8a7658' }, mark: () => step() === 'reed', look: 'A trader with a black hat. He holds his book very close.', talk: reed },
      { id: 'pun', name: PUN, x: 6.9, y: 20.3, reach: 70, spr: 'spr-pun.png', pal: { skin: '#e8b890', hair: '#1c120a', top: '#3a4a78', bottom: '#2a3658' }, mark: () => step() === 'pun', look: 'A man with ink on his fingers. He writes very carefully.', talk: pun }],
    onEnter() {
      load(); S.node = 'canton'; hideReed();
      if (!f('can42') && f('canGate') && f('canSad')) return war();
      if (!f('seenCanton')) { set('seenCanton'); return say([[D, 'The jar came with me. All six plants are in it.'], [D, 'But this is 1839. My six places all come later.'], [D, 'Nobody here knows Annie or Sushila. I can’t tell their stories.'], [D, 'But I can ask the questions I learned from them.']]); }
      if (f('canDone') && !f('canAnswer')) goHome();
    }
  });

  /* ---------- the pits at Humen ---------- */
  const actor = (file, x, h) => c => G.sprite(c, file, x, 500, h * .62, h, k => G.sidePerson(k, { skin: '#d8a880', hair: '#1c120a', top: '#6a7488', bottom: '#b8a888' }, h, 0, {}));
  const HO_FIRST = [[D, 'I should talk to Ho first.']];
  let boil = 0, drain = 0;
  const HU = () => G.scenes.humen.def.hotspots;
  function ho() {
    if (f('canGate')) return sad();
    if (f('canLime')) return gate();
    if (f('canHo')) return say([[HO, f('canSalt') ? 'Now the lime. Stay behind the rope. I will pour.' : 'First salt. Then opium. Then lime. Lime is a white powder. It gets very hot.']]);
    say([[HO, 'You with the jar! Do you want to help or just look?'], [D, 'I want to help.'], [HO, 'We have more than 20,000 boxes of opium. It takes 23 days.'], [D, 'Why don’t you burn it?'], [HO, 'Then people can dig up the pieces and sell them. This way, nothing is left.'],
      [HO, 'First salt. Then opium. Then lime. Lime is a white powder. It gets very hot.'], [HO, 'Bring me the baskets. Stay behind the rope. I will pour.']], () => { set('canHo'); refresh(); });
  }
  function salt() {
    if (!f('canHo')) return say(HO_FIRST);
    if (f('canSalt')) return say([[D, 'This basket is empty now.']]);
    G.sfx('step'); set('canSalt'); say([[HO, 'Good. Salt water first. Now the opium goes in.']], refresh);
  }
  function lime() {
    if (!f('canHo')) return say(HO_FIRST);
    if (!f('canSalt')) return say([[HO, 'Not yet. Salt goes first. Keep the lime in the basket.']]);
    if (f('canLime')) return say([[D, 'This basket is empty now.']]);
    set('canLime'); boil = G.t; say([[HO, 'Stand back! Look, it is boiling. Now the opium is breaking up.']], () => { refresh(); gate(); });
  }
  function gate() {
    if (!f('canLime')) return say(f('canHo') ? [[HO, 'Not yet. First salt. Then opium. Then lime.']] : HO_FIRST);
    if (f('canGate')) return sad();
    ask(HO, 'Now we open the gate, and the sea takes it away. When do we open it?', [
      ['When the sea is coming in.', 'No, then the water comes back to us. Think again.'],
      ['When the sea is going out.', 'Yes! Open it!', true]], () => { set('canGate'); drain = G.t; refresh(); G.song(null); setTimeout(sad, navigator.webdriver ? 100 : 2600); });
  }
  function sad() { // the water runs out. It is quiet, with no victory music.
    if (G.sceneName !== 'humen' || G.busy() || G.talking()) return;
    if (f('can42')) return say([[D, 'The pits are empty now.']]);
    G.song(null);
    say([[LAN, 'Is that our boat, Grandma?'], [AU, 'Yes. That is our boat, and your coat. Nobody will sell it now.'], [D, '(thinking) Mira told me what comes next. A war. I want to warn them.'], [D, '(thinking) But I am one kid with a jar. I cannot stop a war.'],
      [AU, 'You look sad. What is wrong?'], [D, 'Nothing. Please stay safe, Auntie.']], () => { set('canSad'); war(); });
  }
  const steam = (c, x, y, w, n, a) => { for (let i = 0; i < n; i++) { const q = (G.t * .35 + i / n) % 1, px = x + (i * 97 % w) + Math.sin(G.t + i) * 6; c.globalAlpha = a * (1 - q); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, y - q * 90, 10 + q * 22, 0, 7); c.fill(); } c.globalAlpha = 1; };
  const humenGoal = () => !f('canHo') ? 'Talk to Ho.' : !f('canSalt') ? 'Bring Ho the salt.' : !f('canLime') ? 'Bring Ho the lime.' : !f('canGate') ? 'Open the gate at the right time.' : 'Talk to Auntie Leung.';
  G.scenes.humen = G.makeSide({
    id: 'humen', name: 'The opium pits at Humen · June 1839', panels: ['humen-1.png', 'humen-2.png'], panelW: 810, groundY: 500, davisH: 190, startX: 380, minX: 60, maxX: 1560, song: 'realm3',
    goal: humenGoal, lookAround: 'Three big pits, next to the sea. There are hundreds of workers.', paint(c, i, x0) { c.fillStyle = '#9cc4e0'; c.fillRect(x0, 0, 810, 300); c.fillStyle = '#9a6a42'; c.fillRect(x0, 300, 810, 240); },
    noUse: () => 'That item does not help here. Your item is still in your satchel.',
    hotspots: [
      { id: 'exit', name: 'Back to Canton', x: 0, y: 140, w: 70, h: 380, at: 64, act: () => G.go('canton', 'river'), look: 'Our boat is here.' },
      { id: 'lin', name: 'Commissioner Lin', x: 138, y: 20, w: 100, h: 200, at: 250, act: () => say([[D, 'That is Commissioner Lin. He is real. He watches the work all day. I know his words from the letter.']]) },
      { id: 'pit', name: 'Opium pit', x: 380, y: 280, w: 330, h: 140, at: 560, look: 'Three big pits, next to the sea. There are hundreds of workers.',
        draw(c) { if (f('canLime') && !f('canGate')) steam(c, 400, 400, 320, 16, .55); else if (f('canSalt') && !f('canGate')) steam(c, 430, 400, 260, 5, .25); } },
      { id: 'gate', name: 'Water gate', x: 1100, y: 240, w: 265, h: 180, at: 1090, look: 'A wooden gate between the pits and the sea.', act: gate,
        draw(c) {
          const up = f('canGate') ? drain ? Math.min(1, (G.t - drain) / 2) : 1 : 0, top = 262 - up * 60; // the doors go up, and the water runs out
          c.save(); c.beginPath(); c.rect(1126, 262, 203, 163); c.clip();
          for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#7d5432' : '#8d6039'; c.fillRect(1126 + i * 29, top - up * 90, 28, 163); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(1152 + i * 29, top - up * 90, 3, 163); }
          c.fillStyle = '#5a3a20'; c.fillRect(1126, top + 24 - up * 90, 203, 12); c.fillRect(1126, top + 120 - up * 90, 203, 12);
          if (up) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 1130 + (i * 41 + G.t * 90) % 200, y = 372 + i * 6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 5, x + 32, y); c.stroke(); } }
          c.restore(); } },
      { id: 'auntie', name: AU, x: 165, y: 270, w: 80, h: 230, at: 270, draw: actor('spr-leung-side.png', 205, 196), act: () => f('canGate') ? sad() : say([[AU, 'That is the opium. All those boxes.']]), look: 'She is holding the rope of the boat.' },
      { id: 'lan', name: LAN, x: 290, y: 310, w: 66, h: 190, at: 350, draw: c => G.sprite(c, 'spr-lan-side.png', 322, 502, 92, 156, k => G.sidePerson(k, { skin: '#d8a880', hair: '#1c120a', top: '#5f9a90', bottom: '#5f9a90' }, 156, 0, {})), act: lan, look: 'She is about ten. She is looking for something in the boxes.' },
      { id: 'salt', name: 'Salt', x: 590, y: 415, w: 120, h: 90, at: 580, look: 'A basket of salt.', act: salt, draw(c) { basket(c, 'spr-salt.png', 650, f('canSalt')); } },
      { id: 'lime', name: 'Lime', x: 990, y: 415, w: 120, h: 90, at: 980, look: 'A basket of white powder. It gets very hot.', act: lime, draw(c) { basket(c, 'spr-lime.png', 1050, f('canLime')); } },
      { id: 'ho', name: HO, x: 800, y: 270, w: 85, h: 230, at: 770, draw: actor('spr-ho-side.png', 845, 190), act: ho, look: 'A worker. His hands are white from the salt.' }],
    onEnter() {
      load();
      if (f('canGate') && !f('can42')) return f('canSad') ? war() : setTimeout(sad, 400);
      if (!f('seenHumen')) { set('seenHumen'); say([[D, 'Three big pits, next to the sea. There are hundreds of workers.'], [AU, 'That is the opium. All those boxes.']]); }
    }
  });
  function basket(c, file, x, empty) {
    c.save(); G.sprite(c, file, x, 506, 116, 50, k => { k.fillStyle = '#b88a4a'; k.fillRect(-50, -40, 100, 40); });
    if (empty) { c.fillStyle = '#6a4826'; c.beginPath(); c.ellipse(x, 472, 45, 10, 0, 0, 7); c.fill(); }
    c.restore();
  }

  /* ---------- cut-scenes: arriving, the war, going home, the last three pictures ---------- */
  const CS = G.CUTSCENES;
  CS['arrive-canton'] = { title: 'Arriving: Canton', shots: [
    { img: 'cs-arrive-canton-1.png', cap: 'The water became a wide river, full of small boats.', pan: 'in' },
    { img: 'cs-travel.png', cap: () => G.linkLine('canton'), pan: 'still', hold: 6, sound: false },
    { img: 'cs-travel.png', cap: 'The glass glowed. Then my classroom was gone.', pan: 'in', hold: 2.5, sound: 'travel' },
    { img: 'fb-mira-1.png', cap: 'River water and wet rope. Canton, 1839. It’s China. There are boats everywhere. Families live on them. And the jar is still in my hands.', pan: 'out', hold: 8, mood: 'fog', sound: 'landed' }] };
  const WAR = ['The jar went cold. The glass showed me three years, very fast.', 'No answer came from the queen. Most historians think she never saw the letter.',
    'The opium traders wanted money. Many people in London said a war was wrong. Britain sent warships.', 'One ship was made of iron. It had steam engines, built in England. I know those engines.',
    'Villagers near Canton fought back in 1841. Thousands stood around the British soldiers in the rain.', 'But China lost the war. Thousands of Chinese people died.', 'Then the jar was warm again. It was the same river. It was 1842.'];
  let warSeen = false;
  CS['canton-war'] = { title: 'The war, 1839 to 1842', song: false, shots: ['cs-travel', 'cs-war-letter', 'cs-war-ships', 'puzzle-3', 'cs-war-rain', 'cs-quiet', 'cs-canton-1842'].map((img, i) => (
    { img: img + '.png', cap: i === 6 ? () => { warSeen = true; return WAR[6]; } : WAR[i], wait: true, pan: 'still', sound: false, mood: i === 5 ? 'dim' : 'glow' })) };
  function war() {
    warSeen = false;
    G.cutscene('canton-war', () => {
      set('can42'); const told = warSeen; G.go('canton', 'river');
      if (!told) say([1, 2, 4, 5].map(i => [D, WAR[i]])); // skipped, or cut-scenes are off: the story needs these four
    });
  }
  CS['return-canton'] = { title: 'Back from Canton', shots: [
    { img: 'cs-return.png', cap: 'The terrarium glowed again. I was back in class. The clock said only three minutes had passed.', hold: 6 },
    { img: 'cs-terr-base.png', plants: true, pan: 'still', sound: 'landed', cap: 'Six plants were in the glass. A small button was in my hand.', hold: 6 }] };
  // the first sentence the student wrote, at most 140 letters
  function firstSentence() {
    const d = (S.dispatches || {}).canton; if (!d) return '';
    let t = d.text; Object.values((window.DAVIS_TEXT || {})[G.DISPATCH.canton.open] || { en: G.DISPATCH.canton.open }).forEach(o => { if (typeof o === 'string' && t.startsWith(o)) t = t.slice(o.length); });
    t = t.replace(/^[\s…]+/, ''); const m = t.match(/^[^.!?؟\n]+[.!?؟]*/); t = (m ? m[0] : t).trim();
    return t.length > 140 ? t.slice(0, 140).replace(/\s+\S*$/, '') + ' …' : t;
  }
  const END = [{ img: 'cs-return.png', cap: 'I wrote:', own: firstSentence, wait: true, pan: 'in' },
    { img: 'cs-end-1.png', cap: '“Did you know this would happen?” I asked. My teacher almost smiled. “Did the plants look nice?”', wait: true, pan: 'still' },
    { img: 'cs-finale-hoodie.png', cap: 'I paid eight dollars for my hoodie. Who paid the rest?', wait: true, pan: 'in' }];
  CS['finale-end'] = { title: 'Who pays for an empire?', get shots() { return firstSentence() ? END : END.slice(1); } };

  /* ---------- the classroom: the last light, and the student's answer ---------- */
  G.finaleWaits = () => f('canDone') && !f('canAnswer');
  G.finaleGlass = function () {
    if (!all() || f('canMet')) return false;
    if (!f('grandmaCalled')) { G.callGrandma(() => G.finaleGlass()); return true; }
    const light = () => say([['Terrarium', 'All six plants are growing. Now one more light comes on.'], ['Terrarium', 'The light says: Canton, China, 1839.'], [D, 'One more? Okay. I still have a question.'], [D, 'Who pays for an empire?']],
      () => { G.sfx('door'); S.node = 'canton'; G.go('canton'); });
    // one joke, but not straight after the Congo, and not if he has already painted his hair
    if (!f('eliasHat') && !f('eliasHair') && S.lastPlace !== 'congo') { set('eliasHat'); say([['Mr. Elias', 'Davis, look! I painted a hat on my head.'], [D, 'Mr. Elias, the paint is still wet.'], ['Mr. Elias', 'I know. Please do not touch my hat.']], light); } else light();
    return true;
  };
  G.finaleClass = function () {
    if (!G.finaleWaits()) return false;
    const write = () => G.writeDispatch('canton');
    if (f('canClass')) { write(); return true; }
    say([[MS, 'Davis, you have your pen out.'], [D, 'I have a question. I think I have an answer, too.'], [MS, 'Is it about the water cycle?'], [D, 'No.'], [MS, 'Write it anyway.']], () => { set('canClass'); write(); });
    return true;
  };
  G.DISPATCH.canton = {
    title: 'Who pays for an empire?', davis: 'I went to seven places. Now I write my answer.', min: 25, save: 'Save my answer', kept: 'Your answer is in your journal.',
    help: 'Write at least 4 sentences in your own words. Use two places or people you met. Tap a starter to add it.',
    open: 'I asked one question in every place: Who pays for an empire? My answer is …',
    starters: ['The people who got rich were …', 'The people who paid were … They lost …', 'In …, I met … I remember …', 'People fought back when they …', 'Today, I still see this when …'],
    nudge: 'Can you add a place or a person? Then save again.', // the game asks this one time and never says that an opinion is right or wrong
    names: /manchester|m[aá]nchester|delhi|darjeeling|tea hill|colinas|gold ?coast|costa de oro|cape coast|kumasi|asante|congo|boma|berl[ií]n|germany|alemania|canton|cant[oó]n|china|humen|india|africa|[aá]frica|england|inglaterra|britain|breta[nñ]a|zimbabwe|annie|martha|will\b|sushila|arjun|mira\b|raman|ama\b|kofi|yaa|nsimba|lukeni|lindner|emil|paul|leung|wing\b|lan\b|reed|pun\b|lin\b|leopold|grandma|abuela|منچستر|دهلی|دارجیلینگ|تپه|ساحل طلا|کیپ|کوماسی|آسانته|کانگو|بوما|برلین|آلمان|کانتون|چین|هند|افریقا|انگلستان|بریتانیا|انی|مارتا|سوشیلا|میرا|رامن|آما|کوفی|نسیمبا|لوکنی|لیندنر|امیل|لیونگ|وینگ|لان|رید|لین|لئوپولد|زیمبابوه/i,
    after() {
      if (f('canAnswer')) return; set('canAnswer');
      const finish = () => { G.journeyPanel(); refresh(); };
      setTimeout(() => say([[MS, 'Can I read it?'], [D, 'Yes. This time I want people to read it.']], () => {
        if (G.csEnabled()) G.cutscene('finale-end', finish); else say([[D, 'I paid eight dollars for my hoodie. Who paid the rest?']], finish);
      }), 500);
    }
  };

  /* ---------- the yellow mark, hints, the teacher's menu ---------- */
  const guide = G.guideTarget;
  G.guideTarget = function () {
    if (G.sceneName === 'canton') { const s = step(); if (s === 'home') return { x: 20, y: 900, label: 'World map' }; const n = G.scenes.canton.def.npcs.find(n => n.id === s); return { x: n.px, y: n.py, label: n.name }; }
    if (G.sceneName === 'humen') { const id = !f('canHo') ? 'ho' : !f('canSalt') ? 'salt' : !f('canLime') ? 'lime' : !f('canGate') ? 'gate' : 'auntie', h = HU().find(h => h.id === id); return { x: h.x + h.w / 2, y: h.y + h.h / 2, label: h.name }; }
    return guide.apply(this, arguments);
  };
  const HINT = { auntie: 'Auntie Leung stands on the stone steps by the river. She wears a straw hat.', reed: 'Mr. Reed is outside the big trading house with the red lanterns. He wears a black hat.', pun: 'Mr. Pun stands in front of the red gate, on the left.', home: 'Walk to the left end of the street.' };
  const hint = G.hint;
  G.hint = function () {
    if (G.sceneName !== 'canton' && G.sceneName !== 'humen') return hint.apply(this, arguments);
    G.sfx('talk'); say([[D, G.sceneName === 'canton' ? HINT[step()] : humenGoal()]]);
  };
  const FLAGS39 = ['canMet', 'canEx', 'canReed', 'canLetter', 'canPun', 'canPaid', 'canRowed', 'seenCanton'], HUMEN = ['seenHumen', 'canHo', 'canSalt', 'canLime', 'canGate', 'canSad'], FLAGS42 = ['can42', 'canAuntie42', 'canTreaty', 'canPaper', 'canReed42', 'canPikeLast', 'canBook', 'canQ', 'canRow', 'canDone', 'canClass', 'canAnswer'];
  function jump(part) { // for the teacher: start the finale at one of its four parts
    [...FLAGS39, ...HUMEN, ...FLAGS42].forEach(k => delete S.f[k]); S.canTry = {}; boil = drain = 0;
    if (part > 1) FLAGS39.forEach(k => { S.f[k] = 1; }), S.f.canEx = 3;
    if (part > 2) HUMEN.forEach(k => { S.f[k] = 1; }), S.f.can42 = 1;
    if (part > 3) FLAGS42.slice(0, 10).forEach(k => { S.f[k] = 1; }), S.f.canEx = 6, S.f.canQ = 3;
    G.save(); G.closePanel(); load(); if (part === 2) G.go('humen', 'fresh'); else if (part === 4) { if (!G.has('button')) G.give('button', true); G.go('hub', 'terr'); } else G.go('canton', part === 1 ? 'start' : 'river');
  }
  G.cantonJump = jump;
  const menu = G.menu;
  G.menu = function () {
    const panel = G.panel;
    G.panel = (html, btns) => { G.panel = panel; btns.splice(Math.max(0, btns.length - 1), 0, ...['Canton 1839', 'Humen', 'Canton 1842', 'Final answer'].map((text, i) => ({ text, alt: true, fn: () => jump(i + 1) }))); panel(html, btns); };
    try { menu.apply(this, arguments); } finally { G.panel = panel; }
  };
})();
