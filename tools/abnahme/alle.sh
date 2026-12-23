#!/bin/sh
# Alle Abnahmefälle (A–E) und Einzelprüfungen nacheinander; Ausgaben nach docs/scrollfahrt/abnahme/.
# Aufruf vom Projektordner aus, nach python3 build.py:   sh tools/abnahme/alle.sh [site] [ausgabeordner] [nur: namen …]
# Dauert rund eineinhalb Stunden. Nie gleichzeitig mit einem anderen Browser-Lauf starten (die Bildzeiten werden sonst verfälscht).
cd "$(dirname "$0")/../.." || exit 1
S=${1:-dist/site}; O=${2:-docs/scrollfahrt/abnahme}
if [ $# -ge 2 ]; then shift 2; else shift $#; fi
ONLY=" $* "; mkdir -p "$O"; NODE=node
[ "$ONLY" = "  " ] && : > "$O/_lauf.txt"
run() { n=$1; shift
  case "$ONLY" in "  "|*" $n "*) ;; *) return;; esac
  t0=$(date +%s); eval "timeout 2700 $NODE \"\$@\"" > "$O/$n.txt" 2>&1; x=$?
  echo "$n: Ende mit $x nach $(( $(date +%s) - t0 )) s" | tee -a "$O/_lauf.txt"; }
run fall-a             tools/abnahme/fall-a.js "$S"
run fall-b             tools/abnahme/fall-b.js "$S" 360,390,768,1440 "$O/fall-b.json"
run fall-c             tools/abnahme/fall-c.js "$S"
run fall-d             tools/abnahme/fall-d.js "$S"
run fall-e             tools/abnahme/fall-e.js "$S" 360,390,768,1440 3 "$O/fall-e.json"
run wege               tools/abnahme/wege.js "$S"
run formular           tools/abnahme/formular.js "$S"
run navigation         tools/abnahme/navigation.js "$S"
run einblicke          tools/abnahme/einblicke.js "$S"
run punkte             tools/abnahme/punkte.js "$S"
run bedienzeile        tools/abnahme/bedienzeile.js "$S"
run schriftgroesse     tools/abnahme/schriftgroesse.js "$S"
run ruhig-quer         tools/abnahme/ruhig-quer.js "$S"
run kopf               tools/abnahme/kopf.js "$S"
run lesbarkeit         tools/abnahme/lesbarkeit.js "$S"
run start-verschiebung tools/abnahme/start-verschiebung.js "$S"
run stabil             tools/abnahme/stabil.js "$S"
run fahrt-drehen       tools/abnahme/fahrt-drehen.js "$S" 768 1024 4
run fahrt-drehen-mitte tools/abnahme/fahrt-drehen.js "$S" 768 1024 4 mitte
run lesestelle-360     tools/abnahme/lesestelle-drehen.js "$S" 360
run lesestelle-390     tools/abnahme/lesestelle-drehen.js "$S" 390
run lesestelle-768     tools/abnahme/lesestelle-drehen.js "$S" 768
run bildformate        tools/abnahme/bildformate.js "$S" 390
run speicher-drehen    tools/abnahme/speicher-schritte.js "$S" 390 8 rotate
run regler             tools/abnahme/regler.js "$S"
run im-rahmen          tools/abnahme/im-rahmen.js "$S"
# Zwei weitere Browser-Engines – nur, wenn sie installiert sind (Einrichtung: README, Abschnitt «Andere Browser-Engines»).
if command -v firefox-esr >/dev/null 2>&1; then
  run engines-firefox  tools/abnahme/engines.js firefox "$S" 500,1440
  run trennung         tools/abnahme/trennung.js "$S"
else case "$ONLY" in "  ") echo "engines-firefox, trennung: übersprungen (firefox-esr nicht installiert)" | tee -a "$O/_lauf.txt";; esac; fi
if command -v WebKitWebDriver >/dev/null 2>&1 && command -v xvfb-run >/dev/null 2>&1; then
  NODE='xvfb-run -a -s "-screen 0 1600x1200x24" node'
  run engines-webkit   tools/abnahme/engines.js webkit "$S" 447,1440
  NODE=node
else case "$ONLY" in "  ") echo "engines-webkit: übersprungen (WebKitWebDriver oder xvfb-run nicht installiert)" | tee -a "$O/_lauf.txt";; esac; fi
echo "fertig" >> "$O/_lauf.txt"
