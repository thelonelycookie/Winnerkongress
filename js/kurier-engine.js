/* Gemeinsame Scroll-Werkzeuge für alle Kuriere (ab dem Vormärz).
   Der Wiener Kongress hat seine eigene Choreografie in js/main.js; neue Kuriere rufen
   Kurier.start((k) => { … }) auf und bekommen dieselben Bausteine:
     k.stack(container)         Kinder übereinander stapeln (Handy: kommen und gehen)
     k.scene(section, len, fn)  Szene pinnen, wenn sie in den Bildschirm passt – sonst abspielen
     k.bind(section, tl, len)   Zeitleiste an eine gepinnte Szene binden (nahtloser Übergang)
     k.head(section)            Kapitelkopf beim Hereinscrollen
     k.sweep(tl, marks, at)     Textmarker
     k.slam(tl, el, at, rot)    Stempel
     k.reveal(targets, trigger) ruhige Einblendung für Teil 2
   Grundsatz: Ohne JavaScript oder mit „Bewegung reduzieren“ ist alles sichtbar und statisch. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  function quiz() {
    const box = $('.quiz');
    const scoreEl = $('.quiz-score');
    if (!box) return;
    let answered = 0, correct = 0;
    const total = $$('.quiz-q', box).length;
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const q = btn.closest('.quiz-q');
      if (q.dataset.done) return;
      q.dataset.done = '1';
      const right = $('button[data-correct]', q);
      right.classList.add('is-correct');
      if (btn === right) correct++; else btn.classList.add('is-wrong');
      $$('button', q).forEach((b) => { b.disabled = true; });
      answered++;
      if (answered === total && scoreEl) {
        scoreEl.textContent = correct === total
          ? `${correct} von ${total} richtig – ${box.dataset.lob || 'ausgezeichnet!'}`
          : `${correct} von ${total} richtig. Lies Teil 2 noch einmal quer!`;
      }
    });
  }

  function start(build, opts = {}) {
    quiz();
    const unhide = () => document.documentElement.classList.remove('js-pending');
    setTimeout(unhide, 3000);
    if (!window.gsap || !window.ScrollTrigger) { unhide(); return; }
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const bar = $('.progress-bar');
    if (bar) ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => gsap.set(bar, { scaleY: s.progress }) });

    const fontsReady = document.fonts && document.fonts.ready
      ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
      : Promise.resolve();

    fontsReady.then(() => {
      const mm = gsap.matchMedia();
      mm.add({
        motion: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 900px)',
        wide: '(min-width: 700px)',
      }, (ctx) => {
        if (!ctx.conditions.motion) return;
        const root = document.documentElement;
        root.classList.add('motion');
        const vw = () => window.innerWidth;
        const vh = () => window.innerHeight;
        const sizers = [];
        const cleanups = [];
        const stacked = [];

        function stack(container, extra = 40) {
          const kids = [...container.children];
          gsap.set(container, { position: 'relative', display: 'block', width: '100%' });
          gsap.set(kids, { position: 'absolute', left: '50%', top: '50%', xPercent: -50, yPercent: -50, margin: 0 });
          const size = () => { container.style.height = (Math.max(...kids.map((k) => k.offsetHeight)) + extra) + 'px'; };
          size();
          sizers.push(size);
          stacked.push(container);
          return kids;
        }
        const resizeStacks = () => sizers.forEach((f) => f());
        ScrollTrigger.addEventListener('refreshInit', resizeStacks);

        const APPROACH = 0.85;
        function bind(section, tl, length) {
          ScrollTrigger.create({ trigger: section, start: 'top top', end: '+=' + length, pin: true, anticipatePin: 1 });
          ScrollTrigger.create({
            trigger: section, start: 'top ' + Math.round(APPROACH * 100) + '%',
            end: () => '+=' + Math.round((APPROACH + parseFloat(length) / 100) * vh()),
            animation: tl, scrub: 0.9,
          });
        }
        function fits(section) {
          const inner = $('.scene-inner', section);
          const cs = getComputedStyle(section);
          return inner.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) <= vh() + 1;
        }

        /* Zu hohe Szenen leicht verkleinern, damit sie trotzdem angeheftet bleiben (niedrige Laptop-Bildschirme) */
        function einpassen(section) {
          const inner = section.querySelector('.scene-inner');
          if (!inner) return;
          inner.style.zoom = '';
          const cs = getComputedStyle(section);
          const platz = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          const r = platz / inner.getBoundingClientRect().height;
          if (r < 1 && r >= 0.6) inner.style.zoom = String(Math.floor(r * 100) / 100);
        }
        function scene(section, length, fn) {
          einpassen(section);
          const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 }, paused: true });
          head(section);
          fn(tl);
          if (fits(section)) bind(section, tl, length);
          else {
            ScrollTrigger.create({ trigger: section, start: 'top 60%', animation: tl, toggleActions: 'play none none none' });
            tl.timeScale(Math.max(1, tl.duration() / 3.2));
          }
          return tl;
        }
        const head = (section) => {
          const kids = $$('.scene-head > *', section);
          if (kids.length) gsap.from(kids, {
            autoAlpha: 0, y: 28, stagger: 0.12, duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 78%', toggleActions: 'play none none reverse' },
          });
        };
        const sweep = (tl, marks, at, each = 0.35) => {
          marks = [].concat(marks).filter(Boolean);
          const dark = marks.filter((m) => m.closest('.desk .scene-statement'));
          const light = marks.filter((m) => !dark.includes(m));
          if (light.length) tl.fromTo(light, { backgroundSize: '0% 72%' }, { backgroundSize: '100% 72%', duration: 0.5, ease: 'power1.inOut', stagger: each }, at);
          if (dark.length) tl.fromTo(dark, { backgroundSize: '0% 78%', color: getComputedStyle(document.body).getPropertyValue('--on-desk').trim() || '#e9e1cd' },
            { backgroundSize: '100% 78%', color: '#17140f', duration: 0.5, ease: 'power1.inOut', stagger: each }, at);
          return tl;
        };
        const slam = (tl, el, at, rotation = 0) => tl.fromTo(el,
          { autoAlpha: 0, scale: 2.6, rotation: rotation - 18 },
          { autoAlpha: 1, scale: 1, rotation, duration: 0.35, ease: 'power4.in' }, at);
        const reveal = (targets, trigger, vars = {}) => gsap.from(targets, {
          autoAlpha: 0, y: 26, duration: 0.8, ease: 'power2.out', stagger: 0.1, ...vars,
          scrollTrigger: { trigger, start: 'top 85%', toggleActions: 'play none none reverse' },
        });
        const count = (tl, el, at, dur = 0.7) => {
          const end = +el.dataset.count; const o = { v: 0 };
          const fmt = (v) => ('plain' in el.dataset ? String(Math.round(v)) : Math.round(v).toLocaleString('de-DE'));
          tl.to(o, { v: end, duration: dur, ease: 'power1.out', onUpdate: () => { el.textContent = fmt(o.v); } }, at);
          cleanups.push(() => { el.textContent = fmt(end); });
        };

        const k = { $, $$, vw, vh, conditions: ctx.conditions, stack, scene, bind, head, sweep, slam, reveal, count, fits,
          onCleanup: (f) => cleanups.push(f) };

        /* Titelseite */
        const fp = $('.frontpage');
        if (fp) {
          gsap.timeline({ defaults: { ease: 'power3.out' } })
            .from(fp, { autoAlpha: 0, y: 60, rotation: -3, scale: 0.97, duration: 1.3 })
            .from($$('.fp-head > *', fp), { autoAlpha: 0, y: -12, stagger: 0.1, duration: 0.7 }, 0.35)
            .from($('.fp-headline', fp), { autoAlpha: 0, scale: 1.08, duration: 1.1 }, 0.55)
            .from($$('.fp-deck, .fp-figure, .fp-columns', fp), { autoAlpha: 0, y: 18, stagger: 0.14, duration: 0.8 }, 0.85);
          gsap.to(fp, { scale: 0.9, yPercent: -6, ease: 'none',
            scrollTrigger: { trigger: fp.closest('section'), start: 'center center', end: 'bottom top', scrub: true } });
        }

        build(k);

        /* Teil 2 */
        $$('.newspaper .np-head').forEach((h) => reveal([...h.children], h));
        $$('.np-article').forEach((a) => reveal([...a.children], a));
        $$('.chronik-item').forEach((c) => reveal(c, c, { x: -20, y: 0 }));
        $$('.quiz-q').forEach((q) => reveal(q, q, { y: 16 }));
        const imp = $('.imprint');
        if (imp) reveal(imp, imp.closest('section'), { y: 80, rotation: 4, duration: 1.1, ease: 'power3.out' });

        return () => {
          ScrollTrigger.removeEventListener('refreshInit', resizeStacks);
          root.classList.remove('motion');
          stacked.forEach((c) => { c.style.height = ''; });
          cleanups.forEach((f) => f());
        };
      });
      unhide();
    });

    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  window.Kurier = { start, $, $$ };
})();
