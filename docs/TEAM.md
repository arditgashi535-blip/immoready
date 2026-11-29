# Team auf «Über ImmoReady» ergänzen

Der Bereich «Die Menschen hinter ImmoReady.» hat sechs Plätze. Leere Plätze sieht man nur in der Vorschau; auf der veröffentlichten
Seite erscheinen nur ausgefüllte Plätze. Solange kein Platz ausgefüllt ist, bleibt der Bereich öffentlich unsichtbar.

## So wird ein Platz ausgefüllt

1. **Foto** (freiwillig): Hochformat 4:5, mindestens 800 × 1000 px, JPG. Datei nach `assets/team/` legen, z. B. `assets/team/vorname.jpg`.
   Nur ein eigenes Foto der Person mit deren Einverständnis – kein Stock- und kein KI-Porträt. Ohne Foto erscheint eine neutrale Silhouette.
2. **`rise.json` → `team.members`**: den nächsten freien Eintrag ausfüllen:

   ```json
   {"name": "Vorname Name", "role": "Funktion", "text": "Ein bis zwei Sätze, höchstens 220 Zeichen.",
    "photo": "assets/team/vorname.jpg", "photoAlt": "Vorname Name, Funktion bei ImmoReady"}
   ```

   - `name` und `role` gehören zusammen (beide oder keines). `text` und `photo` dürfen `"[UNSPECIFIED]"` bleiben.
   - Mit Foto ist `photoAlt` (Bildbeschreibung) Pflicht.
   - Reihenfolge in der Liste = Reihenfolge auf der Seite. Mehr als sechs Personen: weitere Einträge anhängen (höchstens 12).
3. **Bauen:** `python3 build.py` (Vorschau) bzw. `python3 build.py --release`. Fehlerhafte Angaben (z. B. Name ohne Funktion, Foto
   am falschen Ort) meldet der Build mit Platznummer und bricht ab.

Überschrift und Einleitung stehen in `team.title` und `team.intro`. Sie können mir die Angaben auch einfach schicken (Name, Funktion,
Kurztext, Foto) – ich trage sie ein.

Technik: `tools/rise.py → team_markup`, Gestaltung `.team…` in `src/p1.html`, Prüfung `tests/t37-team-kennzeichnung.js`.
