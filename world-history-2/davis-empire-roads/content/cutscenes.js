/* Davis Unit 4 · terrarium cut-scenes (2026-12-19). Player: engine/cutscene.js.
   The terrarium carries Davis into and out of every place, as in the Dispatches chapters:
   T1 the glass wakes (first touch) · T2 the glass shows the place (first arrival) · T3 something comes back
   (place finished; a plant from that place grows in the jar) · T4 a quiet glass (memorial spaces) · T5 the roads keep going.
   Picture prompts: FUN-ART-PROMPTS.md Part D and the content/cut-scene doc. Every picture is optional. */
(function () {
  const G = window.G, S = () => G.S, f = k => !!G.S.f[k];
  const PLACE_NAME = { manchester: 'Manchester', delhi: 'Delhi', tea: 'the Tea Hills', goldcoast: 'the Gold Coast', congo: 'the Congo', berlin: 'Berlin' };
  G.CS_PLANTS = ['manchester', 'delhi', 'tea', 'goldcoast', 'congo', 'berlin'];

  const CS = G.CUTSCENES;
  CS.wake = { title: 'The glass wakes', shots: [
    // words from Davis and the Dispatches, Chapter 0 (the teacher's gift, the moss, the breathing glass)
    { img: 'cs-terr-wake-1.png', cap: 'Earth Science. Everyone else was filling in blanks about the water cycle. I was thinking about girls.' },
    { img: 'cs-terr-gift.png', cap: 'My teacher set a tiny garden in a jar on my desk. “See what you notice,” she said. She didn’t explain. It was glowing, which wasn’t normal.', pan: 'in', hold: 6 },
    { img: 'cs-terr-wake-2.png', cap: 'The moss shifted, like something was under it. The water stretched into a thin line, like a tiny river. Like the Amazon formed right in front of me.', pan: 'in', hold: 6 },
    { img: 'cs-terr-wake-3.png', cap: 'The glass began to fog. It glowed, like it was breathing. I should have looked up. I leaned closer instead. I felt like I was on some kind of crazy drug or something.', pan: 'in', hold: 6 },
    { img: 'cs-terr-wake-4.png', cap: 'The terrarium was showing me like a map. But it was an old-fashioned map. It reminded me of a map we saw in bald teacher Mr. Elias’s class.', pan: 'out' }
  ] };
  // "The terrarium glows. Then my classroom is gone." (Dispatches): each landing starts with what Davis feels first
  const ARRIVE = {
    manchester: 'Cold rain and coal smoke. Manchester, 1842. Every chimney was smoking. It’s England. It’s filled with factories. It’s ugly. It’s dreary. It looks like a place I don’t want to go.',
    delhi: 'A hot, dusty street. Delhi, 1886. It’s definitely India. Crowded. There are really poor people and really rich people packed together. I see some British people, too, dressed like army men and adventurers.',
    tea: 'Cold mist on my face. Darjeeling, 1886. Beautiful. It’s like a green plantation. I can see hills and hills as far as I can see.',
    goldcoast: 'Salt air and drums. Cape Coast, 1900. This is definitely Africa. But it’s not the Africa I know. We are on the coast somewhere. It’s not too hot.',
    congo: 'Thick, wet heat. Boma, 1897. This is also Africa. But we are in the thick jungle.',
    berlin: 'Church bells and newspaper sellers. Is this America? No - they look German. They sound German. This is Berlin, 1871. Way before the World Wars and the Nazis. It looks old-fashioned but modern at the same time.'
  };
  const GLASS = {
    manchester: 'Tiny chimneys pushed up out of the moss.',
    delhi: 'The water bent into a river beside a red stone wall.',
    tea: 'The moss folded into steep green terraces.',
    goldcoast: 'The water spread into surf along a rocky shore.',
    congo: 'The water widened into a great brown river.',
    berlin: 'A tiny stone gate rose out of the moss, with a road running through it.'
  };
  // what grew in the glass, and what it means (Claude 2026-12-21, B3 of the Berlin/cut-scene handover)
  const BACK = {
    manchester: 'A cotton plant grew in the glass. Enslaved people in America picked the cotton for Manchester’s mills.',
    delhi: 'A marigold grew in the glass. Cheap cloth from British mills took work from Delhi’s weavers.',
    tea: 'A tea bush grew in the glass. Workers picked the tea for low pay. Companies in London kept the profit.',
    goldcoast: 'A cocoa plant grew in the glass. Farmers here grew cocoa to sell. Britain fought the Asante for control.',
    congo: 'A rubber vine grew in the glass. King Leopold’s men forced people to collect rubber. Many were hurt or killed.',
    berlin: 'A small linden branch grew in the glass. Three wars helped make Germany one country. Soon it wanted an empire too.'
  };
  // the third picture: what Davis feels about it
  const FEEL = {
    manchester: 'Two pennies for talking. That was Annie’s bread for a day, and I am still mad.',
    delhi: 'My hoodie was cheap, and I was proud of that. Now I look at it and see Sushila’s quiet loom.',
    tea: 'I carried one small basket for Mira. She carries a big one all day, and I complain about my backpack.',
    goldcoast: 'When soldiers burned Kumasi, Nana Ama’s family left with only what they could carry. I have a question for Grandma.',
    congo: 'Every line on that page was a village. I don’t want to talk right now.',
    berlin: 'There were flags in every window, and I almost cheered. Then Frau Lindner told me about the people nobody asked.'
  };
  G.CS_PLANTS.forEach(p => {
    CS['arrive-' + p] = { title: 'Arriving: ' + PLACE_NAME[p], shots: [
      { img: 'cs-arrive-' + p + '-1.png', cap: GLASS[p], pan: 'in' },
      { img: 'cs-travel.png', cap: () => G.linkLine(p), pan: 'still', hold: 6, sound: false }, // how the last place and this one are joined (content/story.js)
      { img: 'cs-travel.png', cap: 'The glass glowed. Then my classroom was gone.', pan: 'in', hold: 2.5, sound: 'travel' },
      { img: 'cs-arrive-' + p + '-2.png', cap: ARRIVE[p], pan: 'out', mood: 'fog', sound: 'landed', fg:'cs-arrive-'+p+'-2-fg.png', air:{manchester:'rain',delhi:'dust',tea:'mist',goldcoast:'mist',congo:'smoke',berlin:'none'}[p], ambience:p==='tea'?'teahills':p }
    ] };
    // places without their own homecoming picture yet share cs-return.png
    const home = G.PLAY_ASSETS && G.PLAY_ASSETS['cs-return-' + p + '.png'] ? 'cs-return-' + p + '.png' : 'cs-return.png';
    CS['return-' + p] = { title: 'Back from ' + PLACE_NAME[p], shots: [
      { img: home, cap: () => G.returnLine(p), hold: 6 }, // changes with the number of finished places (content/story.js)
      { img: 'cs-terr-base.png', plants: true, newPlant: p, pan: 'still', sound: 'landed', cap: BACK[p], hold: 7 },
      Object.assign({ img: home, cap: FEEL[p], pan: 'in', hold: 7 }, p === 'congo' ? { wait: true, sound: false, pan: 'still' } : {})
    ] };
  });
  const quiet = { img: 'cs-quiet.png', mood: 'dim', pan: 'still', wait: true, cap: 'Some places are for remembering. Take a moment before you go on.' };
  CS['quiet-goldcoast'] = { title: 'A quiet glass (Cape Coast Castle)', sound: 'glass', song: false, shots: [quiet] };
  CS['quiet-congo'] = { title: 'A quiet glass (the cargo hold)', sound: 'glass', song: false, shots: [quiet] };

  /* ---------- when they play ---------- */
  const placeOf = name => Object.keys(G.PLACES).find(p => G.PLACES[p].scenes.includes(name)) || (G.FINALE && G.FINALE.scenes.includes(name) ? 'canton' : undefined);
  const isDone = p => f((G.PLACES[p] || G.FINALE).done);
  const go = G.go;
  G.go = function (name, arg) {
    const from = G.sceneName, pFrom = placeOf(from), pTo = placeOf(name);
    const queue = [];
    if (pFrom && pFrom !== pTo) G.leftPlace(pFrom);
    // after places 1, 3, 5 and 6 he lands in the classroom, where people have something new to say (content/story.js)
    if (pFrom && name === 'world' && G.landsInClass(pFrom)) { name = 'hub'; arg = 'terr'; G.S.node = 'alex'; delete G.S.mapFrom; }
    if (name === 'world' && from === 'hub' && !G.csSeen('wake')) queue.push('wake');
    // leaving a finished place: the terrarium brings Davis back, with something growing
    if (pFrom && pFrom !== pTo && isDone(pFrom) && !G.csSeen('return-' + pFrom)) queue.push('return-' + pFrom);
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
    if (G.sceneName === 'castle' && D.x >= 1620 && D.x < 2430 && !G.csSeen('quiet-goldcoast')) G.cutscene('quiet-goldcoast', () => { const m = G.scenes.castle.def.hotspots.find(h => h.id === 'memorial'); if (m) m.act(); });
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
    const spots = { manchester: [-9, -13], delhi: [9, -14], tea: [0, -21], goldcoast: [4, -10], congo: [-8, -21], berlin: [8, -21] } /* inside the round jar */;
    hub.drawOver = (c, t) => {
      if (over) over(c, t);
      const n = hub.npcs.find(n => n.id === 'terr'); if (!n) return;
      G.CS_PLANTS.forEach(p => {
        const im = G.img('terr-plant-' + p + '.png'); if (!im || !G.S.f[G.PLACES[p].done]) return;
        const [dx, dy] = spots[p]; c.drawImage(im, n.px + dx - 6, n.py + dy - 6, 12, 12);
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
    ['My classroom was gone. Salt air and drums. Cape Coast, 1900. The Asante were fighting for the Golden Stool.', 'Mi salón había desaparecido. Aire salado y tambores. Cape Coast, 1900. Asante luchaba por el Taburete de Oro.', 'صنفم ناپدید شده بود. هوای شور و صدای دهل. کیپ کوست، ۱۹۰۰. آسانته برای چوکی طلایی می‌جنگید.'],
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
    ['Cape Coast, 1900. The Asante were fighting for the Golden Stool.', 'Cape Coast, 1900. Asante luchaba por el Taburete de Oro.', 'کیپ کوست، ۱۹۰۰. آسانته برای چوکی طلایی می‌جنگید.'],
    ['Boma, 1897. The river ran straight into Leopold’s colony.', 'Boma, 1897. El río llevaba directo a la colonia de Leopoldo.', 'بوما، ۱۸۹۷. دریا مستقیم به مستعمرهٔ لئوپولد می‌رفت.'],
    ['The terrarium glowed again. I was back in class. My hands were shaking.', 'El terrario brilló otra vez. Estaba de vuelta en clase. Me temblaban las manos.', 'تراریوم دوباره روشن شد. دوباره در صنف بودم. دست‌هایم می‌لرزید.'],
    ["A cotton plant grew in the glass. That cotton came from America, picked by enslaved people, and was spun in Manchester's mills.", "Una planta de algodón creció en el vidrio. Ese algodón venía de América, lo cosechaban personas esclavizadas y lo hilaban en las fábricas de Mánchester.", "یک بوتهٔ پنبه در شیشه رویید. آن پنبه از امریکا می‌آمد، مردمان به بردگی گرفته‌شده آن را می‌چیدند و در فابریکه‌های منچستر ریسیده می‌شد."],
    ["A marigold grew in the glass. In Delhi, weavers lost work when cheap cloth from British mills filled the bazaar.", "Una caléndula creció en el vidrio. En Delhi, los tejedores perdieron trabajo cuando la tela barata de las fábricas británicas llenó el bazar.", "یک گل جعفری در شیشه رویید. در دهلی، بافنده‌ها کار خود را از دست دادند، وقتی رخت ارزان فابریکه‌های بریتانیا بازار را پر کرد."],
    ["A tea bush grew in the glass. The tea in British cups was picked for low pay on hill plantations that the British ran.", "Una planta de té creció en el vidrio. El té de las tazas británicas se cosechaba por poco pago en plantaciones de las colinas que manejaban los británicos.", "یک بوتهٔ چای در شیشه رویید. چای پیاله‌های بریتانیایی با مزد کم در باغ‌های تپه‌ها چیده می‌شد که بریتانیایی‌ها اداره می‌کردند."],
    ["A cocoa plant grew in the glass. Gold Coast farmers grew cocoa for Europe's chocolate, while Britain fought the Asante for control.", "Una planta de cacao creció en el vidrio. Los agricultores de la Costa de Oro cultivaban cacao para el chocolate de Europa, mientras Gran Bretaña luchaba contra los asante por el control.", "یک بوتهٔ کاکائو در شیشه رویید. دهقانان ساحل طلا برای شکلات اروپا کاکائو می‌کاشتند، در حالی که بریتانیا برای تسلط با اشانتی‌ها می‌جنگید."],
    ["A rubber vine grew in the glass. In King Leopold's Congo, people were forced to collect rubber, and many were hurt or killed.", "Una enredadera de caucho creció en el vidrio. En el Congo del rey Leopoldo obligaban a la gente a recoger caucho, y muchos fueron heridos o asesinados.", "یک تاک کائوچو در شیشه رویید. در کانگوی پادشاه لئوپولد، مردم را مجبور می‌کردند کائوچو جمع کنند، و بسیاری زخمی یا کشته شدند."],
    ['Some places are for remembering. Take a moment before you go on.', 'Algunos lugares son para recordar. Tómate un momento antes de seguir.', 'بعضی جاها برای به یاد آوردن هستند. پیش از ادامه، لحظه‌ای مکث کن.'],
    ['Where did these come from, Davis?', '¿De dónde salieron estas plantas, Davis?', 'دیویس، این‌ها از کجا آمده‌اند؟'],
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
    ['My classroom was gone. Church bells and newspaper sellers. Berlin, 1871. Germany had just become one country.', 'Mi salón había desaparecido. Campanas de iglesia y vendedores de periódicos. Berlín, 1871. Alemania acababa de convertirse en un solo país.', 'صنفم ناپدید شده بود. صدای زنگ کلیسا و روزنامه‌فروش‌ها. برلین، ۱۸۷۱. آلمان تازه یک کشور شده بود.'],
    ['A tiny stone gate rose out of the moss, with a road running through it.', 'Una diminuta puerta de piedra surgió del musgo, con un camino que la atravesaba.', 'یک دروازهٔ سنگی کوچک از میان خزه بالا آمد و راهی از میانش می‌گذشت.'],
    ["A linden sprig grew in the glass. In 1871 Germany became one country, made by “iron and blood,” and soon it wanted an empire too.", "Una ramita de tilo creció en el vidrio. En 1871 Alemania se volvió un solo país, hecho con «hierro y sangre», y pronto quiso también un imperio.", "یک شاخهٔ زیزفون در شیشه رویید. در سال ۱۸۷۱ آلمان یک کشور شد، با «آهن و خون» ساخته شد، و به زودی آن هم امپراتوری می‌خواست."],
    ['Arriving: Berlin', 'Llegada: Berlín', 'رسیدن: برلین'], ['Back from Berlin', 'De vuelta de Berlín', 'بازگشت از برلین'],
    ['Skip ⏭', 'Saltar ⏭', 'رد شدن ⏭'], ['Continue', 'Continuar', 'ادامه']
  ].forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
  [["Cold rain and coal smoke. Manchester, 1842. Every chimney was smoking.", "Lluvia fría y humo de carbón. Mánchester, 1842. Todas las chimeneas echaban humo.", "باران سرد و دود زغال. منچستر، ۱۸۴۲. از همهٔ دودکش‌ها دود بلند می‌شد."], ["A hot, dusty street. Delhi, 1886. India was part of the British Empire.", "Una calle caliente y polvorienta. Delhi, 1886. La India era parte del Imperio británico.", "یک کوچهٔ گرم و پرخاک. دهلی، ۱۸۸۶. هند بخشی از امپراتوری بریتانیا بود."], ["Cold mist on my face. Darjeeling, 1886. Even the hills had been planted for Britain.", "Niebla fría en la cara. Darjeeling, 1886. Hasta las colinas se habían sembrado para Gran Bretaña.", "مه سرد روی صورتم. دارجیلینگ، ۱۸۸۶. حتی تپه‌ها هم برای بریتانیا کشت شده بودند."], ["Salt air and drums. Cape Coast, 1900. The Asante were fighting for the Golden Stool.", "Aire salado y tambores. Cape Coast, 1900. Asante luchaba por el Taburete de Oro.", "هوای شور و صدای دهل. کیپ کوست، ۱۹۰۰. آسانته برای چوکی طلایی می‌جنگید."], ["Thick, wet heat. Boma, 1897. The river ran straight into Leopold’s colony.", "Un calor espeso y húmedo. Boma, 1897. El río llevaba directo a la colonia de Leopoldo.", "گرمای سنگین و مرطوب. بوما، ۱۸۹۷. دریا مستقیم به مستعمرهٔ لئوپولد می‌رفت."], ["Church bells and newspaper sellers. Berlin, 1871. Germany had just become one country.", "Campanas de iglesia y vendedores de periódicos. Berlín, 1871. Alemania acababa de convertirse en un solo país.", "صدای زنگ کلیسا و روزنامه‌فروش‌ها. برلین، ۱۸۷۱. آلمان تازه یک کشور شده بود."], ["The glass glowed. Then my classroom was gone.", "El cristal brilló. Luego mi salón desapareció.", "شیشه درخشید. بعد صنفم ناپدید شد."]].forEach(([en,es,fa])=>{window.DAVIS_TEXT[en]={en,es,fa};});

})();
