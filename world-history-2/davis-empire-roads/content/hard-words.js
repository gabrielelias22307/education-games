/* Hard words: in talk boxes and stories the difficult words have dots under them. A click shows what the word means, and the line stays.
   (First-time student test, 2026-12-27: a new reader clicked the purple word "enclosure" to learn it, and lost the line instead.)
   One entry: [English forms, Spanish forms, English meaning, Spanish meaning, Dari meaning]. The first English form is the name on the card.
   Bold words of the story cards are found through their "Words to know", in all three languages. */
(function () {
  'use strict';
  const G = window.G; if (!G || typeof document === 'undefined') return;
  const $ = id => document.getElementById(id);
  const LIST = [
    ['mule|mules|spinning mule|spinning mules', 'hiladora|hiladoras', 'a big machine that makes thread. It is not an animal here!', 'una máquina grande que hace hilo.', 'یک ماشین بزرگ که تار می‌سازد.'],
    ['line shaft|shaft', 'eje', 'a long metal bar that turns. It gives power to the machines.', 'una barra larga de metal que gira. Da fuerza a las máquinas.', 'یک میلهٔ درازِ فلزی که می‌چرخد و به ماشین‌ها نیرو می‌دهد.'],
    ['piston|pistons', 'pistón', 'a part inside an engine. Steam pushes it up and down.', 'una pieza dentro de un motor. El vapor la empuja arriba y abajo.', 'یک پرزه در داخل انجن که بخار آن را بالا و پایین می‌برد.'],
    ['flywheel', 'volante', 'a big, heavy wheel that keeps an engine turning.', 'una rueda grande y pesada que mantiene el motor en marcha.', 'یک چرخ بزرگ و سنگین که انجن را در حرکت نگه می‌دارد.'],
    ['boiler', 'caldera', 'a big tank where fire heats water and makes steam.', 'un tanque grande donde el fuego calienta agua y hace vapor.', 'یک تانکِ بزرگ که آتش در آن آب را بخار می‌کند.'],
    ['overseer|overseers', 'capataz', 'a boss who watches the workers.', 'un jefe que vigila a los trabajadores.', 'رئیسی که کارگران را زیر نظر دارد.'],
    ['wharf', 'muelle', 'a place by the water where boats stop and unload.', 'un lugar junto al agua donde los barcos paran y descargan.', 'جایی کنار آب که کشتی‌ها می‌ایستند و بار خالی می‌کنند.'],
    ['bargeman', 'barquero', 'a man who works on a long, flat boat.', 'un hombre que trabaja en un barco largo y plano.', 'مردی که روی یک کشتیِ دراز و هموار کار می‌کند.'],
    ['bale|bales', 'fardo|fardos|paca|pacas', 'a big, tight pack of cotton.', 'un paquete grande y apretado de algodón.', 'یک بستهٔ بزرگ و فشردهٔ پنبه.'],
    ['fined|fines', 'multa|multas|multaban', 'money you must pay because you broke a rule.', 'dinero que debes pagar por romper una regla.', 'پولی که برای شکستنِ یک قانون باید بپردازی.'],
    ['idling', '', 'not working; doing nothing.', 'no trabajar; no hacer nada.', 'کار نکردن.'],
    ['strapped', '', 'hit with a leather belt, as a punishment.', 'golpeado con un cinturón, como castigo.', 'زدن با کمربند چرمی برای جزا.'],
    ['piecer|piecers', '', 'a child who ties broken threads in a mill.', 'un niño que ata los hilos rotos en una fábrica.', 'کودکی که در فابریکه تارهای کنده‌شده را گره می‌زند.'],
    ['mill|mills', '', 'a factory that makes thread or cloth.', 'una fábrica que hace hilo o tela.', 'فابریکه‌ای که تار یا تکه می‌سازد.'],
    ['petition', 'petición', 'a paper that many people sign to ask for a change.', 'un papel que mucha gente firma para pedir un cambio.', 'کاغذی که مردم زیادی برای خواستنِ یک تغییر امضا می‌کنند.'],
    ['Parliament', 'Parlamento', 'the people who make the laws in Britain.', 'las personas que hacen las leyes en Gran Bretaña.', 'کسانی که در بریتانیا قانون می‌سازند.'],
    ['Chartist|Chartists', 'cartista|cartistas', 'a worker who asked for every man to have the vote.', 'un trabajador que pedía el voto para todos los hombres.', 'کارگری که می‌خواست همهٔ مردان حق رأی داشته باشند.'],
    ['grazed', '', 'let animals eat the grass.', 'dejar que los animales coman hierba.', 'گذاشتنِ حیوانات تا علف بخورند.'],
    ['cholera', 'cólera', 'a bad sickness that comes from dirty water.', 'una enfermedad grave que viene del agua sucia.', 'یک بیماری سخت که از آبِ کثیف می‌آید.'],
    ['wages', 'salario|salarios|sueldo', 'the money you get for your work.', 'el dinero que recibes por tu trabajo.', 'پولی که برای کارت می‌گیری.'],
    ['ledger|ledgers', 'libro de cuentas', 'a book where a business writes down its money.', 'un libro donde un negocio anota su dinero.', 'کتابی که حسابِ پول در آن نوشته می‌شود.'],
    ['clerk|clerks', 'empleado|oficinista', 'an office worker who writes and counts.', 'un trabajador de oficina que escribe y cuenta.', 'کارمندِ دفتر که می‌نویسد و حساب می‌کند.'],
    ['merchant|merchants', 'comerciante|comerciantes|mercader', 'a person who buys and sells things.', 'una persona que compra y vende cosas.', 'کسی که چیزها را می‌خرد و می‌فروشد.'],
    ['loom|looms', 'telar|telares', 'a machine or frame for making cloth.', 'una máquina o marco para hacer tela.', 'دستگاهی برای بافتنِ تکه.'],
    ['weaver|weavers', 'tejedor|tejedora|tejedores|tejedoras', 'a person who makes cloth.', 'una persona que hace tela.', 'کسی که تکه می‌بافد.'],
    ['sepoy|sepoys', 'cipayo|cipayos', 'an Indian soldier in the British army.', 'un soldado indio en el ejército británico.', 'یک سربازِ هندی در اردوی بریتانیا.'],
    ['Empress', 'emperatriz', 'a woman who rules many lands.', 'una mujer que gobierna muchas tierras.', 'زنی که بر سرزمین‌های زیادی حکومت می‌کند.'],
    ['customs', 'aduana|aduanas', 'taxes you pay to bring goods into a country. (Customs can also mean traditions.)', 'impuestos por llevar productos a un país.', 'مالیه‌ای که برای آوردنِ مال به یک کشور می‌دهند.'],
    ['telegraph', 'telégrafo', 'a machine that sends short messages through a wire.', 'una máquina que envía mensajes cortos por un cable.', 'دستگاهی که پیام‌های کوتاه را از راهِ سیم می‌فرستد.'],
    ['opium', 'opio', 'a strong drug. People can’t stop taking it.', 'una droga fuerte. La gente no puede dejarla.', 'یک مادهٔ مخدرِ قوی که ترک کردنش سخت است.'],
    ['addicted', 'adicta|adictas|adicto|adictos', 'when you can’t stop taking a drug.', 'cuando no puedes dejar una droga.', 'وقتی نمی‌توانی یک مادهٔ مخدر را ترک کنی.'],
    ['treaty|treaties', 'tratado|tratados', 'a written promise between countries.', 'una promesa escrita entre países.', 'یک قولِ نوشته‌شده میانِ کشورها.'],
    ['estate|estates', 'finca|fincas', 'a very big farm with one owner.', 'una granja muy grande con un dueño.', 'یک زمینِ بسیار بزرگ که یک صاحب دارد.'],
    ['auction', 'subasta', 'a sale where the highest price wins.', 'una venta donde gana el precio más alto.', 'فروشی که بلندترین قیمت در آن برنده می‌شود.'],
    ['governor', 'gobernador', 'the person who rules a colony or a region.', 'la persona que gobierna una colonia o región.', 'کسی که بر یک مستعمره یا ولایت حکومت می‌کند.'],
    ['exile|exiled', 'exilio|exiliado|exiliada|desterrado', 'when someone is forced to leave their country.', 'cuando obligan a alguien a dejar su país.', 'وقتی کسی را مجبور می‌کنند کشورش را ترک کند.'],
    ['rebellion', 'rebelión', 'a fight against the people who rule.', 'una lucha contra los que gobiernan.', 'جنگ در برابرِ کسانی که حکومت می‌کنند.'],
    ['protectorate', 'protectorado', 'a land that a stronger country controls.', 'una tierra que controla un país más fuerte.', 'سرزمینی که یک کشورِ قوی‌تر آن را کنترل می‌کند.'],
    ['quota|quotas', 'cuota|cuotas', 'the amount you must bring or make.', 'la cantidad que debes traer o hacer.', 'اندازه‌ای که باید بیاوری یا بسازی.'],
    ['hostage|hostages', 'rehén|rehenes', 'a person kept prisoner until others obey.', 'una persona presa hasta que otros obedezcan.', 'کسی که زندانی می‌شود تا دیگران اطاعت کنند.'],
    ['ivory', 'marfil', 'the hard white part of an elephant’s tusk.', 'la parte blanca y dura del colmillo de un elefante.', 'دندانِ سفید و سختِ فیل.'],
    ['porter|porters', 'cargador|cargadores|porteador|porteadores', 'a person who carries heavy things for work.', 'una persona que carga cosas pesadas.', 'کسی که کارش بردنِ بارِ سنگین است.'],
    ['reformer|reformers', 'reformador|reformadores|reformista|reformistas', 'a person who works to make laws fairer.', 'una persona que trabaja para hacer leyes más justas.', 'کسی که می‌کوشد قانون‌ها عادلانه‌تر شوند.'],
    ['enslaved', 'esclavizadas|esclavizados', 'forced to work with no pay and no freedom.', 'obligado a trabajar sin pago y sin libertad.', 'کسی که بدونِ مزد و آزادی مجبور به کار است.'],
    ['proclamation', 'proclamación|proclama', 'an important message for all the people.', 'un mensaje importante para todo el pueblo.', 'یک پیامِ مهم برای همهٔ مردم.'],
    ['Crown', 'Corona', 'the king or queen, and their government.', 'el rey o la reina, y su gobierno.', 'پادشاه یا ملکه و حکومتِ او.'],
    ['cartridge|cartridges', 'cartucho|cartuchos', 'a paper tube with the powder and bullet for a gun.', 'un tubo de papel con la pólvora y la bala de un fusil.', 'یک لولهٔ کاغذی با باروت و گلولهٔ تفنگ.'],
    ['resistance', 'resistencia', 'fighting back; saying no to a ruler.', 'luchar y decir no al que gobierna.', 'ایستادگی؛ «نه» گفتن به حاکم.'],
    ['conquest', 'conquista', 'taking a land by force.', 'tomar una tierra por la fuerza.', 'گرفتنِ یک سرزمین به زور.'],
    ['annexed|annex', 'anexó|anexar|anexaron', 'took a land and made it part of another country.', 'tomó una tierra y la hizo parte de otro país.', 'سرزمینی را گرفت و بخشِ کشورِ دیگر ساخت.'],
    ['warship|warships', 'barco de guerra|barcos de guerra', 'a ship with guns, for fighting.', 'un barco con cañones, para pelear.', 'یک کشتی با توپ برای جنگ.'],
    ['samurai', 'samurái', 'a soldier of old Japan. He had a sword and worked for a lord.', 'un soldado del Japón antiguo. Tenía una espada y servía a un señor.', 'یک سرباز جاپان قدیم که شمشیر داشت و برای یک خان کار می‌کرد.'],
    ['ribbon', 'cinta', 'a long, thin piece of cloth for the hair.', 'una tira de tela larga y fina para el pelo.', 'یک توتهٔ دراز و باریک تکه برای موی.'],
    ['excuse|excuses', 'excusa|excusas', 'a reason people give when they do something wrong.', 'una razón que la gente da cuando hace algo malo.', 'دلیلی که مردم وقتی کار بدی می‌کنند می‌آورند.'],
    ['silver', 'plata', 'a metal used as money. China sold tea for silver. Then opium took the silver out again.', 'un metal que se usaba como dinero. China vendía té por plata. Después el opio se llevó la plata otra vez.', 'فلزی که مثل پول استفاده می‌شد. چین چای را به نقره می‌فروخت. بعد تریاک نقره را دوباره بیرون برد.'],
    ['conscience', 'conciencia', 'the voice inside you that tells you what is right and wrong.', 'la voz dentro de ti que te dice qué está bien y qué está mal.', 'صدای درونت که به تو می‌گوید چه درست است و چه نادرست.'],
    ['poison', 'veneno', 'something that makes you very sick or kills you.', 'algo que te enferma mucho o te mata.', 'چیزی که تو را بسیار مریض می‌کند یا می‌کشد.'],
    ['missionary', 'misionero', 'a person who travels to teach their religion.', 'una persona que viaja para enseñar su religión.', 'کسی که برای یاد دادن دین خود سفر می‌کند.'],
    ['sacred', 'sagrado|sagrada', 'very holy and important to a people.', 'muy santo e importante para un pueblo.', 'مقدس و بسیار مهم برای یک مردم.'],
    ['wheelhouse', '', 'the small room where a person steers the ship.', 'el cuarto pequeño donde se maneja el barco.', 'اتاقِ کوچکی که از آن کشتی را می‌رانند.'],
    ['gangplank', 'pasarela', 'a board you walk on to get on a ship.', 'una tabla para subir a un barco.', 'تخته‌ای که از رویش به کشتی می‌روند.'],
    ['cargo hold', 'bodega', 'the room for heavy things at the bottom of a ship.', 'el lugar para la carga en el fondo del barco.', 'جای بار در پایینِ کشتی.'],
    ['cargo', 'carga', 'the things a ship or train carries.', 'las cosas que lleva un barco o un tren.', 'چیزهایی که کشتی یا ریل می‌برد.'],
    ['locomotive|locomotives', 'locomotora|locomotoras', 'the engine that pulls a train.', 'la máquina que tira de un tren.', 'ماشینی که ریل را می‌کشد.'],
    ['customs union', 'unión aduanera', 'states that trade with no border taxes.', 'estados que comercian sin impuestos en la frontera.', 'ایالت‌هایی که بدونِ مالیهٔ سرحدی تجارت می‌کنند.'],
    ['proclaimed', 'proclamó|proclamaron|proclamado', 'told everyone in an official way.', 'anunció a todos de forma oficial.', 'به طورِ رسمی به همه اعلام کرد.'],
    ['confederation', 'confederación', 'a loose group of states that help each other.', 'un grupo de estados que se ayudan.', 'گروهی از ایالت‌ها که به هم کمک می‌کنند.'],
    ['advertisement', 'anuncio', 'a paper or picture that tries to sell something.', 'un papel o dibujo que quiere vender algo.', 'کاغذ یا تصویری که می‌خواهد چیزی بفروشد.'],
    ['tenement|tenements', '', 'a crowded building with many poor families.', 'un edificio lleno de muchas familias pobres.', 'ساختمانِ شلوغ با خانواده‌های فقیر.'],
    ['Reichstag', '', 'the German parliament.', 'el parlamento alemán.', 'پارلمانِ آلمان.'],
    ['urbanization', 'urbanización', 'when many people move to cities.', 'cuando mucha gente se muda a las ciudades.', 'وقتی مردمِ زیادی به شهرها می‌روند.'],
    ['cottage industry', '', 'making things at home, by hand.', 'hacer cosas en casa, a mano.', 'ساختنِ چیزها در خانه، با دست.'],
    ['dispatch|dispatches', '', 'a short report from a faraway place.', 'un informe corto desde un lugar lejano.', 'یک گزارشِ کوتاه از یک جای دور.']
  ];
  const lang = () => ['en', 'es', 'fa'].indexOf(document.documentElement.lang) > 0 ? ['en', 'es', 'fa'].indexOf(document.documentElement.lang) : 0;
  const low = s => s.toLowerCase().replace(/[.,;:!?“”"]/g, '').trim();
  const finders = {};
  function finder(l) { // one search for all words of a language, longest first
    if (finders[l]) return finders[l]; const map = {};
    if (l < 2) LIST.forEach(w => w[l].split('|').filter(Boolean).forEach(f => { map[low(f)] = { name: l ? f : w[0].split('|')[0], def: w[2 + l], key: w[0] }; }));
    const all = Object.keys(map).sort((a, b) => b.length - a.length);
    return finders[l] = { map, re: all.length ? new RegExp('(?<![\\p{L}’-])(?:' + all.join('|') + ')(?![\\p{L}])', 'giu') : null };
  }
  const bold = {}; // "Words to know" of the stories that have been opened
  const flashback = G.flashback;
  G.flashback = function (def, cb) { ((def.recap || {}).terms || []).forEach(t => { if (!/^england-/.test(def.id || '')) bold[t[0]] = t[1]; }); return flashback.call(this, def, cb); };
  function forBold(text) {
    const t = low(text); if (t.length < 3) return null;
    for (const k in bold) { const n = low(G.tr(k)); if (n === t || n + 's' === t || t + 's' === n) return { name: G.tr(k), def: G.tr(bold[k]), key: k }; }
    return null;
  }
  function mark(box) {
    if (!box || box.querySelector('.hw')) return;
    const l = lang(), f = finder(l), used = new Set();
    const dress = (el, w) => { used.add(w.key); el.classList.add('hw'); el.onclick = e => { const now = box.parentElement.querySelector('.hwsay'); if (now && now.dataset.k === w.key) return; /* the meaning is open: the next click goes on with the talk, like everywhere else in the box */ e.stopPropagation(); show(box, w); }; };
    box.querySelectorAll('b').forEach(b => { const w = f.map[low(b.textContent)] || forBold(b.textContent); if (w) dress(b, w); });
    if (!f.re) return;
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), nodes = []; let n; while (n = walk.nextNode()) if (!n.parentElement.closest('.hw,button,.bi')) nodes.push(n);
    nodes.forEach(node => {
      const s = node.data; f.re.lastIndex = 0; let m, at = 0, out = null;
      while (m = f.re.exec(s)) {
        const w = f.map[low(m[0])]; if (!w || used.has(w.key)) continue;
        out = out || document.createDocumentFragment(); out.append(s.slice(at, m.index)); const el = document.createElement('span'); el.textContent = m[0]; dress(el, w); out.append(el); at = m.index + m[0].length;
      }
      if (out) { out.append(s.slice(at)); node.replaceWith(out); }
    });
  }
  function show(box, w) {
    const old = box.parentElement.querySelector('.hwsay'); if (old) old.remove();
    const say = document.createElement('div'); say.className = 'hwsay'; say.dataset.k = w.key; say.setAttribute('role', 'status'); say.onclick = e => { e.stopPropagation(); say.remove(); };
    const b = document.createElement('b'); b.textContent = w.name; say.append('📖 ', b, ': ' + w.def); box.after(say); G.sfx('talk');
    if (!G.S.f.knowsWords) { G.S.f.knowsWords = 1; G.save(); }
  }
  // W goes through the dotted words of the line, one after the other
  G.nextWord = () => {
    const box = [$('talktext'), $('fbtext')].find(b => b && b.offsetParent !== null), list = box ? [...box.querySelectorAll('.hw')] : []; if (!list.length) return false;
    const at = list.findIndex(w => w.classList.contains('open')); list.forEach(w => w.classList.remove('open')); const say = box.parentElement.querySelector('.hwsay'); if (say) say.remove();
    const next = list[at + 1]; if (next) { next.classList.add('open'); next.onclick({ stopPropagation() { } }); } return true;
  };
  G.hardWord = t => finder(0).map[low(t)] || null;
  let told = 0;
  function look(box) {
    if (!box) return; const say = box.parentElement.querySelector('.hwsay'); if (say) say.remove(); // a new line: the old meaning goes away
    mark(box);
    if (!told && box.querySelector('.hw') && !G.S.f.knowsWords && !(navigator.webdriver && !window.__word)) { // until the first word is opened, say what the dots are for (once a visit)
      told = 1; const tip = document.createElement('div'); tip.className = 'hwsay tip'; tip.textContent = '👆 ' + G.tr(G.phone ? 'Click a word with dots to see what it means.' : 'Click a word with dots (or press W) to see what it means.'); box.after(tip);
    }
  }
  const watch = new MutationObserver(list => {
    const boxes = new Set(); list.forEach(m => { const t = m.target; if (t.id === 'talktext' || t.id === 'fbtext') boxes.add(t); if (![...m.addedNodes].some(n => n.nodeType === 1 && n.classList.contains('hw'))) return; boxes.delete(t); });
    boxes.forEach(look);
  });
  watch.observe($('talktext'), { childList: true }); if ($('flash')) watch.observe($('flash'), { childList: true, subtree: true });
  const T = window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  T['Click a word with dots to see what it means.'] = { en: 'Click a word with dots to see what it means.', es: 'Haz clic en una palabra con puntos para ver qué significa.', fa: 'روی یک کلمهٔ نقطه‌دار کلیک کن تا معنایش را ببینی.' };
  T['Click a word with dots (or press W) to see what it means.'] = { en: 'Click a word with dots (or press W) to see what it means.', es: 'Haz clic en una palabra con puntos (o pulsa W) para ver qué significa.', fa: 'روی یک کلمهٔ نقطه‌دار کلیک کن (یا W را بزن) تا معنایش را ببینی.' };
})();
