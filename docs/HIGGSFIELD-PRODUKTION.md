# Higgsfield – Produktionsübersicht «Cinematic Final»

Stand 28.11.2026. **Mit Higgsfield erzeugte Assets: 0 · verbrauchte Credits: 0.**

> **Nachtrag 28.11.2026:** Higgsfield war weiterhin nicht nutzbar (Konnektor nur lesend, Computer «Ardit» bietet keinen Ordner an).
> Auf Wunsch des Inhabers («mit Higgsfield mit Canva zusammen») wurden die Bilder deshalb **mit Canva (KI) erzeugt**: 7 Szenen des
> Rundgangs und 7 weitere Motive (Armatur, Wohnung vorher, Renovation, Luftbild, Strassenansicht, Arbeitsmaterial) – 14 Generierungen,
> Übersicht `docs/cinematic/BILDER.md`, Originale `docs/cinematic/canva/`. **Videos wurden nicht erzeugt** (keine Freigabe; Übergänge sind
> programmierte Effekte). Die Aufträge unten bleiben gültig: Higgsfield-Dateien mit denselben Namen ersetzen die Canva-Bilder beim Build.

> **Nachtrag 21.12.2026 – Higgsfield-Produktion ausgeführt (nur Standbilder).** Der Konnektor kann inzwischen generieren. Erzeugt wurden
> 19 Bilder mit `nano_banana_3` (2k) zu je 0,75 Credits = **14,25 Credits** (Guthaben vorher 1900,55): 8 freie Motive (3:2, Sand-/Stein-/Salbeitöne)
> und 11 Bilder im Format 16:9 für die Website. 8 davon sind Neufassungen bisheriger Bilder mit gleichem Bildaufbau (Aussenansicht, Garten,
> Eingang, offene Tür, Eingangshalle, Wohnung, Bad, Armatur); neu im Motiv sind Strassenansicht, Luftbild und «Wohnung vorher». Technikraum,
> Reparatur und Arbeitsmaterial stammen aus den 8 freien Motiven (Zuschnitt auf 16:9). Alle Bildflächen und Szenen der Website zeigen jetzt
> dasselbe sandfarbene Haus; Originale: `docs/cinematic/higgsfield/`, Auftrags-IDs: `rise.json → assets.photos[].sourceId`.
> Nicht verwendet: Fassadendetail, Garten-Anlage, Eingang, Sanitär und Gebäude der ersten Serie (liegen in der Higgsfield-Bibliothek).
> **Videos: nicht erzeugt.** Preisauskunft von Higgsfield: ein Clip 16:9, 5 s (`seedance_2_6`) = **35 Credits**. Start nur nach Freigabe.
> Offen: Nutzungsbedingungen von Higgsfield für die gewerbliche Website bestätigen; Sichtabnahme durch den Inhaber.

## Ein gezielter Auftrag für die Scrollfahrt: Clip «durch die Tür» (Stand 03.12.2026)

Stand der Prüfung am 03.12.2026: Guthaben **3010 Credits** (Plan «ultra»), der Konnektor kann weiterhin **nicht generieren**
(nur lesen und fertige Videos importieren). Der Clip müsste also von Ihnen in Higgsfield gestartet werden. Es wurde nichts generiert
und kein Credit verbraucht.

Die Scrollfahrt fährt heute mit drei Standbildern durch die Tür (`eingang` → Zwischenbild `eingang-tuer` → `treppenhaus`). Ein
zusammenhängender Clip würde genau diesen Abschnitt ersetzen – die Technik ist vorbereitet:

| Angabe | Wert |
|---|---|
| Startbild | `docs/cinematic/canva/eingang.jpg` (Tür geschlossen) |
| Zwischenbild (optional als Keyframe) | `docs/cinematic/canva/eingang-tuer.jpg` (Tür offen, Schwelle) |
| Endbild | `docs/cinematic/canva/treppenhaus.jpg` (Halle) |
| Bewegung | langsame, gerade Kamerafahrt auf Augenhöhe auf die Tür zu, Tür öffnet nach innen, Fahrt über die Schwelle in die Halle; keine Personen, keine Schnitte, keine Schrift |
| Länge und Format | 4–6 s, 16:9, 1920×1080, stumm |
| Zieldatei | `assets/tour-media/eingang-treppenhaus.mp4` |
| Kodierung fürs Scrollen | nur Schlüsselbilder, damit Vor- und Zurückspulen sofort reagiert: `ffmpeg -i clip.mp4 -an -c:v libx264 -g 1 -crf 24 -pix_fmt yuv420p -movflags +faststart assets/tour-media/eingang-treppenhaus.mp4` |

Liegt die Datei vor, fährt `tour-media.js` sie beim Scrollen direkt über die Abspielzeit (vor und zurück). Bis sie geladen ist und bei
Fehlern bleiben die Standbilder sichtbar. Vor der Übernahme prüfen: gleiche Tür und Fassade an beiden Enden, kalter Cache, rückwärts,
Handy (ein Hochformat-Clip ist nicht vorgesehen – auf dem Handy wird der Clip beschnitten gezeigt).

## Blocker und geprüfte Wege

| Weg | Ergebnis der Prüfung |
|---|---|
| 1 Higgsfield-Konnektor | Werkzeuge: `models_list`, `models_get`, `balance`, `show_generations`, `list_workspaces`, `workspace_select`, Import eines vorhandenen Videos. **Kein Werkzeug zum Generieren** (Eigenbeschreibung: «cannot generate media»). Guthaben 10 Credits, Plan ultra, 0 bisherige Generierungen |
| 2 Offizielle Schnittstelle | `higgsfield.ai` und `docs.higgsfield.ai` sind aus dieser Arbeitsumgebung nicht erreichbar (Netzfreigabe fehlt). API-Nutzung wäre möglicherweise getrennt vom Abo zu bezahlen – nicht prüfbar, deshalb nicht verfolgt |
| 3 Claude in Chrome (**gewählter Weg**) | Braucht Ihren verbundenen Computer. Stand: **kein Computer verbunden** (mehrfach geprüft). Nötige Aktion: Claude-Desktop-App → Einstellungen → Claude Code → Remote Control einschalten, in Chrome bei Higgsfield anmelden, dann Bescheid geben |
| 4 Manuelle Produktion | Vorbereitet: `docs/higgsfield-paket/` mit 7 Referenzbildern und `AUFTRAEGE.md` (32 nummerierte Aufträge mit Modell, Einstellungen, Prompt, Zieldatei) |

**Unlimited:** `seedance_2_5` und `gpt_image_2_6` tragen im Katalog `supports_unlim`. Ob ein Auftrag wirklich 0 Credits kostet, zeigt nur
die Higgsfield-Oberfläche vor dem Start – das ist bei jedem Auftrag zu prüfen (sonst nicht starten).

## Was technisch bereitsteht (ohne weitere Programmierung)

- **Medienrundgang**: Sobald zu allen 7 Bereichen `assets/tour-media/<bereich>.jpg` und `<bereich>-hoch.jpg` vorliegen, ersetzt er
  beim nächsten `python3 build.py` automatisch den 3D-Rundgang (Bereiche: aussen, garten, eingang, treppenhaus, wohnung, bad, technik).
  Übergangsvideos `assets/tour-media/<von>-<nach>.mp4` werden automatisch abgespielt (überspringbar). Geprüft mit Prüfbildern: t35.
- **Wasserhahn / Technikraum**: `assets/media/sanitaer.mp4` (+ `sanitaer-repariert.jpg`) und `assets/media/technik.mp4` ersetzen
  Foto bzw. Schema; die programmierte Tropfenanimation entfällt dann (kein doppelter Tropfen).
- **Leistungsbilder**: `assets/photos/<id>.jpg` ersetzt das Canva-Bild; Stand je Fläche: `docs/cinematic/BILDER.md`
  (`python3 tools/bild-inventar.py`, heute 16 offen).

Die folgenden Abschnitte sind die ursprüngliche Planung (Prompts und Parameter); massgebend für die Produktion ist `docs/higgsfield-paket/AUFTRAEGE.md`.

## Kosten

- Der Konnektor gibt **keine Creditpreise** je Modell aus; Higgsfield zeigt sie vor jedem Start in der Oberfläche an.
- Im Modellkatalog tragen `seedance_2_5` (Video) und `gpt_image_2_6` (Bild) die Kennzeichnung **«unlim» / supports_unlim**:
  Im Ultra-Plan sind sie laut Katalog ohne Credit-Abzug nutzbar (bitte in der Oberfläche bestätigen, bevor produziert wird).
- Empfehlung: ausschliesslich diese zwei Modelle verwenden → erwarteter Creditverbrauch **0** (sonst Abbruch und Rückfrage).

## Grundprinzip: ein Referenzgebäude für alle Szenen

Das interaktive Haus der Website ist die **Referenz**. Seine gerenderten Stationsbilder (`assets/tour/station-*.webp`, 1440×900
und Hochformat 960×1080) haben exakt die Architektur, Kameraposition und Route des Rundgangs. Ablauf:

1. **Referenzbild R0** – `gpt_image_2_6` (Bildbearbeitung mit `image_references`): `station-01-aussen.webp` →
   fotorealistisch neu gerendert, Geometrie unverändert. Nach Freigabe ist R0 die Stilreferenz für alle weiteren Bilder.
2. **Stationsbilder R1–R6** – gleiches Modell, je Station: Referenzen = Stationsbild + R0 (Stil).
3. **Übergänge** – `seedance_2_5`, Modus `omni_reference`, `start_image` = Station n, `end_image` = Station n+1,
   `image_references` = R0. Ergibt Kamerafahrten, die genau zwischen zwei Stationen des Rundgangs liegen.
4. **Leistungsclips** – `seedance_2_5` mit `start_image` = freigegebenes Bild (Bild-zu-Video), 5–8 s, nahtlose Schleife
   (Start- = Endbild).

Allgemeine Parameter: `generate_audio: false`, `resolution: 1080p` (Hero) bzw. `720p` (Clips), `bitrate_mode: standard`;
Bilder `quality: high`, `resolution: 2k`, `output_format: webp`.
**Negativ-Vorgaben in jedem Prompt:** no people faces, no logos, no text, no house numbers, no license plates, no watermark,
no neon, no oversaturation, no warped geometry, no extra floors.

## Assets

| # | Asset | Modell / Modus | Referenzen | Format · Länge | Einsatzort |
|---|---|---|---|---|---|
| A1 | Aussenansicht (R0) | gpt_image_2_6 · Bearbeitung | station-01-aussen | 16:10 · Bild | Station 1, Open-Graph-Bild |
| A2 | Kamerafahrt zum Eingang | seedance_2_5 · omni_reference | start station-01, end station-03, R0 | 16:9 · 6 s | Übergang Station 1→3 |
| A3 | Betreten des Gebäudes | seedance_2_5 · omni_reference | start station-03, end Halle, R0 | 16:9 · 5 s | Station 3 |
| A4 | Treppenhaus | gpt_image_2_6 → seedance (Bild-zu-Video) | station-03-eingang, R0 | 16:9 · 6 s Schleife | Hauswartung (Leistungsbühne, Leistungsseite) |
| A5 | Moderne Wohnung | gpt_image_2_6 | station-04-wohnung, R0 | 16:10 · Bild | Station 4, Aufbereitung «Nachher» |
| A6 | Badezimmer | gpt_image_2_6 | station-05-bad, R0 | 16:10 · Bild | Station 5 |
| A7 | Tropfender Wasserhahn | seedance_2_5 · Bild-zu-Video | station-05-bad-waschtisch (Detail) | 4:3 · 6 s Schleife | Sanitär (ersetzt Symbolbild, Tropfen bleibt zusätzlich programmiert abschaltbar) |
| A8 | Technikraum | gpt_image_2_6 → seedance | R0 (Material/Licht) | 4:3 · 6 s Schleife | Technischer Gebäudeunterhalt |
| A9 | Garten im Wind | seedance_2_5 · Bild-zu-Video | station-02-garten, R0 | 16:9 · 8 s Schleife | Gartenunterhalt |
| A10 | Immobilienaufbereitung Vorher | gpt_image_2_6 · Bearbeitung | A5 | 16:10 · Bild | Aufbereitung «Vorher» (Regler) |
| A11 | Reparatur / Renovation | gpt_image_2_6 (Vorher/Nachher-Paar) | R0 | 4:3 · 2 Bilder | Kleinreparaturen & Renovationen (Regler) |
| A12 | Architekturdetails | gpt_image_2_6 | R0 | 3:2 · 3 Bilder | Verwaltungen, Über ImmoReady |
| A13 | Drohnenflug | seedance_2_5 · omni_reference | start station-01, R0 | 16:9 · 8 s | Fotografie, Drohne & 360° |
| A14 | ReadyStudio-Partnerschaft | – (nicht nötig) | – | – | Partnerbereich nutzt das bestehende Logo; kein neues Asset |

## Prompts (Englisch)

**A1 – R0 Aussenansicht (Bearbeitung)**
> Re-render this exact building as a photorealistic architectural photograph. Keep the geometry, number of floors, window
> axes, balconies with steel railings, flat roof with green roof edge, entrance canopy, garden paths and camera position
> exactly as in the reference. Swiss residential architecture, white mineral render with fine texture, anthracite window
> frames, aluminium sills, external venetian blinds, concrete balcony slabs with drip edges. Late-morning natural daylight,
> soft shadows, realistic lawn and beech hedges, gravel strip along the facade. Lens 35 mm, eye-level perspective with
> vertical lines kept vertical. Neutral, natural colour grading. No people, no text, no logos, no house numbers.
Licht: Tageslicht Vormittag, leicht bewölkt · Material: Mineralputz, Alu, Glas, Beton · Kamera: wie Referenz.

**A2 – Kamerafahrt zum Eingang**
> Smooth cinematic gimbal move from the overview to the building entrance, following the garden path between hedges,
> matching the start and end frames exactly. Same building and materials as the reference image, natural daylight, gentle
> parallax of trees, no camera shake, no people. Photorealistic, architectural film look.
Kamera: Dolly vorwärts mit leichter Absenkung · 6 s.

**A3 – Betreten des Gebäudes**
> The glass entrance door opens slowly and the camera glides into a bright, clean entrance hall with mailboxes and a stone
> staircase, matching the start and end frames. Calm, steady movement, daylight from the door, soft interior light.
Kamera: Vorwärtsfahrt durch die Tür · 5 s.

**A4 – Treppenhaus (Schleife)**
> Quiet photorealistic stairwell of a Swiss apartment building: light grey stone stairs, white plaster, oak handrail on steel
> balusters, tall window with daylight. Very slow upward tilt and back for a seamless loop; dust-free, well kept. No people.
Licht: Tageslicht seitlich · Material: Naturstein, Eiche, Stahl · 6 s Schleife.

**A5 – Wohnung** / **A6 – Bad**
> Re-render this room as a photorealistic interior photograph, keep layout, furniture positions and camera exactly.
> Oak parquet, white walls, matte white kitchen fronts, warm daylight through the window, realistic shadows, tidy and empty
> of personal items. (Bad: white wall tiles 60×30, anthracite floor tiles, wall-hung WC, washbasin on wall-hung vanity.)

**A7 – Tropfender Wasserhahn**
> Macro shot of a brushed chrome single-lever basin mixer. A single water droplet slowly forms at the aerator, stretches,
> detaches and falls into the white basin, creating a tiny splash and ripple; then the next droplet forms. Physically
> correct water: transparent, refracting the background, specular highlight, realistic surface tension and gravity
> (about 0.15 s fall time). Soft daylight, shallow depth of field, static camera, seamless loop. No hands, no text, no logos.
Kamera: statisch, Makro 100 mm · 6 s Schleife.

**A8 – Technikraum**
> Photorealistic technical room of a Swiss apartment building: modern heat pump unit and buffer storage tank, insulated
> pipes with labels removed, circulation pumps, pressure gauge, distribution manifold, clean painted floor. Subtle motion:
> pump status LED softly pulsing, gauge needle steady with a minimal tremor. Neutral cool-white ceiling light, very calm,
> static camera for a seamless loop. No people, no brand names, no readable text.

**A9 – Garten im Wind**
> Photorealistic Swiss residential garden in front of the reference building: lawn with mowing strip, beech hedges,
> ornamental grasses and a multi-stem tree. Gentle natural wind: grass and leaves move slightly, sunlight and leaf shadows
> shift softly. Static camera, seamless loop, late-morning sun. No people.

**A10 – Aufbereitung «Vorher»**
> Edit this apartment photo to show it before refurbishment: worn wall paint with light scuffs, dull parquet, small marks
> near the door frame, dusty window sill, otherwise identical geometry and camera. Realistic, not dramatic, no damage
> beyond normal wear. (Wird als «Illustration · kein Kundenergebnis» gekennzeichnet.)

**A11 – Reparatur/Renovation (Paar)**
> Close-up of an interior door frame and wall corner in a Swiss apartment: before – chipped paint and a damaged silicone
> joint; after – repaired, freshly painted, clean new joint. Same camera and light in both images. Photorealistic.

**A12 – Architekturdetails**
> Three photorealistic details of the reference building: window reveal with aluminium sill and venetian blind guide rail;
> balcony slab edge with steel railing; entrance canopy with door handle. Soft daylight, architectural photography.

**A13 – Drohnenflug**
> Slow ascending drone shot revealing the reference building and its garden, residential neighbourhood and hills in the
> distance, morning light, smooth and stable, no text or logos.

## Einbau nach der Generierung (technisch vorbereitet)

- Bilder → `assets/photos/<id>.jpg` bzw. Stationsbilder → `assets/tour/` (gleiche Dateinamen); `build.py` erzeugt WebP-Varianten.
- Videos → `assets/videos/<id>.mp4` (H.264, stumm, ≤ 4 MB, `ffmpeg -crf 28 -an -movflags +faststart`) und `.webm` (VP9)
  plus Standbild `<id>.jpg`; Eintrag in `rise.json → assets.videos` mit `status`, `source: "Higgsfield (KI-generiert)"`,
  Lizenz nach Higgsfield-Bedingungen, `credit`. Öffentlich erscheint ein Clip erst mit Datei, gekennzeichnet als «Symbolvideo».
- Übergangsvideos A2/A3: Einbau in den Rundgang (Wiedergabe zwischen zwei Stationen, Rückfall auf die 3D-Kamerafahrt) ist der
  nächste Entwicklungsschritt; die Schnittstelle (Stationswechsel-Ereignis) ist vorhanden.
- Kennzeichnung bleibt: KI-Bilder «Symbolbild», Szenen «Illustrative Visualisierung · kein Referenzobjekt». Keine
  Darstellung als Kundenobjekt, Referenz oder Mitarbeitende.

## Freigabe (einmalig)

Bitte bestätigen: «Higgsfield-Produktion A1–A13 mit seedance_2_5 und gpt_image_2_6 freigegeben, sofern 0 Credits.»
Produktion danach in der Higgsfield-Oberfläche (oder mit einem schreibfähigen Konnektor); die Dateien werden wie oben eingebaut.


## Nachtrag 2 (21.12.2026): Übergangsvideos, Schildchen entfernt

Auftrag des Inhabers: mehr Videos, flüssiger Ablauf, «ins Gebäude hinein», keine «Symbolbild»-Schildchen mehr (Hinweis nur im Impressum),
Budget bis 800 Credits.

| Übergang | Datei | Higgsfield-Auftrag |
|---|---|---|
| Aussenansicht → Garten | `assets/tour-media/aussen-garten.mp4` | 5f4a1de5-bcb9-47e5-a51b-d60243cc4e92 |
| Garten → Eingang | `garten-eingang.mp4` | 4326fb17-5bca-4d2e-83ce-a62fa7262d5f |
| Eingang → Eingangshalle (Tür öffnet sich) | `eingang-treppenhaus.mp4` | 70df9c1b-65b9-45b5-b7d4-359d003e9b6e |
| Eingangshalle → Wohnung | `treppenhaus-wohnung.mp4` | 4b55ee0f-b7b9-451b-9d01-02496575d418 |
| Wohnung → Bad | `wohnung-bad.mp4` | 511c2b9e-ed63-4be0-8086-057a8285fdd8 |
| Bad → Technikraum | `bad-technik.mp4` | 222465aa-809a-44e9-88a1-7e9751405e4b |
| Technikraum → Strassenansicht | `technik-abschluss.mp4` | f04cde1d-59f9-471e-8daf-8c6a2c4c6124 |

- Modell `seedance_2_6` (Modus `omni_reference`), 720p, 5 s, ohne Ton, Startbild = Szene A, Endbild = Szene B. 35 Credits je Clip, zusammen 245.
- Kodierung für die Scrollfahrt: `ffmpeg -an -c:v libx264 -preset slow -crf 25 -g 1 -pix_fmt yuv420p -movflags +faststart` (zusammen ca. 22 MB,
  werden erst nach dem Laden der Seite der Reihe nach geholt).
- Nicht veröffentlicht; `release.approved` bleibt false. Nutzungsbedingungen von Higgsfield für die gewerbliche Nutzung sind nicht geprüft.
- **Schleifenvideos der Leistungen** (je 35 Credits, zusammen 70): `assets/media/sanitaer.mp4` (tropfender Hahn, Auftrag
  69f24ee7-9550-42c7-a0be-eccc7d6d6ae6) und `assets/media/technik.mp4` (Technikraum, Auftrag 64e8318e-9282-40a6-aaae-e96ec625acc1), kodiert mit
  crf 27; Standbilder `sanitaer.jpg`, `sanitaer-repariert.jpg`, `technik.jpg`. Einbindung über `build.py → live_videos` (`LIVEV`).
- **Gesamtkosten dieses Auftrags: 315 Credits** (7 × 35 + 2 × 35) von bewilligten 800.
- Prüfung: t35, t36, t37, t38 und `node tools/site-audit.js dist/site` (80 Ansichten, 0 Befunde). Nicht geprüft: echte Geräte (iPhone Safari,
  Android), Ladezeit im Mobilnetz.

## Nachtrag 3 (22.12.2026): Videos «Im Alltag», Fahrt mit 60 Bildern pro Sekunde

- **Vier Videos** für den Abschnitt «Im Alltag» (`assets/videos/`, je 5 s, 720p, `seedance_2_6`, je 35 Credits = 140 Credits):
  `garten` (Auftrag 01ba7318-a140-474a-be0e-44393c13c249, Heckenschnitt, nur Hände), `treppenhaus` (c5c8f108-1b0b-4a7d-89e2-400d8c9e9a61),
  `wohnung` (ee0caa01-4945-4cd4-89c8-413c836fa3af; zeigt die möblierte Wohnung der Szene, deshalb Titel «Gepflegte Wohnung»),
  `sanitaer` (a098586e-522f-446c-a842-19ad73bcb53c, Hände mit Rollgabelschlüssel an der Armatur). Keine Gesichter, keine Schildchen;
  Hinweis im Impressum. Status in `rise.json`: `ki-symbolvideo`.
- **Übergangsvideos:** ohne neue Generierung auf 60 Bilder/s umgerechnet (bewegungskompensierte Zwischenbilder mit ffmpeg) und zusätzlich
  rückwärts kodiert; die Seite spielt sie in beide Richtungen als normale Wiedergabe ab.
- **Kosten gesamt:** 455 Credits (245 Übergänge, 70 Schleifen, 140 «Im Alltag»).
- Nicht geprüft: echte Geräte (iPhone, Android), Nutzungsbedingungen von Higgsfield.
