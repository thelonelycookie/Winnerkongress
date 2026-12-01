"""Fügt tools/map-snippet.svg in index.html ein (ersetzt <!--MAP--> oder eine vorhandene Karte)."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text()
svg = (root / 'tools' / 'map-snippet.svg').read_text()
if '<!--MAP-->' in html:
    html = html.replace('<!--MAP-->', svg)
else:
    html = re.sub(r'<svg class="map".*?</svg>', lambda m: svg, html, count=1, flags=re.S)
(root / 'index.html').write_text(html)
print('Karte eingefügt')
