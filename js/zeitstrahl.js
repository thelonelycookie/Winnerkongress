/* Zeitstrahl aller Kuriere – liegt über der Titelseite.
   Die Seite startet auf dem Kurier selbst; wer weiter nach oben scrollt, findet den Zeitstrahl.
   Braucht js/kuriere.js und ein <section id="zeitstrahl"> direkt vor dem Kurier. */
(function () {
  'use strict';
  const liste = window.KURIERE || [];
  const sektion = document.getElementById('zeitstrahl');
  const skript = document.currentScript;
  if (!liste.length || !sektion || !skript) return;

  const basis = new URL('../', skript.src);
  const aktuellId = document.body.dataset.kurier;
  const aktuell = liste.find((k) => k.id === aktuellId);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const punkte = liste.map((k, i) => {
    const istAktuell = k.id === aktuellId;
    // vier Reihen: oben nah, unten nah, oben fern, unten fern – so überlappen sich auch viele Karten nicht
    return '<li class="zs-station' + (i % 2 ? ' zs-station--unten' : '') + (i % 4 >= 2 ? ' zs-station--fern' : '') + '">' +
      '<a class="zs-item' + (istAktuell ? ' zs-item--aktuell' : '') + '" data-stil="' + esc(k.id) + '" data-von="' + k.von + '" href="' + esc(new URL(k.pfad, basis).href) + '"' +
      (istAktuell ? ' aria-current="page"' : '') + '>' +
      '<span class="zs-punkt" aria-hidden="true"></span>' +
      '<span class="zs-karte"><span class="zs-jahr">' + esc(k.jahr) + '</span>' +
      '<span class="zs-name">' + esc(k.kurz || k.thema) + '</span>' +
      '<span class="zs-zeit">' + esc(k.zeitraum) + '</span></span></a></li>';
  }).join('');

  const karte = aktuell && aktuell.karte
    ? '<figure class="zs-europa"><img src="' + esc(new URL(aktuell.karte, basis).href) + '" alt="' + esc(aktuell.karte_titel || 'Historische Karte') +
      '" loading="lazy"><figcaption>' + esc(aktuell.karte_titel || '') + '</figcaption></figure>'
    : '';

  sektion.innerHTML =
    '<div class="zs-inner">' +
      '<header class="zs-kopf"><p class="zs-kicker">Alle Kuriere · ' + esc(liste[0].jahr) + '–' + esc(liste[liste.length - 1].bis) + '</p>' +
      '<h2 class="zs-titel">Zeitstrahl</h2>' +
      '<p class="zs-unter">Tippe auf einen Kurier, um ihn aufzuschlagen.</p></header>' +
      '<ol class="zs-linie">' + punkte + '</ol>' +
      karte +
      '<a class="zs-weiter" href="#">' + (aktuell ? esc(aktuell.kurz || aktuell.thema) : 'Zum Kurier') + ' lesen <span aria-hidden="true">↓</span></a>' +
    '</div>';

  sektion.querySelector('.zs-linie').style.setProperty('--n', liste.length);

  // Start auf dem Kurier, der Zeitstrahl liegt darüber. Gesprungen wird erst, wenn die ganze Seite
  // da ist (vorher ist sie zu kurz); bis dahin bleibt der Zeitstrahl unsichtbar (kein Aufblitzen).
  // Ziel erst beim Klick suchen: direkt nach dem Zeitstrahl steht noch dieses <script>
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
  // nach dem Laden von Schriften/Bildern nachjustieren, solange niemand selbst gescrollt hat
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(springen);
  window.addEventListener('load', springen, { once: true });
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => window.addEventListener(ev, () => { selbstGescrollt = true; }, { once: true, passive: true }));

  sektion.querySelector('.zs-weiter').addEventListener('click', (e) => {
    e.preventDefault();
    const z = ziel();
    if (z) z.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
})();
