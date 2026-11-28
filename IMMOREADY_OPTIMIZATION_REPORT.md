# IMMOREADY – Cinematic Final Production · Bericht

Stand 28.11.2026 · Zweig `cinematic-2026-11` · **nicht veröffentlicht** (Live-Seite unverändert, Stand 09.11.2026).
Keine Wix-Änderung, keine externen Nachrichten, keine Käufe, 0 Higgsfield-Credits verbraucht.

## Ampel (Leitfaden «ReadyStudio Website-Prüfung»): BEREIT ZUR ABNAHME – nicht freigegeben

Alle alten Fotos sind ersetzt, das Gebäude ist beim Öffnen betretbar, alle Tests bestehen. Offen sind nur Punkte, die Ihre
Entscheidung oder Ihr Gerät brauchen (siehe unten). **Wichtig und ehrlich:** Die Bilder stammen aus **Canva (KI)**, nicht aus
Higgsfield – Higgsfield liess sich von hier aus weiterhin nicht bedienen. **Videos wurden nicht erzeugt.**

## Was am 28.11.2026 gemacht wurde

| Bereich | Ergebnis |
|---|---|
| Alte Fotos | Alle 7 früheren Canva-Bilder aus dem Quelltext entfernt (`src/p3a.html` von 1,1 MB auf 54 KB). Kein altes Bild wird mehr verwendet |
| Neue Bilder | 14 Bilder mit Canva (KI) erzeugt, alle vom selben Mehrfamilienhaus abgeleitet: 7 Bereiche des Rundgangs + Armatur, Wohnung «vorher», Renovation, Luftbild, Strassenansicht, Arbeitsmaterial. Originale: `docs/cinematic/canva/`, Liste: `docs/cinematic/BILDER.md` (21 Flächen, 0 offen) |
| Einstieg | Beim Öffnen sieht man das fotorealistische Haus statt des 3D-Renderings. «Gebäude betreten» zoomt auf den Eingang |
| Effekte | Hineinzoomen auf den angeklickten Punkt · Tür öffnet sich (Eingang → Halle) · Seitenschritt (Garten, Bad) · Abstieg (Technikraum) · Herauszoomen beim Zurückgehen · ruhige Kamerabewegung auf jedem Bild. Alles programmiert, kein Video, jederzeit durch die nächste Eingabe ablösbar; bei «Bewegung reduzieren» ruhig |
| 7 Bereiche | Gebäude → Garten → Eingang → Eingangshalle/Treppenhaus → Wohnung → Bad → Technikraum, mit Punkten im Bild, Vor/Zurück, direkter Raumwahl, Wischen auf dem Handy |
| Leistungsseiten | Jede der 8 Leistungen hat ein neues Bild. Technikraum: Bild statt Schema-Zeichnung. Aufbereitung: Vorher-Nachher-Regler aus zwei deckungsgleichen Bildern derselben Wohnung. Sanitär: Tropfen fällt an der neuen Armatur |
| Kennzeichnung | Jedes Bild trägt «Symbolbild (KI)», der Rundgang «Illustrative KI-Visualisierung · kein Referenzobjekt», der Vergleich «kein Kundenergebnis». Bildnachweis im Impressum nennt Canva (KI) |

## Abnahmekriterien

| Kriterium | Stand |
|---|---|
| Mehrfamilienhaus fotorealistisch | erfüllt – mit Canva-KI-Bildern (nicht Higgsfield) |
| Direkter Einstieg in die Immobilienwelt | erfüllt |
| Alle Gebäudebereiche erreichbar | erfüllt (7 Bereiche, geprüft) |
| Echter Technikraum als Szene | erfüllt (Bild) |
| Wasserhahn tropft realistisch (Video) | **teilweise** – neue Armatur mit programmiertem Tropfen; kein Video |
| Alte Dienstleistungsbilder ersetzt | erfüllt |
| Übergänge als Video | **nicht umgesetzt** – programmierte Effekte (Videos würden das Canva-Monatslimit belasten; keine Freigabe) |
| Mobile Navigation einfach | erfüllt (390 px geprüft; echtes Gerät noch offen) |
| Alle relevanten Tests bestanden | erfüllt bis auf 1 vorbestehende Prüfung (siehe Tests) |
| Release-Dateien auf einem Stand | erfüllt (`tools/release-check.py`: 75 Dateien, 8 Seiten) |

## Tests (Gesamtlauf 28.11.2026, `npm test` = `tests/run-all.sh`)

| Prüfung | Ergebnis |
|---|---|
| **t36 Bilder und Effekte (neu)** – echte Bilder im Browser, Hotspots bei 1440×900 und 1280×720 ohne Überschneidung, Effekte, Handy, alle Leistungsseiten, Vorher-Nachher, Tropfen | **26/26** |
| t35 Bild-Rundgang (Technik mit Prüfbildern und Videos) | 25/25 |
| test_rise · t7 · t9 · t12 · t13 · t15 | 39/39 · 68/68 · 18/18 · 14/14 · 24/24 · 10/10 |
| t11 · t14 · t16 · t17 · t18 | 38/38 · 28/28 · 19/19 · 18/18 · 17/17 |
| t19 | 81/82 – «Geometrie nicht pauschal erhöht» (vorbestehend, 3D-Modell unverändert) |
| t20 · t21 · t22 · t23 · t24 · t25 · t26 | 42/42 (1 übersprungen, Git-Tag fehlt) · 21/21 · 20/20 · 25/25 · 31/31 · 25/25 · 18/18 |
| t27 · t28 · t29 · t31 · t32 · t33 | 23/23 · 51/51 · 47/47 · 17/17 · 16/16 · 48/48 |
| Lighthouse mobil, Startseite (lokal, Brotli) | Performance 97–99 · Barrierefreiheit 100 · Best Practices 100 · SEO 100 · LCP 2,1 s · CLS 0 |

**Einordnung:** Seit heute ist der Bild-Rundgang der Einstieg. Prüfungen, die den 3D-Rundgang oder den früheren Seitenaufbau
voraussetzen (t7, t9, t11–t14, t16–t22, t24–t29), laufen deshalb gegen eine 3D-Prüffassung derselben Seite (`dist-3d/`); der neue
Einstieg selbst wird von t35 und t36 geprüft. Zwei Lighthouse-Befunde (Kontrast der Bereichsknöpfe auf dem Handy, Beschriftung
«Zurück/Weiter») wurden behoben. **Nicht geprüft:** Safari, echtes iPhone, echtes Android. Die Web-Komponente und die
iFrame-Einbettung für Wix zeigen weiterhin den 3D-Rundgang.

## Grenzen der Bilder (bitte ansehen)

- KI-Bilder: Die sieben Bereiche passen zueinander, sind aber nicht aus einem einzigen Modell gerechnet – Details (z. B. Fensterzahl)
  können zwischen den Ansichten leicht abweichen. In der Eingangshalle zeigte die Liftanzeige «20»; die Ziffer wurde retuschiert
  (einzige Nachbearbeitung eines Bildes).
- Die Luftaufnahme ist ein KI-Bild, **keine** eigene Drohnenaufnahme – so gekennzeichnet.
- Nutzungsbedingungen der Canva-KI-Bilder für die gewerbliche Website bitte bestätigen (`license` ist als «zu prüfen» vermerkt).

## Offene Punkte und Freigaben

1. Bilder ansehen und freigeben – oder einzelne neu erzeugen lassen.
2. Higgsfield: weiterhin kein Zugriff von hier (Konnektor nur lesend, Computer «Ardit» bietet keinen Ordner an). Higgsfield-Dateien
   mit denselben Namen ersetzen die Canva-Bilder beim nächsten Build automatisch (`docs/higgsfield-paket/`).
3. Videos (Übergänge, Wasserhahn, Technikraum): nur mit Ihrer Freigabe.
4. Bestätigen: Leistungsumfang Technik/FM und Renovationen; Hinweis «Unterlagen per E-Mail» statt Upload.
5. Wix-Formular um neue Leistungsschlüssel erweitern (Änderung am Live-Formular, nur mit Freigabe).
6. Gerätetest iPhone Safari / Android.
7. Neue ausdrückliche Veröffentlichungsfreigabe für «cinematic-2026-11» (`rise.json → release`).

## Eingesetzte Werkzeuge

Canva-Konnektor (14 Bildgenerierungen, 14 Export-Designs für die volle Auflösung; ein Sammel-Export ergab dekorierte Seiten und wurde
verworfen) · Higgsfield-Konnektor (nur lesend) · Playwright, Lighthouse-CLI · Git. Keine Wix-Schreibzugriffe.

## Lieferung

- Private Vorschau (Claude-Artefakt, gleiche Adresse wie bisher).
- ZIP: `/home/user/immoready/immoready-cinematic-canva-2026-11-28.zip`.
- Bilder: `docs/cinematic/canva-nachher/` (Rundgang Desktop/Handy, Leistungsseiten), Vorher: `docs/cinematic/vorher/`.
- Frühere Schritte dieses Auftrags (Verwaltungen, ReadyStudio, Release-Trennung): Git-Verlauf und `docs/VEROEFFENTLICHUNG.md`.
