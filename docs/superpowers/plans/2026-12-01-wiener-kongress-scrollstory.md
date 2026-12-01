# Scrollstory Wiener Kongress – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Statische, mobile-first Scrollstory zu Wiener Kongress & Deutschem Bund mit Motion Design, PDF-Zusammenfassung und Abspann.

**Architecture:** Eine `index.html` mit Abschnitten (`<section data-chapter>`), Styles in `css/`, Animationen in `js/main.js` über lokal gelieferte GSAP + ScrollTrigger. Bilder aus Wikimedia Commons lokal in `assets/img/`, SVG-Grafiken inline. PDF wird mit Playwright aus `summary/zusammenfassung.html` erzeugt.

**Tech Stack:** HTML, CSS, JS, GSAP 3 + ScrollTrigger (npm, nach `js/vendor/` kopiert), @fontsource-Schriften (lokal), Playwright (vorinstalliert) für Tests und PDF.

**Spec:** `docs/superpowers/specs/2026-12-01-wiener-kongress-scrollstory-design.md`

## Global Constraints
- Keine externen Requests zur Laufzeit (keine CDNs, Fonts lokal) – läuft offline und über `tailscale serve`.
- Keine generierten Bilder; nur Wikimedia-Commons-Bilder mit freier Lizenz + eigene SVGs; alle Nachweise in Abspann und `CREDITS.md`.
- Teil 1 fast textlos (Schlagworte/Daten/Beschriftungen), Teil 2 kurze Absätze.
- Fortschrittsanzeige haarfein und dezent.
- `prefers-reduced-motion: reduce` → alle Inhalte sichtbar, keine Animationen.
- Abspann: „Erstellt von Malte Liebscher & Gregor Wolf“ + PDF-Download.
- Inhalte entsprechen Lehrbuch S. 64–67.

## Review Focus
1. Handy-Hochformat (390×844): kein horizontales Scrollen, Text lesbar, Animationen verdecken keinen Text.
2. Reduzierte Bewegung: jeder Abschnitt ist ohne Animation vollständig sichtbar.
3. Offline/Tailscale: keine Requests an fremde Hosts.
4. Fehlende Bilddatei / langsames Laden: Layout bricht nicht (feste Seitenverhältnisse).
5. JS-Fehler oder JS aus: Inhalt bleibt lesbar (Animationen nur additiv, Startzustände per JS-Klasse gesetzt).

---

### Task 1: Gerüst, Vendor-Dateien, Bilder
**Files:** Create `index.html`, `css/style.css`, `js/main.js`, `js/vendor/gsap.min.js`, `js/vendor/ScrollTrigger.min.js`, `assets/fonts/*`, `assets/img/*`, `CREDITS.md`, `tests/smoke.mjs`
- [ ] Test `tests/smoke.mjs` (Playwright, Desktop 1440×900 + iPhone 13): lädt Seite über lokalen Server; erwartet 0 Konsolenfehler, 0 Requests an andere Hosts, kein `scrollWidth > innerWidth`, alle `<img>` mit `naturalWidth > 0`.
- [ ] Bilder über `Special:FilePath/<Datei>?width=1600` laden, mit ImageMagick nach WebP/JPEG verkleinern; Lizenz + Urheber in `CREDITS.md`.
- [ ] Test laufen lassen → PASS. Commit.

### Task 2: Teil 1 – Das Bild (Kapitel Titel bis Leistungen/Schwächen)
- [ ] Test-Erweiterung: Abschnitte `#titel #vorgeschichte #kongress #maechte #grundsaetze #ergebnisse #bund #bilanz` existieren; im Reduced-Motion-Modus haben alle `.reveal`-Elemente opacity 1.
- [ ] Umsetzen inkl. SVG-Waage, Säulen, Flugblätter, Wappenpunkte, Karte; GSAP-Timelines je Abschnitt.
- [ ] Screenshots Desktop + Handy prüfen. Commit.

### Task 3: Teil 2 – Hintergründe, Quiz, Abspann
- [ ] Test-Erweiterung: `#hintergruende`, `#quiz` (5 Fragen; Klick auf Antwort setzt `.correct`/`.wrong`), `#abspann` enthält „Malte Liebscher“ und „Gregor Wolf“ und Link `downloads/Zusammenfassung-Wiener-Kongress.pdf`, der Datei existiert.
- [ ] Umsetzen. Commit.

### Task 4: PDF-Zusammenfassung + README
- [ ] `summary/zusammenfassung.html` (A4, 1 Seite) + `tools/make-pdf.mjs` → `downloads/Zusammenfassung-Wiener-Kongress.pdf`; Test: PDF hat genau 1 Seite.
- [ ] README mit Start (`python3 -m http.server`) und `tailscale serve`/`funnel`. Commit + Push.
