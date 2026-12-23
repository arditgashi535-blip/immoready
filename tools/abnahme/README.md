# Abnahme der Scrollfahrt und der Wege zur Anfrage

Skripte zum Auftrag vom 23.12.2026 («Fahrt durchs Gebäude auf dem Handy»). Sie prüfen die gebaute Seite `dist/site` über
einen eigenen kleinen Webserver (`lib.js`: gzip für Textdateien, Cache-Kopfzeilen wie bei üblichem Hosting) in Chromium
(Playwright, ohne Fenster).

**Alles hier ist Simulation.** Handybreiten laufen mit Touch-Eingaben über das DevTools-Protokoll und vierfach gedrosseltem
Prozessor, das Netz wird über das DevTools-Protokoll gedrosselt, gezeichnet wird ohne Grafikkarte (Software-Rendering).
Ein echtes iPhone oder Android-Gerät und Safari ersetzen die Skripte nicht. «Drehen» heisst hier: Fenstergrösse tauschen;
«Tabwechsel» ist nur nachgestellt.

Seit dem zweiten Durchgang (23.12.2026) laufen die wichtigsten Wege zusätzlich in zwei weiteren Browser-Engines – WebKit
(WebKitGTK, dieselbe Engine wie Safari) und Firefox (Gecko) –, siehe «Andere Browser-Engines». Auch das ersetzt kein
iPhone: Es sind Desktop-Fassungen ohne Finger, ohne ein- und ausfahrende Browserleiste, mit anderer Videotechnik.

Aufruf jeweils vom Projektordner aus, nach `python3 build.py`:

```bash
node tools/abnahme/<skript>.js dist/site [weitere Angaben]
```

Nie zwei Skripte gleichzeitig laufen lassen (die Bildzeiten werden sonst verfälscht).

Alles nacheinander (rund eineinhalb Stunden; Ausgaben und `_lauf.txt` mit Dauer und Ende je Skript nach `docs/scrollfahrt/abnahme/`;
die Läufe in WebKit und Firefox werden übersprungen, wenn die Engines nicht installiert sind):

```bash
sh tools/abnahme/alle.sh
```

```bash
sh tools/abnahme/alle.sh dist/site docs/scrollfahrt/abnahme fall-b fall-e
```

Die zweite Form lässt nur die genannten Läufe laufen. Kurzform für alles: `npm run abnahme:fahrt`.

## Die fünf Abnahmefälle

| Skript | Fall | Weitere Angaben |
|---|---|---|
| `fall-a.js` | **A** Leerer Cache, gedrosseltes Netz (Fast 3G, Slow 3G): schon beim Laden «Tour überspringen», dann eine Leistung öffnen | `[breite]` |
| `fall-b.js` | **B** Langsam vom Eingang durch die Tür, mittendrin stoppen, vor und zurück; schnell vom Garten ins Bad und sofort zurück; Stationssprung bei gedrosseltem Netz | `[breiten] [json]` |
| `fall-c.js` | **C** Die Bildfolge Eingang → Treppenhaus blockieren (404, Abbruch, abgeschnitten, hängend, verspätet, verspätet mitten im Übergang) | `[breiten] [arten]` |
| `fall-d.js` | **D** Sanitärclip → «Im Rundgang ansehen» → Bad 06 → Sanitäranfrage; ungültige Eingabe, Korrektur, Demo-Fehler, Demo-Ergebnis | `[breiten]` |
| `fall-e.js` | **E** Dauerlauf: Tour durch und zurück, drehen, Menü, Detailseite und zurück – mehrere Runden; Ereignisse, Zuhörer, Knoten, Speicher (JS, Seitenprozess, Grafikprozess), Konsole, Dateien. Langer Lauf zum Speicher: `node tools/abnahme/fall-e.js dist/site 390 20 <json>` (rund 13 min, Ergebnis `fall-e-390-20runden.*`) | `[breiten] [runden] [json]` |

Breiten: `360,390,768,1440` (Höhen 740, 844, 1024, 900). Ergebnisse des letzten Laufs: `docs/scrollfahrt/abnahme/`.

## Einzelprüfungen

| Skript | Prüft |
|---|---|
| `wege.js` | Menü, acht Leistungsdetails → Offerte mit Vorauswahl, Vorher-Nachher-Regler, Häufige Fragen, Kontaktlinks, Kontaktleiste, Tastaturwege |
| `formular.js` | Offert- und Verwaltungsformular im Demo-Modus: Pflichtfelder, Fehlermeldungen, Fotos (höchstens 5, JPG/PNG/HEIC, je höchstens 10 MB), Demo-Fehler |
| `navigation.js` | «Gebäude betreten», «Tour überspringen» (auch während der Fahrt), «Im Rundgang ansehen», Zurück im Verlauf, `#reise`, `#leistungswelt`, `#leistungen` |
| `einblicke.js` | Videos «Im Alltag» und Schleifenvideos: laden und spielen sie erst, wenn sie im Bild sind – nicht zusammen mit dem Rundgang? |
| `punkte.js` | Punkte im Bild je Station: Lage, Darstellung, frei anklickbar (`[BxH,…]`) |
| `bedienzeile.js` | Bedienelemente der Fahrt gegen Bildrand und Kontaktleiste (`[BxH,…]`) |
| `schriftgroesse.js` | Fahrt bei vergrösserter Schrift (100–200 %, über die Schriftgrösse der Seite nachgestellt): Titel, Knöpfe, «Zurück», «Weiter», «Tour überspringen» und Stationsleiste am Seitenanfang (Kopf noch hoch) und an jeder Station im Bild bzw. erreichbar, kein Wort eines Knopfs zerteilt, keine Überbreite; dazu die Stufe je Ansicht (Fahrt · knapp · frei). Mit `band` bleibt das Hinweisband der Vorschau stehen: Wo das Bild über der Beschriftung steht (Handy, Tablet hochkant), gibt es den Platz des Bands ab, die Bedienung muss auch dort frei bleiben; nur wo das Band höher ist, als das Bild abgeben kann, oder das Bild hinter der Beschriftung steht (Desktop), wird ein Hinweis genannt statt eines Befunds (`[BxH,…] [stufen] [band]`) |
| `ruhig-quer.js` | Ruhige Darstellung der Fahrt: «Bewegung reduzieren» (13 Fenstergrössen – Bedienzeile am Seitenanfang frei über der Kontaktleiste, alle acht Stationen mit «Weiter», «Tour überspringen»), Handy quer bzw. Fenster unter 430 px Höhe (Bühne so hoch wie ihr Inhalt, nichts abgeschnitten, Stationsleiste), Drehen hochkant → quer → hochkant (Station bleibt), Vorschau mit Hinweisband (Bedienzeile am Seitenanfang kleiner Handy-Fenster frei). Geladen wird wie öffentlich: das Band ist schon im Dokument ausgeblendet |
| `kopf.js` | Kopf mit Desktop-Menü (ab 981 px) bei vergrösserter Schrift (8 Breiten × 100–200 %): Logo, Menüpunkte und «Offerte anfragen» überdecken sich nicht, bei normaler Schrift eine Zeile und 133 px Kopf, kompakter Kopf zeigt alle Menüzeilen, Aufklappmenü «Leistungen» endet im Fenster, liegt über der zweiten Menüzeile, jeder Eintrag erreichbar |
| `lesbarkeit.js` | Lesbarkeit der Beschriftung der Fahrt über dem Bild (6 Desktop-Grössen, 800 × 450, dazu Handy und Tablet hochkant zum Vergleich; Schrift 100–200 %): Kontrast jeder Textzeile – Überzeile, Titel, Beschreibung – an allen acht Stationen gegen das wirklich Gezeichnete (Schrift ausblenden, Fenster aufnehmen, WCAG-Formel; `lib.js → lesbar()`), an der hellsten Stelle hinter der Zeile und im Mittel der Zeile. Verlangt mindestens 3 : 1 an der hellsten Stelle; die sichtbaren Punkte im Bild müssen über der Abdunkelung liegen. Text-Schatten zählen nicht mit. Aufruf mit einem älteren Stand als erstem Argument ergibt die Vorher-Werte |
| `start-verschiebung.js` | Erste Pixel der Fahrt: Bedienzeile steht je Bild still (mit und ohne Hinweisband der Vorschau), dazu die Layout-Shift-Einträge des Browsers (`[breiten]`) |
| `stabil.js` | Aktive Station beim Drehen des Handys, bei ein- und ausfahrender Browserleiste, nach Tabwechsel |
| `fahrt-drehen.js` | Tablet: Stelle der Fahrt nach fünfmal Drehen (`[breite] [höhe] [station] [mitte]`) |
| `lesestelle-drehen.js` | Lesestelle unterhalb der Fahrt nach dreimal Drehen (`[breite] [selektoren]`) |
| `bildformate.js` | Hoch- und Querformat der Stationsbilder: keine Datei doppelt geladen, nach dem Drehen das richtige Bild (`[breite] [ordner]`) |
| `speicher-schritte.js` | Arbeitsspeicher je Prozessart bei wiederholten Schritten (`[breite] [runden] [schritt] [selektor]`) |
| `speicher-bild.js` | Kontrollseite ohne unseren Code: wächst der Speicher, wenn ein Bildelement beim Drehen die Quelle wechselt? (`[picture\|img\|jssrc\|twoimg\|layer] [runden]`) |
| `regler.js` | Vorher-Nachher-Regler: Linie folgt dem Finger überall auf dem Bild, senkrechtes Wischen scrollt die Seite, Tippen, Maus, Pfeiltasten |
| `im-rahmen.js` | Die Seite in einem eingebetteten Rahmen unter fremder Adresse (so läuft der private Vorschau-Link): mit eigenem Ursprung · ohne (Speicher gesperrt) · ohne und ohne abrufbare Bildfolgen (`[breiten]`) |

## Andere Browser-Engines

| Skript | Prüft |
|---|---|
| `engines.js webkit` | Fahrt und wichtigste Wege in **WebKitGTK**: Bildfolgen auf dem Canvas, langsam durch die Tür und zurück, Umkehr, Sprung Garten → Bad → Garten, alle acht Stationen, Fenster schmaler/breiter (wie Drehen), «Tour überspringen», Menü, Leistung öffnen und zurück, Einblick-Clips, «Im Rundgang ansehen», Vorher-Nachher-Regler, Formular (`[site] [breiten] [bildordner]`; kleinste Fensterbreite 447 px) |
| `engines.js firefox` | dasselbe in **Firefox ESR** (Gecko), ohne Bildschirm (kleinste Fensterbreite 500 px) |
| `trennung.js` | Firefox trennt mit seinem deutschen Wörterbuch freizügiger als Chromium (dort fiel es nur bei 320 px auf): alle Seiten bei 320–1440 px – wird irgendwo mitten im Wort umbrochen, ohne dass dort eine festgelegte Trennstelle steht? Ist eine Seite breiter als das Fenster? (`[site] [breiten]`) |

`webdriver.js` steuert beide ohne `playwright install`: WebKit über `WebKitWebDriver`, Firefox über sein eingebautes
Marionette-Protokoll (ohne geckodriver). Einrichtung, einmalig je Maschine (Debian/Ubuntu):

```bash
apt-get install -y --no-install-recommends webkit2gtk-driver xvfb gstreamer1.0-libav gstreamer1.0-plugins-base gstreamer1.0-plugins-good gstreamer1.0-plugins-bad
```

Firefox ESR aus dem Paketverzeichnis von Mozilla (`packages.mozilla.org/apt`, Paket `firefox-esr`). Hinter einem Proxy mit eigenem
Zertifikat braucht Firefox dieses in `/etc/firefox/policies/policies.json` (`Certificates.Install`), sonst lädt die Schrift nicht.

```bash
xvfb-run -a -s "-screen 0 1600x1200x24" node tools/abnahme/engines.js webkit dist/site
```

```bash
node tools/abnahme/engines.js firefox dist/site
```

```bash
node tools/abnahme/trennung.js dist/site
```

Was diese Läufe **nicht** zeigen: Safari auf dem iPhone und Chrome auf Android (Finger, Schwung beim Loslassen, Browserleiste,
Energiesparmodus, Arbeitsspeicher des Geräts). «Finger» heisst in `engines.js`: Die Seite bekommt eine Berührung gemeldet bzw.
die Fernsteuerung schickt Zeigerereignisse vom Typ «touch».

## Bildschirmaufnahme vorher/nachher

`aufnahme.js` zeichnet einen festen Wisch-Ablauf auf (390×844, Touch, Prozessor 4× gedrosselt): langsam in die Tür, mehrmals vor
und zurück, weiter ins Treppenhaus, dann schnell vom Garten ins Bad und sofort zurück. Der rote Punkt ist der Finger. Vor der
Aufnahme werden alle Stationen einmal besucht (Medien im Zwischenspeicher), dieser Vorlauf wird aus dem Film geschnitten.
`nebeneinander.sh` setzt zwei Aufnahmen mit Titel nebeneinander (braucht `ffmpeg`).

```bash
node tools/abnahme/aufnahme.js <ordner der alten fassung>/dist/site shots/vorher.mp4
```

```bash
node tools/abnahme/aufnahme.js dist/site shots/nachher.mp4
```

```bash
sh tools/abnahme/nebeneinander.sh shots/vorher.mp4 shots/nachher.mp4 docs/scrollfahrt/handy-vorher-nachher.mp4 "vorher" "nachher"
```

Die Aufnahme entsteht in Chromium ohne Grafikkarte und hat rund 25 Bilder je Sekunde – sie zeigt, ob Bild, Text und
Stationsanzeige dem Finger folgen, nicht die Bildrate eines echten Geräts.

Die Skripte geben Messwerte und Beobachtungen aus; Zeilen mit `FEHL` bzw. `FAIL` sind Befunde. Was dauerhaft gelten muss, steht
zusätzlich als Regressionstest in `npm test`: `tests/t38-scrollfahrt.js`, `tests/t40-handy-fahrt.js`, `tests/test_sequenzen.py`
(zusammen: `npm run test:fahrt`).

Messungen der Bildfolge und der Datenmenge: `tools/fahrt-messung.js` (Desktop) und `tools/fahrt-handy-messung.js` (Handy);
Vorher/Nachher in `docs/scrollfahrt/`.
