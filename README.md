# Der Congreß-Bote

Eine Scrollstory über den **Wiener Kongress 1814/15** und den **Deutschen Bund**, gestaltet
als Zeitung von 1815 und Archiv, mit Originalbildern, Dokumenten und Karten.
Von **Malte Liebscher & Gregor Wolf**.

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
| `assets/img/`, `assets/fonts/` | Bilder und Schriften |
| `summary/zusammenfassung.html` | Vorlage der PDF-Zusammenfassung |
| `downloads/Zusammenfassung-Wiener-Kongress.pdf` | die fertige PDF |
| `tools/make-pdf.cjs` | erzeugt die PDF neu: `node tools/make-pdf.cjs` |
| `tools/map-snippet.svg`, `tools/inject-map.py` | vereinfachte Karte des Bundes |
| `tests/smoke.cjs` | automatischer Test: `node tests/smoke.cjs` |
| `CREDITS.md` | Bildnachweise und Lizenzen |

Wer im System „Bewegung reduzieren“ eingestellt hat, sieht die Seite ohne Animationen. Es fehlt dabei kein Inhalt.

## Quellen

Lehrbuch Geschichte, Kapitel 2 „Die europäische Friedensordnung des Wiener Systems“, S. 64–67,
ergänzt durch eigene Recherche. Bildnachweise in [`CREDITS.md`](CREDITS.md).
