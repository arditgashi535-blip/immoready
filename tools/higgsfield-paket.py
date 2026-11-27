"""Erzeugt das Produktionspaket für Higgsfield (python3 tools/higgsfield-paket.py) → docs/higgsfield-paket/
Referenzbilder (JPG aus den Stationsbildern der 3D-Szene) und AUFTRAEGE.md: je Auftrag Modell, Einstellungen, Referenzen,
englischer Prompt, Zieldatei im Projekt. Die Zieldateien aktivieren den Medienrundgang bzw. die Videos automatisch (build.py).
Nichts wird generiert oder hochgeladen."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'docs/higgsfield-paket')
REF = {'ref-aussen': 'station-01-aussen', 'ref-garten': 'station-02-garten', 'ref-eingang': 'station-03-eingang', 'ref-wohnung': 'station-04-wohnung',
       'ref-bad': 'station-05-bad', 'ref-waschtisch': 'station-05-bad-waschtisch', 'ref-gesamt': 'station-06-zurueck'}
NEG = 'No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.'
STYLE = ('Photorealistic architectural photography of a contemporary Swiss apartment building: fine white mineral render, anthracite aluminium window frames, '
         'real glass reflections, aluminium sills, external venetian blinds, concrete balcony slabs with slim steel railings, natural planting, soft late-morning daylight, '
         'neutral natural colour grading, full-frame camera, 35 mm lens, vertical lines kept vertical.')
IMG = 'gpt_image_2_6 · quality high · resolution 2k · output jpeg'
VID = 'seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9'
J = []  # (nr, titel, modell, referenzen, format, prompt, zieldateien)


def img(nr, titel, refs, fmt, prompt, ziel):
    J.append((nr, titel, IMG, refs, fmt, prompt + ' ' + NEG, ziel))


def vid(nr, titel, refs, dauer, prompt, ziel):
    J.append((nr, titel, VID + ' · duration %d s' % dauer, refs, '16:9 · %d s' % dauer, prompt + ' ' + NEG, ziel))


img('01', 'R0 Aussenansicht (Stilreferenz für alles)', 'ref-aussen.jpg', '16:10 quer',
    'Re-render this exact building as a real photograph. Keep geometry, number of floors, window axes, balconies, flat green roof edge, entrance canopy, garden paths and camera position exactly as in the reference. ' + STYLE,
    'assets/tour-media/aussen.jpg')
img('02', 'Aussenansicht hoch', 'R0 (Ergebnis 01)', '10:9 hoch', 'Same building and light as the reference photo, reframed for a portrait crop centred on the entrance facade. ' + STYLE, 'assets/tour-media/aussen-hoch.jpg')
for nr, key, ref, txt in (
        ('03', 'garten', 'ref-garten.jpg + R0', 'Garden path in front of the same building: lawn with mowing strip, beech hedges, perennial beds with steel edging, concrete slab path, path lights. Keep layout and camera of the reference.'),
        ('05', 'eingang', 'ref-eingang.jpg + R0', 'Entrance of the same building: glass door with anthracite aluminium frame and long pull handle, canopy, mailbox unit without names, doormat, clean slab paving. Keep layout and camera of the reference.'),
        ('07', 'treppenhaus', 'ref-eingang.jpg + R0', 'Interior stairwell of the same building: light grey stone stairs, white plaster, oak handrail on flat-steel balusters, tall window with daylight, lift door in brushed steel. Calm, clean, well kept.'),
        ('09', 'wohnung', 'ref-wohnung.jpg + R0', 'Living room with open kitchen in the same building: oak parquet, white walls, matte white kitchen fronts, window with daylight, tidy and unfurnished except a dining table. Keep layout and camera of the reference.'),
        ('11', 'bad', 'ref-bad.jpg + R0', 'Bathroom in the same building: white wall tiles 60x30, anthracite floor tiles, wall-hung WC on a pre-wall, washbasin on a wall-hung vanity in sand colour, chrome mixer, mirror cabinet. Keep layout and camera of the reference.'),
        ('13', 'technik', 'R0 (nur Stil)', 'Technical room in the basement of the same building: modern air-to-water heat pump indoor unit, buffer storage tank, two circulation pumps, insulated pipes with aluminium cladding, distribution manifold, pressure gauges with unreadable dials, expansion vessel, clean painted concrete floor, neutral ceiling light. Realistic Swiss building services installation.')):
    img(nr, 'Szene ' + key + ' quer', ref, '16:10 quer', txt + ' Photorealistic interior/exterior photograph, same visual world as the reference photo R0.', 'assets/tour-media/%s.jpg' % key)
    img('%02d' % (int(nr) + 1), 'Szene ' + key + ' hoch', 'Ergebnis ' + nr, '10:9 hoch', 'Same scene, same light, reframed for a portrait crop, main subject centred.', 'assets/tour-media/%s-hoch.jpg' % key)
T = [('aussen', 'garten', 'Slow gimbal move descending from the overview towards the garden path.'), ('aussen', 'eingang', 'Slow cinematic gimbal move from the overview along the garden path to the entrance door.'),
     ('garten', 'eingang', 'Walk along the garden path to the entrance, steady gimbal.'), ('eingang', 'treppenhaus', 'The glass door opens and the camera glides into the stairwell.'),
     ('treppenhaus', 'wohnung', 'The camera moves up a few steps and through an apartment door into the living room.'), ('wohnung', 'bad', 'The camera moves through the hallway into the bathroom.'),
     ('treppenhaus', 'technik', 'The camera moves down the stairs through a grey steel door into the technical room.')]
for n, (a, b, txt) in enumerate(T):
    vid('%02d' % (15 + n), 'Übergang %s → %s' % (a, b), 'start_image = Szene %s, end_image = Szene %s, image_references = R0' % (a, b), 5,
        txt + ' Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light.', 'assets/tour-media/%s-%s.mp4' % (a, b))
img('22', 'Waschtisch-Armatur (Startbild Tropfen)', 'ref-waschtisch.jpg + Szene bad', '4:3', 'Macro photograph of the brushed chrome single-lever basin mixer in this bathroom, white basin below, soft daylight, shallow depth of field, completely dry aerator.', 'assets/media/sanitaer-repariert.jpg')
vid('23', 'Tropfender Wasserhahn (Schleife)', 'start_image = end_image = Ergebnis 22', 6,
    'A single water droplet slowly forms at the aerator of the chrome basin mixer, stretches, detaches and falls into the white basin with a tiny splash and ripple; then the next droplet begins to form. Physically correct water: transparent, refractive, specular highlight, realistic surface tension and gravity. Static camera, seamless loop.',
    'assets/media/sanitaer.mp4 (+ Standbild sanitaer.jpg)')
vid('24', 'Technikraum (Schleife)', 'start_image = end_image = Szene technik', 6, 'Very subtle motion only: a status LED softly pulsing, a gauge needle with minimal tremor, faint heat shimmer. Static camera, seamless loop.', 'assets/media/technik.mp4 (+ technik.jpg)')
for nr, pid, txt in (('25', 'hauswartung', 'Stairwell of the same building during a caretaker inspection round: clipboard on the handrail, clean stone floor, daylight.'),
                     ('26', 'garten', 'Garden of the same building, freshly cut hedge and mown lawn, garden tools neatly placed at the edge.'),
                     ('27', 'sanitaer', 'Close-up of the chrome basin mixer with an adjustable wrench and a new cartridge lying on a cloth beside the basin.'),
                     ('28', 'reinigung', 'Empty, refurbished apartment room of the same building, oak parquet, fresh white walls, sunlight patches on the floor.'),
                     ('29', 'eingang', 'Door frame and wall corner being repaired: filler, sanding block and paint roller on protective fleece, half of the wall freshly painted.'),
                     ('30', 'luft', 'Aerial drone photograph of the same building and garden in a Swiss residential neighbourhood, hills in the distance.'),
                     ('31', 'hero', 'The same building photographed at eye level from the street, three-quarter view, golden late-afternoon light.'),
                     ('32', 'karriere', 'Work gloves, hedge trimmer and tool case neatly arranged on the loading bed of a plain white tipper van, no logos.')):
    img(nr, 'Leistungsbild «%s»' % pid, 'R0', '3:2', txt + ' Photorealistic, same visual world as R0.', 'assets/photos/%s.jpg (rise.json → assets.photos «%s»: status, source «Higgsfield (KI)»)' % (pid, pid))


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, st in REF.items():
        Image.open(os.path.join(HERE, 'assets/tour', st + '.webp')).convert('RGB').save(os.path.join(OUT, name + '.jpg'), quality=92)
    L = ['# Higgsfield – Aufträge (Produktionspaket)', '',
         'Reihenfolge einhalten: **Auftrag 01 zuerst** und erst weiterarbeiten, wenn das Ergebnis wie ein echtes Foto wirkt – es ist die Stilreferenz «R0» für alle weiteren Aufträge.',
         'Vor jedem Start in der Higgsfield-Oberfläche prüfen, dass **0 Credits** berechnet werden (Unlimited-Modell). Sonst nicht starten.',
         'Ergebnis unter dem Namen der Zieldatei im Projekt ablegen; `python3 build.py` aktiviert die Medien automatisch.', '',
         '| Nr. | Auftrag | Modell und Einstellungen | Referenzen | Format | Zieldatei |', '|---|---|---|---|---|---|']
    L += ['| %s | %s | %s | %s | %s | `%s` |' % (n, t, m, r, f, z) for n, t, m, r, f, p, z in J]
    L += ['', '## Prompts', '']
    for n, t, m, r, f, p, z in J:
        L += ['### %s – %s' % (n, t), '', '> ' + p, '']
    with open(os.path.join(OUT, 'AUFTRAEGE.md'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(L) + '\n')
    print('Higgsfield-Paket: %d Aufträge, %d Referenzbilder → docs/higgsfield-paket/' % (len(J), len(REF)))


if __name__ == '__main__':
    main()
