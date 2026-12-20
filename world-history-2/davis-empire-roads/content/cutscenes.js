/* Davis Unit 4 · terrarium cut-scenes (2026-12-19). Player: engine/cutscene.js.
   The terrarium carries Davis into and out of every place, as in the Dispatches chapters:
   T1 the glass wakes (first touch) · T2 the glass shows the place (first arrival) · T3 something comes back
   (place finished; a plant from that place grows in the jar) · T4 a quiet glass (memorial spaces) · T5 the roads keep going.
   Picture prompts: FUN-ART-PROMPTS.md Part D and the content/cut-scene doc. Every picture is optional. */
(function () {
  const G = window.G, S = () => G.S, f = k => !!G.S.f[k];
  const PLACE_NAME = { manchester: 'Manchester', delhi: 'Delhi', tea: 'the Tea Hills', goldcoast: 'the Gold Coast', congo: 'the Congo' };
  G.CS_PLANTS = ['manchester', 'delhi', 'tea', 'goldcoast', 'congo'];

  const CS = G.CUTSCENES;
  CS.wake = { title: 'The glass wakes', shots: [
    // words from Davis and the Dispatches, Chapter 0 (the teacher's gift, the moss, the breathing glass)
    { img: 'cs-terr-wake-1.png', cap: 'Earth Science. Everyone else was filling in blanks about the water cycle.' },
    { img: 'cs-terr-gift.png', cap: 'My teacher set a tiny garden in a jar on my desk. “See what you notice,” she said. She didn’t explain.', pan: 'in', hold: 6 },
    { img: 'cs-terr-wake-2.png', cap: 'The moss shifted, like something was under it. The water stretched into a thin line, like a tiny river.', pan: 'in', hold: 6 },
    { img: 'cs-terr-wake-3.png', cap: 'The glass began to fog. It glowed, like it was breathing. I should have looked up. I leaned closer instead.', pan: 'in', hold: 6 },
    { img: 'cs-terr-wake-4.png', cap: 'The terrarium was showing me the roads of empire.', pan: 'out' }
  ] };
  // "The terrarium glows. Then my classroom is gone." (Dispatches): each landing starts with what Davis feels first
  const ARRIVE = {
    manchester: 'My classroom was gone. Cold rain and coal smoke. Manchester, 1842. Every chimney was smoking.',
    delhi: 'My classroom was gone. A hot, dusty street. Delhi, 1886. India was part of the British Empire.',
    tea: 'My classroom was gone. Cold mist on my face. Darjeeling, 1886. Even the hills had been planted for Britain.',
    goldcoast: 'My classroom was gone. Salt air and drums. Cape Coast, 1900. Asante was fighting for the Golden Stool.',
    congo: 'My classroom was gone. Thick, wet heat. Boma, 1897. The river ran straight into Leopold’s colony.'
  };
  const GLASS = {
    manchester: 'Tiny chimneys pushed up out of the moss.',
    delhi: 'The water bent into a river beside a red stone wall.',
    tea: 'The moss folded into steep green terraces.',
    goldcoast: 'The water spread into surf along a rocky shore.',
    congo: 'The water widened into a great brown river.'
  };
  G.CS_PLANTS.forEach(p => {
    CS['arrive-' + p] = { title: 'Arriving: ' + PLACE_NAME[p], shots: [
      { img: 'cs-arrive-' + p + '-1.png', cap: GLASS[p], pan: 'in' },
      { img: 'cs-arrive-' + p + '-2.png', cap: ARRIVE[p], pan: 'out', mood: 'fog', sound: 'landed' }
    ] };
    CS['return-' + p] = { title: 'Back from ' + PLACE_NAME[p], shots: [
      { img: 'cs-return.png', cap: 'The terrarium glowed again. I was back in class. My hands were shaking. The clock said only three minutes had passed.', hold: 6 },
      { img: 'cs-terr-base.png', plants: true, newPlant: p, pan: 'still', sound: 'landed', cap: 'Something from ' + PLACE_NAME[p] + ' came back with me.', hold: 5.5 }
    ] };
  });
  const quiet = { img: 'cs-quiet.png', mood: 'dim', pan: 'still', wait: true, cap: 'Some places are for remembering. Take a moment before you go on.' };
  CS['quiet-goldcoast'] = { title: 'A quiet glass (Cape Coast Castle)', sound: 'glass', song: false, shots: [quiet] };
  CS['quiet-congo'] = { title: 'A quiet glass (the cargo hold)', sound: 'glass', song: false, shots: [quiet] };
  CS.end = { title: 'The roads keep going', shots: [
    { img: 'cs-end-1.png', cap: '“Did you know this would happen?” I asked. My teacher almost smiled. “Did the plants look nice?”', hold: 6.5 },
    { img: 'cs-end-2.png', cap: 'Berlin. Tokyo. Canton. The roads kept going.', pan: 'in', hold: 6, sound: 'landed' }
  ] };

  /* ---------- when they play ---------- */
  const placeOf = name => Object.keys(G.PLACES).find(p => G.PLACES[p].scenes.includes(name));
  const allDone = () => G.CS_PLANTS.every(p => f(G.PLACES[p].done));
  const go = G.go;
  G.go = function (name, arg) {
    const from = G.sceneName, pFrom = placeOf(from), pTo = placeOf(name);
    const queue = [];
    if (name === 'world' && from === 'hub' && !G.csSeen('wake')) queue.push('wake');
    // leaving a finished place: the terrarium brings Davis back, with something growing
    if (pFrom && pFrom !== pTo && f(G.PLACES[pFrom].done) && !G.csSeen('return-' + pFrom)) {
      queue.push('return-' + pFrom);
      if (allDone() && !G.csSeen('end')) queue.push('end');
    }
    if (pTo && pTo !== pFrom && !G.csSeen('arrive-' + pTo)) queue.push('arrive-' + pTo);
    // a trip through the terrarium (hub -> map, map -> a place) gets its travel sound when no scene plays
    const trip = (from === 'hub' && name === 'world') || (from === 'world' && pTo);
    if (!queue.length || !G.csEnabled()) { if (trip && G.sfx) G.sfx('travel'); return go(name, arg); }
    const play = () => { const id = queue.shift(); if (!id) return go(name, arg); G.cutscene(id, play); };
    play();
  };
  // T4: the memorial spaces (Cape Coast dungeon passage; the Congo cargo hold once it is open)
  setInterval(() => {
    if (!G.scene || G.busy() || !G.csEnabled()) return;
    const D = G.scene.davis; if (!D) return;
    if (G.sceneName === 'castle' && D.x >= 1620 && D.x < 2430 && !G.csSeen('quiet-goldcoast')) G.cutscene('quiet-goldcoast');
    if (G.sceneName === 'boat' && f('congoHoldOpen') && D.x > 1760 && !G.csSeen('quiet-congo')) G.cutscene('quiet-congo');
  }, 300);

  /* ---------- watch again (Menu) ---------- */
  const menu = G.menu;
  G.menu = function () {
    menu();
    const card = document.querySelector('#panel .card'), btns = card && card.querySelector('.btns'); if (!btns) return;
    const seen = Object.keys(CS).filter(G.csSeen);
    const box = document.createElement('div'); box.className = 'funmenu csmenu';
    box.innerHTML = `<h3>${G.tr('Terrarium scenes')}</h3>
      <label><input type="checkbox" id="optCs" ${S().cutscenes !== false ? 'checked' : ''}> ${G.tr('Play terrarium scenes')}</label>
      ${seen.length ? '<div class="evbtns">' + seen.map(id => `<button type="button" class="btn alt" data-cs="${id}">${G.tr(CS[id].title)}</button>`).join('') + '</div>' : ''}`;
    card.insertBefore(box, btns);
    document.getElementById('optCs').onchange = e => { S().cutscenes = e.target.checked; G.save(); };
    box.querySelectorAll('[data-cs]').forEach(b => b.onclick = () => { G.closePanel(); G.cutscene(b.dataset.cs, null, { replay: true }); });
  };

  /* ---------- the classroom terrarium shows the plants that came back ---------- */
  const hub = G.scenes.hub && G.scenes.hub.def;
  if (hub) {
    const over = hub.drawOver;
    const spots = { manchester: [-15, -30], delhi: [13, -32], tea: [-6, -40], goldcoast: [8, -24], congo: [-11, -21] };
    hub.drawOver = (c, t) => {
      if (over) over(c, t);
      const n = hub.npcs.find(n => n.id === 'terr'); if (!n) return;
      G.CS_PLANTS.forEach(p => {
        const im = G.img('terr-plant-' + p + '.png'); if (!im || !G.csSeen('return-' + p)) return;
        const [dx, dy] = spots[p]; c.drawImage(im, n.px + dx - 9, n.py + dy - 9, 18, 18);
      });
    };
  }

  /* ---------- Spanish and Dari (machine-drafted; needs a native-speaker check like the rest) ---------- */
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  [
    ['Earth Science. Everyone else was filling in blanks about the water cycle.', 'Ciencias de la Tierra. Todos los demás llenaban espacios en blanco sobre el ciclo del agua.', 'علوم زمین. همه جاهای خالی ورقهٔ چرخهٔ آب را پر می‌کردند.'],
    ['My teacher set a tiny garden in a jar on my desk. “See what you notice,” she said. She didn’t explain.', 'Mi maestra puso un jardín diminuto en un frasco sobre mi mesa. «Mira lo que notas», dijo. No explicó nada.', 'معلمم یک باغچهٔ کوچک در یک شیشه روی میزم گذاشت. گفت: «ببین چه چیزی را متوجه می‌شوی.» چیزی توضیح نداد.'],
    ['The moss shifted, like something was under it. The water stretched into a thin line, like a tiny river.', 'El musgo se movió, como si hubiera algo debajo. El agua se estiró en una línea delgada, como un río diminuto.', 'خزه تکان خورد، انگار چیزی زیرش بود. آب به یک خط باریک کش آمد، مثل یک دریای کوچک.'],
    ['The glass began to fog. It glowed, like it was breathing. I should have looked up. I leaned closer instead.', 'El cristal empezó a empañarse. Brillaba, como si respirara. Debí levantar la vista. En cambio, me acerqué más.', 'شیشه بخار گرفت. روشن شد، انگار نفس می‌کشید. باید سرم را بلند می‌کردم. اما نزدیک‌تر شدم.'],
    ['My classroom was gone. Cold rain and coal smoke. Manchester, 1842. Every chimney was smoking.', 'Mi salón había desaparecido. Lluvia fría y humo de carbón. Mánchester, 1842. Todas las chimeneas echaban humo.', 'صنفم ناپدید شده بود. باران سرد و دود زغال. منچستر، ۱۸۴۲. از همهٔ دودکش‌ها دود بلند می‌شد.'],
    ['My classroom was gone. A hot, dusty street. Delhi, 1886. India was part of the British Empire.', 'Mi salón había desaparecido. Una calle caliente y polvorienta. Delhi, 1886. La India era parte del Imperio británico.', 'صنفم ناپدید شده بود. یک کوچهٔ گرم و پرخاک. دهلی، ۱۸۸۶. هند بخشی از امپراتوری بریتانیا بود.'],
    ['My classroom was gone. Cold mist on my face. Darjeeling, 1886. Even the hills had been planted for Britain.', 'Mi salón había desaparecido. Niebla fría en la cara. Darjeeling, 1886. Hasta las colinas se habían sembrado para Gran Bretaña.', 'صنفم ناپدید شده بود. مه سرد روی صورتم. دارجیلینگ، ۱۸۸۶. حتی تپه‌ها هم برای بریتانیا کشت شده بودند.'],
    ['My classroom was gone. Salt air and drums. Cape Coast, 1900. Asante was fighting for the Golden Stool.', 'Mi salón había desaparecido. Aire salado y tambores. Cape Coast, 1900. Asante luchaba por el Taburete de Oro.', 'صنفم ناپدید شده بود. هوای شور و صدای دهل. کیپ کوست، ۱۹۰۰. آسانته برای چوکی طلایی می‌جنگید.'],
    ['My classroom was gone. Thick, wet heat. Boma, 1897. The river ran straight into Leopold’s colony.', 'Mi salón había desaparecido. Un calor espeso y húmedo. Boma, 1897. El río llevaba directo a la colonia de Leopoldo.', 'صنفم ناپدید شده بود. گرمای سنگین و مرطوب. بوما، ۱۸۹۷. دریا مستقیم به مستعمرهٔ لئوپولد می‌رفت.'],
    ['The terrarium glowed again. I was back in class. My hands were shaking. The clock said only three minutes had passed.', 'El terrario brilló otra vez. Estaba de vuelta en clase. Me temblaban las manos. El reloj decía que solo habían pasado tres minutos.', 'تراریوم دوباره روشن شد. دوباره در صنف بودم. دست‌هایم می‌لرزید. ساعت نشان می‌داد که فقط سه دقیقه گذشته است.'],
    ['“Did you know this would happen?” I asked. My teacher almost smiled. “Did the plants look nice?”', '—¿Sabía que esto iba a pasar? —le pregunté. Mi maestra casi sonrió. —¿Se veían bonitas las plantas?', 'پرسیدم: «می‌دانستید این اتفاق می‌افتد؟» معلمم تقریباً لبخند زد. «گیاه‌ها قشنگ بودند؟»'],
    ['Earth Science. Everyone else was working on the water cycle.', 'Ciencias de la Tierra. Todos los demás trabajaban en el ciclo del agua.', 'علوم زمین. همه مصروف کار روی چرخهٔ آب بودند.'],
    ['Then the moss started to move.', 'Entonces el musgo empezó a moverse.', 'بعد خزه شروع به حرکت کرد.'],
    ['I knew I should look up. I leaned closer instead.', 'Sabía que debía levantar la vista. En cambio, me acerqué más.', 'می‌دانستم باید سرم را بلند کنم. اما نزدیک‌تر شدم.'],
    ['The terrarium was showing me the roads of empire.', 'El terrario me mostraba los caminos del imperio.', 'تراریوم راه‌های امپراتوری را به من نشان می‌داد.'],
    ['Tiny chimneys pushed up out of the moss.', 'Chimeneas diminutas brotaron del musgo.', 'دودکش‌های کوچک از میان خزه بیرون زدند.'],
    ['The water bent into a river beside a red stone wall.', 'El agua se curvó en un río junto a una muralla de piedra roja.', 'آب به شکل دریایی کنار یک دیوار سنگ سرخ خم شد.'],
    ['The moss folded into steep green terraces.', 'El musgo se plegó en terrazas verdes y empinadas.', 'خزه به شکل زینه‌های سبز و پرشیب درآمد.'],
    ['The water spread into surf along a rocky shore.', 'El agua se extendió en olas a lo largo de una costa rocosa.', 'آب به شکل موج‌ها در امتداد یک ساحل سنگی پهن شد.'],
    ['The water widened into a great brown river.', 'El agua se ensanchó hasta formar un gran río marrón.', 'آب پهن شد و یک دریای بزرگ قهوه‌ای ساخت.'],
    ['Manchester, 1842. Every chimney was smoking.', 'Mánchester, 1842. Todas las chimeneas echaban humo.', 'منچستر، ۱۸۴۲. از همهٔ دودکش‌ها دود بلند می‌شد.'],
    ['Delhi, 1886. India was part of the British Empire.', 'Delhi, 1886. La India era parte del Imperio británico.', 'دهلی، ۱۸۸۶. هند بخشی از امپراتوری بریتانیا بود.'],
    ['Darjeeling, 1886. Even the hills had been planted for Britain.', 'Darjeeling, 1886. Hasta las colinas se habían sembrado para Gran Bretaña.', 'دارجیلینگ، ۱۸۸۶. حتی تپه‌ها هم برای بریتانیا کشت شده بودند.'],
    ['Cape Coast, 1900. Asante was fighting for the Golden Stool.', 'Cape Coast, 1900. Asante luchaba por el Taburete de Oro.', 'کیپ کوست، ۱۹۰۰. آسانته برای چوکی طلایی می‌جنگید.'],
    ['Boma, 1897. The river ran straight into Leopold’s colony.', 'Boma, 1897. El río llevaba directo a la colonia de Leopoldo.', 'بوما، ۱۸۹۷. دریا مستقیم به مستعمرهٔ لئوپولد می‌رفت.'],
    ['The terrarium glowed again. I was back in class. My hands were shaking.', 'El terrario brilló otra vez. Estaba de vuelta en clase. Me temblaban las manos.', 'تراریوم دوباره روشن شد. دوباره در صنف بودم. دست‌هایم می‌لرزید.'],
    ['Something from Manchester came back with me.', 'Algo de Mánchester volvió conmigo.', 'چیزی از منچستر با من برگشت.'],
    ['Something from Delhi came back with me.', 'Algo de Delhi volvió conmigo.', 'چیزی از دهلی با من برگشت.'],
    ['Something from the Tea Hills came back with me.', 'Algo de las colinas del té volvió conmigo.', 'چیزی از تپه‌های چای با من برگشت.'],
    ['Something from the Gold Coast came back with me.', 'Algo de la Costa de Oro volvió conmigo.', 'چیزی از ساحل طلا با من برگشت.'],
    ['Something from the Congo came back with me.', 'Algo del Congo volvió conmigo.', 'چیزی از کانگو با من برگشت.'],
    ['Some places are for remembering. Take a moment before you go on.', 'Algunos lugares son para recordar. Tómate un momento antes de seguir.', 'بعضی جاها برای به یاد آوردن هستند. پیش از ادامه، لحظه‌ای مکث کن.'],
    ['Where did these come from, Davis?', '¿De dónde salieron estas plantas, Davis?', 'دیویس، این‌ها از کجا آمده‌اند؟'],
    ['Berlin. Tokyo. Canton. The roads kept going.', 'Berlín. Tokio. Cantón. Los caminos seguían.', 'برلین. توکیو. کانتون. راه‌ها ادامه داشتند.'],
    ['Terrarium scenes', 'Escenas del terrario', 'صحنه‌های تراریوم'],
    ['Play terrarium scenes', 'Mostrar las escenas del terrario', 'نمایش صحنه‌های تراریوم'],
    ['The glass wakes', 'El cristal despierta', 'شیشه بیدار می‌شود'],
    ['A quiet glass (Cape Coast Castle)', 'Un cristal en silencio (castillo de Cape Coast)', 'شیشهٔ خاموش (قلعهٔ کیپ کوست)'],
    ['A quiet glass (the cargo hold)', 'Un cristal en silencio (la bodega)', 'شیشهٔ خاموش (انبار کشتی)'],
    ['The roads keep going', 'Los caminos siguen', 'راه‌ها ادامه دارند'],
    ['Arriving: Manchester', 'Llegada: Mánchester', 'رسیدن: منچستر'], ['Arriving: Delhi', 'Llegada: Delhi', 'رسیدن: دهلی'],
    ['Arriving: the Tea Hills', 'Llegada: las colinas del té', 'رسیدن: تپه‌های چای'], ['Arriving: the Gold Coast', 'Llegada: la Costa de Oro', 'رسیدن: ساحل طلا'],
    ['Arriving: the Congo', 'Llegada: el Congo', 'رسیدن: کانگو'],
    ['Back from Manchester', 'De vuelta de Mánchester', 'بازگشت از منچستر'], ['Back from Delhi', 'De vuelta de Delhi', 'بازگشت از دهلی'],
    ['Back from the Tea Hills', 'De vuelta de las colinas del té', 'بازگشت از تپه‌های چای'], ['Back from the Gold Coast', 'De vuelta de la Costa de Oro', 'بازگشت از ساحل طلا'],
    ['Back from the Congo', 'De vuelta del Congo', 'بازگشت از کانگو'],
    ['Skip ⏭', 'Saltar ⏭', 'رد شدن ⏭'], ['Continue', 'Continuar', 'ادامه']
  ].forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
