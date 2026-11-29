# ImmoReady – Abschlussbericht «realistischer, professioneller, zuverlässiger»

Stand 29.11.2026 · Zweig `cinematic-2026-11` · **nicht veröffentlicht** – die Live-Seite ist unverändert (Stand 09.11.2026).

## 1 Wichtigste Verbesserungen an Design und Bildern

**Alle 14 Bilder gross angesehen und einzeln beurteilt** (Perspektive, Fenster, Türen, Möbel, Licht, «zu perfekt», Schrift-Reste):

| Bild | Urteil | Massnahme |
|---|---|---|
| Aussenansicht (erster Bildschirm) | wirkte noch wie ein Rendering: zu sauberes Licht, gleichförmige Bäume | **neu erzeugt** – bewölkter Vormittag, Gebrauchsspuren an Asphalt und Fassade, unregelmässige Bepflanzung |
| Wohnung | ein Stuhl verschmolz mit dem Sofa, Sitzbank unklar | **neu erzeugt** – vier sauber getrennte Stühle |
| Wohnung «vorher» | gehörte zur alten Wohnung | **neu erzeugt**, deckungsgleich zur neuen Wohnung (Vergleichsregler) |
| Eingangshalle | Liftanzeige zeigte «20» | Ziffer retuschiert (28.11.) |
| Garten, Eingang, Bad, Technikraum, Strassenansicht, Luftbild, Armatur, Renovation, Arbeitsmaterial | fotografisch glaubwürdig, keine auffälligen Fehler | unverändert |

- **Keine Personen, Gesichter oder Hände** auf den Bildern – damit auch keine erfundenen Mitarbeitenden.
- **Ladezeit:** Die Bilder des Rundgangs sind jetzt WebP statt JPG: zusammen 1,1 MB statt 2,5 MB. Die Leistungsbilder werden für die
  veröffentlichte Fassung ebenfalls als WebP geschrieben. Werkzeug: `python3 tools/bilder-optimieren.py`.
- Frühere Fassungen der drei ersetzten Bilder liegen als `docs/cinematic/canva/alt-*-v1.jpg` bereit, falls Ihnen eine besser gefiel.

**Ehrlich:** Es sind weiterhin mit Canva erzeugte KI-Bilder, keine echten Fotos. Die neue Aussenansicht ist realistischer, das Haus
wirkt dadurch aber auch etwas weniger «frisch gestrichen». Echte Fotos Ihrer Objekte bleiben die beste Lösung; jede Bildfläche lässt
sich einzeln ersetzen (`assets/photos/<name>.jpg`).

## 2 KI-Symbol entfernt

Ein eigenes KI-Icon in Kopfzeile, Fusszeile oder als schwebende Schaltfläche gab es nicht. Sichtbar war «KI» auf den Schildchen der
Bilder. Nach Ihrem Entscheid steht dort jetzt:

| Stelle | vorher | jetzt |
|---|---|---|
| Schildchen auf allen Leistungs- und Startseitenbildern | «Symbolbild (KI)» | «Symbolbild» |
| Schildchen oben rechts im Rundgang (alle 7 Bereiche) | «Illustrative KI-Visualisierung · kein Referenzobjekt» | «Illustrative Visualisierung · kein Referenzobjekt» |
| Vorher-Nachher-Regler (Aufbereitung) | «Illustrative KI-Visualisierung · kein Kundenergebnis» | «Illustrative Visualisierung · kein Kundenergebnis» |
| Bildbeschreibungen für Vorleseprogramme | «… (Symbolbild (KI))» | «… (Symbolbild)» |
| Prüfhinweis der Leistungsbühne (nur Vorschau) | nannte «KI» | neutral |

Geprüft auf Handy und Desktop: keine leere Fläche, keine verschobene Ausrichtung. Der Satz «Symbolbilder: mit Canva erstellt
(KI-generiert) – sie zeigen keine realen Objekte …» steht weiterhin im **Impressum**; das ist bewusst so, damit niemand getäuscht wird.

## 3 Team-Bereich auf «Über ImmoReady»

- Neuer Abschnitt **«Die Menschen hinter ImmoReady.»** mit **sechs Plätzen**: Foto (Hochformat), Name, Funktion, Kurztext.
  3 Spalten am Computer, 2 auf dem Tablet, 1 auf dem Handy.
- Leere Plätze zeigen eine neutrale Silhouette und «Platz 1 · frei». Keine erfundenen Namen, Fotos oder Funktionen.
- Nach Ihrem Entscheid: **Leere Plätze sieht man nur in der Vorschau.** Auf der veröffentlichten Seite erscheinen nur ausgefüllte
  Plätze; solange keiner ausgefüllt ist, bleibt der Bereich dort unsichtbar.

**So ergänzen Sie Mitarbeitende** (ausführlich: `docs/TEAM.md`):
1. Foto nach `assets/team/` legen (eigenes Foto der Person, mit Einverständnis; freiwillig – ohne Foto bleibt die Silhouette).
2. In `rise.json` unter `team.members` den nächsten freien Eintrag ausfüllen: `name`, `role`, `text`, `photo`, `photoAlt`.
3. Neu bauen. Fehlerhafte Angaben (z. B. Name ohne Funktion) meldet der Build mit Platznummer.

Am einfachsten: Sie schicken mir Name, Funktion, einen Satz und das Foto – ich trage es ein.

## 4 Gefundene Fehler und Korrekturen

| Fehler | Korrektur |
|---|---|
| Leistungsbühne (Startseite): verdeckte Bildebenen enthielten per Tastatur erreichbare, aber unsichtbare Bedienelemente (Regler, Schaltfläche) | verdeckte Ebenen sind jetzt inaktiv (`inert`), nur die sichtbare ist bedienbar |
| Wohnung: Stuhl verschmolz mit dem Sofa | Bild neu erzeugt |
| Aussenansicht wirkte künstlich | Bild neu erzeugt |
| Rundgangbilder unnötig schwer (JPG) | WebP, −56 % |
| Prüfhinweis nannte «Higgsfield» und «KI» | bereinigt |
| Teamkarten: Porträts wären auf dem Handy oben abgeschnitten worden | Zuschnitt auf Kopfhöhe ausgerichtet, quadratisch auf dem Handy |

Die Gesamtprüfung fand sonst **keine** defekten Links, fehlenden Dateien, kaputten Bilder, Konsolenfehler oder Überläufe.

## 5 Durchgeführte Tests und Ergebnisse

| Test | Was tatsächlich geprüft wurde | Ergebnis |
|---|---|---|
| **Gesamtprüfung** `tools/site-audit.js` (neu) | 23 Seiten × 5 Breiten (320, 390, 768, 1024, 1440 px) = 115 Ansichten der veröffentlichbaren Fassung: Konsolenfehler, fehlgeschlagene Anfragen, defekte Bilder, Bilder ohne Beschreibung, waagrechter Überlauf, genau eine Hauptüberschrift, Ziele von 3051 Links, externe Links, Barrierefreiheit (axe, 46 Läufe), zu kleine Bedienelemente, sichtbares «KI» | **0 Befunde** (nach Korrektur; vorher 1) |
| Tastatur | 40 Tab-Schritte auf der Startseite: Reihenfolge sinnvoll, Fokus überall sichtbar; «Zum Inhalt springen» ist erster Halt; Rundgang mit Pfeiltasten; Menü «Leistungen» öffnet mit Enter, schliesst mit Esc | in Ordnung |
| Offertformular | leer abgeschickt: 5 verständliche Fehlermeldungen, Fokus springt ins erste fehlerhafte Feld, **keine** Erfolgsmeldung; falsche E-Mail wird erkannt | in Ordnung |
| Formular-Versand (t31) | Absenden gegen ein **nachgebildetes** Wix-Formular inkl. Verwaltungsformular, Fehlerfälle, Doppelklick-Sperre | 17/17 |
| Team und Kennzeichnung (t37, neu) | Raster in 4 Breiten, Vorschau/öffentlich, ausgefüllter Platz erscheint, falsche Angaben werden abgelehnt, kein «KI» auf Schildchen | 16/16 |
| Bilder und Rundgang (t36, t35) | echte Bilder geladen, Punkte im Bild klickbar und ohne Überschneidung, Effekte, Handy, alle 8 Leistungsseiten, Vorher-Nachher, Tropfen | 26/26 · 25/25 |
| Übrige Seitentests | test_rise 39/39 · t7 68/68 · t9 18/18 · t21 21/21 · t22 20/20 · t23 25/25 · t24 31/31 · t25 25/25 · t26 18/18 · t32 16/16 · t33 48/48 · t15 10/10 · t12 14/14 · t13 24/24 | bestanden |
| 3D-Prüfungen (alter 3D-Rundgang, nicht mehr der Einstieg) | t11 38/38 · t14 28/28 · t16 19/19 · t17 18/18 · t18 17/17 · t27 23/23 · t28 51/51 | bestanden |
| 3D-Prüfungen mit Abweichung | t19 81/82 (vorbestehend) · **t29 46/47** («Demo 46,4 s: Text der Station 6 sichtbar») · **t20 abgebrochen** (Zeitüberschreitung bei einem Bildvergleich in voller Auflösung) | siehe Einordnung unten |
| Lighthouse mobil (lokal, komprimiert) | Startseite der veröffentlichbaren Fassung, drei Läufe; dazu eine Leistungsseite | Start: Performance 85 / 96 / 96 · Barrierefreiheit 100 · Best Practices 100 · SEO 100 · LCP 1,7–1,8 s · CLS 0. Leistungsseite: 100 / 100 / 100 / 100 |

Hinweis zu t7: Im ersten Lauf schlugen 3 Punkte fehl (Einblend-Animation des neuen Team-Kopfs blieb «wartend», wenn man die Seite
verliess). Ursache behoben (Team-Kopf ohne Einblendung), danach 68/68.

**Einordnung t20 und t29:** Beide betreffen nur den alten 3D-Rundgang und hatten am 28.11. bestanden (42/42 bzw. 47/47). Ich habe sie
heute zusätzlich gegen den unveränderten Stand vom 28.11. laufen lassen – **mit demselben Ergebnis** (t20 Abbruch, t29 46/47). Die
Ursache ist also die heute langsamere Testumgebung (Software-Grafik, Zeitgrenzen), nicht eine Änderung von heute. Als «bestanden» zähle
ich sie trotzdem nicht; sie sollten auf einem normalen Rechner wiederholt werden.

## 6 Offene Probleme

| Punkt | Grund |
|---|---|
| Bilder sind KI-Bilder, keine echten Fotos | Es liegen keine eigenen Fotos vor. Nutzungsbedingungen von Canva für die gewerbliche Nutzung bitte bestätigen |
| Higgsfield nicht verwendet | Zugang von hier nur lesend; Ihr Computer gibt keinen Ordner frei |
| Keine Videos | nicht freigegeben |
| Team-Bereich öffentlich leer/unsichtbar | es fehlen die Angaben und Fotos Ihrer Mitarbeitenden |
| Porträt/Ansprechperson | eigenes Foto fehlt |
| 1 Prüfung in t19 («Geometrie nicht pauschal erhöht») | vorbestehend, betrifft nur das alte 3D-Modell |

## 7 Nicht vollständig testbar

- **Echtes Absenden einer Anfrage** an das Live-Formular bei Wix: bewusst nicht ausgeführt, weil es eine echte Anfrage in Ihrem
  Postfach erzeugen würde. Geprüft wurde gegen eine Nachbildung. Die neuen Leistungen (Technik, Renovationen) werden im Wix-Formular
  noch auf bestehende Auswahlwerte abgebildet.
- **Safari, Firefox, echtes iPhone, echtes Android:** hier ist nur Chromium vorhanden. Geprüft wurde in Chromium mit Handy-,
  Tablet- und Desktop-Grössen.
- **Ladezeit im echten Netz:** nur lokal gemessen; live können die Werte abweichen.
- **Immobilienübersicht, Detailseiten, Suche, Filter:** gibt es auf dieser Website nicht (Dienstleistungsbetrieb, keine Inserate).
- **Server-Sicherheit** (Kopfzeilen, Zertifikat): liegt bei Wix bzw. dem Auslieferungsnetz und ist erst nach Veröffentlichung messbar.
  Im Code selbst: keine Geheimnisse (nur die öffentliche Wix-Kennung), keine unverschlüsselten Links, externe Links abgesichert.

## 8 Nächste Schritte – was ich von Ihnen brauche

1. **Bilder ansehen** (besonders die neue Aussenansicht) – behalten oder die frühere Fassung zurück?
2. **Team:** Name, Funktion, ein Satz und Foto je Person.
3. **Eigene Fotos** von Objekten und Arbeiten, sobald vorhanden.
4. **Canva-Nutzungsbedingungen** für gewerbliche Nutzung bestätigen.
5. **Test auf Ihrem iPhone** in der Vorschau.
6. **Freigabe zur Veröffentlichung** – erst dann ändere ich etwas an der Live-Seite. Dazu gehört die Entscheidung, ob das
   Wix-Formular um die neuen Leistungen erweitert wird.

## Lieferung

Private Vorschau (gleiche Adresse wie bisher) · ZIP `/home/user/immoready/immoready-2026-11-29.zip` · Team-Anleitung `docs/TEAM.md` ·
Bildübersicht `docs/cinematic/BILDER.md` · Vorher/Nachher der ersetzten Bilder `docs/cinematic/canva/`.
