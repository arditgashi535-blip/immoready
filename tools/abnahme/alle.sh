#!/bin/sh
# Alle Abnahmefälle (A–E) und Einzelprüfungen nacheinander; Ausgaben nach docs/scrollfahrt/abnahme/.
# Aufruf vom Projektordner aus, nach python3 build.py:   sh tools/abnahme/alle.sh [site] [ausgabeordner] [nur: namen …]
# Dauert rund eine Stunde. Nie gleichzeitig mit einem anderen Browser-Lauf starten (die Bildzeiten werden sonst verfälscht).
cd "$(dirname "$0")/../.." || exit 1
S=${1:-dist/site}; O=${2:-docs/scrollfahrt/abnahme}
if [ $# -ge 2 ]; then shift 2; else shift $#; fi
ONLY=" $* "; mkdir -p "$O"
[ "$ONLY" = "  " ] && : > "$O/_lauf.txt"
run() { n=$1; shift
  case "$ONLY" in "  "|*" $n "*) ;; *) return;; esac
  t0=$(date +%s); timeout 2700 node "$@" > "$O/$n.txt" 2>&1; x=$?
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
run start-verschiebung tools/abnahme/start-verschiebung.js "$S"
run stabil             tools/abnahme/stabil.js "$S"
run fahrt-drehen       tools/abnahme/fahrt-drehen.js "$S" 768 1024 4
run fahrt-drehen-mitte tools/abnahme/fahrt-drehen.js "$S" 768 1024 4 mitte
run lesestelle-360     tools/abnahme/lesestelle-drehen.js "$S" 360
run lesestelle-390     tools/abnahme/lesestelle-drehen.js "$S" 390
run lesestelle-768     tools/abnahme/lesestelle-drehen.js "$S" 768
run bildformate        tools/abnahme/bildformate.js "$S" 390
run speicher-drehen    tools/abnahme/speicher-schritte.js "$S" 390 8 rotate
echo "fertig" >> "$O/_lauf.txt"
