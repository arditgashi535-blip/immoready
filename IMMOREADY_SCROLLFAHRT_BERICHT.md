# ImmoReady – Scrollfahrt durchs Mehrfamilienhaus · Bericht

Stand 03.12.2026 · Zweig `cinematic-2026-11` · Ausgangscommit **`78442cf`** (Arbeitsbaum war sauber) · **nicht veröffentlicht**,
Release weiterhin nicht freigegeben; die Live-Seite ist unverändert.

## Ergebnis in Kürze

Beim Öffnen steht das Haus da. Scrollen bewegt die Kamera aufs Haus zu, durch den Garten, zur Tür, durch die offene Tür in die Halle
und weiter durch Wohnung, Bad und Technikraum bis zum Abschluss. Hochscrollen läuft dieselbe Fahrt rückwärts, beim Anhalten steht das
Bild. Bild, Bewegung, Beschriftung, Stationsleiste und Knöpfe hängen an **einem** Wert: der Scrollposition.

**Was es ist und was nicht:** Die Fahrt besteht aus Standbildern mit berechneter Bewegung, nicht aus einem gefilmten Durchgang.
Zusammenhängend wirkt der Abschnitt **Eingang → offene Tür → Halle**, weil dort ein neues Zwischenbild die Lücke schliesst. Alle
anderen Wechsel sind Bildübergänge (siehe «Medienlücken»).

## Fehler im Ausgangsstand (reproduziert)

Im ZIP `immoready-webseite-2026-11-29.zip` (Ordner `website/` über lokalen Webserver): 470 px Scrollen liessen die Szene auf «aussen»;
der Abschnitt war nur einen Bildschirm hoch, die Stationen wechselten ausschliesslich per Knopf. Beim Laden wurden alle Bilder des
Rundgangs und alle Leistungsbilder sofort geholt. Die im Auftrag erwähnte Bildschirmaufnahme (MP4) lag in dieser Sitzung nicht vor.

## Wichtigste Änderungen

| Bereich | Änderung |
|---|---|
| Antrieb | `src/tour/tour-media.js` neu: Fortschritt aus der Scrollposition, stehende Bühne (`position: sticky`), Abschnitt um die Länge der Fahrt höher. Mausrad, Trackpad, Touch und Tasten scrollen nativ – nichts wird abgefangen. Knöpfe, Stationsleiste und «Gebäude betreten» scrollen an die passende Stelle (kein zweiter Zustand). Der Tastaturfokus bleibt beim Scrollen, wo er ist |
| Türmoment | Neues Zwischenbild «offene Tür an der Schwelle» (mit Canva erzeugt, aus Eingang und Halle abgeleitet). Die Kamera fährt auf die Tür zu, die Tür steht offen, dahinter liegt genau die Halle der nächsten Station |
| Stationen | 8 statt 7: neu «Bewertung & Vermittlung» als Abschluss (vorhandene Strassenansicht). «Immobilienpräsentation» als Punkt an der Aussenansicht. Damit sind alle acht Leistungen aus der Fahrt erreichbar |
| Beschriftung | Je Station Leistungsname, ein Satz, Link zu Details oder Anfrage. Texte liegen übereinander in einem festen Feld – nichts springt beim Wechsel. Punkte im Bild blenden während der Bewegung aus |
| Laden | Nur das Startbild hat Vorrang; weitere Bilder laden in der Nähe ihrer Verwendung und werden vor dem Einblenden dekodiert. Leistungsbilder weiter unten laden erst beim Hinscrollen |
| Handy | Bild oben, Beschriftung darunter, alles in der stehenden Bühne über der Kontaktleiste; kürzere Scrollstrecke (80 %). Im niedrigen Querformat ruhige Darstellung |
| Ruhige Darstellung | Bei «Bewegung reduzieren»: keine Fahrt, alle acht Stationen per Knopf, gleiche Links |
| Videos (vorbereitet) | Liegt für zwei aufeinanderfolgende Stationen ein Clip vor, wird er direkt über die Scrollposition gefahren (vor und zurück). Heute sind keine Clips vorhanden |
| Referenzen (vorbereitet) | `rise.json → references.items` erzeugt einen Referenzbericht auf der Leistungsseite, den Link «Ausgeführtes Projekt ansehen» an der Station und eine Karte auf der Startseite. Heute leer – es erscheint nichts |
| Behoben nebenbei | Teamfotos hätten den Build abgebrochen (Hilfsfunktion zu spät definiert) – korrigiert |

## Wahl der Medienlösung (am Eingang geprüft)

| Variante | Befund | Entscheid |
|---|---|---|
| Vorhandene 3D-Kameraroute | Räumlich durchgehend, aber die Grafik wirkt wie ein Rendering und passt nicht zu den Fotos des Einstiegs (genau das wurde früher beanstandet). Auf echten Grafikkarten nie gemessen; in der Testumgebung 0,5–1,8 s je Bild | nicht gewählt; bleibt als Rückfall und in der Web-Komponente |
| Zwischenbilder aus der 3D-Szene | wären Renderings zwischen Fotos – sichtbarer Stilbruch | nicht gewählt |
| Kurzer, seekbarer Clip | Technik eingebaut und mit Testclips geprüft. Echtes Material fehlt: Higgsfield hat 3010 Credits, lässt sich von hier aber nicht bedienen (Konnektor nur lesend) | vorbereitet; ein gezielter Auftrag steht in `docs/HIGGSFIELD-PRODUKTION.md` |
| Standbilder + ein Zwischenbild, Bewegung aus der Scrollposition | reagiert sofort auf Richtungswechsel, kleines Ladevolumen, keine Dekoder | **gewählt** |

## Medienlücken (ehrlich)

| Abschnitt | Heute | Für eine durchgehende Fahrt fehlt |
|---|---|---|
| Gebäude → Garten | Heranfahren + Überblendung | 1–2 Zwischenansichten aus niedrigerer Höhe |
| Garten → Eingang | Heranfahren + Überblendung (Perspektive ähnlich) | 1 Zwischenansicht auf dem Weg |
| Eingang → Tür → Halle | **zusammenhängend** (Zwischenbild «offene Tür») | für echte Bewegung der Tür: ein Clip |
| Halle → Wohnung | Seitenschritt | Treppe/Lift, Wohnungstür, Flur |
| Wohnung → Bad | Seitenschritt | Blick zur Badtür |
| Bad → Technikraum | Abstieg | Treppe ins Untergeschoss |
| Technikraum → Abschluss | Hinausfahren | – (bewusster Schnitt nach draussen) |

## Messung: derselbe Ablauf vorher und nachher

Chromium (Playwright, ohne Grafikkarte), lokaler Server mit Kompression, kalter Cache. Werkzeug: `node tools/fahrt-messung.js <ordner>`;
Rohdaten in `docs/scrollfahrt/`.

| | Desktop 1440×900 vorher | nachher | Handy 390×844 (Emulation) vorher | nachher |
|---|---|---|---|---|
| Startbild (LCP) | 256 ms | 196 ms | 132 ms | 144 ms |
| Ladevolumen beim Öffnen | 2091 KB, 17 Bilder | **951 KB, 5 Bilder** | 1624 KB, 17 Bilder | **636 KB, 5 Bilder** |
| Layoutverschiebung (CLS) | 0,011 | 0,016 | 0 | 0 |
| 470 px scrollen | Szene bleibt stehen | Kamera fährt aufs Haus zu | Szene bleibt stehen | Kamera fährt aufs Haus zu |
| Länge der Fahrt | 0 (nur ein Bildschirm) | ca. 10 300 px, 8 Stationen | 0 | ca. 7 400 px, 8 Stationen |
| Bildabstände während der ganzen Fahrt (vor + zurück) | – | Median 16,7 ms · 95 % ≤ 33,4 ms · längster 50 ms · 25 von 922 Bildern > 33 ms | – | Median 16,7 ms · 99 % ≤ 16,8 ms · keiner > 33 ms |
| Lange Aufgaben (> 50 ms) | 0 | 0 | 0 | 0 |
| Volumen nach der ganzen Fahrt | 2091 KB | 2375 KB | 1624 KB | 1038 KB |

Einordnung: Auf dem Desktop fallen in dieser Umgebung rund 3 % der Bilder auf 30 Bilder/s, vor allem wenn zwei grosse Bilder gleichzeitig
skaliert werden (Software-Grafik). Lange Aufgaben gibt es keine. Auf echten Geräten ist das nicht gemessen. Der LCP-Unterschied auf dem
Handy (132 → 144 ms) liegt in der Streuung. {{LH}}

## Tests

| Prüfung | Ergebnis |
|---|---|
| **t38 Scrollfahrt (neu)** – echte Medien über HTTP: Start, 470 px, Anhalten, vorwärts/rückwärts alle Stationen, gleiche Position = gleiches Bild, Türmoment, Pause und Richtungswechsel in der Tür, Sprünge, Tastatur, Fokus, Leistungsnamen/Links je Station (1440×900, 1280×720), Punkte im Bild ohne Überschneidung, Anfrage mit Vorauswahl, Rückkehr von der Leistungsseite, Ende der Fahrt, «Tour überspringen», Grössenwechsel, Handy 390×844 und 360×640 mit Touch-Ereignissen, Drehung, «Bewegung reduzieren», ausgefallenes Bild, langsames Netz | **36/36** |
| **t39 Referenzen (neu)** – mit Prüfeintrag in temporärer Kopie: Bericht, Link an der Station, Karte, Ablehnung ohne Freigabe / mit Symbolbild / ohne Bildbeschreibung | **13/13** |
| t35 Scrollfahrt mit Testclips – Video folgt der Scrollposition vor und zurück, wird erst in der Nähe geladen, ausgefallenes Video → Bilder | 19/19 |
| t36 Bilder · t37 Team/Kennzeichnung | 13/13 · 16/16 |
| Seitentests | test_rise 39/39 · t7 68/68 · t9 18/18 · t21 21/21 · t22 20/20 · t23 25/25 · t24 31/31 · t25 25/25 · t26 18/18 · t31 17/17 · t32 16/16 · t33 48/48 · t15 10/10 |
| Gesamtprüfung `tools/site-audit.js` (23 Seiten × 5 Breiten, Links, Bilder, axe) | 0 Befunde (nach Korrektur einer Hotspot-Beschriftung) |
| Release-Prüfung | {{REL}} |
| Web-Komponente, iFrame-Schnittstelle, 3D-Fassung (`IR_NO_MEDIA=1`) | {{3D}} |

**Womit geprüft:** Chromium über Playwright – Desktop real gerendert (ohne Grafikkarte), Handy als **Emulation** mit Touch-Ereignissen.
**Nicht geprüft:** Safari/WebKit und Firefox (nicht installiert), echtes iPhone, echtes Android, echte Grafikkarte, echtes Mobilfunknetz.
«Claude in Chrome» braucht Ihren verbundenen Computer (nicht verbunden). {{DEVTOOLS}}

{{ABNAHME}}

## Eingesetzte Werkzeuge

Git · Python/Node-Build des Projekts · Playwright (Chromium) · axe-core · Lighthouse-CLI · ffmpeg (Aufnahme nach MP4) ·
Canva-Konnektor (1 Bild: Zwischenbild «offene Tür», 1 Export) · Higgsfield-Konnektor (nur Guthaben gelesen, nichts generiert) ·
{{AGENT}}. Skills: Leitfaden «ReadyStudio Website-Prüfung» (Kriterien). Nicht eingesetzt: Explore-Agent (der Aufbau war aus den
vorherigen Arbeitsschritten bekannt), Claude in Chrome, SearchFit SEO (Überschriften, Alt-Texte und Links prüft die Gesamtprüfung).

## Leistungsseiten

Alle acht Leistungsseiten geprüft (Name, Bild der richtigen Fläche, Kennzeichnung «Symbolbild», Anfrageweg mit Vorauswahl): t36 und
Gesamtprüfung ohne Befund. Inhaltlich unverändert – offen bleibt Ihre Bestätigung des Umfangs von «Technischer Gebäudeunterhalt» und
«Renovationen».

## Was die Seite noch besser machen würde

1. **Gartenreferenz** (Liste in `docs/REFERENZEN.md`): Nachher-Foto quer (mind. 1600 px), wenn möglich Vorher-Foto vom selben Standpunkt,
   Gemeinde und Jahr, je 1–2 Sätze zu Ausgangslage, Arbeit und Ergebnis, schriftliche Freigabe des Kunden, Name der fotografierenden Person.
2. **Clip «durch die Tür»** aus Higgsfield (4–6 s) – Auftrag mit Start-, Zwischen- und Endbild steht bereit.
3. Zwischenansichten für Halle → Wohnung (Wohnungstür, Flur) und Bad → Technikraum (Treppe).
4. Echte Fotos für die Leistungsseiten, sobald vorhanden.
5. Kurzer Test auf Ihrem iPhone und einem Android-Gerät.

## Lieferung

- Private Prüffassung: Claude-Artefakt (gleiche Adresse wie bisher).
- Aufnahmen: `docs/scrollfahrt/scrollfahrt-desktop.mp4` (Start → Garten → Eingang → durch die Tür → Halle → Wohnung → rückwärts) und
  `scrollfahrt-handy.mp4`.
- ZIP: `/home/user/immoready/immoready-webseite-2026-12-03.zip`.
- Livegang: unverändert gesperrt bis zu Ihrer ausdrücklichen Freigabe (`rise.json → release`).
