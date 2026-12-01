/* Kurier-Leiste: wischbare Leiste oben mit allen Kurieren des Geschichtskurses.
   Daten kommen aus js/kuriere.js (erzeugt aus kuriere.json). Die Seite nennt ihren Kurier
   über <body data-kurier="…">. Ohne JavaScript fehlt nur die Leiste. */
(function () {
  'use strict';
  const liste = window.KURIERE || [];
  const skript = document.currentScript;
  if (!liste.length || !skript) return;

  // Basisadresse der Website = Ordner über /js/ (funktioniert lokal und unter GitHub Pages)
  const basis = new URL('../', skript.src);
  const aktuell = document.body.dataset.kurier;

  const helm = '<svg class="kl-helm" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15a8 8 0 0 1 16 0z"/><path d="M11 6.2h2V15h-2z" fill-opacity=".35"/><rect x="2.5" y="15" width="19" height="2.4" rx="1.2"/></svg>';

  const nav = document.createElement('nav');
  nav.className = 'kurier-leiste';
  nav.setAttribute('aria-label', 'Kuriere – Themen des Geschichtskurses');
  nav.innerHTML = '<span class="kl-label" aria-hidden="true">Kuriere</span><div class="kl-track"></div>';
  const track = nav.querySelector('.kl-track');

  liste.forEach((k) => {
    const a = document.createElement('a');
    a.className = 'kl-item' + (k.status === 'baustelle' ? ' kl-item--bau' : '');
    a.dataset.id = k.id;
    a.href = new URL(k.pfad, basis).href;
    const name = k.kurz || k.zeitung || k.thema;
    a.innerHTML = '<span class="kl-jahr">' + k.jahr + '</span><span class="kl-name' +
      (k.status === 'fertig' ? ' kl-name--zeitung' : '') + '">' + name + '</span>' +
      (k.status === 'baustelle' ? helm : '');
    a.title = k.thema + ' (' + k.zeitraum + ')' + (k.status === 'baustelle' ? ' – Baustelle' : '');
    if (k.id === aktuell) a.setAttribute('aria-current', 'page');
    track.appendChild(a);
  });

  document.body.prepend(nav);
  document.body.classList.add('hat-kurier-leiste');

  // aktiven Kurier in die Mitte der Leiste holen
  const aktiv = track.querySelector('[aria-current]');
  if (aktiv) track.scrollLeft = aktiv.offsetLeft - (track.clientWidth - aktiv.offsetWidth) / 2;

  // beim Runterscrollen ausblenden, beim Hochscrollen wieder zeigen
  let letztesY = window.scrollY;
  let tick = false;
  window.addEventListener('scroll', () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const d = y - letztesY;
      if (y < 80 || d < -6) nav.classList.remove('kl-weg');
      else if (d > 6) nav.classList.add('kl-weg');
      if (Math.abs(d) > 6 || y < 80) letztesY = y;
      tick = false;
    });
  }, { passive: true });
  // Tastatur: Fokus in der Leiste zeigt sie immer
  nav.addEventListener('focusin', () => nav.classList.remove('kl-weg'));
})();
