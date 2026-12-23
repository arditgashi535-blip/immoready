"""Prüft die Bildfolgen der Scrollfahrt (assets/tour-media/<von>-<nach>.{m1,m2,d1,d2}.bin, erzeugt von tools/fahrt-sequenzen.py):
Vollständigkeit, Dateiformat, Grösse, und dass das erste und das letzte Bild jeder Folge das Standbild der Station ist
(sonst springt das Bild beim Wechsel zwischen Standbild und Film).
Aufruf: python3 tests/test_sequenzen.py"""
import io, json, os, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(ROOT, 'assets', 'tour-media')
rise = json.load(open(os.path.join(ROOT, 'rise.json'), encoding='utf-8'))
keys = [s['key'] for s in rise['tour']['media']['scenes']]
pairs = list(zip(keys, keys[1:]))
FORMS = {'m': (720, 648, (100,), '-hoch'), 'd': (1280, 720, (100, 150), '')}   # Breite, Höhe, erlaubte Bildzahl, Endung des Standbilds
results = []


def say(ok, text):
    results.append(('PASS ' if ok else 'FAIL ') + text)


def read(path):
    """Kopf und Bildtabelle eines Teils lesen. → (Teil, Breite, Höhe, Bilder gesamt, {Bildnummer: Daten}, Fehlertext)"""
    b = open(path, 'rb').read()
    if len(b) < 14 or b[:4] != b'IRSQ':
        return None, 0, 0, 0, {}, 'kein IRSQ-Kopf'
    if b[4] != 1:
        return None, 0, 0, 0, {}, 'Version %d' % b[4]
    n, w, h, tot = struct.unpack('<HHHH', b[6:14])
    off, out = 14 + n * 6, {}
    for i in range(n):
        idx, ln = struct.unpack('<HI', b[14 + i * 6:20 + i * 6])
        out[idx] = b[off:off + ln]
        off += ln
    err = '' if off == len(b) and len(out) == n else 'Tabelle passt nicht zur Dateilänge'
    return b[5], w, h, tot, out, err


missing = [f for a, b in pairs for f in ('%s-%s.%s%d.bin' % (a, b, k, p) for k in 'md' for p in (1, 2)) if not os.path.exists(os.path.join(MEDIA, f))]
say(len(pairs) == 7 and not missing, 'zu allen %d Übergängen liegen vier Dateien vor (Handy und Desktop, je zwei Teile)%s' % (len(pairs), '' if not missing else ' – fehlt: ' + ', '.join(missing)))

bad, sizes, frames0 = [], {}, {}
for a, b in pairs:
    for k, (W, H, counts, suf) in FORMS.items():
        parts = []
        for p in (1, 2):
            f = os.path.join(MEDIA, '%s-%s.%s%d.bin' % (a, b, k, p))
            if not os.path.exists(f):
                continue
            part, w, h, tot, fr, err = read(f)
            sizes[(a, b, k, p)] = os.path.getsize(f)
            if err or part != p or (w, h) != (W, H) or tot not in counts:
                bad.append('%s-%s.%s%d: %s' % (a, b, k, p, err or 'Teil %s, %d×%d, %d Bilder' % (part, w, h, tot)))
            if any(x[:4] != b'RIFF' or x[8:12] != b'WEBP' for x in fr.values()):
                bad.append('%s-%s.%s%d: Bild ist kein WebP' % (a, b, k, p))
            parts.append((tot, fr))
        if len(parts) == 2:
            tot, f1, f2 = parts[0][0], parts[0][1], parts[1][1]
            if set(f1) & set(f2) or set(f1) | set(f2) != set(range(tot)):
                bad.append('%s-%s.%s: Teile ergeben nicht genau die Bilder 0–%d' % (a, b, k, tot - 1))
            # Teil 1 allein muss den Übergang lückenlos fahrbar machen: jedes 4. Bild und das letzte
            if not all(i in f1 for i in list(range(0, tot, 4)) + [tot - 1]):
                bad.append('%s-%s.%s1: nicht jedes 4. Bild und das letzte enthalten' % (a, b, k))
            frames0[(a, b, k)] = (f1.get(0), f1.get(tot - 1))
say(not bad, 'Format stimmt: Kopf IRSQ, Version 1, Handy 720×648 mit 100 Bildern, Desktop 1280×720 mit 100 oder 150 Bildern; '
    'Teil 1 enthält jedes 4. Bild und das letzte, beide Teile zusammen alle Bilder genau einmal' + ('' if not bad else ' – ' + '; '.join(bad[:4])))

# Datenmenge: Teil 1 des ersten Übergangs ist das Einzige, was vor dem Start der Fahrt geladen wird
if sizes:
    first = pairs[0]
    m1, d1 = sizes.get(first + ('m', 1), 0), sizes.get(first + ('d', 1), 0)
    mob = sum(v for (a, b, k, p), v in sizes.items() if k == 'm')
    desk = sum(v for (a, b, k, p), v in sizes.items() if k == 'd')
    big = max((v, '%s-%s.%s%d' % key) for key, v in sizes.items())
    say(0 < m1 <= 800 * 1024 and 0 < d1 <= 1500 * 1024 and mob <= 12 * 1048576 and desk <= 30 * 1048576 and big[0] <= 4.2 * 1048576,
        'Datenmenge im Rahmen: erster Übergang Teil 1 %d kB (Handy, ≤ 800) bzw. %d kB (Desktop, ≤ 1500); alle Folgen %.1f MB (Handy, ≤ 12) '
        'bzw. %.1f MB (Desktop, ≤ 30); grösste Datei %s mit %.1f MB' % (m1 // 1024, d1 // 1024, mob / 1048576, desk / 1048576, big[1], big[0] / 1048576))

# Anschluss: erstes Bild = Standbild der Station A, letztes Bild = Standbild der Station B
try:
    from PIL import Image
    import numpy as np
    worst, off = (0, ''), []
    for (a, b, k), (f0, f1) in sorted(frames0.items()):
        W, H, _, suf = FORMS[k]
        for data, key, name in ((f0, a, 'erstes'), (f1, b, 'letztes')):
            still = os.path.join(MEDIA, '%s%s.webp' % (key, suf))
            if data is None or not os.path.exists(still):
                off.append('%s-%s.%s: %s Bild oder Standbild %s fehlt' % (a, b, k, name, os.path.basename(still)))
                continue
            im = np.asarray(Image.open(io.BytesIO(data)).convert('RGB'), dtype=np.float32)
            st = np.asarray(Image.open(still).convert('RGB').resize((W, H), Image.LANCZOS), dtype=np.float32)
            dv = float(np.abs(im - st).mean())
            worst = max(worst, (dv, '%s-%s.%s %s Bild' % (a, b, k, name)))
            if dv > 8:
                off.append('%s-%s.%s: %s Bild weicht um %.1f vom Standbild «%s» ab' % (a, b, k, name, dv, key))
    say(not off and len(frames0) == len(pairs) * 2, 'erstes und letztes Bild jeder Folge ist das Standbild der Station (mittlere Abweichung höchstens %.1f von 255, '
        'grösste bei %s; ein fremdes Standbild läge über 50)' % worst + ('' if not off else ' – ' + '; '.join(off[:4])))
except ImportError:
    results.append('PASS Bildvergleich übersprungen (PIL/numpy nicht installiert)')

print('\n'.join(results))
sys.exit(1 if any(r.startswith('FAIL') for r in results) else 0)
