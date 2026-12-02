# Der Congreß-Bote

Eine Scrollstory über den **Wiener Kongress 1814/15** und den **Deutschen Bund**, gestaltet
als Zeitung von 1815 und Archiv, mit Originalbildern, Dokumenten und Karten.
Von **Malte Liebscher**. Der Kurier zum Wiener Kongress ist gemeinsam mit **Gregor Wolf** entstanden.

- **Teil 1 (Bilder):** Beim Scrollen fliegen Dokumente, Drucke und Karten auf einen Archivtisch und wieder heraus.
- **Teil 2 (Hintergründe):** Zeitungsbeilage mit den Zusammenhängen, Chronik 1817–1866 und Quiz.
- **Abspann:** Impressum und PDF-Zusammenfassung zum Herunterladen.

**Online ansehen:** https://thelonelycookie.github.io/Winnerkongress/
(Läuft über GitHub Pages direkt aus diesem Repo. Einmalig einschalten: Repo auf GitHub öffnen,
dann **Settings → Pages → Source: „Deploy from a branch“ → Branch: `claude/youthful-albattani-f4tvvj`,
Ordner `/ (root)` → Save**. Nach 1–2 Minuten ist die Seite unter dem Link erreichbar und aktualisiert
sich bei jedem neuen Commit automatisch.)

Die Seite besteht nur aus statischen Dateien. Sie braucht keine Installation und kein Internet,
weil alle Schriften und Bilder im Projekt liegen.

## Kuriere für den Geschichtskurs

Die Seite ist der erste von mehreren **Kurieren**, je eine Zeitung pro Thema im Stil ihrer Zeit.
Oben liegt eine wischbare **Kurier-Leiste** (Karussell: der Kurier in der Mitte ist groß). Wer auf
der Titelseite weiter nach oben scrollt, findet einen **Zeitstrahl** aller Kuriere mit Karte.
Noch nicht gebaute Themen sind **Baustellen** („Achtung Baustelle – Helmpflicht!“); in Leiste und
Zeitstrahl sehen sie aus wie fertige Kuriere.

| Kurier | Adresse | Stand |
|---|---|---|
| 1517 · Die Reformation | `/reformation/` | Baustelle |
| 1618 · Der Dreißigjährige Krieg | `/dreissigjaehriger-krieg/` | Baustelle |
| 1648 · Der Absolutismus | `/absolutismus/` | Baustelle |
| 1740 · Aufklärung & Preußen | `/aufklaerung/` | Baustelle |
| 1776 · Die Amerikanische Revolution | `/amerikanische-revolution/` | Baustelle |
| 1789 · Die Französische Revolution | `/franzoesische-revolution/` | Baustelle |
| 1799 · Napoleon & das Ende des Alten Reiches | `/napoleon/` | Baustelle |
| 1815 · Wiener Kongress & Deutscher Bund | `/` | fertig |
| 1830 · Vormärz & Industrialisierung | `/vormaerz/` | fertig |
| 1848 · Die Revolution 1848/49 | `/revolution-1848/` | Baustelle |
| 1871 · Das Kaiserreich | `/kaiserreich/` | Baustelle |
| 1884 · Der Imperialismus | `/imperialismus/` | Baustelle |
| 1914 · Der Erste Weltkrieg | `/erster-weltkrieg/` | Baustelle |
| 1919 · Die Weimarer Republik | `/weimarer-republik/` | Baustelle |
| 1933 · Der Nationalsozialismus | `/nationalsozialismus/` | Baustelle |
| 1939 · Zweiter Weltkrieg & Holocaust | `/zweiter-weltkrieg/` | Baustelle |
| 1949 · Das geteilte Deutschland | `/geteiltes-deutschland/` | Baustelle |
| 1989 · Mauerfall & Deutsche Einheit | `/mauerfall/` | Baustelle |

**Themen ändern oder ergänzen:** Nur die Datei `kuriere.json` bearbeiten, dann

```bash
python3 tools/build-kuriere.py
```

ausführen. Das Skript erzeugt die Daten für die Leiste (`js/kuriere.js`) und für jedes Thema mit
`"status": "baustelle"` eine Baustellen-Seite im passenden Ordner. Ist ein Kurier fertig gebaut,
bekommt er `"status": "fertig"` und eine eigene Seite in seinem Ordner, die `css/leiste.css`,
`js/kuriere.js` und `js/kurier-leiste.js` einbindet und im `<body>` `data-kurier="<id>"` trägt.

## Seite starten

Im Projektordner:

```bash
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen.

## Für die Klasse über Tailscale freigeben

Der Rechner mit der Seite muss in Tailscale angemeldet sein. Den Server von oben laufen lassen, dann
in einem zweiten Terminal:

**Nur für Geräte in eurem Tailscale-Netz** (Mitschüler brauchen die Tailscale-App und eine Einladung):

```bash
tailscale serve --bg 8000
```

**Für alle mit dem Link, ohne Tailscale-App** (die Seite ist dann öffentlich im Internet erreichbar):

```bash
tailscale funnel --bg 8000
```

`tailscale serve status` bzw. `tailscale funnel status` zeigt die Adresse
(`https://<rechnername>.<tailnet>.ts.net`). Beenden mit `tailscale serve reset` bzw.
`tailscale funnel reset`. Aus dieser Adresse lässt sich ein QR-Code für die Klasse machen.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `index.html` | die ganze Seite |
| `css/style.css` | Gestaltung |
| `js/main.js` | Scroll-Animationen (GSAP + ScrollTrigger in `js/vendor/`) |
| `kuriere.json` | Liste aller Kuriere (einzige Quelle für Leiste und Baustellen) |
| `js/kurier-leiste.js`, `css/leiste.css` | Kurier-Leiste oben (Karussell) |
| `js/zeitstrahl.js`, `css/zeitstrahl.css` | Zeitstrahl über der Titelseite |
| `css/themen.css` | Stile der Kuriere: je Epoche Farben, Titelschrift, Zierzeichen (`data-stil`) |
| `css/baustelle.css`, `<thema>/index.html` | Baustellen-Seiten (erzeugt von `tools/build-kuriere.py`) |
| `assets/img/`, `assets/fonts/` | Bilder und Schriften |
| `summary/zusammenfassung.html` | Vorlage der PDF-Zusammenfassung |
| `downloads/Zusammenfassung-Wiener-Kongress.pdf` | die fertige PDF |
| `tools/make-pdf.cjs` | erzeugt die PDF neu: `node tools/make-pdf.cjs` bzw. `node tools/make-pdf.cjs vormaerz` |
| `vormaerz/index.html`, `css/vormaerz.css`, `js/vormaerz.js` | Kurier „Die Rheinische Fackel“ (Vormärz & Industrialisierung) |
| `js/kurier-engine.js` | gemeinsame Scroll-Bausteine für neue Kuriere (Szenen pinnen, Stapel, Stempel, Textmarker) |
| `summary/zusammenfassung-vormaerz.html`, `downloads/Zusammenfassung-Vormaerz.pdf` | Zusammenfassung zum Vormärz |
| `tools/build-railmap.py` | zeichnet die Eisenbahnkarte 1835–1850 in den Vormärz-Kurier |
| `tools/map-snippet.svg`, `tools/inject-map.py` | vereinfachte Karte des Bundes |
| `tests/smoke.cjs` | automatischer Test: `node tests/smoke.cjs` |
| `CREDITS.md` | Bildnachweise und Lizenzen |

Wer im System „Bewegung reduzieren“ eingestellt hat, sieht die Seite ohne Animationen. Es fehlt dabei kein Inhalt.

## Quellen

Lehrbuch Geschichte, Kapitel 2 „Die europäische Friedensordnung des Wiener Systems“, S. 64–67,
ergänzt durch eigene Recherche. Bildnachweise in [`CREDITS.md`](CREDITS.md).

## Begriffsbuch
Begriffe stehen in `begriffe.json` (Wort, Zeit, Erklärung, Kursbuch-Seiten, Kuriere, „siehe auch“).
`python3 tools/build-kuriere.py` erzeugt daraus `js/begriffe.js`; `python3 tools/begriffe-markieren.py`
setzt in den fertigen Kurieren beim ersten Vorkommen eine Stecknadel (`<span class="bg" data-b="…">`).
Ein Tipp auf die Nadel schwenkt zum Buch (`js/begriffsbuch.js`, `css/begriffsbuch.css`).
