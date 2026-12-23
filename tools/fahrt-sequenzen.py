#!/usr/bin/env python3
"""Bildfolgen für die Scrollfahrt (src/tour/tour-media.js) aus den Übergangsfilmen erzeugen.

Warum Bildfolgen statt <video>: Ein Video lässt sich auf Handys nicht verzögerungsfrei vor- und zurückfahren (Suchvorgänge,
Wiedergabestart, Tempostufen). Einzelbilder lassen sich für jede Scrollposition sofort zeichnen – vorwärts wie rückwärts.

Eingabe:  docs/cinematic/higgsfield/clips/<von>-<nach>.mp4  (Originale von Higgsfield, 720p, 24 Bilder/s, 5 s)
          docs/cinematic/higgsfield/<szene>.jpg             (Standbilder der Stationen, 1920×1080)
Ausgabe:  assets/tour-media/<von>-<nach>.m1.bin + .m2.bin  (Handy: 720×648, 100 Bilder – derselbe 10:9-Ausschnitt wie die
                                                            Hochformatbilder; er wandert von der Lage der Szene A zur Lage
                                                            der Szene B: rise.json → tour.media.hochX)
          assets/tour-media/<von>-<nach>.d1.bin + .d2.bin  (Desktop/Tablet: 1280×720, 150 Bilder)
          docs/scrollfahrt/raender.json                    (gemessene Passung Film ↔ Standbild je Rand)

Zwei Teile je Fassung: Teil 1 enthält jedes 4. Bild (zuerst jedes 8.) und das letzte – damit ist der Übergang schon lückenlos
fahrbar; Teil 2 die Bilder dazwischen. Die Seite lädt Teil 1 früh und Teil 2 erst, wenn die Fahrt in die Nähe kommt.

Anschluss an die Standbilder (damit beim Wechsel Standbild ↔ Film nichts springt): Die Filme zeigen das Standbild nicht
deckungsgleich – gemessen 1,2–2,8 % kleiner, rund 1 % nach links und 1,5–2 % nach oben versetzt, etwas dunkler und flauer.
Je Rand wird deshalb die Abbildung Standbild → Filmbild bestimmt (Massstab und Verschiebung über Phasenkorrelation, danach
verfeinert; Farbe über Mittelwert und Streuung je Kanal). Jedes Bild der Folge wird damit auf den Ausschnitt der Standbilder
gebracht (die Korrektur wandert vom Anfangs- zum Endwert) und farblich angeglichen; die ersten und letzten 5 % gehen weich in
das Standbild selbst über – das erste Bild der Folge IST das Standbild der Station A, das letzte das der Station B. In diesem
Randbereich wird die Kamerabewegung des Films verfolgt (Lage des Standbilds in jedem 3. Filmbild): Das Standbild wandert mit der
Kamera mit, statt still unter dem bewegten Film zu stehen – sonst entstünde bei Filmen, die sofort losfahren, ein Doppelbild.
Passt das erste Filmbild gar nicht zum Standbild (garten-eingang: der Film beginnt näher an der Tür), wird eine Anfahrt
gerechnet: Die Kamera fährt vom Ausschnitt des Standbilds in den Ausschnitt des Films (Zoom um einen festen Bildpunkt),
dabei blendet der Film ein (LEAD = Anteil des Übergangs).

Ablauf je Film: auf 60 Bilder/s umrechnen (bewegungskompensierte Zwischenbilder, ffmpeg minterpolate – langsam, rund 2 Minuten
je Film; das Zwischenergebnis wird unter --zwischen als <von>-<nach>.60.mp4 wiederverwendet), jedes 3. (Handy) bzw. 2. Bild
(Desktop) rechnen, als WebP kodieren und packen. Laubreiche Filme (Garten) werden stärker komprimiert, auf dem Desktop
notfalls mit 100 statt 150 Bildern (Obergrenze je Fassung, siehe FORMS).

Format eines Teils (Little Endian): 'IRSQ', Version (1 Byte) = 1, Teil (1 Byte: 1|2), Anzahl Bilder im Teil (u16), Breite (u16),
Höhe (u16), Anzahl Bilder des ganzen Films (u16); dann je Bild (Bildnummer u16, Länge u32); dann die WebP-Bilder.

Aufruf:  python3 tools/fahrt-sequenzen.py [--quelle ORDNER] [--ziel ORDNER] [--zwischen ORDNER] [--jobs N] [--roh] [von-nach ...]
         --roh: Prüfclips ohne Umrechnung und ohne Anschluss (alle Bilder, Originalgrösse) – für tests/fixtures/tour-media
"""
import argparse, glob, io, json, math, os, shutil, struct, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# try = (Schrittweite im 60-Bilder/s-Film, WebP-Qualität) in der Reihenfolge der Versuche, bis die Obergrenze max eingehalten ist:
# laubreiche Filme (Garten) werden stärker komprimiert, notfalls mit weniger Bildern (Desktop: 100 statt 150)
FORMS = {'m': dict(w=720, h=648, crop=True, max=2.8e6, attempts=((3, 40), (3, 34), (3, 29), (3, 25))),
         'd': dict(w=1280, h=720, crop=False, max=6.0e6, attempts=((2, 46), (2, 40), (2, 34), (3, 40), (3, 34), (3, 29)))}
SCENES = {'abschluss': 'foto-hero'}   # Szene → Original des Standbilds (sonst gleicher Name; wie tools/bilder-optimieren.py)
LEAD = 0.40     # Anteil des Übergangs für die Anfahrt, wenn das erste Filmbild nicht zum Standbild passt (NCC unter MATCH)
EDGE = 0.05     # Anteil je Rand, in dem das Filmbild weich in das Standbild übergeht
MATCH = 0.6     # ab dieser Übereinstimmung (normierte Korrelation nach der Ausrichtung) gilt ein Filmbild als «dasselbe Bild»


def level(i, n):
    """Stufe eines Bilds: 0 = jedes 8. und das letzte, 1 = jedes 4., 2 = jedes 2., 3 = der Rest (wie lvl() in tour-media.js)."""
    return 0 if (i % 8 == 0 or i == n - 1) else 1 if i % 8 == 4 else 2 if i % 4 == 2 else 3


def run(*a):
    subprocess.run(a, check=True)


def frames(src):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=nb_read_frames,r_frame_rate,width,height',
                        '-of', 'csv=p=0', src], capture_output=True, text=True, check=True).stdout.strip().split(',')
    w, h, rate, n = int(o[0]), int(o[1]), o[2], int(o[3])
    a, b = rate.split('/')
    return w, h, float(a) / float(b), n


def pack(datas, w, h, out):
    """datas = WebP-Bilder (bytes) in Bildreihenfolge; out = Pfad mit %d für den Teil. Gibt (Anzahl, Grösse Teil 1, Teil 2) zurück."""
    n, sizes = len(datas), []
    for part, lv in ((1, (0, 1)), (2, (2, 3))):
        order = sorted((i for i in range(n) if level(i, n) in lv), key=lambda i: (level(i, n), i))
        with open(out % part, 'wb') as f:
            f.write(b'IRSQ' + struct.pack('<BBHHHH', 1, part, len(order), w, h, n))
            for i in order:
                f.write(struct.pack('<HI', i, len(datas[i])))
            for i in order:
                f.write(datas[i])
        sizes.append(os.path.getsize(out % part))
    return n, sizes[0], sizes[1]


def ss(a, b, v):
    v = min(1.0, max(0.0, (v - a) / (b - a)))
    return v * v * (3 - 2 * v)


class Src:
    """Bild mit gespiegeltem Rand: achsparallele Ausschnitte (auch über den Bildrand hinaus) in hoher Qualität.
    Koordinaten in Anteilen des Bilds (0…1)."""

    def __init__(self, im, pad=0.06):
        import numpy as np
        from PIL import Image
        a = np.asarray(im)
        self.w, self.h = im.size
        self.px, self.py = int(self.w * pad), int(self.h * pad)
        pw = ((self.py, self.py), (self.px, self.px)) + (((0, 0),) if a.ndim == 3 else ())
        self.im = Image.fromarray(np.pad(a, pw, mode='reflect'))

    def cut(self, box, size, resample=None):
        from PIL import Image
        x0, y0, x1, y1 = box
        lim = lambda v, n, p: min(n + p - 0.01, max(-p + 0.01, v * n)) + p
        return self.im.resize(size, Image.LANCZOS if resample is None else resample,
                              box=(lim(x0, self.w, self.px), lim(y0, self.h, self.py), lim(x1, self.w, self.px), lim(y1, self.h, self.py)))


# Abbildung S = (s, tx, ty): Punkt p des Standbilds (Anteile, Bildmitte 0,5) liegt im Filmbild bei q = 0,5 + s·(p − 0,5) + t
def to_film(S, p):
    return (0.5 + S[0] * (p[0] - 0.5) + S[1], 0.5 + S[0] * (p[1] - 0.5) + S[2])


def to_still(S, q):
    return (0.5 + (q[0] - 0.5 - S[1]) / S[0], 0.5 + (q[1] - 0.5 - S[2]) / S[0])


def between(S1, S2, k):
    """Zwischen zwei Abbildungen: Massstab geometrisch, Verschiebung so, dass ein Bildpunkt fest bleibt (Zoom um diesen Punkt)."""
    s = math.exp(math.log(S1[0]) * (1 - k) + math.log(S2[0]) * k)
    m = (s - S1[0]) / (S2[0] - S1[0]) if abs(S2[0] - S1[0]) > 1e-6 else k
    return (s, S1[1] + (S2[1] - S1[1]) * m, S1[2] + (S2[2] - S1[2]) * m)


def register(still, frame, start=None):
    """Wo liegt das Standbild im Filmbild? Massstab und Verschiebung (ohne Drehung) und die Farbangleichung Film → Standbild.
    start = Abbildung eines benachbarten Filmbilds: Die grobe Suche entfällt, es wird nur verfeinert (Verfolgung der Kamerabewegung)."""
    import numpy as np
    from PIL import Image
    gs, cs = Src(still.convert('L'), 0.35), Src(still, 0.35)

    def view(src, S, size, res=Image.BILINEAR):
        a, b = to_still(S, (0, 0)), to_still(S, (1, 1))
        return np.asarray(src.cut((a[0], a[1], b[0], b[1]), size, res), dtype=np.float32)

    def mask(S, size):     # Bereich des Filmbilds, in dem das Standbild Inhalt hat
        w, h = size
        a, b = to_still(S, (0, 0)), to_still(S, (1, 1))
        x = a[0] + (b[0] - a[0]) * (np.arange(w) + 0.5) / w
        y = a[1] + (b[1] - a[1]) * (np.arange(h) + 0.5) / h
        return np.outer((y > 0.01) & (y < 0.99), (x > 0.01) & (x < 0.99))

    def ncc(a, b, m):
        a, b = a[m], b[m]
        a, b = a - a.mean(), b - b.mean()
        return float((a * b).sum() / math.sqrt(float((a * a).sum()) * float((b * b).sum()) + 1e-6))

    W, H = 480, 270
    g = np.asarray(frame.convert('L').resize((W, H), Image.LANCZOS), dtype=np.float32)
    wnd = np.outer(np.hanning(H), np.hanning(W)).astype(np.float32)
    G = np.fft.rfft2((g - g.mean()) * wnd)
    best = (0.0, tuple(start)) if start else None
    for s in (() if start else np.arange(0.80, 1.301, 0.01)):   # grob: je Massstab die Verschiebung über Phasenkorrelation
        a = view(gs, (s, 0, 0), (W, H))
        R = G * np.conj(np.fft.rfft2((a - a.mean()) * wnd))
        R /= np.abs(R) + 1e-6
        dy, dx = divmod(int(np.argmax(np.fft.irfft2(R, s=(H, W)))), W)
        S = (float(s), (dx - W if dx > W // 2 else dx) / W, (dy - H if dy > H // 2 else dy) / H)
        m = mask(S, (W, H))
        if m.mean() < 0.4:
            continue
        c = ncc(view(gs, S, (W, H)), g, m)
        if best is None or c > best[0]:
            best = (c, S)
    W, H = 960, 540                                       # fein: abwechselnd Massstab und Verschiebung verbessern
    g = np.asarray(frame.convert('L').resize((W, H), Image.LANCZOS), dtype=np.float32)
    score = lambda S: ncc(view(gs, S, (W, H)), g, mask(S, (W, H)))
    S, c = list(best[1]), score(best[1])
    for ds, px in ((0.004, 2.0), (0.002, 1.0), (0.001, 0.5), (0.0005, 0.25)):
        for _ in range(12):
            moved = False
            for k, d in ((0, ds), (1, px / W), (2, px / H)):
                for sg in (1, -1):
                    T = list(S)
                    T[k] += sg * d
                    ct = score(T)
                    if ct > c + 1e-6:
                        S, c, moved = T, ct, True
                        break
            if not moved:
                break
    S = tuple(S)
    W, H = 480, 270                                       # Farbe: je Kanal Mittelwert und Streuung im gemeinsamen Bereich
    a, b, m = view(cs, S, (W, H)), np.asarray(frame.resize((W, H), Image.LANCZOS), dtype=np.float32), mask(S, (W, H))
    ma, mb, sa, sb = a[m].mean(0), b[m].mean(0), a[m].std(0), b[m].std(0)
    gain = np.clip(sa / np.maximum(sb, 1e-3), 0.92, 1.12)
    return dict(ncc=c, S=S, gain=[float(v) for v in gain], off=[float(v) for v in (ma - gain * mb)],
                still=[round(float(v), 1) for v in ma], film=[round(float(v), 1) for v in mb], kontrast=[round(float(sa.mean()), 1), round(float(sb.mean()), 1)])


def still_of(k):
    from PIL import Image
    for p in (os.path.join(HERE, 'docs/cinematic/higgsfield', SCENES.get(k, k) + '.jpg'), os.path.join(HERE, 'assets/tour-media', k + '.webp')):
        if os.path.exists(p):
            return Image.open(p).convert('RGB')
    sys.exit('Standbild der Szene fehlt: docs/cinematic/higgsfield/%s.jpg' % SCENES.get(k, k))


def roh_build(src, key, ziel):
    """Prüfclips: alle Bilder in Originalgrösse, ohne Anschluss an Standbilder."""
    w0, h0, fps, n0 = frames(src)
    tmp = tempfile.mkdtemp(prefix='irsq-')
    try:
        run('ffmpeg', '-v', 'error', '-y', '-i', src, '-vsync', '0', '-c:v', 'libwebp', '-quality', '50', '-compression_level', '6', os.path.join(tmp, '%04d.webp'))
        datas = [open(p, 'rb').read() for p in sorted(glob.glob(os.path.join(tmp, '*.webp')))]
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    out = []
    for form in FORMS:
        n, s1, s2 = pack(datas, w0, h0, os.path.join(ziel, key + '.' + form + '%d.bin'))
        out.append('%s %d Bilder %.2f + %.2f MB' % (form, n, s1 / 1e6, s2 / 1e6))
    return key, ' · '.join(out), None


def build(job):
    src, key, ziel, zwischen, roh, hx = job
    if roh:
        return roh_build(src, key, ziel)
    import numpy as np
    from PIL import Image, ImageFilter
    w0, h0, fps, n0 = frames(src)
    use = src
    if fps < 50:
        use = os.path.join(zwischen, key + '.60.mp4')
        if not os.path.exists(use):
            print('  %s: Zwischenbilder rechnen (60 Bilder/s) …' % key, flush=True)
            run('ffmpeg', '-v', 'error', '-y', '-i', src, '-an', '-vf', 'minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', use)
        w0, h0, fps, n0 = frames(use)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', use, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    n0 = len(raw) // (w0 * h0 * 3)
    fr = np.frombuffer(raw, dtype=np.uint8, count=n0 * w0 * h0 * 3).reshape(n0, h0, w0, 3)
    ka, kb = key.split('-')[0], key.split('-')[-1]
    sa, sb = still_of(ka), still_of(kb)
    ra, rb = register(sa, Image.fromarray(fr[0])), register(sb, Image.fromarray(fr[n0 - 1]))
    lead = LEAD if ra['ncc'] < MATCH else 0          # erstes Filmbild ist ein anderes Bild als das Standbild: Anfahrt rechnen
    if rb['ncc'] < MATCH:
        sys.exit('%s: das letzte Filmbild passt nicht zum Standbild der Szene %s (NCC %.2f) – Film prüfen' % (key, kb, rb['ncc']))
    SA, SB, A, B = ra['S'], rb['S'], Src(sa, 0.35), Src(sb, 0.35)

    # Kamerabewegung an den Rändern verfolgen: Wo liegt das Standbild in den ersten bzw. letzten Filmbildern? Damit wandert das
    # Standbild im weichen Übergang mit der Kamera mit – sonst stünde es still, während der Film sich schon bewegt (Doppelbild,
    # z. B. bad-technik: die Kamera schwenkt in den ersten 0,2 s um 7 % der Bildbreite).
    def track(still, first, idx):
        tr, prev, good = [(idx[0], first['S'])], first['S'], abs(idx[0] - idx[-1])
        for j in idx[1:]:
            r = register(still, Image.fromarray(fr[j]), start=prev)
            if r['ncc'] < max(MATCH, 0.8 * first['ncc']):          # verloren (z. B. grosse Verdeckung): noch einmal mit grober Suche
                r2 = register(still, Image.fromarray(fr[j]))
                r = r2 if r2['ncc'] > r['ncc'] else r
            if r['ncc'] < max(MATCH, 0.8 * first['ncc']):          # passt nicht mehr: Der Übergang zum Standbild endet vorher
                good = abs(idx[0] - tr[-1][0])
                break
            tr.append((j, r['S']))
            prev = r['S']
        return sorted(tr), good / (n0 - 1)

    def s_at(tr, j):                                   # Abbildung am (gebrochenen) Filmbild j: linear zwischen den verfolgten Bildern
        if j <= tr[0][0]:
            return tr[0][1]
        for (j0, S0), (j1, S1) in zip(tr, tr[1:]):
            if j <= j1:
                k = (j - j0) / (j1 - j0)
                return tuple(S0[c] + (S1[c] - S0[c]) * k for c in range(3))
        return tr[-1][1]

    ne = int(math.ceil(EDGE * (n0 - 1) / 3)) * 3
    trA, ea = track(sa, ra, list(range(0, ne + 1, 3))) if not lead else ([(0, SA)], EDGE)
    trB, eb = track(sb, rb, list(range(n0 - 1, n0 - 2 - ne, -3)))
    ea, eb = min(EDGE, ea), min(EDGE, eb)
    # Schärfe: Die Filmbilder sind weicher als die Standbilder. Wie weich? Unschärfe (in Pixeln bei 1280 Breite), mit der das Standbild
    # B dem letzten Filmbild gleicht – damit werden die Standbild-Anteile im Übergang angeglichen (kein Schärfesprung, kleinere Dateien)
    hf = lambda im: float(np.abs(np.asarray(im, dtype=np.float32) - np.asarray(im.filter(ImageFilter.GaussianBlur(2)), dtype=np.float32)).mean())
    pa, pb = to_still(SB, (0, 0)), to_still(SB, (1, 1))
    cutb, hff = B.cut((pa[0], pa[1], pb[0], pb[1]), (w0, h0)).convert('L'), hf(Image.fromarray(fr[n0 - 1]).convert('L'))
    soft = min((abs(hf(cutb.filter(ImageFilter.GaussianBlur(r))) - hff), r) for r in (0.0, 0.3, 0.5, 0.7, 0.85, 1.0, 1.15, 1.3, 1.5))[1]
    ga, oa = (rb['gain'], rb['off']) if lead else (ra['gain'], ra['off'])
    lin = lambda u, v, k: u + (v - u) * k
    al = 1 / (2 * lead - lead * lead) if lead else 0

    def make(t, w, h, crop):
        """Ein Bild der Folge an der Stelle t (0…1) als PIL-Bild; dazu: liegt es direkt am Rand (höhere Kodierqualität)?"""
        if lead:                                      # Anfahrt: Kamera vom Ausschnitt des Standbilds in den des Films, Film läuft langsam an
            k = ss(0, 1, t / lead)
            S, ft = between(SA, SB, k), (al * t * t if t <= lead else al * lead * lead + 2 * al * lead * (t - lead))
            wa = 1 - ss(0.5, 0.92, k)
        else:                                         # Korrektur wandert vom Anfangs- zum Endwert, Film läuft gleichmässig
            S, ft, wa, k = between(SA, SB, t), t, (1 - ss(0, ea, t) if ea > 0 else float(t <= 0)), 0
        wb = ss(1 - eb, 1, t) if eb > 0 else float(t >= 1)
        jf = min(1.0, max(0.0, ft)) * (n0 - 1)
        SAj, SBj = (SA if lead else s_at(trA, jf)), s_at(trB, jf)   # Lage der Standbilder im aktuellen Filmbild (Kamerabewegung)

        def inside(p0, p1, wt):                       # Gewicht des Standbilds: nur wo es Inhalt hat (am Rand weich, bei vollem Gewicht bis an den Rand)
            vx = p0[0] + (p1[0] - p0[0]) * (np.arange(w, dtype=np.float32) + 0.5) / w
            vy = p0[1] + (p1[1] - p0[1]) * (np.arange(h, dtype=np.float32) + 0.5) / h
            e = lambda v: np.clip(np.minimum(v, 1 - v) / 0.03 + wt, 0, 1)
            return (np.outer(e(vy), e(vx)) * wt).astype(np.float32)[:, :, None]
        x0 = 0.375 * lin(hx[0], hx[1], ss(0, 1, t)) if crop else 0.0   # Ausschnitt 10:9 (62,5 % der Breite); die Lage wandert weich von A nach B
        x1 = x0 + (0.625 if crop else 1.0)
        qa, qb = to_film(S, (x0, 0)), to_film(S, (x1, 1))       # Fenster des Ausgabebilds im Filmbild
        gk = [lin(ga[c], rb['gain'][c], t) for c in range(3)]
        ok = [lin(oa[c], rb['off'][c], t) for c in range(3)]
        out, rs = None, soft * w / (w0 * (0.625 if crop else 1.0))      # Unschärfe in Pixeln des Ausgabebilds
        blur = lambda im, r: im.filter(ImageFilter.GaussianBlur(r)) if r > 0.05 else im
        if wa < 1 and wb < 1:
            j = int(round(min(1.0, max(0.0, ft)) * (n0 - 1)))
            fs = Src(Image.fromarray(fr[j]), 0.35)
            out = np.asarray(fs.cut((qa[0], qa[1], qb[0], qb[1]), (w, h)), dtype=np.float32) * np.array(gk, dtype=np.float32) + np.array(ok, dtype=np.float32)
        ra_ = rs * (1.5 * ss(0, 0.2, t / lead) if lead else 1 - wa)   # Standbild A: scharf am Rand, in der Bewegung so weich wie der Film (Anfahrt: etwas weicher)
        if wa > 0:
            pa, pb = to_still(SAj, qa), to_still(SAj, qb)
            a = np.asarray(blur(A.cut((pa[0], pa[1], pb[0], pb[1]), (w, h)), ra_), dtype=np.float32)
            if out is None:
                out = a
            else:
                f = 1 - inside(pa, pb, wa)
                if lead:                              # Film nur dort, wo er Bildinhalt hat: weicher Rand (6 %) ausserhalb seines Bilds
                    qx = qa[0] + (qb[0] - qa[0]) * (np.arange(w, dtype=np.float32) + 0.5) / w
                    qy = qa[1] + (qb[1] - qa[1]) * (np.arange(h, dtype=np.float32) + 0.5) / h
                    e = lambda v: np.clip(np.minimum(v, 1 - v) / 0.06 + 1, 0, 1)
                    f = (np.outer(e(qy), e(qx)) * (1 - wa)).astype(np.float32)[:, :, None]
                out = out * f + a * (1 - f)
        elif lead and t < 1 and (min(qa) < 0 or max(qb) > 1):  # Rest der Anfahrt: wo der Film noch keinen Inhalt hat, bleibt das Standbild
            pa, pb = to_still(SA, qa), to_still(SA, qb)
            a = np.asarray(blur(A.cut((pa[0], pa[1], pb[0], pb[1]), (w, h)), ra_), dtype=np.float32)
            qx = qa[0] + (qb[0] - qa[0]) * (np.arange(w, dtype=np.float32) + 0.5) / w
            qy = qa[1] + (qb[1] - qa[1]) * (np.arange(h, dtype=np.float32) + 0.5) / h
            e = lambda v: np.clip(np.minimum(v, 1 - v) / 0.06 + 1, 0, 1)
            f = np.outer(e(qy), e(qx)).astype(np.float32)[:, :, None]
            out = out * f + a * (1 - f)
        if wb > 0:
            pa, pb = to_still(SBj, qa), to_still(SBj, qb)
            b = np.asarray(blur(B.cut((pa[0], pa[1], pb[0], pb[1]), (w, h)), rs * (1 - wb)), dtype=np.float32)
            if out is None:
                out = b
            else:
                g = inside(pa, pb, wb)
                out = out * (1 - g) + b * g
        return Image.fromarray(np.clip(out + 0.5, 0, 255).astype(np.uint8)), t < 0.025 or t > 0.975

    res = []
    for form, o in FORMS.items():
        w, h, pics, step0 = o['w'], o['h'], None, 0
        for step, q in o['attempts']:
            if step != step0:
                n = len(set(range(0, n0, step)) | {n0 - 1})
                pics, step0 = [make(i / (n - 1), w, h, o['crop']) for i in range(n)], step
            def enc(p):                               # die Bilder direkt am Rand (Standbild) in höherer Qualität: kein Qualitätssprung zum Standbild
                buf = io.BytesIO()
                p[0].save(buf, 'WEBP', quality=min(82, q + 32) if p[1] else q, method=6)
                return buf.getvalue()
            last = (step, q) == o['attempts'][-1]
            if not last:                              # Grösse an jedem 5. Bild schätzen: passt der Versuch nicht, gleich zum nächsten
                probe = [len(enc(p)) for p in pics[2::5]]
                if sum(probe) * len(pics) / len(probe) > o['max'] * 0.97:
                    continue
            datas = [enc(p) for p in pics]
            if last or sum(len(d) for d in datas) + 28 + 12 * len(datas) <= o['max']:
                break
        n, s1, s2 = pack(datas, w, h, os.path.join(ziel, key + '.' + form + '%d.bin'))
        res.append('%s %d Bilder %.2f + %.2f MB (q%d)' % (form, n, s1 / 1e6, s2 / 1e6, q))
    info = {}
    for nm, r in (('anfang', ra), ('ende', rb)):
        info[nm] = dict(uebereinstimmung=round(r['ncc'], 3), massstab=round(r['S'][0], 4), versatzXProzent=round(r['S'][1] * 100, 2), versatzYProzent=round(r['S'][2] * 100, 2),
                        mittelStandbild=r['still'], mittelFilm=r['film'], kontrastStandbildFilm=r['kontrast'])
    mv = lambda tr: round(100 * max(math.hypot(S[1] - tr[0][1][1], S[2] - tr[0][1][2]) for _, S in tr) if tr is trA else
                          100 * max(math.hypot(S[1] - tr[-1][1][1], S[2] - tr[-1][1][2]) for _, S in tr), 2)
    info['anfang']['kamerawegImRandProzent'], info['ende']['kamerawegImRandProzent'] = mv(trA), mv(trB)
    info['anfang']['randAnteil'], info['ende']['randAnteil'] = round(ea, 4), round(eb, 4)
    info['anfahrtAnteil'] = lead
    info['unschaerfeFilmPixel'] = soft
    return key, ' · '.join(res) + (' · Anfahrt %d %%' % round(lead * 100) if lead else ''), info


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--quelle', default=os.path.join(HERE, 'docs/cinematic/higgsfield/clips'))
    ap.add_argument('--ziel', default=os.path.join(HERE, 'assets/tour-media'))
    ap.add_argument('--zwischen', default=os.path.join(tempfile.gettempdir(), 'ir-fahrt-60'))
    ap.add_argument('--jobs', type=int, default=max(1, min(4, os.cpu_count() or 1)))
    ap.add_argument('--roh', action='store_true')
    ap.add_argument('paare', nargs='*')
    a = ap.parse_args()
    os.makedirs(a.zwischen, exist_ok=True)
    hx = json.load(open(os.path.join(HERE, 'rise.json'), encoding='utf-8'))['tour']['media'].get('hochX', {})
    srcs = sorted(glob.glob(os.path.join(a.quelle, '*.mp4')) + glob.glob(os.path.join(a.quelle, '*.webm')))
    if not srcs:
        sys.exit('Keine Filme in ' + a.quelle)
    jobs = []
    for s in srcs:
        key = os.path.splitext(os.path.basename(s))[0]
        if a.paare and key not in a.paare:
            continue
        ab = key.split('-')
        jobs.append((s, key, a.ziel, a.zwischen, a.roh, (hx.get(ab[0], 0.5), hx.get(ab[-1], 0.5))))
    from concurrent.futures import ProcessPoolExecutor
    rep_path = os.path.join(HERE, 'docs/scrollfahrt/raender.json')
    rep = json.load(open(rep_path, encoding='utf-8')) if os.path.exists(rep_path) else {}
    with ProcessPoolExecutor(max_workers=max(1, min(a.jobs, len(jobs)))) as ex:
        for key, line, info in ex.map(build, jobs):
            print('%-22s %s' % (key, line), flush=True)
            if info:
                rep[key] = info
    if not a.roh and rep:
        rep['_hinweis'] = ('Passung Übergangsfilm ↔ Standbild je Rand, gemessen von tools/fahrt-sequenzen.py: Massstab und Versatz des Standbilds im Filmbild '
                           '(in Prozent der Bildbreite bzw. -höhe), mittlere Helligkeit je Farbkanal und Kontrast. Die Bildfolgen sind damit korrigiert; '
                           'anfahrtAnteil > 0 = das erste Filmbild ist ein anderes Bild als das Standbild, der Übergang beginnt mit einer gerechneten Anfahrt.')
        os.makedirs(os.path.dirname(rep_path), exist_ok=True)
        json.dump(rep, open(rep_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)


if __name__ == '__main__':
    main()
