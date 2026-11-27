# ImmoReady – Designsystem

Stand 27.11.2026. Verbindlich für Website, SEO-Seiten und Medien. Quelle der Werte: `src/p1.html` (letzte Farbschicht
«Markenfarben aus dem Logo», Schicht «V14 Premium»). Die Farben sind aus dem Logo abgeleitet und noch nicht vom Inhaber bestätigt
(`rise.json → design_tokens.confirmed: false`).

## Grundsätze

1. **Ruhig, hell, präzise.** Viel Weissraum, wenige Akzente, klare Raster – Schweizer Sachlichkeit statt Werbeeffekten.
2. **Das Logo bleibt unverändert** (`assets/logo_orig.png`, Seitenverhältnis 1.318) – nie umfärben, beschneiden oder mit Effekten
   versehen; immer auf Ivory.
3. **Inhalt vor Effekt.** Bewegung nur zur Orientierung (Einblenden beim Scrollen, Seitenwechsel), nie Magnet-, Cursor- oder
   Scroll-Abfang-Effekte. «Bewegung reduzieren» schaltet Animationen ab.
4. **Ehrlichkeit sichtbar.** KI-Bilder tragen «Symbolbild», die 3D-Szene «Illustrative Visualisierung · kein Referenzobjekt».

## Farben

| Token | Wert | Verwendung |
|---|---|---|
| `--ivory` | #FCF8F5 | Seitengrund, Kopf, Fuss (Logo-Hintergrund) |
| `--paper` | #F3EDE6 | zweite Fläche: Abschnitte, Hinweisboxen, Betreuungsvertrag |
| `--ink` | #3B3A39 | Text |
| `--graphite` | #302E2C | dunkle Abschnitte, Hauptaktion («Offerte anfragen») |
| Night | #252321 | tiefste Fläche (Rundgang, Fuss dunkel) |
| `--lime` (Sand) | #DCC5A8 | Akzent, Aktion auf Dunkel |
| `--sand-d` | #B39674 | Linien, Zahlen, Symbole |
| Akzenttext | #7E6343 | Links und Akzenttext auf Hell (Kontrast AA) |
| `--stone` / `--stone-d` | #68645F / #D3CCC4 | Nebentext auf Hell / auf Dunkel (AA) |

Keine weiteren Farben (keine Neon- oder Fantasietöne). Fehler: `--err` #A3261B.

## Schrift

Nur **Archivo** (Google Fonts) – Überschriften leicht/fett im Wechsel («So läuft eine **Zusammenarbeit.**»), Text 17 px / 1,6.
Grosse Titel `clamp()`-skaliert; lange Komposita erhalten weiche Trennstellen (`HY` in `src/p3b.html`).

## Raster und Abstände

| Token | Wert |
|---|---|
| `--page-max` | 1280 px |
| `--page-gutter` | clamp(16 px, 4vw, 64 px) |
| `--space-section` | clamp(56 px, 8vw, 120 px) |
| `--radius-media` | clamp(12 px, 2vw, 24 px) |
| `--dur-fast / -base / -slow` | 160 / 280 / 650 ms |

Einspaltige Raster immer `minmax(0,1fr)` (kein Überlauf auf 320 px). Abschnitte nummeriert (`01 Leistungen` …).

## Komponenten

- **Aktionen:** Pille, mindestens 48 px hoch (Handy 44 px), Hover nur als Schatten, keine Verschiebung. Primär Graphit, auf Dunkel Sand.
- **Karten:** weiss auf Ivory/Paper, 1 px Linie, Radius `--radius-media`, Schatten `--shadow` nur bei hervorgehobenen Karten.
- **Ablauf:** 8 Schritte (Anfrage → Betreuung) als Raster 4/2/1 Spalten; darunter die Box «Laufende Betreuung zum Monatspreis».
- **Formular:** Gruppen 01–03, Segmentwahl «Einmalig / Regelmässig», Konfigurator-Felder optional, Fehler mit Übersicht und Fokus.
- **Vertrauensangaben:** Häkchenliste in der Personenkarte (Qualifikation, Versicherung aus `rise.json`, eigene Fahrzeuge).
- **SEO-Seiten** (`tools/seo-pages.py`): dieselben Farben und Schrift als kleines Inline-CSS, ohne JavaScript.

## Bildsprache

Tageslicht, echte Schweizer Wohnbauten, Arbeit im Detail (Hände, Werkzeug, saubere Flächen), keine erkennbaren Personen auf
KI-Bildern, keine Logos Dritter. Echte Fotos ersetzen KI-Bilder, sobald vorhanden (`docs/FOTOLISTE.md`). Prompts: `docs/HIGGSFIELD-PROMPTS.md`.

## Offene Punkte

- Farben vom Inhaber bestätigen lassen; Logo als Vektordatei fehlt.
- Echte Fotos und Porträt (kein Stock- oder KI-Porträt).
