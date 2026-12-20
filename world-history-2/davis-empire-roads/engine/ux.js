/* Davis Unit 4 · student-facing UI tidy-up (Claude, 2026-12-19)
   - Menu: teacher-only controls (jump buttons, flashback shortcuts, slot names, events) fold into one closed "Teacher tools" box.
   - Phone held upright: a "turn your device sideways" card, because the 960x600 stage is too small to read in portrait. */
(function () {
  const G = window.G, $ = G.$;

  /* ---------- menu: fold teacher controls ---------- */
  const menu = G.menu;
  G.menu = function () {
    menu();
    const card = document.querySelector('#panel .card'), btns = card && card.querySelector('.btns'); if (!btns) return;
    // every .alt button is a teacher jump, except the ones marked .student (Start over)
    const jumps = [...btns.querySelectorAll('.btn.alt:not(.student)')], tools = [...btns.querySelectorAll('.btn.teacher')];
    const extras = [...card.querySelectorAll('.teacher-only')];
    if (!jumps.length && !tools.length && !extras.length) return;
    const box = document.createElement('details'); box.className = 'teacherbox';
    if (G.S.teacherOpen) box.open = true;
    box.ontoggle = () => { G.S.teacherOpen = box.open; G.save(); };
    box.innerHTML = `<summary>${G.tr('Teacher tools')}</summary><h3>${G.tr('Jump to a part')}</h3><div class="evbtns jumps"></div>`;
    const row = box.querySelector('.jumps');
    jumps.forEach(b => row.appendChild(b));
    if (tools.length) { const t = document.createElement('div'); t.className = 'evbtns'; tools.forEach(b => { b.classList.add('alt'); t.appendChild(b); }); box.appendChild(t); }
    extras.forEach(x => box.appendChild(x));
    card.insertBefore(box, btns);
  };

  /* ---------- phone held upright ---------- */
  // built after i18n.js has loaded, so the line is translated
  window.addEventListener('DOMContentLoaded', () => {
    const turn = document.createElement('div'); turn.id = 'turnDevice'; turn.setAttribute('role', 'status');
    turn.innerHTML = `<div class="turn-icon" aria-hidden="true">📱 ↻</div><p>${G.tr('Turn your device sideways to play.')}</p>`;
    if (document.body.classList.contains('rtl-text')) turn.dir = 'rtl';
    document.body.appendChild(turn);
  });
})();
