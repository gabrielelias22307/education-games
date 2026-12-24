/* Davis Unit 4 · Berlin 1871 fun layer (Claude, 2026-12-21): hearts and faint hooks, 5 coins, a bread roll, 5 hidden artifacts,
   and the 3 stars on the world map (story, quiz, artifacts). Neighbour events can come later. Berlin is listed in engine/fun.js PLACES. Loads after engine/fun.js. */
(function () {
  const G = window.G, T = 40;
  const at = (x, y) => ({ x: x * T + 20, y: y * T + 30 });
  G.ITEMS.berlin_roll = { name: 'Bread roll', icon: '🥖', img: 'item-berlin_roll.png', food: 2, look: 'A crusty Berlin bread roll, still warm from the baker.', eat: 'Davis eats the crusty roll on a bench under the linden trees.' };
  G.addFun('berlin', {
    coinFact: 'A silver groschen. In Prussia thirty groschen made a thaler. In 1873 the new empire replaced all the German states’ coins with one money, the mark.',
    faint: { who: 'Frau Lindner', text: 'You fainted on the cobbles! Come and sit by my press, and eat something.' },
    pickups: [[5, 15], [18, 15], [30, 15], [42, 15], [23, 21]].map((p, i) => Object.assign({ id: 'berlin_c' + (i + 1), scene: 'berlin', kind: 'coin' }, at(p[0], p[1])))
      .concat([Object.assign({ id: 'berlin_food', scene: 'berlin', kind: 'item', item: 'berlin_roll' }, at(33, 16))]),
    arts: [
      { id: 'b_flag', scene: 'berlin', icon: '🏴', name: 'Paper flag', clue: 'On the avenue near the Brandenburg Gate.', ...at(7, 16),
        fact: 'Black, white and red: the flag of the new German Empire. In 1848 the revolutionaries had waved black, red and gold.' },
      { id: 'b_grimm', scene: 'berlin', icon: '📖', name: 'Page of fairy tales', clue: 'By the advertising column.', ...at(28, 18),
        fact: 'The Grimm brothers published their first book of German folk tales in 1812. Stories and language helped people feel German.' },
      { id: 'b_ticket', scene: 'berlin', icon: '🎫', name: 'Railway ticket', clue: 'On the street down to the river.', ...at(23, 24),
        fact: 'Railway lines from every direction met in Berlin. That made the city the hub of the new country’s trade.' },
      { id: 'b_rivet', scene: 'borsig', icon: '🔩', name: 'Boiler rivet', clue: 'Inside the works, under the half-built locomotive.', x: 700, y: 470,
        fact: 'Borsig finished its thousandth locomotive in 1858. German factories now built engines that Germany once bought from Britain.' },
      { id: 'b_stamp', scene: 'borsig', icon: '📮', name: 'Customs stamp', clue: 'Inside the works, under the wall map.', x: 1560, y: 470,
        fact: 'Before the Zollverein, goods crossing the German lands could be taxed again at every border.' }
    ]
  });
})();
