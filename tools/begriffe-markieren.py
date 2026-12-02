"""Markiert in den fertigen Kurieren je Begriff das erste Vorkommen für das Begriffsbuch.
   python3 tools/begriffe-markieren.py   (bereits markierte Stellen bleiben unverändert)"""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
B = json.loads((ROOT / 'begriffe.json').read_text(encoding='utf-8'))
SEITEN = {'index.html': 'wiener-kongress', 'vormaerz/index.html': 'vormaerz'}
AUSSER = {'zeitstrahl', 'titel', 'quiz', 'abspann'}
for datei, kid in SEITEN.items():
    p = ROOT / datei
    t = p.read_text(encoding='utf-8')
    erledigt = set(re.findall(r'class="bg" data-b="([^"]+)"', t))
    secs = [(m.group(1), m.start()) for m in re.finditer(r'<section id="([^"]+)"', t)]
    for b in B:
        if b['id'] in erledigt:
            continue
        for i, (sid, s) in enumerate(secs):
            if sid in AUSSER:
                continue
            e = secs[i + 1][1] if i + 1 < len(secs) else len(t)
            teil = t[s:e]
            # nur Text außerhalb von Tags, nicht in <figcaption>/<h2>-Titeln mit Animationen
            pos, tiefe, treffer = 0, [], None
            for m in re.finditer(r'<[^>]+>|[^<]+', teil):
                tok = m.group(0)
                if tok.startswith('<'):
                    continue
                w = re.search(r'(?<![\wäöüÄÖÜß])' + re.escape(b['wort']) + r'(?![\wäöüß])', tok)
                if w:
                    treffer = s + m.start() + w.start(); break
            if treffer is not None:
                t = t[:treffer] + f'<span class="bg" data-b="{b["id"]}">{b["wort"]}</span>' + t[treffer + len(b['wort']):]
                erledigt.add(b['id'])
                secs = [(m.group(1), m.start()) for m in re.finditer(r'<section id="([^"]+)"', t)]
                print(datei, sid, b['wort'])
                break
    p.write_text(t, encoding='utf-8')
