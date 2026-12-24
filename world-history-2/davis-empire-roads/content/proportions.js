/* Davis Unit 4 · sizes of people (Claude, 2026-12-21, Gabriel: "play thru with judgement on proportions").
   Davis is a kid. On the cozy maps grown-ups are drawn 10% taller than him and younger children 14% shorter
   (G.npcH in engine/topdown.js); his classmate is his own height. Pests are scaled down there too (FOE_SCALE).
   The classroom furniture was painted big, so people in the classroom are drawn bigger to match the chairs and desks. */
(function () {
  const G = window.G;
  const KIDS = ['tom', 'kid', 'dawa', 'lukeni', 'greta'], SAME = ['jaylen'];
  for (const name in G.scenes) {
    const d = G.scenes[name].def; if (!d || !d.npcs) continue;
    d.npcs.forEach(n => { if (KIDS.includes(n.id)) n.kid = true; if (SAME.includes(n.id)) n.same = true; });
  }
  if (G.scenes.hub && G.scenes.hub.def) G.scenes.hub.def.charH = 88;
})();
