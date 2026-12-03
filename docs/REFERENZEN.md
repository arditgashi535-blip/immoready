# Echte Referenzen ergänzen (zuerst: Gartenunterhalt)

Eine Referenz erscheint an drei Stellen, sobald sie in `rise.json → references.items` steht:
1. **Leistungsseite** (z. B. Gartenunterhalt): Referenzbericht mit Foto, Ausgangslage, ausgeführter Arbeit und Ergebnis –
   mit Vorher-Nachher-Regler, wenn ein Vorher-Foto desselben Projekts vorliegt.
2. **Scrollfahrt**, Station der Leistung: Link «Ausgeführtes Projekt ansehen».
3. **Startseite**: Karte «Ausgewählte Aufträge» mit Link zum Bericht.

Ohne Eintrag erscheint nichts davon. Es werden keine KI-Bilder, erfundenen Kunden, Orte oder Ergebnisse verwendet.

## Was ich für die Gartenreferenz brauche

| Angabe | Beispiel für die Form (nicht der Inhalt) | Pflicht |
|---|---|---|
| Nachher-Foto (Original, quer, mind. 1600 px breit) | Garten nach der Arbeit, ohne erkennbare Personen, Autokennzeichen, Hausnummer | ja |
| Vorher-Foto desselben Gartens, möglichst vom selben Standpunkt | vor Arbeitsbeginn | nein (für den Vergleichsregler) |
| Ort (Gemeinde, Kanton) und Jahr | Gemeinde reicht, keine Adresse | ja |
| Art der Liegenschaft | z. B. Mehrfamilienhaus mit 8 Wohnungen | nein |
| Ausgangslage | 1–2 Sätze: Was war das Problem oder der Auftrag? | ja |
| Ausgeführte Arbeit | 1–3 Sätze: Was haben wir konkret gemacht? | ja |
| Ergebnis | 1–2 Sätze, nur Tatsachen (keine Kundenzitate ohne Freigabe) | ja |
| Freigabe des Kunden für Fotos und Text | schriftlich (E-Mail genügt), mit Datum | ja |
| Wer hat fotografiert | für den Bildnachweis | ja |
| Titel des Berichts | z. B. «Heckenschnitt und Rabattenpflege» | ja |

Die Fotos können Sie mir hier hochladen oder einen Google-Drive-Ordner nennen.

## Eintrag (macht normalerweise Claude)

Fotos nach `assets/referenzen/` (JPG, werden beim Build verkleinert), dann:

```json
{"title": "…", "service": "gartenunterhalt", "place": "Gemeinde ZH", "year": 2026,
 "text": "Kurzfassung für die Karte auf der Startseite (20–400 Zeichen).",
 "situation": "Ausgangslage …", "work": "Ausgeführte Arbeit …", "result": "Ergebnis …",
 "customerApproval": true, "approvalDate": "2026-12-01", "credit": "ImmoReady",
 "photo": {"file": "assets/referenzen/garten-nachher.jpg", "status": "eigen", "alt": "Beschreibung des Bildes"},
 "photoBefore": {"file": "assets/referenzen/garten-vorher.jpg", "status": "eigen", "alt": "Beschreibung des Bildes"}}
```

`python3 build.py` prüft die Angaben (Freigabe, Fotos vorhanden, Bildbeschreibung) und bricht bei Lücken mit Hinweis ab.
