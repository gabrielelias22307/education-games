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
  function checkpoint(phase) {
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
  function line(who, text) {
    lastLine = [who,text];
    $('fbname').textContent = who; $('fbtext').innerHTML = G.tr(text); $('fbchoices').innerHTML = ''; $('fbnext').style.display = '';
    G.sfx('talk');
  }
  function step() { // show the next queued line, or the choices
    if (queue.length) { const [who, text] = queue.shift(); line(who, text); mode = 'line'; checkpoint('line'); return; }
    choices();
  }
  function choices() {
    const b = F.beats[bi]; mode = 'choice';
    $('fbnext').style.display = 'none';
    const left = b.asks.filter((a, i) => !asked.has(i));
    $('fbname').textContent = 'What does Davis say?';
    $('fbtext').innerHTML = asked.size ? '<span class="muted">Ask more, or go on with the story.</span>' : '';
    const box = $('fbchoices'); box.innerHTML = '';
    const opts = [];
    b.asks.forEach((a, i) => { if (!asked.has(i)) opts.push({ text: '“' + a.q + '”', fn: () => { asked.add(i); G.S.questions = G.S.questions || []; if (!G.S.questions.some(x => x.story === (F.id || 'delhi') && x.beat === bi && x.q === a.q)) G.S.questions.push({story:F.id || 'delhi',beat: bi, q: a.q}); G.save(); queue = [['Davis', a.q]].concat(a.a.map(t => [F.who, t])); step(); } }); });
    if (asked.size || !left.length) opts.push({ text: bi < F.beats.length - 1 ? 'Go on ▶' : 'Finish the story ▶', go: true, fn: nextBeat });
    opts.forEach((o, i) => {
      const el = document.createElement('button'); el.className = 'choice' + (o.go ? ' go' : ''); el.innerHTML = G.tr((i + 1) + '. ' + o.text);
      el.onclick = e => { e.stopPropagation(); o.fn(); }; box.appendChild(el);
    });
    F._opts = opts; checkpoint('choice');
  }
  function beat(i) {
    bi = i; asked = new Set(); const b = F.beats[i];
    pic(b.img, b.band);
    queue = b.lines.map(t => [F.who, t]); step();
  }
  function nextBeat() { if (bi < F.beats.length - 1) beat(bi + 1); else recap(); }

  function card(html) {
    $('flash').querySelector('#fbbox').style.display = 'none';
    let el = $('fbcard'); if (!el) { el = document.createElement('div'); el.id = 'fbcard'; $('flash').appendChild(el); }
    el.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(13,10,20,.72)';
    el.innerHTML = `<div class="card recap">${G.tr(html)}</div>`;
    return el;
  }
  function recap() {
    mode = 'card'; const r = F.recap;
    const el = card(`<h2>📜 ${r.title}</h2>
      <h3>What happened</h3><ul>${r.ideas.map(t => `<li>${t}</li>`).join('')}</ul>
      <h3>Dates</h3><div class="timeline">${r.timeline.map(([y, t]) => `<div><b>${y}</b>${t}</div>`).join('')}</div>
      ${r.source ? `<h3>A voice from the time</h3><blockquote class="fbsource">${r.source.intro ? `<p class="muted">${r.source.intro}</p>` : ''}${r.source.quotes.map(q => `<p>“${q}”</p>`).join('')}<cite>${r.source.cite}</cite></blockquote>` : ''}
      <h3>Words to know</h3><p class="muted">Tap a word to see what it means.</p>
      <div class="chips">${r.terms.map(([t, d], i) => `<button type="button" class="chip" data-i="${i}" aria-expanded="false">${t}</button>`).join('')}</div>
      <div class="chipdef" aria-live="polite"></div>
      <div class="btns"><button class="btn" id="fbgo">Quick check ▶</button></div>`);
    // word chips, like the glossary taps in Davis and the Dispatches (definitions are translated with the card)
    const defs = r.terms.map(([t, d]) => [G.tr(t), G.tr(d)]), out = el.querySelector('.chipdef');
    el.querySelectorAll('.chip').forEach(b => b.onclick = e => {
      e.stopPropagation(); const [t, d] = defs[+b.dataset.i], on = b.getAttribute('aria-expanded') !== 'true';
      el.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-expanded', 'false'));
      b.setAttribute('aria-expanded', String(on)); out.innerHTML = on ? `<b>${t}</b>: ${d}` : ''; if (on) G.sfx('talk');
    });
    el.querySelector('#fbgo').onclick = e => { e.stopPropagation(); startCheck(); }; checkpoint('recap');
  }
  function startCheck() { checkQ = F.check.map((q, i) => i); firstTry = 0; wrongOnce = new Set(); ask(); }
  function ask(savedFeedback) {
    feedback = savedFeedback || null;
    mode = 'card';
    if (!feedback && !checkQ.length) return finish();
    const qi = feedback ? feedback.qi : checkQ[0], q = F.check[qi], n = feedback ? feedback.number : F.check.length - checkQ.length + 1;
    const el = card(`<h2>✅ Quick check</h2><p class="muted">Question ${Math.min(n, F.check.length)} · Get each one right to finish. A wrong answer comes back at the end.</p>
      <div class="q">${q.q}</div><div class="opts">${q.opts.map((o, i) => `<button class="choice" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}</div><div id="fbwhy"></div>`);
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
      if (ok) { if (G.onQuizCorrect) G.onQuizCorrect(); G.sfx('right'); if (!wrongOnce.has(qi)) firstTry++; checkQ.shift(); }
      else { G.sfx('no'); wrongOnce.add(qi); checkQ.push(checkQ.shift()); }
      feedback = {qi, answer:i, number:n}; showFeedback();
    });
    checkpoint('quiz');
  }

  function finish() {
    G.S.lastCheck = {firstTry, total: F.check.length};
    G.S.checks = G.S.checks || {}; const id = F.id || 'delhi', old = G.S.checks[id];
    G.S.checks[id] = { title: F.recap.title, firstTry: old ? Math.max(old.firstTry, firstTry) : firstTry, total: F.check.length };
    G.S.fbBest = G.S.fbBest == null ? firstTry : Math.max(G.S.fbBest, firstTry); G.save();
    const el = card(`<h2>🌟 Story complete</h2><p>You got <b>${firstTry} of ${F.check.length}</b> right on the first try.</p>${F.rewardHtml || ''}
      <div class="btns"><button class="btn alt" id="fbexport">Export my work</button><button class="btn" id="fbend">Back to ${F.backTo || 'the map'} ▶</button></div>`);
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
  G.flashback = function (def, cb) {
    F = def; done = cb; queue=[]; firstTry=0; checkQ=null; wrongOnce=new Set(); feedback=null;
    const resume = G.S.fbProgress && G.S.fbProgress.id === (F.id || 'delhi') ? G.S.fbProgress : null;
    const fl = $('flash'); fl.classList.remove('hidden');
    fl.innerHTML = `<div id="fbpic"></div><div id="fbband"></div><div id="fbbox"><div id="fbname"></div><div id="fbtext"></div><div id="fbchoices"></div><div id="fbnext">▶ click or press Enter</div></div>`;
    fl.onclick = () => { if (mode === 'line') step(); };
    G.fbKey = k => {
      if (mode === 'line' && (k === 'Enter' || k === ' ' || k === 'e')) step();
      else if (mode === 'choice' && /^[1-9]$/.test(k)) { const o = F._opts[+k - 1]; if (o) o.fn(); }
      else if (mode === 'card') {
        const options = [...$('flash').querySelectorAll('.opts .choice')];
        const index = /^[abc]$/.test(k) ? k.charCodeAt(0)-97 : /^[1-9]$/.test(k) ? +k-1 : -1;
        if (index >= 0 && options[index] && !options[index].disabled) options[index].click();
        else if (k === 'Enter' || k === ' ') { const next = $('fbn') || $('fbgo') || $('fbend'); if (next) next.click(); }
      }
    };
    G.song(def.song || '');
    if (resume) {
      bi = Math.max(0,Math.min(F.beats.length-1,resume.bi || 0)); asked = new Set(resume.asked || []); queue=resume.queue || []; checkQ=resume.checkQ; firstTry=resume.firstTry || 0; wrongOnce=new Set(resume.wrongOnce || []); pic(F.beats[bi].img,F.beats[bi].band);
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
