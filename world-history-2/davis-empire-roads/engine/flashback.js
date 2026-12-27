/* Davis Unit 4 slice · storyteller flashbacks (Davis decolonization style):
   1. anime-style pictures, one per beat of the story
   2. a guided conversation: the student picks what Davis asks; "Go on" moves the story forward
   3. a history recap with a quick check, like the end of a Dispatches chapter
   G.flashback(def, done) where def = { who, title, beats: [{ img, band, lines: [], asks: [{ q, a: [] }] }],
                                        recap: { title, ideas: [], terms: [[t, d]], timeline: [[y, t]] },
                                        check: [{ q, opts: [], ok, why }] } */
(function () {
  const G = window.G, $ = G.$;
  let F, done, bi, queue, mode, asked, checkQ, firstTry, wrongOnce, lastLine, feedback;
  function checkpoint(phase) { if (again) return;
    G.S.fbProgress = {id:F.id || 'delhi',phase,feedback,bi,queue:queue || [],line:lastLine,asked:[...(asked || [])],checkQ,firstTry:firstTry || 0,wrongOnce:[...(wrongOnce || [])]}; G.save();
  }

  function pic(slot, band) {
    const im = G.img(slot), src = im && im.src || G.PLAY_ASSETS && G.PLAY_ASSETS[slot];
    $('fbpic').innerHTML = src ? `<div class="img" style="background-image:url(${src})"></div>`
      : `<div class="ph" style="background:linear-gradient(135deg,#3a2a5a,#8a4a6a 55%,#e0a060)">
           <div style="text-align:center;color:#fff3e0;font:15px Georgia;max-width:560px;padding:0 20px">
             <div style="font-size:42px;margin-bottom:6px">🎞️</div>
             <div style="display:inline-block;background:#ffd94a;color:#2b2116;border:2px dashed #8a5a00;border-radius:8px;padding:3px 10px;font:bold 13px system-ui">PLACEHOLDER · ${slot}</div>
             <div style="margin-top:10px;font-style:italic;opacity:.9">${band || ''}</div></div></div>`;
    $('fbband').textContent = band || '';
  }
  function dots(i, n) { // how far the story is
    let el = $('fbdots'); if (!el) { el = document.createElement('div'); el.id = 'fbdots'; el.setAttribute('aria-hidden', 'true'); $('fbpic').after(el); }
    el.innerHTML = Array.from({ length: n }, (_, k) => `<i class="${!isRoom() && heard()[k] ? 'gold ' : ''}${k < i ? 'was' : k === i ? 'now' : ''}"></i>`).join('');
  }
  // Listening well: every question asked, and no line clicked away before it could be read. The dot turns gold, and a coin the first time.
  const heard = () => { G.S.heard = G.S.heard || {}; return G.S.heard[F.id || 'delhi'] = G.S.heard[F.id || 'delhi'] || {}; };
  let lineAt = 0, hasty = false, shownAt = 0;
  const tooSoon = (e, ms) => e && e.detail > 0 && (!navigator.webdriver || window.__guard) && performance.now() - shownAt < ms; // a second click meant for the last box
  function listened() {
    const b = F.beats[bi], h = heard(); if (hasty || h[bi] || isRoom() || !b.asks.every((a, i) => asked.has(i))) return;
    h[bi] = 1; G.save(); if (G.addCoins) G.addCoins(1); if (G.toastQ) G.toastQ('🎧 You listened well! +1 🪙', 1800, true);
  }
  function line(who, text) {
    lineAt = shownAt = performance.now(); lastLine = [who,text];
    $('fbname').textContent = who; $('fbtext').innerHTML = G.tr(text); $('fbchoices').innerHTML = ''; $('fbnext').style.display = '';
    G.sfx('talk');
  }
  function step() { // show the next queued line, or the choices
    if (mode === 'line' && lastLine && queue.length && performance.now() - lineAt < Math.min(2200, Math.max(800, lastLine[1].length * 22))) hasty = true; // the last line stays above the questions
    if (queue.length) { const [who, text] = queue.shift(); line(who, text); mode = 'line'; checkpoint('line'); return; }
    choices();
  }
  function choices() {
    const b = F.beats[bi]; mode = 'choice';
    if (b.asks.length && b.asks.every((a, i) => asked.has(i))) return nextBeat(); // nothing left to ask: the story goes on
    $('fbnext').style.display = 'none';
    const left = b.asks.filter((a, i) => !asked.has(i));
    $('fbname').textContent = 'What does Davis say?';
    // the last thing the storyteller said stays in view: the questions are about it
    const said = spoken(b.lines[b.lines.length - 1])[1];
    $('fbtext').innerHTML = asked.size ? '<span class="muted">Ask more, or go on with the story.</span>' : said ? '<span class="muted said">' + G.tr(said) + '</span>' : ''; shownAt = performance.now();
    const box = $('fbchoices'); box.innerHTML = ''; if (G.stillPointer) G.stillPointer();
    const opts = [];
    b.asks.forEach((a, i) => { if (!asked.has(i)) opts.push({ text: '“' + a.q + '”', fn: () => { asked.add(i); G.S.questions = G.S.questions || []; if (!G.S.questions.some(x => x.story === (F.id || 'delhi') && x.beat === bi && x.q === a.q)) G.S.questions.push({story:F.id || 'delhi',beat: bi, q: a.q}); G.save(); queue = [['Davis', a.q]].concat(a.a.map(t => [F.who, t])); step(); } }); });
    if (asked.size || !left.length) opts.push({ text: bi < F.beats.length - 1 ? 'Go on ▶' : 'Finish the story ▶', go: true, fn: nextBeat });
    opts.forEach((o, i) => {
      const el = document.createElement('button'); el.className = 'choice' + (o.go ? ' go' : ''); el.innerHTML = G.tr((i + 1) + '. ' + o.text);
      el.onclick = e => { e.stopPropagation(); if (!tooSoon(e, 800)) o.fn(); }; box.appendChild(el);
    });
    F._opts = opts; checkpoint('choice');
  }
  const spoken = t => Array.isArray(t) ? t : [F.who, t]; // a story line is the storyteller's, or [who, text]
  function beat(i) {
    bi = i; asked = new Set(); hasty = false; const b = F.beats[i];
    pic(b.img, b.band);
    dots(i, F.beats.length);
    queue = b.lines.map(spoken); step();
    if (i === 0 && !isRoom() && !G.S.f.toldListen && G.toastQ && !navigator.webdriver) { G.S.f.toldListen = 1; G.toastQ('🎧 Read every line and ask every question. The dot turns gold and you win a coin.', 5000, true); }
  }
  const isRoom = () => /^england-/.test(F.id || ''); // the short room lessons have no recap and no closing card
  function nextBeat() { listened(); if (bi < F.beats.length - 1) beat(bi + 1); else if (isRoom()) startCheck(); else recap(); }

  function card(html) {
    $('flash').querySelector('#fbbox').style.display = 'none';
    shownAt = performance.now(); let el = $('fbcard'); if (!el) { el = document.createElement('div'); el.id = 'fbcard'; $('flash').appendChild(el); }
    el.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(13,10,20,.72)';
    el.innerHTML = `<div class="card recap">${G.tr(html)}</div>`;
    return el;
  }
  function recap() {
    mode = 'card'; const r = F.recap;
    const el = card(`<h2>📜 ${r.title}</h2>
      <h3>What happened</h3><ul>${r.ideas.map(t => `<li>${t}</li>`).join('')}</ul>
      <h3>Dates</h3><div class="timeline">${r.timeline.map(([y, t]) => `<div><b>${y}</b>${t}</div>`).join('')}</div>
      <h3>Words to know</h3><div class="chipdef" aria-live="polite"><span class="muted">Tap a word to see what it means.</span></div>
      <div class="chips">${r.terms.map(([t, d], i) => `<button type="button" class="chip" data-i="${i}" aria-expanded="false">${t}</button>`).join('')}</div>
      ${r.source ? `<h3>A voice from the time</h3><blockquote class="fbsource">${r.source.intro ? `<p class="muted">${r.source.intro}</p>` : ''}${r.source.quotes.map(q => `<p>“${q}”</p>`).join('')}<cite>${r.source.cite}</cite></blockquote>` : ''}
      <div class="btns"><button class="btn" id="fbgo">Quick check ▶</button></div>`);
    // word chips, like the glossary taps in Davis and the Dispatches (definitions are translated with the card)
    const defs = r.terms.map(([t, d]) => [G.tr(t), G.tr(d)]), out = el.querySelector('.chipdef'), tip = out.innerHTML; // above the words, so the bar at the bottom never covers the meaning
    el.querySelectorAll('.chip').forEach(b => b.onclick = e => {
      e.stopPropagation(); if (e.detail) b.blur(); const [t, d] = defs[+b.dataset.i], on = b.getAttribute('aria-expanded') !== 'true';
      el.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-expanded', 'false'));
      b.setAttribute('aria-expanded', String(on)); out.innerHTML = on ? `<b>${t}</b>: ${d}` : tip; if (on) G.sfx('talk');
    });
    el.querySelector('#fbgo').onclick = e => { e.stopPropagation(); startCheck(); }; checkpoint('recap');
    // more below? say so, and let the arrow keys scroll
    const box = el.querySelector('.recap'), more = document.createElement('div'); more.className = 'more'; more.textContent = '▼'; more.setAttribute('aria-hidden', 'true');
    el.querySelector('.recap > .btns').prepend(more); more.onclick = e => { e.stopPropagation(); box.scrollBy({ top: 220, behavior: 'smooth' }); };
    const look = () => more.classList.toggle('off', box.scrollTop + box.clientHeight > box.scrollHeight - 30); box.addEventListener('scroll', look); setTimeout(look, 60);
  }
  function startCheck() { checkQ = F.check.map((q, i) => i); firstTry = 0; wrongOnce = new Set(); ask(); }
  function ask(savedFeedback) {
    feedback = savedFeedback || null;
    mode = 'card';
    if (!feedback && !checkQ.length) return finish();
    const qi = feedback ? feedback.qi : checkQ[0], q = F.check[qi], n = feedback ? feedback.number : F.check.length - checkQ.length + 1;
    // the answers change places every time, so the same letter is never the trick
    const order = feedback && feedback.order || q.opts.map((o, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (!feedback && G.stillPointer) G.stillPointer();
    const el = card(`<h2>✅ Quick check</h2><p class="right-boxes" aria-label="${F.check.length - checkQ.length}/${F.check.length}">${F.check.map((x, i) => `<i class="${i < F.check.length - checkQ.length ? 'on' : ''}"></i>`).join('')}</p><p class="muted">Get each one right to finish. A wrong answer comes back at the end.</p>
      <div class="q">${q.q}</div><div class="opts">${order.map((i, at) => `<button class="choice" data-i="${i}">${String.fromCharCode(65 + at)}. ${q.opts[i]}</button>`).join('')}</div><div id="fbwhy"></div>`);
    function showFeedback() {
      el.querySelectorAll('.choice').forEach(x => { x.disabled = true; });
      el.querySelector(`[data-i="${feedback.answer}"]`).classList.add(feedback.answer === q.ok ? 'right' : 'wrong');
      el.querySelector('#fbwhy').innerHTML = G.tr(`<div class="why">${feedback.answer === q.ok ? '✔ Right. ' : '✘ Not quite. '}${q.why}</div><div class="btns"><button class="btn" id="fbn">Next ▶</button></div>`);
      el.querySelector('#fbn').onclick = ev => { ev.stopPropagation(); ask(); };
      checkpoint('feedback');
    }
    if (feedback) { showFeedback(); return; }
    el.querySelectorAll('.choice').forEach(b => b.onclick = e => {
      e.stopPropagation();
      const i = +b.dataset.i, ok = i === q.ok;
      if (ok) { const box = el.querySelector('.right-boxes i:not(.on)'); if (box) box.classList.add('on'); if (G.onQuizCorrect) G.onQuizCorrect(); G.sfx('right'); if (!wrongOnce.has(qi)) firstTry++; checkQ.shift(); }
      else { G.sfx('no'); wrongOnce.add(qi); checkQ.push(checkQ.shift()); }
      feedback = {qi, answer:i, number:n, order}; showFeedback();
    });
    checkpoint('quiz');
  }

  // the three stars of this place, in words, so a missing one is never a riddle
  function starLines(id) {
    const p = Object.keys(G.PLACES || {}).find(k => G.PLACES[k].check === id); if (!p || !G.stars) return '';
    const chk = G.S.checks[id], arts = (G.FUN[p] || {}).arts || [], found = arts.filter(a => G.S.arts.includes(a.id)).length, quiz = chk.firstTry >= Math.min(4, chk.total);
    if (!again) G.S.starSeen = Object.assign(G.S.starSeen || {}, { [p]: Math.max((G.S.starSeen || {})[p] || 0, 1 + (quiz ? 1 : 0) + (arts.length && found === arts.length ? 1 : 0)) }); // the card shows them: no second message
    const row = (on, t) => `<li class="${on ? 'on' : ''}">${on ? '★' : '☆'} ${t}</li>`;
    return `<ul class="starlines">${row(true, 'Story finished')}${row(quiz, `Quiz: ${chk.firstTry}/${chk.total}` + (quiz ? '' : ' · You need 4. Talk again to try the quiz again.'))}${Object.keys(heard()).length ? `<li class="on">🎧 ${`Story parts where you asked every question: ${Object.keys(heard()).length}/${F.beats.length}`}</li>` : ''}${arts.length ? row(found === arts.length, `Hidden treasures: ${found}/${arts.length}`) : ''}</ul>`;
  }
  function finish() {
    G.S.lastCheck = {firstTry, total: F.check.length};
    G.S.checks = G.S.checks || {}; const id = F.id || 'delhi', old = G.S.checks[id];
    G.S.checks[id] = { title: F.recap.title, firstTry: old ? Math.max(old.firstTry, firstTry) : firstTry, total: F.check.length };
    G.S.fbBest = G.S.fbBest == null ? firstTry : Math.max(G.S.fbBest, firstTry); G.save();
    if (isRoom()) return close();
    const el = card(`<h2>🌟 Story complete</h2><p>You got <b>${firstTry} of ${F.check.length}</b> right on the first try.</p>${starLines(id)}${again ? '' : F.rewardHtml || ''}
      <div class="btns"><button class="btn alt" id="fbexport">Export my work</button><button class="btn" id="fbend">Back to ${F.backTo || 'the map'} ▶</button></div>`);
    const won = el.querySelectorAll('.starlines li.on').length; for (let i = 0; i < won; i++) setTimeout(() => { if (el.isConnected) G.sfx('star'); }, 350 + i * 450);
    el.querySelector('#fbexport').onclick = e => { e.stopPropagation(); G.exportWork(F); };
    el.querySelector('#fbend').onclick = e => { e.stopPropagation(); close(); }; checkpoint('finish');
  }
  function close() {
    delete G.S.fbProgress; G.save();
    $('flash').classList.add('hidden'); $('flash').innerHTML = ''; G.fbKey = null; if (G.stopSpeech) G.stopSpeech();
    if (G.scene && G.scene.def && G.scene.def.song) G.song(G.scene.def.song);
    const d = done; done = null; if (d) d(firstTry);
  }

  // leave a short lesson flashback early (the England-room lessons): no reward, no callback; the story sign replays it
  G.flashbackLeave = function () {
    if ($('flash').classList.contains('hidden')) return;
    delete G.S.fbProgress; G.save();
    $('flash').classList.add('hidden'); $('flash').innerHTML = ''; G.fbKey = null; done = null; if (G.stopSpeech) G.stopSpeech();
    if (G.scene && G.scene.def && G.scene.def.song) G.song(G.scene.def.song);
  };
  G.flashbackId = () => ($('flash').classList.contains('hidden') || !F) ? null : (F.id || 'delhi');
  // a finished story: the quiz can be tried again until its star is won (no second reward)
  G.quizAgain = function (def, quizOnly) {
    replay = true; G.flashback(def, null);
    if (quizOnly) { queue = []; pic(def.beats[def.beats.length - 1].img, def.beats[def.beats.length - 1].band); startCheck(); }
  };
  G.storyAgain = function (who, def, bye) {
    const chk = (G.S.checks || {})[def.id || 'delhi'];
    if (!def || !chk || chk.firstTry >= Math.min(4, chk.total)) return bye();
    G.choose(who, 'Do you want to try the quiz again? Your best score is ' + chk.firstTry + '/' + chk.total + '.', [
      { text: 'Try the quiz again.', fn: () => G.quizAgain(def, true) },
      { text: 'Hear the story again.', fn: () => G.quizAgain(def) },
      { text: 'Goodbye.', fn: bye }]);
  };
  let again = false, replay = false;
  G.flashback = function (def, cb) {
    again = replay; replay = false; F = def; done = cb; queue=[]; firstTry=0; checkQ=null; wrongOnce=new Set(); feedback=null;
    const resume = !again && G.S.fbProgress && G.S.fbProgress.id === (F.id || 'delhi') ? G.S.fbProgress : null;
    const fl = $('flash'); fl.classList.remove('hidden');
    fl.innerHTML = `<div id="fbpic"></div><div id="fbband"></div><div id="fbbox"><div id="fbname"></div><div id="fbtext"></div><div id="fbchoices"></div><div id="fbnext">▶ click or press Enter</div></div>`;
    fl.onclick = e => { if (mode === 'line' && !tooSoon(e, 350)) step(); };
    G.fbKey = k => {
      if (k === 'Escape') { const leave = $('leaveLesson'); if (leave && !leave.classList.contains('hidden')) leave.click(); return; }
      if (mode === 'line' && (k === 'Enter' || k === ' ' || k === 'e')) step();
      else if (mode === 'choice' && /^[1-9]$/.test(k)) { const o = F._opts[+k - 1]; if (o) o.fn(); }
      else if (mode === 'card' && $('flash').querySelector('.recap .more') && /^(arrow|page)(up|down)$/i.test(k)) $('flash').querySelector('.recap').scrollBy({ top: (/down/i.test(k) ? 1 : -1) * (/page/i.test(k) ? 380 : 90) });
      else if (mode === 'card') {
        const options = [...$('flash').querySelectorAll('.opts .choice')];
        const index = /^[abc]$/.test(k) ? k.charCodeAt(0)-97 : /^[1-9]$/.test(k) ? +k-1 : -1;
        if (index >= 0 && options[index] && !options[index].disabled) options[index].click();
        else if ((k === 'Enter' || k === ' ') && !(performance.now() - shownAt < 450 && !$('fbn') && (!navigator.webdriver || window.__guard))) { const next = $('fbn') || $('fbgo') || $('fbend'); if (next) next.click(); }
      }
    };
    G.song(def.song || '');
    if (resume) {
      bi = Math.max(0,Math.min(F.beats.length-1,resume.bi || 0)); asked = new Set(resume.asked || []); queue=resume.queue || []; checkQ=resume.checkQ; firstTry=resume.firstTry || 0; wrongOnce=new Set(resume.wrongOnce || []); pic(F.beats[bi].img,F.beats[bi].band); dots(bi, F.beats.length); hasty = false;
      if (resume.phase === 'line' && resume.line) { line(...resume.line); mode='line'; }
      else if (resume.phase === 'choice') choices();
      else if (resume.phase === 'recap') recap();
      else if (resume.phase === 'feedback' && Array.isArray(checkQ) && resume.feedback && F.check[resume.feedback.qi] && Number.isInteger(resume.feedback.answer) && resume.feedback.answer >= 0 && resume.feedback.answer < F.check[resume.feedback.qi].opts.length) ask(resume.feedback);
      else if ((resume.phase === 'quiz' || resume.phase === 'feedback') && Array.isArray(checkQ)) ask();
      else if (resume.phase === 'finish') finish();
      else beat(0);
    } else beat(0);
  };
  // for tests
  G.fbState = () => ({ bi, mode, asked: asked ? asked.size : 0, left: checkQ ? checkQ.length : null });
})();
