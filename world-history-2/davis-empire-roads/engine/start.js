/* Davis Unit 4 slice · title screen and start-up */
(function () {
  const G = window.G, $ = G.$;
  $('title').innerHTML = `
    <h1>Davis and the Empire Roads</h1>
    <h2>Unit 4 · Industry, Nations and Empires · six places to explore</h2>
    <p>The glowing terrarium opens a world map. Choose Delhi, Manchester, or the Gold Coast, and listen to the people whose work shaped an age of empires.</p>
    <button class="btn" id="startBtn" style="font-size:20px;padding:10px 28px">${G.S.f.seenTerr ? 'Continue ▶' : 'Start ▶'}</button>
    <div class="keys">Arrow keys or WASD walk · E or Enter talks · Space swings the satchel · or just click<br>
    L look · H hint · J journal · Esc menu</div>
    <div class="keys" id="loading">Loading pictures…</div>`;
  $('startBtn').disabled = true; G.assetsReady = false;
  G.startGame = function () {
    if (!G.assetsReady) return;
    if ($('title').classList.contains('hidden')) return;
    G.wakeAudio();
    $('title').classList.add('hidden');
    const s = G.S.scene in G.scenes && G.S.scene !== 'flashback' ? G.S.scene : 'hub';
    G.go(s);
  };
  $('startBtn').onclick = e => { e.stopPropagation(); G.startGame(); };
  G.loadAll(G.ASSETS, () => {
    if (G.csLoad) G.csLoad(); // Optional scenes/plants also load when resuming directly in the classroom.
    G.assetsReady = true; $('startBtn').disabled = false;
    $('loading').textContent = G.missing.size ? `${G.ASSETS.length - G.missing.size} of ${G.ASSETS.length} pictures made · the rest are marked placeholders` : '';
    G.updateBadge(); G.drawInv();
    if (G.img('title-unit4.png')) $('title').style.backgroundImage = 'linear-gradient(90deg,rgba(10,24,16,.45),rgba(10,24,16,.8)),url("' + G.img('title-unit4.png').src + '")';
  });
  G.bar(false);
  G.run();
  window.__game = G; // for tests
})();
