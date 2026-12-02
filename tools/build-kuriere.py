"""Erzeugt aus kuriere.json:
   - js/kuriere.js           (Daten für die Kurier-Leiste)
   - <pfad>/index.html       (Baustellen-Seite für jeden Kurier mit status "baustelle")
Start im Projektordner:  python3 tools/build-kuriere.py
"""
import html
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
daten = json.loads((ROOT / 'kuriere.json').read_text(encoding='utf-8'))
kuriere = daten['kuriere']

# --- Daten für die Leiste ---
felder = ('id', 'jahr', 'zeitung', 'thema', 'kurz', 'zeitraum', 'von', 'bis', 'pfad', 'status', 'karte', 'karte_titel', 'art', 'stichworte', 'kurztext')
assert all(a['von'] <= b['von'] for a, b in zip(kuriere, kuriere[1:])), 'kuriere.json ist nicht chronologisch sortiert'
schlank = [{f: k[f] for f in felder if f in k} for k in kuriere]
(ROOT / 'js' / 'kuriere.js').write_text(
    '/* automatisch erzeugt aus kuriere.json – nicht von Hand ändern (python3 tools/build-kuriere.py) */\n'
    'window.KURIERE = ' + json.dumps(schlank, ensure_ascii=False, indent=2) + ';\n',
    encoding='utf-8')

# --- Begriffsbuch ---
begriffe = json.loads((ROOT / 'begriffe.json').read_text(encoding='utf-8'))
ids = {k['id'] for k in kuriere}
bids = {b['id'] for b in begriffe}
for b in begriffe:
    assert set(b['kuriere']) <= ids, b['id'] + ': unbekannter Kurier'
    assert set(b['siehe']) <= bids, b['id'] + ': unbekannter Verweis'
begriffe.sort(key=lambda b: b['wort'].lower().replace('ä', 'a').replace('ö', 'o').replace('ü', 'u'))
(ROOT / 'js' / 'begriffe.js').write_text(
    '/* automatisch erzeugt aus begriffe.json – nicht von Hand ändern (python3 tools/build-kuriere.py) */\n'
    'window.BEGRIFFE = ' + json.dumps(begriffe, ensure_ascii=False, indent=1) + ';\n',
    encoding='utf-8')

fertig = next((k for k in kuriere if k['status'] == 'fertig'), None)

WARN = ('<svg viewBox="0 0 100 88" aria-hidden="true"><path d="M50 4 L96 84 H4 Z" fill="#fff" stroke="#c4161c" '
        'stroke-width="9" stroke-linejoin="round"/><rect x="45" y="30" width="10" height="30" rx="3" fill="#141210"/>'
        '<circle cx="50" cy="70" r="6" fill="#141210"/></svg>')
HELM = ('<svg class="bs-gebot" viewBox="0 0 100 100" role="img" aria-label="Gebotszeichen: Kopfschutz benutzen">'
        '<defs><clipPath id="kreis"><circle cx="50" cy="50" r="43"/></clipPath></defs>'
        '<circle cx="50" cy="50" r="49" fill="#fff"/><circle cx="50" cy="50" r="44" fill="#1d5ba8"/>'
        '<g clip-path="url(#kreis)" fill="#fff">'
        '<path d="M22 100 Q22 76 50 76 Q78 76 78 100 Z"/>'
        '<ellipse cx="50" cy="61" rx="13" ry="15"/>'
        '<path d="M29 50 Q29 25 50 25 Q71 25 71 50 Z" stroke="#1d5ba8" stroke-width="2.5"/>'
        '<rect x="24" y="49" width="52" height="6" rx="2" stroke="#1d5ba8" stroke-width="2.5"/>'
        '<rect x="47.5" y="27" width="5" height="22" fill="#1d5ba8" opacity=".55"/>'
        '</g></svg>')

TITEL = '''<section id="titel" class="desk hero tb-hero">
  <article class="frontpage paper tb-blatt">
    <header class="fp-head">
      <div class="fp-meta"><span>Nro. 1</span><span>{jahr}</span><span>Preis: {preis}</span></div>
      <p class="fp-masthead bs-kopf-name">{zeitung}</p>
      <div class="fp-dateline"><span>{ort}</span><span class="fp-dateline-r">{thema}</span></div>
    </header>
    <h1 class="fp-headline">{schlagzeile}</h1>
    <p class="fp-deck">{unterzeile}</p>
    <figure class="fp-figure">
      <img src="../{bild}" width="{bw}" height="{bh}" alt="{bild_alt}">
      <figcaption>{bildunterschrift}</figcaption>
    </figure>
    <div class="fp-columns">
      <p><span class="dropcap">{initiale}</span>{spalte1}</p>
      <p>{spalte2}</p>
      <p class="fp-more">Die weiteren Seiten dieses Kuriers sind noch im Bau. <span>Weiterscrollen&nbsp;↓</span></p>
    </div>
  </article>
</section>
'''

KOPF = '''    <header class="bs-kopf">
      <div class="bs-kopf-zeile"><span>Nro. 1</span><span>{jahr}</span></div>
      <p class="bs-kopf-name">{zeitung}</p>
      <p class="bs-kopf-unter">Titelblatt in Vorbereitung</p>
      {extra}
    </header>
    {kurztext}
'''

VORLAGE = '''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Baustelle: {thema} – Kuriere für den Geschichtskurs</title>
<meta name="description" content="Hier entsteht der Kurier zum Thema {thema} ({zeitraum}).">
<meta name="theme-color" content="#181613">
<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="../css/style.css?v=11">
<link rel="stylesheet" href="../css/leiste.css?v=11">
<link rel="stylesheet" href="../css/baustelle.css?v=11">
<link rel="stylesheet" href="../css/zeitstrahl.css?v=11">
<link rel="stylesheet" href="../css/themen.css?v=11">
</head>
<body data-kurier="{id}" data-stil="{id}" data-art="{art}">
<script src="../js/kuriere.js?v=11"></script>
<script src="../js/kurier-leiste.js?v=11"></script>
<!-- automatisch erzeugt aus kuriere.json (python3 tools/build-kuriere.py) -->
<section id="zeitstrahl" class="zeitstrahl" aria-label="Zeitstrahl aller Kuriere"></section>
<script src="../js/zeitstrahl.js?v=11"></script>
{titel}<main class="baustelle">
  <div class="bs-band bs-band--oben" aria-hidden="true"><span>Achtung Baustelle</span><span>Betreten verboten</span><span>Achtung Baustelle</span><span>Betreten verboten</span><span>Achtung Baustelle</span></div>
  <div class="bs-buehne">
    <p class="bs-kicker">{kicker} · {zeitraum}</p>
{kopf}    <div class="bs-schild-gruppe">
      <span class="bs-lampe bs-lampe--links" aria-hidden="true"></span>
      <span class="bs-lampe bs-lampe--rechts" aria-hidden="true"></span>
      <article class="bs-schild">
        <div class="bs-warn">{warn}<p class="bs-achtung">Achtung</p></div>
        <h1 class="bs-baustelle">Baustelle</h1>
        <div class="bs-trenner" aria-hidden="true"></div>
        <p class="bs-thema">{thema}</p>
        <div class="bs-gebot-reihe">{helm}<p class="bs-helmpflicht">Helmpflicht!</p></div>
      </article>
      <div class="bs-pfosten" aria-hidden="true"><i></i><i></i></div>
    </div>
    <p class="bs-hinweis">{hinweis}</p>
  </div>
  <div class="bs-band bs-band--unten" aria-hidden="true"><span>Betreten verboten</span><span>Achtung Baustelle</span><span>Betreten verboten</span><span>Achtung Baustelle</span><span>Betreten verboten</span></div>
  <p class="bs-fuss">Kuriere für den Geschichtskurs</p>
</main>
</body>
</html>
'''

for k in kuriere:
    if k['status'] != 'baustelle':
        continue
    hinweis = 'Bis hier fertig gebaut ist, schau gern in die anderen Kuriere oben in der Leiste.'
    if fertig:
        hinweis = ('Bis hier fertig gebaut ist: <a href="../{}">{} ({}) lesen&nbsp;→</a>'
                   .format(html.escape(fertig['pfad']), html.escape(fertig['kurz']), html.escape(fertig['jahr'])))
    e = html.escape
    istExtra = k.get('art') == 'extra'
    stempel = '<span class="stamp bs-extra">nur good to know</span>' if istExtra else ''
    t = k.get('titelblatt')
    if t:
        from PIL import Image
        bw, bh = Image.open(ROOT / t['bild']).size
        titel = TITEL.format(jahr=e(k['jahr']), zeitung=e(k['zeitung']), thema=e(k['thema']),
            preis=e(t['preis']), ort=e(t['ort']), schlagzeile=e(t['schlagzeile']), unterzeile=e(t['unterzeile']),
            bild=e(t['bild']), bw=bw, bh=bh, bild_alt=e(t['bild_alt']), bildunterschrift=e(t['bildunterschrift']),
            initiale=e(t['spalten'][0][0]), spalte1=e(t['spalten'][0][1:]), spalte2=e(t['spalten'][1]))
        kopf = ''
    else:
        titel = ''
        kopf = KOPF.format(jahr=e(k['jahr']), zeitung=e(k['zeitung']), extra=stempel, kurztext=('<p class="bs-kurztext">' + e(k['kurztext']) + '</p>') if k.get('kurztext') else '')
    seite = VORLAGE.format(art='extra' if istExtra else 'kurs', titel=titel, kopf=kopf, kicker='Extra' if istExtra else 'Kurier',
        id=html.escape(k['id']), thema=html.escape(k['thema']), zeitraum=html.escape(k['zeitraum']),
        jahr=html.escape(k['jahr']), zeitung=html.escape(k['zeitung']), warn=WARN, helm=HELM, hinweis=hinweis)
    ziel = ROOT / k['pfad'] / 'index.html'
    ziel.parent.mkdir(parents=True, exist_ok=True)
    ziel.write_text(seite, encoding='utf-8')
    print('Baustelle:', ziel.relative_to(ROOT))
print('Leistendaten: js/kuriere.js (' + str(len(kuriere)) + ' Kuriere)')
