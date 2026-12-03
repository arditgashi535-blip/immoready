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
| Startbild (LCP) | 256 ms | 192 ms | 132 ms | 128 ms |
| Ladevolumen beim Öffnen | 2091 KB, 17 Bilder | **953 KB, 5 Bilder** | 1624 KB, 17 Bilder | **638 KB, 5 Bilder** |
| Layoutverschiebung (CLS) | 0,011 | 0,016 | 0 | 0 |
| 470 px scrollen | Szene bleibt stehen | Kamera fährt aufs Haus zu | Szene bleibt stehen | Kamera fährt aufs Haus zu |
| Länge der Fahrt | 0 (nur ein Bildschirm) | ca. 10 800 px, 8 Stationen | 0 | ca. 7 800 px, 8 Stationen |
| Bildabstände während der ganzen Fahrt (vor + zurück) | – | Median 16,7 ms · 95 % ≤ 33,3 ms · längster 33,5 ms · 19 von 940 Bildern > 33 ms · keiner > 50 ms | – | Median 16,7 ms · 99 % ≤ 16,8 ms · keiner > 33 ms |
| Lange Aufgaben (> 50 ms) | 0 | 0 | 0 | 0 |
| Volumen nach der ganzen Fahrt | 2091 KB | 2377 KB | 1624 KB | 1040 KB |

Einordnung: Auf dem Desktop fallen in dieser Umgebung rund 2 % der Bilder auf 30 Bilder/s, vor allem wenn zwei grosse Bilder gleichzeitig
skaliert werden (Software-Grafik). Lange Aufgaben gibt es keine. Auf echten Geräten ist das nicht gemessen. **Lighthouse mobil** (lokal, komprimiert, vier Läufe): Performance 91–97 · Barrierefreiheit 100 · Best Practices 100 · SEO 100 ·
LCP 1,8–2,8 s · CLS 0–0,001. Zwischenstand während der Arbeit: Die erste Fassung der Scrollfahrt hatte auf dem Handy eine
Layoutverschiebung von 0,56 (Bedienzeile rückte nach dem Laden hoch, der nächste Abschnitt schaute kurz hervor) – behoben, indem
Abstand, Bildhöhe und Abschnittshöhe schon im Stylesheet stehen. Lighthouse allein sagt nichts über die Flüssigkeit der Fahrt;
dafür steht die Zeile «Bildabstände».

## Tests

| Prüfung | Ergebnis |
|---|---|
| **t38 Scrollfahrt (neu, 51 Prüfpunkte)** – echte Medien über HTTP: Start, 470 px, Anhalten, vorwärts/rückwärts alle Stationen, gleiche Position = gleiches Bild, Türmoment, Pause und Richtungswechsel in der Tür, Sprünge, Tastatur, Fokus, Leistungsnamen/Links je Station (1440×900, 1280×720), Punkte im Bild ohne Überschneidung, Anfrage mit Vorauswahl, Rückkehr von der Leistungsseite, Ende der Fahrt, «Tour überspringen», Grössenwechsel, Handy 390×844 und 360×640 mit Touch-Ereignissen, Drehung, «Bewegung reduzieren», ausgefallenes Bild, langsames Netz; dazu alle Befunde der unabhängigen Abnahme als feste Prüfpunkte | **51/51** |
| **t39 Referenzen (neu)** – mit Prüfeintrag in temporärer Kopie: Bericht, Link an der Station, Karte, Ablehnung ohne Freigabe / mit Symbolbild / ohne Bildbeschreibung | **13/13** |
| t35 Scrollfahrt mit Testclips – Video folgt der Scrollposition vor und zurück, wird erst in der Nähe geladen, ausgefallenes Video → Bilder | 19/19 |
| t36 Bilder · t37 Team/Kennzeichnung | 13/13 · 16/16 |
| Seitentests | test_rise 39/39 · t7 68/68 · t9 18/18 · t21 21/21 · t22 20/20 · t23 25/25 · t24 31/31 · t25 25/25 · t26 18/18 · t31 17/17 · t32 16/16 · t33 48/48 · t15 10/10 |
| Gesamtprüfung `tools/site-audit.js` (23 Seiten × 5 Breiten, Links, Bilder, axe) | 0 Befunde (nach Korrektur einer Hotspot-Beschriftung) |
| Release-Prüfung `tools/release-check.py` | bestanden (79 Dateien, 8 Seiten), Release nicht freigegeben |
| Web-Komponente (t13), iFrame-Schnittstelle (t12), 3D-Fassung `IR_NO_MEDIA=1` | t12 14/14 · t13 24/24 · t11 38/38 · t14 28/28 · t16 19/19 · t17 18/18 · t18 17/17 · t27 23/23 · t28 51/51 |
| 3D-Prüfungen mit Abweichung | t19 81/82 · t20 abgebrochen (Zeitüberschreitung) · t29 46/47 – **dieselben drei Abweichungen wie am Ausgangsstand** (am 29.11. gegen den unveränderten Commit vom 28.11. nachgewiesen: Testumgebung, nicht die Änderungen). Nicht als bestanden gezählt |

**Womit geprüft:** Chromium über Playwright – Desktop real gerendert (ohne Grafikkarte), Handy als **Emulation** mit Touch-Ereignissen.
**Nicht geprüft:** Safari/WebKit und Firefox (nicht installiert), echtes iPhone, echtes Android, echte Grafikkarte, echtes Mobilfunknetz.
«Claude in Chrome» braucht Ihren verbundenen Computer (nicht verbunden). Der Chrome-DevTools-Konnektor startet in dieser Umgebung nicht
(kein Bildschirmserver, läuft als root); die Messung erfolgte deshalb über Playwright mit den Browser-Schnittstellen für LCP,
Layoutverschiebung, lange Aufgaben, Netzwerk und Bildabstände.

## Unabhängige Abnahme (separater Agent, ohne Kenntnis der Umsetzung)

Der Agent prüfte die gebaute Seite 22 Minuten lang nach Ihren Kriterien und fand Mängel, die meine eigenen Tests nicht abgedeckt
hatten. Alle sind behoben und als feste Prüfpunkte in t38 aufgenommen:

| Befund der Abnahme | Schwere | Behebung |
|---|---|---|
| Fällt ein Bild aus, blieb die Bühne an dieser Station dunkel | hoch | Es bleibt immer das zuletzt gezeigte bzw. nächstgelegene geladene Bild stehen; geprüft mit Ausfall von Bad, Halle und Türbild |
| Handy: Stationsleiste abgeschnitten und nicht scrollbar; vier Stationen per Touch nicht erreichbar; Fokus verschob die ganze Bühne | hoch | Leiste passt in die Breite, scrollt waagrecht, aktive Station immer sichtbar; Bühne verschiebt sich nicht mehr |
| Browser-Zurück landete in etwa jedem fünften Versuch am Seitenanfang | mittel | Die Stelle der Fahrt wird gemerkt und nach «Zurück» wiederhergestellt (8 von 8 Versuchen) |
| An der Tür wechselte die Beschriftung, bevor das Bild wechselte | mittel | Beschriftung wechselt erst, wenn das neue Bild überwiegt; über die ganze Fahrt alle 60 px geprüft |
| Bei verzögerten Bildern kurz leere Bühne | mittel | wie Bildausfall: gültiges Bild bleibt stehen |
| Fokus fiel beim Scrollen ins Leere, wenn er in der Beschriftung lag | mittel | Fokus geht auf die Stationsleiste |
| Station ging bei Grössenwechsel/Drehung verloren | mittel | Stelle der Fahrt bleibt erhalten, auch über die ruhige Darstellung hinweg |
| Handy: Punkte im Bild ohne lesbaren Namen | mittel | Punkte sind beschriftet; stösst ein Etikett an, wandert es auf die andere Seite |
| Punkte bei 1920×1080 und 1024×600 von der Leiste verdeckt | niedrig | Etiketten weichen automatisch aus; passt auch der Punkt nicht, wird er ausgeblendet (Leiste und Knöpfe führen an dieselben Ziele) |
| 36 px dunkler Streifen unter der Bühne | niedrig | Bühne füllt die Fläche unter dem kompakten Kopf |
| Drei schnelle Klicks auf «Weiter» zählten nur einmal; Pfeiltaste liess den Fokus zurück | niedrig | beides korrigiert |

**Urteil des Prüfers zum Türmoment, unverändert gültig:** «Es wirkt wie ein gut gemachter Bildwechsel, nicht wie eine Fahrt durch die
Tür.» Die Tür öffnet sich nicht sichtbar; man sieht erst die geschlossene, dann die offene Tür, dann die Halle. Die Motive passen
zueinander, deshalb ist die Abfolge räumlich nachvollziehbar. Durch die geschlossene Glastür sieht man im ersten Bild aber einen
dunklen Gang, der nicht zur Halle passt. Ich habe die Überblendung danach verkürzt (weniger Doppelbild), das Grundurteil bleibt:
Eine echte Fahrt braucht einen Clip. **Nicht behoben** (ausserhalb der Vorgabe): Bei 320 px Breite fehlt der kurze Satz und das Bild
ist klein. Von der Abnahme nicht prüfbar: Schwung beim Wischen, bewegliche Adressleiste, Bildrate.

## Eingesetzte Werkzeuge

Git · Python/Node-Build des Projekts · Playwright (Chromium) · axe-core · Lighthouse-CLI · ffmpeg (Aufnahme nach MP4) ·
Canva-Konnektor (1 Bild: Zwischenbild «offene Tür», 1 Export) · Higgsfield-Konnektor (nur Guthaben gelesen, nichts generiert) ·
ein separater Abnahme-Agent. Skills: Leitfaden «ReadyStudio Website-Prüfung» (Kriterien). Nicht eingesetzt: Explore-Agent (der Aufbau war aus den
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
