"""Bilder des Rundgangs und der Leistungen aus den Originalen erzeugen (python3 tools/bilder-optimieren.py).
Originale (1920×1080): docs/cinematic/higgsfield/<szene>.jpg und foto-<fläche>.jpg (seit 21.12.2026 mit Higgsfield erzeugt;
die früheren Canva-Fassungen bleiben in docs/cinematic/canva/). HOCH = waagrechte Lage des Hochformat-Zuschnitts (0 links … 1 rechts).
Ausgabe: assets/tour-media/<szene>.webp (quer 1920×1080) und <szene>-hoch.webp (960×864, Zuschnitt 10:9 aus der Bildmitte),
         assets/photos/<fläche>.jpg (build.py bettet sie ein bzw. schreibt sie für die Produktionsform als WebP).
Nach dem Austausch eines Originals dieses Werkzeug und danach build.py laufen lassen."""
import os, sys
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, 'docs/cinematic/higgsfield')
HOCH = {'abschluss': 1.0}   # Gebäude steht rechts im Bild
# Szene bzw. Zwischenbild → Original (abschluss = Strassenansicht, eingang-tuer = Zwischenbild «offene Tür»)
SCENES = {'aussen': 'aussen', 'garten': 'garten', 'eingang': 'eingang', 'eingang-tuer': 'eingang-tuer', 'treppenhaus': 'treppenhaus', 'wohnung': 'wohnung', 'bad': 'bad',
          'technik': 'technik', 'abschluss': 'foto-hero'}
# Bildfläche → Original (Szenenbilder werden mehrfach verwendet)
PHOTOS = {'hero': 'foto-hero', 'hauswartung': 'treppenhaus', 'sanitaer': 'foto-sanitaer', 'garten': 'garten', 'reinigung': 'wohnung', 'eingang': 'eingang',
          'luft': 'foto-luft', 'karriere': 'foto-karriere', 'renovation': 'foto-renovation', 'technik': 'technik', 'vorher': 'foto-vorher'}
tm, ph = os.path.join(HERE, 'assets/tour-media'), os.path.join(HERE, 'assets/photos')
total = 0
for k, src in SCENES.items():
    im = Image.open(os.path.join(SRC, src + '.jpg')).convert('RGB')
    assert im.size == (1920, 1080), (k, im.size)
    w, h = im.size
    cw = int(h * 10 / 9)
    x = round((w - cw) * HOCH.get(k, 0.5))
    for name, pic, q in ((k, im, 80), (k + '-hoch', im.crop((x, 0, x + cw, h)).resize((960, 864), Image.LANCZOS), 78)):
        for old in ('.jpg', '.jpeg', '.png'):
            if os.path.exists(os.path.join(tm, name + old)):
                os.remove(os.path.join(tm, name + old))
        out = os.path.join(tm, name + '.webp')
        pic.save(out, 'WEBP', quality=q, method=6)
        total += os.path.getsize(out)
for pid, src in PHOTOS.items():
    im = Image.open(os.path.join(SRC, src + '.jpg')).convert('RGB')
    im.save(os.path.join(ph, pid + '.jpg'), quality=84, optimize=True, progressive=True)
print('Rundgang: %d Bilder × 2 als WebP, zusammen %d KB · Bildflächen: %d' % (len(SCENES), total // 1024, len(PHOTOS)))
