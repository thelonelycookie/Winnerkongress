// Smoke-Test für die Scrollstory.
// Start: node tests/smoke.cjs   (Playwright + Chromium müssen installiert sein)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg' };

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, p);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('404'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

// Fertige Kuriere: Seite, Abschnitte, PDF und Namen im Impressum
const FERTIG = [
  { id: 'wiener-kongress', seite: '/index.html', pdf: 'downloads/Zusammenfassung-Wiener-Kongress.pdf', href: 'downloads/Zusammenfassung-Wiener-Kongress.pdf', gregor: true,
    sections: ['titel', 'vorgeschichte', 'kongress', 'maechte', 'grundsaetze', 'ergebnisse', 'vertraege', 'bund', 'karte',
      'bilanz', 'ende', 'hintergruende', 'quiz', 'abspann'] },
  { id: 'vormaerz', seite: '/vormaerz/', pdf: 'downloads/Zusammenfassung-Vormaerz.pdf', href: '../downloads/Zusammenfassung-Vormaerz.pdf', gregor: false,
    sections: ['titel', 'deckel', 'juli', 'hambach', 'biedermeier', 'goettingen', 'zollverein', 'eisenbahn', 'fabrik', 'weber',
      'vorabend', 'bilanz', 'ende', 'hintergruende', 'quiz', 'abspann'] },
];
const KURIERE = JSON.parse(fs.readFileSync(path.join(ROOT, 'kuriere.json'), 'utf8')).kuriere;

let failures = 0;
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures++; };

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 300) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(25);
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(600);
}

async function run(browser, base, name, ctxOpts, K) {
  name = name + ' ' + K.id;
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  const errors = [];
  const foreign = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) foreign.push(r.url()); });
  await page.goto(base + K.seite, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  // Start auf der Titelseite, der Zeitstrahl liegt darüber
  const heroTop = await page.evaluate(() => Math.round(document.getElementById('titel').getBoundingClientRect().top));
  check(Math.abs(heroTop) <= 4, `[${name}] Seite startet auf der Titelseite (Abstand ${heroTop}px)`);
  check(await page.evaluate(() => window.scrollY > 0), `[${name}] Zeitstrahl liegt über der Titelseite (nach oben scrollbar)`);
  check(await page.locator('#zeitstrahl a.zs-item').count() === KURIERE.length, `[${name}] Zeitstrahl zeigt alle ${KURIERE.length} Kuriere`);
  const jahre = await page.locator('#zeitstrahl a.zs-item').evaluateAll((as) => as.map((a) => +a.dataset.von));
  check(jahre.every((j, i) => i === 0 || j >= jahre[i - 1]), `[${name}] Zeitstrahl ist chronologisch`);
  await scrollThrough(page);

  for (const id of K.sections) check(await page.locator('#' + id).count() === 1, `[${name}] Abschnitt #${id} vorhanden`);
  check(errors.length === 0, `[${name}] keine Konsolenfehler ${errors.join(' | ')}`);
  check(foreign.length === 0, `[${name}] keine Requests an fremde Hosts ${foreign.join(' ')}`);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 0, `[${name}] kein horizontales Scrollen (Überstand ${overflow}px)`);
  const broken = await page.evaluate(() => [...document.images].filter((i) => !(i.complete && i.naturalWidth > 0)).map((i) => i.src));
  check(broken.length === 0, `[${name}] alle Bilder geladen ${broken.join(' ')}`);

  const credits = await page.locator('#abspann').innerText();
  if (K.gregor) check(/Malte Liebscher/.test(credits) && /Gregor Wolf/.test(credits), `[${name}] Abspann nennt Malte Liebscher & Gregor Wolf`);
  else check(/Malte Liebscher/.test(credits) && !/Gregor Wolf/.test(credits), `[${name}] Abspann nennt nur Malte Liebscher`);
  check(await page.locator(`#abspann a[href="${K.href}"][download]`).count() === 1, `[${name}] Download-Link zur PDF im Abspann`);
  check((await ctx.request.get(new URL(K.href, page.url()).href)).status() === 200, `[${name}] PDF ist abrufbar`);
  check(await page.locator('#abspann details:not([open]) summary').count() === 1, `[${name}] Quellen im Impressum zugeklappt`);

  // Quiz
  const qs = page.locator('.quiz-q');
  check(await qs.count() === 5, `[${name}] Quiz hat 5 Fragen`);
  const first = qs.first();
  await first.locator('button[data-correct]').click();
  check(await first.locator('button.is-correct').count() === 1, `[${name}] richtige Antwort wird markiert`);
  const second = qs.nth(1);
  await second.locator('button:not([data-correct])').first().click();
  check(await second.locator('button.is-wrong').count() === 1 && await second.locator('button.is-correct').count() === 1,
    `[${name}] falsche Antwort wird markiert und richtige gezeigt`);

  if (ctxOpts.reducedMotion === 'reduce') {
    const hidden = await page.evaluate(() => {
      const els = [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main figure, .doc, .card, .tag, .stamp, .dot, .pin')];
      return els.filter((e) => {
        let n = e; let o = 1;
        while (n && n.nodeType === 1) { o *= parseFloat(getComputedStyle(n).opacity); n = n.parentElement; }
        const r = e.getBoundingClientRect();
        return !e.closest('details:not([open])') && (o < 0.99 || r.width === 0);
      }).map((e) => e.tagName + '.' + e.className).slice(0, 8);
    });
    check(hidden.length === 0, `[${name}] reduzierte Bewegung: alles sichtbar ${hidden.join(', ')}`);
  }
  await ctx.close();
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  for (const K of FERTIG) {
    await run(browser, base, 'desktop', { viewport: { width: 1440, height: 900 } }, K);
    await run(browser, base, 'iphone', { ...devices['iPhone 13'] }, K);
    await run(browser, base, 'reduced', { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }, K);
  }

  // Kurier-Gerüst: Leiste auf allen Seiten, Baustellen-Seiten
  const kuriere = JSON.parse(fs.readFileSync(path.join(ROOT, 'kuriere.json'), 'utf8')).kuriere;
  check(kuriere.length >= 2, `kuriere.json enthält mehrere Kuriere (${kuriere.length})`);
  for (const [name, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['iphone', { ...devices['iPhone 13'] }]]) {
    for (const k of kuriere) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      const errors = []; const foreign = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) foreign.push(r.url()); });
      const res = await page.goto(base + '/' + k.pfad, { waitUntil: 'load' });
      await page.waitForTimeout(500);
      const tag = `[${name} ${k.id}]`;
      check(res.status() === 200, `${tag} Seite lädt (${res.status()})`);
      check(errors.length === 0, `${tag} keine Konsolenfehler ${errors.join(' | ')}`);
      check(foreign.length === 0, `${tag} keine fremden Hosts ${foreign.join(' ')}`);
      const items = page.locator('.kurier-leiste a.kl-item');
      const soll = kuriere.filter((x) => x.art !== 'extra' || k.art === 'extra').length;
      check(await items.count() === soll, `${tag} Leiste zeigt ${soll} Kuriere (Extras nur auf Wunsch)`);
      check(await page.locator('.kurier-leiste .kl-helm, .kurier-leiste .kl-item--bau').count() === 0, `${tag} Baustellen sehen in der Leiste aus wie fertige Kuriere`);
      const mitte = await page.evaluate(() => {
        const t = document.querySelector('.kurier-leiste .kl-track'); const a = t.querySelector('[aria-current]');
        const rt = t.getBoundingClientRect(); const ra = a.getBoundingClientRect();
        return { d: Math.round((ra.left + ra.width / 2) - (rt.left + rt.width / 2)), fokus: a.classList.contains('kl-fokus') };
      });
      check(Math.abs(mitte.d) <= 30 && mitte.fokus, `${tag} aktueller Kurier steht groß in der Mitte (Abstand ${mitte.d}px)`);
      check(await page.locator(`.kurier-leiste a.kl-item[aria-current="page"][data-id="${k.id}"]`).count() === 1, `${tag} aktueller Kurier markiert`);
      const hrefs = await items.evaluateAll((as) => as.map((a) => a.href));
      for (const h of hrefs) {
        const r = await ctx.request.get(h);
        if (r.status() !== 200) check(false, `${tag} Link ${h} liefert ${r.status()}`);
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(overflow <= 0, `${tag} kein horizontales Scrollen (${overflow}px)`);
      if (k.status === 'baustelle') {
        const txt = await page.locator('main').innerText();
        check(/Achtung\s+Baustelle/i.test(txt) && /Helmpflicht!/.test(txt), `${tag} Schild „Achtung Baustelle“ und „Helmpflicht!“`);
        check(txt.includes(k.thema), `${tag} Baustelle nennt das Thema „${k.thema}“`);
        const schild = await page.locator('.bs-schild').innerText();
        check(!/Hier entsteht|Eltern haften/i.test(schild), `${tag} Schild zeigt nur das Nötigste`);
        const kopf = await page.locator('.bs-kopf-name').innerText();
        check(kopf.replace(/\s+/g, ' ').toLowerCase().includes(k.zeitung.toLowerCase().replace('ß', 'ss')) || kopf.includes(k.zeitung), `${tag} eigener Titelkopf „${k.zeitung}“`);
        const schrift = await page.locator('.bs-kopf-name').evaluate((e) => getComputedStyle(e).fontFamily);
        check(!/^\s*"?Bodoni/.test(schrift) || k.id === 'wiener-kongress', `${tag} eigene Titelschrift (${schrift.split(',')[0]})`);
      }
      await ctx.close();
    }
  }
  // Wischen in der Leiste öffnet den Kurier, auf dem sie zur Ruhe kommt – ohne zusätzliches Antippen
  {
    const ctx = await browser.newContext({ ...devices['iPhone 13'] });
    const page = await ctx.newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    const ziel = await page.evaluate(() => {
      const t = document.querySelector('.kl-track');
      const n = t.querySelector('[aria-current]').nextElementSibling;
      t.dispatchEvent(new Event('touchstart'));
      t.scrollTo({ left: n.offsetLeft + n.offsetWidth / 2 - t.clientWidth / 2 });
      return n.dataset.id;
    });
    await page.waitForURL((u) => !u.toString().endsWith(base + '/'), { timeout: 4000 }).catch(() => {});
    const k = KURIERE.find((x) => x.id === ziel);
    check(page.url() === base + '/' + k.pfad, `[iphone] Wischen öffnet direkt „${k.kurz}“ (${page.url()})`);
    await ctx.close();
  }
  await browser.close();

  for (const K of FERTIG) {
    const pdfPath = path.join(ROOT, K.pdf);
    const pdfOk = fs.existsSync(pdfPath);
    check(pdfOk, `PDF-Zusammenfassung ${K.id} existiert`);
    if (pdfOk) {
      const pages = (fs.readFileSync(pdfPath, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      check(pages === 1, `PDF ${K.id} hat genau 1 Seite (hat ${pages})`);
    }
  }
  // fertige Kuriere sind in kuriere.json als fertig markiert
  for (const K of FERTIG) check((KURIERE.find((x) => x.id === K.id) || {}).status === 'fertig', `kuriere.json: ${K.id} ist fertig`);
  srv.close();
  console.log(failures ? `\n${failures} Prüfung(en) fehlgeschlagen` : '\nAlle Prüfungen bestanden');
  process.exit(failures ? 1 : 0);
})();
