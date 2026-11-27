# Higgsfield – Storyboards und Prompts (vorbereitet, NICHT generiert)

Stand 27.11.2026. **Es wurde nichts generiert.** Das Higgsfield-Konto ist verbunden, der Zugang in dieser Arbeitsumgebung ist aber nur
lesend (Modelle, Guthaben). Guthaben beim Prüfen: 10 Credits, Plan «ultra». Generierungen kosten Credits und brauchen die Freigabe
des Inhabers. Die Modellnamen unten stammen aus der Modellliste des Kontos (`models_list`, 27.11.2026), nicht aus dem Gedächtnis.

## Regeln für alle Medien

- **Kennzeichnung:** Jedes Ergebnis ist ein Symbolbild bzw. Symbolvideo (`rise.json → assets.photos[].status: ki-symbolbild`,
  Videos `status: stock` mit Quelle «Higgsfield, KI-generiert» und Kennzeichnung «Symbolvideo»).
- **Nie als Referenz oder Mitarbeitende:** keine erkennbaren Gesichter, keine Namensschilder, keine Firmenlogos, keine
  Hausnummern, keine realen Adressen. Personen nur von hinten, als Hände oder angeschnitten.
- **Kein Vorher-nachher-Versprechen:** Ein Clip «sauber» zeigt nie ein «Kundenergebnis».
- **Schweizer Kontext:** Mehrfamilienhaus mit Putzfassade, Lamellenstoren, Alu-Fensterbänken, Plattenweg, Kiesstreifen; Tageslicht.
- **Farbwelt:** warmes Weiss, Sand, Graphit (docs/DESIGN.md); keine Neonfarben, keine starken Filter.
- **Technik:** Videos stumm, ≤ 12 s, H.264 ≤ 4 MB (`ffmpeg -crf 28 -an -movflags +faststart`), Standbild als WebP;
  Bilder 1600 px breit → WebP (Build erzeugt Varianten automatisch).

## Verfügbare Modelle (Kontoliste)

| Zweck | Modell (Kennung) | Einsatz hier |
|---|---|---|
| Bild, Standard | `gpt_image_2_6` | Leistungsbilder mit präziser Szene |
| Bild, fotografisch | `soul_location`, `soul_cinematic` | Architektur und Aussenräume, natürliches Licht |
| Bild, Alternative | `nano_banana_pro`, `cinematic_studio_2_5` | Detailaufnahmen |
| Grafik/Vektor | `recraft_v4_1` | Icons, Illustrationen (kein Logo-Neubau!) |
| Video, Standard | `seedance_2_5` | ruhige Kamerafahrten 5–10 s |
| Video, filmisch | `cinematic_studio_3_0`, `cinematic_studio_video_v2` | Einstieg, Drohnenfahrt |
| Video, weitere | `magi_2`, `flux_3_video`, `minimax_h3`, `grok_video_v15`, `marketing_studio_video` | nur zum Vergleich |

Empfehlung zum Sparen: zuerst ein Standbild mit `soul_location` erzeugen und freigeben, dann als Startbild (Bild-zu-Video) an
`seedance_2_5` geben – weniger Fehlversuche als reiner Text-zu-Video.

## Storyboards

### V1 – «Im Alltag: Gartenunterhalt» (Slot `garten`, 8 s)
| Szene | Dauer | Bild |
|---|---|---|
| 1 | 0–3 s | Halbtotale: Hecke vor einem Mehrfamilienhaus, Heckenschere schneidet eine gerade Kante |
| 2 | 3–6 s | Nah: frisch geschnittene Kante, Blätter fallen auf den Plattenweg |
| 3 | 6–8 s | Totale: gepflegter Rasen mit Mähstreifen, ruhige Seitwärtsfahrt |

**Prompt (seedance_2_5, 16:9, 8 s):**
> Calm documentary shot of hedge trimming in front of a modern Swiss apartment building with white render facade and grey aluminium
> window sills, late morning daylight. A gardener seen only from behind and shoulders down, wearing plain dark work clothes without
> logos, trims a beech hedge with a cordless hedge trimmer, creating a clean straight edge. Cut leaves fall onto a concrete slab path.
> Slow lateral dolly, shallow depth of field, natural colours, warm white and sand tones, no text, no faces, no brand logos,
> no house numbers.

### V2 – «Treppenhaus und Reinigung» (Slot `treppenhaus`, 8 s)
> Quiet interior shot of a clean Swiss apartment stairwell with light grey stone stairs, white plastered walls, oak handrail and
> steel balusters, soft daylight from a tall window. A cleaner, visible only from the waist down, wipes the stair landing with a
> flat microfibre mop; the wet floor dries with a subtle sheen. Slow upward tilt along the handrail. Calm, precise, natural colours,
> no faces, no logos, no text.

### V3 – «Wohnung bereit» (Slot `wohnung`, 10 s)
> Empty bright apartment after professional cleaning, oak parquet, white walls, large windows with external venetian blinds, Swiss
> residential style. Slow forward gimbal move from the hallway into the living room, sunlight patches on the floor, dust-free
> surfaces. No people, no furniture brands, no text. Warm white and sand colour palette.

### V4 – «Sanitär im Detail» (Slot `sanitaer`, 6 s)
> Macro close-up of hands in work gloves tightening a chrome single-lever basin mixer with an adjustable wrench under a white
> washbasin, clean white tiles, soft daylight. Slow push-in. No faces, no brand names on tools or fittings, no text.

### V5 – Einstieg / Drohnenfahrt (optional, Startseite oder Immobilienpräsentation, 10 s)
> Cinematic drone shot rising slowly over a four-storey Swiss apartment building with flat green roof, balconies with steel
> railings, well-kept garden with hedges and gravel strips, residential neighbourhood with hills in the distance, soft morning
> light. Smooth ascending reveal, natural colours, no text, no logos, no identifiable addresses.
Modell: `cinematic_studio_3_0`. Hinweis auf der Website: «Symbolvideo» – nicht als eigene Drohnenaufnahme eines Kundenobjekts.

## Bilder (Ersatz oder Ergänzung der Symbolbilder)

| ID (`assets.photos`) | Modell | Prompt (Kurzfassung, Rest wie Regeln oben) |
|---|---|---|
| `hauswartung` | soul_location | Entrance area of a Swiss apartment building, glass door with anthracite aluminium frame, mailbox unit without names, freshly swept slab path, morning light |
| `sanitaer` | gpt_image_2_6 | Clean bathroom washbasin with chrome mixer, open toolbox in soft focus, hands in gloves only |
| `garten` | soul_location | Well-kept residential garden, straight-cut hedge, lawn with mowing strip, gravel strip along facade |
| `reinigung` | soul_cinematic | Clean stairwell with daylight, microfibre mop on landing, no person |
| `eingang` | soul_location | Covered building entrance with doormat and planter, no house number |
| `luft` | cinematic_studio_2_5 | Aerial view of Swiss multi-family houses with green roofs |
| `karriere` | gpt_image_2_6 | Work gloves, hedge trimmer and cleaning equipment neatly arranged on a van loading bed, no logos |
| Facility Management (neu) | gpt_image_2_6 | Technical room of an apartment building, heating distribution and meters, clipboard checklist, no brand names |
| Renovation (neu) | soul_location | Freshly painted empty room, masking tape, roller on tray, parquet covered with protection fleece |

**Negativ-Prompt (wo das Modell ihn annimmt):** faces, portrait, logo, brand name, text, watermark, house number, license plate,
neon colours, oversaturated, HDR look, distorted architecture.

## Ablauf nach Freigabe

1. Inhaber gibt Anzahl und Modell frei (Credits prüfen: `balance`).
2. Generieren in Higgsfield (Weboberfläche oder Connector mit Schreibrechten), Ergebnis herunterladen.
3. Komprimieren (Regeln oben), Datei nach `assets/photos/<id>.jpg` bzw. `assets/videos/<id>.mp4`.
4. `rise.json → assets` Status, Quelle «Higgsfield (KI-generiert)», Lizenz laut Higgsfield-Bedingungen, Bildnachweis eintragen.
5. `python3 build.py --release`, Tests t24/t26, dann Veröffentlichung nach `docs/VEROEFFENTLICHUNG.md` (nur mit Freigabe).
