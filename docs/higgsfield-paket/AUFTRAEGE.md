# Higgsfield – Aufträge (Produktionspaket)

Reihenfolge einhalten: **Auftrag 01 zuerst** und erst weiterarbeiten, wenn das Ergebnis wie ein echtes Foto wirkt – es ist die Stilreferenz «R0» für alle weiteren Aufträge.
Vor jedem Start in der Higgsfield-Oberfläche prüfen, dass **0 Credits** berechnet werden (Unlimited-Modell). Sonst nicht starten.
Ergebnis unter dem Namen der Zieldatei im Projekt ablegen; `python3 build.py` aktiviert die Medien automatisch.

| Nr. | Auftrag | Modell und Einstellungen | Referenzen | Format | Zieldatei |
|---|---|---|---|---|---|
| 01 | R0 Aussenansicht (Stilreferenz für alles) | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-aussen.jpg | 16:10 quer | `assets/tour-media/aussen.jpg` |
| 02 | Aussenansicht hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 (Ergebnis 01) | 10:9 hoch | `assets/tour-media/aussen-hoch.jpg` |
| 03 | Szene garten quer | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-garten.jpg + R0 | 16:10 quer | `assets/tour-media/garten.jpg` |
| 04 | Szene garten hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | Ergebnis 03 | 10:9 hoch | `assets/tour-media/garten-hoch.jpg` |
| 05 | Szene eingang quer | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-eingang.jpg + R0 | 16:10 quer | `assets/tour-media/eingang.jpg` |
| 06 | Szene eingang hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | Ergebnis 05 | 10:9 hoch | `assets/tour-media/eingang-hoch.jpg` |
| 07 | Szene treppenhaus quer | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-eingang.jpg + R0 | 16:10 quer | `assets/tour-media/treppenhaus.jpg` |
| 08 | Szene treppenhaus hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | Ergebnis 07 | 10:9 hoch | `assets/tour-media/treppenhaus-hoch.jpg` |
| 09 | Szene wohnung quer | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-wohnung.jpg + R0 | 16:10 quer | `assets/tour-media/wohnung.jpg` |
| 10 | Szene wohnung hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | Ergebnis 09 | 10:9 hoch | `assets/tour-media/wohnung-hoch.jpg` |
| 11 | Szene bad quer | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-bad.jpg + R0 | 16:10 quer | `assets/tour-media/bad.jpg` |
| 12 | Szene bad hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | Ergebnis 11 | 10:9 hoch | `assets/tour-media/bad-hoch.jpg` |
| 13 | Szene technik quer | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 (nur Stil) | 16:10 quer | `assets/tour-media/technik.jpg` |
| 14 | Szene technik hoch | gpt_image_2_6 · quality high · resolution 2k · output jpeg | Ergebnis 13 | 10:9 hoch | `assets/tour-media/technik-hoch.jpg` |
| 15 | Übergang aussen → garten | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene aussen, end_image = Szene garten, image_references = R0 | 16:9 · 5 s | `assets/tour-media/aussen-garten.mp4` |
| 16 | Übergang aussen → eingang | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene aussen, end_image = Szene eingang, image_references = R0 | 16:9 · 5 s | `assets/tour-media/aussen-eingang.mp4` |
| 17 | Übergang garten → eingang | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene garten, end_image = Szene eingang, image_references = R0 | 16:9 · 5 s | `assets/tour-media/garten-eingang.mp4` |
| 18 | Übergang eingang → treppenhaus | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene eingang, end_image = Szene treppenhaus, image_references = R0 | 16:9 · 5 s | `assets/tour-media/eingang-treppenhaus.mp4` |
| 19 | Übergang treppenhaus → wohnung | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene treppenhaus, end_image = Szene wohnung, image_references = R0 | 16:9 · 5 s | `assets/tour-media/treppenhaus-wohnung.mp4` |
| 20 | Übergang wohnung → bad | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene wohnung, end_image = Szene bad, image_references = R0 | 16:9 · 5 s | `assets/tour-media/wohnung-bad.mp4` |
| 21 | Übergang treppenhaus → technik | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 5 s | start_image = Szene treppenhaus, end_image = Szene technik, image_references = R0 | 16:9 · 5 s | `assets/tour-media/treppenhaus-technik.mp4` |
| 22 | Waschtisch-Armatur (Startbild Tropfen) | gpt_image_2_6 · quality high · resolution 2k · output jpeg | ref-waschtisch.jpg + Szene bad | 4:3 | `assets/media/sanitaer-repariert.jpg` |
| 23 | Tropfender Wasserhahn (Schleife) | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 6 s | start_image = end_image = Ergebnis 22 | 16:9 · 6 s | `assets/media/sanitaer.mp4 (+ Standbild sanitaer.jpg)` |
| 24 | Technikraum (Schleife) | seedance_2_5 · mode omni_reference · resolution 1080p · generate_audio off · aspect 16:9 · duration 6 s | start_image = end_image = Szene technik | 16:9 · 6 s | `assets/media/technik.mp4 (+ technik.jpg)` |
| 25 | Leistungsbild «hauswartung» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/hauswartung.jpg (rise.json → assets.photos «hauswartung»: status, source «Higgsfield (KI)»)` |
| 26 | Leistungsbild «garten» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/garten.jpg (rise.json → assets.photos «garten»: status, source «Higgsfield (KI)»)` |
| 27 | Leistungsbild «sanitaer» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/sanitaer.jpg (rise.json → assets.photos «sanitaer»: status, source «Higgsfield (KI)»)` |
| 28 | Leistungsbild «reinigung» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/reinigung.jpg (rise.json → assets.photos «reinigung»: status, source «Higgsfield (KI)»)` |
| 29 | Leistungsbild «eingang» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/eingang.jpg (rise.json → assets.photos «eingang»: status, source «Higgsfield (KI)»)` |
| 30 | Leistungsbild «luft» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/luft.jpg (rise.json → assets.photos «luft»: status, source «Higgsfield (KI)»)` |
| 31 | Leistungsbild «hero» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/hero.jpg (rise.json → assets.photos «hero»: status, source «Higgsfield (KI)»)` |
| 32 | Leistungsbild «karriere» | gpt_image_2_6 · quality high · resolution 2k · output jpeg | R0 | 3:2 | `assets/photos/karriere.jpg (rise.json → assets.photos «karriere»: status, source «Higgsfield (KI)»)` |

## Prompts

### 01 – R0 Aussenansicht (Stilreferenz für alles)

> Re-render this exact building as a real photograph. Keep geometry, number of floors, window axes, balconies, flat green roof edge, entrance canopy, garden paths and camera position exactly as in the reference. Photorealistic architectural photography of a contemporary Swiss apartment building: fine white mineral render, anthracite aluminium window frames, real glass reflections, aluminium sills, external venetian blinds, concrete balcony slabs with slim steel railings, natural planting, soft late-morning daylight, neutral natural colour grading, full-frame camera, 35 mm lens, vertical lines kept vertical. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 02 – Aussenansicht hoch

> Same building and light as the reference photo, reframed for a portrait crop centred on the entrance facade. Photorealistic architectural photography of a contemporary Swiss apartment building: fine white mineral render, anthracite aluminium window frames, real glass reflections, aluminium sills, external venetian blinds, concrete balcony slabs with slim steel railings, natural planting, soft late-morning daylight, neutral natural colour grading, full-frame camera, 35 mm lens, vertical lines kept vertical. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 03 – Szene garten quer

> Garden path in front of the same building: lawn with mowing strip, beech hedges, perennial beds with steel edging, concrete slab path, path lights. Keep layout and camera of the reference. Photorealistic interior/exterior photograph, same visual world as the reference photo R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 04 – Szene garten hoch

> Same scene, same light, reframed for a portrait crop, main subject centred. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 05 – Szene eingang quer

> Entrance of the same building: glass door with anthracite aluminium frame and long pull handle, canopy, mailbox unit without names, doormat, clean slab paving. Keep layout and camera of the reference. Photorealistic interior/exterior photograph, same visual world as the reference photo R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 06 – Szene eingang hoch

> Same scene, same light, reframed for a portrait crop, main subject centred. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 07 – Szene treppenhaus quer

> Interior stairwell of the same building: light grey stone stairs, white plaster, oak handrail on flat-steel balusters, tall window with daylight, lift door in brushed steel. Calm, clean, well kept. Photorealistic interior/exterior photograph, same visual world as the reference photo R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 08 – Szene treppenhaus hoch

> Same scene, same light, reframed for a portrait crop, main subject centred. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 09 – Szene wohnung quer

> Living room with open kitchen in the same building: oak parquet, white walls, matte white kitchen fronts, window with daylight, tidy and unfurnished except a dining table. Keep layout and camera of the reference. Photorealistic interior/exterior photograph, same visual world as the reference photo R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 10 – Szene wohnung hoch

> Same scene, same light, reframed for a portrait crop, main subject centred. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 11 – Szene bad quer

> Bathroom in the same building: white wall tiles 60x30, anthracite floor tiles, wall-hung WC on a pre-wall, washbasin on a wall-hung vanity in sand colour, chrome mixer, mirror cabinet. Keep layout and camera of the reference. Photorealistic interior/exterior photograph, same visual world as the reference photo R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 12 – Szene bad hoch

> Same scene, same light, reframed for a portrait crop, main subject centred. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 13 – Szene technik quer

> Technical room in the basement of the same building: modern air-to-water heat pump indoor unit, buffer storage tank, two circulation pumps, insulated pipes with aluminium cladding, distribution manifold, pressure gauges with unreadable dials, expansion vessel, clean painted concrete floor, neutral ceiling light. Realistic Swiss building services installation. Photorealistic interior/exterior photograph, same visual world as the reference photo R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 14 – Szene technik hoch

> Same scene, same light, reframed for a portrait crop, main subject centred. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 15 – Übergang aussen → garten

> Slow gimbal move descending from the overview towards the garden path. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 16 – Übergang aussen → eingang

> Slow cinematic gimbal move from the overview along the garden path to the entrance door. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 17 – Übergang garten → eingang

> Walk along the garden path to the entrance, steady gimbal. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 18 – Übergang eingang → treppenhaus

> The glass door opens and the camera glides into the stairwell. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 19 – Übergang treppenhaus → wohnung

> The camera moves up a few steps and through an apartment door into the living room. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 20 – Übergang wohnung → bad

> The camera moves through the hallway into the bathroom. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 21 – Übergang treppenhaus → technik

> The camera moves down the stairs through a grey steel door into the technical room. Match the start and end frames exactly. Calm, realistic, cinematic camera, no cuts, natural light. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 22 – Waschtisch-Armatur (Startbild Tropfen)

> Macro photograph of the brushed chrome single-lever basin mixer in this bathroom, white basin below, soft daylight, shallow depth of field, completely dry aerator. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 23 – Tropfender Wasserhahn (Schleife)

> A single water droplet slowly forms at the aerator of the chrome basin mixer, stretches, detaches and falls into the white basin with a tiny splash and ripple; then the next droplet begins to form. Physically correct water: transparent, refractive, specular highlight, realistic surface tension and gravity. Static camera, seamless loop. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 24 – Technikraum (Schleife)

> Very subtle motion only: a status LED softly pulsing, a gauge needle with minimal tremor, faint heat shimmer. Static camera, seamless loop. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 25 – Leistungsbild «hauswartung»

> Stairwell of the same building during a caretaker inspection round: clipboard on the handrail, clean stone floor, daylight. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 26 – Leistungsbild «garten»

> Garden of the same building, freshly cut hedge and mown lawn, garden tools neatly placed at the edge. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 27 – Leistungsbild «sanitaer»

> Close-up of the chrome basin mixer with an adjustable wrench and a new cartridge lying on a cloth beside the basin. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 28 – Leistungsbild «reinigung»

> Empty, refurbished apartment room of the same building, oak parquet, fresh white walls, sunlight patches on the floor. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 29 – Leistungsbild «eingang»

> Door frame and wall corner being repaired: filler, sanding block and paint roller on protective fleece, half of the wall freshly painted. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 30 – Leistungsbild «luft»

> Aerial drone photograph of the same building and garden in a Swiss residential neighbourhood, hills in the distance. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 31 – Leistungsbild «hero»

> The same building photographed at eye level from the street, three-quarter view, golden late-afternoon light. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

### 32 – Leistungsbild «karriere»

> Work gloves, hedge trimmer and tool case neatly arranged on the loading bed of a plain white tipper van, no logos. Photorealistic, same visual world as R0. No people, no faces, no logos, no text, no house numbers, no license plates, no watermark, no neon, no oversaturation, no warped geometry, no video-game look, no visible polygons.

