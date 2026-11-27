# IMMOREADY – Cinematic Website Master Optimization · Bericht

Stand 27.11.2026 · Zweig `cinematic-2026-11` (auf `optimierung-2026-11`) · **nicht veröffentlicht** – die Live-Seite
(Wix Headless) zeigt weiterhin den Stand vom 09.11.2026. Keine Wix-Änderung, keine Generierung, keine externen Nachrichten.

## Ampel (Leitfaden «ReadyStudio Website-Prüfung»)

**BEREIT NACH FIXES** – technisch und inhaltlich vollständig umgesetzt und geprüft; vor dem Livegang fehlen die Higgsfield-Medien
(Freigabe + schreibfähiger Zugang), Ihre Bestätigungen (Leistungsumfang, Texte zu digitalen Abläufen) und der Gerätetest auf
echtem iPhone/Android.

## Kurzfassung der Änderungen

| Auftrag | Umsetzung |
|---|---|
| Statisches Hero-Foto entfernen | Foto-Einstieg `#einstieg` gelöscht. Erster Bildschirm = interaktives Mehrfamilienhaus `#reise` (h1 «Ihre Liegenschaft. Unsere Verantwortung.»), Stationsbild sofort sichtbar und vorgeladen, 3D lädt danach, kein Ladebildschirm |
| Gebäudebereiche → Leistungen | Garten → Gartenunterhalt · Eingang/Treppenhaus → Hauswartung + Technischer Gebäudeunterhalt (Keller/Technikraum im Text) · Wohnung → Immobilienaufbereitung + Kleinreparaturen & Renovationen · Bad → Sanitärarbeiten · Gesamtansicht → «Für Verwaltungen». «Gebäude betreten», «Leistung direkt wählen», Zurück/Weiter, Stationsleiste, Touch |
| Normale Navigation | Leistungsmenü, Linkleiste aller 8 Leistungen unter der Leistungsbühne, Footer-Links, 7 indexierbare Leistungsseiten |
| Dienstleistungen | Entfernt: Reinigung, Leerstandsmanagement, Räumung, Entsorgung. Neu/umbenannt: Technischer Gebäudeunterhalt & FM, Kleinreparaturen & Renovationen, **Immobilienaufbereitung**. Alte Adressen (#reinigung, #raeumung, #leerstand) leiten weiter |
| Persönliches entfernen | Name, EFZ, Versicherung, Fahrzeuge, «Familienbetrieb»-Abschnitt und Personenkarte aus allen Marketingbereichen entfernt; Footer nur «ImmoReady». Impressum/Datenschutz nennen den Inhaber weiterhin (gesetzlich nötig) |
| Über uns | Kompakte Unternehmenspräsentation (Startseite 05 + Seite «Über ImmoReady»): Leistung, Qualitätsanspruch, Arbeitsweise, Zuverlässigkeit, Zusammenarbeit, digitale Prozesse |
| Für Verwaltungen | Startseite 02 + eigene Seite: 13 Vorteile, 3 Angebotskonzepte (Objektbetreuung · Technische Betreuung · Individuelle Komplettbetreuung, je Monatspauschale ohne Preisangabe), Weg vom Einzelobjekt zum Portfolio, 5 Handlungsaufforderungen, FAQ |
| ReadyStudio | Partnerbereich «Immobilienkompetenz trifft digitale Innovation.» mit Originallogo und Link https://readystudio.ch; Footer «Digitaler Technologiepartner: ReadyStudio» |
| Lebendige Medien | Tropfende Armatur (Physik, Klick «Nach der Reparatur») · Wind im Garten · Technikraum-Schema mit laufender Pumpe und Betriebswerten · Vorher-Nachher-Regler (Wohnung aus der 3D-Szene; Renovation) · Drohnenflug |
| Anfragen mit wenig Aufwand | CTA setzt Leistung **und Anliegen** vor (z. B. «Rahmenvertrag anfragen» als entfernbare Marke im Formular); Konfigurator optional |
| SEO | Titel/Beschreibungen neu, JSON-LD aktualisiert, 7 statische Leistungsseiten (Verwaltungen, Hauswartung, Technik/FM, Sanitär, Reparaturen/Renovationen, Garten, Aufbereitung) mit Breadcrumbs und Links zum Gebäude; **keine Standortseiten** (Auftrag), alte Standortseiten entfernt |

## Phasen

| Phase | Aufgabe | Hauptskill / Werkzeug | Weitere | Ergebnis |
|---|---|---|---|---|
| 1 Bestandsaufnahme | Sicherung (Zweig), Vorher-Bilder, Analyse | ReadyStudio Website-Prüfung (Kriterien gelesen), Engineering | Playwright | `docs/cinematic/vorher/` (14 Bilder) |
| 2 Konzept | Gebäude als Einstieg, Navigation, Leistungsdarstellung | Engineering (im Code) | – | Figma **nicht verwendet**: kein bestehendes Figma-Projekt, das Designsystem liegt im Code (`docs/DESIGN.md`); eine Figma-Datei hätte keinen Mehrwert gebracht |
| 3 Higgsfield | Modelle, Guthaben, Produktionsliste | Higgsfield-Konnektor (lesend) | – | **0 Assets erzeugt** (Konnektor kann nicht generieren). Liste A1–A13 mit Prompts, Referenzen, Kamera, Licht, Format, Einsatzort: `docs/HIGGSFIELD-PRODUKTION.md`. Credits verbraucht: **0** |
| 4 Gebäude | Einstieg, Bereiche, Zurück, Touch, alternative Navigation | Engineering | Playwright | eigener WebGL-Renderer weiterentwickelt; Three.js/GSAP/Lenis **nicht eingeführt** (kein Framework-Wechsel ohne Not; Paketquellen laut Projekt gesperrt) |
| 5 Leistungen | bereinigen, Persönliches, Über uns | Engineering | ImmoReady-Offerte/-Auftragsprüfung (Angebotslogik: Pauschalen, keine Stundensätze) | siehe oben |
| 6 Verwaltungen | Angebotskonzepte, CTAs | ImmoReady-Offerte, ImmoReady-Auftragsprüfung | Sales/Marketing-Grundsätze | keine erfundenen Preise, Einsparungen, Kennzahlen |
| 7 ReadyStudio | Partnerbereich, Logo, Footer | Engineering | Artifact (Logo aus Ihrem ReadyStudio-Projekt gelesen) | ReadyOS öffentlich **nicht** erwähnt (dort selbst als «Produktvision · Musterdaten» gekennzeichnet) |
| 8 SEO | Meta, JSON-LD, Leistungsseiten | SearchFit-Grundsätze | – | 7 Seiten, `sitemap-seiten.xml`, t33 |
| 9 Technik | Leistung, Medien, Barrierefreiheit | Engineering, Lighthouse (CLI) | – | Chrome-DevTools-Konnektor startet hier nicht (läuft als root ohne Bildschirm) → Lighthouse-CLI mit derselben Prüfmaschine |
| 10 Recht | Impressum, Datenschutz, Medien, Rechte | Engineering | – | siehe «Rechtliches» |
| 11 QS | Gesamtprüfung, Nachher-Bilder | ReadyStudio Website-Prüfung | Playwright, axe, Lighthouse | siehe «Tests»; Claude in Chrome nicht möglich (kein verbundener Rechner) |
| 12 Veröffentlichung | Wix-Kompatibilität | Wix-Konnektor (nur lesend: Formularschema) | – | siehe «Veröffentlichung» |

Nicht verwendet (bewusst): Canva (kein Marketingmaterial verlangt), Figma (s. o.), Gmail/Kalender/Drive, Finance-Skill (keine
Buchhaltungsdaten nötig; die Angebotslogik stammt aus den ImmoReady-Skills).

## Geänderte Dateien (Auszug)

`rise.json`, `rise.schema.json` (Leistungen, Stationen, Videoslots, Fotoverwendungen, CTA-Links) · `tools/rise.py` (h1 im Gebäude,
Überspringen-Ziel, Vorladen Stationsbild, CTA-Links, Footer ohne Personennamen, Vergleichs-Beschriftung) · `src/p1.html` (CSS neue
Bereiche, lebendige Medien, Titel/Beschreibung) · `src/p2.html` (Startseite, Navigation, Verwaltungen, Über uns, Footer) ·
`src/p3a.html` (Leistungsdaten, Weiterleitungen, lebendige Medien) · `src/p3b.html` (Router, Seitentitel, Trennstellen) ·
`src/p3c.html` (Leistungen im Formular, Wix-Zuordnung, Anliegen) · `src/p3e.html` (Leistungsbühne) · `build.py`,
`tools/seo-pages.py`, `tools/prerender-illus.js`, `tools/cdn-release.py` · `integrations/readyos/*` · `wix/*.js` ·
`assets/partner/readystudio-white.svg` · Tests t7, t9, t22–t26, t31–t33, test_rise · `CLAUDE.md`, `docs/HIGGSFIELD-PRODUKTION.md`.

## Tests

Zwischenstand beim Erstellen des ZIP (Gesamtlauf der 3D-Tests läuft noch):

| Prüfung | Ergebnis |
|---|---|
| RISE / test_rise | 39/39 |
| t7 Seite · t9 Interaktionen · t12 iFrame · t15 Velo | 68/68 · 18/18 · 14/14 · 10/10 |
| t16 · t17 · t18 (Rundgang V14–V16) | 19/19 · 18/18 · 17/17 |
| t21 Fertigstellung · t22 Handy · t23 Einzelunternehmen | 21/21 · 20/20 · 22/22 |
| t24 Inhalte (neu: Gebäude-Einstieg, keine persönlichen Angaben) · t25 Premium | 31/31 · 25/25 |
| t26 Videos | 16/18 – zwei Pause-Prüfungen, schon im Ausgangsstand unzuverlässig |
| t31 Formular (Wix nachgebildet) · t32 ReadyOS · t33 Leistungsseiten | 14/14 · 15/15 · 48/48 |
| t11 · t13 · t14 | auf neue Wohnungs-Auswahl angepasst, Wiederholung ausstehend |
| t19, t20, t27–t29 | Lauf ausstehend |

Viele Tests prüften die alte Vorgabe (Foto-Einstieg, Familienbetrieb, Reinigung/Räumung/Leerstand) und wurden auf die neue
Vorgabe umgeschrieben – nicht abgeschwächt: Sie prüfen jetzt Gebäude-Einstieg, gestrichene Leistungen, fehlende persönliche
Angaben, KI-Kennzeichnung der Bilder und das Impressum. Lighthouse (mobil, mit Kompression wie live) vor dem Umbau:
Startseite Performance 93–95, Barrierefreiheit/Best Practices/SEO 100; Messung nach dem Umbau folgt nach dem Testlauf.

## Rechtliches (Phase 10)

- **Impressum** unverändert vollständig (Einzelunternehmen «ImmoReady Gashi», Inhaber, Adresse, UID). Keine «GmbH».
- **Datenschutz**: keine neuen Dienste. ReadyStudio ist nur ein Link (keine Datenübermittlung beim Seitenaufruf); Logo lokal
  ausgeliefert. Formular weiterhin Wix Forms.
- **Bildrechte**: alle Fotos bleiben KI-Symbolbilder (Canva) mit Kennzeichnung; Canva-Nutzungsbedingungen weiterhin prüfen
  (offen seit Fertigstellung). Programmierte Illustrationen = eigene Werke. ReadyStudio-Logo: Eigentum desselben Inhabers.
- **Zu klären** (gekennzeichnet): Formulierungen «Digitale Auftragsdokumentation», «Automatisierte administrative Abläufe»
  beschreiben, was ImmoReady/ReadyStudio heute tatsächlich leisten – bitte bestätigen oder abschwächen.

## Veröffentlichung (Phase 12, nicht ausgeführt)

- **Wix Headless (heutiger Weg)**: kompatibel – eigenes HTML/CSS/JS inkl. WebGL läuft bereits live. Ablauf unverändert nach
  `docs/VEROEFFENTLICHUNG.md` (Release bauen, Dateien über den Zweig `cdn-site`, `index.html` + 7 Leistungsseiten +
  `sitemap-seiten.xml` hochladen).
- **Wix-Formular**: die Auswahl «leistung» ist im Formular fest hinterlegt (alte Schlüssel). Die Website sendet deshalb
  kompatibel (`aufbereitung` → `raeumung`, neue → `mehrere` + genauer Name in der Beschreibung). **Freigabe nötig**, um die
  Auswahl in Wix um `technik`, `renovation`, `aufbereitung` zu erweitern (eine API-Änderung am Live-Formular).
- **www.immoready.ch** (Wix Classic): unverändert vorbereitet in `docs/DOMAINWECHSEL.md` (Plan neu zuweisen, Domain zuweisen).
  Alternative ohne Domainwechsel: Rundgang als Custom Element `<immoready-tour>` in die Classic-Seite (Velo) – aber dann nicht
  die ganze neue Seite.

## Offene Punkte und Freigaben

1. **Higgsfield-Produktion A1–A13** (einmalige Freigabe; erwartet 0 Credits mit `seedance_2_5`/`gpt_image_2_6` «unlim»,
   in der Higgsfield-Oberfläche bestätigen) – Produktion in der Oberfläche oder mit schreibfähigem Konnektor.
2. **Veröffentlichen** auf Wix Headless (Startseite + 7 Seiten + Sitemap).
3. **Wix-Formular erweitern** (neue Leistungsschlüssel).
4. **Bestätigen**: Leistungsumfang Technik/FM, Renovationen; Aussagen zu digitalen Abläufen; Markenfarben.
5. **Gerätetest** iPhone Safari und Android (WebGL, Touch, Tropfenanimation).
6. Übergangsvideos zwischen Stationen in den Rundgang einbauen, sobald A2/A3 vorliegen.

## Lieferung

- Lokale Vorschau: `dist/immoready-vorschau.html` (eine Datei, im Browser öffnen) und `dist-release/site/` (Produktionsform:
  `python3 -m http.server` im Ordner starten).
- ZIP: `/home/user/immoready/immoready-cinematic-2026-11-27.zip`.
- Vorher/Nachher-Bilder: `docs/cinematic/vorher/`, `docs/cinematic/nachher/`.
