/* Kurier-Leiste als Karussell: Der Kurier in der Mitte ist groß, die Nachbarn werden kleiner,
   blasser und rücken nach außen. Wischen dreht das Karussell, Antippen öffnet den Kurier.
   Daten aus js/kuriere.js (erzeugt aus kuriere.json); die Seite nennt ihren Kurier über
   <body data-kurier="…">. Ohne JavaScript fehlt nur die Leiste. */
(function () {
  'use strict';
  const alle = window.KURIERE || [];
  // Extras („nur good to know“) erscheinen erst nach dem Umschalten – oder wenn man gerade eines liest
  const hier = alle.find((k) => k.id === document.body.dataset.kurier);
  let mitExtras = false;
  try { mitExtras = localStorage.getItem('kl-extras') === '1'; } catch (e) { /* privat */ }
  if (hier && hier.art === 'extra') mitExtras = true;
  const anzahlExtras = alle.filter((k) => k.art === 'extra').length;
  const liste = mitExtras ? alle : alle.filter((k) => k.art !== 'extra');
  const skript = document.currentScript;
  if (!liste.length || !skript) return;

  const basis = new URL('../', skript.src);
  const aktuell = document.body.dataset.kurier;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const nav = document.createElement('nav');
  nav.className = 'kurier-leiste';
  nav.setAttribute('aria-label', 'Kuriere – Themen des Geschichtskurses');
  nav.innerHTML =
    '<button class="kl-pfeil kl-pfeil--links" type="button" aria-label="Vorheriger Kurier">‹</button>' +
    '<div class="kl-track"></div>' +
    '<button class="kl-pfeil kl-pfeil--rechts" type="button" aria-label="Nächster Kurier">›</button>';
  const track = nav.querySelector('.kl-track');

  liste.forEach((k) => {
    const a = document.createElement('a');
    a.className = 'kl-item' + (k.art === 'extra' ? ' kl-item--extra' : '');
    a.dataset.id = k.id;
    a.dataset.stil = k.id;
    if (k.art === 'extra') a.dataset.art = 'extra';
    a.href = new URL(k.pfad, basis).href;
    a.innerHTML = '<span class="kl-innen"><span class="kl-jahr">' + esc(k.jahr) + '</span><span class="kl-name">' + esc(k.kurz || k.thema) + '</span></span>';
    a.title = k.thema + ' (' + k.zeitraum + ')' + (k.art === 'extra' ? ' – nur good to know' : '');
    if (k.id === aktuell) a.setAttribute('aria-current', 'page');
    track.appendChild(a);
  });

  if (anzahlExtras) {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'kl-extras';
    t.setAttribute('aria-pressed', String(mitExtras));
    t.title = mitExtras ? 'Extra-Themen ausblenden' : 'Extra-Themen („nur good to know“) einblenden';
    t.innerHTML = mitExtras ? '− Extras' : '+ Extras <small>' + anzahlExtras + '</small>';
    t.addEventListener('click', () => {
      try { localStorage.setItem('kl-extras', mitExtras ? '0' : '1'); } catch (e) { /* privat */ }
      location.reload();
    });
    nav.appendChild(t);
  }
  document.body.prepend(nav);
  document.body.classList.add('hat-kurier-leiste');
  const items = [...track.children];

  /* ---------- Karussell ---------- */
  const reduziert = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const breit = () => window.innerWidth >= 760;
  function fokus() {
    const mitte = track.scrollLeft + track.clientWidth / 2;
    const halb = track.clientWidth / 2;
    const groß = breit() ? 1.42 : 1.32;
    const klein = breit() ? 0.84 : 0.78;
    let best = null, bestD = Infinity;
    items.forEach((a) => {
      const c = a.offsetLeft + a.offsetWidth / 2;
      const d = (c - mitte) / halb;               // -1 … 1 innerhalb der Leiste
      const t = Math.min(Math.abs(d), 1);
      const k = Math.min(t / 0.55, 1);            // 0 = Mitte, 1 = Rand
      const s = groß - (groß - klein) * (1 - (1 - k) * (1 - k));
      // Nachbarn weichen dem großen Kurier aus
      const platz = (items[0].offsetWidth * (groß - 1)) / 2 + 10;
      const x = Math.sign(d) * platz * Math.sin(Math.PI * Math.min(t / 0.9, 1));
      const innen = a.firstElementChild;
      innen.style.transform = 'translateX(' + x.toFixed(1) + 'px) scale(' + s.toFixed(3) + ')';
      innen.style.opacity = (1 - 0.55 * k).toFixed(2);
      a.style.zIndex = String(100 - Math.round(t * 100));
      if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = a; }
    });
    items.forEach((a) => a.classList.toggle('kl-fokus', a === best));
  }
  function zentrieren(a, sanft) {
    const ziel = a.offsetLeft + a.offsetWidth / 2 - track.clientWidth / 2;
    track.scrollTo({ left: ziel, behavior: sanft && !reduziert ? 'smooth' : 'auto' });
  }
  let rafF = 0;
  track.addEventListener('scroll', () => { if (!rafF) rafF = requestAnimationFrame(() => { rafF = 0; fokus(); }); }, { passive: true });
  window.addEventListener('resize', () => { gewischt = false; items.forEach((x) => { x.firstElementChild.style.transform = 'none'; }); runden(); const a = track.querySelector('.kl-fokus') || track.querySelector('[aria-current]'); if (a) zentrieren(a, false); fokus(); });

  // ganze Pixel für Breiten und Rand – sonst liegt der Einrastpunkt zwischen zwei Pixeln
  // und die Leiste zittert endlos zwischen ihnen hin und her
  function runden() {
    items.forEach((a) => { a.style.width = ''; });
    // gerade Breite: dann liegt die Mitte jedes Eintrags auf einem ganzen Pixel
    items.forEach((a) => { const w = Math.ceil(a.getBoundingClientRect().width); a.style.width = (w + (w % 2)) + 'px'; });
    // die Leiste selbst gerade breit machen (Mitte auf ganzem Pixel, auch bei ungeraden Bildschirmbreiten)
    track.style.marginRight = '';
    const bw = track.getBoundingClientRect().width;
    const rest = bw - 2 * Math.floor(bw / 2);
    if (rest > 0.01) track.style.marginRight = rest.toFixed(2) + 'px';
    track.style.paddingLeft = track.style.paddingRight = '';
    const rand = Math.round(parseFloat(getComputedStyle(track).paddingLeft));
    track.style.paddingLeft = track.style.paddingRight = rand + 'px';
  }
  const start = track.querySelector('[aria-current]') || items[0];
  items.forEach((a) => { a.firstElementChild.style.transform = 'none'; });
  runden();
  zentrieren(start, false);
  fokus();
  // nach dem Laden der Schriften stimmen die Breiten – noch einmal mittig ausrichten
  // nur solange noch niemand die Leiste berührt hat (sonst würde ein Wischen rückgängig gemacht)
  let beruehrt = false;
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach((ev) => track.addEventListener(ev, () => { beruehrt = true; }, { passive: true }));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!beruehrt) { items.forEach((x) => { x.firstElementChild.style.transform = 'none'; }); runden(); zentrieren(start, false); fokus(); } });

  // Pfeile (nur auf Geräten mit Maus sichtbar)
  const schritt = (r) => {
    const i = items.indexOf(track.querySelector('.kl-fokus'));
    const n = items[Math.max(0, Math.min(items.length - 1, i + r))];
    if (n) zentrieren(n, true);
  };
  nav.querySelector('.kl-pfeil--links').addEventListener('click', () => schritt(-1));
  nav.querySelector('.kl-pfeil--rechts').addEventListener('click', () => schritt(1));
  // Klicken/Antippen öffnet den Kurier sofort – auf allen Geräten, auch wenn er nur halb sichtbar ist
  // Ein Klick genügt: der Kurier gleitet in die Mitte und öffnet sich gleich danach
  items.forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button > 0) return; // neuer Tab o. Ä.: Browser machen lassen
    e.preventDefault();
    gewischt = false;
    clearTimeout(ruheTimer);
    a.classList.add('kl-oeffnet');
    const weit = Math.abs(a.offsetLeft + a.offsetWidth / 2 - track.clientWidth / 2 - track.scrollLeft) > 4;
    if (weit) zentrieren(a, true);
    setTimeout(() => { window.location.href = a.href; }, weit && !reduziert ? 380 : 0);
  }));
  // Tastatur: Fokus holt den Eintrag in die Mitte (öffnet aber nichts – das macht Enter)
  items.forEach((a) => a.addEventListener('focus', () => {
    if (a.matches(':focus-visible')) { gewischt = false; zentrieren(a, true); }
  }));

  /* ---------- Wischen wählt direkt aus ---------- */
  // Kommt das Karussell nach einer Wischbewegung (oder einem Antippen/Pfeil) auf einem anderen
  // Kurier zur Ruhe, wird dieser sofort geöffnet – kein zusätzliches Antippen nötig.
  let gewischt = false;
  let ruheTimer = 0;
  const merken = () => { gewischt = true; };
  ['touchstart', 'pointerdown', 'wheel'].forEach((ev) => track.addEventListener(ev, merken, { passive: true }));
  nav.querySelectorAll('.kl-pfeil').forEach((b) => b.addEventListener('click', merken));
  const zurRuhe = () => {
    if (!gewischt) return;
    const a = track.querySelector('.kl-fokus');
    if (!a || a.getAttribute('aria-current') === 'page') return;
    gewischt = false;
    a.classList.add('kl-oeffnet');
    window.location.href = a.href;
  };
  let letzteLage = track.scrollLeft;
  track.addEventListener('scroll', () => {
    if (Math.abs(track.scrollLeft - letzteLage) <= 1) return; // Bewegungen unter einem Pixel zählen nicht
    letzteLage = track.scrollLeft;
    clearTimeout(ruheTimer);
    ruheTimer = setTimeout(zurRuhe, 420);
  }, { passive: true });

  /* ---------- beim Runterscrollen ausblenden, beim Hochscrollen zeigen ---------- */
  let letztesY = window.scrollY;
  let tick = false;
  const nahOben = (y) => y < (window.KURIER_START_Y || 0) + 80;
  window.addEventListener('scroll', () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const d = y - letztesY;
      if (nahOben(y) || d < -6) nav.classList.remove('kl-weg');
      else if (d > 6) nav.classList.add('kl-weg');
      if (Math.abs(d) > 6 || nahOben(y)) letztesY = y;
      tick = false;
    });
  }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('kl-weg'));
})();
