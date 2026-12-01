# Kurier-Gerüst (Geschichtskurs-Paket) – Plan

**Ziel:** Aus der Wiener-Kongress-Seite wird der erste von mehreren „Kurieren“ (eine Zeitung pro Thema
im Stil ihrer Zeit). Oben eine wischbare Kurier-Leiste; noch nicht gebaute Themen sind Baustellen
mit Schild „Achtung Baustelle“ und „Helmpflicht!“.

**Entscheidungen (eigene Calls, von den Autoren mit „erstmal nur Gerüst“ freigegeben):**
- Wiener Kongress bleibt unter `/` (bestehender Link unverändert); weitere Kuriere in Unterordnern.
- Eine Quelle für die Themenliste: `kuriere.json`. `tools/build-kuriere.py` erzeugt daraus
  `js/kuriere.js` (für die Leiste) und die Baustellen-Seiten `/<id>/index.html`.
- Themen (Vorschlag, leicht änderbar): Wiener Kongress 1815 (fertig), Revolution 1848/49,
  Kaiserreich 1871–1918, Erster Weltkrieg 1914–1918, Weimarer Republik 1918–1933,
  Nationalsozialismus 1933–1945, Geteiltes Deutschland 1949–1990.
- Leiste: fix oben, horizontal wischbar (scroll-snap), aktiver Kurier hervorgehoben, Baustellen mit
  Helm-Symbol; verschwindet beim Runterscrollen, erscheint beim Hochscrollen; ohne JS kein Bruch.
- Baustellen-Seite: Baugrund (Schreibtisch-Hintergrund bleibt), Absperrband, gelbes Bauschild
  mit Thema und Zeitraum, blaues Gebotsschild „Helmpflicht!“, Warnleuchte; Link zum fertigen Kurier.
- Schrift fürs Bauschild: Barlow Condensed (OFL), lokal.

## Aufgaben
1. **Test zuerst:** `tests/smoke.cjs` erweitern – Leiste auf allen Seiten vorhanden, Zahl der Einträge =
   Zahl der Kuriere, aktiver Eintrag stimmt, alle Leisten-Links liefern 200, Baustellen-Seiten ohne
   Fehler/fremde Hosts, Schild-Texte „Achtung Baustelle“ und „Helmpflicht!“ vorhanden, kein
   horizontales Scrollen. → muss zuerst scheitern.
2. `kuriere.json`, `tools/build-kuriere.py` → `js/kuriere.js` + Baustellen-Seiten.
3. `js/kurier-leiste.js` + `css/leiste.css` (Leiste) in `index.html` und Baustellen-Seiten einbinden.
4. `css/baustelle.css` – Gestaltung der Baustelle.
5. Prüfen: Test grün, Screenshots Handy/Tablet/Laptop, Pins im Wiener Kongress unverändert 9/9.
6. README/CREDITS aktualisieren, committen, pushen, Live-Seite prüfen.
