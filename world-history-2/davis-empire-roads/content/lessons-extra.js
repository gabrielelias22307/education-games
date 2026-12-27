/* Davis Unit 4 · more from "Davis and the Dispatches" (2026-12-20, Claude):
   1. "What do you think will happen?" before each storyteller flashback, like the Dispatches "interpret" step.
      One question, three answers, kind feedback for each; no answer is wrong. Saved and exported.
   2. A short primary-source quote in each recap ("A voice from the time"), accurately attributed.
      (Word chips for the recap words are drawn by engine/flashback.js.)
   3. Davis's family thread from Dispatches: his family is from Zimbabwe. Said once, on first arrival on the Gold Coast.
   Sources checked 2026-12-20:
   - Engels, The Condition of the Working Class in England (1845), dedication "To the Working-Classes of Great Britain" (marxists.org).
   - Naoroji, "The Poverty of India" (1878), via scalar.lehigh.edu/kiplings (The Kiplings and India collection).
   - Yaa Asantewaa's war speech, 1900, as remembered in Asante oral tradition (quoted in en.wikipedia.org/wiki/Ashanti_Uprising).
   - George Washington Williams, "An Open Letter to His Serene Majesty Leopold II" (1890), via blackpast.org. */
(function () {
  const G = window.G, S = G.S;
  const auto = () => window.__forceCutscenes || !(navigator.webdriver || /[?&]nocutscenes\b/.test(location.search));

  const PREDICT = {
    manchester: { who: 'Martha', before: 'Before Martha’s story, I predicted:',
      q: 'Martha worked in a cotton mill when she was a girl. What do you think her days were like?',
      a: ['Long hours, and danger at the machines', 'Short days and good pay', 'Mostly school and play'] },
    delhi: { who: 'Sushila', before: 'Before Sushila’s story, I predicted:',
      q: 'Sushila weaves cloth by hand. What do you think happened to weavers like her when cheap machine cloth came from Britain?',
      a: ['They got rich selling more cloth', 'They lost customers and work', 'Nothing changed for them'] },
    tea: { who: 'Mira', before: 'Before Mira’s story, I predicted:',
      q: 'Mira grew up on a tea plantation. Who do you think got most of the money from the tea?',
      a: ['The pickers who did the work', 'Everyone shared it equally', 'The British company owners'] },
    goldcoast: { who: 'Nana Ama', before: 'Before Nana Ama’s story, I predicted:',
      q: 'In 1900 the British governor demanded the Golden Stool, the sacred symbol of the Asante people. What do you think the Asante did?',
      a: ['They fought to protect it', 'They handed it over', 'They sold it to Britain'] },
    congo: { who: 'Mama Nsimba', before: 'Before Mama Nsimba’s story, I predicted:',
      q: 'Leopold’s agents made every village bring in wild rubber. What do you think happened when a village could not bring enough?',
      a: ['They were given more time', 'They were punished cruelly', 'Nothing happened to them'] },
    berlin: { who: 'Frau Lindner', before: 'Before Frau Lindner’s story, I predicted:',
      q: 'For centuries the German people lived in dozens of separate states. How do you think they finally became one country?',
      a: ['By war, led by the strongest state', 'By a free vote of all the people', 'Another country joined them together'] }
  };
  const KIND = ['Good thinking. Listen to the story and see if it agrees.', 'Interesting guess. Listen closely to find out.', 'Maybe! Let’s listen and find out.'];

  const SOURCES = {
    manchester: { intro: 'Friedrich Engels worked in his family’s cotton-mill office in Manchester from 1842. He wrote to the workers:',
      quotes: ['I wanted to see you in your own homes, to observe you in your everyday life.'],
      cite: 'Friedrich Engels, The Condition of the Working Class in England, 1845' },
    delhi: { intro: 'Dadabhai Naoroji said British rule “drained” India’s wealth to Britain. He wrote about most Indians:',
      quotes: ['They do not get enough to provide the bare necessaries of life.'],
      cite: 'Dadabhai Naoroji, The Poverty of India, 1878' },
    goldcoast: { intro: 'When the Asante chiefs hesitated, Queen Mother Yaa Asantewaa spoke:',
      quotes: ['If you, the men of Ashanti, will not go forward, then we will.', 'We will fight till the last of us falls in the battlefields.'],
      cite: 'Yaa Asantewaa, 1900, as remembered in Asante tradition' },
    congo: { intro: 'George Washington Williams, an African American historian, traveled up the Congo River and wrote to King Leopold:',
      quotes: ['Your Majesty’s Government has sequestered their land, burned their towns, stolen their property.', 'All the crimes perpetrated in the Congo have been done in your name.'],
      cite: 'George Washington Williams, Open Letter to King Leopold II, 1890 (“sequestered” means seized)' },
    berlin: { intro: 'In 1862 Otto von Bismarck, the new leader of Prussia, told the parliament’s budget committee:',
      quotes: ['It is not by speeches and majority resolutions that the great questions of the time are decided … but by iron and blood.'],
      cite: 'Otto von Bismarck, speech to the Prussian budget committee, 30 September 1862' }
  };

  /* ---------- wrap the flashback: source in the recap, prediction first ---------- */
  const flashback = G.flashback;
  G.flashback = function (def, cb) {
    const id = def.id || 'delhi';
    if (SOURCES[id] && def.recap && !def.recap.source) def.recap.source = SOURCES[id];
    const P = PREDICT[id];
    S.predictions = S.predictions || {};
    const resuming = S.fbProgress && S.fbProgress.id === id;
    if (!P || S.predictions[id] || resuming || !auto()) return flashback(def, cb);
    G.choose('Your guess', P.q, P.a.map((text, i) => ({ text, fn: () => {
      S.predictions[id] = text; G.save();
      G.say([{ who: P.who, text: KIND[i] }], () => flashback(def, cb));
    } })));
  };

  const TELL = { manchester: 'manchester', delhi: 'delhi', tea: 'teahills', goldcoast: 'goldcoast', congo: 'congo', berlin: 'berlin' };
  if (!G.phone) Object.keys(TELL).forEach(id => {
    const scene = TELL[id], teller = G.scenes[scene] && G.scenes[scene].def.npcs.find(n => n.name === PREDICT[id].who); if (!teller) return;
    const talk = teller.talk;
    teller.talk = function () {
      const r = talk.apply(this, arguments), P = PREDICT[id], done = () => (S.predictions || {})[id] || S.f[G.PLACES[id].done] || G.sceneName !== scene;
      if (!auto() || done()) return r;
      const t = setInterval(() => {
        if (done() || G.flashbackId && G.flashbackId()) return clearInterval(t);
        if (G.busy() || G.csOpen && G.csOpen()) return;
        clearInterval(t);
        G.choose('Your guess', P.q, P.a.map((text, i) => ({ text, fn: () => { S.predictions = S.predictions || {}; S.predictions[id] = text; G.save(); G.say([{ who: P.who, text: 'Interesting guess. You will hear my story soon.' }]); } })));
      }, 150);
      return r;
    };
  });

  /* ---------- export: predictions go to the teacher too ---------- */
  const segs = G.exportSegments;
  if (segs) G.exportSegments = function (pending) {
    const rows = segs(pending), ps = Object.keys(PREDICT).filter(id => (S.predictions || {})[id]);
    if (ps.length) { rows.push({ text: '' }, { text: 'My predictions:' }); ps.forEach(id => rows.push({ text: G.tr(PREDICT[id].before) + ' ' + G.tr(S.predictions[id]) })); }
    return rows;
  };

  /* ---------- Davis's family (Dispatches): once, on the first Gold Coast arrival ---------- */
  const go = G.go;
  G.go = function (name, arg) {
    const r = go.apply(this, arguments);
    if (name === 'goldcoast' && !S.f.familyZim && auto()) {
      const t = setInterval(() => {
        if (G.busy() || (G.csOpen && G.csOpen())) return; // the arrival pictures come first
        clearInterval(t); if (G.sceneName !== 'goldcoast') return;
        S.f.familyZim = 1; G.save();
        G.say([{ who: 'Davis', text: 'Grandma’s family is from Zimbabwe, far to the south of here. In the 1890s, Cecil Rhodes’s company was taking land there too.' },
               { who: 'Davis', text: 'I never asked her about that. Maybe I should.' }]);
      }, 700);
    }
    return r;
  };

  /* Spanish and Dari (drafted by Claude 2026-12-20; needs a native-speaker check like the rest).
     Quotes are translated for reading help; the English original is the source. */
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  [
    ['A voice from the time', 'Una voz de la época', 'صدایی از آن زمان'],
    ['Words to know', 'Palabras para saber', 'کلمه‌هایی که باید بدانی'],
    ['Tap a word to see what it means.', 'Toca una palabra para ver qué significa.', 'روی یک کلمه بزن تا معنایش را ببینی.'],
    ['My predictions:', 'Mis predicciones:', 'پیش‌بینی‌های من:'],
    ['Good thinking. Listen to the story and see if it agrees.', 'Bien pensado. Escucha la historia y mira si coincide.', 'خوب فکر کردی. به داستان گوش بده و ببین با فکر تو جور می‌آید یا نه.'],
    ['Interesting guess. Listen closely to find out.', 'Una idea interesante. Escucha con atención para saberlo.', 'حدس جالبی است. با دقت گوش بده تا بفهمی.'],
    ['Maybe! Let’s listen and find out.', '¡Quizás! Escuchemos y lo sabremos.', 'شاید! بیا گوش بدهیم و ببینیم.'],
    ['Before Martha’s story, I predicted:', 'Antes de la historia de Martha, predije:', 'پیش از داستان مارتا، پیش‌بینی کردم:'],
    ['Martha worked in a cotton mill when she was a girl. What do you think her days were like?', 'Martha trabajó en una fábrica de algodón cuando era niña. ¿Cómo crees que eran sus días?', 'مارتا وقتی دختر کوچکی بود در یک کارخانهٔ پنبه کار می‌کرد. فکر می‌کنی روزهایش چطور بود؟'],
    ['Long hours, and danger at the machines', 'Horas largas y peligro en las máquinas', 'ساعت‌های طولانی و خطر کنار ماشین‌ها'],
    ['Short days and good pay', 'Días cortos y buena paga', 'روزهای کوتاه و مزد خوب'],
    ['Mostly school and play', 'Sobre todo escuela y juego', 'بیشتر مکتب و بازی'],
    ['Before Sushila’s story, I predicted:', 'Antes de la historia de Sushila, predije:', 'پیش از داستان سوشیلا، پیش‌بینی کردم:'],
    ['Sushila weaves cloth by hand. What do you think happened to weavers like her when cheap machine cloth came from Britain?', 'Sushila teje tela a mano. ¿Qué crees que les pasó a tejedoras como ella cuando llegó tela barata hecha a máquina desde Gran Bretaña?', 'سوشیلا با دست تکه می‌بافد. فکر می‌کنی وقتی تکهٔ ارزان ماشینی از بریتانیا آمد، به بافندگانی مثل او چه شد؟'],
    ['They got rich selling more cloth', 'Se hicieron ricas vendiendo más tela', 'با فروش تکهٔ بیشتر ثروتمند شدند'],
    ['They lost customers and work', 'Perdieron clientes y trabajo', 'مشتری و کارشان را از دست دادند'],
    ['Nothing changed for them', 'Nada cambió para ellas', 'برایشان هیچ چیز تغییر نکرد'],
    ['Before Mira’s story, I predicted:', 'Antes de la historia de Mira, predije:', 'پیش از داستان میرا، پیش‌بینی کردم:'],
    ['Mira grew up on a tea plantation. Who do you think got most of the money from the tea?', 'Mira creció en una plantación de té. ¿Quién crees que se quedaba con la mayor parte del dinero del té?', 'میرا در یک باغ چای بزرگ شد. فکر می‌کنی بیشتر پول چای به چه کسی می‌رسید؟'],
    ['The pickers who did the work', 'Las recolectoras que hacían el trabajo', 'چای‌چین‌هایی که کار می‌کردند'],
    ['Everyone shared it equally', 'Todos lo repartían por igual', 'همه به طور برابر تقسیم می‌کردند'],
    ['The British company owners', 'Los dueños británicos de la compañía', 'مالکان انگلیسی شرکت'],
    ['Before Nana Ama’s story, I predicted:', 'Antes de la historia de Nana Ama, predije:', 'پیش از داستان نانا آما، پیش‌بینی کردم:'],
    ['In 1900 the British governor demanded the Golden Stool, the sacred symbol of the Asante people. What do you think the Asante did?', 'En 1900 el gobernador británico exigió el Taburete Dorado, el símbolo sagrado del pueblo asante. ¿Qué crees que hicieron los asante?', 'در سال ۱۹۰۰ والی انگلیسی چوکی طلایی را خواست، نشان مقدس مردم آسانته. فکر می‌کنی آسانته چه کردند؟'],
    ['They fought to protect it', 'Lucharon para protegerlo', 'برای نگهداری آن جنگیدند'],
    ['They handed it over', 'Lo entregaron', 'آن را تحویل دادند'],
    ['They sold it to Britain', 'Se lo vendieron a Gran Bretaña', 'آن را به بریتانیا فروختند'],
    ['Before Frau Lindner’s story, I predicted:', 'Antes de la historia de Frau Lindner, predije:', 'پیش از داستان Frau Lindner، پیش‌بینی کردم:'],
    ['For centuries the German people lived in dozens of separate states. How do you think they finally became one country?', 'Durante siglos el pueblo alemán vivió en decenas de estados separados. ¿Cómo crees que por fin se convirtieron en un solo país?', 'مردم آلمان قرن‌ها در ده‌ها ایالت جدا زندگی می‌کردند. فکر می‌کنی سرانجام چطور یک کشور شدند؟'],
    ['By war, led by the strongest state', 'Por la guerra, dirigidos por el estado más fuerte', 'با جنگ، به رهبری قوی‌ترین ایالت'],
    ['By a free vote of all the people', 'Por una votación libre de todo el pueblo', 'با رأی آزاد همهٔ مردم'],
    ['Another country joined them together', 'Otro país los unió', 'یک کشور دیگر آن‌ها را یکجا کرد'],
    ['In 1862 Otto von Bismarck, the new leader of Prussia, told the parliament’s budget committee:', 'En 1862 Otto von Bismarck, el nuevo líder de Prusia, dijo a la comisión de presupuesto del parlamento:', 'در ۱۸۶۲ Otto von Bismarck، رهبر تازهٔ پروس، به کمیتهٔ بودجهٔ پارلمان گفت:'],
    ['It is not by speeches and majority resolutions that the great questions of the time are decided … but by iron and blood.', 'No es con discursos ni con resoluciones de la mayoría como se deciden las grandes cuestiones de la época… sino con hierro y sangre.', 'مسائل بزرگ زمان با سخنرانی و تصمیم اکثریت حل نمی‌شوند… بلکه با آهن و خون.'],
    ['Otto von Bismarck, speech to the Prussian budget committee, 30 September 1862', 'Otto von Bismarck, discurso ante la comisión de presupuesto de Prusia, 30 de septiembre de 1862', 'Otto von Bismarck، سخنرانی در کمیتهٔ بودجهٔ پروس، ۳۰ سپتمبر ۱۸۶۲'],
    ['Before Mama Nsimba’s story, I predicted:', 'Antes de la historia de Mamá Nsimba, predije:', 'پیش از داستان ماما نسیمبا، پیش‌بینی کردم:'],
    ['Leopold’s agents made every village bring in wild rubber. What do you think happened when a village could not bring enough?', 'Los agentes de Leopoldo obligaban a cada aldea a traer caucho silvestre. ¿Qué crees que pasaba cuando una aldea no traía suficiente?', 'مأموران لئوپولد هر قریه را مجبور می‌کردند رابر وحشی بیاورد. فکر می‌کنی وقتی یک قریه به اندازهٔ کافی نمی‌آورد چه می‌شد؟'],
    ['They were given more time', 'Les daban más tiempo', 'به آن‌ها وقت بیشتری داده می‌شد'],
    ['They were punished cruelly', 'Los castigaban con crueldad', 'بی‌رحمانه جزا داده می‌شدند'],
    ['Nothing happened to them', 'No les pasaba nada', 'هیچ اتفاقی برایشان نمی‌افتاد'],
    ['Friedrich Engels worked in his family’s cotton-mill office in Manchester from 1842. He wrote to the workers:', 'Friedrich Engels trabajó desde 1842 en la oficina de la fábrica de algodón de su familia en Mánchester. Escribió a los trabajadores:', 'فریدریش انگلس از سال ۱۸۴۲ در دفتر کارخانهٔ پنبهٔ خانواده‌اش در منچستر کار می‌کرد. او به کارگران نوشت:'],
    ['I wanted to see you in your own homes, to observe you in your everyday life.', 'Quería verlos en sus propias casas, observarlos en su vida diaria.', 'می‌خواستم شما را در خانه‌های خودتان ببینم، و زندگی روزمره‌تان را تماشا کنم.'],
    ['Friedrich Engels, The Condition of the Working Class in England, 1845', 'Friedrich Engels, La situación de la clase obrera en Inglaterra, 1845', 'فریدریش انگلس، وضع طبقهٔ کارگر در انگلستان، ۱۸۴۵'],
    ['Dadabhai Naoroji said British rule “drained” India’s wealth to Britain. He wrote about most Indians:', 'Dadabhai Naoroji dijo que el dominio británico “drenaba” la riqueza de la India hacia Gran Bretaña. Escribió sobre la mayoría de los indios:', 'دادابای ناوروجی گفت حکومت انگلیس ثروت هند را به بریتانیا «می‌کشد». او دربارهٔ بیشتر مردم هند نوشت:'],
    ['They do not get enough to provide the bare necessaries of life.', 'No reciben lo suficiente para lo más básico de la vida.', 'آن‌قدر به دست نمی‌آورند که ابتدایی‌ترین نیازهای زندگی را فراهم کنند.'],
    ['Dadabhai Naoroji, The Poverty of India, 1878', 'Dadabhai Naoroji, La pobreza de la India, 1878', 'دادابای ناوروجی، فقر هند، ۱۸۷۸'],
    ['When the Asante chiefs hesitated, Queen Mother Yaa Asantewaa spoke:', 'Cuando los jefes asante dudaron, la reina madre Yaa Asantewaa habló:', 'وقتی بزرگان آسانته دودل شدند، ملکه‌مادر یا آسانتهوا گفت:'],
    ['If you, the men of Ashanti, will not go forward, then we will.', 'Si ustedes, los hombres de Ashanti, no van a avanzar, entonces lo haremos nosotras.', 'اگر شما مردان اشانتی پیش نمی‌روید، پس ما پیش می‌رویم.'],
    ['We will fight till the last of us falls in the battlefields.', 'Lucharemos hasta que la última de nosotras caiga en el campo de batalla.', 'می‌جنگیم تا آخرین نفر ما در میدان جنگ بیفتد.'],
    ['Yaa Asantewaa, 1900, as remembered in Asante tradition', 'Yaa Asantewaa, 1900, según la tradición asante', 'یا آسانتهوا، ۱۹۰۰، آن‌طور که در روایت آسانته به یاد مانده'],
    ['George Washington Williams, an African American historian, traveled up the Congo River and wrote to King Leopold:', 'George Washington Williams, un historiador afroamericano, viajó río arriba por el Congo y escribió al rey Leopoldo:', 'جورج واشنگتن ویلیامز، یک تاریخ‌نویس آفریقایی‌تبار امریکایی، در دریای کانگو بالا سفر کرد و به شاه لئوپولد نوشت:'],
    ['Your Majesty’s Government has sequestered their land, burned their towns, stolen their property.', 'El Gobierno de Su Majestad les ha confiscado la tierra, ha quemado sus pueblos y ha robado sus bienes.', 'دولت اعلیحضرت زمین‌شان را گرفته، شهرهایشان را سوزانده و دارایی‌شان را دزدیده است.'],
    ['All the crimes perpetrated in the Congo have been done in your name.', 'Todos los crímenes cometidos en el Congo se han hecho en su nombre.', 'همهٔ جنایت‌هایی که در کانگو انجام شده به نام شما انجام شده است.'],
    ['George Washington Williams, Open Letter to King Leopold II, 1890 (“sequestered” means seized)', 'George Washington Williams, Carta abierta al rey Leopoldo II, 1890', 'جورج واشنگتن ویلیامز، نامهٔ سرگشاده به شاه لئوپولد دوم، ۱۸۹۰'],
    ['Grandma’s family is from Zimbabwe, far to the south of here. In the 1890s, Cecil Rhodes’s company was taking land there too.', 'La familia de la abuela es de Zimbabue, muy al sur de aquí. En la década de 1890, la compañía de Cecil Rhodes también estaba quitando tierras allí.', 'خانوادهٔ مادربزرگم از زیمبابوه است، خیلی دورتر در جنوب. در دههٔ ۱۸۹۰ شرکت سیسیل رودز آنجا هم زمین‌ها را می‌گرفت.'],
    ['I never asked her about that. Maybe I should.', 'Nunca le pregunté sobre eso. Quizás debería hacerlo.', 'هیچ‌وقت از او در این باره نپرسیدم. شاید باید بپرسم.']
  ].forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });

  G.PREDICT = PREDICT; G.SOURCES = SOURCES;
})();
