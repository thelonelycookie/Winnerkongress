# Design: Scrollstory „Der Kongress tanzt“ – Wiener Kongress & Deutscher Bund

## Zweck
Schulaufgabe (Geschichte): „Erstellt ein übersichtliches und inhaltlich sinnvolles Schaubild
zum Wiener Kongress und zum Deutschen Bund.“ Pflichtinhalte laut Tafel:
- Grundsätze und Ergebnisse des Wiener Kongresses
- Struktur, Schwächen und Leistungen des Deutschen Bundes
Quelle: Lehrbuch S. 64–67, ergänzt durch eigene Recherche.

Die Mitschüler schauen sich die Seite **allein** an, es erklärt niemand etwas dazu.

**Dramaturgie: erst Bild, dann Hintergrund.** Die Seite beginnt fast ohne Text – die Bilder
und Animationen erzählen, nur Schlagworte, Jahreszahlen und Beschriftungen. Je weiter man
scrollt, desto mehr Hintergrund kommt dazu; der zweite Teil ist textlastiger, aber knapp
(kurze Absätze, keine Textwüste). Wer nur den ersten Teil sieht, hat den Überblick;
wer weiterscrollt, versteht die Zusammenhänge.

Erstellt von Malte Liebscher & Gregor Wolf.

## Ziele
- Ästhetisch und sehr bildlich: Scrollstory mit Motion Design. Beim Scrollen kommen
  Elemente (Flugblätter, Siegel, Karten, Porträtkarten, Waage) hinzu und gehen wieder.
- Ohne Vorwissen in ca. 5–8 Minuten verständlich.
- Alle Inhalte aus dem Buch (S. 64–67) sind enthalten.
- Am Ende: Abspann mit Namen der Autoren, Quellen und Download einer PDF-Zusammenfassung.

## Nicht-Ziele
- Kein Präsentationsmodus / keine Folien zum Durchklicken durch einen Vortragenden.
- Kein Backend, keine Konten, kein Tracking.

## Anti-Ziele (wäre gescheitert, selbst wenn es technisch läuft)
- Effekte ohne Inhalt: Animation, die vom Verstehen ablenkt oder Text versteckt.
- Textwüste: lange Absätze wie im Buch.
- Auf dem Handy unbenutzbar.
- Inhaltliche Fehler gegenüber dem Buch.

## Rahmenbedingungen
- Wird vor allem **auf dem Handy** angeschaut (Mitschüler allein), muss aber auch am Laptop gut aussehen.
  → Mobile-first gestaltet.
- Wird von einem Rechner der Autoren über **Tailscale** bereitgestellt (`tailscale serve` im
  Tailnet bzw. `tailscale funnel` öffentlich). Daher: rein statische Dateien, keine Build-Schritte,
  keine externen CDNs (alles liegt im Repo, läuft auch offline).
- Keine Scans aus dem Lehrbuch übernehmen.
- **Darf nicht nach „KI-Bildern“ aussehen.** Keine generierten Bilder.

## Ansätze
1. **Statisches HTML/CSS/JS + GSAP ScrollTrigger (lokal im Repo)** – gewählt.
   Robuste, flüssige Scroll-Animationen (Pinning, Scrubbing) auf allen Browsern inkl. iOS Safari.
   Kostenlos, eine Datei, keine Build-Kette.
2. Nur native Mittel (IntersectionObserver + CSS scroll-driven animations).
   Keine Abhängigkeit, aber CSS-Scroll-Animationen sind auf Safari/iOS noch lückenhaft –
   schlecht, da vor allem auf Handys geschaut wird.
3. Framework (React/Astro + Motion-Bibliothek). Mehr Komfort, aber Build-Schritt und
   Node-Setup auf dem Tailscale-Rechner – unnötiger Ballast für eine Seite.

## Aufbau der Seite (Kapitel = je ein Scroll-Abschnitt)
Sehr dezente Fortschrittsanzeige (z. B. haarfeine Goldlinie am Rand). Dezenter Scroll-Hinweis
auf dem Startbildschirm.

### Teil 1 – Das Bild (fast ohne Text: nur Schlagworte, Daten, Beschriftungen)
Kapitel 1–8 unten werden in Teil 1 rein visuell erzählt.

### Teil 2 – Die Hintergründe (mehr Text, aber knapp)
Übergang z. B. „Was steckt dahinter?“. Dieselben Themen noch einmal mit kurzen Absätzen:
Interessen der Mächte und polnisch-sächsische Krise, Grundsätze erklärt, Heilige Allianz /
Quadrupelallianz / Konferenzsystem („Sicherheitsrat“, Bezug UN), Struktur des Bundes und
warum er schwach war, Leistungen und Schwächen begründet, Ausblick bis 1866.
Danach Quiz und Abspann.

Inhaltliche Stichpunkte je Thema:

1. **Titel** – „Wien 1814/15 – Der Kongress tanzt“; Gestaltung angelehnt an den roten Einband
   der Schlussakte (Bordeaux/Gold). Zitat Fürst de Ligne: „Der Kongress tanzt, aber er kommt nicht voran.“
2. **Vorgeschichte** – Zeitstrahl 1789 → 1803 → 1806 → 1813/14 → 1814 Erster Pariser Frieden → Kongress.
   Flugblätter wirbeln herein und fliegen wieder weg.
3. **Der Kongress** – Sept. 1814 bis Juni 1815, Leitung Metternich, ca. 200 Staaten/Städte
   (ohne Osmanisches Reich), Kommissionen, Großmächte entscheiden.
4. **Die fünf Großmächte (Pentarchie)** – Karten gleiten an einen Tisch:
   Österreich (Metternich), Großbritannien (Castlereagh), Russland (Zar Alexander I.),
   Preußen (Hardenberg), Frankreich (Talleyrand) – jeweils Ziel in einem Satz.
   Danach: Polnisch-sächsische Krise (Geheimabkommen 3.1.1815, Kompromiss: Teilung Sachsens,
   Kongresspolen unter Russland).
5. **Grundsätze** – drei Säulen wachsen hoch: Restauration, Legitimität, Solidarität (M1),
   darüber das Ziel „Gleichgewicht der Mächte“.
6. **Ergebnisse** – Waage (Motiv der Karikatur M2) gerät ins Gleichgewicht, während Gewinne
   hineinfallen: Frankreich in Grenzen von 1792, Gebietsgewinne der Großmächte auf Kosten
   kleinerer Staaten, GB: Kapkolonie, Ceylon, Malta + Ächtung des Sklavenhandels;
   Schlussakte 1815; Heilige Allianz (26.9.1815); Quadrupelallianz (20.11.1815), Aachen 1818
   (Frankreich dabei) → Konferenzsystem, „Sicherheitsrat“ Europas, Bezug zur UN.
7. **Deutscher Bund – Struktur** – Wappenpunkte sammeln sich: 35 Fürstenstaaten + 4 freie Städte.
   Schaubild: Mitgliedsstaaten → Bundesversammlung in Frankfurt (Vorsitz Österreich)
   → ✗ keine gemeinsame Regierung/Exekutive. Preußen und Österreich nur mit ihren
   „deutschen“ Gebieten dabei (vereinfachte Karte nach M4).
8. **Leistungen ⚖ Schwächen** – Waage mit zwei Schalen.
   Leistungen: über 50 Jahre kein Krieg zwischen den deutschen Staaten, gegenseitiger
   Schutz, Rahmen für Zusammenarbeit (u. a. Weg zum Zollverein 1834, der allerdings außerhalb
   des Bundes entstand).
   Schwächen: kein Nationalstaat, keine Exekutive, schwach und kaum handlungsfähig,
   Gegensatz Preußen–Österreich, Unterdrückung (Karlsbader Beschlüsse 1819), Ende im
   Deutschen Krieg 1866.
9. **Bilanz in 3 Sätzen** + kurzes **Quiz** (5 Fragen mit sofortiger Auflösung).
10. **Abspann** – „Erstellt von Malte Liebscher & Gregor Wolf“, Quellen,
    Button „Zusammenfassung herunterladen (PDF)“.

## Bilder und Grafiken
1. **Echte historische Bilder** aus Wikimedia Commons / Wikipedia (nur gemeinfrei oder freie
   Lizenz, z. B. CC BY-SA mit Namensnennung im Abspann): Isabeys Gruppenbild des Kongresses,
   Porträts (u. a. Lawrence: Metternich, Alexander I., Castlereagh; Talleyrand; Hardenberg),
   die Karikatur von 1815 (M2-Motiv), ggf. freie historische Karten.
   Einheitlich bearbeitet: Farbabstimmung Gold/Bordeaux, Papierstruktur, weiche Ränder,
   Porträts als Medaillons. Lokal im Repo gespeichert, für Web verkleinert.
2. **Selbst gebaute SVG-Grafiken** für alles Animierte: Waage, Säulen, Flugblätter, Siegel,
   Wappen-Punkte, vereinfachte Karte des Deutschen Bundes, Struktur-Schaubild.
   Stil: feine Linien, Kupferstich-Anmutung, reduziert – kein Comic, keine Stock-Icons.
3. Bildnachweise (Urheber, Lizenz, Quelle) vollständig im Abspann und in einer Datei `CREDITS.md`.

## Gestaltung (überarbeitet: „Zeitung + Archiv“)
Erste Fassung (Gold/Bordeaux, Ornamente) wirkte zu sehr nach KI → verworfen.
Neue Richtung, von den Autoren gewählt: **Zeitung von 1815 + Archiv**, mit viel echtem Material.
Scroll- und Animationsgefühl inspiriert von hochwertigen Produktseiten (ruhig, flüssig,
große Bilder, gepinnte Szenen) – aber eigener Look, keine Kopie.
- **Titel** als Zeitungs-Titelseite („Der Congreß-Bote“, Fraktur-Kopf, Bodoni-Schlagzeile, Spalten).
- **Teil 1** spielt auf einem dunklen Archivtisch: echte Dokumente, Drucke und Karten fliegen
  herein und wieder heraus; Schreibmaschinen-Etiketten, rote Stempel, Textmarker, Büroklammern,
  Klebeband, Personalakten-Karteikarten, ein Kassenbuch für die Bilanz.
- **Teil 2** als Zeitungs-Beilage (Papier, Spalten, Initialen, Abbildungen mit „Abb.“-Nummern).
- Farben: Zeitungspapier, Druckerschwarz, Stempelrot, Textmarker-Gelb, Aktendeckel-Braun.
- Schriften: UnifrakturMaguntia (nur Zeitungskopf), Bodoni Moda (Schlagzeilen),
  Old Standard TT (Text), Courier Prime (Archiv-Notizen) – alle OFL, lokal.
- Material zusätzlich: Wiener Zeitung 1789, Proklamation Franz II. 1806, Bundesakte 1815,
  Europakarte 1815, Spruner-Menke-Atlas „Deutschland zur Zeit des deutschen Bundes“,
  Wartburgfest, Kotzebue, Hambacher Fest, Zollverein-Karte, Napoleon verlässt Elba.

## Übergänge und Geräte (Stand nach Überarbeitung)
- **Ein durchgehender Schreibtisch** liegt fest hinter allen Kapiteln; die Kapitel gleiten darüber (keine Kanten).
- **Überlappende Kapitel:** Jede Szene beginnt ihre Animation schon beim Hereinscrollen und rastet
  (Pin) erst ein, wenn sie oben ankommt. Keine leeren Strecken zwischen den Kapiteln.
- **„Kommen und gehen“** auf schmalen Bildschirmen: Bild und Zettel liegen übereinander; erst das
  Bild, dann fliegt es hinaus und der Zettel kommt (Kongress, Ergebnisse, Verträge, Bund, Karte).
- **Teil 1 → Teil 2:** Die Beilage legt sich als Papierbogen mit gerissener Kante über das stehende
  Bild von 1866; nach dem Quiz reißt das Papier auf und gibt den Tisch für das Impressum frei.
- **Geräte:** Handy (ab iPhone SE), Tablet hoch/quer, Laptop, Desktop – auf allen getesteten Größen
  pinnen alle Kapitel. Szenen, die nicht passen würden, spielen automatisch ab statt zu pinnen.
- **Online:** GitHub Pages, https://thelonelycookie.github.io/Winnerkongress/

## Zusammenfassung (PDF)
Einseitiges Lernblatt im selben Look (Grundsätze, Ergebnisse, Struktur/Leistungen/Schwächen
des Bundes, wichtige Daten). Wird aus einer Druck-HTML-Seite erzeugt und als fertige PDF ins
Repo gelegt.

## Bereitstellung
Kurze Anleitung in der README: Seite lokal starten und per `tailscale serve`
(bzw. `tailscale funnel` für Mitschüler ohne Tailscale; dann öffentlich) freigeben.

## Dem Bauenden überlassen
Genaue Illustrationen, Animationstiming, Quizfragen-Formulierung, Wahl der konkreten
Schriftarten (frei lizenziert).
