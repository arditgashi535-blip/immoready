"""Bildinventar (python3 tools/bild-inventar.py) → docs/cinematic/BILDER.md
Listet jede öffentliche Bildfläche: heutige Quelle, Zieldatei, Einsatzorte auf der Website und Stand.
Exitcode 1, solange einer öffentlichen Bildfläche die Datei fehlt, im Quelltext noch eingebettete Altbilder stehen oder der Medienrundgang nicht vollständig ist
(ehrlicher Stand – die visuelle Produktion gilt erst als abgeschlossen, wenn hier nichts mehr offen ist)."""
import json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d = json.load(open(os.path.join(HERE, 'rise.json'), encoding='utf-8'))
src = {f: open(os.path.join(HERE, 'src', f), encoding='utf-8').read() for f in ('p2.html', 'p3a.html', 'p3e.html')}
MAP = dict(re.findall(r"(\w+):'(\w+)'", re.search(r'var MAP=\{([^}]*)\}', src['p3a.html']).group(1)))
LIVE = {'drip': 'sanitaer', 'wind': 'garten', 'aerial': 'luft', 'renov': 'renovation', 'stair': 'hauswartung', 'tech': 'technik', 'ba': 'reinigung'}   # lebendige Medien → Bildfläche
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
    alt = s.get('source', '–')
    if s['id'] == 'vorher':
        orte.append('Vorher-Nachher-Regler (Aufbereitung)')
    stand = 'neu (%s)' % s.get('sourceId', '') if da else ('eigenes Foto fehlt – Fläche nicht öffentlich' if s['status'] == 'fehlt' else 'OFFEN – Datei fehlt')
    offen += stand.startswith('OFFEN')
    rows.append('| %s | %s | `%s` | %s | %s |' % (s['id'], alt, neu, '<br>'.join(orte) or '–', stand))
m = d['tour']['media']
base = os.path.join(HERE, m['dir'])
have = lambda stem: any(os.path.exists(os.path.join(base, stem + e)) for e in ('.jpg', '.webp'))
mt = []
for sc in m['scenes']:
    ok = have(sc['key']) and have(sc['key'] + '-hoch')
    offen += not ok
    mt.append('| %s | Higgsfield (KI-generiert, 21.12.2026) | `%s/%s.webp` + `-hoch.webp` | Rundgang, Bereich «%s» | %s |' % (sc['key'], m['dir'], sc['key'], sc['nav'], 'neu (Higgsfield-KI)' if ok else 'OFFEN – Bild fehlt'))
vid = []
for k, f in (('sanitaer', 'Wasserhahn-Video'), ('technik', 'Technikraum-Video')):
    ok = any(os.path.exists(os.path.join(HERE, 'assets/media', k + e)) for e in ('.mp4', '.webm'))
    vid.append('| %s | programmierte Animation | `assets/media/%s.mp4` | Leistungsseite, Leistungsbühne, Startseite | %s |' % (f, k, 'vorhanden' if ok else 'nicht produziert (kein Video freigegeben) – programmierter Effekt'))
alt_b64 = len(re.findall(r'data:image/jpeg;base64', src['p3a.html']))
offen += alt_b64
out = ['# Bildinventar – Stand der visuellen Produktion', '', 'Erzeugt von `tools/bild-inventar.py`. **Offen: %d** · eingebettete Altbilder im Quelltext: %d · alle Bilder: Higgsfield-KI, 21.12.2026 (frühere Canva-Fassungen in docs/cinematic/canva/)' % (offen, alt_b64), '',
       '| Fläche | Quelle | Datei | Einsatzorte | Stand |', '|---|---|---|---|---|'] + rows + mt + vid
os.makedirs(os.path.join(HERE, 'docs/cinematic'), exist_ok=True)
open(os.path.join(HERE, 'docs/cinematic/BILDER.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('Bildinventar: %d Flächen, %d offen → docs/cinematic/BILDER.md' % (len(rows) + len(mt) + len(vid), offen))
sys.exit(1 if offen else 0)
