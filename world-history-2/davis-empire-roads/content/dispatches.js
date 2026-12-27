/* Davis Unit 4 · dispatches (2026-12-20)
   Taken from "Davis and the Dispatches": before the terrarium takes Davis home, he grabs his notebook and writes
   what he saw. The student writes the dispatch, using sentence starters, as at the end of every Dispatches chapter.
   It opens once, when Davis leaves a finished place (before the "Something comes back" scene). "Later" skips it;
   the journal keeps a button for every finished place without a dispatch. Saved dispatches go into the export. */
(function () {
  const G = window.G, $ = G.$, S = () => G.S;
  const PLACES = G.PLACES, placeOf = scene => Object.keys(PLACES).find(k => PLACES[k].scenes.includes(scene));

  G.DISPATCH = {
    manchester: {
      title: 'Dispatch from Manchester, 1842',
      open: 'Today I was in Manchester, 1842. I saw children like Annie working in a cotton mill. The thing I can’t stop thinking about is …',
      starters: ['Annie works in the mill because …', 'One steam engine changed …', 'The Chartists wanted … because …', 'This is the Industrial Revolution because …']
    },
    delhi: {
      title: 'Dispatch from Delhi, 1886',
      open: 'Today I was in Delhi, 1886. Sushila’s loom has gone quiet. The thing I can’t stop thinking about is …',
      starters: ['Cloth from Manchester hurt weavers like Sushila because …', 'India was a colony, so …', 'The railway carried …', 'This is imperialism because …']
    },
    tea: {
      title: 'Dispatch from the Tea Hills, 1886',
      open: 'Today I was in the tea hills of Darjeeling, 1886. The thing I can’t stop thinking about is …',
      starters: ['The tea pickers …', 'Britain planted tea in India because …', 'Tea and opium were connected because …', 'This is imperialism because …']
    },
    goldcoast: {
      title: 'Dispatch from the Gold Coast, 1900',
      open: 'Today I was at Cape Coast, 1900. The Asante were fighting to keep the Golden Stool. The thing I can’t stop thinking about is …',
      starters: ['The Golden Stool mattered because …', 'Britain wanted the Gold Coast for …', 'Yaa Asantewaa and the Asante resisted by …', 'The castle made me feel …']
    },
    congo: {
      title: 'Dispatch from the Congo, 1897',
      open: 'Today I was on the Congo River, 1897. The thing I can’t stop thinking about is …',
      starters: ['King Leopold’s rubber quotas meant …', 'People around the world found out because …', 'Mama Nsimba …', 'This is imperialism because …']
    },
    berlin: {
      title: 'Dispatch from Berlin, 1871',
      open: 'Today I was in Berlin, 1871. Germany had just become one country. The thing I can’t stop thinking about is …',
      starters: ['The German states came together because …', 'Bismarck believed …', 'Some people did not want to be German because …', 'This is nationalism because …']
    }
  };
  const MIN_WORDS = 15;
  const words = t => (t.trim().match(/\S+/g) || []).length;
  const saved = p => (S().dispatches || {})[p];
  const finished = p => S().f[(PLACES[p] || G.FINALE || {}).done];

  G.writeDispatch = function (p, then) {
    const D = G.DISPATCH[p]; if (!D) { if (then) then(); return; }
    S().f['dispatchAsked_' + p] = 1; G.save();
    const old = saved(p), MIN = D.min || MIN_WORDS;
    G.panel(`<div class="dispatch"><h2>📓 ${D.title}</h2>
      <p class="davisline"><b>Davis:</b> “${G.tr(D.davis || G.notebookLine(p))}”</p>
      <p class="muted">${G.tr(D.help || 'Davis wrote the first lines. Finish his sentence, then add more. A starter button helps you begin.')}</p>
      <div class="starters">${D.starters.map((s, i) => `<button type="button" class="btn alt" data-st="${i}">${G.tr(s)}</button>`).join('')}</div>
      <textarea id="dispText" rows="7" aria-label="${G.tr('My dispatch')}"></textarea>
      <p class="dmsg muted" role="status"></p></div>`,
      [{ text: D.save || 'Save my dispatch', keep: true, fn: saveIt }, { text: 'Later', alt: true, fn: () => { if (then) then(); } }]);
    const ta = $('dispText'), msg = document.querySelector('#panel .dmsg');
    ta.value = old ? old.text : G.tr(D.open) + ' ';
    const ownWords=()=>{let text=ta.value.trim();const opening=G.tr(D.open);if(text.startsWith(opening))text=text.slice(opening.length);return words(text);};
    const count = () => { const n = ownWords(); msg.textContent = n >= MIN ? '✓ ' + G.tr('Ready to save.') : G.tr('Your own words:') + ' ' + Math.max(0, n) + ' / ' + MIN; };
    ta.oninput = count; count();
    document.querySelectorAll('#panel [data-st]').forEach(b => b.onclick = e => {
      e.stopPropagation(); const s = G.tr(D.starters[+b.dataset.st]);
      ta.value = ta.value.replace(/\s*$/, '') + (ta.value.trim() ? '\n' : '') + s.replace(/\s*…\s*$/, ' ');
      ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; count();
    });
    setTimeout(() => { ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length; }, 50);
    let nudged = false; // the game asks for a place or a person one time only
    function saveIt() {
      const n = ownWords();
      if (n < MIN) { G.sfx('no'); msg.textContent = G.tr('Add a little more: at least') + ' ' + MIN + ' ' + G.tr('words of your own.'); return; }
      if (D.nudge && !nudged && !D.names.test(ta.value)) { nudged = true; msg.textContent = G.tr(D.nudge); return; }
      const first = !old;
      S().dispatches = S().dispatches || {}; S().dispatches[p] = { title: D.title, text: ta.value.trim() }; G.save();
      G.closePanel(); G.sfx('right');
      if (first && G.addCoins) G.addCoins(3, true);
      G.toast('📓 ' + G.tr(D.kept || 'Dispatch saved in your journal.') + (first ? ' +3 🪙' : ''), 4000);
      if (D.after) D.after(first);
      if (then) setTimeout(then, 300);
    }
  };

  /* when Davis leaves a finished place for the first time, the notebook comes out before the terrarium takes him */
  // like the cut-scenes, the automatic prompt stays out of automated tests (navigator.webdriver, ?nocutscenes); the journal button always works
  const auto = () => window.__forceCutscenes || (!navigator.webdriver && !/[?&]nocutscenes\b/.test(location.search));
  const go = G.go;
  G.go = function (name, arg) {
    const pFrom = placeOf(G.sceneName), pTo = placeOf(name);
    if (auto() && pFrom && G.DISPATCH[pFrom] && pFrom !== pTo && G.S.f[PLACES[pFrom].done] && !saved(pFrom) && !G.S.f['dispatchAsked_' + pFrom] && !(G.csOpen && G.csOpen())) {
      return G.writeDispatch(pFrom, () => G.go(name, arg));
    }
    return go(name, arg);
  };

  /* journal: the dispatches, and a button for each one still to write */
  const journal = G.journal;
  G.journal = function () {
    journal();
    const card = $('panel').querySelector('.card'), btns = card && card.querySelector('.btns'); if (!btns) return;
    const box = document.createElement('div');
    let html = `<h3>📓 ${G.tr('My dispatches')}</h3>`;
    const todo = [];
    for (const p in G.DISPATCH) {
      const d = saved(p);
      if (d) html += `<div class="dispatch-saved"><b>${G.tr(d.title)}</b><p data-user-text>${d.text.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\n/g, '<br>')}</p><button type="button" class="btn alt" data-dp="${p}">${G.tr('Edit')}</button></div>`;
      else if (finished(p)) todo.push(p);
    }
    if (todo.length) html += todo.map(p => `<button type="button" class="btn" data-dp="${p}">✏️ ${G.tr('Write:')} ${G.tr(G.DISPATCH[p].title)}</button>`).join(' ');
    if (!todo.length && !Object.keys(G.S.dispatches || {}).length) html += `<p class="muted">${G.tr('Finish a place to write a dispatch about it.')}</p>`;
    box.innerHTML = html; card.insertBefore(box, btns);
    box.querySelectorAll('[data-dp]').forEach(b => b.onclick = e => { e.stopPropagation(); G.writeDispatch(b.dataset.dp); });
  };

  /* export: the dispatches go to the teacher with everything else */
  const exportText = G.exportText;
  G.exportSegments = function (pending) {
    const rows=[{text:exportText(pending)},{text:''},{text:'My dispatches:'}], ds=G.S.dispatches || {};
    const ps=Object.keys(G.DISPATCH).filter(p=>ds[p]);
    if(!ps.length)rows.push({text:'None written yet.'});
    ps.forEach(p=>rows.push({text:''},{text:ds[p].title},{text:ds[p].text,user:true}));
    return rows;
  };
  G.exportText = pending => G.exportSegments(pending).map(s=>s.text).join('\n');

  /* Spanish and Dari (drafted by Claude; needs a native-speaker check like the rest) */
  window.DAVIS_TEXT = window.DAVIS_TEXT || {};
  [
    ['Before the terrarium takes me back, I grab my notebook. I want to write down what I saw.', 'Antes de que el terrario me lleve de vuelta, tomo mi cuaderno. Quiero escribir lo que vi.', 'پیش از آن‌که تراریوم مرا برگرداند، کتابچه‌ام را می‌گیرم. می‌خواهم آنچه را دیدم بنویسم.'],
    ['Write at least 3 sentences in your own words. Tap a starter to add it.', 'Escribe al menos 3 oraciones con tus propias palabras. Toca un inicio de oración para agregarlo.', 'دست‌کم ۳ جمله با کلمه‌های خودت بنویس. برای اضافه کردن یک شروع جمله، روی آن بزن.'],
    ['Davis wrote the first lines. Finish his sentence, then add more. A starter button helps you begin.', 'Davis escribió las primeras líneas. Termina su oración y escribe más. Los botones te ayudan a empezar.', 'دیویس خط‌های اول را نوشته است. جملهٔ او را تمام کن و بیشتر بنویس. دکمه‌ها برای شروع کمکت می‌کنند.'],
    ['Your own words:', 'Tus propias palabras:', 'کلمه‌های خودت:'],
    ['Some people did not want to be German because …', 'Algunas personas no querían ser alemanas porque …', 'بعضی مردم نمی‌خواستند آلمانی باشند، چون …'],
    ['My dispatch', 'Mi informe', 'گزارش من'], ['My dispatches', 'Mis informes', 'گزارش‌های من'],
    ['Save my dispatch', 'Guardar mi informe', 'گزارشم را ذخیره کن'], ['Later', 'Después', 'بعداً'],
    ['Ready to save.', 'Listo para guardar.', 'آمادهٔ ذخیره است.'], ['Words so far:', 'Palabras hasta ahora:', 'کلمه‌ها تا حالا:'],
    ['Add a little more: at least', 'Escribe un poco más: al menos', 'کمی بیشتر بنویس: دست‌کم'], ['words of your own.', 'palabras tuyas.', 'کلمه از خودت.'],
    ['Dispatch saved in your journal.', 'Informe guardado en tu diario.', 'گزارش در یادداشت‌هایت ذخیره شد.'],
    ['Edit', 'Editar', 'ویرایش'], ['Write:', 'Escribir:', 'بنویس:'],
    ['Finish a place to write a dispatch about it.', 'Termina un lugar para escribir un informe sobre él.', 'یک جا را تمام کن تا دربارهٔ آن گزارش بنویسی.'],
    ['Dispatch from Manchester, 1842', 'Informe desde Mánchester, 1842', 'گزارش از منچستر، ۱۸۴۲'],
    ['Dispatch from Delhi, 1886', 'Informe desde Delhi, 1886', 'گزارش از دهلی، ۱۸۸۶'],
    ['Dispatch from the Tea Hills, 1886', 'Informe desde las colinas del té, 1886', 'گزارش از تپه‌های چای، ۱۸۸۶'],
    ['Dispatch from the Gold Coast, 1900', 'Informe desde la Costa de Oro, 1900', 'گزارش از ساحل طلا، ۱۹۰۰'],
    ['Dispatch from the Congo, 1897', 'Informe desde el Congo, 1897', 'گزارش از کانگو، ۱۸۹۷'],
    ['Today I was in Manchester, 1842. I saw children like Annie working in a cotton mill. The thing I can’t stop thinking about is …', 'Hoy estuve en Mánchester, 1842. Vi a niños como Annie trabajando en una fábrica de algodón. No puedo dejar de pensar en …', 'امروز در منچستر، ۱۸۴۲ بودم. کودکانی مثل انی را دیدم که در کارخانهٔ پنبه کار می‌کردند. چیزی که از فکرم بیرون نمی‌رود این است که …'],
    ['Today I was in Delhi, 1886. Sushila’s loom has gone quiet. The thing I can’t stop thinking about is …', 'Hoy estuve en Delhi, 1886. El telar de Sushila está en silencio. No puedo dejar de pensar en …', 'امروز در دهلی، ۱۸۸۶ بودم. دستگاه بافندگی سوشیلا خاموش شده است. چیزی که از فکرم بیرون نمی‌رود این است که …'],
    ['Today I was in the tea hills of Darjeeling, 1886. The thing I can’t stop thinking about is …', 'Hoy estuve en las colinas del té de Darjeeling, 1886. No puedo dejar de pensar en …', 'امروز در تپه‌های چای دارجیلینگ، ۱۸۸۶ بودم. چیزی که از فکرم بیرون نمی‌رود این است که …'],
    ['Today I was at Cape Coast, 1900. The Asante were fighting to keep the Golden Stool. The thing I can’t stop thinking about is …', 'Hoy estuve en Cape Coast, 1900. Asante luchaba por conservar el Taburete de Oro. No puedo dejar de pensar en …', 'امروز در کیپ کوست، ۱۹۰۰ بودم. آسانته برای نگه داشتن چوکی طلایی می‌جنگید. چیزی که از فکرم بیرون نمی‌رود این است که …'],
    ['Today I was on the Congo River, 1897. The thing I can’t stop thinking about is …', 'Hoy estuve en el río Congo, 1897. No puedo dejar de pensar en …', 'امروز در دریای کانگو، ۱۸۹۷ بودم. چیزی که از فکرم بیرون نمی‌رود این است که …'],
    ['Annie works in the mill because …', 'Annie trabaja en la fábrica porque …', 'انی در کارخانه کار می‌کند چون …'],
    ['One steam engine changed …', 'Una sola máquina de vapor cambió …', 'یک ماشین بخار … را تغییر داد'],
    ['The Chartists wanted … because …', 'Los cartistas querían … porque …', 'چارتیست‌ها … می‌خواستند چون …'],
    ['This is the Industrial Revolution because …', 'Esto es la Revolución Industrial porque …', 'این انقلاب صنعتی است چون …'],
    ['Cloth from Manchester hurt weavers like Sushila because …', 'La tela de Mánchester perjudicó a tejedoras como Sushila porque …', 'تکهٔ منچستر به بافنده‌هایی مثل سوشیلا ضرر زد چون …'],
    ['India was a colony, so …', 'La India era una colonia, así que …', 'هند یک مستعمره بود، پس …'],
    ['The railway carried …', 'El ferrocarril llevaba …', 'ریل … را می‌برد'],
    ['This is imperialism because …', 'Esto es imperialismo porque …', 'این امپریالیزم است چون …'],
    ['The tea pickers …', 'Las recolectoras de té …', 'چای‌چین‌ها …'],
    ['Britain planted tea in India because …', 'Gran Bretaña sembró té en la India porque …', 'بریتانیا در هند چای کاشت چون …'],
    ['Tea and opium were connected because …', 'El té y el opio estaban conectados porque …', 'چای و تریاک به هم وصل بودند چون …'],
    ['The Golden Stool mattered because …', 'El Taburete de Oro era importante porque …', 'چوکی طلایی مهم بود چون …'],
    ['Britain wanted the Gold Coast for …', 'Gran Bretaña quería la Costa de Oro por …', 'بریتانیا ساحل طلا را برای … می‌خواست'],
    ['Yaa Asantewaa and the Asante resisted by …', 'Yaa Asantewaa y los asante resistieron …', 'یا آسانتیوا و آسانته‌ها با … مقاومت کردند'],
    ['The castle made me feel …', 'El castillo me hizo sentir …', 'قلعه به من احساس … داد'],
    ['King Leopold’s rubber quotas meant …', 'Las cuotas de caucho del rey Leopoldo significaban …', 'سهمیه‌های رابر شاه لئوپولد یعنی …'],
    ['People around the world found out because …', 'La gente de todo el mundo se enteró porque …', 'مردم سراسر جهان خبر شدند چون …'],
    ['Mama Nsimba …', 'Mama Nsimba …', 'ماما نسیمبا …']
  ].forEach(([en, es, fa]) => { if (!window.DAVIS_TEXT[en]) window.DAVIS_TEXT[en] = { en, es, fa }; });
})();
