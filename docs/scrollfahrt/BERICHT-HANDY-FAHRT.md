# Fahrt durchs Gebäude auf dem Handy – Bericht

Stand 23.12.2026 · Auftrag «Masterprompt» · Zweig `claude/nifty-mendel-f7195b` · nichts veröffentlicht, `release.approved` bleibt `false`

## 1. Was geprüft wurde – und was nicht

**Alles in diesem Bericht ist Simulation.** Geprüft wurde die gebaute Seite `dist/site` in Chromium (Playwright, ohne Fenster,
ohne Grafikkarte). Handybreiten laufen mit Touch-Eingaben über das DevTools-Protokoll und vierfach gedrosseltem Prozessor,
das Netz wird über das DevTools-Protokoll gedrosselt. Im zweiten Durchgang (Abschnitt 9) kamen zwei weitere Browser-Engines
und der eingebettete Rahmen des Vorschau-Links dazu – ebenfalls ohne echtes Gerät.

| | Stand |
|---|---|
| Chromium-Simulation 360×740, 390×844 (Touch, Prozessor 4×), 768×1024 (Touch), 1440×900 (Mausrad) | geprüft |
| Echtes iPhone (Safari), echtes Android-Gerät (Chrome) | **nicht geprüft** |
| WebKit – dieselbe Engine wie Safari, hier als WebKitGTK 2.52.6 unter Linux | geprüft im zweiten Durchgang (Abschnitt 9) – das ist **kein** Safari und **kein** iPhone |
| Firefox ESR 153.9 (Gecko) | geprüft im zweiten Durchgang (Abschnitt 9) |
| Safari auf dem Mac | **nicht geprüft** |
| Eingebetteter Rahmen wie im privaten Vorschau-Link | in Chromium nachgestellt (Abschnitt 9); der echte Rahmen ist nicht geprüft |
| Ältere iPhones (iOS 14 und älter) | **nicht geprüft**, nur das Skript und das Stylesheet durchgesehen; die dort fehlende Einheit für die Fensterhöhe ist in Chromium nachgestellt (Abschnitt 9, Punkt 14) |
| «Bewegung reduzieren», Handy im Querformat, vergrösserte Schrift | nur nachgestellt (Chromium: Einstellung des Browsers, Fenstergrösse, Schriftgrösse der Seite) – Abschnitt 9 |
| Desktop: Kopf bei vergrösserter Schrift, Lesbarkeit der Beschriftung über dem Bild | gemessen in Chromium (Kontrast je Textzeile gegen das Gezeichnete), Stichproben in WebKitGTK und Firefox – Abschnitt 9, Punkte 15 und 16; kein echter Bildschirm |
| Drehen des Geräts | nur nachgestellt (Fenstergrösse getauscht) |
| Ein- und ausfahrende Browserleiste | nur nachgestellt (Fensterhöhe −56 px) |
| Tabwechsel | nur nachgestellt (`visibilitychange`) |
| Bildrate auf echter Grafikkarte | **nicht gemessen** (Software-Rendering; Desktopwerte sind deshalb eine Untergrenze) |
| Arbeitsspeicher | nur in Chromium ohne Fenster gemessen |
| Echte Mobilfunknetze | **nicht geprüft** (gedrosselt: Fast 3G, Slow 3G, 9 Mbit/s) |
| Versand über Wix Forms | **nicht geprüft** – die Vorschau läuft im Demo-Modus, es wurde nichts gesendet |

## 2. Gefundene Ursachen

1. **Übergänge als Video.** Die Filme zwischen den Stationen liefen über `<video>`: vorwärts als Wiedergabe in Tempostufen,
   rückwärts über eine zweite Datei, im Stand über `currentTime`. Das Bild hinkte der Scrollposition hinterher – in der
   Handy-Simulation bis 822 px bei schnellem Wischen, die Umkehr der Richtung kam nach 33–217 ms. Ein Video kann nicht
   «sofort an jeder Stelle» stehen, es muss dorthin spulen.
2. **Zu viele Daten am Anfang.** Alle 14 Videodateien wurden nach dem Laden der Reihe nach geholt: 11,0 MB in den ersten
   12 Sekunden (Handy), 23,7 MB auf dem Desktop – gleichzeitig mit dem ersten Bild und der Bedienung.
3. **Film und Standbild passten nicht aufeinander.** Das erste und das letzte Videobild zeigten einen anderen Ausschnitt und
   eine andere Helligkeit als das Standbild der Station – beim Wechsel sprang das Bild, am Anfang blendete kurz das erste
   Videobild zurück. Am deutlichsten an der Tür (Eingang → Treppenhaus).
4. **Arbeit bei jedem Scroll-Bild.** Lage und Grösse der Bühne wurden bei jedem Scroll-Ereignis neu gemessen.
5. **«Tour überspringen».** Die Seite scrollte weich durch die ganze Fahrt statt direkt zum Ziel; ein zweiter Tipp auf denselben
   Link tat nichts (gleiche Sprungmarke, kein Ereignis); während des Ladens lag der Link hinter der Kontaktleiste (bei
   langsamem Netz erst nach 11,6 s bedienbar).
6. **Zwei Zählungen der Stationen.** «Was an den Stationen anfällt» zählte anders als die Fahrt (Wohnung 04, Sanitär 05, der
   Treppenhaus-Clip unter «Station 3 · Eingang»).
7. **Bedienzeile.** Text und Knöpfe sprangen beim ersten Scrollen (57 px) und rutschten auf kleinen Handys (360×740,
   414×736, 320×568) unter die Kontaktleiste.
8. **Punkte im Bild.** Die Koordinaten bezogen sich auf das Querformatbild; auf dem Tablet hochkant lagen sie bis 150 px
   neben dem Motiv, vier waren hinter der Stationsleiste verschwunden.
9. **Drehen.** Die Station ging verloren, auf dem Tablet verschob sich die Fahrt je Drehung um 0,05–0,1 Stationslängen; der
   Arbeitsspeicher wuchs in Chromium je Drehung um rund 20 MB (Hoch- und Querformat wechselten im selben Bildelement).
10. **Hängender Abruf.** Lieferte ein Abruf kein Byte mehr, blieb ein Ladeplatz dauerhaft belegt.
11. **Videos weiter unten.** Die Einblick-Videos luden ihre Standbilder (161 kB) vor dem ersten Bild der Seite und liefen auf
    dem Handy zu mehreren gleichzeitig.
12. **Formular.** Abgelehnte Fotos: Die Meldung wurde sofort wieder gelöscht; dieselbe Datei liess sich doppelt anhängen; die
    ausgeblendete Kontaktleiste blieb per Tastatur erreichbar.
13. **Zurück im Verlauf.** Ob die Seite nach «zurück» wieder an der verlassenen Stelle stand, hing von der Höhe der
    verlassenen Seite ab: Passte die gemerkte Lage hinein, stellte der Browser sie vor dem Seitenwechsel her und der Router
    verwarf sie (Seitenanfang); sonst kam sie verspätet und bis rund 50 px daneben. Der Fokus lag danach nie auf dem
    benutzten Link.
14. **«Gebäude betreten» fuhr träge an.** Die Gleitfahrt in die Eingangshalle dauert rund 14 s; der Anlauf nahm 16 % davon
    (2,3 s) – 0,3 s nach dem Tipp hatte sich das Bild erst 5 px bewegt.

## 3. Änderungen

Alle Änderungen stehen in den Quellen (`src/`, `rise.json`, `build.py`, `tools/`) und überleben den Build.

**Fahrt**
- Übergänge als **Bildfolgen auf einem Canvas** statt Video (`src/tour/tour-media.js`, `tools/fahrt-sequenzen.py`,
  `assets/tour-media/*.bin`): Jede Scrollposition hat sofort ihr Bild, vorwärts wie rückwärts. Handy 720×648 mit 100 Bildern je
  Übergang, Tablet/Desktop 1280×720 mit 150 Bildern; je zwei Teile (Teil 1 = jedes vierte Bild, damit ist der Übergang schon
  fahrbar).
- **Anschluss Film ↔ Standbild in die Folgen gerechnet**: Das erste und das letzte Bild jeder Folge ist das Standbild der
  Station (Ausschnitt, Helligkeit und Kamerabewegung angeglichen). Die Tür gehört zum Übergang Eingang → Treppenhaus.
- **Laden nach Bedarf**: zuerst der aktuelle Übergang, dann der vorherige, bei guter Verbindung Teil 1 des nächsten; höchstens
  zwei Abrufe gleichzeitig; Datensparmodus und 2G laden keine Bildfolge (Standbild-Übergänge), 3G nur Teil 1; drei Versuche; ein
  Abruf ohne Daten wird nach 15 s abgebrochen. Höchstens 24 dekodierte Bilder im Speicher.
- Film oder Standbild wird beim Eintritt in den Übergang entschieden. Trifft die Folge später ein, blendet der Film weich ein –
  **ein verspäteter Clip ändert nie Station, Lage oder Beschriftung**.
- Eine Aktualisierung je Bild (`requestAnimationFrame`), Geometrie zwischengespeichert, Bewegung über `transform`/`opacity`.
  Es wird nur gescrollt – kein Abfangen von Mausrad oder Finger, keine Scrollsperre, keine Warteschlange von Fahrten.
  Jede Eingabe beendet eine laufende Gleitfahrt sofort.
- «Gebäude betreten»: An- und Auslauf der Gleitfahrt höchstens 0,7 s.

**Stationen und Wege**
- Eine Zuordnung für alle acht Stationen: **01 Gebäude · 02 Garten · 03 Eingang · 04 Treppenhaus · 05 Wohnung · 06 Bad ·
  07 Technikraum · 08 Vermittlung** (Stationsleiste, «Was an den Stationen anfällt», Sprungziele). Der Clip «Hauswartung im
  Treppenhaus» zeigt das Treppenhaus und gehört zu 04 (`rise.json → assets.videos.slots[].scene`).
- «Im Rundgang ansehen» springt direkt an die richtige Station, der Fokus steht auf dem Stationsknopf.
- «Tour überspringen» führt sofort zu «Acht Leistungen. Ein Partner.», beendet eine laufende Fahrt, wirkt auch beim zweiten
  Tipp und schon während des Ladens. Seitenwechsel beginnen sofort oben.
- **Zurück im Verlauf**: auf der Startseite wieder dieselbe Station, auf allen anderen Seiten wieder dieselbe Stelle; der
  Fokus steht auf dem Link, über den die Seite verlassen wurde (`src/p3b.html`, `history.state`).

**Darstellung**
- Bedienzeile bleibt im Bild (320–412 px, 701–760 px, niedrige Fenster); kein Sprung beim Losfahren. Die Kontaktleiste ist im
  Finale ausgeblendet und dann auch per Tastatur nicht erreichbar.
- Punkte im Bild folgen dem Bildausschnitt und weichen Text, Stationsleiste und Knöpfen aus; nur sichtbare Punkte sind
  anklickbar. Tablet hochkant zeigt das ganze Bild oben, den Text darunter.
- Drehen: Station und Stelle bleiben (Handy und Tablet), wer unterhalb der Fahrt liest, bleibt an seiner Stelle. Hoch- und
  Querformat der Stationsbilder liegen als zwei Bildelemente bereit.

**Videos weiter unten**
- Standbilder der Einblicke laden erst in der Nähe des Sichtbereichs; auf dem Handy spielt ein Clip gleichzeitig; Pause, wenn
  der Clip unsichtbar ist, der Rundgang im Bild ist oder der Tab verborgen. Datensparmodus, 2G und «Bewegung reduzieren»:
  kein automatisches Abspielen.

**Formular (Demo-Modus)**
- Fotos: nur JPG, PNG, HEIC/HEIF, höchstens fünf, je höchstens 10 MB; die Meldung zu abgelehnten Dateien bleibt stehen; keine
  doppelten Dateien; Eingaben bleiben bei Fehlern erhalten; Fokus am Dateifeld sichtbar.

**Unverändert**: Design, Logo, Farben, Schrift, Schweizer Schreibweise, alle acht Leistungen, Ardit Gashi als allein
vorgestellter Geschäftsführer und Inhaber, die vier Standorte Regensdorf (Ostring 6), Würenlos (Haldeweg 17), Suhr
(Bahnhofstrasse 12) und Cham (Hinterbergstrasse 17). Es wurde **nichts neu generiert** (0 Higgsfield-Credits) – die Bildfolgen
sind aus den vorhandenen sieben Clips gerechnet. Keine Originaldatei fehlt.

## 4. Messungen vorher und nachher

«Vorher» ist der Stand vor dem Auftrag (Commit `9613fd8`), gemessen mit denselben Skripten und demselben Ablauf.

### Handy-Simulation 390×844, Touch, Prozessor 4× (`tools/fahrt-handy-messung.js`)

«Rückstand» = Abstand zwischen der Scrollposition und der Stelle, die das Bild gerade zeigt (95 % der Messungen liegen
darunter). «Umkehr» = Zeit, bis das Bild nach einem Richtungswechsel des Fingers in die neue Richtung läuft.

| Ablauf | Rückstand des Bilds | Umkehr der Richtung | Bildabstand p95 |
|---|---|---|---|
| langsam vom Eingang durch die Tür | 7 px → **0 px** | – | 33,4 → 16,8 ms |
| in der Tür stoppen, siebenmal vor und zurück | 43 px → **0 px** | 33–133 ms → **17 ms** | 33,4 → 16,8 ms |
| schnell Garten → Bad und sofort zurück | 822 px → **0 px** | 217 ms → **17 ms** | 33,4 → 33,3 ms |
| Wisch mit Nachlauf | 160 px → **0 px** | – | 16,8 → 16,8 ms |

Lange Aufgaben im Hauptthread (über 50 ms): 0 → 0. Fehler in der Konsole: keine.

**Datenmenge beim Start** (leerer Cache, 9 Mbit/s, 70 ms Laufzeit, die ersten 12 Sekunden): 11,04 MB (davon 9,25 MB Video)
→ **2,05 MB** (davon 0,74 MB Bildfolge für den ersten Übergang). Navigation bedienbar nach 1,25 s → 1,18 s.

### Ganze Fahrt vor und zurück (`tools/fahrt-messung.js`)

Die ganze Fahrt mit dem Mausrad hin und zurück, ohne Drosselung.

| | Desktop 1440×900 vorher → nachher | Handygrösse 390×844 vorher → nachher |
|---|---|---|
| übertragen beim Laden der Seite | 23 652 kB, 30 Abrufe → **2 833 kB, 10 Abrufe** | 22 938 kB, 30 Abrufe → **1 546 kB, 10 Abrufe** |
| übertragen nach der ganzen Fahrt | 27 050 → 30 414 kB | 24 016 → **12 494 kB** |
| Bildabstand Median / p95 / grösster | 16,7 / 49,9 / 66,6 ms → 16,7 / **33,4** / 50,1 ms | 16,7 / 16,8 / 33,3 ms → 16,7 / 16,8 / 33,4 ms |
| Bilder über 33 ms / über 50 ms | 91 / 12 von 937 → **46 / 2** von 882 | 0 / 0 von 832 → 1 / 0 von 849 |
| lange Aufgaben | 0 → 0 | 0 → 0 |

Zwei Werte sind **nicht besser** geworden und gehören dazu:

- **Desktop, Datenmenge nach der ganzen Fahrt** (27,1 → 30,4 MB): Die Bildfolgen in 1280×720 sind zusammen grösser als die
  früheren Videos. Sie werden aber erst geladen, wenn man zum Übergang fährt – nicht mehr alle beim Start.
- **Verschiebungswert des Browsers (CLS) während der Fahrt in der Vorschau** (Handygrösse 0,02 → 0,16 in dieser Messung mit
  Radschritten von 94 px): Am Seitenanfang bleibt die Bedienzeile jetzt auf dem Bildschirm stehen, bis der Kopf kompakt ist
  – früher scrollte sie mit und rutschte unter die Kontaktleiste. Der Browser zählt alles als Verschiebung, was weder
  mitscrollt noch fixiert ist, also auch diese stehende Zeile. Je Bild nachgemessen steht sie still (Spanne 0 px bei allen
  vier Breiten, `tools/abnahme/start-verschiebung.js`). Die Strecke ist in der Vorschau wegen des Hinweisbands lang
  (74–104 px), in der öffentlichen Fassung ohne Band 26–36 px. Mit dem Finger gemessen: Vorschau 0,004–0,082, ohne Band
  0,001–0,018 (als gut gilt ein Wert unter 0,1).

### Aufnahme desselben Ablaufs

`docs/scrollfahrt/handy-vorher-nachher.mp4` zeigt denselben Wisch-Ablauf vorher und nachher nebeneinander (langsam in die Tür,
vor und zurück, weiter ins Treppenhaus, schnell vom Garten ins Bad und zurück; der helle Punkt ist der Finger). Die Aufnahme
entsteht in Chromium ohne Grafikkarte und hat rund 25 Bilder je Sekunde – sie zeigt, ob Bild und Text dem Finger folgen, nicht
die Bildrate eines echten Geräts.

## 5. Abnahmefälle (Endstand, Simulation)

Ausgaben je Lauf: `docs/scrollfahrt/abnahme/` (`_lauf.txt` = Dauer und Ende je Skript). Breiten 360, 390, 768, 1440.

Alle 20 Läufe endeten ohne Fehler; in keiner Ausgabe steht «FEHL».

**Fall A – leerer Cache, gedrosseltes Netz, während des Ladens «Tour überspringen», dann eine Leistung öffnen**

| | nachher · Fast 3G (alle vier Breiten) | nachher · Slow 3G (360, 390) | vorher · 390 px (Fast 3G / Slow 3G) |
|---|---|---|---|
| erstes Bild des Browsers | 1,0–1,2 s | 3,4 s | 2,0 s / 5,7 s |
| «Tour überspringen» im Bild | nach 1,3–1,5 s (63 kB geladen) | nach 3,8 s | nach 4,2 s / 11,6 s |
| Tipp auf den Link | «Acht Leistungen. Ein Partner.» nach 282–292 ms im Bild | nach 283–288 ms | traf die Kontaktleiste und öffnete die Offerte |
| Leistung «Hauswartung» öffnen | nach 287–359 ms | nach 245–314 ms | Link nicht erreichbar |
| übertragen nach 12 s | 1,5–2,7 MB | 0,5 MB | – |

Der Link wirkt schon, bevor das Skript der Seite geladen ist; die Seite bleibt danach an der Überschrift stehen (12 s
beobachtet, keine Messung ausserhalb des Bilds).

**Fall B – langsam vom Eingang durch die Tür, stoppen, vor und zurück; schnell Garten → Bad und zurück; Sprung über die
Stationsleiste bei gedrosseltem Netz** (24 Schritte, alle in Ordnung)

| Breite | Bildabstand p95 / grösster | Bilder über 25 ms / über 50 ms | Rückstand des Bilds (p95) | Umkehr |
|---|---|---|---|---|
| 360×740, Finger, Prozessor 4× | 16,8 / 50 ms | 28 / 0 von 1025 | 0 px | 17 ms |
| 390×844, Finger, Prozessor 4× | 16,8 / 67 ms | 23 / 2 von 1165 | 0 px | 17 ms |
| 768×1024, Finger | 16,8 / 33 ms | 2 / 0 von 1732 | 0 px | 17 ms |
| 1440×900, Mausrad | 16,8 / 50 ms | 16 / 0 von 940 | 17 px, schnell 187 px | 50 ms |

Rücksprünge des Bilds: 0. Rückblenden auf das erste Filmbild: 0. Lange Aufgaben: 0. Doppelte Stationswechsel: 0. Nach dem
Sprung über die Stationsleiste (Bad, sofort danach Garten) bleibt das Ziel aktiv, auch wenn die Bildfolge erst 3 s später
eintrifft (Lage unverändert). Auf dem Desktop glättet die Seite die Stufen des Mausrads kurz – daher der Rückstand; das Bild
steht 0,2–0,35 s nach dem letzten Radschritt.

**Fall C – eine Bildfolge blockieren** (Übergang Eingang → Treppenhaus; 4 Breiten × 6 Arten: nicht gefunden,
Verbindungsabbruch, abgeschnitten, hängend, verspätet, verspätet mitten im Übergang): 164 Prüfungen in Ordnung. Statt des
Films steht das Standbild; Text, Stationsanzeige und Punkte passen; die anderen Übergänge behalten ihren Film; «Hauswartung
anfragen» öffnet die Offertanfrage und «zurück» steht wieder am Eingang (+0 px). Die verspätete Folge ändert weder Station
noch Lage. Keine Skriptfehler.

**Fall D – Sanitärvideo → Bad 06 → Sanitäranfrage** (4 Breiten): 40 Prüfungen in Ordnung. Der Clip steht unter «Station 06 ·
Bad»; «Im Rundgang ansehen» öffnet Bad 06 mit Fokus auf dem Stationsknopf, der Clip hält an; die Offertanfrage übernimmt
«Sanitärarbeiten»; «zurück» steht an derselben Stelle (+0 px) mit Fokus auf dem Knopf. Ungültige Eingabe: vier genaue
Meldungen an den Feldern, Fokus im ersten fehlerhaften Feld, die Eingaben bleiben. Nachgestellter Demo-Fehler: Meldung im
Bild, Auswahl und Eingaben unverändert. Ergebnis im Demo-Modus ohne Versandbestätigung; keine Anfrage ausser Seitenabrufen,
nichts im Browserspeicher.

**Fall E – Dauerlauf** (3 Runden je Breite: Tour zweimal, drehen, Menü, Detailseite und zurück): 28 Prüfungen in Ordnung.

| | 360×740 | 390×844 | 768×1024 | 1440×900 |
|---|---|---|---|---|
| Stichproben Bild/Text/Stationsanzeige, mit Widerspruch | 490, 0 | 518, 0 | 571, 0 | 445, 0 |
| Stationswechsel je Runde, doppelte Ereignisse | 14 / 14 / 14, 0 | 14 / 14 / 14, 0 | 14 / 14 / 14, 0 | 14 / 14 / 14, 0 |
| Zuhörer nach Runde 1 / 2 / 3 | 172 / 172 / 172 | 172 / 172 / 172 | 164 / 164 / 164 | 166 / 166 / 166 |
| JS-Speicher nach Runde 1 / 2 / 3 | 3,06 / 3,14 / 3,24 MB | 3,04 / 3,14 / 3,25 MB | 3,09 / 3,20 / 3,28 MB | 3,05 / 3,15 / 3,24 MB |
| Arbeitsspeicher der Seitenprozesse | 425 / 428 / 434 MB | 426 / 427 / 428 MB | 612 / 612 / 610 MB | 629 / 635 / 628 MB |
| übertragen je Runde | 11,0 MB / 0 / 0 | 11,0 MB / 0 / 0 | 25,7 MB / 0 / 0 | 27,6 MB / 0 / 0 |

Höchstens 24 dekodierte Bilder gleichzeitig. Konsole ohne Fehler, keine fehlende Datei, nichts doppelt geholt.

Weil der Speicher in drei Runden noch leicht stieg, lief derselbe Ablauf bei 390×844 zusätzlich **20 Runden** am Stück
(`fall-e-390-20runden.json`, 3424 Stichproben ohne Widerspruch, je Runde 14 Stationswechsel, 0 doppelte Ereignisse):

| | Start | Runde 1 | Runde 5 | Runde 9 | Runde 10 | Runde 15 | Runde 20 |
|---|---|---|---|---|---|---|---|
| JS-Speicher | 1,75 MB | 3,07 | 3,31 | 3,32 | 3,34 | 3,39 | 3,40 MB |
| Arbeitsspeicher Seitenprozess | 167 MB | 341 | 355 | 360 | 332 | 334 | 335 MB |
| Arbeitsspeicher Grafikprozess | 74 MB | 88 | 87 | 88 | 87 | 86 | 88 MB |
| Zuhörer / dekodierte Bilder | 138 / 4 | 172 / 24 | 172 / 24 | 172 / 24 | 172 / 24 | 172 / 24 | 172 / 24 |

Der Seitenprozess steigt bis Runde 9 von 341 auf 360 MB, gibt dann 28 MB frei und bleibt bis Runde 20 bei 332–335 MB; der
JS-Speicher läuft bei 3,4 MB aus. In dieser Simulation wächst also nichts unbegrenzt. Auf echten Handys ist der
Arbeitsspeicher nicht gemessen.

**Einzelprüfungen**

- *Wege* (81 in Ordnung): alle acht Leistungen öffnen ihre Detailseite und die Offertanfrage mit der gewählten Leistung;
  «zurück» steht in allen 32 Fällen an derselben Stelle (+0 px); Menü, Vorher-Nachher-Regler, 6 von 6 Fragen, 16 Kontaktlinks,
  Leiste «Anrufen / Offerte»; mit der Tastatur ist nur erreichbar, was sichtbar ist.
- *Formular* (40 in Ordnung): Pflichtfelder, Meldungen, Fotos (JPG, PNG, HEIC; höchstens fünf; je höchstens 10 MB),
  «Portfolio besprechen» öffnet die Verwaltungsanfrage, Demo-Ergebnis ohne Versandbestätigung.
- *Navigation* (4 Breiten): «Gebäude betreten» setzt das Bild sofort in Bewegung und erreicht die Eingangshalle nach 14,7 s;
  «Tour überspringen» führt zu «Acht Leistungen. Ein Partner.», auch während einer Fahrt und beim zweiten Tipp; «Im Rundgang
  ansehen» steht nach 18–77 ms an der richtigen Station; Sprungziele `#reise`, `#leistungswelt`, `#leistungen`.
- *Bedienzeile*: bei 10 Fenstergrössen (320×568 bis 1440×900) über der Kontaktleiste und im Bild, auch am Seitenanfang.
  *Erste Pixel der Fahrt*: die Knöpfe stehen je Bild still (Spanne 0 px, 8 Fälle).
- *Punkte im Bild*: Lage und Ausweichen an allen Stationen protokolliert (`punkte.txt`).
- *Einblick-Videos*: Handy – während des Rundgangs wird kein Einblick-Video und kein Standbild dazu geladen, bei den Einblicken
  spielt ein Clip; Tab verborgen: nichts spielt. «Bewegung reduzieren» und Datensparmodus: kein Clip startet von selbst, von
  Hand geht es. Desktop: mehrere Clips gleichzeitig (siehe offene Punkte).
- *Drehen, Browserleiste, Tabwechsel* (nachgestellt): die Station bleibt (`stabil.txt`); Tablet nach fünf Drehungen bei
  7,2487 → 7,2439 Stationslängen, mitten im Übergang 7,8470 → 7,8470. Wer unterhalb der Fahrt liest, steht nach Drehen und
  Zurückdrehen wieder an seiner Stelle (24 Fälle, Abweichung −16 bis +40 px). 15 Bilddateien, keine doppelt geholt.
  Arbeitsspeicher des Seitenprozesses über acht Drehungen: 253 → 260 MB (vor der Korrektur rund +20 MB je Drehung,
  `fall-e-390-vor-drehkorrektur.json`).

## 6. Tests

Gesamtlauf `npm test` mit dem Endstand (baut die Vorschau, die Release-Fassung und den 3D-Rundgang neu; 32 Prüfdateien,
rund 35 Minuten, ohne Wiederholung): **912 Prüfungen bestanden, 1 fehlgeschlagen.**

| Prüfdatei | Ergebnis |
|---|---|
| `t38-scrollfahrt` (Fahrt mit den echten Bildfolgen, über HTTP) | 51 von 51 |
| `t40-handy-fahrt` (neu: Wischen, Umkehr, Sprünge, Laden, Drehen, Wege, «Bewegung reduzieren») | 32 von 32 |
| `test_sequenzen.py` (neu: alle 28 Bildfolgen-Dateien, Kopf, Bildzahl, Ränder) | 4 von 4 |
| `t35-medienrundgang`, `t36`, `t37`, `t39` (Bild-Rundgang, Kennzeichnung, Referenzen) | 22, 13, 16, 13 – alle bestanden |
| `t7`, `t9`, `t21`–`t26` (Seite, Interaktionen, Handy, Inhalte, Videos) | 229 – alle bestanden |
| `t31`–`t33` (Release-Fassung: Formular, ReadyOS, SEO-Seiten) | 17, 16, 48 – alle bestanden |
| `t11`–`t14`, `t16`–`t18`, `t20`, `t27`–`t29` (3D-Rundgang, Komponente, Einbettung) | 321 – alle bestanden |
| `t19-v17` (3D-Rundgang) | 81 von 82 |
| `test_rise`, `t15-velo` | 39, 10 – alle bestanden |

- Der eine Fehlschlag ist «Geometrie nicht pauschal erhöht» in t19 (502 386 Eckpunkte, Grenze 451 680). Er betrifft den
  3D-Rundgang, nicht die Seite, und bestand schon vor diesem Auftrag: `src/tour/geometry.part.js`, `tour-core.js`, die
  Lichtdaten und `tests/t19-v17.js` sind seit dem Ausgangsstand unverändert. Die Prüfung wurde nicht angepasst.
- An bestehenden Prüfungen geändert: t35 und t38 prüfen jetzt Bildfolgen statt Videoelemente; t31 klickt nach einem
  Formularfehler erst, wenn die Seite steht (vorher traf der Klick in rund jedem dritten Lauf in die weiche Bewegung zum
  Fehlerfeld und die Prüfung brach ab – ein Fehler der Prüfung, nicht der Seite; danach 8 von 8 Läufen bestanden).
- Gesamtprüfung `node tools/site-audit.js dist/site`: 16 Seiten × 5 Breiten = 80 Ansichten, 2999 Links, 229 Bilder,
  32 axe-Läufe – **0 Befunde**.
- Ausgaben je Prüfdatei: `shots/testlauf/` (nicht im Repository, entsteht bei jedem Lauf neu).

## 7. Offene Punkte

1. **Echte Geräte**: iPhone (Safari) und Android (Chrome) sind nicht geprüft – vor dem Livegang Pflicht. Dabei besonders auf
   die Fahrt mit dem Finger, das Drehen und den Arbeitsspeicher achten.
2. **Garten → Eingang**: Der Film beginnt in einer anderen Einstellung als das Standbild (die Anfahrt ist gerechnet). Sauber
   lösbar nur mit einem neuen Clip – 35 Higgsfield-Credits, erst nach Freigabe.
3. **Sichtabnahme** der sieben Übergänge und der Videos durch den Inhaber.
4. **Bildrate auf dem Desktop**: gemessen ohne Grafikkarte (p95 33 ms); auf echter Hardware nicht gemessen.
5. **Tablet und Desktop** spielen mehrere Einblick-Clips gleichzeitig, wenn sie zusammen im Bild sind (auf dem Handy nur einen).
6. **Test t19** (3D-Rundgang, nicht Teil der Seite): die Prüfung «Geometrie nicht pauschal erhöht» schlägt fehl (502 386 statt
   höchstens 451 680 Eckpunkte). Das bestand schon vor diesem Auftrag; an der 3D-Szene wurde nichts geändert.
7. **Livegang**: nicht freigegeben. Wix, Domain und die öffentliche Website wurden nicht angefasst.
8. **Vorher-Nachher-Regler auf dem iPhone**: am Gerät prüfen (Abschnitt 9, Punkt 3) – die Zeigerbedienung ist in Chromium,
   Firefox und WebKitGTK geprüft, nicht in Safari auf dem iPhone.
9. **Suchmaschinen-Seiten der Release-Fassung** (`tools/seo-pages.py`, nicht Teil der Vorschau): Sie haben ein eigenes kleines
   Stylesheet mit automatischer Silbentrennung, auch in Überschriften. Beim Livegang mit ansehen.
10. **Knöpfe und Links bei stark vergrösserter Schrift** (ab 150 % auf dem Handy): Sie brechen im Notfall weiterhin ohne
    Trennstrich («Anruf|en» in der Kontaktleiste). Das bestand schon vorher; nichts wird abgeschnitten und keine Seite ist
    breiter als das Fenster.
11. **Vorschau mit Hinweisband** (nur die private Vorschau, öffentlich gibt es das Band nicht): Auf sehr kleinen
    Handy-Fenstern ist das Bild am Seitenanfang nur ein schmaler Streifen (9–26 px bei 320 × 568, 375 × 553, 360 × 560),
    bis das Band weggescrollt ist. Auf dem Desktop in niedrigen Fenstern (1024 × 600) liegt die Bedienzeile am Seitenanfang
    rund 29 px unter dem Rand, bis das Band weggescrollt ist (Abschnitt 9, Punkt 13).
12. **Handy im Querformat**: Der erste Bildschirm zeigt Kopf und Bild; Titel, Knöpfe und Bedienzeile folgen beim Scrollen
    (vorher waren sie gar nicht erreichbar – Abschnitt 9, Punkt 12). Eine eigene Queransicht mit Text neben dem Bild wäre
    eine Gestaltungsfrage und ist nicht gebaut.
13. **Ältere Browser** (Safari vor 15.4, Chrome vor 108): Die Höhe der Bühne ist berichtigt (Abschnitt 9, Punkt 14); ob dort
    alles andere stimmt (Seitenverhältnis-Angaben, `overflow:clip`), ist ohne ein solches Gerät nicht geprüft.
14. **Abdunkelung hinter der Beschriftung auf dem Desktop** (Abschnitt 9, Punkt 15): Das ist eine sichtbare Änderung am
    Einstieg – bitte ansehen (`docs/scrollfahrt/lesbarkeit-vorher-nachher.jpg`). Die Überzeile (kleine Schrift in
    Grossbuchstaben) erreicht an den hellsten Bildstellen nicht überall 4,5 : 1; mehr ginge nur mit einem dunkleren Bild
    oder einer grösseren bzw. kräftigeren Überzeile – das ist eine Gestaltungsfrage und nicht entschieden.
15. **Firefox ohne Weichzeichner hinter der Stationsleiste** (Desktop): In Firefox ESR dieser Prüfumgebung (ohne
    Grafikkarte) scheint das Bild scharf durch die Stationsleiste; lesbar bleibt sie. Das bestand schon vorher. Ob Firefox
    auf echter Hardware den Weichzeichner zeichnet, ist nicht geprüft.

## 8. Nachvollziehen

```bash
python3 build.py
```

```bash
npm run test:fahrt
```

```bash
npm run abnahme:fahrt
```

```bash
node tools/fahrt-handy-messung.js dist/site nachher
```

Skripte und Beschreibung der Abnahme: `tools/abnahme/README.md`.

Zweiter Durchgang (WebKit und Firefox müssen installiert sein, siehe `tools/abnahme/README.md`):

```bash
xvfb-run -a -s "-screen 0 1600x1200x24" node tools/abnahme/engines.js webkit dist/site
```

```bash
node tools/abnahme/engines.js firefox dist/site
```

```bash
node tools/abnahme/trennung.js dist/site
```

```bash
node tools/abnahme/im-rahmen.js dist/site
```

## 9. Zweiter Durchgang: andere Browser, eingebetteter Rahmen (23.12.2026)

Derselbe Auftrag kam ein zweites Mal. Der erste Durchgang war abgeschlossen; offen war vor allem, was er **nicht prüfen konnte**.
Der zweite Durchgang hat deshalb dort gesucht: in zwei weiteren Browser-Engines, im eingebetteten Rahmen des Vorschau-Links und
im Skript selbst (was ältere iPhones nicht kennen) – und bei vergrösserter Schrift, wie sie viele Menschen am Handy
eingestellt haben. Dabei kamen drei Fehler zum Vorschein, die Chromium in der Prüfumgebung nicht zeigt, und einer, der mit
normaler Schrift nicht auffällt: Ab 115 % Textgrösse passte die Bedienung der Fahrt auf dem Handy nicht mehr ins Bild.
Zuletzt habe ich die Darstellungen geprüft, die der erste Durchgang nur gestreift hatte – «Bewegung reduzieren», das Handy im
Querformat und die Vorschau mit ihrem Hinweisband auf kleinen Fenstern. Dort lagen drei weitere Fehler (Punkte 11–13), zwei
davon seit dem Bau der Scrollfahrt: Die Bedienzeile lag hinter der Kontaktleiste bzw. war im Querformat gar nicht erreichbar.
Ganz am Schluss kam der Desktop an die Reihe, den der Auftrag nur am Rand nennt: der Kopf bei vergrösserter Schrift und die
Lesbarkeit der Beschriftung über dem Bild (Punkte 15 und 16). Punkt 15 verändert das Aussehen des Einstiegs auf dem Desktop
leicht – er ist dort ausdrücklich so gekennzeichnet.

### Was zusätzlich geprüft wurde

| Umgebung | Umfang | Ergebnis (Endstand) |
|---|---|---|
| Eingebetteter Rahmen, Chromium, 390 und 1440 px: `<iframe sandbox>` unter fremder Adresse – mit eigenem Ursprung · ohne (Speicher gesperrt) · ohne und ohne abrufbare Bildfolgen | Fahrt, Sprungziele, «Tour überspringen», Leistung und zurück, «Im Rundgang ansehen», Formular (`im-rahmen.js`) | 60 von 60 Prüfungen bestanden, keine Skriptfehler |
| **WebKitGTK 2.52.6** (Engine von Safari), Fenster 447×806 und 1440×862 | Bildfolgen auf dem Canvas, langsam durch die Tür und zurück, Umkehr, Sprung Garten → Bad → Garten, alle acht Stationen, Fenster schmaler/breiter, «Tour überspringen», Menü, Leistung und zurück, Einblick-Clips, «Im Rundgang ansehen», Vorher-Nachher-Regler, Formular (`engines.js webkit`) | 44 von 44 Prüfungen bestanden, keine Skriptfehler |
| **Firefox ESR 153.9.0** (Gecko), Fenster 500×758 und 1440×814 | dasselbe (`engines.js firefox`) | 44 von 44 Prüfungen bestanden, keine Skriptfehler |
| Firefox mit deutschem Trennwörterbuch: 16 Seiten und die acht Stationen bei 320, 360, 390, 500, 768, 1024, 1440 px | Umbruch mitten im Wort ohne festgelegte Trennstelle? Seite breiter als das Fenster? (`trennung.js`) | alle 161 Ansichten in Ordnung |
| Vorher-Nachher-Regler, Chromium, 360/390/768 (Finger) und 1440 (Maus) | waagrecht ziehen, senkrecht wischen, tippen, Maus, Pfeiltasten (`regler.js`) | 27 von 27 Prüfungen bestanden |
| Vergrösserte Schrift (Textgrösse 100, 115, 130, 150, 200 %), Chromium: Fahrt bei 8 Handy-Grössen von 320 × 568 bis 430 × 932, dazu 768 × 1024 und 1280 × 720 – Seitenanfang und alle acht Stationen | Titel, Knöpfe, «Zurück», «Weiter», «Tour überspringen», Stationsleiste im Bild bzw. erreichbar, kein Wort eines Knopfs zerteilt, keine Überbreite (`schriftgroesse.js`) | 0 von 450 Ansichten mit Befund |
| Vergrösserte Schrift, Chromium: alle 16 Seiten bei 320, 360, 390, 768, 1024, 1280, 1440 px | Seite breiter als das Fenster? Umbrüche mitten im Wort? | keine Seite breiter als das Fenster (Handy-Breiten bei 100, 115, 130, 150, 200 %; ab 768 px bei 100, 130, 150, 200 %). Überschriften trennen bei stark vergrösserter Schrift mit Trennstrich; einzelne Wörter in Knöpfen, Links und Beschriftungen brechen ab 150 % ohne Trennstrich um (Abschnitt 7, Punkt 10) |
| «Bewegung reduzieren» (13 Fenstergrössen von 320 × 568 bis 1440 × 900), Handy quer (5 Grössen von 568 × 320 bis 932 × 420), Drehen hochkant → quer → hochkant, Vorschau mit Hinweisband (6 kleine Handy-Fenster) – Chromium | Bedienzeile am Seitenanfang frei? Etwas abgeschnitten? Alle acht Stationen mit «Weiter» und Stationsleiste erreichbar? «Tour überspringen»? (`ruhig-quer.js`) | 69 von 69 Prüfungen in Ordnung |
| Desktop-Kopf bei vergrösserter Schrift, Chromium: 8 Breiten von 981 bis 1920 px × 100, 115, 130, 150, 200 %; dazu Firefox und WebKit mit je 9 Kombinationen | Überdecken sich Logo, Menüpunkte und «Offerte anfragen»? Kompakter Kopf vollständig? Aufklappmenü «Leistungen» im Fenster, alle neun Einträge erreichbar? (`kopf.js`) | 120 von 120 Prüfungen in Ordnung (Chromium); Firefox und WebKit ohne Befund |
| Lesbarkeit der Beschriftung über dem Bild, Chromium: 6 Desktop-Grössen, 800 × 450, dazu Handy und Tablet hochkant, Schrift 100–200 % – alle acht Stationen | Kontrast jeder Textzeile gegen das wirklich Gezeichnete (mindestens 3 : 1 an der hellsten Stelle); Punkte im Bild nicht abgedunkelt (`lesbarkeit.js`) | 33 von 33 Ansichten in Ordnung; kleinster Kontrast an der hellsten Stelle: Überzeile 3,35 : 1, Titel 4,34 : 1, Beschreibung 4,20 : 1; alle Punkte im Bild nicht abgedunkelt. Der Stand davor: 0 von 18 Desktop-Ansichten in Ordnung |

Die Textgrösse ist über die Schriftgrösse der Seite nachgestellt – so wirkt die Einstellung «Schriftgrösse» in Firefox und
Chrome. Die Textgrösse des Betriebssystems bzw. von Safari auf einem echten Gerät ist damit nicht geprüft.

WebKitGTK und Firefox laufen hier als Desktop-Fassungen: kein Finger (die Seite bekommt eine Berührung gemeldet, die
Fernsteuerung schickt Zeigerereignisse vom Typ «touch»), keine ein- und ausfahrende Browserleiste, kleinste Fensterbreite 447
bzw. 500 px, gezeichnet ohne Grafikkarte. **Ein iPhone ersetzt das nicht.**

Messwerte aus diesen Läufen (Handybreite, Schritt für Schritt gescrollt): Rückstand des Bilds hinter der Scrollposition p95 0 px
in beiden Engines; Bildabstand in WebKit im Median 13 ms (p95 27 ms), in Firefox p95 17 ms – beides ohne Grafikkarte.

### Gefundene Ursachen und Änderungen

1. **Stationsleiste nach dem Drehen** – Die aktive Station stand nach einer Breitenänderung angeschnitten oder gar nicht mehr in
   der Leiste (430×932 hoch → quer → hoch: «06 Bad» bei 411–496 von 405 px). Ursache: Die Leiste wurde nur beim Stationswechsel
   in die Mitte geschoben; nach dem Drehen blieb sie, wo sie für die alte Breite stand. WebKit rastete sie zusätzlich über
   `scroll-snap` auf eine fremde Station ein. Änderung: `navPut()` setzt die aktive Station bei jedem Stationswechsel, bei jeder
   Grössenänderung und bei jeder Änderung der Leiste selbst in die Mitte; das Einrasten ist entfernt (`src/tour/tour-media.js`,
   `src/p1.html`).
2. **Überschriften wurden automatisch getrennt** – «Ihre Liegenschaft. Un-sere Verantwortung.», «Jeder Trop-fen zählt.»,
   «Facility Ma-nagement.», «Liegenschaften in gu-ten Händen.». Ursache: `hyphens: auto` für alle Überschriften. Chromium in der
   Prüfumgebung trennt im ausgeglichenen Umbruch zurückhaltender und zeigte es nur bei 320 px («für den nächs-ten Schritt»,
   «digi-tale Innovation») – deshalb fiel es im ersten Durchgang nicht auf. *(Berichtigung: In einer früheren Fassung dieses
   Berichts stand, Chromium habe hier kein Trennwörterbuch. Das war falsch.)* Erhebung in Firefox vor der Änderung: 55 solche
   Trennungen bei 360, 390, 500 und 768 px. Änderung:
   Überschriften trennen nur noch an den festgelegten Stellen des eigenen Wörterbuchs (`hyphens: manual`, `HY` in `src/p3b.html`,
   ergänzt um «Manage-ment» und «funktio-nieren»). Zusammengesetzte Wörter wie «Liegenschafts-betreuung» trennen weiter sauber.
3. **Vorher-Nachher-Regler** – Der Regler war ein unsichtbarer Schieberegler über dem Bild. Safari auf dem iPhone bewegt einen
   Schieberegler nur, wenn der Finger genau auf dem Griff beginnt (hier unsichtbar und klein); ein Wisch daneben tut dort nichts.
   *Das ist eine bekannte Eigenschaft von Safari auf dem iPhone – am Gerät gesehen habe ich es nicht.* Änderung: Die Linie folgt
   jetzt Finger, Maus und Stift überall auf dem Bild; mit dem Finger beginnt das Ziehen erst bei einer waagrechten Bewegung,
   Tippen setzt die Linie, senkrechtes Wischen scrollt die Seite wie überall. Der Schieberegler bleibt für Tastatur und
   Vorleseprogramme (`baSetup` in `src/p3a.html`).
4. **Kleineres**: Die Kontaktleiste «Anrufen / Offerte» verschwand, solange der Regler den Fokus hatte (er galt als Texteingabe);
   `-webkit-user-select` für Safari ergänzt; eine Höhenangabe der ruhigen Darstellung hatte keinen Rückfall für Safari vor
   15.4 *(Berichtigung: Die dort ergänzte Zeile wirkte nicht – siehe Punkt 14)*; zwei doppelte Einträge im Trennwörterbuch entfernt; Logo und Symbol fehlten im eingecheckten `dist/site` (sie
   entstanden erst beim Bauen – die Vorschau war davon nicht betroffen).

5. **Stark vergrösserte Schrift auf dem Handy (Textgrösse 150–200 %)** – Nach Punkt 2 lief die Startseite bei 320 px und doppelter
   Schriftgrösse seitlich über (367 statt 320 px; die Prüfung t20 schlug an): «Objektbetreuung» in 40 px Schrift konnte ohne
   automatische Trennung nicht mehr umbrechen und machte seine Spalte breiter als das Fenster. **Das war eine Folge meiner eigenen
   Änderung aus Punkt 2.** Dahinter lag eine ältere Schwäche: Überschriften und Absätze trugen `overflow-wrap: break-word` – damit
   zählt ein langes Wort mit voller Länge zur Mindestbreite einer Raster- oder Flex-Spalte. «Für Verwaltungen» war deshalb schon
   im Ausgangsstand bei 320 px und 200 % um 38 px zu breit. Änderung: Überschriften und Fliesstext brechen jetzt, statt die Spalte
   zu verbreitern (`overflow-wrap: anywhere`; die Karten «Drei Angebotskonzepte» haben eine schrumpffähige Spalte). Passt ein
   Wortteil einer Überschrift nicht in die Zeile, darf der Browser nur diese eine Überschrift selbst trennen (`hyFit` in
   `src/p3b.html`, Klasse `.hy-a`) – bei normaler Schrift greift das nie. Fünf Begriffe im Trennwörterbuch ergänzt.

   **Nachgebessert:** Die erste Fassung dieser Notfall-Trennung rechnete aus, ob ein Wortteil in die Zeile passt, und lag bei
   Wörtern mit eigener Trennstelle daneben: Bei 130–200 % Schrift brachen Überschriften an 72 Stellen mitten im Wort ohne
   Trennstrich um (16 Seiten bei 320, 360 und 390 px; z. B. «Ansprec|hpartner.»). Jetzt beobachtet `hyFit`, was der Browser
   tatsächlich gesetzt hat: Steht in einer Überschrift ein Wort ohne Trennstrich auf zwei Zeilen, nimmt es dort die eigenen
   Trennstellen heraus und überlässt die Trennung dem Wörterbuch des Browsers – im normalen statt im ausgeglichenen Umbruch
   (der ausgeglichene setzte «Imp-ressum»). Nachher (16 Seiten bei 320, 360 und 390 px, je 100, 130, 150 und
   200 % Schrift): kein Trennstrich an einer falschen Stelle, keine Seite breiter als das Fenster; bei normaler Schrift trägt
   keine Überschrift die Notfall-Trennung. Ohne Trennstrich brechen noch zwei Überschriften um, beide bei 320 px und 200 %
   («Ansprech|partner.», «Schritt|.» – der Punkt rutscht in die nächste Zeile).
   Die Nummer der Formulargruppen wurde bei 200 % zerteilt («0|3») – sie bricht nicht mehr um. Drei weitere Begriffe stehen
   im Trennwörterbuch («Regel-mässig» für die Segmentwahl «Einmalig / Regelmässig», die bei 130 % mitten im Wort umbrach,
   «Gewerbe-liegen-schaften», «Angebots-konzepte»). Vierzehn weitere Kandidaten habe ich wieder herausgenommen: Jede weiche
   Trennstelle wird auch bei normaler Schrift genutzt und verschlechterte dort einzelne Stellen (Knopf «Individuelles
   Unterhalts-/konzept anfragen» bei 320 px, Stationstext «Störungs-/meldungen» bei 390 px). Vergleich aller Seiten bei
   normaler Schrift mit dem Stand davor (16 Seiten × 18 Breiten von 320 bis 1920 px, 288 Ansichten): kein sichtbarer
   Unterschied – Zeilenumbrüche, Breiten, Höhen und Seitenhöhen sind gleich. Das Messverfahren selbst ist ruhig: derselbe
   Stand zweimal verglichen ergibt 0 Unterschiede. (In 6 Ansichten weicht einzig die Breite der Beschriftung des unsichtbaren
   Spam-Schutzfelds der Formulare ab, das ausserhalb des Bildes liegt.)
6. **Sprunglink «Zum Inhalt springen»** – ragte bei doppelter Schriftgrösse mit der unteren Hälfte in die Seite: Er war um feste
   60 px nach oben geschoben, ist bei grosser Schrift aber zweizeilig und 129 px hoch. Jetzt wird er um seine eigene Höhe
   verschoben.
7. **Zwei Prüfungen wackelten** – kein Fehler der Seite. t31 klickte mit erzwungenem Klick in die rund 0,3 s lange Gleitbewegung
   zum ersten fehlerhaften Feld und traf in 2 von 60 Versuchen das Kästchen darunter; die Prüfung wartet jetzt, bis die Seite
   steht (80 von 80). t40 rechnete beim Regler mit der Bildgrösse vor dem Hinfahren; unter der Maus wächst das Bild um 3,5 %.
   Jetzt wird die Linie mit dem Zeiger verglichen (`tests/t40-handy-fahrt.js`, `tools/abnahme/regler.js`, `engines.js`).

8. **Fahrt bei vergrösserter Schrift** – Die Bühne der Fahrt hat eine feste Höhe (die sichtbare Fläche zwischen Kopf und
   Kontaktleiste); was nicht hineinpasst, wird abgeschnitten. Gemessen am Stand vor der Änderung, 8 Handy-Grössen ×
   5 Schriftstufen × 8 Stationen: bei normaler Schrift alles in Ordnung, bei vergrösserter Schrift **240 von 256 Ansichten
   mit Befund** (in Ordnung waren nur 412 × 915 und 430 × 932 bei 115 %):
   - «Tour überspringen» ragte seitlich aus dem Bild (176 Ansichten; bei 390 × 844: 12 px bei 115 %, 49 px bei 130 %,
     97 px bei 150 %).
   - «Zurück», «Weiter» und «Tour überspringen» lagen hinter der Kontaktleiste oder unter dem Bildrand und waren nicht
     erreichbar (112 Ansichten: bei 320 × 568 ab 130 %, bis 390 px Breite ab 150 % – 36 px bei 360 × 640, 166 px bei
     320 × 568 –, bei 200 % auf allen acht Grössen).
   - Knopftexte und der Link zerfielen mitten im Wort («Für Verwaltunge|n», «Sanitäranfra|ge», «überspring|en»;
     137 Ansichten).

   Ursachen: Die Bedienzeile durfte nicht umbrechen. Die zwei Knöpfe einer Station standen in festen Spalten mit
   Mindestbreite 0 – darum zerfielen die Wörter. Und die Bühne schneidet ab, was übersteht.

   Änderungen (`src/p1.html`, `src/tour/tour-media.js`):
   - Die Bedienzeile bricht um; «Tour überspringen» rückt bei Bedarf in eine eigene Zeile.
   - Die Knöpfe stehen nebeneinander, solange jedes Wort ganz in seinen Knopf passt, sonst untereinander.
   - Reicht die Höhe nicht, weichen zuerst Beschreibung und Überzeile der Station (Stufe «knapp» – die Fahrt bleibt
     scrollgesteuert). Reicht auch das nicht, gilt die ruhige Darstellung mit freier Höhe (Stufe «frei»): Bild oben, Titel,
     Text, Knöpfe und Bedienzeile vollständig darunter; die Seite scrollt normal, die Stationen wechseln über «Weiter»,
     «Zurück» und die Stationsleiste. Die aktive Station bleibt beim Wechsel der Stufe erhalten.
   - Entschieden wird für den engsten Zustand: ganz am Seitenanfang, wo der Kopf noch hoch ist. (Ohne das lag die
     Bedienzeile dort bei 360 × 640 und 375 × 667 mit 130 % noch 9–10 px hinter der Kontaktleiste.) Als «passt» gilt auch,
     wenn nur der untere Abstand der Bedienzeile kleiner wird (mindestens 2 px bleiben): Sonst hätte ein iPhone SE mit
     eingeblendeten Browserleisten (375 × 553) bei normaler Schrift wegen 0,2 px die Überzeile verloren.

   **Dieselbe Ursache bei normaler Schrift in sehr niedrigen Fenstern** (Handy-Breite, unter rund 540 px Höhe – z. B.
   geteilter Bildschirm oder ein eingebetteter Browser mit viel eigener Bedienfläche): Am Stand davor lag die Bedienzeile
   bei 390 × 500 am Seitenanfang 56 px und auch nach dem Losscrollen 30 px hinter der Kontaktleiste, bei 430 × 440 waren es
   132 und 106 px – «Zurück», «Weiter» und «Tour überspringen» waren dort gar nicht zu erreichen. Jetzt: ab 560 px
   Fensterhöhe (bei 412 und 430 px Breite ab 580 px) die Fahrt wie bisher, knapp darunter die knappe, unter rund 520 px
   die freie Darstellung (36 Fenstergrössen von 320 × 440 bis 430 × 560 gemessen, vorher und nachher).

   Nachher: In allen 450 geprüften Ansichten (10 Fenstergrössen × 5 Schriftstufen, je Seitenanfang und alle acht Stationen) sind Titel, Knöpfe, «Zurück», «Weiter», «Tour überspringen» und die Stationsleiste im Bild bzw. erreichbar, kein Wort eines Knopfs ist zerteilt, keine Ansicht ist breiter als das Fenster. Bei normaler Schrift gilt in allen 36 geprüften Fenstergrössen (320 × 568 bis 1920 × 1080, auch
   niedrige Fenster wie 375 × 553, 360 × 560 und 800 × 450) unverändert die Fahrt. Welche Stufe gilt (ohne Hinweisband):

   | Fenster | 100 % | 115 % | 130 % | 150 % | 200 % |
   |---|---|---|---|---|---|
   | 320 × 568 | Fahrt | frei | frei | frei | frei |
   | 320 × 800 | Fahrt | Fahrt | knapp | knapp | frei |
   | 360 × 640 | Fahrt | Fahrt | frei | frei | frei |
   | 360 × 740 | Fahrt | Fahrt | knapp | knapp | frei |
   | 360 × 800 | Fahrt | Fahrt | Fahrt | knapp | frei |
   | 375 × 667 | Fahrt | Fahrt | knapp | frei | frei |
   | 390 × 844 | Fahrt | Fahrt | Fahrt | knapp | frei |
   | 412 × 915 | Fahrt | Fahrt | Fahrt | Fahrt | knapp |
   | 430 × 932 | Fahrt | Fahrt | Fahrt | Fahrt | knapp |
   | 768 × 1024 | Fahrt | Fahrt | Fahrt | Fahrt | frei |
   | 1024 × 768 | Fahrt | Fahrt | Fahrt | Fahrt | frei |
   | 1280 × 720 | Fahrt | Fahrt | Fahrt | Fahrt | frei |
   | 1440 × 900 | Fahrt | Fahrt | Fahrt | Fahrt | knapp |
   | 800 × 450 | Fahrt | Fahrt | knapp | frei | frei |
   | 740 × 500 | Fahrt | Fahrt | knapp | frei | frei |

   Die Messungen oben sind ohne das Hinweisband der Vorschau (so verhält sich die öffentliche Seite). Was das Band am
   Seitenanfang zusätzlich bewirkte, steht in Punkt 13.
9. **Zwei alte Überbreiten bei 200 % Schrift auf Tablet und Desktop** – Startseite bei 1024 px (Abschnitt «So läuft eine
   Zusammenarbeit», 17 px zu breit) und drei Leistungsseiten bei 768 px (Verweise auf verwandte Leistungen, 37 px): Ein
   inneres Raster ohne Spaltenangabe richtete seine Spalte nach dem längsten Wort («Pauschalofferte», «Kleinreparaturen»).
   Beide bestanden schon im Ausgangsstand. Jetzt schrumpffähig (`.steps li`, `.related a` in `src/p1.html`). Nachher:
   16 Seiten bei 768, 1024, 1280 und 1440 px mit 150 und 200 % – keine Seite breiter als das Fenster.
10. **Eine weitere Prüfung wackelte** – kein Fehler der Seite: t9 mass die Neigung einer Bildkarte, während die Seite nach dem
    Hinscrollen noch glitt (im Gesamtlauf einmal 1,03° statt mehr als 1,5°). Die Prüfung wartet jetzt, bis die Seite steht
    (4 Läufe, je 18 von 18).

11. **«Bewegung reduzieren» auf dem Handy: Bedienzeile hinter der Kontaktleiste** – Wer am Gerät «Bewegung reduzieren»
    eingeschaltet hat, bekommt die ruhige Darstellung (ein Bild je Station, Wechsel über Knöpfe). Dort lagen «Zurück», «Weiter»
    und «Tour überspringen» am Seitenanfang **46 px hinter der Kontaktleiste «Anrufen / Offerte»** – auf allen sieben gemessenen
    Handy-Grössen (320 × 568 bis 412 × 915) und ebenso bei 740 × 500 und 760 × 580. Erreichbar waren sie erst nach dem
    Losscrollen. Der Fehler bestand seit dem Bau der Scrollfahrt (03.12.2026) und hätte auch die öffentliche Fassung betroffen;
    der erste Durchgang hat «Bewegung reduzieren» nur auf den Ablauf geprüft, nicht auf die Lage der Bedienzeile. Ursache: Die
    Handy-Regel für die Bühnenhöhe zieht den Platz der Kontaktleiste ab (56 px); eine später stehende, gleich gewichtete Regel
    der ruhigen Darstellung setzte die Höhe ohne diesen Abzug neu. Bei 701–760 px Breite fehlte der untere Abstand ganz.
    Änderung: Die Handy-Regel gewinnt (`.mt.mt-static .mt-pin`), bei 701–760 px trägt die Bedienfläche den Abstand der
    Kontaktleiste (`src/p1.html`). Nachher: Bedienzeile auf allen 13 gemessenen Grössen von 320 × 568 bis 1440 × 900 frei
    (8–10 px über der Kontaktleiste, auf Tablet und Desktop 12–22 px über dem Fensterrand), alle acht Stationen mit «Weiter»
    erreichbar, Titel und Stationsleiste stimmen je Station, «Tour überspringen» führt zu den Leistungen.
12. **Handy quer: Text, Knöpfe und Bedienzeile der Fahrt abgeschnitten** – In Fenstern unter 430 px Höhe (Handy im Querformat)
    war von der Fahrt nur das Bild zu sehen; Stationsleiste, Titel, Knöpfe («Gebäude betreten», «Offerte anfragen») und die
    Bedienzeile lagen abgeschnitten darunter und waren **nicht zu erreichen** – weder durch Scrollen noch anders. Gemessen am
    Stand davor: 300 px abgeschnitten bei 667 × 375, 327 px bei 568 × 320, 506 px bei 740 × 360, 517 px bei 844 × 390, 526 px
    bei 932 × 420; direkt nach dem Bild folgte der Abschnitt «Leistungen». Auch dieser Fehler bestand seit dem 03.12.2026 und
    hätte die öffentliche Fassung betroffen. Ursache: wieder die Gewichtung – die Regel «Bühne so hoch wie ihr Inhalt» für
    niedrige Fenster verlor gegen die feste Höhe der ruhigen Darstellung. Änderung: Die Regel gewinnt; die Stationsleiste steht
    in niedrigen Fenstern ab 701 px Breite als Zeile über dem Text statt als Spalte daneben (`src/p1.html`). Nachher: Bild
    oben, darunter Stationsleiste, Titel, Knöpfe und Bedienzeile vollständig (Bühne 544–681 px hoch, die Seite scrollt normal);
    alle acht Stationen mit «Weiter» und über die Stationsleiste erreichbar. Drehen hochkant → quer → hochkant: Die Station
    bleibt, hochkant ist die Fahrt wieder scrollgesteuert an derselben Station (drei Grössen, drei Stationen).
    Im Querformat zeigt der erste Bildschirm damit Kopf und Bild; der Text folgt beim Scrollen.
13. **Vorschau: Das Hinweisband verdeckte die Bedienzeile auf kleinen Handy-Fenstern** – Über dem Kopf der Vorschau steht das
    Band «Prüfhinweis · nicht öffentlich» (auf dem Handy 63–78 px hoch). Die Platzprüfung der Fahrt rechnet bewusst ohne Band,
    damit sich die Vorschau wie die öffentliche Seite verhält. Der Platz des Bands fehlte dann aber am Seitenanfang: Die
    Bedienzeile lag hinter der Kontaktleiste, bis das Band weggescrollt war – 70 px bei 375 × 553, 60 px bei 360 × 560, 56 px
    bei 320 × 568, 19 px bei 390 × 600. Das betrifft **nur die Vorschau** (öffentlich gibt es kein Band) – aber genau die sehen
    Sie auf dem Handy, dort in einem Rahmen, der kleiner ist als der Bildschirm. Änderung: Solange das Band im Bild ist, gibt
    das Bild der Station seinen Platz ab (`--mt-band` in `src/tour/tour-media.js`, Mindesthöhe des Bilds in `src/p1.html`); mit
    jedem gescrollten Pixel wächst es zurück. Nachher: Bedienzeile am Seitenanfang mit Band auf allen 14 gemessenen Handy-
    und Tablet-Grössen (320 × 568 bis 768 × 1024) bei 100, 115 und 130 % Schrift frei (8–18 px über der Kontaktleiste), in
    denselben Stufen wie ohne Band (42 Kombinationen verglichen), auch bei «Bewegung reduzieren». Der Preis: Am Seitenanfang
    ist das Bild in der Vorschau kleiner (375 × 553: 18 statt 96 px, 390 × 664: 131 statt 175 px, 390 × 844: 241 statt
    284 px); nach dem Band hat es seine volle Höhe.
    Auf dem Desktop steht das Bild hinter der Beschriftung und kann keinen Platz abgeben: In niedrigen Fenstern (1024 × 600)
    liegt die Bedienzeile in der Vorschau am Seitenanfang weiterhin rund 29 px unter dem Rand, bis das Band weggescrollt ist.

14. **Ältere Browser: Die Bühne der Fahrt war nur so hoch wie ihr Inhalt** – Die Höhe der Bühne war als Zeilenpaar
    geschrieben: zuerst mit der alten Einheit für die Fensterhöhe («vh»), danach mit der neuen («svh», die Höhe mit
    eingeblendeten Browserleisten). Gedacht war die erste Zeile als Rückfall für Browser, die «svh» nicht kennen (Safari vor
    15.4, Chrome vor 108, Firefox vor 101 – ältere iPhones und Android-Geräte, die keine Updates mehr bekommen). **Das wirkt
    nicht**, sobald in der Angabe eine Variable steht, und das war bei allen neun Höhen der Fahrt so: Der Browser hält die
    zweite Zeile beim Einlesen für gültig, verwirft die erste – und rechnet später ohne «svh» gar keine Höhe. *In der
    statischen Durchsicht weiter oben hatte ich diese Paare für einen wirksamen Rückfall gehalten und sogar eines ergänzt;
    das war falsch.* Grundsatzprobe in allen drei Engines (Chromium, Firefox, WebKit): Mit Variable wirkt die Rückfallzeile
    nicht, ohne Variable schon. Nachgestellt in Chromium, indem die Einheit im Stylesheet durch eine unbekannte ersetzt wird
    (so liest ein älterer Browser sie): Bühne bei 390 × 844 nur 501 statt 709 px hoch, das Bild 96 statt 284 px; bei
    375 × 667 428 statt 540 px; bei 1440 × 900 527 statt 803 px. Die Fahrt lief, aber mit einem schmalen Bildstreifen.
    Änderung: Alle Höhen rechnen über eine Variable für die Fensterhöhe, die nur dort auf «svh» steht, wo der Browser die
    Einheit kennt (`--vh100`, `@supports` in `src/p1.html`). Nachher, gleich nachgestellt: dieselben Masse wie mit «svh»
    (709, 540, 941, 803 px; auch in der ruhigen Darstellung). **Ein altes Gerät habe ich nicht** – geprüft ist das Verhalten
    des Stylesheets, nicht ein Safari 14 als Ganzes.

15. **Beschriftung der Fahrt auf dem Desktop: schlecht lesbar vor hellem Bild** – Auf dem Desktop und dem Tablet quer liegt
    das Bild hinter der Beschriftung. Abgedunkelt war es nur durch einen Verlauf von unten, der bei 58 % der Bildhöhe endet –
    der Textblock reicht höher. Überzeile und die dünn gesetzte erste Titelzeile standen deshalb je nach Station vor hellem
    Himmel oder heller Wand. Gemessen ist der Kontrast jeder Textzeile gegen das, was wirklich dahinter gezeichnet ist, an
    der hellsten Stelle hinter der Zeile (üblich verlangt: 4,5 : 1 für normale, 3 : 1 für grosse Schrift ab 24 px). Vorher
    bei normaler Schrift: 1280 × 720 Überzeile 1,05 : 1 (Station 08), Titel 1,40 : 1, Beschreibung 2,30 : 1; 1440 × 900
    1,36 / 1,60 / 2,87; 1920 × 1080 1,28 / 1,82 / 3,75. Bei vergrösserter Schrift (130–150 %) und in den Stufen «knapp» und
    «frei» (200 %) war der Hintergrund stellenweise heller als die Schrift (rechnerisch 0,75–0,95 : 1). Das bestand seit dem
    Bau der Scrollfahrt und betrifft jede Schriftgrösse; aufgefallen ist es bei der Prüfung der freien Darstellung.
    Änderung (`src/p1.html`): Hinter dem Textblock der Station liegt eine weich auslaufende Abdunkelung – so gross wie der
    Text, sie wächst mit der Schrift und blendet mit dem Text ein und aus. Das Bild daneben bleibt hell. Der Textblock
    ist dafür nur noch so breit wie sein Text (höchstens 660 px wie bisher); die Zeilenumbrüche sind unverändert (verglichen bei sieben Fenstergrössen und Schriftstufen, alle acht Stationen: kein
    Textblock anders). Die Punkte im Bild liegen über der Abdunkelung – darunter wirkten sie ausgegraut. Auf dem Handy und
    dem Tablet hochkant steht der Text unter dem Bild auf dunklem Grund (12 : 1 und mehr); dort ändert sich nichts.
    Nachher, dieselbe Messung über alle acht Stationen: bei normaler Schrift auf sechs Desktop-Grössen (1024 × 768 bis
    1920 × 1080) Überzeile 3,82–4,91 : 1, Titel 5,49–6,83 : 1, Beschreibung 7,38–9,23 : 1; bei 130–150 % Überzeile
    3,40–4,44, Titel 4,39–5,02, Beschreibung 4,20–7,92; bei 200 % (Stufen «knapp» und «frei», bei 1920 × 1080 die Fahrt)
    Überzeile 3,35–3,69, Titel 4,41–4,67, Beschreibung 4,20–4,66. Titel und Beschreibung erfüllen damit überall, was für
    ihre Schriftgrösse verlangt ist. **Die Überzeile (kleine Schrift in Grossbuchstaben) erreicht an den hellsten Stellen
    nicht überall 4,5 : 1** – im Mittel der Zeile sind es bei normaler Schrift 4,56–5,84 : 1. Für mehr müsste das Bild
    sichtbar dunkler werden; der Schatten, den die Schrift ohnehin trägt, ist in der Messung nicht enthalten.
    **Das ist eine sichtbare Änderung am Einstieg auf dem Desktop:** Das Bild ist links unten hinter dem Text dunkler als
    zuvor. Vergleich: `docs/scrollfahrt/lesbarkeit-vorher-nachher.jpg`. Sie steht in einem einzigen Regelblock und lässt
    sich dort zurücknehmen oder abschwächen. Prüfung: t40 (Block 19), `tools/abnahme/lesbarkeit.js` – der Stand davor
    scheitert darin in allen 18 Desktop-Ansichten, eine Gegenprobe mit Punkten unter der Abdunkelung wird erkannt.
    Nebenwirkungen gemessen: Die Bildabstände der Fahrt sind gleich geblieben (1440 × 900, ganze Fahrt vor und zurück, ohne
    Grafikkarte: Median 16,7 ms, 95 % der Bilder bis 33,4 ms, keine langen Aufgaben – vorher wie nachher; Handy unverändert).
    Der Verschiebungswert des Browsers steigt auf dem Desktop leicht, weil die Abdunkelung zur Bedienfläche gehört und
    als Fläche mitzählt: am Seitenanfang bei 1440 px ohne Hinweisband 0,009 → 0,013, mit Band 0,019 → 0,025; beim Laden
    der Seite (die Schrift trifft ein, der Textblock bricht neu um) 0,005–0,015 → 0,010–0,022 in je vier Läufen (als gut
    gilt bis 0,1). Es bewegt sich nicht mehr als vorher – die Knöpfe stehen je Bild still (Spanne 0 px).

16. **Kopf auf dem Desktop bei vergrösserter Schrift** – Das Menü im Kopf (ab 981 px Breite) konnte nur bis zu seinem längsten
    Wort schrumpfen; danach lief es unter den Knopf «Offerte anfragen». Gemessen: bei 150 % Schrift und 981 px lag «Kontakt»
    31 px hinter dem Knopf, bei 200 % zwischen 981 und 1200 px ganz dahinter (bis 130 px; die Seite wurde bei 1024 px
    Fenster 1041 px breit). Das Aufklappmenü «Leistungen» war bei 200 % 1071 px hoch (Fenster 800 px): Die untersten drei
    der neun Einträge lagen unter dem Fensterrand und liessen sich nicht ins Bild holen, weil das Menü mit dem Kopf stehen
    bleibt, wenn die Seite scrollt. Menüpunkte einer zweiten Zeile lagen ausserdem über dem aufgeklappten Menü.
    Änderung (`src/p1.html`): Das Menü bricht bei Platzmangel in eine zweite Zeile um; das Aufklappmenü liegt darüber, ist
    nie höher als der Platz unter dem Kopf und scrollt dann in sich. Bei normaler Schrift ändert sich nichts – eine Zeile,
    Kopf 133 px, Aufklappmenü ohne eigenes Scrollen (nachgemessen bei acht Breiten von 981 bis 1920 px, auch in Firefox
    und WebKit). Nachher: 120 von 120 Prüfungen in Ordnung (8 Breiten × 5 Schriftstufen: nichts überdeckt, kompakter Kopf vollständig, Aufklappmenü im Fenster und alle neun Einträge erreichbar). Der Stand davor scheitert in 22 von 120 Prüfungen. Firefox und WebKit: je neun
    Kombinationen von Breite und Schriftgrösse ohne Befund. Prüfung: t40 (Block 18), `tools/abnahme/kopf.js`.
    **Nachkorrektur nach dem Gesamtlauf:** Die erste Fassung dieser Änderung gab dem Menü den Abstand für die zweite Zeile
    als Innenabstand (je 18 px oben und unten). Der Gesamtlauf zeigte zwei Folgen, beide auch bei normaler Schrift:
    (a) t7 meldete den Verschiebungswert beim Laden mit 0,055 statt unter 0,05 (vorher 0,050) – der Browser zählt den
    Kasten des Menüs mit, wenn die Schrift eintrifft und das Menü 12 px wandert, und der Kasten war 80 statt 44 px hoch;
    (b) die wandernde Markierung unter dem Menüpunkt hängt an der Unterkante dieses Kastens und sass deshalb 22 statt 4 px
    unter dem Menüpunkt (im umbrochenen Menü bei einem Punkt der ersten Zeile 95 px darunter, unter der zweiten Zeile).
    Jetzt ist es ein Aussenabstand: Der Kasten ist wieder so hoch wie seine Zeilen, der Kopf unverändert 133 px. Im
    umbrochenen Menü rückt die Markierung unter die Zeile des Punkts (`src/p3g.html`). Gemessen: Markierung 4 px unter
    dem Punkt wie vor diesem Durchgang (1280 px, alle vier Menüpunkte), bei 200 % Schrift und 1024 px 3,6 bis 4 px in
    beiden Zeilen; t7 dreimal hintereinander 68 von 68 (Verschiebungswert 0,050 · 0,050 · 0,030 – wie vor der Änderung
    am Kopf; die Grenze der Prüfung wurde nicht angefasst). Die fehlerhafte Fassung stand nur als Zwischenstand im
    Arbeitszweig (Commit 154c03e); der private Vorschau-Link wurde erst mit dem Endstand aktualisiert und hat sie nie
    gezeigt. Prüfung dazu neu in t40 (Block 18: Lage der Markierung einzeilig und umbrochen).
    **Markierung folgt dem Menü (24.12.2026):** Beim Nachmessen fiel ein älterer Fehler auf: Die Markierung wurde nur
    0,4 s nach dem Laden, beim Seitenwechsel und unter der Maus gesetzt. Traf die Schrift später ein (langsame
    Verbindung), stand sie 18,5 px neben dem Menüpunkt und war 2,5 px zu breit, bis die Maus das Menü berührte; nach
    einer Änderung der Schriftgrösse 79 px daneben; nach dem Drehen eines Tablets von hoch (Klappmenü) auf quer (Menü im
    Kopf) fehlte sie ganz (Breite 0). Jetzt beobachtet die Seite Menü und Menüpunkte und setzt die Markierung nach, auch
    wenn die Schrift fertig geladen ist (`src/p3g.html`). Nachher in allen vier Fällen 0 px Versatz, gleiche Breite, 4 px
    unter dem Punkt (`docs/scrollfahrt/testlauf/menue-markierung.txt`); t40 prüft es (83 von 83).

**Eingebetteter Rahmen**: kein Fehler gefunden. Die Seite läuft auch mit gesperrtem Speicher und, wenn die Bildfolgen nicht
abrufbar sind, mit Standbild-Übergängen.

**Skript und Stylesheet für ältere iPhones durchgesehen** (ohne Gerät): Das Skript der Seite ist auf der alten Sprachstufe
ES5 lesbar; alle neueren Schnittstellen haben einen Rückfall (Bilder dekodieren, Abbruch von Abrufen, Verbindungsart,
Gerätespeicher, Beobachter für Sichtbarkeit und Grösse). Eingabefelder haben mindestens 16 px Schrift (Safari zoomt die Seite
sonst beim Antippen). Für die volle Darstellung braucht es iOS 15 oder neuer (Seitenverhältnis-Angaben, WebP ab iOS 14); ältere
Geräte sind nicht geprüft. Die Höhe der Bühne hatte entgegen dieser Durchsicht keinen wirksamen Rückfall – berichtigt in
Punkt 14.

### Tests (Endstand zweiter Durchgang)

- `t40-handy-fahrt`: **83 von 83** (im ersten Durchgang 32; neu: Stationsleiste nach dem Drehen, Überschriften ohne
  automatische Trennung, Regler mit Finger und Maus, vergrösserte Schrift auf den Seiten und in der Fahrt, niedrige Fenster,
  «Bewegung reduzieren», Handy quer, Vorschau mit Hinweisband, Rückfall für die Fensterhöhe, Kopf bei vergrösserter
  Schrift, Lesbarkeit der Beschriftung, Lage der Menü-Markierung). Gegenprobe: Gegen den Stand vor diesem Durchgang
  bestehen 41 von 80 – die 32 Prüfungen des ersten Durchgangs und 9 neue, die schon damals stimmten; 39 neue scheitern
  wie erwartet (gemessen, bevor die drei Prüfungen zur Menü-Markierung dazukamen).
- Gesamtlauf `npm test` mit dem Endstand a2ab668 (32 Prüfdateien, 36,6 Minuten, Zeitlimit 50 Minuten, ohne Wiederholung):
  **963 Prüfungen bestanden, 1 fehlgeschlagen** – weiterhin nur «Geometrie nicht pauschal erhöht» in t19 (3D-Szene, bestand
  schon vor dem Auftrag, Prüfung nicht angepasst). t38 51 von 51, t40 83 von 83, t35 22, t36 13, t37 16, t39 13, t31 17,
  t7 68, t9 18, t20 42, t22 20 – alle bestanden. Im ersten Durchgang waren es 912 Prüfungen; dazugekommen sind 51 in t40.
  (Ein Lauf davor am Stand 154c03e: 959 bestanden, 2 fehlgeschlagen – neben t19 der Verschiebungswert in t7, Ursache und
  Korrektur in Punkt 16.)
- `node tools/site-audit.js dist/site`: 16 Seiten × 5 Breiten = 80 Ansichten, 2999 Links, 229 Bilder, 32 axe-Läufe – **0 Befunde**.
- Abnahme `tools/abnahme/alle.sh`: 29 Läufe, alle ohne Fehler beendet, in keiner Ausgabe ein Befund (Fälle A–E, 20 Einzelprüfungen, eingebetteter Rahmen, zwei Läufe in Firefox, einer in WebKit; zusammen 72 Minuten) – gelaufen am Stand 154c03e, vor den zwei kleinen Korrekturen am Menü. Danach am Endstand wiederholt, was das Menü berührt: Kopf, Formular, Navigation, Wege, Verschiebung am Seitenanfang, Fahrt in Firefox und WebKit – alle ohne Befund (Abschnitt 10). Ausgaben: `docs/scrollfahrt/abnahme/`.

### Weiterhin nicht geprüft

Echtes iPhone (Safari) und echtes Android-Gerät (Chrome): Finger und Schwung beim Loslassen, Drehen des Geräts, ein- und
ausfahrende Browserleiste, Energiesparmodus, Arbeitsspeicher, Mobilfunk. Safari auf dem Mac. Der echte Rahmen des
Vorschau-Links. Die Textgrösse des Betriebssystems auf echten Geräten – hier über die Schriftgrösse der Seite nachgestellt. Versand über Wix Forms (Demo-Modus, es wurde nichts gesendet). Neue Kosten sind nicht entstanden
(Higgsfield: nichts erzeugt).

## 10. Abschluss (24.12.2026)

### Stand der Aufgaben aus dem Masterprompt

| Auftrag | Stand | Beleg |
|---|---|---|
| 1 · Bestehende Arbeit schützen: Korrekturen in den Quellen, Design, Logo, Farben, Schrift, Schreibweise, acht Leistungen, Ardit Gashi als einziger Geschäftsführer und Inhaber, vier Standorte; nichts veröffentlichen, keine echten Anfragen | erledigt | Änderungen nur in `src/`, `tools/`, `tests/`, `docs/`; `python3 tools/rise.py` gültig; `release.approved` ist `false`; Wix, Domain und Live-Seite nicht angefasst |
| 2 · Rundgang stabilisieren: Messung vorher/nachher, Stationen 01–08, natives Scrollen ohne Sperre, neueste Eingabe gilt sofort, Medien nach Bedarf, verspäteter Clip setzt nichts zurück, stumm und inline, «Bewegung reduzieren», Datensparmodus, Drehen, Browserleiste, Tabwechsel | erledigt – in der Simulation | Abschnitte 2 bis 5 und 9; t38 51 von 51, t40 83 von 83 |
| 3 · Wege zur Anfrage: «Gebäude betreten», «Tour überspringen», «Im Rundgang ansehen», Zurück mit Lage und Fokus, Menü, acht Leistungsdetails, Vorher-Nachher, FAQ, Kontaktlinks, Leiste «Anrufen / Offerte»; Offertanfrage mit Leistung, «Portfolio besprechen», Pflichtfelder, Fehlermeldungen, bis fünf Fotos, Eingaben bleiben, Demo-Modus ohne Versand | erledigt | `tools/abnahme/wege.js`, `navigation.js`, `formular.js`; t31 mit nachgestellter Wix-Antwort (es geht nichts an Wix) |
| 4 · Abnahme bei 360, 390, 768, 1440 px, Fälle A bis E, Messungen | erledigt in Chromium (Simulation), dazu WebKitGTK und Firefox ESR | `docs/scrollfahrt/abnahme/` |
| 4 · echtes iPhone (Safari), echtes Android-Gerät (Chrome) | **offen** – in dieser Umgebung nicht möglich | — |
| Abschluss: aktualisierte Vorschau und Bericht | erledigt | privater Vorschau-Link, dieser Bericht |

Offen bleibt nur, was Sie braucht oder bewusst nicht angefasst wurde: die Prüfung auf echten Geräten, Ihre Freigabe für den
Livegang (samt einer echten Testanfrage über Wix), der neue Clip Garten → Eingang (35 Higgsfield-Credits), Ihre Sichtabnahme
der Abdunkelung auf dem Desktop, echte Referenzfotos (im Projekt liegen keine – `references.items` ist leer, der Abschnitt
erscheint deshalb nicht) und die Punkte in Abschnitt 7.

### Lange Laufzeit am 23./24.12.

Es hing kein Prozess. Die Laufzeit kam von zwei vollständigen Schlussläufen nacheinander (Abnahme 72 Minuten, Gesamttest
40 Minuten), die nach jeder kleinen Korrektur neu fällig geworden wären. Ab hier gilt: gezielte Läufe mit eigenem Zeitlimit,
ein Gesamttest am Schluss, ebenfalls mit Zeitlimit. Protokolle: `docs/scrollfahrt/testlauf/`.

### Gezielte Prüfungen am Endstand (je mit Zeitlimit, `docs/scrollfahrt/testlauf/gezielt.txt`)

| Prüfung | Zeitlimit | Dauer | Ergebnis |
|---|---|---|---|
| Kopf und Menü bei 100–200 % Schrift (`kopf.js`) | 300 s | 132 s | 120 von 120 |
| Formulare: Pflichtfelder, Fehler, Fotos, Demo-Modus (`formular.js`) | 200 s | 54 s | ohne Befund |
| Navigation, Menü, Zurück (`navigation.js`) | 300 s | 109 s | ohne Befund |
| Wege zur Anfrage (`wege.js`) | 400 s | 154 s | ohne Befund |
| Verschiebung am Seitenanfang (`start-verschiebung.js`) | 150 s | 37 s | ohne Befund |
| Menü und Markierung in Firefox ESR | 200 s | 30 s | 12 von 12 |
| Menü und Markierung in WebKitGTK | 200 s | 30 s | 12 von 12 |
| Fahrt und Wege in WebKitGTK (`engines.js`) | 300 s | 132 s | alle bestanden |
| Fahrt und Wege in Firefox ESR (`engines.js`) | 300 s | 141 s | alle bestanden |
| Alle Seiten × 5 Breiten: Konsole, Bilder, Links, Überlauf, axe (`site-audit.js`) | 540 s | 150 s | 0 Befunde (80 Ansichten, 2999 Links, 229 Bilder) |
| Ladezeit und Bildzeiten der Fahrt (`fahrt-messung.js`, lokaler Server, ohne Drosselung) | 300 s | 43 s | Desktop: grösstes Bild nach 376 ms, Verschiebung 0,022, 2842 kB; Handy-Simulation: 192 ms, 0, 1556 kB; Bildabstand im Median 16,7 ms, keine lange Aufgabe |

Kein Lauf hat sein Zeitlimit erreicht.

### Gesamttest am Endstand

`npm test` einmal, mit Zeitlimit 3000 s, am Stand a2ab668: **abgeschlossen nach 2197 s (36,6 Minuten)**, ohne Wiederholung.
32 Prüfdateien, **963 Prüfungen bestanden, 1 fehlgeschlagen**: «Geometrie nicht pauschal erhöht: 502386 Eckpunkte» in t19.
Das betrifft die 3D-Szene, die nicht Teil der Seite ist; der Fehlschlag bestand schon vor dem Auftrag, an der Szene wurde
nichts geändert, und die Prüfung wurde nicht angepasst. Alle anderen 31 Dateien ohne Fehlschlag – unter anderem t38 51
(Scrollfahrt), t40 83 (Handy-Fahrt), t22 20 (Handy), t7 68 und t9 18 (Seite, Bedienung), t31 17 (Formular mit nachgestellter
Wix-Antwort), t39 13 (Referenzen), t36 13 und t35 22 (Bilder, Rundgang), t37 16 (Kennzeichnung), t33 48 (SEO-Seiten).
Protokoll: `docs/scrollfahrt/testlauf/gesamtlauf-endstand.txt`.

### Vorschau

Der private Vorschau-Link ist am 24.12.2026 auf diesen Stand aktualisiert (Stylesheet und Skript; Startseite, Bilder und
Bildfolgen sind unverändert). Nichts ist veröffentlicht: Domain, Wix und die Live-Seite wurden nicht angefasst, die
Formulare der Vorschau laufen im Demo-Modus, es ging keine Anfrage und keine E-Mail hinaus.

