"""Zeichnet die Eisenbahnkarte 1835–1850 für den Vormärz-Kurier und fügt sie in vormaerz/index.html ein
(ersetzt <!--RAILMAP--> oder eine vorhandene <svg class="map map--rail">).
Grundlage: Umriss des Deutschen Bundes aus tools/map-snippet.svg; Strecken stark vereinfacht
(gerade Linien zwischen Städten), Eröffnung grob nach Jahrfünften gruppiert.
Start: python3 tools/build-railmap.py"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
snip = (root / 'tools' / 'map-snippet.svg').read_text()
d = {c: re.search(r'<path class="%s" d="([^"]+)"' % c, snip).group(1) for c in ('map-land', 'map-bund')}

# Lage der Städte in den Koordinaten der Bundeskarte (aus Länge/Breite angepasst)
C = {'Berlin': (525, 244), 'Potsdam': (510, 256), 'Leipzig': (476, 353), 'Dresden': (543, 376), 'Magdeburg': (445, 284),
     'Halle': (458, 342), 'Köthen': (459, 317), 'Nürnberg': (400, 526), 'Fürth': (392, 522), 'Bamberg': (393, 487),
     'Hof': (450, 447), 'Augsburg': (381, 624), 'München': (420, 643), 'Hamburg': (388, 161), 'Hannover': (363, 267),
     'Braunschweig': (397, 274), 'Köln': (207, 401), 'Aachen': (160, 417), 'Düsseldorf': (205, 376), 'Minden': (326, 276),
     'Dortmund': (245, 349), 'Stettin': (570, 158), 'Breslau': (704, 364), 'Frankfurt': (279, 471), 'Wiesbaden': (255, 475),
     'Mannheim': (257, 527), 'Heidelberg': (267, 535), 'Karlsruhe': (245, 570), 'Freiburg': (193, 661), 'Wien': (706, 631),
     'Brünn': (707, 541), 'Olmütz': (737, 503), 'Prag': (581, 463), 'Kassel': (338, 363), 'Gleiwitz': (800, 436),
     'Kiel': (403, 91), 'Altona': (386, 161), 'Bremen': (333, 206), 'Görlitz': (603, 365), 'Gießen': (290, 425)}

NETZ = {
    1835: [['Nürnberg', 'Fürth']],
    1840: [['Leipzig', 'Dresden'], ['Berlin', 'Potsdam'], ['Magdeburg', 'Köthen', 'Halle', 'Leipzig'], ['München', 'Augsburg'],
           ['Mannheim', 'Heidelberg'], ['Frankfurt', 'Wiesbaden'], ['Wien', 'Brünn']],
    1845: [['Berlin', 'Köthen'], ['Berlin', 'Stettin'], ['Köln', 'Aachen'], ['Heidelberg', 'Karlsruhe', 'Freiburg'],
           ['Magdeburg', 'Braunschweig', 'Hannover'], ['Brünn', 'Olmütz', 'Prag'], ['Altona', 'Kiel'], ['Nürnberg', 'Bamberg'],
           ['Breslau', 'Gleiwitz'], ['Frankfurt', 'Heidelberg']],
    1850: [['Berlin', 'Hamburg'], ['Köln', 'Düsseldorf', 'Dortmund', 'Minden', 'Hannover'], ['Hannover', 'Bremen'],
           ['Berlin', 'Görlitz', 'Breslau'], ['Dresden', 'Görlitz'], ['Gleiwitz', 'Olmütz'], ['Bamberg', 'Hof', 'Leipzig'],
           ['Nürnberg', 'Augsburg'], ['Frankfurt', 'Gießen', 'Kassel'], ['Hannover', 'Kassel']],
}
STAEDTE = ['Berlin', 'Hamburg', 'Köln', 'Leipzig', 'Dresden', 'Nürnberg', 'München', 'Frankfurt', 'Wien', 'Breslau', 'Prag', 'Hannover']

def pfad(stationen):
    return 'M' + ' L'.join('%d %d' % C[s] for s in stationen)

linien = []
for jahr, strecken in NETZ.items():
    for s in strecken:
        linien.append('<path class="rail rail--%d" d="%s" pathLength="1"/>' % (jahr, pfad(s)))
staedte = ''.join(
    '<g class="city%s" transform="translate(%d %d)"><circle r="%s"/><text x="9" y="5">%s</text></g>'
    % (' city--key' if n in ('Nürnberg', 'Fürth') else '', C[n][0], C[n][1], '4', n) for n in STAEDTE)

svg = ('<svg class="map map--rail" viewBox="60 40 800 680" role="img" aria-labelledby="railTitle">'
       '<title id="railTitle">Vereinfachte Karte: Wachstum des Eisenbahnnetzes im Deutschen Bund 1835 bis 1850</title>'
       '<rect class="map-sea" x="60" y="40" width="800" height="680"/>'
       '<path class="map-land" d="%s"/>' % d['map-land'] +
       '<path class="map-bund map-bund--blass" d="%s"/>' % d['map-bund'] +
       '<g class="rails">' + ''.join(linien) + '</g>'
       '<g class="map-cities">' + staedte + '</g></svg>')

datei = root / 'vormaerz' / 'index.html'
html = datei.read_text()
if '<!--RAILMAP-->' in html:
    html = html.replace('<!--RAILMAP-->', svg)
else:
    html = re.sub(r'<svg class="map map--rail".*?</svg>', lambda m: svg, html, count=1, flags=re.S)
datei.write_text(html)
print('Eisenbahnkarte eingefügt')
