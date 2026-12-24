# CLAUDE.md – ImmoReady Website (Relaunch-Vorschau)

Kontext für Claude Code. Dieses Repository enthält eine **eigenständige Code-Vorschau** der neuen Website von
ImmoReady (Immobilienservice in Zürich und Aargau, Inhaber Ardit Gashi). Es ist **keine Wix-Integration**. Die
öffentliche Website https://www.immoready.ch (Wix, Classic Editor, Velo aktiv) bleibt unverändert, bis der
Inhaber ausdrücklich freigibt.

## Verbindliche Regeln (immer einhalten)

- **Nichts veröffentlichen** und keine Domain oder Live-Website ändern ohne ausdrückliche Freigabe. Keine
  Wix-Custom-Embeds anlegen (sie wären sofort live). Bestehende Wix-Anfragen, Kontakte und Buchungen nie anfassen.
- **Original-Logo** (`assets/logo_orig.png`, transparentes PNG, Seitenverhältnis 1.318) nie neu zeichnen,
  umfärben, verzerren, beschneiden oder mit Filtern bzw. Leuchteffekten versehen. Immer auf hellem Grund
  (Ivory #FCF8F5) in Kopf und Footer; ein Klick darauf führt zum Seitenanfang.
- **Markenfarben** (aus dem Logo abgeleitet): Ivory #FCF8F5, Paper #F3EDE6, Ink #3B3A39, Graphit #302E2C,
  Night #252321, Sand/«lime» #DCC5A8, Sand dunkel #B39674, Akzenttext #7E6343 (AA-Kontrast). Keine neuen
  Neon- oder Fantasiefarben. Schrift: nur Archivo (Google Fonts).
- **Sprache:** Schweizer Hochdeutsch, «ss» statt «ß», Sie-Anrede, kurze konkrete Texte.
- **Nichts erfinden:** keine Bewertungen, Preise, Garantien, Fachbewilligungen, Notdienst- oder
  24/7-Versprechen, Referenzen, Kundenlogos, Teammitglieder oder Firmengeschichte. ImmoReady nicht automatisch
  «GmbH» nennen.
- **Rechtsform (Stand 08.11.2026): Einzelunternehmen «ImmoReady Gashi»**, Ostring 6, 8105 Regensdorf, UID CHE-437.026.042,
  Inhaber Ardit Gashi (Angaben und Livegang-Freigabe des Inhabers). Die GmbH ist weiterhin geplant und darf öffentlich nicht als
  gegründet erscheinen («GmbH» in öffentlichen Texten gesperrt). Alle Unternehmensangaben nur in `rise.json → firm.company`
  (`status` in_gruendung|einzelunternehmen|eingetragen, Firmenname, Sitz, Adresse, UID, Handelsregister, Vertretung, MWST,
  `foundingConfirmed`, `goLiveApproved`, `approvals`); Impressum, Datenschutz, Kontakt und Footer werden daraus erzeugt
  (`firm_markup`). Handelsregister und MWST sind offen und erscheinen nicht – nichts erfinden. Freigaben des Inhabers:
  Rechtstext-Entwürfe und gekennzeichnete KI-Symbolbilder (`approvals`). Startprüfung `python3 tools/rise.py --launch`;
  `python3 build.py --release` baut die öffentliche Fassung nach `dist-release/` (ohne Demo-Banner, Prüfhinweise, Umsetzungsmappe,
  mit Wix-Forms-Anbindung); `dist/` bleibt die private Vorschau mit `noindex` und Demo-Formular. Details: `docs/VEROEFFENTLICHUNG.md`.
- **Familienbetrieb, Qualifikation:** ImmoReady ist ein Familienbetrieb (`firm.businessType`). Bestätigte Qualifikation: nur
  Fachmann Betriebsunterhalt EFZ (WSF wurde auf Wunsch des Inhabers entfernt und darf nicht wieder erscheinen; Schema und Regeln sperren es).
  Funktion von Ardit Gashi in der GmbH erst nach Bestätigung nennen; bis dahin «Ihr Ansprechpartner».
- **Kontakt:** 078 630 93 33 · info@immoready.ch · Zürich und Aargau.
- **Bilder:** Bildflächen nur über `rise.json → assets.photos` (ID, Motiv, Status ki-symbolbild|eigen|stock|fehlt, Quelle, Lizenz,
  Bildnachweis); Datei `assets/photos/<id>.jpg` ersetzt das Übergangsbild beim Build (`build.py → photos()`), Impressum-Bildnachweis
  wird erzeugt (`photo_credits`). Fotoliste: `docs/FOTOLISTE.md`. Kein Stock- oder KI-Porträt.
  KI-Bilder (Canva) und die 3D-Szene sind Illustrationen und werden als solche gekennzeichnet
  («Symbolbild» – seit 29.11.2026 ohne den Zusatz «KI» auf dem Bild; Rundgang: «Illustrative Visualisierung · kein Referenzobjekt» aus `rise.json → tour.scene.label`).
  Sie dürfen nie als echte Objekte, Kundenreferenzen, Mitarbeitende oder Vorher-nachher-Ergebnisse erscheinen.
- **Formular:** Vorschau im Demo-Modus. Release: Wix Forms auf der neuen Wix-Headless-Seite «ImmoReady»
  (`rise.json → wix.forms`: öffentliche OAuth-Client-ID und Formular-ID «Offertanfragen», anonymer Besucher-Token, `sendWixForm` in
  `p3c`), ohne Foto-Upload (Plan ohne Datei-Upload; Hinweis auf E-Mail). Erfolgsbestätigung nur nach Speicherung mit Referenz.
  Leistungsumfang von Technik/FM, Kleinreparaturen & Renovationen und Sanitär (inkl. der fünf Detailarbeiten) hat der Inhaber am 13.12.2026
  bestätigt; die Sanitär-Detailleistungen sind seither öffentlich. Neue, unbestätigte Punkte weiterhin mit `'tbc'` in `S[...].scope` markieren.
- **Leistungen (seit 27.11.2026, Auftrag «Cinematic»):** Hauswartung (wichtigste) · Technischer Gebäudeunterhalt & Facility
  Management (`technik`) · Sanitärarbeiten · Kleinreparaturen & Renovationen (`renovation`) · Gartenunterhalt ·
  Immobilienaufbereitung (`aufbereitung`) · Fotografie, Drohne & 360° · Bewertung & Vermittlung. **Öffentlich entfernt:**
  Reinigung, Leerstandsmanagement, Räumung, Entsorgung als eigene Leistung (alte Adressen leiten weiter: `ALIAS` in `p3a`).
  Das Wix-Formular kennt nur die alten Schlüssel (feste Auswahl) → `WIXKEY` in `p3c` (aufbereitung→raeumung, neue→mehrere +
  Zeile «Leistung: …»); ReadyOS akzeptiert alte und neue Schlüssel.
- **Geschäftsführung und Standorte (Auftrag des Inhabers, 23.12.2026):** Auf «Über ImmoReady» steht nur Ardit Gashi als «Geschäftsführer und Inhaber»
  (`rise.json → team.members`, ein Platz, ohne Foto bis ein eigenes vorliegt; keine weiteren Plätze). Standorte aus `rise.json → firm.locations`
  (`locations_markup`): Regensdorf, Ostring 6 (Hauptsitz) · Würenlos, Haldeweg 17 · Suhr, Bahnhofstrasse 12 · Cham, Hinterbergstrasse 17 · «und weitere
  Standorte» – auf «Über ImmoReady» und «Kontakt»; Postleitzahlen nicht ergänzen ohne Angabe. Rechtlicher Sitz bleibt `firm.company.address`.
- **Sonst keine persönlichen Angaben in Marketingbereichen:** Name des Inhabers nur im Bereich «Geschäftsführung», keine Qualifikation, keine Versicherung
  (`firm.insurance` bleibt intern), Footer nur Marke. Impressum und Datenschutz nennen den Inhaber (gesetzlich nötig).
- **Technologiepartner ReadyStudio** (https://readystudio.ch, Logo `assets/partner/readystudio-white.svg` unverändert aus dem
  ReadyStudio-Projekt). ReadyOS öffentlich erst nennen, wenn Funktionen produktiv verfügbar sind.
- **Ehrlich berichten:** Keine Nutzung, Integration oder Prüfung behaupten, die nicht stattgefunden hat.
- **Bedienung:** Keine Magnet-Effekte, kein eigener Cursor, kein Abfangen des Mausrads, kein Festhalten in der
  Szene. «Tour überspringen» und «Offerte anfragen» sind immer erreichbar. Informationen nie nur bei Hover.

## Aufbau

**Startseite (Cinematic, 27.11.2026):** interaktives Mehrfamilienhaus `#reise` als **erster Bildschirm** (Titel der ersten Station =
h1, kein Foto-Einstieg, «Tour überspringen» → `#leistungswelt`) · 01 Leistungen `#leistungswelt` (+ normale Links) · 02 Für
Immobilienverwaltungen `#fuer-verwaltungen` · 03 Hauswartung · 04 Sanitärarbeiten (Tropfen) · 05 Über ImmoReady `#ueber-immoready` ·
06 Technologiepartner `#readystudio` · 07 Ablauf `#ablauf` · 08 Karriere `#karriere` (aus `rise.json → careers`) · 09 Häufige Fragen ·
Kontakt/Offerte `#anfrage` · Footer (Link «Karriere»). Kein eigener Abschnitt «Einsatzgebiet». Leistungsseiten: Was wir übernehmen ·
Geeignet für · Das hilft bei Ihrer Anfrage (`INFO` in `p3b`) · So geht es weiter. Formularbestätigung in Stufen (übermittelt, gespeichert,
Benachrichtigung nur bei `notified: true`). Prüfung: `tests/t24-inhalte.js`.

**Lebendige Medien (`p3a`, `ILLU.drip|wind|tech|renov|ba|aerial`, `liveInit`):** programmierte, dezente Bewegung – Tropfen mit
Schwerkraft am Sanitär-Symbolbild (Klick «Nach der Reparatur»), Wind nur in Baumkrone und Gräsern (SVG-Verzerrung, nicht ≤ 640 px),
Technikraum als gekennzeichnete Schema-Illustration, Vorher-Nachher-Regler (Wohnung aus der 3D-Szene, Renovation als Illustration).
Nur sichtbar = aktiv (IntersectionObserver), «Bewegung reduzieren» = ruhig. Higgsfield-Produktion: `docs/HIGGSFIELD-PRODUKTION.md`.
SEO-Seiten (Release): `tools/seo-pages.py`, 7 Leistungsseiten, keine Standortseiten. Bericht: `IMMOREADY_OPTIMIZATION_REPORT.md`.

**Cinematic Final (27.11.2026):** Freigabe je Release in `rise.json → release` (`release_check`; `--launch` und `tools/cdn-release.py`
sperren, `build.py --release` baut nur den Kandidaten). `dist-release/cdn/` ist nicht mehr im Repo (Live-Stand 09.11.:
`docs/rollback/live-2026-11-09/`); Konsistenz: `python3 tools/release-check.py`. **Medienrundgang** `src/tour/tour-media.js` +
`rise.json → tour.media` (`media_files`, `media_markup`): ersetzt den 3D-Rundgang, sobald zu allen 7 Szenen
`assets/tour-media/<key>.jpg` und `-hoch.jpg` vorliegen (Übergänge `<von>-<nach>.mp4`); `IR_MEDIA`/`IR_NO_MEDIA`/`IR_LIVEMEDIA` für Tests.
Videos der Leistungen: `assets/media/sanitaer|technik.mp4` (`LIVEV`). Bilder: `assets/photos/<id>.jpg` (seit 28.11.2026 Canva-KI, siehe «Bildproduktion»).
Verwaltungsformular `buildVw()` in `p3c` (`#verwaltungsanfrage`). Stand der Bilder: `python3 tools/bild-inventar.py`;
Produktionspaket: `python3 tools/higgsfield-paket.py`. Prüfung: t35.

**Premium (16.10.2026):** Einstieg «Ihre Liegenschaft. / Unsere Verantwortung.», «Gebäude entdecken» → `#reise`. Tokens `--page-max/--page-gutter/--space-section/--radius-media/--dur-*` (Schicht «V14 Premium» in `p1`; `--max`/`--gut` zeigen darauf). Aktionen ≥ 48 px, Hover nur als Schatten (keine Verschiebung). Pixelbudget im Kern (`opts.maxPixels`, 2 Mio.). Videos «Im Alltag» vor `#reise` aus `rise.json → assets.videos` (`videos_markup`, nur mit Datei öffentlich, Stock = «Symbolvideo» mit Nachweis). Aufnahme: `npm run aufnahme`, Abnahme: `node tools/abnahme-premium.js` + `python3 tools/abnahme-premium-collage.py`. Prüfbuild in anderem Ordner: `IR_RISE=<json> IR_DIST=<ordner> python3 build.py`.

**Korrektur 3D-Reise (16.10.2026):** Route seit V17 unverändert zusammenhängend (jetzt 32 Stützpunkte: neuer Schwenk p 0,405 auf den
Treppenlauf, ≤ 35° je 1 % – `routeStats`). Spiegel: echte Spiegelung auch durch die Badtür (`mirrorVisible` bis x 7,6, mit Hülle und
Himmel, GPU volle Auflösung). Belichtung Wohnung gezielt angehoben (`expoTarget(ins, e)`). Waschtisch mit schlankem Rand (Licht neu
gebacken, alle Stationsbilder neu). Handy/niedrige Bildschirme: Bilder zuerst, «3D-Ansicht starten» (`[data-3d]`, `start3D()`/`stop3D()`,
Klasse `jr-3d`, Stationsmodus im Bildrahmen); Rückfall bei Bildzeit-Median > 60 ms (`TOO_SLOW`; Tests: `IR_PERF_MS`, `IR_NO_PERF_FALLBACK`).
Letzte Station: «Tour erneut starten» (`goTo: 0`), keine automatische Wiederholung. Bericht `docs/reise/BERICHT-REISE.md`, Prüfung t27.

**Realismus-Auftrag (17.10.2026):** Schmutz → sauber im Material-Shader (`DIRTF`/`DIRTM`, bis 6 Zonen aus `rise.json → tour.cleaning`:
Box in Weltkoordinaten, Art kalk|wasser|staub|laub|schlieren, Wischrichtung, fester Startwert, Fortschrittsbereich, optional `walk`
(Laufwege), `entry`, `range`; Zustand nur aus `ps`, vorwärts = rückwärts; Rauschen aus kachelbarer Textur `mkNoise()`, Einheit 6). **Leistung:**
Der Shader wird aus den Zonen erzeugt (`dirtSrc`, je Zone nur ihre Art), Variante je naher, nicht sauberer Zonen (`dzProg`, Sichtweite `dzR`
mit weicher Ausblendung), sonst Programm ohne Schmutzschicht – eine allgemeine Schleife kostete in SwiftShader das 4–5-Fache je Bild. Vergleich an der
Station «Vorher · Nachher · Reinigungsfortschritt» mit Hinweis «kein Kundenergebnis» (`_cmp` in `tools/rise.py`, `compare()`), Bildmodus
mit `<still>-vorher(-hoch).webp` (`render-stills.js`). Licht: Tageslicht Standard, Dämmerung umschaltbar (`tour.light`, `setDaylight`,
`[data-light]`; t16 prüft die Dämmerung, t28 das Tageslicht). Demo-Rundlauf ≈ 48 s nur auf Knopfdruck (`tour.demo`, `demoAt/demoSeek`,
`[data-demo]`, Naht vor der Hecke, Zeit nach Weg und Drehung, nicht bei «Bewegung reduzieren»). Aufnahme `npm run aufnahme:demo`,
Belege `docs/realismus/` (STATUS.md, Collagen `python3 tools/realismus-collage.py`, Bilder `node tools/realismus-bilder.js`), Prüfung t28.

**Überarbeitung 2 (18.10.2026):** Bühne im Scrollmodus unter dem sichtbaren Kopf (`--hdrv` = `--hdrh` − 36 px bzw. − 26 px ≤ 980 px;
`render-stills.js` setzt `--hdrv:0` und bricht bei falscher Bühnengrösse ab). Stationstexte in einer Rasterzeile `minmax(0,1fr)`, niedrige
Desktops (≤ 820 px hoch) und Nahansichten (`jr-close`) kompakt (440 px). **Bildausschnitt in Bildpunkten:** `keyframes[].fit` (0–1) weitet
auf Bühnen höher als 623 px (1280×720 unter dem Kopf) den Bildwinkel, damit ein Motiv zwischen Stationstext und Stationsleiste bleibt
(nur Querformat; Bad 0,73/0,752/0,772). Beschriftungen nur ohne Überschneidung (ganze Textspalte, Stationsleiste, Bedienleiste,
untereinander) und innerhalb der Bühne (`.off`). Vergleich im 3D nur, wo ein «Vorher»-Bild derselben Ansicht existiert (`jr-cmp-nov3`).
«Details ansehen» (`[data-view]`, `jr-clean`, `setDetailsView()`) nimmt erklärende Überlagerungen zurück. Demo-Naht: Text aus (`jr-seam`).
Schmutz aus der Entstehung: `tour.cleaning.zones[].focus` ([x, y, z, Radius, Gewicht], erster = Hauptort) und `wipeTo` (Wischweg zum
Ort, z. B. Ablauf); Nasskante je Material (`wk` in `dirtSrc`). **Tageslicht mit Richtung:** `licht.json` hat 4 Bytes je Eckpunkt
(ao, lv, **Sonnensichtbarkeit** sv, **Himmel durch Öffnungen** ws innen); `bakeOne(q,n,m,spec,ao,lv,sv,ws)`, `WSREF` 2 % (Verteilung mit
`WS_STATS=1 node tools/bake-light.js`), Sonnenglanz aussen im Schatten aus (Glanzfarbe trägt sv). Vorder-/Seitenfassade 17 cm gerastert.
Aussenbeläge aus einzelnen Platten (`slabs()`), Parkett-Längsfugen je Pixel, Beete in Gruppen (`drift()`, `foot()` Bodenkontakt),
Mähstreifen im Rasen. Handy/Bildmodus: Vergleich direkt am Bild (`.jr-cmpo`, `cmpoSync`). Stationsbilder ohne fit (`IR_NO_FIT`).
Beurteilungsbilder: `node tools/beurteilung-bilder.js` (`PUNKTE=5-bad`); Belege: `node tools/bad-zustaende.js`, `node tools/vergleich-3d.js`,
`node tools/demo-dreimal.js` (Echtzeit-Wiedergabe, drei Durchläufe, Naht-Text), `python3 tools/ueberarbeitung2-collage.py`. Prüfung `tests/t29-buehne.js`,
Bericht `docs/realismus/STATUS.md` (Überarbeitung 2).

**Optimierung (27.11.2026, Zweig `optimierung-2026-11`, nicht live):** Einsatzgebiet Zürich, Aargau und Zug. Leistungstexte erweitert
(Facility Management in Hauswartung, Kleinreparaturen in Sanitär, Renovationen/Entsorgung in Räumung, Bewertung in Vermarktung);
Immobilienverwaltung nur als geplanter Bereich in `docs/KUNDENPROZESS.md`. Ablauf mit 8 Schritten (Anfrage → Betreuung) und Box
«Laufende Betreuung zum Monatspreis». Versicherung aus `rise.json → firm.insurance` (Platzhalter `<!--{{INSURANCE}}-->`). Referenzen
nur aus `rise.json → references.items` (Schema: `customerApproval: true`, Foto `status: eigen`; leer = kein Abschnitt).
Projektkonfigurator im Formular (Objektart, Grösse, Intervall, Wunschtermin) als erste Zeile der Beschreibung `[… · …]`, ReadyOS-Adapter
liest sie als `anfrage.objekt`. SEO-Seiten je Region und Kernleistung: `tools/seo-pages.py` (Release) → 6 HTML + `sitemap-seiten.xml`.
Google Fonts in der Release-Fassung nicht blockierend. Prüfungen: `npm run test:release` (t31, t32, t33). Doku: `docs/DESIGN.md`,
`docs/HIGGSFIELD-PROMPTS.md` (nichts generiert), `docs/KUNDENPROZESS.md`, Bericht `IMMOREADY_REPORT.md`.

**Bildproduktion (28.11.2026):** Alle Bildflächen und die 7 Szenen des Rundgangs sind **mit Canva (KI) neu erzeugt** – nicht mit
Higgsfield (Konnektor nur lesend; nie als Higgsfield ausgeben). Die früher in `src/p3a.html` eingebetteten Canva-Bilder sind entfernt
(`var PH={}`); jede Fläche braucht `assets/photos/<id>.jpg` (`build.py → photos()` bricht sonst ab), Herkunft und Canva-Medien-ID in
`rise.json → assets.photos`. Neue Flächen: `renovation`, `technik`, `vorher` (Vorher-Nachher-Regler: `vorher` + `reinigung`, deckungsgleich).
Der Bild-Rundgang (`assets/tour-media/<key>.jpg` 1920×1080 + `-hoch.jpg` 960×864, Zuschnitt 10:9) ist damit der Einstieg der Seite.
**Betreten ohne Video:** `scenes[].fx` (zoom|door|pan|down, rückwärts `back`) – `enter()` in `tour-media.js`, Klassen `fx-leave/fx-enter`,
Ursprung = Hotspot (`--ox/--oy`), ruhige Kamerabewegung `mtDrift`; bei «Bewegung reduzieren» nichts davon. Hotspots so setzen, dass sie
bei 1440×900 und 1280×720 weder Text noch Navigation berühren (t36 prüft das). Tropfen: `SP`/`FL`/`K` in `dripSetup` gehören zum Bild
`sanitaer` (1920×1080) – bei Bildwechsel neu messen. Volle Auflösung aus Canva: je Bild ein eigenes Design (`create-design` mit einer
Referenz, 16:9) → `export-design` JPG 1920; mehrere Bilder in einem Design ergeben dekorierte Seiten (unbrauchbar).
**Tests:** `npm test` = `tests/run-all.sh`: `dist/` (Bild-Rundgang: t36, t35, …) und `dist-3d/` (`IR_NO_MEDIA=1`, Variable `IR_3D`) für alle
Prüfungen des 3D-Rundgangs bzw. des früheren Seitenaufbaus. Die Komponente `<immoready-tour>` und die iFrame-Einbettung bleiben 3D.

**Higgsfield-Bildproduktion (21.12.2026, ersetzt die Canva-Bilder):** Alle 11 Bildflächen und die 8 Szenen + Zwischenbild des Rundgangs sind
mit **Higgsfield** (Modell `nano_banana_3`, 2k) neu erzeugt: ein einheitliches sandfarbenes Mehrfamilienhaus mit Natursteinsockel (Sand-, Stein-,
Salbeitöne, Tageslicht). Originale 1920×1080 in `docs/cinematic/higgsfield/` (gleiche Dateinamen wie `docs/cinematic/canva/`, das als frühere Fassung
bleibt); `tools/bilder-optimieren.py` liest jetzt daraus (`HOCH` = Lage des Hochformat-Zuschnitts je Szene). Die Szenen sind Neufassungen mit dem
**Bildaufbau der Canva-Bilder** (Referenzbild), deshalb gelten Hotspots, Blickpunkte und die Tropfen-Koordinaten unverändert (nachgemessen). Neu im
Motiv: `hero`/`abschluss` (Strassenansicht), `luft`, `karriere` (Heckenschere auf Natursteinmauer), `renovation` (Hände am Türband), `technik`.
Herkunft je Bild: `rise.json → assets.photos` (`source` Higgsfield, `sourceId` = Auftrags-ID). Bildnachweis nennt Higgsfield und «KI-generiert».
Keine Videos erzeugt (ein 5-s-Clip kostet 35 Credits – nur nach Freigabe). Nicht veröffentlicht; `release.approved` bleibt false. Bericht:
`docs/HIGGSFIELD-PRODUKTION.md` (Nachtrag 21.12.2026).

**Übergangsvideos und Kennzeichnung (21.12.2026, Entscheid des Inhabers; die hier beschriebene Videotechnik der Fahrt ist seit 23.12.2026
durch Bildfolgen ersetzt – siehe «Fahrt auf dem Handy»):** Auf Bildern und Videos steht **kein Schildchen mehr** – weder
«Symbolbild» noch «Illustrative Visualisierung · kein Referenzobjekt/kein Kundenergebnis» (auch nicht im Alt-Text «Symbolbild»/«KI»). Der Hinweis
steht **nur im Impressum** (`photo_credits`: KI-generiert mit Higgsfield, keine realen Objekte, kein Referenzobjekt, kein Kundenergebnis) und darf
dort nicht entfallen; t37 prüft beides. Das hebt die früheren Regeln zur sichtbaren Kennzeichnung auf (der 3D-Rundgang in `dist-3d/` und der
Komponente trägt sein Schildchen weiter). **7 Übergangsvideos** `assets/tour-media/<von>-<nach>.mp4` (Higgsfield `seedance_2_6`, 720p, 5 s, erstes Bild =
Szene A, letztes = Szene B; kodiert `ffmpeg -an -c:v libx264 -preset slow -crf 25 -g 1`, jedes Bild ein Schlüsselbild). `tour-media.js`: Clips werden
nach dem Laden der Reihe nach als Blob geholt (`fetchClip`/`prefetch`, Springen ohne Nachladen; lokal geöffnet oder eingebettet = direkt), `renderClip`
fährt sie über die Scrollposition, darunter liegt das passende Standbild, an den Rändern kurze Überblendung; `data-hx` (`tour.media.hochX`) legt das Video
auf dem Handy wie den Hochformat-Zuschnitt. Weiche Nachführung der Position (`update`, kein Abfangen des Mausrads). **Gleitfahrt** `glide(i)`: Knöpfe
(«Gebäude betreten» → Eingangshalle, Weiter/Zurück, Punkte, Stationsleiste) fahren ruhig per `scrollTo`; jede Eingabe hält sie an. Einzeldatei-Vorschau
verweist für Videos auf `site/assets/tour-media/`. **Flüssige Fahrt (22.12.2026):** vorwärts spielt das Video selbst (`play()`,
`playbackRate` hält es an der Scrollposition), rückwärts/im Stand wird `currentTime` gesetzt; Tempogrenze im Clip `limit(d)` (2,5-fach, ab Rückstand
0,5 Bühnenhöhen ohne Grenze); Gleitfahrt 2500 ms je Bühnenhöhe; `state().lag` = Rückstand des Bilds – Tests warten darauf (`settle` in t38).
Messung der Bildfolge: `requestVideoFrameCallback` (vorher rund 111, jetzt rund 300 von 363 Videobildern bei «Gebäude betreten»). **Natives Abspielen in beide Richtungen (22.12.2026, nach Rückmeldung «ruckelt noch»):** Clips bewegungskompensiert auf 60 Bilder/s
(`ffmpeg minterpolate`, `-g 60`, faststart), je Übergang zusätzlich die **rückwärts kodierte Datei** `<nach>-<von>.mp4` (14 Dateien). Zwei Videoelemente
(`.mt-video` vorwärts, `.mt-video-r` rückwärts; `E[]`, `manage`, `assign`): das Video läuft als normale Wiedergabe in festen Tempostufen 0,5/1/2/4
und gibt den Takt (X folgt `currentTime`), gespult wird nur im Stand; ab etwa 4,6 s Rückstand im Clip übernimmt der Bildübergang ohne Video (`fast`).
`state()` meldet `playing`, `rate`, `fast`, `rev`. Messung: 445–528 Videobilder je Gleitfahrt über drei Stationen, Abstand im Median 17 ms.
**Videos «Im Alltag»** `assets/videos/garten|treppenhaus|wohnung|sanitaer.mp4` (+ `.jpg`): Higgsfield, Status `ki-symbolvideo` in `rise.json → assets.videos`
(ohne Schildchen, Hinweis im Impressum; nur Hände, keine Gesichter). Kosten bisher 455 Credits. Dazu zwei Schleifenvideos der Leistungen
`assets/media/sanitaer|technik.mp4` (+ Standbilder `.jpg`, `build.py → live_videos`; t36 prüft `.live-dripv`). Kosten: 315 Credits. Bericht: `docs/HIGGSFIELD-PRODUKTION.md` (Nachtrag 2).

**Auftrag 29.11.2026 (Realismus, Kennzeichnung, Team):** Auf den Bildern steht seit Entscheid des Inhabers nur noch **«Symbolbild»** bzw.
«Illustrative Visualisierung · kein Referenzobjekt/kein Kundenergebnis» – **ohne «KI»** (auch Alt-Texte). Der Hinweis «KI-generiert, keine realen
Objekte» bleibt im Impressum (`photo_credits`); er darf nicht entfallen. Originale der Bilder: `docs/cinematic/canva/` (1920×1080);
`python3 tools/bilder-optimieren.py` erzeugt daraus `assets/tour-media/*.webp` (+ `-hoch`) und `assets/photos/*.jpg`. Aussenansicht, Wohnung
und «vorher» am 29.11. neu erzeugt (frühere Fassungen `alt-*-v1.jpg`). **Team:** `rise.json → team.members` (6 Plätze, `[UNSPECIFIED]`),
`team_markup(d, release)`; leere Plätze nur in der Vorschau (`review-only`), öffentlich nur ausgefüllte; Fotos nur `assets/team/`, nie KI/Stock;
Anleitung `docs/TEAM.md`. **Gesamtprüfung:** `node tools/site-audit.js [ordner]` (alle Seiten × 5 Breiten: Konsole, Anfragen, Bilder, Überlauf,
Link-Ziele, axe, «KI» sichtbar) – muss 0 Befunde melden; Prüfung t37. Leistungsbühne: verdeckte `.sx-layer` sind `inert`.

**Scrollfahrt (03.12.2026):** Der Einstieg `#reise` ist scrollgesteuert. `src/tour/tour-media.js` rechnet aus der Scrollposition **einen**
Fortschrittswert x (Einheit = Höhe der Bühne); daraus folgen Bild, Bewegung, aktive Station, Beschriftung, Navigation, Fortschrittsbalken.
`.mt` ist um die Länge der Fahrt höher (JS setzt die Höhe), `.mt-pin` steht (`position:sticky`, Höhe = sichtbare Fläche unter `--mt-off`).
Klicks/Tasten/Stationssprünge scrollen nur (`go()` → `scrollTo`, bei Sofortsprung `behavior:'instant'`, weil `html` weich scrollt) – kein
zweiter Zustand, kein Abfangen von Mausrad oder Touch, kein Fokuswechsel. Zeitachse: Halt je Bild + Übergang zum nächsten (`F[]`, `first[]`).
Bewegung je Szene `fx` (zoom|door|pan|down|out), Blickpunkt `focus`/`focusM`; **Zwischenbild** `scenes[].bridge` (heute `eingang-tuer`: offene Tür
zwischen Eingang und Halle). 8 Szenen (neu `abschluss` = Bewertung & Vermittlung), alle 8 Leistungen sind aus der Fahrt erreichbar; Hotspots mit
`goTo`, `service` oder `href`. Nur das erste Bild hat `src`, die übrigen `data-src` (laden ±2 Bilder um die Position, `decode()` vor dem
Einblenden); Leistungsbilder `loading="lazy"`. Übergangsvideos `<von>-<nach>.mp4` (nur aufeinanderfolgende Szenen) werden über `currentTime`
gefahren. Ruhige Darstellung (`.mt-static`): «Bewegung reduzieren» und Fensterhöhe < 430 px. Beschriftungen liegen gestapelt in einer
Rasterzelle (`aria-hidden` + `inert` statt `hidden`), damit nichts springt. Prüfung `tests/t38-scrollfahrt.js` (echte Medien, über HTTP),
`t35` (Testclips), Messung `node tools/fahrt-messung.js <site>` (Vorher/Nachher in `docs/scrollfahrt/`). **Referenzen:** `references.items` →
Bericht auf der Leistungsseite (`<template data-ref>` + `renderService`), Link «Ausgeführtes Projekt ansehen» an der Station, Karte auf der
Startseite; Fotos nur `assets/referenzen/`, Anleitung `docs/REFERENZEN.md`, Prüfung `t39`. Hotspots/Fokus bei Bildwechsel neu setzen.

**Fahrt auf dem Handy (23.12.2026, Auftrag «Masterprompt»; ersetzt die Videotechnik der Fahrt vom 21./22.12.):** Die Übergänge laufen
als **Bildfolgen auf einem Canvas** (`canvas.mt-film`), nicht mehr über `<video>` (`.mt-video`, `fetchClip`, Tempostufen und die 14 MP4 in
`assets/tour-media/` gibt es nicht mehr). Je Übergang `assets/tour-media/<von>-<nach>.m1.bin/.m2.bin` (Handy ≤ 700 px: 720×648, 100 Bilder)
und `.d1.bin/.d2.bin` (Tablet/Desktop: 1280×720, 150 Bilder), Kopf `IRSQ`; Teil 1 = jedes 4. Bild (damit ist der Übergang schon fahrbar),
Teil 2 = der Rest. Erzeugen: `python3 tools/fahrt-sequenzen.py` aus `docs/cinematic/higgsfield/clips/<von>-<nach>.mp4` – das erste und das
letzte Bild der Folge IST das Standbild der Station (Ausschnitt, Helligkeit und Kamerabewegung angeglichen; Passung je Rand in
`docs/scrollfahrt/raender.json`); `--roh` für die Prüfclips in `tests/fixtures/tour-media`. **Laden** (`wants()`/`queue()`/`load()`):
höchstens zwei Abrufe, zuerst der aktuelle, dann der vorherige, bei guter Verbindung Teil 1 des nächsten Übergangs; Datensparmodus und 2G
laden keine Bildfolge (Standbild-Übergänge `fx`), 3G oder gemessen langsam nur Teil 1 (`net()`); drei Versuche; ein Abruf, der 15 s kein
Byte liefert, wird abgebrochen. Höchstens `CAP` = 24 dekodierte Bilder (16 bei ≤ 2 GB). Über `file:` (Einzeldatei) nur Standbild-Übergänge.
Film oder Standbild wird beim Eintritt in den Übergang entschieden (`seqC`/`stillC`); trifft die Folge ein, während man im Übergang steht,
blendet der Film weich ein – ein verspäteter Clip ändert nie Station, Lage oder Beschriftung. `state()`: `clip`, `film`, `still`, `cache`,
`seqs` ([Schlüssel, Teil 1, Teil 2, geladene Bilder, Bilder, …]; 0 offen, 1 lädt, 2 da, −1 gescheitert), `net`, `lag`, `moving`, `imgs`.
**Stationen 01–08** (Gebäude · Garten · Eingang · Treppenhaus · Wohnung · Bad · Technikraum · Vermittlung): Nummern aus einem CSS-Zähler in der
Stationsleiste; «Im Alltag» nimmt Nummer, Name und Sprungziel aus `rise.json → assets.videos.slots[].scene` (der Clip «Hauswartung im
Treppenhaus» gehört zu 04). «Im Rundgang ansehen» (`[data-mt-go]` → `__MT.show(i)`) springt sofort an die Station (`go(i, {instant})`,
`settle()` stellt die Lage einmal nach, Fokus auf dem Stationsknopf). «Tour überspringen» und jedes Sprungziel ausserhalb der Fahrt führen
sofort hin und beenden eine laufende Gleitfahrt (`hashchange` in `tour-media.js`; gleicher Hash ein zweites Mal: Klick-Handler in `p3b`);
das geht schon während des Ladens (kleines Skript im Abschnitt setzt `--mt-off`/`--mt-gap`). Seitenwechsel beginnen sofort oben (`toTop()`).
Zurück im Verlauf wird über `history.state.irN` erkannt (nicht `popstate`) – die Fahrt steht dann wieder an ihrer Stelle, der Fokus auf
dem auslösenden Knopf. Auf allen anderen Seiten stellt der Router Lage und Fokus her (`p3b`: `hSeen()`, `HIS`, `hLink()`, `hPut()`,
Marke `history.state.irH`; Scrolllage und zuletzt benutzter Link je Verlaufseintrag) – ohne das hing es von der Höhe der verlassenen
Seite ab, ob «zurück» an der Stelle oder am Seitenanfang landete; ein neuer Aufruf derselben Seite beginnt weiterhin oben. Gleitfahrt
(`glide`): An- und Auslauf höchstens 0,7 s (bei «Gebäude betreten» waren es 2,3 s – der Knopf wirkte träge). **Bedienzeile immer im Bild:** `--mt-gap`/`--mt-lift` (`lift()`, `refit()`) heben
Text und Knöpfe, solange der Kopf noch nicht kompakt ist; die Kontaktleiste (`.mbar`) ist im Finale `visibility:hidden` (nicht nur
weggeschoben), 701–760 px und niedrige Fenster (430–580 px hoch) haben eigene Regeln, Tablet hochkant (≥ 701 px, ≥ 820 px hoch) zeigt das
ganze 16:9-Bild oben und den Text darunter. **Punkte im Bild** folgen dem Bildausschnitt (`placeHots()`), weichen Text, Stationsleiste und
Knöpfen genau aus (`fitHots()`: normal · gespiegelt · nur Punkt `.dot` · aus `.off`); nur die Kinder von `.mt-steps` fangen Klicks.
**Drehen:** Hoch- und Querformat eines Stationsbilds liegen als zwei `<img>` im `<picture>` (`vr()`, `pick()`; das `<source>` wird nach dem
ersten Laden entfernt) – das Umschalten im selben Element liess den Arbeitsspeicher in Chromium je Drehung um rund 20 MB wachsen.
Mehrere `layout()`-Durchgänge einer Grössenänderung halten denselben Fortschritt (`keepX`, nur wenn die Seite ruhte); wer unterhalb der Fahrt
liest, bleibt an seiner Stelle (`ancRec()`: gemerktes Element unter dem Kopf; `seenPast`). Eingaben haben immer Vorrang. **Videos weiter
unten:** Standbilder der Einblicke erst bei Bedarf (`data-poster`), auf dem Handy spielt ein Clip gleichzeitig (`ONE`), Pause wenn unsichtbar,
wenn der Rundgang im Bild ist oder der Tab verborgen; Schleifenvideos achten auf Datensparmodus (`LSAVE`). **Formular:** Fotos nur JPG, PNG,
HEIC/HEIF (`fotoOk`), höchstens 5, je 10 MB; die Meldung zu abgelehnten Dateien bleibt stehen, Eingaben bleiben bei Fehlern erhalten.
**Abnahme:** `tools/abnahme/` (Fälle A–E und Einzelprüfungen, README dort), Ergebnisse `docs/scrollfahrt/abnahme/`, Messungen
`tools/fahrt-messung.js`, `tools/fahrt-handy-messung.js` (vorher/nachher in `docs/scrollfahrt/*.json`), Aufnahme desselben Wisch-Ablaufs
vorher/nachher `docs/scrollfahrt/handy-vorher-nachher.mp4` (`tools/abnahme/aufnahme.js`, `nebeneinander.sh`), Bericht
`docs/scrollfahrt/BERICHT-HANDY-FAHRT.md`. Alles in Chromium simuliert – echte Geräte und Safari sind nicht geprüft.
Der Verschiebungswert des Browsers (CLS) zählt die am Seitenanfang stehende Bedienzeile mit (in der Vorschau wegen des Hinweisbands
über eine längere Strecke); je Bild steht sie still – `tools/abnahme/start-verschiebung.js`.
Offen (nur mit neuem Clip lösbar, 35 Credits nach Freigabe): Garten → Eingang beginnt der Film in einer anderen Einstellung als das Standbild.

**Zweiter Durchgang in anderen Browsern (23.12.2026, derselbe Auftrag erneut):** Chromium der Prüfumgebung zeigt nicht alles. Geprüft
wurde zusätzlich in **WebKitGTK** (Engine von Safari) und **Firefox ESR** (`tools/abnahme/engines.js webkit|firefox`, Fernsteuerung
`webdriver.js` ohne `playwright install`: WebKitWebDriver bzw. Marionette) und im **eingebetteten Rahmen** wie im privaten
Vorschau-Link (`im-rahmen.js`: `<iframe sandbox>` unter fremder Adresse, auch ohne Speicher und ohne abrufbare Bildfolgen).
Einrichtung der Engines: `tools/abnahme/README.md`. Befunde und Regeln, die daraus gelten:
**Stationsleiste** – `navPut()` in `tour-media.js` setzt die aktive Station in die Mitte (Stationswechsel, jedes `layout()`,
`ResizeObserver` der Leiste); `.mt-nav` hat **kein `scroll-snap`** mehr (WebKit rastete die Leiste nach einem Umbruch auf eine fremde
Station ein, Chromium liess sie an der Stelle der alten Breite stehen). **Überschriften trennen nur an festgelegten Stellen:**
`h1–h4` tragen `hyphens:manual`; getrennt wird nur an den weichen Trennstellen aus dem Wörterbuch `HY` (`p3b`). Kein allgemeines
`hyphens:auto` für Überschriften – Firefox trennte sonst «Un-sere Verantwortung.» (Chromium hier hat ebenfalls ein Wörterbuch,
trennt im ausgeglichenen Umbruch aber zurückhaltender und zeigte es nur bei 320 px: «für den nächs-ten Schritt»). Prüfung:
`node tools/abnahme/trennung.js` (Firefox, alle Seiten × 7 Breiten: kein Umbruch mitten im Wort ohne Trennstelle, keine Überbreite).
**Stark vergrösserte Schrift (bis 200 %):** Überschriften und Fliesstext (`p, li, dd, dt` bis 760 px) tragen
`overflow-wrap:anywhere` – nicht `break-word`: damit zählt ein langes Wort mit voller Länge zur Mindestbreite von Raster- und
Flex-Spalten und macht die Seite breiter als das Fenster. Einspaltige Raster in Karten als `minmax(0,1fr)` – auch innere Raster
ohne Spaltenangabe (`.steps li`, `.related a`: sonst bestimmt das längste Wort die Spalte). Bricht eine Überschrift mitten im
Wort ohne Trennstrich um, schaltet `hyFit` (`p3b`, `ResizeObserver`) nur für diese Überschrift die Trennung des Browsers zu:
Es beobachtet das Ergebnis des Browsers (es rechnet nicht), nimmt die eigenen weichen Trennstellen heraus («Rohmodus», `__hy0`)
und setzt die Klasse `.hy-a` (Regel am Schluss von `p1`: `hyphens:auto` und `text-wrap:wrap` – im ausgeglichenen Umbruch setzte
Chromium «Imp-ressum»); bei normaler Schrift trägt keine Überschrift die Klasse, Titel mit `overflow-wrap:normal` (`.display`
ab 761 px) werden nie zerteilt. Neue lange Begriffe weiter in `HY` ergänzen – aber nur, wenn der Vergleich bei normaler Schrift
nichts verschlechtert: Jede weiche Trennstelle wird im normalen Umbruch auch genutzt («Individuelles Unterhalts-/konzept
anfragen», «Störungs-/meldungen» im Stationstext – beide deshalb nicht aufgenommen). Die Nummer der Formulargruppen
(`.fgroup>h3 span`) bricht nicht um. Der Sprunglink `.skip` ist über seine eigene Höhe aus dem Bild geschoben (`transform`),
nicht um feste 60 px. Prüfung: t40 (Block 14), t20.
**Fahrt bei vergrösserter Schrift:** Die Bühne der Fahrt hat eine feste Höhe; was nicht hineinpasst, wäre abgeschnitten bzw.
läge hinter der Kontaktleiste. `fitCheck()` in `tour-media.js` misst deshalb bei jedem `layout()` (und über `ResizeObserver`
der Texte und der Bedienzeile sowie nach dem Laden der Schrift: `refitMode`), ob die Bedienfläche hineinpasst – im engsten
Zustand, dem Seitenanfang mit noch hohem Kopf (`--mt-lift` = `headGap()`; das Hinweisband der Vorschau zählt nicht mit).
Als «passt» gilt auch, wenn nur der untere Abstand der Bedienzeile schrumpft (`over()`: bis 8 px, mindestens 2 px bleiben).
Zwei Stufen: «knapp» (`.mt-tight`: Beschreibung und Überzeile weichen, die Fahrt bleibt scrollgesteuert) und «frei»
(`.mt-flow` zusammen mit `.mt-static`: Bild oben, alles andere vollständig darunter, die Seite scrollt normal, Stationen über
Knöpfe und Stationsleiste); `state().tight` und `state().flow`. Die Bedienzeile (`.mt-steps`) bricht um, «Tour überspringen»
darf zweizeilig werden; die Knöpfe einer Station (`.mt-acts`) sind Flex-Kinder mit `min-width:auto` und `overflow:clip`
(nicht `hidden`: sonst ist die Mindestbreite 0 und die Wörter zerfallen) – nebeneinander, solange jedes Wort in seinen Knopf
passt, sonst untereinander. Bei normaler Schrift gilt ab rund 560–580 px Fensterhöhe unverändert die Fahrt (auch iPhone SE mit
Browserleisten, 375 × 553); in noch niedrigeren Handy-Fenstern lag die Bedienzeile früher dauerhaft hinter der Kontaktleiste –
dort gilt jetzt «knapp» (um 540 px) bzw. «frei» (darunter). Prüfung: t40 (Block 15),
`node tools/abnahme/schriftgroesse.js dist/site` (Stufe je Fenstergrösse und Schrift, Seitenanfang und alle Stationen).
**Hinweisband der Vorschau (`--mt-band`):** Das Band «Prüfhinweis · nicht öffentlich» steht über dem Kopf und nimmt am
Seitenanfang Platz, den die öffentliche Seite hat (`fitCheck()` rechnet bewusst ohne Band). Damit die Bedienzeile in der
Vorschau trotzdem frei bleibt, gibt das Bild den Platz ab: `lift()` setzt `--mt-band` (Anteil des Bands am Abstand; `band()`,
`HG` = `headGap()`), die Mindesthöhe von `.mt-stage` auf Handy und Tablet hochkant ist `calc(96px − var(--mt-band,0px))`
(ein negatives Ergebnis gilt bei `min-height` als 0). Mit jedem gescrollten Pixel wächst das Bild zurück. In der ruhigen Darstellung gilt
die ganze Bandhöhe (`SB` aus `offStatic()`, das dort auch `--mt-off` nachführt). Öffentlich ist der Wert immer 0. Auf dem Desktop
(Bild hinter der Beschriftung) gibt es keinen Ausgleich: In niedrigen Fenstern (z. B. 1024 × 600) liegt die Bedienzeile in der
Vorschau am Seitenanfang wenige Dutzend Pixel unter dem Rand, bis das Band weggescrollt ist.
**Ruhige Darstellung und Handy quer – Gewichtung der Regeln:** `.mt-static .mt-pin` (allgemeine Regel, steht nach den
Handy-Blöcken) setzt die Bühnenhöhe ohne den Platz der Kontaktleiste. Alles, was dagegen gewinnen muss, heisst deshalb
`.mt.mt-static .mt-pin`: die Handy-Regel mit «− 56px» (sonst lag die Bedienzeile bei «Bewegung reduzieren» 46 px hinter der
Kontaktleiste) und die Regel für Fenster unter 430 px Höhe (`@media (max-height:429px)`: Bühne `height:auto`, so hoch wie ihr
Inhalt – sonst waren im Querformat Stationsleiste, Titel, Knöpfe und Bedienzeile abgeschnitten). Bei 701–760 px Breite und
430–580 px Höhe trägt `.mt-ui` auch in der ruhigen Darstellung 66 px unteren Abstand (Kontaktleiste). Die Stationsleiste steht
ab 701 px Breite bis 580 px Höhe als Zeile (auch unter 430 px). Neue Regeln für `.mt-pin` immer in beiden Darstellungen
nachmessen. Prüfung: t40 (Block 16), `node tools/abnahme/ruhig-quer.js dist/site`.
**Kopf mit Desktop-Menü bei vergrösserter Schrift:** `.nav` bricht um (`flex-wrap:wrap; justify-content:flex-end;
margin-block:18px` – der Abstand hält die zweite Zeile im kompakten Kopf sichtbar); bei normaler Schrift bleibt es eine Zeile
und der Kopf 133 px hoch. Der Abstand ist ein **Aussenabstand, kein Innenabstand**: Der Kasten von `.nav` muss so hoch bleiben
wie seine Zeilen (44 px) – daran hängt die wandernde Markierung unter dem Menüpunkt (`.nav-ind`, `bottom:-6px`; mit
Innenabstand sass sie 18 px zu tief), und der Browser zählt den Kasten bei Verschiebungen mit (t7: Verschiebungswert beim
Laden der 3D-Fassung 0,050 → 0,055). Im umbrochenen Menü rückt die Markierung unter die Zeile des Punkts (`to()` in `p3g`).
Sie folgt dem Menü auch ohne Eingabe (`again()`: `ResizeObserver` auf Menü und Menüpunkten, dazu `document.fonts.ready`) –
vorher wurde sie nur beim Laden, beim Seitenwechsel und unter der Maus gesetzt und stand nach spät eintreffender Schrift
18 px neben dem Punkt, nach dem Drehen eines Tablets von hoch auf quer fehlte sie (Messung: `docs/scrollfahrt/testlauf/menue-markierung.txt`).
Vorher lief «Kontakt» ab 150 % Schrift unter den Knopf «Offerte anfragen». Das Aufklappmenü
`.dd-panel` liegt über der zweiten Menüzeile (`z-index:5`), ist nie höher als der Platz unter dem Kopf
(`max-height: calc(var(--vh100) − var(--hdrh) + 18px)`) und scrollt dann in sich – es steht mit dem Kopf, die Seite kann es
nicht ins Bild scrollen. Prüfung: t40 (Block 18, auch die Lage der Markierung), `node tools/abnahme/kopf.js dist/site`.
**Lesbarkeit der Beschriftung über dem Bild (Desktop, Tablet quer):** Wo das Bild hinter der Beschriftung liegt (Media-Query
am Schluss der Fahrt-Regeln in `p1`: ab 701 px Breite und 430 px Höhe, quer oder niedriger als 820 px), trägt der Textblock
der Station eine weich auslaufende Abdunkelung (`.mt-sc::before`: Fläche 44 px eingerückt, Schatten 110 px weit und 80 px
weich, Deckkraft .62 in allen Stufen). `.mt-sc` ist dort `justify-self:start` – so breit wie sein Text
(höchstens 660 px), die Umbrüche bleiben gleich. `z-index:-1` bleibt innerhalb von `.mt-ui` (eigene Stapelebene). Die Punkte im
Bild liegen dort mit `z-index:5` darüber (unter der Abdunkelung wirkten sie ausgegraut; Text, Stationsleiste und Knöpfe berühren
sie nie – `fitHots`). Ohne die Abdunkelung stand die Schrift je nach Station vor hellem Himmel (Überzeile 1,05 : 1). Nicht auf
dem Handy und dem Tablet hochkant: Dort steht der Text unter dem Bild auf dunklem Grund. Bei neuen Stationsbildern nachmessen:
`node tools/abnahme/lesbarkeit.js dist/site` (Kontrast jeder Textzeile gegen das Gezeichnete, mindestens 3 : 1 an der hellsten
Stelle; `lib.js → lesbar()`), t40 (Block 19). Die Überzeile erreicht an den hellsten Stellen nicht überall 4,5 : 1 (Messwerte im
Bericht, Abschnitt 9, Punkt 15). Die Abdunkelung zählt beim Verschiebungswert des Browsers am Seitenanfang mit (sie gehört zur
stehenden Bedienfläche): 1440 px ohne Hinweisband 0,009 → 0,013 – es bewegt sich nicht mehr als vorher.
**Für Prüfungen der Fahrt:** `.mt-ui` und `.mt-texts` tragen `pointer-events:none` – `elementFromPoint` sieht Titel, Text und
Abdunkelung nicht (für eine Trefferprobe kurz `pointer-events:auto` setzen); `.mt-sc.on` setzt `visibility:visible`, ausblenden
geht nur über `opacity`; für eine Messung des Hintergrunds nur `#reise .mt-sc>*` ausblenden, sonst verschwindet die Abdunkelung mit.
**Vorher-Nachher-Regler:**
`baSetup()` in `p3a` bedient die Linie über Zeigerereignisse überall auf dem Bild (Klasse `.ba-ptr`, `touch-action: pan-y pinch-zoom`,
mit dem Finger erst ab einer waagrechten Bewegung, Tippen setzt); der Schieberegler darunter bleibt für Tastatur und
Vorleseprogramme, nimmt aber keine Zeiger an (Safari auf dem iPhone bewegt Schieberegler nur am Griff). Nicht in `.sx-cimg`
(Kartenbild). `KBSEL` in `p3b` ohne `type=range` (sonst verschwand die Kontaktleiste, solange der Regler den Fokus hatte).
Safari braucht `-webkit-user-select`. **Fensterhöhe:** Höhen der Fahrt rechnen über `--vh100` (`:root`: 100vh, per
`@supports (height:100svh)` 100svh) – nie als Zeilenpaar «100vh …; 100svh …», sobald in der Angabe ein `var()` steht: Mit
`var()` gilt die zweite Angabe beim Einlesen als gültig, die erste ist verworfen, und in Browsern ohne `svh` (Safari vor 15.4,
Chrome vor 108, Firefox vor 101) bleibt gar keine Höhe (die Bühne war dort nur so hoch wie ihr Inhalt; t40 Block 17 prüft das
Stylesheet und stellt den Fall nach). Ohne `var()` wirkt die `vh`-Zeile davor. Das Skript der Seite bleibt auf Sprachstufe ES5 lesbar,
neuere Schnittstellen nur mit Rückfall. Prüfung: t40 (Blöcke 12 und 13), `tools/abnahme/regler.js`. **Für Prüfungen:** Unter der Maus
vergrössert sich ein Bild um 3,5 % (`.fig:hover .illu`) – erst hinfahren, warten, dann messen. Erzwungene Klicks (`force:true`) erst,
wenn die Seite ruht (`still()` in t31): nach einem Formularfehler gleitet sie rund 0,3 s zum ersten fehlerhaften Feld.

**Einzige Quelle für Fakten und Tour: `rise.json`** (geprüft gegen `rise.schema.json` und die Regeln in
`tools/rise.py`). Firmen-/Kontaktdaten, Leistungsschlüssel, Stationen und Texte, Kameraroute, Türen,
Hervorhebung, Ereignisse und Wix-Regeln werden **nur dort** geändert, nie direkt im erzeugten Code.
Unbekanntes bleibt `"[UNSPECIFIED]"`. `python3 tools/rise.py` prüft die Datei; `build.py` bricht bei Fehlern ab.

`build.py` liest `rise.json`, erzeugt daraus das Rundgang-Markup (Platzhalter `<!--{{RISE_TOUR}}…-->` in
`src/p2.html`) und `window.IR_RISE`, setzt den Tour-Kern ein (`/*{{TOUR_CORE}}*/` in `src/p3g.html`) und
verkettet die Teile in `src/` zu einem HTML. Ein einziges `<script>` beginnt in `p3a` und endet in `p3d`
(gemeinsame IIFE). Bilder werden als data-URIs eingebettet; Stationsbilder liegen als WebP in `assets/tour/`.

| Datei | Inhalt |
|---|---|
| `rise.json`, `rise.schema.json`, `tools/rise.py` | Source of Truth, Schema, Prüfregeln und Generatoren (`tour_config`, `tour_markup`) |
| `src/tour/tour-core.js` | **Rundgang-Kern** `IRTour.create(root, opts)` – eigenes WebGL, gebackenes Licht, mehrfachinstanzfähig, `destroy()` |
| `src/tour/geometry.part.js` | Szene in Teilen (`BUILD_PARTS`): Umgebung, Garten, Hülle, Halle/Flur, Wohnung/Bad, Türen; Leuchten `light()`, Lichthöfe `halo()`, Laubkarten `card()`, Fenster `fwin()` |
| `tools/make-textures.py` | Materialtexturen prozedural (eigene Werke) → `assets/tex/` |
| `tools/bake-light.js` | vorab gerechnetes Licht (Raytracing: Umgebungsverdeckung, weiche Schatten) → `assets/bake/licht.json` |
| `tools/render-stills.js` | Stationsbilder quer (1440×900) und hoch (960×1080) aus der echten Szene |
| `src/tour/tour-element.js` | Web Component `<immoready-tour>` (Shadow DOM, Attribute, CustomEvents) |
| `src/tour/demo.html` | Testseite mit zwei Instanzen (wird nach `dist/component/` kopiert) |
| `src/p1.html` | `<title>`, Fonts, gesamtes CSS (Schichten V1–V13; die Komponente übernimmt es mit `:root`→`:host`) |
| `src/p2.html` | Markup: Demo-Banner, Header, mobiles Menü, alle Seiten (`data-page`), Platzhalter Rundgang, Footer |
| `src/p3a.html` | Icons, Canva-Fotos (base64), Leistungsdaten `S`, `ORDER` |
| `src/p3b.html` | Hash-Router (`route()`), Menüs, Scroll-Reveal, Parallax, FAQ-Akkordeon, Abschluss-Chips |
| `src/p3c.html` | Offertformular (Validierung, Demo-Modus, Lade-/Fehlerzustände, Doppelklick-Sperre) |
| `src/p3e.html` | Leistungsbühne `#svcx` |
| `src/p3f.html` | Neigung der Bildkarten (max. 3°), Fokusfalle im mobilen Menü (Magnet-Label in V13 entfernt) |
| `src/p3g.html` | Seitenanbindung des Rundgangs (`window.__JR`), iFrame-Nachrichten, Navigationsmarkierung |
| `src/p3d.html` | Umsetzungsmappe `#umsetzung` und Start |

Ausgaben in `dist/`:
- `immoready-vorschau.html` – vollständiges Dokument, zum Öffnen im Browser.
- `immoready-relaunch.html` – ohne doctype/head/body, für die Veröffentlichung als Claude-Artefakt.
- `component/immoready-tour.js` (+ `assets/tour/`: 16 Stations- und Detailbilder, 9 Texturen, `licht.json`) und
  `component/immoready-tour.inline.js` (alles eingebettet) – Web Component für Wix (Custom Element) oder andere
  Seiten; `component/demo.html` zum Testen. Texturen und Lichtdaten lädt die Komponente nur, wenn 3D startet.
- `site/` – Produktionsform derselben Seite mit getrennten Dateien (`index.html`, `site.css`, `site.js`, `assets/`
  mit Fotos, Stationsbildern, Texturen, Lichtdaten); keine Base64-Blöcke. Die Einzeldatei bleibt die Vorschau.
- `immoready-rundgang-embed.html` – Alternative für ein Wix-HTML-iFrame (postMessage).
- `embed-test.html` – wie die Embed-Datei, aber für den lokalen Nachrichtentest.

## 3D-Rundgang (`src/tour/tour-core.js`) – V17.1 «Final Realism & Mobile Release Candidate»

**Neu in V17.1 (Korrekturdurchgang, keine neue Version):**
- **Unterteilung:** `face()` interpoliert bei `withSub` bilinear über alle vier Ecken (vorher Parallelogramm aus drei Ecken –
  Trapeze wie die schräge Treppenbrüstung wurden waagrecht gezeichnet, die Stufen ragten als «Kisten» darüber).
- **Treppenhaus:** verputzte Wange 6 cm über den Stufenkanten mit Knick am Podest, Staketengeländer aus Flachstahl
  (Abstand 11,5 cm), Eichenhandlauf 0,9 m über den Stufenkanten, waagrecht am Podest.
- **Bad:** Wände und Vorwand auf 10 cm gerastert (vorher 30 cm: diagonale Lichtfächer aus dem gebackenen Schatten des
  Spiegelschranks). Griffmulde als Aluprofil über die ganze Breite mit Schattenfuge. WC-Wasserfläche mit weichem Übergang
  zum Geruchsverschluss.
- **Horizont:** Der Boden ab 120 m wurde im Shader mit fast Schwarz überblendet (dunkles Band in Gesamt- und Dachansicht) –
  jetzt abgedunkelter Dunstton (`land` in `VSM`/`VSML`); Himmel unter dem Horizont im Dunstton; ferner Boden mit
  Bodenmaterial. Strasse/Trottoir bis ±62 m, Bodenlücke bis ±90 m geschlossen.
- **Fassade:** Vorder- und Seitenfassade auf 34 cm gerastert (Balkonschatten ohne Interpolationsfahnen).
- **Garten:** mehrstämmiger Baum mit Ästen aus den Stämmen; Heckenoberseite aus fünf kleinen, geneigten Karten statt einer Platte.
- **Wohnung:** Sitzbank auf vier Beinen mit Zarge statt Holzkiste.
- **Seite:** Kontaktleiste und kompakter Kopf deckend, alle Bedienelemente ≥ 44 px (`.btn.sm`, Stationsknöpfe, «Kopieren»),
  320 px bei 200 % Text ohne Überlauf (Segmentwahl, Überzeilen, Personenkarte, Formularfuss), Fokus nach Fehlern auf dem
  ersten fehlerhaften Feld, Skip-Link bleibt beim Laden erster Tabstopp und führt zum Inhalt der aktuellen Seite.
- **Handy-Durchgang (Fertigstellung):** keine pauschale Überlaufsperre mehr (`body` ohne `overflow-x:hidden`; Überbreite an
  der Ursache behoben: einspaltige Raster `minmax(0,1fr)`, Formularspuren, Leistungskarten, Abschlusstitel). Lange Komposita
  bekommen weiche Trennstellen zur Laufzeit (`HY` in `p3b`, Wörterbuch, nur sichtbarer Text, MutationObserver) – neue lange
  Begriffe dort ergänzen. Bildmodus: nur aktive Station belegt Platz; «Offerte anfragen» in der Überspringen-Zeile < 760 px
  ausgeblendet (steht in Station und Kontaktleiste). Niedrige Bildschirme (`max-height:540px`, Smartphone quer) → Bildmodus
  mit normalem Scrollen (`SMALL` im Kern). Anker/Fokus: `scroll-margin` aus gemessener Kopfhöhe `--hdrh` (nicht
  `scroll-padding`, sonst springt die Seite beim Fokus im Kopf). Menü schliesst bei Wechsel auf Desktopbreite. Prüfung:
  `tests/t22-mobil.js`; Abnahmebilder: `node tools/abnahme-handy.js` + `python3 tools/abnahme-handy-collage.py` → `docs/v171/handy*`.
- Tests neu: `tests/t20-v171.js`. Abnahme: `npm run abnahme` (32 Bilder, `tools/kameras-vergleich.json → abnahme_final`,
  Vergleich mit dem Ausgangsstand: `node tools/abnahme-final.js <V17-Datei> shots/v171-vorher szene`). Wix: zusätzlich
  `wix/velo-offertseite.js` (Vorauswahl der Leistung).

### V17 «Final Production Candidate»

**Neu in V17:**
- **Bad:** Plattenfugen je Pixel im Shader (`vq` mit negativem `z` = 2D-Raster in Metern, Raster ab der Raumecke
  x 3,072 / z −0,928 / Boden; Wand 60×30, Boden 60×60), Texturen ohne eingebrannte Fugen (`make-textures.py`), Plattenton
  je Platte ±1,5 %; Wände weiss `#efeeea`, Boden anthrazit, neutralwarmes Licht `#fff0e0`, Glanzfarbe im Bad neutral.
  Vorwand 1,20 m (4 Plattenreihen). **WC** neu: konischer Körper mit zur Wand abfallender Unterseite, asymmetrische tiefe
  Schüssel mit Wasserfläche und Geruchsverschluss, Brille und Deckel mit gerundetem Querschnitt (`shellR()`), Deckel
  gewölbt mit Schürze (94° geöffnet), zwei Scharniere mit Gelenkstücken, Puffer, Betätigungsplatte 246×164 mm mit zwei
  Tasten, WC-Bürste. **Waschtisch** als Möbelwaschtisch (Schürze 15 cm, gerade Rückseite, Silikonfuge) auf
  wandhängendem Unterschrank (Sand matt, Schattenfuge, Griffmulde, 38 cm Bodenfreiheit) – Siphon und Eckventile
  verdeckt; Ablaufventil, Überlauf mit Blende, Armatur mit Hebel oben und 17 cm Ausladung.
- **Beschriftung im Bad** nur als `data-l` (CSS `attr()`), kein loser Text; «Schematische Kennzeichnung» wird vom Kern
  direkt unter/über die Markierungen gesetzt (`--cx/--cy`). Labels: Armatur · Ablaufventil · Siphon und Eckventile im Unterschrank.
- **Umgebung:** `nhouse()` – Nachbarhäuser mit Fensterachsen auf allen Seiten, Fensterbänken, Storen, wenigen hellen
  Fenstern, Balkonen auf einer Seite, Flach- oder Satteldach; Ring-Häuser nur zur Mitte befenstert. Strasse: blaue
  Parkfelder, zwei neutrale Autos (`car()`, leere Schilder), Signal «Zone 30» (`glyphs` um 3, Z, O, N erweitert).
- **Fassade:** Schmutzfahnen unter den Fensterbankenden und unter Attika/Notüberläufen (`decal()`: Verlaufsfläche 3 mm vor
  der Fassade), dunkle Anschlussfuge Laibung/Blendrahmen. Balkongeländer stirnseitig mit Konsolen, Fuge des
  Wärmedämmelements, weitere unterschiedliche Möblierung.
- **Pflanzen:** `treeC()` mit Wurzelanlauf, gekrümmtem Stamm, Haupt- und Nebenästen und mehreren Kronenteilen
  (verschiedene Grössen, Dichte, Grüntöne; gleiche Kartenzahl). Hecken mit unregelmässiger Oberkante.
- **Innen:** Gleitschutzstreifen an den Stufen, Fussmatte vor der Wohnungstür, Küche mit unterbautem Becken (Ausschnitt in
  der Arbeitsplatte), Griffleisten, zurückgesetztem Sockel, Sensortasten; neue Stühle (Sitz 45 cm), Schale, Kräutertopf.
- **Lichtdaten:** Umgebungsverdeckung geglättet (Nachbarn ≤ 5 cm mit ähnlicher Normale), innen 16 Leuchtenproben –
  keine Fächer- oder Fleckenmuster auf Nahobjekten. Jeder Bauteil startet mit eigenem Zufallsstartwert (`build()`).
- **Smartphone:** Kontaktleiste 56 px + Safe Area (Platz unten reserviert, ausgeblendet bei Tastatur auch über
  `visualViewport`), Logo 104 px (96/112) bei flacherem Kopf, Stationsleiste waagrecht scrollbar mit Einrasten (aktive
  Station mittig), Bild 10:9 (Hochformatbilder 960×864), Hero-Titel ohne Umbruch in «Bis ins Detail betreut.»;
  Offertseite: Formular vor den Kontaktangaben, Leistungskarten 1-spaltig < 375 px, sonst 2-spaltig mit gleich hohen
  Karten, Silbentrennung nur am weichen Trennstrich, «Einmalig / Regelmässig» als Segmentwahl.
- **Produktionsform:** `build.py → build_site()` erzeugt `dist/site/` (index.html, site.css, site.js, assets/ – ohne Base64).
- **Leistung:** statische Sätze (BLD 4 m, INT 3 m, ENV 14 m) werden beim Hochladen räumlich in Blöcke sortiert
  (`chunkify`) und nur im Sichtkegel gezeichnet (`frustumOf`/`boxIn`, auch für Spiegel und Reflexionsaufnahme;
  `window.IR_NO_CULL = true` schaltet es zu Vergleichszwecken ab, `__JR.cull()` zeigt die Zahlen). Ferne Bäume mit
  vereinfachtem Stamm (`TLOD`), ferne Häuser ohne Fensterbänke. Fugen im Shader ohne Verzweigung (Ableitungen in
  gleichförmigem Kontrollfluss). Bildzeiten: `node tests/bench-frames.js <html> …`.
- **Bad-Beschriftung** folgt der tatsächlichen Kameraposition (`hiAmt(ps)`), nicht dem Zielwert – bei Stationssprüngen
  erscheint sie erst im Bad.
- Tests neu: `tests/t19-v17.js`. Abnahmebilder: `tools/kameras-vergleich.json → abnahme` (a01–a17, r-…),
  `tools/abnahme-mobil.js`.

### V16 «authentisches Schweizer Mehrfamilienhaus»

**Neu in V16 (Szene, nach dem verbindlichen Masterprompt):**
- **Fassaden ringsum bewohnt:** Rückfassade mit 6 Fensterachsen je Geschoss und Fenstertüren mit französischem Balkon,
  linke Seitenfassade wie die rechte; Fallrohre an allen vier Ecken; Kiesstreifen rundum.
- **Lamellenstoren als Geometrie** (`slat()`): Lamellen 80 mm im Abstand 72 mm zwischen den Führungsschienen, Neigung
  und Behanghöhe je Fenster verschieden, hochgezogen nur die Endschiene im Sturz (Storenkasten verdeckt).
- **Fenster mit Raumtiefe:** zusätzlich Zimmerpflanzen auf der inneren Fensterbank und neutralweisses Licht bei einem
  Teil der Fenster. **Dach:** extensive Begrünung (Sedum) mit Kiesrand, Dachwassereinläufe, Liftüberfahrt und
  Dachausstieg statt grossem Aufbau.
- **Eingang:** Alu-Glastür anthrazit mit Bändern, Obentürschliesser und Stossgriff; Briefkasten- und Sonnerieanlage
  (8 Kästen, Klingeltaster, Gegensprechanlage, neutrale unbeschriftete Schilder); Hausnummer «12» als blaues
  Emailschild (illustrativ, keine reale Adresse); Sauberlaufzone. Schrift auf Schildern: `glyphs()`.
- **Treppenhaus:** Treppenauge über dem ganzen Lauf (Kopfhöhe ≥ 2,0 m, geprüft), Schacht mit Untersicht des nächsten
  Laufs, verputzte Brüstung parallel zum Lauf mit Eichenhandlauf, Lift (Chromstahltüren, Ruftaster, Anzeige),
  Etagenschild «EG», Wohnungstür 0,94 m (lichte Breite 0,91 m) mit Türspion, Namensschild und Klingel.
- **Wohnung:** Plattenboden im Eingangsbereich, Badtür 0,82 m (offen, Bänder, Zarge), Steckdosen Typ 13 und
  Schalter, Backofen unter dem Kochfeld. **Bad:** Vorwandinstallation mit Steinablage, wandhängendes WC aus
  Rotationsflächen (Schüssel mit Wasserfläche, separate Brille, hochgeklappter Deckel, Scharniere), Überlauf im
  Waschtisch, Duschablage.
- **Aussen:** Veloabstellplatz mit Anlehnbügeln und zwei Velos, Aussenwasserhahn, Asphalt als eigenes Material (`ASP`).
- **Kamera/Bad:** Station «Bad» zeigt WC und Waschtisch gemeinsam (Halt 0,73), danach Nahansichten Waschtisch (0,752)
  und WC (0,772). `rise.json → stations[].details` erzeugt die Schaltflächen «Übersicht · Waschtisch · WC»
  (3D: Kamerafahrt, Bildmodus: Detailbild aus derselben Szene).
- Prüfhilfe neu: `rayY(x, y, z, dir)` (senkrechter Strahl durch die Dreiecke: Kopfhöhe, WC-Schüssel).
- Vergleichskameras: `tools/kameras-vergleich.json → abnahme` (12 Abnahme- und Prüfansichten),
  `node tools/vergleich.js <html> <ordner> abnahme`.

### V15 «glaubwürdige Architekturvisualisierung»

**Neu in V15 (Renderer):**
- **Farbraum:** Vertex-Farben, Leuchten und Laubtönung werden beim Aufbau sRGB → linear umgerechnet (`lin()`,
  `lin3()`), Licht wird linear gerechnet, Ausgabe **einmal** über ACES-Näherung + Gamma 1/2,2 (`tm()`). Der Laubatlas
  (Farbtextur) wird im Shader linearisiert; die Graustufen-Texturen (Daten) nicht. `sky()` liefert lineare Werte.
- **Material je Pixel:** Tabelle `MATP` (Rauheit, F0, Metall, Relief) als 32×1-LUT. Glanz (normalisiertes Blinn mit
  Lichtgrössen-Verbreiterung), Schlick-Fresnel, Relief über Bildschirm-Ableitungen (nur im Nahbereich). Metalle:
  F0 = unbeleuchtete Grundfarbe (`va`) – Chrom neutral, Aluminium matt, keine Lichtfarbe im Reflex. Sehr raue
  Nichtmetalle (Rauheit > 0,76) rechnen keinen Glanz. Materialnummern: `CHR` 22 Chrom, `ALM` 23 Alu, `EDS` 24 Edelstahl,
  `BLA` 25 Blatt.
- **Reflexionen:** je Raum eine Reflexionsaufnahme (Würfeltextur 128², Software 64²), einmal aufgenommen, sobald die
  Kamera im Raum ist (`PROBES`, box-projiziert). **Badspiegel:** echte planare Spiegelung (Szene am Spiegel x = 3,25
  gespiegelt in eine halbe Auflösung, nur wenn der Spiegel im Bild ist; `MIR`). Aussen spiegelt der Himmel.
- **Türen:** Licht doppelt gebacken (zu/offen, `lt`/`lt2`, Mischwert `lm` aus dem Türwinkel) – keine falschen
  Schatten beim Öffnen. Türflügel verschatten im Lichtwerkzeug nicht (bewegt).
- **Luftperspektive** je Pixel; ferner Hügelzug im Himmel (`hil()`) statt gerader Bodenkante.
- **Laub:** Alpha-zu-Abdeckung bei Kantenglättung. Zimmerpflanzen aus modellierten Blättern (`leaf()`), Armaturen-
  bögen als Bézier-Rohr (`bogen()`).
- **Leistungspunkte** (`rise.json → tour.stations[].hotspots`): `<a href="#offerte" data-pre data-hot data-st>`,
  sichtbar nur an der Station, nie über Text/Navigation (sonst ausgeblendet), lösen dasselbe `request-quote` aus.
- **Software-Grafik (lite):** ohne Relief und Reflexionsaufnahme, Dunst je Eckpunkt (`VSML`), Start mit 50 % Auflösung.
  `window.IR_FORCE_HQ = true` (nur Bildproduktion) erzwingt die volle Qualität.
- Prüfhilfen neu: `checkFrustum(n)` (Nahebene gegen Wände und Türflügel), `frameDiff()` (Bildstabilität),
  `doorLight(q)`, `roomAt(q)`, `lightAt(q, n)`, `state().frames`.
- Vergleichsbilder: `tools/kameras-vergleich.json` (feste Kameras, nicht verändern) + `tools/vergleich.js`.


- **Szene (V14):** Schweizer Mehrfamilienhaus, 4 Geschosse à 3,00 m, lichte Raumhöhe 2,60 m, Aussenwand 38 cm
  (Mauerwerk + Wärmedämmung + Putz) mit echten Öffnungen, Laibungen, Blendrahmen, Flügeln, Alu-Fensterbänken,
  Storen-Führungsschienen; Sockel 2 cm zurückgesetzt mit Sockelprofil, Scheinfugen auf Deckenhöhe, Attika mit
  Blechabdeckung, Balkone mit Tropfkante und Staketengeländer. Garten: Kiesstreifen mit Stahlkante, Plattenweg mit
  Granit-Randsteinen (1-m-Stücke), Beete mit Erde und Stahlkante, Pflanzen als Laubkarten, Bäume, Hecken, Poller.
  Grundriss EG: Treppenhalle x[-3,3] · Flur x[3,5.4] · Bad x[3,5.4] z[-1,2.4] · Wohnen/Essen/Küche x[5.4,8.62].
  Türen (V16): Haustür 1,08 m (lichte Breite 1,09 m) + festes Seitenlicht, Wohnungstür 0,94 m (lichte Breite 0,91 m),
  Bad 0,82 m (lichte Breite 0,80 m), Durchgang 1,10 m, Hebeschiebetür 2,0 m (Flügel gleitet 1,0 m). Kantenschrägen: `withBev(c, fn)` bzw. `BEV` (nur Möbel, Stufen, Steine, Platten).
- Eine Fortschrittsvariable `p` (0…1). Daraus: Kamera (Position Catmull-Rom; Blickrichtung als stetig
  abgewickelter Gier-/Neigungswinkel), Bildwinkel, drei Türen (`tour.doors`), Sanitär-Hervorhebung,
  HTML-Einblendungen. Vorwärts und rückwärts identisch. 31 Stützpunkte (V16); Rückweg Bad → Wohnraum → Terrassentür →
  Gesamtansicht. **Objektivverschiebung:** Kamera waagrecht, Neigung als Shift (senkrechte Kanten bleiben
  senkrecht; erst ab 17° Neigung anteilig gekippt).
- Zeitbasiert: Scan-Kante beim Start (`tour.introScan`), Aufleuchten der Sanitär-Konturen (≈2,6 s),
  Belichtungsanpassung innen/aussen (≈0,45 s) und **Wind** in den Pflanzen (`tour.wind`: höchstens 30 Bilder/s, nur
  wenn Aussenraum im Bild, endet 15 s nach der letzten Eingabe). Bei «Bewegung reduzieren» entfallen Scan, Puls
  und Wind; die Belichtung springt.
- **Licht:** `bakeOne()` pro Eckpunkt (Himmel der blauen Stunde, Leuchten je Raum `roomOf`, indirektes Raumlicht).
  Dazu **vorab gerechnetes Licht** aus `tools/bake-light.js` (Raytracing über BVH: Umgebungsverdeckung und weiche
  Schatten der Leuchten, Laub verschattet teilweise; seit Überarbeitung 2 auch Sonne und Himmel durch Öffnungen) – je Eckpunkt 4 Bytes, zlib + base64 in
  `assets/bake/licht.json` mit Prüfsumme `geoHash()`. **Nach jeder Geometrieänderung `npm run bake`**, sonst
  rechnet der Rundgang ohne Schatten (Hinweis in der Konsole). Grosse Flächen werden gerastert (`withSub`).
- **Materialien:** 8 prozedurale Graustufen-Texturen werden zur Laufzeit in 2 RGBA-Texturen gepackt (T1 Putz,
  Stein, Rasen, Hecke · T2 Holz, Wandplatten, Bodenplatten, Metall), UV aus der Objektposition mit Massstab je
  Material; Fugen per Shader (geglättet mit `fwidth`). Mipmaps, anisotrope Filterung auf GPUs.
- **Glas:** Fenster ohne modellierten Raum zeigen Räume mit Tiefe (Interior Mapping, `pane()`), modellierte Räume
  echtes, durchsichtiges Glas mit Fresnel-Spiegelung (`tglass()`; TGD/TGT bewegen sich mit Haus-/Terrassentür).
- **Laub:** Karten mit Alpha-Test aus `assets/tex/laub.webp` (Strauch, Gras, Staude, Baumkrone), Lichtnormale nach
  aussen gewölbt, Wind im Vertex-Shader. **Lichthöfe** (`halo`) additiv und dezent. Tonkurve mit weicher Schulter
  in allen Shadern; Konturlinien nur noch für Scan und Sanitär-Hervorhebung.
- Zeichenreihenfolge: (einmalig Reflexionsaufnahme) → (Spiegelbild, falls sichtbar) → Flächen → Fenster mit Raumtiefe →
  Laub → Himmel → Glas (Scheiben von hinten nach vorn sortiert) → Lichthöfe → Linien.
- Software-Grafik (SwiftShader, llvmpipe): ohne Anisotropie, einfachere Mipmaps, vereinfachter Material-Shader, Start
  mit 50 % Auflösung; `window.IR_FORCE_HQ = true` (nur Bildproduktion/Abnahmebilder) hebt das auf.
- Rendern nur bei Bedarf (`request()` von aussen, `cont()` intern). Auflösung adaptiv 0,5–1.
- Kollisionskörper in `WALLS` (auch die Fassade mit Öffnungen); `checkRoute(n)` muss `[]` liefern.
  **Nach Änderungen an Route oder Grundriss t11, t14 und t16 laufen lassen.**
- Modi: `scroll` (Seite, 760 vh), `steps` (Komponente, iFrame), Standbilder (≤700 px Hochformat-Bilder;
  «Bewegung reduzieren» im Scrollmodus; kein WebGL; Kontextverlust). Smartphones laden keine Texturen/Lichtdaten.
- Ereignisse (erst nach dem Start): `tour-ready {version:"16", mode}`, `station-change {station, index, progress}`,
  `request-quote {service, station, source:"tour", version:1}`, `request-contact {station, source:"tour", version:1}`,
  `tour-error {code, fallback:"stills"}`. Unverändert gegenüber V13 (Wix-Adapter funktioniert weiter).
- `destroy()` stoppt rAF und Wind-Timer, trennt Beobachter, entfernt Listener, gibt Puffer, Texturen und Programme frei.
- Prüfhilfen: `sceneStats()`, `project([x,y,z])`, `frameStats()`, `bakeKit()` (nur für das Lichtwerkzeug).
- Stationsbilder neu rendern: `npm run render:stills`. Texturen neu erzeugen: `npm run textures`.
- Modell exportieren: `npm run export:glb` (14 Objekte, nur Geometrie ohne Texturen/Laub, zum Verfeinern in Blender).
- Bibliothekswahl (geprüft am 9. Oktober 2026 in der Arbeitsumgebung, nicht aus alten Kommentaren übernommen): npm-Registry
  nicht erreichbar (Zeitüberschreitung), cdnjs/jsDelivr/unpkg vom Proxy abgelehnt (403), Three.js nicht lokal
  installiert. Ein Umstieg war deshalb nicht möglich und ohne Not auch nicht sinnvoll; der eigene Renderer wurde
  gezielt erweitert. In einer Umgebung mit Paketzugriff kann ein Umstieg neu bewertet werden (Schnittstelle
  `IRTour.create` und `<immoready-tour>` müssten erhalten bleiben).

## Einbindung in Wix (vorbereitet, nicht eingebaut)

- **Bevorzugt: Custom Element `<immoready-tour>` + Velo** (`wix/velo-custom-element.js`, Element-ID
  `immoreadyTour`). Attribute `mode` (steps|scroll), `station` (0–5), `assets-base` (HTTPS-Ordner der WebP-Bilder).
  Velo empfängt die CustomEvents mit `$w('#immoreadyTour').on('request-quote', e => e.detail)`.
  Editor und Vorschau zeigen Custom Elements in einem iFrame; Live-Verhalten separat prüfen.
- Alternative: HTML-iFrame mit `dist/immoready-rundgang-embed.html` und postMessage
  (`SCENE_READY`, `REQUEST_QUOTE {leistung}`, `REQUEST_CONTACT` / `GO_TO_STATION`, `SET_PROGRESS`; Ursprünge aus
  `rise.json → wix.allowedOrigins`), Velo: `wix/velo-seitencode-startseite.js`.
- Einbauanleitung mit Element-IDs: `wix/EINBAU.md`. In Wix empfohlen: Stationsmodus (Begründung dort).
- Offen:
  1. Hosting der Komponente und der Bilder (Wix `public/custom-elements/` bzw. Medienverwaltung oder externe
     HTTPS-Adresse) – keine Adresse erfinden.
  2. Einbau im Wix Editor, Test in Vorschau **und** auf der Live-Seite unter kontrollierten Bedingungen.
  3. Veröffentlichung erst nach Freigabe.

## Befehle

```bash
python3 tools/rise.py             # rise.json prüfen
python3 build.py                  # baut dist/ (prüft rise.json zuerst)
npm install && npx playwright install chromium
npm test                          # Build, RISE, Velo (t15), t7 Seite, t9 Interaktionen, t11 Rundgang, t14 V13/V14, t16 V14, t17 V15, t18 V16, t19 V17, t20 V17.1, t21 Fertigstellung, t22 Handy, t23 GmbH/Startsperre, t24 Inhalte, t25 Premium, t26 Videos, t27 Reise, t28 Realismus, t29 Bühne, t31–t33 Release, t35–t40 Bild-Rundgang, Scrollfahrt und Handy-Fahrt, Bildfolgen
npm run abnahme                   # 32 Abnahmebilder + Übersicht/Vergleich → docs/v171/
npm run bake                      # Build → Licht vorab rechnen → Build (nach Geometrieänderungen Pflicht)
npm run perf                      # Ladeleistung gedrosselt (Server: python3 -m http.server 8702)
npm run test:servers &            # lokale Server für die folgenden zwei Tests
npm run test:embed                # t12: iFrame-Nachrichten
npm run test:component            # t13: Web Component
npm run render:stills             # Stationsbilder aus der Szene neu erzeugen
npm run shots                     # Abnahme-Screenshots 1440/768/390 → shots/
npm run vergleich                 # feste Vergleichskameras → shots/v17-nachher (Vorher: V16-Datei aus der Sicherung)
node tools/abnahme-mobil.js dist/immoready-vorschau.html shots/v17-mobil   # Smartphone-Abnahmebilder
python3 tools/abnahme-collage.py  # docs/v17: 22 Abnahmebilder, V16/V17-Vergleich
node tests/bench-frames.js <html> …  # Bildzeiten (Testumgebung)
npm run test:fahrt                # Scrollfahrt: t38, t40 (Handy-Fahrt) und die Bildfolgen-Dateien (test_sequenzen.py)
python3 tools/fahrt-sequenzen.py  # Bildfolgen der Fahrt neu erzeugen (aus docs/cinematic/higgsfield/clips/, braucht ffmpeg)
npm run abnahme:fahrt             # Abnahmefälle A–E, Einzelprüfungen der Fahrt und die anderen Engines (rund 1 ½ h) → docs/scrollfahrt/abnahme/
xvfb-run -a -s "-screen 0 1600x1200x24" node tools/abnahme/engines.js webkit dist/site   # Fahrt und Wege in WebKitGTK (Einrichtung: tools/abnahme/README.md)
node tools/abnahme/engines.js firefox dist/site   # dasselbe in Firefox ESR
node tools/abnahme/trennung.js dist/site          # Firefox mit Trennwörterbuch: Umbrüche mitten im Wort, Überbreite
node tools/abnahme/schriftgroesse.js dist/site    # Fahrt bei vergrösserter Schrift (100–200 %): Bedienung je Station im Bild, Stufe Fahrt/knapp/frei
node tools/abnahme/ruhig-quer.js dist/site        # «Bewegung reduzieren», Handy quer, Drehen, Vorschau mit Hinweisband: Bedienzeile frei, nichts abgeschnitten
node tools/abnahme/kopf.js dist/site              # Kopf mit Desktop-Menü bei vergrösserter Schrift (8 Breiten × 100–200 %): nichts überdeckt, Aufklappmenü im Fenster
node tools/abnahme/lesbarkeit.js dist/site        # Beschriftung der Fahrt über dem Bild: Kontrast je Textzeile an allen Stationen, Punkte im Bild nicht abgedunkelt
node tools/site-audit.js dist/site   # alle Seiten × 5 Breiten: Konsole, Bilder, Überlauf, Links, axe – muss 0 Befunde melden
python3 tools/artefakt-vorschau.py   # index.html für die private Vorschau als Claude-Artefakt (übrige Dateien aus dist/site/)
```

- Tests mit WebGL starten Chromium mit SwiftShader (Software-GPU, V15 ≈0,5–1,8 s je Bild); zeitkritische Prüfungen
  warten deshalb auf Bedingungen bzw. auf gezeichnete Bilder (`state().frames`) statt auf feste Zeiten.
- Stand zweiter Durchgang (24.12.2026, Commit a2ab668): Gesamtlauf 32 Prüfdateien, 963 bestanden, 1 fehlgeschlagen (t19 «Geometrie
  nicht pauschal erhöht», bestand schon vorher), ohne Wiederholung, 36,6 Minuten; t38 51/51, t40 83/83, t7 68/68; `tools/site-audit.js`
  0 Befunde; Abnahme 29 Läufe ohne Befund (Stand 154c03e), am Endstand wiederholt: Kopf, Formular, Navigation, Wege, Engines.
  Protokolle `docs/scrollfahrt/testlauf/`. **Arbeitsweise:** gezielte Läufe mit eigenem Zeitlimit (`timeout`), ein Gesamttest am
  Schluss mit Zeitlimit (`timeout -k 30 3000 npm test`); nie einen nicht abgeschlossenen Lauf als bestanden melden.
- Stand Fahrt auf dem Handy (23.12.2026, erster Durchgang): Gesamtlauf 32 Prüfdateien, 912 bestanden, 1 fehlgeschlagen (t19),
  ohne Wiederholung; t38 51/51, t40 32/32, test_sequenzen 4/4; Abnahme 20 Läufe ohne Fehler. Bericht `docs/scrollfahrt/BERICHT-HANDY-FAHRT.md`.
- Stand Realismus-Auftrag (18.10.2026): Gesamtlauf 612/0 ohne Wiederholung (inkl. t28 50/50), Belege `docs/realismus/`. Stand Korrektur 3D-Reise (16.10.2026): Gesamtlauf 562/0 ohne Wiederholung (inkl. t27). Stand Premium-Durchgang: 539/0 ohne Wiederholung (inkl. t25/t26), Bericht `docs/premium/BERICHT-PREMIUM.md`. Stand Fertigstellung (15.10.2026): 495/0. Früher V17.1: 356 bestehende Prüfungen + t20 43/43 = 399 (Details und ehrliche
  Einordnung eines einmaligen Zeitausreissers in t11: `docs/TESTBERICHT-V17.1.md`, Leistung: `docs/PERFORMANCE-V17.1.md`).
- Stand V17 (Branch `v17-final-realism`, Tag `v17-stand`; Sicherung des V16-Stands: Tag `v16-stand`):
  RISE 21/21, t15 10/10, t7 68/68, t9 18/18, t11 37/37, t12 14/14, t13 24/24, t14 28/28, t16 19/19, t17 18/18,
  t18 17/17, t19 82/82 (356 Prüfungen). Details: `docs/TESTBERICHT-V17.md` (frühere: V16, V15, V14, V13).
- Vor dem Launch Pflicht: Safari und mindestens ein echtes iOS- und Android-Gerät, Wix-Live-Test.

## Offene Punkte

- Formular an Wix Forms anbinden (Benachrichtigung an info@immoready.ch; Bestätigung erst nach dem
  Speichern).
- GmbH-Angaben nach der Eintragung (Firmenname, Sitz, Adresse, UID, Handelsregister, Vertretung, MWST, Funktion von Ardit Gashi) –
  `rise.json → firm.company`, offene Punkte: `npm run launch:check`.
- Markenfarben vom Inhaber bestätigen lassen (`design_tokens.confirmed: false`); Logo als Vektordatei fehlt.
- Sanitär-Leistungsumfang bestätigen lassen.
- Echte Fotos und Porträt einsetzen; Nutzungsbedingungen der Canva-Bilder prüfen.
- Pfade der Offert- und Kontaktseite in Wix bestätigen (`pages.contactPath` ist offen).
- Texturen sind prozedural (eigene Werke); fotografische, lizenzierte Materialscans könnten den Realismus weiter
  steigern (Lizenz und Kosten vorher klären – nur nach Freigabe).
- Echte GPUs (Mac/Windows, iPhone/Android im Querformat-Tablet) noch nicht gemessen.
- Fahrt auf dem Handy: echtes iPhone (Safari) und echtes Android-Gerät (Chrome) prüfen – bisher Chromium-Simulation, dazu
  WebKitGTK und Firefox ESR unter Linux (zweiter Durchgang); kein echtes Gerät, kein Safari, nicht der echte Rahmen des
  Vorschau-Links. Garten → Eingang: neuer Clip nötig (35 Higgsfield-Credits, nur nach Freigabe). Auf Tablet und Desktop
  spielen mehrere Einblick-Clips gleichzeitig, wenn sie zusammen im Bild sind.
- Abdunkelung hinter der Beschriftung der Fahrt auf dem Desktop (zweiter Durchgang, Punkt 15 im Bericht): sichtbare Änderung
  am Einstieg, Sichtabnahme durch den Inhaber offen (`docs/scrollfahrt/lesbarkeit-vorher-nachher.jpg`). Die Überzeile
  erreicht an den hellsten Bildstellen nicht überall 4,5 : 1 – mehr wäre eine Gestaltungsfrage (dunkleres Bild oder
  kräftigere Überzeile).
- Bei stark vergrösserter Schrift brechen einzelne Wörter in Knöpfen und Links ohne Trennstrich um («Anruf|en» in der
  Kontaktleiste ab 150 % auf dem Handy); nichts ist abgeschnitten, keine Seite breiter als das Fenster.
- t19 «Geometrie nicht pauschal erhöht» schlägt fehl (502 386 Eckpunkte, Grenze 451 680) – bestand schon vor dem Auftrag
  «Masterprompt»; Grenze oder Szene klären (die Prüfung wurde nicht angepasst).
