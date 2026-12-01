// Erzeugt downloads/Zusammenfassung-Wiener-Kongress.pdf aus summary/zusammenfassung.html
// Start: node tools/make-pdf.cjs
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(root, 'summary', 'zusammenfassung.html'));
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(root, 'downloads', 'Zusammenfassung-Wiener-Kongress.pdf');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.setViewportSize({ width: 794, height: 1123 });
  await page.screenshot({ path: process.argv[2] || path.join(root, '.superpowers', 'pdf-preview.png') });
  await browser.close();
  console.log('PDF geschrieben:', out);
})();
