/* Der Congreß-Bote – Scroll-Choreografie
   Grundsatz: Ohne JavaScript oder mit „Bewegung reduzieren“ ist alles sichtbar und
   statisch angeordnet. Startzustände für Animationen entstehen nur im Bewegungsmodus
   (gsap.from / gsap.set innerhalb von matchMedia) und werden beim Verlassen zurückgesetzt. */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Mitgliederpunkte: 35 Fürstenstaaten + 4 freie Städte ---------- */
  const dotBox = $('.dots');
  if (dotBox && !dotBox.children.length) {
    for (let i = 0; i < 39; i++) {
      const d = document.createElement('span');
      d.className = 'dot' + (i >= 35 ? ' dot--city' : '');
      dotBox.appendChild(d);
    }
  }

  /* ---------- Quiz ---------- */
  const quiz = $('.quiz');
  const scoreEl = $('.quiz-score');
  if (quiz) {
    let answered = 0, correct = 0;
    const total = $$('.quiz-q', quiz).length;
    quiz.addEventListener('click', (e) => {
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
      if (answered === total) {
        scoreEl.textContent = correct === total
          ? `${correct} von ${total} richtig – Metternich wäre beeindruckt.`
          : `${correct} von ${total} richtig. Lies Teil 2 noch einmal quer!`;
      }
    });
  }

  // Titelseite bleibt bis zum Start der Animationen unsichtbar (kein kurzes Aufblitzen); Sicherung nach 3 s
  const unhide = () => document.documentElement.classList.remove('js-pending');
  setTimeout(unhide, 3000);

  if (!window.gsap || !window.ScrollTrigger) { unhide(); return; }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- haarfeine Fortschrittslinie ---------- */
  const bar = $('.progress-bar');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => gsap.set(bar, { scaleY: s.progress }) });

  // Erst messen, wenn die Schriften da sind (sonst falsche Höhen); spätestens nach 1,5 s trotzdem starten
  const fontsReady = document.fonts && document.fonts.ready
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))])
    : Promise.resolve();
  fontsReady.then(start);

  function start() {
  const mm = gsap.matchMedia();
  mm.add({
    motion: '(prefers-reduced-motion: no-preference)',
    desktop: '(min-width: 900px)',
    wide: '(min-width: 700px)',
  }, (ctx) => {
    if (!ctx.conditions.motion) return;
    const { desktop, wide } = ctx.conditions;
    const root = document.documentElement;
    root.classList.add('motion');
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const rot = (el) => parseFloat(el.style.getPropertyValue('--r')) || 0;
    const sizers = [];

    /* Stapel: Kinder liegen übereinander in der Mitte, Höhe = größtes Kind + Überhang */
    function stack(container, extra = 40) {
      const kids = [...container.children];
      gsap.set(container, { position: 'relative', display: 'block', width: '100%' });
      gsap.set(kids, { position: 'absolute', left: '50%', top: '50%', xPercent: -50, yPercent: -50, margin: 0 });
      const size = () => {
        const h = Math.max(...kids.map((k) => k.offsetHeight));
        container.style.height = (h + extra) + 'px';
      };
      size();
      sizers.push(size);
      return kids;
    }
    const resizeStacks = () => sizers.forEach((f) => f());
    ScrollTrigger.addEventListener('refreshInit', resizeStacks);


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
    /* Szene: pinnen, wenn der Inhalt auf den Bildschirm passt – sonst beim Erreichen abspielen */
    function scene(section, length, build) {
      einpassen(section);
      const inner = $('.scene-inner', section);
      // passt, wenn Inhalt + Innenabstand der Szene in den Bildschirm passen
      const cs = getComputedStyle(section);
      const fits = inner.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) <= vh() + 1;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 1 }, paused: true });
      build(tl, fits);
      if (fits) bind(section, tl, length);
      else {
        ScrollTrigger.create({ trigger: section, start: 'top 60%', animation: tl, toggleActions: 'play none none none' });
        tl.timeScale(Math.max(1, tl.duration() / 3.2));
      }
      return tl;
    }
    /* Nahtlose Übergänge: Die Szene rastet erst ein, wenn sie oben ankommt (Pin), ihre Animation
       beginnt aber schon beim Hereinscrollen (APPROACH = Anteil der Bildschirmhöhe). So kommen die
       Dokumente des nächsten Kapitels bereits, während das vorige noch hinausgleitet. */
    const APPROACH = 0.85;
    function bind(section, tl, length) {
      ScrollTrigger.create({ trigger: section, start: 'top top', end: '+=' + length, pin: true, anticipatePin: 1 });
      ScrollTrigger.create({
        trigger: section, start: 'top ' + Math.round(APPROACH * 100) + '%',
        end: () => '+=' + Math.round((APPROACH + parseFloat(length) / 100) * vh()),
        animation: tl, scrub: 0.9,
      });
    }
    // Kapitelkopf erscheint schon beim Hineinscrollen (vor dem Pinnen), nicht erst im gepinnten Ablauf
    const head = (tl, section) => gsap.from($$('.scene-head > *', section), {
      autoAlpha: 0, y: 28, stagger: 0.12, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: section, start: 'top 78%', toggleActions: 'play none none reverse' },
    });
    // Textmarker; auf dem dunklen Tisch wird die Schrift erst dunkel, wenn der Marker darüberfährt
    const sweep = (tl, marks, at, each = 0.35) => {
      marks = [].concat(marks).filter(Boolean);
      const dark = marks.filter((m) => m.closest('.desk .scene-statement'));
      const light = marks.filter((m) => !dark.includes(m));
      if (light.length) tl.fromTo(light, { backgroundSize: '0% 72%' }, { backgroundSize: '100% 72%', duration: 0.5, ease: 'power1.inOut', stagger: each }, at);
      if (dark.length) tl.fromTo(dark, { backgroundSize: '0% 78%', color: '#e9e1cd' }, { backgroundSize: '100% 78%', color: '#17140f', duration: 0.5, ease: 'power1.inOut', stagger: each }, at);
      return tl;
    };
    const slam = (tl, el, at, rotation) => tl.fromTo(el,
      { autoAlpha: 0, scale: 2.6, rotation: (rotation || 0) - 18 },
      { autoAlpha: 1, scale: 1, rotation: rotation || 0, duration: 0.35, ease: 'power4.in' }, at);

    /* ---------- Titelseite ---------- */
    const fp = $('.frontpage');
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from(fp, { autoAlpha: 0, y: 60, rotation: -3, scale: 0.97, duration: 1.3 })
      .from('.fp-head > *', { autoAlpha: 0, y: -12, stagger: 0.1, duration: 0.7 }, 0.35)
      .from('.fp-headline', { autoAlpha: 0, scale: 1.08, duration: 1.1 }, 0.55)
      .from(['.fp-deck', '.fp-figure', '.fp-columns'], { autoAlpha: 0, y: 18, stagger: 0.14, duration: 0.8 }, 0.85);
    gsap.to(fp, { scale: 0.9, yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '#titel', start: 'center center', end: 'bottom top', scrub: true } });

    /* ---------- I · Vorgeschichte: Dokumente kommen und gehen ---------- */
    (() => {
      const sec = $('#vorgeschichte');
      const docs = stack($('.pile--docs', sec), 56);
      const statement = $('.scene-statement', sec);
      gsap.set(statement, { position: 'absolute', left: 0, right: 0, top: '55%', yPercent: -50, margin: '0 auto' });
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, paused: true });
      head(tl, sec);
      docs.forEach((d, i) => {
        const side = i % 2 ? 1 : -1;
        const r = rot(d);
        const t = 0.4 + i * 2;
        tl.fromTo(d, { y: () => vh() * 0.95, x: () => side * vw() * 0.18, rotation: r + side * 16 },
          { y: 0, x: 0, rotation: r, duration: 1 }, t)
          .from($('.tag', d), { autoAlpha: 0, y: 14, rotation: 9, duration: 0.45, ease: 'back.out(2)' }, t + 0.65)
          .to(d, { y: () => -vh() * 0.9, x: () => -side * vw() * 0.22, rotation: r - side * 14, duration: 0.9, ease: 'power2.in' }, t + 1.55);
      });
      const end = 0.4 + docs.length * 2 + 0.2;
      tl.from(statement, { autoAlpha: 0, y: 30, duration: 0.8 }, end);
      sweep(tl, $$('.mark', statement), end + 0.6);
      tl.to({}, { duration: 0.6 });
      bind(sec, tl, (docs.length * 110 + 90) + '%');
    })();

    /* ---------- II · Kongress ---------- */
    (() => {
      const sec = $('#kongress');
      // Handy: Bild und Zahlenkarte liegen übereinander – erst das Bild, dann die Karte
      if (!wide) stack($('.kongress-layout', sec), 40);
      scene(sec, wide ? '140%' : '200%', (tl) => {
        const print = $('.print', sec);
        head(tl, sec);
        tl.from($('img', print), { autoAlpha: 0, y: 90, rotation: -7, duration: 1 }, 0.3)
          .from($('.clip', print), { autoAlpha: 0, y: -40, duration: 0.5, ease: 'back.out(2)' }, 1.0)
          .from($('.tag', print), { autoAlpha: 0, y: 12, rotation: 6, duration: 0.45 }, 1.15);
        let t = 0.7;
        if (!wide) {
          tl.to(print, { y: () => -vh() * 0.85, rotation: -10, duration: 0.8, ease: 'power2.in' }, 2.1);
          t = 2.5;
        }
        tl.from($('.facts', sec), { autoAlpha: 0, x: 70, rotation: 7, duration: 0.9 }, t)
          .from($$('.fact', sec), { autoAlpha: 0, y: 14, stagger: 0.2, duration: 0.45 }, t + 0.5);
        $$('.fact-num', sec).forEach((el, i) => {
          const end = +el.dataset.count; const o = { v: 0 };
          tl.to(o, { v: end, duration: 0.7, ease: 'power1.out', onUpdate: () => { el.textContent = Math.round(o.v); } }, t + 0.5 + i * 0.2);
        });
        tl.from($('.facts-foot', sec), { autoAlpha: 0, duration: 0.4 }, t + 1.3)
          .to({}, { duration: 0.5 });
      });
    })();

    /* ---------- III · Fünf Mächte ---------- */
    (() => {
      const sec = $('#maechte');
      const box = $('.cards', sec);
      const cards = $$('.card', sec);
      const crisis = $('.crisis', sec);
      const blocA = cards.filter((c) => c.dataset.bloc === 'a');
      let step = 0, step2 = 0;
      if (!wide) {
        // Karteikarten-Kaskade: alle fünf bleiben sichtbar
        const w = Math.min(vw() * 0.9, 384);
        gsap.set(box, { position: 'relative', display: 'block' });
        gsap.set(cards, { position: 'absolute', left: '50%', top: 0, xPercent: -50, width: w });
        // step: Abstand beim Hereinlegen; step2: zusammengeschoben – Kopfzeile mit Gesicht, Land und Name bleibt sichtbar
        gsap.set(crisis, { position: 'absolute', left: '50%', xPercent: -50, bottom: 'auto', width: Math.min(vw() * 0.86, 360) });
        const size = () => {
          const h = Math.max(...cards.map((c) => c.offsetHeight));
          step = Math.round(h * 0.5);
          const boxH = h + step * 4;
          box.style.height = boxH + 'px';
          // Krisenzettel muss ganz auf den Bildschirm passen (gemessen an der freien Höhe unter dem
          // Kartenstapel); nur wenn es eng wird, rücken die Karten enger zusammen
          const boxTop = box.getBoundingClientRect().top - sec.getBoundingClientRect().top;
          const room = vh() - 14 - boxTop - crisis.offsetHeight;
          const top = Math.max(Math.min(Math.min(Math.round(h * 0.46), 70) * 5 + 4, room), 5 * 36 + 4);
          step2 = Math.round((top - 4) / 5);
          crisis.style.top = top + 'px';
        };
        size(); sizers.push(size);
      }
      scene(sec, wide ? '200%' : '260%', (tl) => {
        head(tl, sec);
        cards.forEach((c, i) => {
          const r = rot(c);
          const side = i % 2 ? 1 : -1;
          if (wide) {
            tl.from(c, { autoAlpha: 0, y: 140, x: side * 60, rotation: r + side * 10, duration: 0.9 }, 0.4 + i * 0.3);
          } else {
            tl.fromTo(c, { x: () => side * vw(), y: () => i * step, rotation: r + side * 12 },
              { x: 0, y: () => i * step, rotation: r, duration: 0.8 }, 0.4 + i * 0.6);
          }
        });
        const t = wide ? 2.2 : 3.6;
        if (!wide) tl.to(cards, { y: (i) => i * step2, duration: 0.6, ease: 'power2.inOut' }, t);
        tl.add(() => {
          const st = tl.scrollTrigger || ScrollTrigger.getAll().find((x) => x.animation === tl);
          blocA.forEach((c) => c.classList.toggle('is-marked', st ? st.direction > 0 : true));
        }, t)
          .from(crisis, { autoAlpha: 0, y: 60, rotation: 6, duration: 0.8 }, t + 0.2);
        slam(tl, $('.stamp', crisis), t + 0.9, 8);
        sweep(tl, $$('.mark', crisis), t + 1.3);
        tl.from($('.crisis-result', crisis), { autoAlpha: 0, y: 10, duration: 0.5 }, t + 1.6)
          .to({}, { duration: 0.6 });
      });
    })();

    /* ---------- IV · Grundsätze ---------- */
    scene($('#grundsaetze'), '150%', (tl) => {
      const sec = $('#grundsaetze');
      head(tl, sec);
      tl.from($('.decree', sec), { autoAlpha: 0, y: 100, rotation: 4, duration: 1 }, 0.3)
        .from($$('.decree-head, .decree-list li, .decree-goal', sec), { autoAlpha: 0, y: 12, stagger: 0.25, duration: 0.45 }, 0.9);
      sweep(tl, $$('.decree-list .mark', sec), 1.3, 0.45);
      sweep(tl, $$('.decree-goal .mark', sec), 2.6);
      tl.from($('.note', sec), { autoAlpha: 0, y: -50, rotation: 16, duration: 0.6, ease: 'back.out(1.6)' }, 3.0)
        .to({}, { duration: 0.6 });
    });

    /* ---------- V · Ergebnisse ---------- */
    (() => {
      const sec = $('#ergebnisse');
      // Handy: erst die Karte mit den Nadeln, dann schiebt sich die Liste darüber
      if (!wide) stack($('.result-layout', sec), 40);
      scene(sec, wide ? '170%' : '230%', (tl) => {
        const mapPins = $$('.map-print-img .pin', sec);
        const gains = $$('.gain', sec);
        head(tl, sec);
        tl.from($('.map-print', sec), { autoAlpha: 0, scale: 0.9, rotation: -4, duration: 1 }, 0.3)
          .from($('.map-print .tag', sec), { autoAlpha: 0, y: 12, duration: 0.4 }, 0.9);
        let end;
        if (wide) {
          tl.from($('.gains', sec), { autoAlpha: 0, x: 60, rotation: 5, duration: 0.8 }, 0.7);
          gains.forEach((g, i) => {
            const at = 1.3 + i * 0.4;
            tl.from(mapPins[i], { scale: 0, autoAlpha: 0, duration: 0.35, ease: 'back.out(3)' }, at)
              .from(g, { autoAlpha: 0, x: -12, duration: 0.35 }, at + 0.05);
          });
          end = 1.3 + gains.length * 0.4 + 0.2;
        } else {
          tl.from(mapPins, { scale: 0, autoAlpha: 0, duration: 0.35, stagger: 0.3, ease: 'back.out(3)' }, 1.2)
            .from($('.gains', sec), { autoAlpha: 0, y: () => vh() * 0.6, rotation: 6, duration: 0.9 }, 3.0)
            .from(gains, { autoAlpha: 0, x: -12, duration: 0.3, stagger: 0.18 }, 3.6);
          end = 3.6 + gains.length * 0.18 + 0.3;
        }
        tl.from($('.scene-statement', sec), { autoAlpha: 0, y: 20, duration: 0.5 }, end);
        sweep(tl, $$('.scene-statement .mark', sec), end + 0.4);
        tl.to({}, { duration: 0.5 });
      });
    })();

    /* ---------- Verträge ---------- */
    (() => {
      const sec = $('#vertraege');
      // Handy: erst die Karikatur groß, dann schiebt sich der Stempelzettel darüber
      if (!wide) stack($('.treaty-layout', sec), 30);
      scene(sec, wide ? '140%' : '200%', (tl) => {
        head(tl, sec);
        tl.from($('.print', sec), { autoAlpha: 0, y: 90, rotation: 6, duration: 1 }, 0.3)
          .from($('.print .tag', sec), { autoAlpha: 0, y: 12, duration: 0.4 }, 1.0);
        const t = wide ? 0.8 : 2.5;
        if (wide) tl.from($('.stamps', sec), { autoAlpha: 0, x: 60, rotation: -6, duration: 0.8 }, t);
        else {
          tl.to($('.print', sec), { y: () => -vh() * 0.85, rotation: -10, duration: 0.8, ease: 'power2.in' }, 1.9)
            .from($('.stamps', sec), { autoAlpha: 0, y: () => vh() * 0.6, rotation: -6, duration: 0.9 }, t);
        }
        $$('.stamp-row', sec).forEach((row, i) => {
          const at = t + 0.6 + i * 0.55;
          slam(tl, $('.stamp', row), at, [-5, 3, -2][i]);
          tl.from($('.stamp-label', row), { autoAlpha: 0, x: -10, duration: 0.35 }, at + 0.3);
        });
        tl.to({}, { duration: 0.6 });
      });
    })();

    /* ---------- VI · Deutscher Bund ---------- */
    (() => {
      const sec = $('#bund');
      const layout = $('.bund-layout', sec);
      const doc = $('.doc--akte', sec);
      const diagram = $('.diagram', sec);
      if (!desktop) stack(layout, 40);
      scene(sec, desktop ? '190%' : '230%', (tl) => {
        head(tl, sec);
        tl.from(doc, { autoAlpha: 0, y: 100, x: -40, rotation: -9, duration: 1 }, 0.3)
          .from($('.tag', doc), { autoAlpha: 0, y: 12, rotation: 7, duration: 0.45 }, 1.0);
        let t = 1.2;
        if (!desktop) {
          tl.to(doc, { y: () => -vh() * 0.85, rotation: -12, duration: 0.8, ease: 'power2.in' }, 2.0);
          t = 2.4;
        }
        tl.from(diagram, { autoAlpha: 0, y: 100, x: 40, rotation: 7, duration: 0.9 }, t)
          .from($('.diagram-title', diagram), { autoAlpha: 0, duration: 0.3 }, t + 0.5)
          .from($$('.dot', diagram), { scale: 0, autoAlpha: 0, duration: 0.25, stagger: { each: 0.018, from: 'random' }, ease: 'back.out(3)' }, t + 0.6)
          .from($('.diagram-members', diagram), { autoAlpha: 0, y: 8, duration: 0.35 }, t + 1.3)
          .from($('.diagram-arrow', diagram), { scaleY: 0, duration: 0.3 }, t + 1.6)
          .from($('.diagram-box', diagram), { autoAlpha: 0, y: 12, duration: 0.4 }, t + 1.85)
          .from($$('.diagram-missing-title, .diagram-missing li', diagram), { autoAlpha: 0, y: 8, stagger: 0.15, duration: 0.3 }, t + 2.3)
          .fromTo($$('.strike', diagram), { '--s': 0 }, { '--s': 1, duration: 0.35, stagger: 0.25, ease: 'power2.out' }, t + 2.9)
          .to({}, { duration: 0.6 });
      });
    })();

    /* ---------- Karte: Atlas, dann Transparentpapier darüber ---------- */
    (() => {
      const sec = $('#karte');
      const [atlas, tracing] = stack($('.map-stack', sec), 30);
      scene(sec, '200%', (tl) => {
        head(tl, sec);
        tl.from(atlas, { autoAlpha: 0, y: 80, rotation: -5, duration: 1 }, 0.3)
          .from($('.tag', atlas), { autoAlpha: 0, y: 12, duration: 0.4 }, 0.9)
          .fromTo($('.atlas-img img', atlas), { scale: 1 }, { scale: 1.45, transformOrigin: '52% 52%', ease: 'power1.inOut', duration: 1.6 }, 1.0)
          .fromTo(tracing, { x: () => vw() * 0.8, rotation: 9 }, { x: () => (desktop ? vw() * 0.1 : 0), rotation: 1.2, duration: 1, ease: 'power3.out' }, 2.2)
          .to(atlas, { x: () => (desktop ? -vw() * 0.14 : 0), rotation: -3, duration: 1, ease: 'power3.out' }, 2.2)
          .from($('.map-land', tracing), { autoAlpha: 0, duration: 0.5 }, 2.9)
          .fromTo($('.map-bund', tracing), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, ease: 'power1.inOut' }, 3.0)
          .from($('.map-prussia', tracing), { autoAlpha: 0, duration: 0.5 }, 3.8)
          .from($('.map-austria', tracing), { autoAlpha: 0, duration: 0.5 }, 4.1)
          .from($$('.map-cities .city', tracing), { autoAlpha: 0, scale: 0, transformOrigin: '0px 0px', stagger: 0.07, duration: 0.3 }, 4.3)
          .from($$('.legend-item', tracing), { autoAlpha: 0, y: 6, stagger: 0.1, duration: 0.3 }, 4.5)
          .from($('.scene-statement', sec), { autoAlpha: 0, y: 20, duration: 0.5 }, 4.8);
        sweep(tl, $$('.scene-statement .mark', sec), 5.2);
        tl.to({}, { duration: 0.6 });
      });
    })();

    /* ---------- VII · Bilanz: Kassenbuch ---------- */
    scene($('#bilanz'), '160%', (tl) => {
      const sec = $('#bilanz');
      head(tl, sec);
      tl.from($('.ledger', sec), { autoAlpha: 0, y: 100, rotation: 3, duration: 1 }, 0.3)
        .from($$('.ledger-title, .ledger-head', sec), { autoAlpha: 0, duration: 0.4, stagger: 0.15 }, 0.9);
      const plus = $$('.ledger-col--plus li', sec), minus = $$('.ledger-col--minus li', sec);
      [...plus, ...minus].forEach((li, i) => {
        tl.fromTo(li, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'steps(18)' }, 1.3 + i * 0.32);
      });
      tl.from($('.ledger-sum', sec), { autoAlpha: 0, y: 10, duration: 0.5 }, 1.3 + (plus.length + minus.length) * 0.32 + 0.2)
        .to({}, { duration: 0.6 });
    });

    /* ---------- Ende 1866 ---------- */
    (() => {
      const sec = $('#ende');
      // bleibt stehen, während sich die Zeitungsbeilage wie ein Papierbogen darüberlegt
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: '+=100%', pin: true, pinSpacing: false });
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 65%', toggleActions: 'play none none reverse' } });
      tl.from($('.finale-print', sec), { autoAlpha: 0, y: 60, rotation: -3, duration: 1, ease: 'power3.out' })
        .from($('.finale-print .tag', sec), { autoAlpha: 0, y: 10, duration: 0.4 }, 0.7)
        .fromTo($('.stamp--big', sec), { autoAlpha: 0, scale: 3, rotation: -30 }, { autoAlpha: 1, scale: 1, rotation: -8, duration: 0.4, ease: 'power4.in' }, 0.9)
        .from($('.finale-text', sec), { autoAlpha: 0, y: 20, duration: 0.7, ease: 'power3.out' }, 1.3);
    })();

    /* ---------- Teil 2: ruhige Einblendungen ---------- */
    const reveal = (targets, trigger, vars = {}) => gsap.from(targets, {
      autoAlpha: 0, y: 26, duration: 0.8, ease: 'power2.out', stagger: 0.1, ...vars,
      scrollTrigger: { trigger, start: 'top 85%', toggleActions: 'play none none reverse' },
    });
    reveal($$('#hintergruende .np-head > *'), '#hintergruende');
    $$('.np-article').forEach((a) => reveal([...a.children], a));
    $$('.chronik-item').forEach((c) => reveal(c, c, { x: -20, y: 0 }));
    reveal($$('#quiz .np-head > *'), '#quiz');
    $$('.quiz-q').forEach((q) => reveal(q, q, { y: 16 }));
    reveal($('.imprint'), '#abspann', { y: 80, rotation: 4, duration: 1.1, ease: 'power3.out' });

    return () => {
      // beim Wechsel (z. B. Tablet drehen, „Bewegung reduzieren“ an) alles Bewegungs-Layout entfernen
      ScrollTrigger.removeEventListener('refreshInit', resizeStacks);
      root.classList.remove('motion');
      $$('.card').forEach((c) => c.classList.remove('is-marked'));
      $$('[style]').forEach((el) => { if (el.matches('.pile, .map-stack, .bund-layout, .cards, .kongress-layout, .result-layout, .treaty-layout')) el.style.height = ''; });
      $$('.fact-num').forEach((el) => { el.textContent = el.dataset.count; });
      const crisis = $('#maechte .crisis');
      if (crisis) crisis.style.top = '';
    };
  });
  unhide();
  }

  // Nach Bildern und Schriften neu vermessen
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
