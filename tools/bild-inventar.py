"""Bildinventar (python3 tools/bild-inventar.py) → docs/cinematic/BILDER.md
Listet jede öffentliche Bildfläche: heutige Quelle, Zieldatei für das Higgsfield-Bild, Einsatzorte auf der Website und Stand.
Exitcode 1, solange öffentliche Flächen noch alte Canva-Symbolbilder zeigen oder der Medienrundgang nicht vollständig ist
(ehrlicher Stand – die visuelle Produktion gilt erst als abgeschlossen, wenn hier nichts mehr offen ist)."""
import json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(HERE, 'rise.json'), encoding='utf-8'))
src = {f: open(os.path.join(HERE, 'src', f), encoding='utf-8').read() for f in ('p2.html', 'p3a.html', 'p3e.html')}
MAP = dict(re.findall(r"(\w+):'(\w+)'", re.search(r'var MAP=\{([^}]*)\}', src['p3a.html']).group(1)))
LIVE = {'drip': 'sanitaer', 'wind': 'garten', 'aerial': 'luft', 'renov': 'reinigung', 'stair': 'hauswartung'}   # lebendige Medien → Bildfläche
SVC = dict(re.findall(r"\n (\w+):\{nr:'\d+',area:'[^']*',name:'[^']*',illu:'(\w+)'", src['p3a.html']))
SX = re.findall(r"\['(\w+)','\w+','[^']*','[^']*','(\w+)'", src['p3e.html'])
P2 = re.findall(r'data-illu="(\w+)"', src['p2.html'])
slot_of = lambda illu: LIVE.get(illu) or MAP.get(illu)
use = {}
for k, i in SVC.items():
    use.setdefault(slot_of(i), []).append('Leistungsseite #' + k)
for k, i in SX:
    use.setdefault(slot_of(i), []).append('Leistungsbühne «%s»' % k)
for i in P2:
    use.setdefault(slot_of(i), []).append('Startseite/Seiten (data-illu «%s»)' % i)
rows, offen = [], 0
for s in d['assets']['photos']['slots']:
    orte = sorted(set(use.get(s['id'], [])))
    if s['id'] == 'karriere':
        orte.append('Karrierebanner')
    neu = os.path.join('assets/photos', s['id'] + '.jpg')
    da = os.path.exists(os.path.join(HERE, neu))
    alt = 'Canva-Symbolbild «%s» (eingebettet in src/p3a.html)' % s.get('interim') if s.get('interim') else '–'
    stand = 'ersetzt' if da and 'Higgsfield' in s.get('source', '') else ('nicht öffentlich verwendet' if not orte else 'OFFEN – altes Canva-Bild')
    offen += stand.startswith('OFFEN')
    rows.append('| %s | %s | `%s` | %s | %s |' % (s['id'], alt, neu, '<br>'.join(orte) or '–', stand))
m = d['tour']['media']
base = os.path.join(HERE, m['dir'])
have = lambda stem: any(os.path.exists(os.path.join(base, stem + e)) for e in ('.jpg', '.webp'))
mt = []
for sc in m['scenes']:
    ok = have(sc['key']) and have(sc['key'] + '-hoch')
    offen += not ok
    mt.append('| %s | 3D-Stationsbild (Rendering) | `%s/%s.jpg` + `-hoch.jpg` | Rundgang, Bereich «%s» | %s |' % (sc['key'], m['dir'], sc['key'], sc['nav'], 'ersetzt' if ok else 'OFFEN – Higgsfield-Bild fehlt'))
vid = []
for k, f in (('sanitaer', 'Wasserhahn-Video'), ('technik', 'Technikraum-Video')):
    ok = any(os.path.exists(os.path.join(HERE, 'assets/media', k + e)) for e in ('.mp4', '.webm'))
    offen += not ok
    vid.append('| %s | programmierte Animation | `assets/media/%s.mp4` | Leistungsseite, Leistungsbühne, Startseite | %s |' % (f, k, 'ersetzt' if ok else 'OFFEN – Higgsfield-Video fehlt'))
out = ['# Bildinventar – Stand der visuellen Produktion', '', 'Erzeugt von `tools/bild-inventar.py`. **Offen: %d**' % offen, '',
       '| Fläche | Heute | Zieldatei (Higgsfield) | Einsatzorte | Stand |', '|---|---|---|---|---|'] + rows + mt + vid
os.makedirs(os.path.join(HERE, 'docs/cinematic'), exist_ok=True)
open(os.path.join(HERE, 'docs/cinematic/BILDER.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('Bildinventar: %d Flächen, %d offen → docs/cinematic/BILDER.md' % (len(rows) + len(mt) + len(vid), offen))
sys.exit(1 if offen else 0)
