# IMMOREADY – Cinematic Final Production · Bericht

Stand 27.11.2026 · Zweig `cinematic-2026-11` · **nicht veröffentlicht** (Live-Seite unverändert, Stand 09.11.2026).
Keine Wix-Änderung, keine Generierung, keine externen Nachrichten, 0 Credits verbraucht.

## Ampel (Leitfaden «ReadyStudio Website-Prüfung»): NICHT BEREIT

Technik, Struktur und Tests sind abgeschlossen. **Die visuelle Produktion ist nicht abgeschlossen:** 0 Higgsfield-Assets.
Das Mehrfamilienhaus ist weiterhin das 3D-Rendering, 16 Bildflächen sind offen (`docs/cinematic/BILDER.md`).

## Abnahmekriterien (Auftrag Punkt 15)

| Kriterium | Stand |
|---|---|
| Mehrfamilienhaus fotorealistisch | **OFFEN** – braucht Higgsfield-Bilder |
| Direkter Einstieg in die Immobilienwelt | erfüllt (Gebäude = erster Bildschirm, vorgegebene Texte und Buttons) |
| Alle Gebäudebereiche erreichbar | technisch erfüllt und mit Prüfbildern getestet (7 Bereiche); öffentlich sichtbar erst mit den Medien – bis dahin 3D mit 6 Stationen |
| Echter Technikraum als Szene | **OFFEN** – Szene, Navigation und Video-Einbindung fertig, Bild/Video fehlt |
| Wasserhahn tropft realistisch (Video) | **OFFEN** – Einbindung fertig (kein doppelter Tropfen, «Nach der Reparatur» = zweites Bild); bis dahin programmierte Animation |
| Alte Dienstleistungsbilder ersetzt | **OFFEN** – 7 Canva-Flächen noch in Verwendung; Austausch erfolgt automatisch über `assets/photos/<id>.jpg` |
| Mobile Navigation einfach | erfüllt (Bild oben, beide Buttons ohne Scrollen bei 390×844 und 360×640, Stationsleiste, Wischen im Medienrundgang) |
| ReadyStudio als Partner | erfüllt (nur tatsächlich verfügbare Leistungen) |
| Verwaltungsbereich vertriebsorientiert | erfüllt (3 Konzepte, eigenes Anfrageformular) |
| Alle relevanten Tests bestanden | erfüllt bis auf 1 vorbestehende Prüfung und 1 übersprungene (siehe Tests) |
| Release-Dateien auf einem Stand | erfüllt (`tools/release-check.py`) |

## Higgsfield-Blocker

Geprüft in der verlangten Reihenfolge – Details in `docs/HIGGSFIELD-PRODUKTION.md`:
1. **Konnektor:** nur lesend (Modelle, Guthaben 10 Credits/ultra, 0 Generierungen). Kein Generierungswerkzeug.
2. **Offizielle Schnittstelle:** Higgsfield-Adressen aus dieser Umgebung nicht erreichbar.
3. **Claude in Chrome (gewählt):** Ihr Computer «Ardit» ist sichtbar, bietet seine Ordner (auch den neu angelegten
   «ImmoReady-Higgsfield») Cloud-Sitzungen aber nicht an; Ursache nennt der Computer nicht (üblich: App-Version).
4. **Manuell:** vorbereitet – `docs/higgsfield-paket/` (7 Referenzbilder, 32 Aufträge mit Modell, Einstellungen, Prompt, Zieldatei).

Nächster Schritt: Auftrag 01 (Aussenansicht) in Higgsfield starten – selbst oder in einer Claude-Sitzung auf Ihrem Computer.
Die Dateien schalten Medienrundgang, Videos und Bilder beim nächsten Build automatisch ein.

## Umgesetzt in diesem Durchgang

| Bereich (Verantwortung) | Ergebnis |
|---|---|
| Release (F) | Veralteter `dist-release/cdn/` entfernt (Live-Stand 09.11. in `docs/rollback/live-2026-11-09/`). `tools/release-check.py` prüft Startseite, 7 Leistungsseiten, Sitemap, Verweise, gestrichene Inhalte und schreibt ein Manifest. Freigabe je Release (`rise.json → release`): `rise.py --launch` meldet «nicht freigegeben», `cdn-release.py` bricht ab; der Kandidat bleibt baubar |
| Einstieg (A, C) | «Professionelle Liegenschaftsbetreuung» · Titel · «Entdecken Sie unsere Dienstleistungen direkt im Gebäude.» · «Gebäude betreten» / «Für Verwaltungen». Text kompakt unten links, Demo-/Detail-/Licht-Schalter öffentlich ausgeblendet |
| Medienrundgang (C) | `src/tour/tour-media.js`, `rise.json → tour.media`: 7 Bereiche (Aussen, Garten, Eingang, Treppenhaus, Wohnung, Bad, Technikraum), Übergangsvideos (überspringbar: Knopf, Klick, Esc), Hotspots, Vor/Zurück, Raumwahl, Tastatur, Wischen, Ladehinweis erst nach 0,4 s, ohne Video bzw. bei «Bewegung reduzieren» Überblendung. Aktiv, sobald alle Szenenbilder vorliegen; sonst 3D |
| Leistungsmedien (C) | Video-Einbindung Wasserhahn und Technikraum (`assets/media/`), Higgsfield-Bilder ersetzen Canva-Bilder (`assets/photos/`), Kennzeichnung «Symbolbild (KI)» / «Symbolvideo (KI)» bleibt |
| Verwaltungen (D, C) | Anfrageformular: Anliegen, Anzahl Liegenschaften, Wohneinheiten, Standort, Leistungen, Intervall, Beginn, Kontakt – Pflicht nur Standort, Name, E-Mail. Wix-kompatibel, ReadyOS liest die Angaben. **Kein Dokumenten-Upload** (Wix-Gratisplan) → Hinweis auf E-Mail. Keine Preise, keine Stundensätze |
| ReadyStudio | Liste auf vier tatsächlich verfügbare Leistungen gekürzt; Aussagen zu «automatisierten Abläufen» und «Auftragsverwaltung» entfernt; ReadyOS nicht erwähnt |
| Fehlerbehebungen | Video-Pause (ein einzelner Clip wurde > 1600 px hoch; Zustand jetzt aus dem Video), Hotspots waren vom Textbereich verdeckt, Umbruch «Verwaltungen» bei 320 px, Kontrast der neuen Footer-Links |

## Tests (Gesamtlauf nach dem Umbau, jede Datei einzeln)

| Prüfung | Ergebnis |
|---|---|
| test_rise | 39/39 |
| t7 · t9 · t11 · t12 · t13 · t14 · t15 | 68/68 · 18/18 · 38/38 · 14/14 · 24/24 · 28/28 · 10/10 |
| t16 · t17 · t18 | 19/19 · 18/18 · 17/17 |
| t19 | 81/82 – «Geometrie nicht pauschal erhöht» (502 386 Eckpunkte, Grenze aus V17); **vorbestehend**, Geometrie wurde in früheren Aufträgen bewusst erweitert, nicht verändert |
| t20 | 42/42, 1 übersprungen (Stationsbilder-Vergleich braucht Git-Tag `v17-ausgang`, in dieser Kopie nicht vorhanden) |
| t21 · t22 · t23 · t24 · t25 | 21/21 · 20/20 · 25/25 · 31/31 · 25/25 |
| t26 Videos | **18/18** (beide Pause-Prüfungen behoben) |
| t27 · t28 · t29 | 23/23 · 51/51 · 47/47 |
| t31 Formular (neu: Verwaltungsformular) · t32 ReadyOS · t33 Leistungsseiten | 17/17 · 16/16 · 48/48 |
| t35 Medienrundgang (neu, echtes Abspielen/Überspringen im Browser, Prüfbilder) | 25/25 |
| Release-Prüfung | bestanden (60 Dateien, 8 Seiten) |
| Lighthouse mobil (lokal, Brotli) Startseite | Performance 94–98 · Barrierefreiheit 100 · Best Practices 100 · SEO 100 · LCP 1,5–1,8 s · CLS 0 |
| Lighthouse mobil Leistungsseite | 100 · 100 · 100 · 100 |

Zwölf Prüfungen in t11, t14, t19, t22–t25 erwarteten den früheren Aufbau und wurden auf die neue Vorgabe umgestellt
(nicht abgeschwächt). **Nicht geprüft:** Safari, echtes iPhone, echtes Android, echte GPU (hier nicht verfügbar);
Claude in Chrome und Chrome-DevTools-Konnektor liessen sich in dieser Umgebung nicht starten – verwendet wurden Playwright
(Chromium) und die Lighthouse-CLI. Live-Werte können abweichen.

## Eingesetzte Skills und Werkzeuge

ReadyStudio Website-Prüfung (Kriterien, Ampel) · ImmoReady Offerte und Auftragsprüfung (Angebotslogik Verwaltungen: Monatspauschalen,
keine Stundensätze, keine Preise) · Higgsfield-Konnektor (lesend) · Wix-Konnektor (lesend: Formularschema) · Artifact (Vorschau,
ReadyStudio-Logo) · Playwright, axe, Lighthouse-CLI · Git. **Nicht eingesetzt:** Figma, Canva, Finance, Gmail, Kalender.
Subagenten: einer (Abruf der Higgsfield-Dokumentation, gescheitert an der Netzsperre).

## Offene Punkte und Freigaben

1. Higgsfield-Produktion (32 Aufträge) – Weg siehe oben.
2. Bestätigen: Leistungsumfang Technik/FM und Renovationen; Hinweis «Unterlagen per E-Mail» statt Upload.
3. Wix-Formular um neue Leistungsschlüssel erweitern (Änderung am Live-Formular, nur mit Freigabe).
4. Gerätetest iPhone Safari / Android.
5. Neue ausdrückliche Veröffentlichungsfreigabe für «cinematic-2026-11» (`rise.json → release`).

## Lieferung

- Vorschau: `dist/immoready-vorschau.html` (eine Datei) bzw. `dist-release/site/` (Produktionsform, mit kleinem Webserver öffnen).
- ZIP: `/home/user/immoready/immoready-cinematic-final-2026-11-27.zip`.
- Bilder: `docs/cinematic/vorher/`, `docs/cinematic/nachher/` (inkl. Verwaltungsformular und Medienrundgang mit Prüfbild).
- Produktion: `docs/HIGGSFIELD-PRODUKTION.md`, `docs/higgsfield-paket/`, `docs/cinematic/BILDER.md`.
