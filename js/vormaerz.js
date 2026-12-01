/* Die Rheinische Fackel – Scroll-Choreografie (nutzt js/kurier-engine.js) */
Kurier.start((k) => {
  'use strict';
  const { $, $$, vw, vh, stack, scene, bind, sweep, slam, count } = k;
  const { desktop, wide } = k.conditions;
  const rot = (el) => parseFloat(el.style.getPropertyValue('--r')) || 0;

  /* Dokumente kommen und gehen, danach Stempel und Satz */
  function pileScene(sec, after) {
    const docs = stack($('.pile', sec), 56);
    const statement = $('.scene-statement', sec);
    gsap.set(statement, { position: 'absolute', left: 0, right: 0, top: '55%', yPercent: -50, margin: '0 auto' });
    k.head(sec);
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, paused: true });
    docs.forEach((d, i) => {
      const side = i % 2 ? 1 : -1;
      const r = rot(d);
      const t = 0.4 + i * 2;
      tl.fromTo(d, { y: () => vh() * 0.95, x: () => side * vw() * 0.18, rotation: r + side * 16 },
        { y: 0, x: 0, rotation: r, duration: 1 }, t)
        .from($('.tag', d), { autoAlpha: 0, y: 14, rotation: 9, duration: 0.45, ease: 'back.out(2)' }, t + 0.65)
        .to(d, { y: () => -vh() * 0.9, x: () => -side * vw() * 0.22, rotation: r - side * 14, duration: 0.9, ease: 'power2.in' }, t + 1.55);
    });
    let end = 0.4 + docs.length * 2 + 0.2;
    end = after ? after(tl, end) : end;
    tl.from(statement, { autoAlpha: 0, y: 30, duration: 0.8 }, end);
    sweep(tl, $$('.mark', statement), end + 0.6);
    tl.to({}, { duration: 0.6 });
    bind(sec, tl, (docs.length * 110 + 110) + '%');
  }

  /* I · Unter Metternichs Deckel */
  (() => {
    const sec = $('#deckel');
    const stamp = $('.stamp--zensur', sec);
    pileScene(sec, (tl, t) => {
      slam(tl, stamp, t, -8);
      tl.to(stamp, { autoAlpha: 0, y: -40, duration: 0.5, ease: 'power2.in' }, t + 1.1);
      return t + 1.4;
    });
  })();

  /* Bild + Blatt: auf breiten Bildschirmen nebeneinander, auf dem Handy nacheinander */
  function duoScene(sec, len, build, out = 2.0) {
    const box = $('.duo', sec);
    const [print, sheet] = [...box.children];
    // nebeneinander nur, wenn es passt – sonst (Handy, Tablet hochkant) nacheinander im Stapel
    const solo = !wide || !k.fits(sec);
    if (solo) stack(box, 40);
    scene(sec, solo ? len[1] : len[0], (tl) => {
      tl.from(print, { autoAlpha: 0, y: 90, rotation: -6, duration: 1 }, 0.3)
        .from($('.tag', print), { autoAlpha: 0, y: 12, rotation: 6, duration: 0.45 }, 1.0);
      let t = 0.9;
      if (solo) {
        tl.to(print, { y: () => -vh() * 0.85, rotation: -10, duration: 0.8, ease: 'power2.in' }, out);
        t = out + 0.4;
        tl.from(sheet, { autoAlpha: 0, y: () => vh() * 0.6, rotation: 6, duration: 0.9 }, t);
      } else {
        tl.from(sheet, { autoAlpha: 0, x: 70, rotation: 6, duration: 0.9 }, t);
      }
      build(tl, t + 0.5, print, sheet, solo);
    });
  }

  /* II · Julirevolution: das Bild ruckt, die Funken springen */
  duoScene($('#juli'), ['150%', '220%'], (tl, t, print) => {
    tl.fromTo(print, { x: 0 }, { keyframes: { x: [0, -10, 9, -6, 4, 0] }, duration: 0.5, ease: 'none' }, 1.1);
    $$('.funke', $('#juli')).forEach((f, i) => {
      tl.from(f, { autoAlpha: 0, x: -14, duration: 0.35 }, t + i * 0.4)
        .from($('.funke-ort', f), { color: '#d6a520', duration: 0.5 }, t + i * 0.4 + 0.1);
    });
    tl.to({}, { duration: 0.6 });
  });

  /* III · Hambach: Schwarz-Rot-Gold zieht über den Tisch */
  (() => {
    const sec = $('#hambach');
    gsap.fromTo($$('.flagge i', sec), { scaleX: 0, transformOrigin: '0 50%' }, {
      scaleX: 1, stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top 90%', end: 'top 10%', scrub: 0.6 },
    });
    duoScene(sec, ['170%', '240%'], (tl, t) => {
      count(tl, $('.rede-zahl .fact-num', sec), t, 0.9);
      tl.from($('.rede-zitat', sec), { autoAlpha: 0, y: 12, duration: 0.5 }, t + 0.5);
      sweep(tl, $$('.rede-zitat .mark', sec), t + 1.0);
      tl.from($('.rede-antwort p', sec), { autoAlpha: 0, y: 10, duration: 0.5 }, t + 1.7);
      slam(tl, $('.stamp--verboten', sec), t + 2.1, 7);
      tl.to({}, { duration: 0.6 });
    });
  })();

  /* IV · Biedermeier: draußen und drinnen */
  (() => {
    const sec = $('#biedermeier');
    const box = $('.triptych', sec);
    const [aussen, print, innen] = [...box.children];
    const row = desktop && window.matchMedia('(orientation: landscape)').matches;
    if (!row) stack(box, 40);
    scene(sec, row ? '150%' : '260%', (tl) => {
      tl.from(print, { autoAlpha: 0, y: 90, rotation: 4, duration: 1 }, 0.3)
        .from($('.tag', print), { autoAlpha: 0, y: 12, duration: 0.45 }, 1.0);
      if (row) {
        tl.from(aussen, { autoAlpha: 0, x: -120, rotation: -9, duration: 0.9 }, 1.2)
          .from($$('li', aussen), { autoAlpha: 0, x: -8, stagger: 0.15, duration: 0.3 }, 1.7)
          .from(innen, { autoAlpha: 0, x: 120, rotation: 9, duration: 0.9 }, 2.4)
          .from($$('li', innen), { autoAlpha: 0, x: 8, stagger: 0.15, duration: 0.3 }, 2.9);
      } else {
        tl.fromTo(aussen, { x: () => -vw(), rotation: -14 }, { x: 0, rotation: -1.4, duration: 0.8 }, 1.8)
          .from($$('li', aussen), { autoAlpha: 0, x: -8, stagger: 0.15, duration: 0.3 }, 2.3)
          .to(aussen, { x: () => -vw(), rotation: -12, duration: 0.7, ease: 'power2.in' }, 3.4)
          .fromTo(innen, { x: () => vw(), rotation: 14 }, { x: 0, rotation: 1.2, duration: 0.8 }, 3.7)
          .from($$('li', innen), { autoAlpha: 0, x: 8, stagger: 0.15, duration: 0.3 }, 4.2);
      }
      const st = $('.scene-statement', sec);
      const at = row ? 3.6 : 5.1;
      tl.from(st, { autoAlpha: 0, y: 20, duration: 0.5 }, at);
      sweep(tl, $$('.mark', st), at + 0.4);
      tl.to({}, { duration: 0.6 });
    });
  })();

  /* V · Göttinger Sieben: sieben Akten, sieben Stempel */
  duoScene($('#goettingen'), ['200%', '280%'], (tl, t) => {
    const sec = $('#goettingen');
    tl.from($('.akten-lage', sec), { autoAlpha: 0, y: 10, duration: 0.4 }, t);
    $$('.akte', sec).forEach((a, i) => {
      const at = t + 0.5 + i * 0.32;
      tl.from(a, { autoAlpha: 0, x: -10, duration: 0.25 }, at);
      slam(tl, $('.stamp', a), at + 0.15, i % 2 ? 3 : -4);
    });
    const st = $('.scene-statement', sec);
    const at = t + 0.5 + 7 * 0.32 + 0.4;
    tl.from(st, { autoAlpha: 0, y: 20, duration: 0.5 }, at);
    sweep(tl, $$('.mark', st), at + 0.4);
    tl.to({}, { duration: 0.6 });
  });

  /* VI · Zollverein: der Schlagbaum geht auf */
  (() => {
    const sec = $('#zollverein');
    const facts = $('.facts', sec);
    scene(sec, '150%', (tl) => {
      tl.from($('.schlagbaum', sec), { autoAlpha: 0, y: 60, duration: 0.9 }, 0.3)
        .fromTo($('.sb-balken', sec), { rotation: 0, svgOrigin: '55 159' }, { rotation: -72, svgOrigin: '55 159', duration: 1.1, ease: 'back.out(1.4)' }, 1.2)
        .from(facts, wide ? { autoAlpha: 0, x: 70, rotation: 6, duration: 0.9 } : { autoAlpha: 0, y: 60, rotation: 4, duration: 0.9 }, 0.6)
        .from($$('.fact', facts), { autoAlpha: 0, y: 14, stagger: 0.25, duration: 0.45 }, 1.1);
      $$('.fact-num', facts).forEach((el, i) => count(tl, el, 1.1 + i * 0.25));
      tl.from($('.facts-foot', facts), { autoAlpha: 0, duration: 0.4 }, 2.1)
        .to({}, { duration: 0.6 });
    });
  })();

  /* VII · Eisenbahn: das Netz wächst */
  (() => {
    const sec = $('#eisenbahn');
    const layout = $('.bahn-layout', sec);
    const map = $('.tracing--rail', sec);
    const seite = $('.bahn-seite', sec);
    const jahre = $$('[data-jahr]', sec);
    const kmEls = [$('.zaehler .fact-num', sec), $('[data-km]', sec)];
    const fmt = (v) => Math.round(v).toLocaleString('de-DE');
    const solo = !wide || !k.fits(sec);
    if (solo) { stack(layout, 30); sec.classList.add('ist-solo'); k.onCleanup(() => sec.classList.remove('ist-solo')); }
    jahre.forEach((j) => { j.textContent = '1835'; });
    kmEls.forEach((e) => { if (e) e.textContent = '0'; });
    scene(sec, solo ? '260%' : '200%', (tl) => {
      tl.from(map, { autoAlpha: 0, y: 80, rotation: 4, duration: 1 }, 0.3);
      if (!solo) tl.from($('.zaehler', seite), { autoAlpha: 0, x: 60, rotation: 6, duration: 0.8 }, 0.6);
      const stufen = [[1835, 6], [1840, 470], [1845, 2100], [1850, 5900]];
      const km = { v: 0 };
      stufen.forEach(([jahr, wert], i) => {
        const at = 1.2 + i * 0.9;
        tl.fromTo($$('.rail--' + jahr, sec), { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.8, ease: 'power1.inOut', stagger: 0.04 }, at)
          .call(() => jahre.forEach((j) => { j.textContent = (i ? 'bis ' : '') + jahr; }), null, at)
          .to(km, { v: wert, duration: 0.8, ease: 'power1.out', onUpdate: () => kmEls.forEach((e) => { if (e) e.textContent = fmt(km.v); }) }, at);
      });
      // Rückwärts scrollen: Anzeige passend zurücksetzen
      tl.call(() => jahre.forEach((j) => { j.textContent = '1835'; }), null, 1.19);
      let t = 1.2 + 4 * 0.9;
      if (!solo) tl.from($('.list-karte', seite), { autoAlpha: 0, y: 40, rotation: -6, duration: 0.8 }, t - 0.6);
      else {
        tl.to(map, { y: () => -vh() * 0.85, rotation: -8, duration: 0.8, ease: 'power2.in' }, t)
          .from(seite, { autoAlpha: 0, y: () => vh() * 0.6, rotation: 4, duration: 0.9 }, t + 0.4);
        t += 1.2;
      }
      const st = $('.scene-statement', sec);
      tl.from(st, { autoAlpha: 0, y: 20, duration: 0.5 }, t);
      sweep(tl, $$('.mark', st), t + 0.4);
      tl.to({}, { duration: 0.6 });
    });
    k.onCleanup(() => {
      jahre.forEach((j) => { j.textContent = '1850'; });
      kmEls.forEach((e) => { if (e) e.textContent = '5.900'; });
    });
  })();

  /* VIII · Fabrik: Zoom ins Bild, dann die Zahlen */
  duoScene($('#fabrik'), ['190%', '280%'], (tl, t, print, sheet, solo) => {
    const img = $('.zoom img', print);
    // Kamerafahrt: erst die Arbeiter vorne links, dann die Schlote, dann wieder das ganze Bild
    tl.fromTo(img, { scale: 1, xPercent: 0, yPercent: 0 }, { scale: 1.9, xPercent: 42, yPercent: -42, duration: 0.8, ease: 'power1.inOut' }, 1.1)
      .to(img, { scale: 1.7, xPercent: -20, yPercent: 33, duration: 0.8, ease: 'power1.inOut' }, 1.95)
      .to(img, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.5, ease: 'power1.inOut' }, 2.8);
    const t0 = solo ? t : 3.2;
    $$('.fact', sheet).forEach((f, i) => {
      tl.from(f, { autoAlpha: 0, y: 14, duration: 0.45 }, t0 + i * 0.3);
      count(tl, $('.fact-num', f), t0 + i * 0.3, 0.6);
    });
    tl.to({}, { duration: 0.6 });
  }, 3.4);

  /* IX · Weber: Heines Gedicht wird getippt */
  duoScene($('#weber'), ['180%', '250%'], (tl, t) => {
    const sec = $('#weber');
    tl.from($('.gedicht-titel', sec), { autoAlpha: 0, duration: 0.3 }, t);
    $$('.gedicht-zeile', sec).forEach((z, i) => {
      tl.fromTo(z, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.5, ease: 'steps(24)' }, t + 0.3 + i * 0.5);
    });
    const at = t + 0.3 + 5 * 0.5;
    tl.from($('.gedicht-autor', sec), { autoAlpha: 0, duration: 0.3 }, at);
    const st = $('.scene-statement', sec);
    tl.from(st, { autoAlpha: 0, y: 20, duration: 0.5 }, at + 0.3);
    sweep(tl, $$('.mark', st), at + 0.7);
    tl.to({}, { duration: 0.6 });
  });

  /* X · Vorabend */
  pileScene($('#vorabend'));

  /* XI · Bilanz */
  scene($('#bilanz'), '160%', (tl) => {
    const sec = $('#bilanz');
    tl.from($('.ledger', sec), { autoAlpha: 0, y: 100, rotation: 3, duration: 1 }, 0.3)
      .from($$('.ledger-title, .ledger-head', sec), { autoAlpha: 0, duration: 0.4, stagger: 0.15 }, 0.9);
    const lis = $$('.ledger-col li', sec);
    lis.forEach((li, i) => {
      tl.fromTo(li, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'steps(18)' }, 1.3 + i * 0.32);
    });
    tl.from($('.ledger-sum', sec), { autoAlpha: 0, y: 10, duration: 0.5 }, 1.3 + lis.length * 0.32 + 0.2)
      .to({}, { duration: 0.6 });
  });

  /* Ende: bleibt stehen, die Beilage legt sich darüber */
  (() => {
    const sec = $('#ende');
    ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=100%', pin: true, pinSpacing: false });
    gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 65%', toggleActions: 'play none none reverse' } })
      .from($('.finale-print', sec), { autoAlpha: 0, y: 60, rotation: -3, duration: 1, ease: 'power3.out' })
      .from($('.finale-print .tag', sec), { autoAlpha: 0, y: 10, duration: 0.4 }, 0.7)
      .fromTo($('.stamp--big', sec), { autoAlpha: 0, scale: 3, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.4, ease: 'power4.in' }, 0.9)
      .from([$('.finale-text', sec), $('.weiter-kurier', sec)], { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.2, ease: 'power3.out' }, 1.3);
  })();
});
