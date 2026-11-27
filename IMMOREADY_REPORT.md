# IMMOREADY – Bericht Master-Optimierung

Stand 27.11.2026 · Zweig `optimierung-2026-11` · **nicht veröffentlicht** (Live-Seite unverändert, Stand 09.11.2026).

## Kurzfassung

| Bereich | Ergebnis |
|---|---|
| Einsatzgebiet | Zürich, Aargau **und Zug** – überall (Texte, Titel, JSON-LD `areaServed`, Schema, Tests) |
| Leistungen | 8 Leistungsseiten bleiben; ergänzt um Facility Management, Kleinreparaturen, Renovationen, Entsorgung mit eigenen Kippern; Bewertung war schon da. Immobilienverwaltung nur als geplanter Bereich dokumentiert, nicht öffentlich |
| Vertrauen | Personenkarte: Fachmann Betriebsunterhalt EFZ · Betriebshaftpflicht CHF 5 Mio. (aus `rise.json → firm.insurance`) · eigene Kipperfahrzeuge und Geräte |
| Kundenprozess | 8 Schritte auf der Startseite (Anfrage → Prüfung → Besichtigung → Pauschalofferte → Auftrag → Ausführung → Rechnung → Betreuung) + Box «Laufende Betreuung zum Monatspreis» |
| Projektkonfigurator | Formular: Objektart, Grösse, Intervall (nur bei «Regelmässig»), Wunschtermin – ohne Änderung am Wix-Formular; ReadyOS liest die Angaben |
| Referenzen | Struktur vorbereitet; erscheint nur mit echten Aufträgen (Kundenfreigabe + eigenes Foto, vom Schema erzwungen). Heute leer → kein Abschnitt |
| SEO | 6 neue, ohne JavaScript lesbare Seiten (3 Regionen, 3 Kernleistungen) mit Titel, Beschreibung, canonical, JSON-LD, Breadcrumbs, internen Links + `sitemap-seiten.xml`; Fusslinks auf die Regionsseiten |
| Leistung | Google Fonts nicht mehr blockierend |
| Lighthouse (mobil, lokal mit Brotli wie jsDelivr) | Startseite **Perf 93–95 · A11y 100 · Best Practices 100 · SEO 100**, CLS 0; SEO-Seite Zürich **100 · 100 · 100 · 100** |
| Higgsfield | 5 Video-Storyboards + 9 Bild-Prompts (Englisch) für die real verfügbaren Modelle – **nichts generiert** (kostet Credits, Freigabe nötig) |
| Doku | `docs/DESIGN.md`, `docs/HIGGSFIELD-PROMPTS.md`, `docs/KUNDENPROZESS.md`, `docs/VEROEFFENTLICHUNG.md` (SEO-Seiten hochladen) |

## Änderungen im Detail

### Inhalte (`src/p2.html`, `src/p3a.html`, `rise.json`)
- Zug als drittes Gebiet (40+ Stellen, FAQ «In welchem Gebiet …», Titel «… | Zürich, Aargau, Zug»).
- Hauswartung: Punkt «Technischer Gebäudeunterhalt (Facility Management)». Sanitär: «Kleinreparaturen». Räumung: «Renovationen»
  (kleinere selbst, grössere koordiniert), Entsorgung mit eigenen Kipperfahrzeugen.
- Ablauf 4 → 8 Schritte; Raster 4/2/1 Spalten, geprüft auf 390/820/1440 px ohne Überlauf.
- Betreuungsvertrag (Hauswartung, Reinigung, Garten) mit fester Monatspauschale; Offerten als Pauschalangebote ohne sichtbare Stundensätze.

### Formular (`src/p3c.html`)
- Neue optionale Felder; die Angaben werden der Beschreibung vorangestellt: `[Objektart: Mehrfamilienhaus · Grösse: 6 Wohnungen · Intervall: Monatlich]`.
  Grund: das Wix-Formular «Offertanfragen» bleibt unverändert (Gratisplan: höchstens 10 Felder, heute 7).
- ReadyOS-Adapter: `parseObjekt()` → `anfrage.objekt {art, groesse, intervall, termin}`, Schema ergänzt.

### SEO (`tools/seo-pages.py`, `build.py --release`)
- Seiten: `immobilienservice-zuerich.html`, `-aargau.html`, `-zug.html`, `hauswartung.html`, `reinigung.html`, `gartenunterhalt.html`.
- Je Seite eigener Titel (≤ 80 Zeichen) und Beschreibung (≤ 170), canonical auf die eigene Adresse, JSON-LD `HomeAndConstructionBusiness`
  + `Service` + `BreadcrumbList`, eine H1, Links zu allen Leistungen, Regionen, Offerte, Impressum, Datenschutz.
- Keine erfundenen Ortslisten, Bewertungen, Preise oder Referenzen (t33 prüft das).
- Hinweis: Wix liefert eigene `robots.txt`/`sitemap.xml`; `sitemap-seiten.xml` wird nach dem Domainwechsel in der Search Console eingereicht.

## Tests

| Prüfung | Ergebnis |
|---|---|
| RISE (`tools/rise.py`, `tests/test_rise.py` inkl. 2 neue Referenz-Prüfungen) | gültig, 0 FAIL |
| t7 Seite | 68/68 |
| t22 Handy | 21/21 |
| t23 Einzelunternehmen/Startsperre | 22/22 |
| t24 Inhalte | 30/30 |
| t25 Premium | 25/26 – «Gebäude entdecken»-Scrollposition (216 px statt erwartet); **vorbestehend**, schon vor dieser Optimierung fehlgeschlagen |
| t31 Formular gegen nachgebildetes Wix (neu: Konfigurator) | 14/14 |
| t32 ReadyOS (neu: Konfigurator-Angaben) | 13/13 |
| t33 SEO-Seiten (neu) | 41/41 |
| t9 Interaktionen · t15 Velo · t21 Fertigstellung | 18/18 · 10/10 · 21/21 |
| t26 Videos | 16/18 – zwei Pause-Prüfungen («Pause-Taste hält an», «kein erneutes Autoplay»); **vorbestehend unzuverlässig**, schon im Ausgangsstand vor dieser Arbeit (Videos und ihr Code unverändert) |
| Lighthouse mobil, lokal ohne Kompression | Start: Perf 74 (CSS/JS unkomprimiert, 540 KB), sonst 100 – nicht repräsentativ für jsDelivr |
| Lighthouse mobil, lokal mit Brotli | Start 93/95 Perf, 100/100/100; SEO-Seite 100/100/100/100 |

Nicht erneut geprüft (unverändert gegenüber dem Live-Stand): 3D-Rundgang (t11, t14–t20, t27–t29), Web Component, iFrame-Embed.
Live-Messung erst nach Veröffentlichung möglich.

## Ehrliche Einordnung

- **Nichts veröffentlicht**, nichts generiert, keine Nachrichten verschickt. Die Live-Seite zeigt weiterhin den Stand vom 09.11.2026.
- **Versicherung CHF 5 Mio.** stammt aus den Betriebsdaten des Inhabers (Offerten-Leitfaden, Stand Herbst 2026) und erscheint öffentlich.
  Bitte Police bestätigen; sonst `rise.json → firm.insurance` auf `"[UNSPECIFIED]"` setzen (Zeile verschwindet).
- **Renovationen / Facility Management** sind neu formuliert, weil sie in der Leistungsliste des Auftrags stehen – Umfang bitte bestätigen.
- **Referenzen:** keine vorhanden → kein Abschnitt. Bewusst keine Platzhalter oder KI-Bilder.
- **Lighthouse ≥ 90** ist lokal mit Kompression erreicht; die Live-Werte (jsDelivr, Wix) können wegen Netz und Wix-Skript abweichen
  (zuletzt live 81–90 vor diesen Änderungen).
- **Immobilienverwaltung** ist nicht öffentlich angeboten (Voraussetzungen in `docs/KUNDENPROZESS.md`).

## Freigaben, die der Inhaber geben muss

1. **Veröffentlichen der Optimierung** (Startseite + 6 SEO-Seiten + Sitemap) auf der Wix-Headless-Seite – Ablauf in `docs/VEROEFFENTLICHUNG.md`.
2. **Higgsfield-Generierungen** (Anzahl, Modell, Credits) – `docs/HIGGSFIELD-PROMPTS.md`.
3. **Domainwechsel** www.immoready.ch – unverändert vorbereitet in `docs/DOMAINWECHSEL.md`.
4. Bestätigen: Versicherungssumme, Leistungsumfang Renovationen/Facility Management, Markenfarben.

## Belege

`docs/optimierung/`: Lighthouse-Berichte (JSON) und Bildschirmfotos (Ablauf 390/1440 px, Formular 390 px, SEO-Seite Zug, Personenkarte).

## Lieferung

- ZIP `immoready-website-2026-11-27.zip` (im Projektordner `/home/user/immoready`): Quellcode ohne Abhängigkeiten und Bilddaten-Arbeitsordner,
  `dist-release/site/` (fertige Website inkl. SEO-Seiten), dieser Bericht, `docs/` (Testberichte, Higgsfield-Prompts, Veröffentlichung, Domainwechsel).
- Git: Zweig `optimierung-2026-11` (gepusht).
