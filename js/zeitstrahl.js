/* Zeitstrahl aller Kuriere – liegt über der Titelseite.
   Stufenlos zoombar (Knöpfe, Strg/Pinch + Mausrad, zwei Finger), seitlich verschiebbar, durchsuchbar,
   filterbar nach Kursthemen und Extras („nur good to know“).
   Braucht js/kuriere.js und ein <section id="zeitstrahl"> direkt vor dem Kurier. */
(function () {
  'use strict';
  const alle = window.KURIERE || [];
  const sektion = document.getElementById('zeitstrahl');
  const skript = document.currentScript;
  if (!alle.length || !sektion || !skript) return;

  const basis = new URL('../', skript.src);
  const aktuellId = document.body.dataset.kurier;
  const aktuell = alle.find((k) => k.id === aktuellId);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MIN = Math.floor(Math.min(...alle.map((k) => k.von)) / 10) * 10 - 10;
  const MAX = Math.ceil(Math.max(...alle.map((k) => k.bis)) / 10) * 10 + 10;
  const EPOCHEN = [
    ...(MIN < 1440 ? [['Spätmittelalter', MIN, 1450]] : []),
    ['Frühe Neuzeit', Math.max(MIN, 1450), 1789], ['Das lange 19. Jahrhundert', 1789, 1914],
    ['Zeitalter der Weltkriege', 1914, 1945], ['Kalter Krieg & Einheit', 1945, MAX],
  ];

  const karte = aktuell && aktuell.karte
    ? '<figure class="zs-europa"><img src="' + esc(new URL(aktuell.karte, basis).href) + '" alt="' + esc(aktuell.karte_titel || 'Historische Karte') +
      '" loading="lazy"><figcaption>' + esc(aktuell.karte_titel || '') + '</figcaption></figure>'
    : '';

  sektion.innerHTML =
    '<div class="zs-inner">' +
      '<header class="zs-kopf"><p class="zs-kicker">Alle Kuriere · ' + MIN + '–' + MAX + '</p>' +
      '<h2 class="zs-titel">Zeitstrahl</h2>' +
      '<p class="zs-unter">Suchen, zoomen, seitlich schieben – und auf einen Kurier tippen, um ihn aufzuschlagen.</p></header>' +
      '<div class="zs-steuer">' +
        '<label class="zs-suche"><span class="zs-lupe" aria-hidden="true">⌕</span><input type="search" placeholder="Thema, Person oder Jahr suchen …" aria-label="Zeitstrahl durchsuchen" autocomplete="off"></label>' +
        '<div class="zs-filter" role="group" aria-label="Welche Themen zeigen?">' +
          '<button type="button" data-f="alle" aria-pressed="true">Alle</button>' +
          '<button type="button" data-f="kurs" aria-pressed="false">Kurs</button>' +
          '<button type="button" data-f="extra" aria-pressed="false">nur good to know</button>' +
        '</div>' +
        '<div class="zs-zoom" role="group" aria-label="Zoom">' +
          '<button type="button" data-z="-1" aria-label="Herauszoomen">−</button>' +
          '<button type="button" data-z="0" aria-label="Ganzen Zeitraum zeigen">Alles</button>' +
          '<button type="button" data-z="1" aria-label="Hineinzoomen">+</button>' +
        '</div>' +
      '</div>' +
      '<ol class="zs-treffer" hidden></ol>' +
      '<div class="zs-fenster" tabindex="0" aria-label="Zeitstrahl, seitlich verschiebbar"><div class="zs-band"><div class="zs-epochen"></div><div class="zs-achse"></div><div class="zs-ticks"></div><ol class="zs-linie"></ol></div></div>' +
      '<p class="zs-hilfe">Zoomen: Knöpfe, zwei Finger oder Strg + Mausrad · Verschieben: wischen oder ziehen</p>' +
      karte +
      '<a class="zs-weiter" href="#">' + (aktuell ? esc(aktuell.kurz || aktuell.thema) : 'Zum Kurier') + ' lesen <span aria-hidden="true">↓</span></a>' +
    '</div>';

  const $ = (s) => sektion.querySelector(s);
  const fenster = $('.zs-fenster'), band = $('.zs-band'), linie = $('.zs-linie'), ticks = $('.zs-ticks'), epochenEl = $('.zs-epochen');
  const suchfeld = $('.zs-suche input'), trefferEl = $('.zs-treffer');

  // Stationen einmal anlegen, Lage wird bei jedem Zoom neu berechnet
  const stationen = alle.map((k) => {
    const li = document.createElement('li');
    const extra = k.art === 'extra';
    li.className = 'zs-station' + (extra ? ' zs-station--extra' : '');
    li.innerHTML = '<a class="zs-item' + (k.id === aktuellId ? ' zs-item--aktuell' : '') + '" data-stil="' + esc(k.id) + '"' + (extra ? ' data-art="extra"' : '') + ' data-von="' + k.von +
      '" data-id="' + esc(k.id) + '" title="' + esc(k.kurztext || k.thema) + '" href="' + esc(new URL(k.pfad, basis).href) + '"' + (k.id === aktuellId ? ' aria-current="page"' : '') + '>' +
      '<span class="zs-punkt" aria-hidden="true"></span>' +
      '<span class="zs-karte"><span class="zs-jahr">' + esc(k.jahr) + '</span><span class="zs-name">' + esc(k.kurz || k.thema) + '</span>' +
      '<span class="zs-zeit">' + esc(k.zeitraum) + '</span>' + (extra ? '<span class="zs-extra">nur good to know</span>' : '') + '</span></a>';
    linie.appendChild(li);
    const text = [k.thema, k.kurz, k.jahr, k.zeitraum, k.zeitung, k.stichworte || '', k.kurztext || ''].join(' ').toLowerCase();
    return { k, li, extra, text };
  });
  EPOCHEN.forEach(([n]) => { const d = document.createElement('div'); d.className = 'zs-epoche'; d.innerHTML = '<span>' + esc(n) + '</span>'; epochenEl.appendChild(d); });

  let skala = 6;          // Pixel pro Jahr
  let filter = 'alle';
  let suche = '';
  const minSkala = () => Math.max(0.5, (fenster.clientWidth - 40) / (MAX - MIN));
  const maxSkala = 80;
  const xVon = (j) => 20 + (j - MIN) * skala;

  function zeichnen() {
    band.style.width = Math.round(xVon(MAX) + 20) + 'px';
    // Epochen-Bänder
    [...epochenEl.children].forEach((d, i) => {
      const [, a, b] = EPOCHEN[i];
      d.style.left = xVon(a) + 'px'; d.style.width = (b - a) * skala + 'px';
    });
    // Jahresmarken: Abstand mindestens ~80 px
    const schritte = [1, 2, 5, 10, 25, 50, 100];
    const s = schritte.find((x) => x * skala >= 80) || 100;
    let html = '';
    for (let j = Math.ceil(MIN / s) * s; j <= MAX; j += s) html += '<span style="left:' + xVon(j).toFixed(1) + 'px">' + j + '</span>';
    ticks.innerHTML = html;
    // Weit herausgezoomt: nur Punkte mit schräger Beschriftung (Überblick)
    const sichtbar = stationen.filter((st) => !st.li.hidden);
    const kompakt = skala < 2.6;
    band.classList.toggle('zs-kompakt', kompakt);
    if (kompakt) {
      sichtbar.forEach((st) => {
        st.li.style.left = xVon(st.k.von).toFixed(1) + 'px';
        st.li.style.setProperty('--reihe', 0);
        st.li.classList.toggle('zs-station--unten', st.extra);
      });
      band.style.setProperty('--stufen', 1);
      return;
    }
    // Kursthemen als Karten über der Linie (in Reihen, damit nichts überlappt),
    // Extras („nur good to know“) als schräge Beschriftung darunter
    const ende = [];
    let reihen = 1;
    sichtbar.forEach((st) => {
      const x = xVon(st.k.von);
      st.li.style.left = x.toFixed(1) + 'px';
      st.li.classList.toggle('zs-station--unten', st.extra);
      st.li.classList.toggle('zs-station--mini', st.extra);
      if (st.extra) { st.li.style.setProperty('--reihe', 0); return; }
      let r = 0;
      while (ende[r] !== undefined && ende[r] + 8 > x) r++;
      ende[r] = x + 150;
      reihen = Math.max(reihen, r + 1);
      st.li.style.setProperty('--reihe', r);
    });
    band.style.setProperty('--stufen', reihen);
  }

  function zoomen(neu, fokusX) {
    neu = Math.max(minSkala(), Math.min(maxSkala, neu));
    if (fokusX === undefined) fokusX = fenster.clientWidth / 2;
    const jahr = MIN + (fenster.scrollLeft + fokusX - 20) / skala;
    skala = neu;
    zeichnen();
    fenster.scrollLeft = (jahr - MIN) * skala + 20 - fokusX;
  }
  function zeigeJahr(j, sanft) {
    fenster.scrollTo({ left: xVon(j) - fenster.clientWidth / 2, behavior: sanft ? 'smooth' : 'auto' });
  }

  // Knöpfe
  $('.zs-zoom').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const z = +b.dataset.z;
    if (z === 0) { skala = minSkala(); zeichnen(); fenster.scrollLeft = 0; } else zoomen(skala * (z > 0 ? 1.6 : 1 / 1.6));
  });
  // Strg + Mausrad, Trackpad-Pinch (kommt als wheel mit ctrlKey)
  fenster.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      zoomen(skala * Math.exp(-e.deltaY * 0.01), e.clientX - fenster.getBoundingClientRect().left);
    } else if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) {
      e.preventDefault(); fenster.scrollLeft += e.deltaY;
    }
  }, { passive: false });
  // Zwei Finger: Pinch-Zoom; Maus: Ziehen zum Verschieben
  const zeiger = new Map();
  let pinch = null, ziehen = null, gezogen = false;
  fenster.addEventListener('pointerdown', (e) => {
    zeiger.set(e.pointerId, e);
    if (zeiger.size === 2) {
      const [a, b] = [...zeiger.values()];
      pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: skala };
    } else if (e.pointerType === 'mouse' && e.button === 0) {
      ziehen = { x: e.clientX, l: fenster.scrollLeft }; gezogen = false;
    }
  });
  fenster.addEventListener('pointermove', (e) => {
    if (!zeiger.has(e.pointerId)) return;
    zeiger.set(e.pointerId, e);
    if (pinch && zeiger.size === 2) {
      const [a, b] = [...zeiger.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      const mitte = (a.clientX + b.clientX) / 2 - fenster.getBoundingClientRect().left;
      zoomen(pinch.s * d / pinch.d, mitte);
    } else if (ziehen) {
      const dx = e.clientX - ziehen.x;
      if (Math.abs(dx) > 4) { gezogen = true; fenster.classList.add('zs-zieht'); }
      fenster.scrollLeft = ziehen.l - dx;
    }
  });
  const loslassen = (e) => { zeiger.delete(e.pointerId); if (zeiger.size < 2) pinch = null; ziehen = null; fenster.classList.remove('zs-zieht'); };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => fenster.addEventListener(ev, loslassen));
  // nach dem Ziehen keinen Kurier aus Versehen öffnen
  fenster.addEventListener('click', (e) => { if (gezogen) { e.preventDefault(); gezogen = false; } }, true);
  // Pfeiltasten im Fenster
  fenster.addEventListener('keydown', (e) => {
    if (e.key === '+' || e.key === '=') zoomen(skala * 1.4);
    else if (e.key === '-') zoomen(skala / 1.4);
  });

  // Filter
  $('.zs-filter').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    filter = b.dataset.f;
    sektion.querySelectorAll('.zs-filter button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    anwenden();
  });
  // Suche
  suchfeld.addEventListener('input', () => { suche = suchfeld.value.trim().toLowerCase(); anwenden(); });
  suchfeld.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const a = trefferEl.querySelector('a'); if (a) { e.preventDefault(); a.click(); } }
  });

  function anwenden() {
    const woerter = suche.split(/\s+/).filter(Boolean);
    const treffer = [];
    stationen.forEach((st) => {
      const passtFilter = filter === 'alle' || (filter === 'extra') === st.extra;
      const passtSuche = !woerter.length || woerter.every((w) => st.text.includes(w) || (/^\d{3,4}$/.test(w) && +w >= st.k.von && +w <= st.k.bis));
      st.li.hidden = !passtFilter;
      st.li.classList.toggle('zs-station--treffer', !!woerter.length && passtSuche && passtFilter);
      st.li.classList.toggle('zs-station--blass', !!woerter.length && !passtSuche);
      if (woerter.length && passtSuche && passtFilter) treffer.push(st);
    });
    zeichnen();
    if (woerter.length) {
      trefferEl.hidden = false;
      trefferEl.innerHTML = treffer.length
        ? treffer.slice(0, 12).map((st) => '<li><a href="' + esc(new URL(st.k.pfad, basis).href) + '" data-id="' + esc(st.k.id) + '"><b>' + esc(st.k.jahr) + '</b> ' + esc(st.k.thema) +
            (st.extra ? ' <span class="zs-extra">nur good to know</span>' : '') + '</a></li>').join('')
        : '<li class="zs-nichts">Nichts gefunden.</li>';
      if (treffer.length) zeigeJahr(treffer[0].k.von, true);
    } else { trefferEl.hidden = true; trefferEl.innerHTML = ''; }
  }

  // Start: ungefähr 150 Jahre im Blick, der aktuelle Kurier in der Mitte
  function start() {
    skala = Math.max(minSkala(), 3, Math.min(maxSkala, fenster.clientWidth / 150));
    zeichnen();
    zeigeJahr(aktuell ? aktuell.von : MIN, false);
  }
  start();
  let breite = fenster.clientWidth;
  window.addEventListener('resize', () => {
    if (fenster.clientWidth === breite) return;
    breite = fenster.clientWidth;
    const mitte = MIN + (fenster.scrollLeft + fenster.clientWidth / 2 - 20) / skala;
    skala = Math.max(minSkala(), skala); zeichnen(); zeigeJahr(mitte, false);
  });

  // Start auf dem Kurier, der Zeitstrahl liegt darüber. Gesprungen wird erst, wenn die ganze Seite
  // da ist (vorher ist sie zu kurz); bis dahin bleibt der Zeitstrahl unsichtbar (kein Aufblitzen).
  const ziel = () => { let n = sektion.nextElementSibling; while (n && n.tagName === 'SCRIPT') n = n.nextElementSibling; return n; };
  const startY = () => Math.round(sektion.getBoundingClientRect().height);
  let selbstGescrollt = false;
  window.KURIER_START_Y = startY();
  if ('scrollRestoration' in history && !location.hash) history.scrollRestoration = 'manual';
  sektion.classList.add('zs-wartet');
  const springen = () => {
    sektion.classList.remove('zs-wartet');
    if (location.hash || selbstGescrollt) return;
    window.KURIER_START_Y = startY();
    window.scrollTo(0, window.KURIER_START_Y);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', springen, { once: true });
  else springen();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { start(); springen(); });
  window.addEventListener('load', springen, { once: true });
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => window.addEventListener(ev, () => { selbstGescrollt = true; }, { once: true, passive: true }));

  sektion.querySelector('.zs-weiter').addEventListener('click', (e) => {
    e.preventDefault();
    const z = ziel();
    if (z) z.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
})();
