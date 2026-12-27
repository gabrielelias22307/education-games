/* Classroom extras (Gabriel 2026-12-23): an Earth Science objective on the whiteboard, a close-up of the board
   with a student's stick-figure doodle of bald Mr. Elias, and funny lines on the things in the room.
   Look-only spots are added after the walls are built, so they never change where Davis can walk.
   A spot's look can be a list: each click shows the next line. */
(function () {
  const G = window.G, sc = G.scenes && G.scenes.hub; if (!sc) return;
  const d = sc.def, T = 40;
  const DOOR = 'Class is not over yet. Nice try, Davis.';
  const OBJ = 'Objective: I can explain how water moves through the water cycle.';
  const STEPS = ['Evaporation', 'Condensation', 'Precipitation', 'Collection'];
  const cycle = lines => { let i = 0; return () => lines[i++ % lines.length]; };

  function boardCloseup() {
    const t = G.tr;
    const shine = [-60, -35, -10, 15, 40, 65].map(a => { const r = a * Math.PI / 180, x1 = 470 + Math.sin(r) * 34, y1 = 112 - Math.cos(r) * 34, x2 = 470 + Math.sin(r) * 54, y2 = 112 - Math.cos(r) * 54; return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`; }).join('');
    G.panel(`<div class="board-close" style="background:#fbfbf6;border:10px solid #b9bec4;border-radius:6px;padding:10px 14px;font-family:'Comic Sans MS','Chalkboard SE','Marker Felt',cursive;color:#1d3f9e">
      <div style="font-size:1.15em;font-weight:bold;color:#1d3f9e">${t('Earth Science')} · ${t('Today')}</div>
      <div style="font-size:1.05em;margin:4px 0 6px">${t(OBJ)}</div>
      <svg viewBox="0 0 600 230" style="width:100%;height:auto" role="img" aria-label="${t('A water cycle drawn in marker, and a stick figure of a bald teacher')}">
        <g fill="none" stroke="#1d3f9e" stroke-width="3" stroke-linecap="round">
          <circle cx="60" cy="50" r="22" stroke="#e0a100"/><path d="M60 14v-8M60 94v-8M24 50h-8M104 50h-8M35 25l-6-6M91 81l-6-6M35 75l-6 6M91 19l-6 6" stroke="#e0a100"/>
          <path d="M150 70c-18 0-22-24-4-26 4-16 30-16 34 0 18-2 20 26 2 26z"/><path d="M262 66c-18 0-22-24-4-26 4-16 30-16 34 0 18-2 20 26 2 26z"/>
          <path d="M20 205c60-22 120-22 180 0s120 22 180 0" stroke="#2a8fd6"/>
          <path d="M120 185c-6-40 0-70 16-100" marker-end="url(#ah)"/><path d="M200 60h40" marker-end="url(#ah)"/>
          <path d="M290 90l-8 14M300 92l-8 14M280 90l-8 14" stroke="#2a8fd6"/><path d="M300 120c10 30 10 50 0 70" marker-end="url(#ah)"/>
        </g>
        <defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1d3f9e"/></marker></defs>
        <g font-size="15" fill="#1d3f9e">
          <text x="70" y="140">${t('Evaporation')}</text><text x="185" y="36">${t('Condensation')}</text><text x="315" y="150">${t('Precipitation')}</text><text x="150" y="226">${t('Collection')}</text>
        </g>
        <g fill="none" stroke="#c4262e" stroke-width="3" stroke-linecap="round">
          <circle cx="470" cy="112" r="24"/>${shine}
          <circle cx="462" cy="108" r="2" fill="#c4262e"/><circle cx="478" cy="108" r="2" fill="#c4262e"/><path d="M461 121q9 7 18 0"/>
          <path d="M470 136v50M470 150l-24 18M470 150l26-20M470 186l-18 30M470 186l18 30"/>
          <path d="M556 62l-46 32" marker-end="url(#ahr)"/>
        </g>
        <defs><marker id="ahr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c4262e"/></marker></defs>
        <text x="540" y="50" font-size="16" fill="#c4262e">Mr. Elias</text>
        <text x="420" y="226" font-size="13" fill="#c4262e">${t('(history is next door)')}</text>
      </svg>
      <div style="font-size:.85em;color:#555">${t('Someone drew on the board again. It wasn’t me. Probably.')}</div>
    </div>`);
  }

  // narrow the whiteboard to the painted board; the rest of the wall gets its own spots
  const board = d.rects.find(r => r.label === 'Whiteboard');
  if (board) { board.label = 'Whiteboard'; board.look = OBJ; board.act = boardCloseup; }
  const wallFirst = d.rects.indexOf(board);
  const spots = [
    { t: 'W', x: 12, y: 2, w: 9, h: 5, label: 'Whiteboard', look: OBJ, act: boardCloseup },
    { t: 'W', x: 9, y: 2, w: 2, h: 5, label: 'Globe', look: cycle([
      'A globe. I spun it and put my finger down. Antarctica. Again.',
      'Seventy-one percent of this globe is blue. That’s a lot of water cycle.',
      'Somebody put a sticker on Alexandria that says “YOU ARE HERE.” Thanks.'
    ]) },
    { t: 'W', x: 21, y: 1, w: 5, h: 5, label: 'World map', look: cycle([
      'A world map. Half the places on it had different names in 1886. The terrarium knows.',
      'Someone drew a tiny terrarium on Delhi in pencil. Was that me?'
    ]) },
    { t: 'W', x: 4, y: 1, w: 4, h: 5, label: 'Bookshelf', look: cycle([
      'Earth Science textbooks. Nobody has opened them since 2019. They still smell new.',
      'There’s a book called “Rocks for Jocks.” I feel personally attacked.'
    ]) },
    { t: 'W', x: 2, y: 2, w: 2, h: 2, label: 'Mountain picture', look: 'A painting of mountains. Ms. Coughlin says every mountain is just a really slow rock.' },
    { t: 'z', x: 13, y: 10, w: 5, h: 4, label: 'Rock sample', look: cycle([
      'A rock. It’s been sitting here longer than this school. Respect.',
      'Ms. Coughlin says this rock is 300 million years old. It looks great for its age.',
      'I named the rock Dwayne.',
      'I tried to lick the rock to see the crystals. Geologists really do that. Jaylen saw me.'
    ]) },
    { t: 'z', x: 6, y: 10, w: 5, h: 4, label: 'Lab table', look: cycle([
      'Two textbooks and a sink. The sink smells like old experiments.',
      'Somebody carved “GEOLOGY ROCKS” into the table. Classic.'
    ]) },
    { t: 'z', x: 24, y: 10, w: 5, h: 4, label: 'Lab table', look: 'There’s gum under this table. Fossilized gum. Basically a sedimentary layer.' },
    { t: 'z', x: 6, y: 15, w: 5, h: 4, label: 'Lab table', look: 'This sink only makes hot water. Or no water. Never both.' },
    { t: 'z', x: 13, y: 15, w: 5, h: 4, label: 'Lab table', look: 'A worksheet on the water cycle. Someone wrote “evaporation = when you leave class early.”' },
    { t: 'z', x: 24, y: 15, w: 5, h: 4, label: 'Lab table', look: 'A safety goggle with a smiley face drawn on it. Safety first.' },
    { t: 'z', x: 1, y: 10, w: 3, h: 12, label: 'Plants and books', look: cycle([
      'A plant that is doing way better than the terrarium. Or way worse. Hard to tell.',
      'More books. One is called “Volcanoes and You.” Me and volcanoes are not close.'
    ]) }
  ];
  // spots go before the old wall-wide whiteboard, so the narrow ones are found first
  d.rects.splice(Math.max(0, wallFirst), 0, ...spots, { t: 'c', x: 16, y: 20, w: 3, h: 3, label: 'Classroom door', look: DOOR, say: true });
  if (board) { board.label = ''; board.look = ''; board.act = null; }

  // the Teacher's desk and rock shelf get more lines
  const more = { 'Teacher’s desk': [
      'Stacks of graded lab reports. One has a gold star. Not mine.',
      'Ms. Coughlin’s coffee mug says “I’m a little bit boulder today.”',
      'A sticky note: “Ask Mr. Elias to return my stapler.” Drama.'
    ], 'Rock shelf': [
      'Rock samples: granite, basalt, a lump of coal. Coal… that’s what ran the steam engines.',
      'Obsidian. Volcanic glass. It looks like something out of a video game.',
      'A label says “Do not touch the pumice.” Everyone has touched the pumice.'
    ], 'Windows': [
      'Old Town Alexandria outside, and the river beyond it.',
      'Rain clouds over the Potomac. Condensation, right on schedule.'
    ] };
  d.rects.forEach(r => { if (more[r.label] && typeof r.look === 'string') r.look = cycle(more[r.label]); });

  // the objective is written on the board in the room itself, with a tiny doodle in the corner
  const over = d.drawOver;
  d.drawOver = function (c, t) {
    if (over) over.call(this, c, t);
    c.save();
    c.fillStyle = '#1d3f9e'; c.textAlign = 'left'; c.textBaseline = 'top';
    c.font = 'bold 15px "Comic Sans MS", "Chalkboard SE", cursive'; c.fillText(G.tr('Earth Science'), 498, 110);
    c.font = '13px "Comic Sans MS", "Chalkboard SE", cursive';
    const words = G.tr(OBJ).split(' '); let line = '', y = 132;
    words.forEach(w => { if (c.measureText(line + w).width > 230) { c.fillText(line, 498, y); line = ''; y += 17; } line += w + ' '; }); c.fillText(line, 498, y);
    // Mr. Elias, very small
    c.strokeStyle = '#c4262e'; c.lineWidth = 2; c.beginPath(); c.arc(775, 140, 9, 0, 7); c.stroke();
    [-50, -15, 20, 55].forEach(a => { const r = a * Math.PI / 180; c.beginPath(); c.moveTo(775 + Math.sin(r) * 12, 140 - Math.cos(r) * 12); c.lineTo(775 + Math.sin(r) * 19, 140 - Math.cos(r) * 19); c.stroke(); });
    c.beginPath(); c.moveTo(775, 149); c.lineTo(775, 172); c.moveTo(765, 158); c.lineTo(786, 154); c.moveTo(775, 172); c.lineTo(768, 186); c.moveTo(775, 172); c.lineTo(782, 186); c.stroke();
    c.restore();
  };

  /* Spanish and Dari (drafted by Claude; needs a native-speaker check like the rest) */
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  [
    ['Earth Science', 'Ciencias de la Tierra', 'علوم زمین'], ['Today', 'Hoy', 'امروز'],
    [OBJ, 'Objetivo: puedo explicar cómo se mueve el agua en el ciclo del agua.', 'هدف: می‌توانم توضیح بدهم که آب در چرخهٔ آب چطور حرکت می‌کند.'],
    ['Evaporation', 'Evaporación', 'تبخیر'], ['Condensation', 'Condensación', 'میعان'], ['Precipitation', 'Precipitación', 'بارش'], ['Collection', 'Acumulación', 'جمع شدن'],
    ['A water cycle drawn in marker, and a stick figure of a bald teacher', 'Un ciclo del agua dibujado con marcador y un muñeco de palitos de un profesor calvo', 'چرخهٔ آب که با ماژیک کشیده شده، و یک آدمک چوبی از یک معلم کل'],
    ['(history is next door)', '(Historia es aquí al lado)', '(تاریخ همین پهلو است)'],
    ['Someone drew on the board again. It wasn’t me. Probably.', 'Alguien dibujó en la pizarra otra vez. No fui yo. Creo.', 'باز کسی روی تخته نقاشی کرده. من نبودم. شاید.'],
    ['Globe', 'Globo terráqueo', 'کرهٔ جغرافیه'], ['World map', 'Mapa del mundo', 'نقشهٔ جهان'], ['Bookshelf', 'Estante', 'الماری کتاب'],
    ['Mountain picture', 'Cuadro de montañas', 'تصویر کوه‌ها'], ['Rock sample', 'Muestra de roca', 'نمونهٔ سنگ'], ['Lab table', 'Mesa de laboratorio', 'میز لابراتوار'], ['Plants and books', 'Plantas y libros', 'گیاه‌ها و کتاب‌ها'],
    ['A globe. I spun it and put my finger down. Antarctica. Again.', 'Un globo terráqueo. Lo hice girar y puse el dedo. La Antártida. Otra vez.', 'یک کرهٔ جغرافیه. چرخاندمش و انگشتم را گذاشتم. قطب جنوب. باز هم.'],
    ['Seventy-one percent of this globe is blue. That’s a lot of water cycle.', 'El setenta y uno por ciento de este globo es azul. Eso es mucho ciclo del agua.', 'هفتاد و یک فیصد این کره آبی است. این خیلی چرخهٔ آب است.'],
    ['Somebody put a sticker on Alexandria that says “YOU ARE HERE.” Thanks.', 'Alguien puso una etiqueta en Alexandria que dice “ESTÁS AQUÍ”. Gracias.', 'کسی روی الکساندریا یک ستیکر چسپانده که می‌گوید «تو این‌جا هستی». تشکر.'],
    ['A world map. Half the places on it had different names in 1886. The terrarium knows.', 'Un mapa del mundo. La mitad de estos lugares tenían otros nombres en 1886. El terrario lo sabe.', 'یک نقشهٔ جهان. نیمی از جاهای آن در ۱۸۸۶ نام‌های دیگری داشتند. باغچهٔ شیشه‌ای می‌داند.'],
    ['Someone drew a tiny terrarium on Delhi in pencil. Was that me?', 'Alguien dibujó un terrario diminuto sobre Delhi con lápiz. ¿Fui yo?', 'کسی با پنسل یک باغچهٔ شیشه‌ای کوچک روی دهلی کشیده. من بودم؟'],
    ['Earth Science textbooks. Nobody has opened them since 2019. They still smell new.', 'Libros de Ciencias de la Tierra. Nadie los abre desde 2019. Todavía huelen a nuevo.', 'کتاب‌های علوم زمین. از ۲۰۱۹ کسی بازشان نکرده. هنوز بوی نو می‌دهند.'],
    ['There’s a book called “Rocks for Jocks.” I feel personally attacked.', 'Hay un libro que se llama “Rocas para deportistas”. Me siento atacado.', 'یک کتاب به نام «سنگ‌ها برای ورزشکارها» است. احساس می‌کنم به من طعنه می‌زند.'],
    ['A painting of mountains. Ms. Coughlin says every mountain is just a really slow rock.', 'Un cuadro de montañas. La profesora Coughlin dice que cada montaña es solo una roca muy lenta.', 'نقاشی کوه‌ها. خانم کافلین می‌گوید هر کوه فقط یک سنگ خیلی آهسته است.'],
    ['A rock. It’s been sitting here longer than this school. Respect.', 'Una roca. Lleva aquí más tiempo que esta escuela. Respeto.', 'یک سنگ. از این مکتب هم بیشتر این‌جا بوده. احترام.'],
    ['Ms. Coughlin says this rock is 300 million years old. It looks great for its age.', 'La profesora Coughlin dice que esta roca tiene 300 millones de años. Se ve muy bien para su edad.', 'خانم کافلین می‌گوید این سنگ ۳۰۰ میلیون سال عمر دارد. برای سنش خیلی خوب مانده.'],
    ['I named the rock Dwayne.', 'Le puse Dwayne a la roca.', 'اسم سنگ را دواین گذاشتم.'],
    ['I tried to lick the rock to see the crystals. Geologists really do that. Jaylen saw me.', 'Intenté lamer la roca para ver los cristales. Los geólogos de verdad hacen eso. Jaylen me vio.', 'خواستم سنگ را لیس بزنم تا کرستال‌ها را ببینم. زمین‌شناس‌ها واقعاً این کار را می‌کنند. جیلن مرا دید.'],
    ['Two textbooks and a sink. The sink smells like old experiments.', 'Dos libros y un lavabo. El lavabo huele a experimentos viejos.', 'دو کتاب درسی و یک دست‌شویی. دست‌شویی بوی آزمایش‌های کهنه می‌دهد.'],
    ['Somebody carved “GEOLOGY ROCKS” into the table. Classic.', 'Alguien grabó “LA GEOLOGÍA ES LO MÁXIMO” en la mesa. Un clásico.', 'کسی روی میز کنده: «زمین‌شناسی عالی است». همیشگی.'],
    ['There’s gum under this table. Fossilized gum. Basically a sedimentary layer.', 'Hay chicle debajo de esta mesa. Chicle fosilizado. Básicamente una capa sedimentaria.', 'زیر این میز ساجق چسپیده. ساجق فسیل‌شده. تقریباً یک لایهٔ رسوبی.'],
    ['This sink only makes hot water. Or no water. Never both.', 'Este lavabo solo da agua caliente. O nada de agua. Nunca las dos.', 'این دست‌شویی فقط آب گرم می‌دهد. یا هیچ آب. هیچ وقت هر دو.'],
    ['A worksheet on the water cycle. Someone wrote “evaporation = when you leave class early.”', 'Una hoja sobre el ciclo del agua. Alguien escribió “evaporación = cuando te vas temprano de clase”.', 'یک ورق کار دربارهٔ چرخهٔ آب. کسی نوشته: «تبخیر = وقتی زودتر از صنف می‌روی».'],
    ['A safety goggle with a smiley face drawn on it. Safety first.', 'Unas gafas de seguridad con una carita feliz dibujada. La seguridad es primero.', 'یک عینک ایمنی که رویش صورت خندان کشیده‌اند. اول ایمنی.'],
    ['A plant that is doing way better than the terrarium. Or way worse. Hard to tell.', 'Una planta que está mucho mejor que el terrario. O mucho peor. Es difícil saber.', 'یک گیاه که از باغچهٔ شیشه‌ای خیلی بهتر است. یا خیلی بدتر. معلوم نیست.'],
    ['More books. One is called “Volcanoes and You.” Me and volcanoes are not close.', 'Más libros. Uno se llama “Los volcanes y tú”. Los volcanes y yo no somos amigos.', 'کتاب‌های بیشتر. یکی نامش «آتش‌فشان‌ها و تو» است. من و آتش‌فشان‌ها رفیق نیستیم.'],
    ['Ms. Coughlin’s coffee mug says “I’m a little bit boulder today.”', 'La taza de café de la profesora Coughlin dice “Hoy me siento un poco más roca”.', 'روی پیالهٔ قهوهٔ خانم کافلین نوشته: «امروز یک کمی سنگ‌تر هستم».'],
    ['A sticky note: “Ask Mr. Elias to return my stapler.” Drama.', 'Una nota adhesiva: “Pedirle al señor Elias que me devuelva la engrapadora”. Drama.', 'یک یادداشت چسپکی: «از آقای الیاس بخواه منگنه‌ام را پس بدهد.» درامه.'],
    ['Obsidian. Volcanic glass. It looks like something out of a video game.', 'Obsidiana. Vidrio volcánico. Parece algo sacado de un videojuego.', 'ابسیدین. شیشهٔ آتش‌فشانی. مثل چیزی از یک بازی ویدیویی است.'],
    ['A label says “Do not touch the pumice.” Everyone has touched the pumice.', 'Una etiqueta dice “No tocar la piedra pómez”. Todos han tocado la piedra pómez.', 'یک برچسپ می‌گوید «به سنگ پا دست نزنید.» همه به سنگ پا دست زده‌اند.'],
    ['Rain clouds over the Potomac. Condensation, right on schedule.', 'Nubes de lluvia sobre el Potomac. Condensación, justo a tiempo.', 'ابرهای باران بالای دریای پوتومک. میعان، درست سر وقت.']
  ].forEach(([en, es, fa]) => { window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
