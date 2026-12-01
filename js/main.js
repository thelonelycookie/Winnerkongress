/* Der Kongress tanzt – Scroll-Animationen
   Grundsatz: Ohne JavaScript oder mit „Bewegung reduzieren“ ist alles sichtbar.
   Animationen setzen Startzustände nur per gsap.from() im Bewegungsmodus. */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Mitgliedspunkte des Bundes (35 Staaten + 4 Städte) ---------- */
  const dotBox = $('.dots');
  if (dotBox) {
    for (let i = 0; i < 39; i++) {
      const d = document.createElement('span');
      d.className = 'dot' + (i >= 35 ? ' dot--city' : '');
      dotBox.appendChild(d);
    }
  }

  /* ---------- Quiz ---------- */
  const quiz = $('.quiz');
  const scoreEl = $('.quiz-score');
  let answered = 0, correct = 0;
  if (quiz) {
    quiz.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const q = btn.closest('.quiz-q');
      if (q.dataset.done) return;
      q.dataset.done = '1';
      const right = q.querySelector('button[data-correct]');
      right.classList.add('is-correct');
      if (btn === right) correct++; else btn.classList.add('is-wrong');
      $$('button', q).forEach((b) => { b.disabled = true; });
      answered++;
      const total = $$('.quiz-q', quiz).length;
      if (answered === total) {
        scoreEl.textContent = correct === total
          ? `${correct} von ${total} richtig – Metternich wäre beeindruckt.`
          : `${correct} von ${total} richtig. Scroll noch einmal durch Teil 2!`;
      }
    });
  }

  /* ---------- Waage ---------- */
  function makeScale(svg) {
    const beam = $('.scale-beam', svg);
    const panL = $('.scale-pan--l', svg);
    const panR = $('.scale-pan--r', svg);
    const L = 150, cx = 230, cy = 110;
    const state = { a: 0 };
    function render() {
      const r = state.a * Math.PI / 180;
      beam.setAttribute('transform', `rotate(${state.a} ${cx} ${cy})`);
      panL.setAttribute('transform', `translate(${cx - L * Math.cos(r)} ${cy - L * Math.sin(r)})`);
      panR.setAttribute('transform', `translate(${cx + L * Math.cos(r)} ${cy + L * Math.sin(r)})`);
    }
    return { state, render, set(a) { state.a = a; render(); } };
  }
  const scaleErg = $('#ergebnisse .scale') && makeScale($('#ergebnisse .scale'));
  const scaleBil = $('#bilanz .scale') && makeScale($('#bilanz .scale'));
  // Endzustände (gelten auch ohne Animation)
  if (scaleErg) scaleErg.set(0);
  if (scaleBil) scaleBil.set(9);

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- dezente Fortschrittslinie ---------- */
  const bar = $('.progress-bar');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => gsap.set(bar, { scaleY: s.progress }) });

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    document.documentElement.classList.add('motion');
    ScrollTrigger.refresh();
    const vh = () => window.innerHeight;

    // Szene: pinnt nur, wenn der Inhalt auf den Bildschirm passt; sonst Scrubbing beim Durchscrollen.
    function scene(section, length, build) {
      const inner = $('.stage-inner', section);
      const fits = inner.offsetHeight + 64 <= vh();
      // Passt es nicht: Animation läuft beim Erreichen automatisch (ca. 3 s) ab, statt halb verschoben mitzuscrubben.
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out', duration: 1 },
        scrollTrigger: fits
          ? { trigger: section, start: 'top top', end: '+=' + length, scrub: 0.8, pin: true, anticipatePin: 1 }
          : { trigger: section, start: 'top 55%', toggleActions: 'play none none none' },
      });
      build(tl, fits);
      if (!fits) tl.timeScale(Math.max(1, tl.duration() / 3.2));
      return tl;
    }
    const revealOnEnter = (targets, vars, trigger) => gsap.from(targets, {
      autoAlpha: 0, y: 30, duration: 0.9, ease: 'power2.out', stagger: 0.12, ...vars,
      scrollTrigger: { trigger: trigger || targets, start: 'top 85%', toggleActions: 'play none none reverse' },
    });

    /* Titel */
    const heroIn = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroIn.from('.hero-frame', { autoAlpha: 0, scale: 1.04, duration: 1.6 })
      .from('.hero-eyebrow', { autoAlpha: 0, y: 14, duration: 0.9 }, 0.2)
      .from('.hero-line', { autoAlpha: 0, yPercent: 40, duration: 1.3, stagger: 0.18 }, 0.3)
      .from(['.hero-sub', '.hero-quote'], { autoAlpha: 0, y: 18, duration: 1, stagger: 0.15 }, 0.9)
      .from('.scroll-hint', { autoAlpha: 0, duration: 1 }, 1.4);
    gsap.to('.hero-inner', { yPercent: -18, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: '#titel', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-frame', { scale: 1.08, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '#titel', start: 'top top', end: 'bottom top', scrub: true } });

    /* I · Vorgeschichte: Flugblätter kommen und gehen */
    (() => {
      const sec = $('#vorgeschichte');
      const flyers = $$('.flyer', sec);
      const statement = $('.stage-statement', sec);
      gsap.set(statement, { yPercent: -50 });
      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: 1 },
        scrollTrigger: { trigger: sec, start: 'top top', end: '+=' + (flyers.length * 90 + 120) + '%', scrub: 0.8, pin: true, anticipatePin: 1 } });
      tl.fromTo($('.stage-bg', sec), { scale: 1.15 }, { scale: 1, ease: 'none', duration: flyers.length * 2 + 2 }, 0);
      tl.from($('.chapter', sec), { autoAlpha: 0, y: 20, duration: 0.5 }, 0);
      flyers.forEach((f, i) => {
        const side = i % 2 ? 1 : -1;
        const r = parseFloat(getComputedStyle(f).getPropertyValue('--r')) || 0;
        tl.fromTo(f, { yPercent: 160, xPercent: side * -30, rotation: r + side * 18, autoAlpha: 1 },
          { yPercent: 0, xPercent: 0, rotation: r, duration: 1, ease: 'power3.out' }, i * 2)
          .to(f, { yPercent: -150, xPercent: side * 70, rotation: r - side * 22, autoAlpha: 0, duration: 1, ease: 'power2.in' }, i * 2 + 1.3);
      });
      tl.from(statement, { autoAlpha: 0, y: 40, duration: 1 }, flyers.length * 2 + 0.4)
        .to({}, { duration: 0.6 });
    })();

    /* II · Kongress */
    scene($('#kongress'), '150%', (tl) => {
      const sec = $('#kongress');
      tl.from($('.chapter', sec), { autoAlpha: 0, y: 20, duration: 0.4 })
        .fromTo($('.engraving-img', sec), { clipPath: 'inset(46% 46% 46% 46%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power2.inOut' }, 0)
        .from($('.engraving img', sec), { scale: 1.35, duration: 1.6, ease: 'power2.out' }, 0)
        .from($('.engraving figcaption', sec), { autoAlpha: 0, duration: 0.4 }, 1.2)
        .from($$('.fact', sec), { autoAlpha: 0, y: 40, stagger: 0.25, duration: 0.6 }, 1.3);
      $$('.fact-num', sec).forEach((el, i) => {
        const m = el.textContent.match(/\d+/);
        if (!m) return;
        const end = +m[0]; const prefix = el.textContent.slice(0, m.index);
        const o = { v: 0 };
        tl.to(o, { v: end, duration: 0.8, ease: 'power1.out', onUpdate: () => { el.textContent = prefix + Math.round(o.v); } }, 1.3 + i * 0.25);
      });
      tl.to({}, { duration: 0.5 });
    });

    /* III · Fünf Mächte */
    scene($('#maechte'), '220%', (tl) => {
      const sec = $('#maechte');
      const medals = $$('.medal', sec);
      tl.from([$('.chapter', sec), $('.stage-title', sec)], { autoAlpha: 0, y: 24, stagger: 0.15, duration: 0.6 })
        .from($('.table-ring', sec), { scale: 0.6, autoAlpha: 0, duration: 1 }, 0.2);
      medals.forEach((m, i) => {
        const side = i - 2;
        tl.from(m, { autoAlpha: 0, x: side * 120, y: 120, rotation: side * 8, scale: 0.6, duration: 0.9, ease: 'power3.out' }, 0.5 + i * 0.35);
      });
      tl.add(() => {}, '+=0.3')
        .to(sec, { duration: 0.01, onStart: () => sec.classList.add('is-crisis'), onReverseComplete: () => sec.classList.remove('is-crisis') })
        .to(medals.filter((m) => m.dataset.bloc === 'a'), { scale: 1.08, duration: 0.5, ease: 'power1.inOut' }, '<')
        .from($('.crisis', sec).children, { autoAlpha: 0, y: 26, stagger: 0.35, duration: 0.6 }, '<+=0.2')
        .to({}, { duration: 0.6 });
    });

    /* IV · Grundsätze */
    scene($('#grundsaetze'), '150%', (tl) => {
      const sec = $('#grundsaetze');
      tl.from($('.chapter', sec), { autoAlpha: 0, y: 20, duration: 0.4 })
        .from($('.temple-base', sec), { scaleX: 0, duration: 0.6 }, 0.1)
        .from($$('.pillar-svg', sec), { scaleY: 0, duration: 1, stagger: 0.3, ease: 'power3.out' }, 0.4)
        .from($$('.pillar h3, .pillar p', sec), { autoAlpha: 0, y: 16, stagger: 0.12, duration: 0.5 }, 0.9)
        .from($('.temple-roof', sec), { yPercent: -120, autoAlpha: 0, duration: 0.9, ease: 'bounce.out' }, '+=0.2')
        .to({}, { duration: 0.6 });
    });

    /* V · Ergebnisse: Waage */
    function scaleScene(section, sc, steps, length, extra) {
      scene(section, length, (tl) => {
        const proxy = sc.state;
        tl.from($('.chapter', section), { autoAlpha: 0, y: 20, duration: 0.4 });
        const title = $('.stage-title', section);
        if (title) tl.from(title, { autoAlpha: 0, y: 24, duration: 0.5 }, 0.1);
        tl.from($('.scale-wrap', section), { autoAlpha: 0, y: 40, duration: 0.6 }, 0.2)
          .fromTo(proxy, { a: steps[0].from }, { a: steps[0].from, duration: 0.01, onUpdate: sc.render }, 0);
        let t = 0.9;
        steps.forEach((s) => {
          if (s.chips.length) tl.from(s.chips, { autoAlpha: 0, x: s.side * -30, duration: 0.5, stagger: 0.15 }, t);
          if (s.ingots.length) tl.from(s.ingots, { y: -220, autoAlpha: 0, duration: 0.55, stagger: 0.12, ease: 'bounce.out' }, t);
          tl.to(proxy, { a: s.angle, duration: 0.8, ease: 'elastic.out(1, 0.5)', onUpdate: sc.render }, t + 0.3);
          t += 1;
        });
        if (extra) extra(tl, t);
        tl.to({}, { duration: 0.5 });
      });
    }
    if (scaleErg) {
      const sec = $('#ergebnisse');
      const [l, r] = [$$('.gains-col', sec)[0], $$('.gains-col', sec)[1]];
      const li = $$('.scale-pan--l .ingot', sec), ri = $$('.scale-pan--r .ingot', sec);
      const lc = $$('.chip', l), rc = $$('.chip', r);
      scaleScene(sec, scaleErg, [
        { from: 0, chips: [lc[0]], ingots: [li[0]], angle: -9, side: 1 },
        { chips: [lc[1]], ingots: [li[1]], angle: -16, side: 1 },
        { chips: [rc[0]], ingots: [ri[0]], angle: -8, side: -1 },
        { chips: [rc[1]], ingots: [ri[1]], angle: -3, side: -1 },
        { chips: [rc[2]], ingots: [ri[2]], angle: 0, side: -1 },
      ], '260%', (tl, t) => tl.from($('.balance-word', sec), { autoAlpha: 0, scale: 0.8, duration: 0.6 }, t));
    }

    /* Karikatur & Siegel */
    gsap.from('.print', { autoAlpha: 0, y: 80, rotation: -4, scale: 0.92, duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: '#vertraege', start: 'top 70%', toggleActions: 'play none none reverse' } });
    gsap.from('.seal', { autoAlpha: 0, scale: 2.2, rotation: -25, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.25,
      scrollTrigger: { trigger: '.seals', start: 'top 85%', toggleActions: 'play none none reverse' } });

    /* VI · Deutscher Bund */
    scene($('#bund'), '200%', (tl) => {
      const sec = $('#bund');
      const dots = $$('.dot', sec);
      tl.from([$('.chapter', sec), $('.stage-title', sec)], { autoAlpha: 0, y: 24, stagger: 0.15, duration: 0.5 })
        .from(dots, {
          x: () => gsap.utils.random(-window.innerWidth * 0.45, window.innerWidth * 0.45),
          y: () => gsap.utils.random(-window.innerHeight * 0.35, window.innerHeight * 0.35),
          scale: 0, autoAlpha: 0, duration: 1.2, ease: 'power3.out', stagger: { each: 0.02, from: 'random' },
        }, 0.3)
        .from($('.members-label', sec), { autoAlpha: 0, y: 16, duration: 0.5 })
        .from($('.arrow', sec), { scaleY: 0, duration: 0.5 })
        .from($('.assembly', sec), { autoAlpha: 0, y: 30, duration: 0.6 })
        .from($$('.missing-item', sec), { autoAlpha: 0, scale: 0.8, stagger: 0.2, duration: 0.5 }, '+=0.2')
        .to({}, { duration: 0.5 });
    });

    /* Karte */
    scene($('#karte'), '160%', (tl) => {
      const sec = $('#karte');
      tl.from($('.map-land', sec), { autoAlpha: 0, duration: 0.6 })
        .fromTo($('.map-bund', sec), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut' }, 0.2)
        .from($('.map-prussia', sec), { autoAlpha: 0, duration: 0.6 }, 1.3)
        .from($('.map-austria', sec), { autoAlpha: 0, duration: 0.6 }, 1.6)
        .from($$('.map-cities .city', sec), { autoAlpha: 0, scale: 0, transformOrigin: '0 0', stagger: 0.08, duration: 0.3 }, 1.9)
        .from($$('.legend', sec), { autoAlpha: 0, y: 10, stagger: 0.1, duration: 0.3 }, 1.4)
        .from($('.map-note', sec), { autoAlpha: 0, y: 20, duration: 0.5 }, 2.3)
        .to({}, { duration: 0.5 });
    });

    /* VII · Bilanz */
    if (scaleBil) {
      const sec = $('#bilanz');
      const plus = $$('.ledger-col--plus .chip', sec), minus = $$('.ledger-col--minus .chip', sec);
      const li = $$('.scale-pan--l .ingot', sec), ri = $$('.scale-pan--r .ingot', sec);
      scaleScene(sec, scaleBil, [
        { from: 0, chips: plus.slice(0, 2), ingots: li, angle: -10, side: 1 },
        { chips: plus.slice(2), ingots: [], angle: -12, side: 1 },
        { chips: minus.slice(0, 2), ingots: ri.slice(0, 2), angle: -2, side: -1 },
        { chips: minus.slice(2), ingots: ri.slice(2), angle: 9, side: -1 },
      ], '230%');
    }

    /* Finale 1866 */
    (() => {
      const sec = $('#ende');
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', end: 'center center', scrub: 0.6 } });
      tl.fromTo($('.stage-bg', sec), { scale: 1.2 }, { scale: 1, ease: 'none', duration: 1 }, 0)
        .from($('.finale-year', sec), { autoAlpha: 0, scale: 0.85, duration: 0.6 }, 0.1)
        .from($('.finale-text', sec), { autoAlpha: 0, y: 30, duration: 0.5 }, 0.45);
    })();

    /* Teil 2: ruhige Einblendungen */
    revealOnEnter($$('.paper-intro > *', $('#hintergruende')), {}, '#hintergruende');
    $$('.essay').forEach((a) => revealOnEnter([...a.children], { stagger: 0.08 }, a));
    revealOnEnter($$('#quiz .paper-intro > *'), {}, '#quiz');
    $$('.quiz-q').forEach((q) => revealOnEnter(q, {}, q));
    revealOnEnter($$('.credits-roll > *'), { stagger: 0.15, y: 40 }, '#abspann');

    return () => document.documentElement.classList.remove('motion');
  });

  // Nach dem Laden von Bildern/Schriften Positionen neu berechnen
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
