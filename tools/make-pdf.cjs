// Erzeugt die PDF-Zusammenfassungen aus summary/*.html
// Start: node tools/make-pdf.cjs            (Wiener Kongress)
//        node tools/make-pdf.cjs vormaerz   (Vormärz)
//        optional als letztes Argument: Pfad für ein Vorschaubild (.png)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const KURIERE = {
  'wiener-kongress': ['zusammenfassung.html', 'Zusammenfassung-Wiener-Kongress.pdf'],
  vormaerz: ['zusammenfassung-vormaerz.html', 'Zusammenfassung-Vormaerz.pdf'],
};
(async () => {
  const args = process.argv.slice(2);
  const id = args[0] && KURIERE[args[0]] ? args.shift() : 'wiener-kongress';
  const [quelle, ziel] = KURIERE[id];
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(root, 'summary', quelle));
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, 'downloads', ziel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.screenshot({ path: args[0] || path.join(root, '.superpowers', 'pdf-preview-' + id + '.png') });
  const hoch = await page.evaluate(() => document.body.scrollHeight - document.body.clientHeight);
  await browser.close();
  console.log('PDF geschrieben:', out, hoch > 0 ? `(ACHTUNG: Inhalt ${hoch}px zu lang)` : '');
})();
