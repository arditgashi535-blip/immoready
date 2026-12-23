#!/bin/sh
# Gesamtlauf (npm test). Seit 28.11.2026 ist der Bild-Rundgang der Einstieg der Seite:
#   dist/      – Projektstand mit Bild-Rundgang (t38, t40, t36, t35, t23, t31–t33, t15; Bildfolgen: test_sequenzen.py)
#   dist-3d/   – 3D-Prüffassung derselben Seite (IR_NO_MEDIA=1) für alle Prüfungen, die den 3D-Rundgang bzw. den früheren
#                Seitenaufbau voraussetzen (t7, t9, t11–t14, t16–t22, t24–t29, test_rise). Die Komponente <immoready-tour> bleibt 3D.
cd "$(dirname "$0")/.." || exit 1
R=$(pwd); O=${1:-$R/shots/testlauf}; mkdir -p "$O"
python3 build.py > "$O/build.txt" 2>&1 || { cat "$O/build.txt"; exit 1; }
python3 build.py --release > "$O/build-release.txt" 2>&1 || { cat "$O/build-release.txt"; exit 1; }
IR_NO_MEDIA=1 IR_DIST="$R/dist-3d" python3 build.py > "$O/build-3d.txt" 2>&1 || { cat "$O/build-3d.txt"; exit 1; }
export IR_3D="$R/dist-3d/immoready-vorschau.html"
F=0
python3 tests/test_rise.py > "$O/test_rise.txt" 2>&1; n=$(grep -c '^FAIL' "$O/test_rise.txt"); F=$((F+n)); echo "test_rise $(grep -c '^PASS' "$O/test_rise.txt")/$n"
python3 tests/test_sequenzen.py > "$O/test_sequenzen.txt" 2>&1; n=$(grep -c '^FAIL' "$O/test_sequenzen.txt"); F=$((F+n)); echo "test_sequenzen $(grep -c '^PASS' "$O/test_sequenzen.txt")/$n"
mkdir -p "$O/srv" && ln -sfn "$R/dist-3d" "$O/srv/dist"
(cd "$O/srv" && exec python3 -m http.server 8702 --bind 127.0.0.1 >/dev/null 2>&1) & S1=$!
(cd tests/harness && exec python3 -m http.server 8701 --bind 127.0.0.1 >/dev/null 2>&1) & S2=$!
(cd tests/harness && exec python3 -m http.server 8703 --bind 127.0.0.1 >/dev/null 2>&1) & S3=$!
for t in ${TESTS:-t38-scrollfahrt t40-handy-fahrt t39-referenz t37-team-kennzeichnung t36-canva-bilder t35-medienrundgang t7 t9 t21-fertigstellung t22-mobil t23-gmbh t24-inhalte t25-premium t26-videos t31-formular-wix t32-readyos t33-seo-seiten t15-velo t12 t13-component t11 t14-v13 t16-v14 t17-v15 t18-v16 t19-v17 t20-v171 t27-reise t28-realismus t29-buehne}; do
  timeout 1500 node tests/$t.js > "$O/$t.txt" 2>&1; x=$?
  n=$(grep -c '^FAIL' "$O/$t.txt"); [ "$x" -ne 0 ] && [ "$n" -eq 0 ] && n=1
  F=$((F+n)); echo "$t $(grep -c '^PASS' "$O/$t.txt")/$n"
done
kill $S1 $S2 $S3 2>/dev/null
echo "Fehlgeschlagen: $F"; [ "$F" -eq 0 ]
