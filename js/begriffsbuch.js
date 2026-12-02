/* Begriffsbuch: Wörter im Kurier tragen eine Stecknadel. Ein roter Faden läuft von dort
   nach rechts zum Begriffsbuch. Ein Tipp auf die Nadel schwenkt die Ansicht hinüber zum Buch,
   der Faden spannt sich, und das Buch schlägt die passende Seite auf.
   Markierung im HTML:  <span class="bg" data-b="legitimitaet">Legitimität</span>
   Daten: js/begriffe.js (aus begriffe.json). */
(function () {
  'use strict';
  const LISTE = window.BEGRIFFE || [];
  if (!LISTE.length) return;
  const KURIERE = window.KURIERE || [];
  const NACH_ID = new Map(LISTE.map((b, i) => [b.id, i]));
  const BASIS = (() => {
    const s = document.currentScript && document.currentScript.src;
    return s ? new URL('../', s) : new URL('./', location.href);
  })();
  const HIER = document.body.dataset.kurier || (KURIERE.find((k) => new URL(k.pfad, BASIS).pathname === location.pathname) || {}).id;
  const NS = 'http://www.w3.org/2000/svg';
  const ruhig = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let offen = false, quelle = null, verschoben = [], korrigiert = [];

  /* ---------- Nadeln und Fäden im Kurier ---------- */
  const woerter = [...document.querySelectorAll('.bg[data-b]')].filter((w) => NACH_ID.has(w.dataset.b));
  if (!woerter.length) return;
  const nadeln = woerter.map((w) => {
    const b = LISTE[NACH_ID.get(w.dataset.b)];
    const n = el('button', 'bg-nadel');
    n.type = 'button';
    n.dataset.b = b.id;
    n.setAttribute('aria-label', `Im Begriffsbuch nachschlagen: ${b.wort}`);
    n.title = `${b.wort} – im Begriffsbuch nachschlagen`;
    w.append(n);
    w.addEventListener('click', (e) => { e.preventDefault(); oeffnen(b.id, n); });
    return n;
  });

  const netz = document.createElementNS(NS, 'svg');
  netz.setAttribute('class', 'bg-faeden');
  netz.setAttribute('aria-hidden', 'true');
  document.body.append(netz);
  const faeden = nadeln.map(() => { const p = document.createElementNS(NS, 'path'); netz.append(p); return p; });

  const sichtbar = (n) => (n.checkVisibility ? n.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true);
  function faedenZeichnen() {
    const vw = innerWidth, vh = innerHeight;
    netz.setAttribute('viewBox', `0 0 ${vw} ${vh}`);
    nadeln.forEach((n, i) => {
      const r = n.getBoundingClientRect();
      const p = faeden[i];
      if (offen || r.bottom < -40 || r.top > vh + 40 || r.width === 0 || !sichtbar(n)) { p.setAttribute('d', ''); return; }
      const x1 = r.left + r.width / 2, y1 = r.top + r.height * 0.35;
      const x2 = vw + 6, y2 = vh * 0.5 + (y1 - vh * 0.5) * 0.35;
      const durch = Math.min(40, (x2 - x1) * 0.05) + 6;        /* lockerer Faden hängt durch */
      p.setAttribute('d', `M${x1},${y1} Q${(x1 + x2) / 2},${Math.max(y1, y2) + durch} ${x2},${y2}`);
    });
  }
  let rafId = 0;
  const planen = () => { if (!rafId) rafId = requestAnimationFrame(() => { rafId = 0; faedenZeichnen(); }); };
  addEventListener('scroll', planen, { passive: true });
  addEventListener('resize', planen);
  (function laufend() { faedenZeichnen(); setTimeout(() => requestAnimationFrame(laufend), 120); })();

  /* ---------- Das Buch ---------- */
  const schicht = el('div', 'bb-schicht');
  schicht.setAttribute('role', 'dialog');
  schicht.setAttribute('aria-modal', 'true');
  schicht.setAttribute('aria-label', 'Begriffsbuch');
  schicht.hidden = true;
  schicht.innerHTML = `
    <svg class="bb-faden" aria-hidden="true"><path/></svg>
    <div class="bb-tisch">
      <button type="button" class="bb-zurueck">← zurück zum Kurier</button>
      <div class="bb-buch">
        <div class="bb-seite bb-seite--l"><div class="bb-inhalt"></div><span class="bb-oese" aria-hidden="true"></span></div>
        <div class="bb-seite bb-seite--r"><div class="bb-inhalt"></div></div>
        <div class="bb-blatt" aria-hidden="true"></div>
      </div>
      <div class="bb-nav">
        <button type="button" class="bb-blaettern" data-dir="-1" aria-label="Vorheriger Begriff">‹</button>
        <button type="button" class="bb-register-knopf">Register</button>
        <button type="button" class="bb-blaettern" data-dir="1" aria-label="Nächster Begriff">›</button>
      </div>
    </div>`;
  document.body.append(schicht);
  const $ = (s) => schicht.querySelector(s);
  const links = $('.bb-seite--l .bb-inhalt'), rechts = $('.bb-seite--r .bb-inhalt');
  const fadenPfad = $('.bb-faden path'), oese = $('.bb-oese'), blatt = $('.bb-blatt');

  function kurierZeile(id) {
    const k = KURIERE.find((x) => x.id === id);
    if (!k) return '';
    const name = `<b>${esc(k.thema)}</b> <small>${esc(k.zeitraum || k.jahr || '')}</small>`;
    if (id === HIER) return `<li class="bb-hier">${name} <em>– du liest gerade hier</em></li>`;
    if (k.status === 'fertig') return `<li><a href="${new URL(k.pfad, BASIS).href}">${name}</a></li>`;
    return `<li class="bb-bald">${name} <em>– in Arbeit</em></li>`;
  }
  let aktuell = 0, registerOffen = false;
  function zeigen(i) {
    aktuell = (i + LISTE.length) % LISTE.length;
    registerOffen = false;
    const b = LISTE[aktuell];
    links.innerHTML = `
      <p class="bb-kopf">Begriffsbuch · Kurs Geschichte</p>
      <h2 class="bb-wort">${esc(b.wort)}</h2>
      <p class="bb-zeit">${esc(b.zeit)}</p>
      <p class="bb-text${b.erklaerung.startsWith('(') ? ' bb-text--klammer' : ''}">${esc(b.erklaerung)}</p>
      <p class="bb-fuss"><span>📖 Kursbuch Geschichte ${esc(b.kursbuch)}</span><span class="bb-nr">${aktuell * 2 + 1}</span></p>`;
    rechts.innerHTML = `
      <p class="bb-kopf">${esc(b.wort[0].toUpperCase())}</p>
      <h3>Kommt vor in</h3>
      <ul class="bb-kuriere">${b.kuriere.map(kurierZeile).join('')}</ul>
      ${b.siehe.length ? `<h3>Siehe auch</h3><p class="bb-siehe">${b.siehe.map((s) => `<button type="button" data-b="${s}">→ ${esc(LISTE[NACH_ID.get(s)].wort)}</button>`).join('')}</p>` : ''}
      <p class="bb-fuss"><span></span><span class="bb-nr">${aktuell * 2 + 2}</span></p>`;
  }
  function register() {
    registerOffen = true;
    const haelfte = Math.ceil(LISTE.length / 2);
    const liste = (teil) => `<ol class="bb-reg">${teil.map((b) => `<li><button type="button" data-b="${b.id}"><span>${esc(b.wort)}</span><i></i><span>${NACH_ID.get(b.id) * 2 + 1}</span></button></li>`).join('')}</ol>`;
    links.innerHTML = `<p class="bb-kopf">Begriffsbuch · Kurs Geschichte</p><h2 class="bb-wort">Register</h2>${liste(LISTE.slice(0, haelfte))}`;
    rechts.innerHTML = `<p class="bb-kopf">&nbsp;</p><h3>&nbsp;</h3>${liste(LISTE.slice(haelfte))}`;
  }

  function blaettern(fn, dir = 1) {
    if (ruhig() || !window.gsap) { fn(); return; }
    gsap.killTweensOf(blatt);
    const vorwaerts = dir > 0;
    gsap.timeline()
      .set(blatt, { display: 'block', left: vorwaerts ? '50%' : '0%', transformOrigin: vorwaerts ? 'left center' : 'right center', rotationY: 0, autoAlpha: 1 })
      .to(blatt, { rotationY: vorwaerts ? -180 : 180, duration: 0.6, ease: 'power2.inOut' })
      .add(fn, 0.3)
      .set(blatt, { display: 'none' });
  }

  schicht.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) { if (e.target === schicht || e.target.classList.contains('bb-tisch')) schliessen(); return; }
    if (b.classList.contains('bb-zurueck')) schliessen();
    else if (b.dataset.dir) { const d = +b.dataset.dir; blaettern(() => zeigen(registerOffen ? (d > 0 ? 0 : LISTE.length - 1) : aktuell + d), d); }
    else if (b.classList.contains('bb-register-knopf')) blaettern(registerOffen ? () => zeigen(aktuell) : register, registerOffen ? 1 : -1);
    else if (b.dataset.b) { const z = NACH_ID.get(b.dataset.b); blaettern(() => zeigen(z), z >= aktuell ? 1 : -1); }
  });
  /* Wischen im Buch blättert, die Seite selbst scrollt nicht */
  let wischX = null;
  schicht.addEventListener('touchstart', (e) => { wischX = e.touches[0].clientX; }, { passive: true });
  schicht.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  schicht.addEventListener('touchend', (e) => {
    if (wischX == null) return;
    const dx = e.changedTouches[0].clientX - wischX; wischX = null;
    if (Math.abs(dx) > 50) { const d = dx < 0 ? 1 : -1; blaettern(() => zeigen(aktuell + d), d); }
  });
  schicht.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  addEventListener('keydown', (e) => {
    if (!offen) return;
    if ([' ', 'PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp'].includes(e.key) && !e.target.closest('button, a')) e.preventDefault();
    if (e.key === 'Escape') schliessen();
    else if (e.key === 'ArrowRight') blaettern(() => zeigen(aktuell + 1), 1);
    else if (e.key === 'ArrowLeft') blaettern(() => zeigen(aktuell - 1), -1);
    else if (e.key === 'Tab') {              /* Fokus bleibt im Buch */
      const f = [...schicht.querySelectorAll('button, a[href]')].filter((x) => x.offsetParent);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Kameraschwenk ---------- */
  function fadenSpannen() {
    if (!quelle) return;
    const a = quelle.getBoundingClientRect(), z = oese.getBoundingClientRect();
    let x1 = a.left + a.width / 2, y1 = a.top + a.height * 0.35;
    if (x1 > z.left) { x1 = -10; y1 = z.top + z.height / 2 + 30; }   /* ohne Schwenk: Faden kommt von links */
    fadenPfad.setAttribute('d', `M${x1},${y1} L${z.left + z.width / 2},${z.top + z.height / 2}`);
  }
  function seiteVorbereiten() {
    /* Alles außer dem Buch wird verschoben. Was darin fest angeheftet ist (gepinnte Szenen),
       würde sonst an den Seitenanfang springen – deshalb rechnen wir es um. */
    verschoben = [...document.body.children].filter((c) => c !== schicht && c.tagName !== 'SCRIPT');
    korrigiert = [];
    verschoben.forEach((t) => {
      if (getComputedStyle(t).position === 'fixed') return;
      const tr = t.getBoundingClientRect();
      t.querySelectorAll('*').forEach((e) => {
        const cs = getComputedStyle(e);
        if (cs.position !== 'fixed') return;
        korrigiert.push([e, e.style.top, e.style.left]);
        e.style.top = (parseFloat(cs.top) - tr.top) + 'px';
        e.style.left = (parseFloat(cs.left) - tr.left) + 'px';
      });
    });
  }
  function seiteZuruecksetzen() {
    verschoben.forEach((t) => { t.style.transform = ''; t.style.willChange = ''; });
    korrigiert.forEach(([e, top, left]) => { e.style.top = top; e.style.left = left; });
    verschoben = []; korrigiert = [];
  }

  function oeffnen(id, nadel) {
    if (offen) return;
    offen = true; quelle = nadel;
    zeigen(NACH_ID.get(id));
    faedenZeichnen();
    document.documentElement.classList.add('bb-offen');
    schicht.hidden = false;
    const fertig = () => { fadenSpannen(); $('.bb-zurueck').focus({ preventScroll: true }); };
    if (ruhig() || !window.gsap) { if (window.gsap) gsap.set(schicht, { x: 0 }); fertig(); return; }
    seiteVorbereiten();
    const w = innerWidth;
    gsap.timeline({ onUpdate: fadenSpannen, onComplete: fertig })
      .fromTo(verschoben, { x: 0 }, { x: -w, duration: 0.95, ease: 'power3.inOut', force3D: true })
      .fromTo(schicht, { x: w }, { x: 0, duration: 0.95, ease: 'power3.inOut' }, 0)
      .fromTo('.bb-buch', { rotationY: -24, scale: 0.92 }, { rotationY: 0, scale: 1, duration: 0.7, ease: 'power2.out' }, 0.45);
  }
  function schliessen() {
    if (!offen) return;
    const ende = () => {
      seiteZuruecksetzen();
      schicht.hidden = true;
      document.documentElement.classList.remove('bb-offen');
      fadenPfad.setAttribute('d', '');
      offen = false;
      if (quelle) quelle.focus({ preventScroll: true });
      quelle = null;
      faedenZeichnen();
    };
    if (ruhig() || !window.gsap || !verschoben.length) { ende(); return; }
    const w = innerWidth;
    gsap.timeline({ onUpdate: fadenSpannen, onComplete: ende })
      .to(verschoben, { x: 0, duration: 0.85, ease: 'power3.inOut' })
      .to(schicht, { x: w, duration: 0.85, ease: 'power3.inOut' }, 0);
  }
  addEventListener('resize', () => { if (offen) fadenSpannen(); });
})();
